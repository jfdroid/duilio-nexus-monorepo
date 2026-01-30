/**
 * Graph Builder - Converts JSON workflow to executable graph
 * Simplified version - will integrate LangGraph properly later
 */

import type { WorkflowNode, WorkflowEdge, WorkflowGraph } from '@nexus/shared-types';
import type { ExecutionState } from '../state/types';
import {
  StartNode,
  HttpNode,
  LLMNode,
  ApprovalNode,
  ConditionNode,
  TelegramNode,
  WhatsAppNode,
  EmailNode,
  DiscordNode,
  SlackNode,
  DelayNode,
  SetVariableNode,
  JsonTransformNode,
  DatabaseNode,
  FileNode,
  LoopNode,
  GoogleSheetsNode,
  EvolutionApiNode,
} from '../nodes';

export interface CompiledGraph {
  execute(state: ExecutionState): Promise<ExecutionState>;
  getNextNodes(nodeId: string): string[];
  getStartNode(): string;
}

export class GraphBuilder {
  private nodes: Map<string, WorkflowNode>;
  private edges: Map<string, WorkflowEdge[]>;
  private nodeInstances: Map<string, StartNode | HttpNode | LLMNode | ApprovalNode | ConditionNode>;
  private startNodeId: string;

  constructor(
    graph: WorkflowGraph,
    private ollamaBaseUrl: string = 'http://localhost:11434'
  ) {
    this.nodes = new Map();
    this.edges = new Map();
    this.nodeInstances = new Map();

    // Index nodes by ID
    graph.nodes.forEach((node) => {
      this.nodes.set(node.id, node);
    });

    // Index edges by source node
    graph.edges.forEach((edge) => {
      if (!this.edges.has(edge.source)) {
        this.edges.set(edge.source, []);
      }
      this.edges.get(edge.source)!.push(edge);
    });

    // Find start node
    const startNode = Array.from(this.nodes.values()).find((n) => n.type === 'start');
    if (!startNode) {
      throw new Error('No start node found in workflow');
    }
    this.startNodeId = startNode.id;

    // Create node instances
    this.createNodeInstances();
  }

  private createNodeInstances() {
    this.nodes.forEach((node) => {
      let instance: StartNode | HttpNode | LLMNode | ApprovalNode | ConditionNode | 
                    TelegramNode | WhatsAppNode | EmailNode | DiscordNode | SlackNode |
                    DelayNode | SetVariableNode | JsonTransformNode | DatabaseNode | FileNode | LoopNode | GoogleSheetsNode | EvolutionApiNode;

      switch (node.type) {
        case 'start':
          instance = new StartNode();
          break;
        case 'http':
          instance = new HttpNode();
          break;
        case 'llm':
          instance = new LLMNode(this.ollamaBaseUrl);
          break;
        case 'approval':
          instance = new ApprovalNode();
          break;
        case 'condition':
          instance = new ConditionNode();
          break;
        case 'telegram':
          instance = new TelegramNode();
          break;
        case 'whatsapp':
          instance = new WhatsAppNode();
          break;
        case 'email':
          instance = new EmailNode();
          break;
        case 'discord':
          instance = new DiscordNode();
          break;
        case 'slack':
          instance = new SlackNode();
          break;
        case 'delay':
          instance = new DelayNode();
          break;
        case 'setVariable':
          instance = new SetVariableNode();
          break;
        case 'jsonTransform':
          instance = new JsonTransformNode();
          break;
        case 'database':
          instance = new DatabaseNode();
          break;
        case 'file':
          instance = new FileNode();
          break;
        case 'loop':
          instance = new LoopNode();
          break;
        case 'googleSheets':
          instance = new GoogleSheetsNode();
          break;
        case 'evolutionApi':
          instance = new EvolutionApiNode();
          break;
        default: {
          const unknownType = (node as { type: string }).type;
          throw new Error(`Unknown node type: ${unknownType}`);
        }
      }

      this.nodeInstances.set(node.id, instance);
    });
  }

  /**
   * Build executable graph from workflow JSON
   */
  build(): CompiledGraph {
    return {
      execute: async (state: ExecutionState): Promise<ExecutionState> => {
        return this.executeGraph(state);
      },
      getNextNodes: (nodeId: string): string[] => {
        const edges = this.edges.get(nodeId) || [];
        return edges.map((e) => e.target);
      },
      getStartNode: (): string => {
        return this.startNodeId;
      },
    };
  }

  /**
   * Execute graph starting from current node
   */
  private async executeGraph(state: ExecutionState, startFromNodeId?: string): Promise<ExecutionState> {
    // Determine starting node
    let currentNodeId: string;
    if (startFromNodeId) {
      currentNodeId = startFromNodeId;
    } else if (state.metadata.approvalGranted && state.waitingForApproval?.nodeId) {
      // Resuming after approval - start from the approval node
      currentNodeId = state.waitingForApproval.nodeId;
      console.log(`      🔄 Resuming from approval node: ${currentNodeId}`);
    } else if (state.currentNodeId) {
      currentNodeId = state.currentNodeId;
    } else {
      currentNodeId = this.startNodeId;
    }
    
    const visited = new Set<string>(state.metadata.visitedNodes || []);

    console.log(`      🎯 Starting graph execution from node: ${currentNodeId}`);
    console.log(`      📋 Total nodes in graph: ${this.nodes.size}`);

    while (currentNodeId) {
      // Prevent infinite loops
      if (visited.has(currentNodeId)) {
        const errorMsg = `Circular dependency detected at node: ${currentNodeId}`;
        console.error(`      ❌ ${errorMsg}`);
        state.error = {
          message: errorMsg,
          nodeId: currentNodeId,
        };
        break;
      }
      visited.add(currentNodeId);

      const node = this.nodes.get(currentNodeId);
      if (!node) {
        const errorMsg = `Node not found: ${currentNodeId}`;
        console.error(`      ❌ ${errorMsg}`);
        state.error = {
          message: errorMsg,
          nodeId: currentNodeId,
        };
        break;
      }

      const nodeInstance = this.nodeInstances.get(currentNodeId);
      if (!nodeInstance) {
        const errorMsg = `Node instance not found: ${currentNodeId}`;
        console.error(`      ❌ ${errorMsg}`);
        state.error = {
          message: errorMsg,
          nodeId: currentNodeId,
        };
        break;
      }

      console.log(`      🔄 Executing node: ${currentNodeId} (${node.type})`);
      console.log(`         Label: ${(node.data as any)?.label || 'N/A'}`);
      console.log(`         Visited nodes so far: ${visited.size}`);

      // Update state
      state.currentNodeId = currentNodeId;
      state.metadata.currentNodeStartTime = new Date();

      // Build context
      const context = {
        node,
        state,
        previousResults: state.nodeResults,
      };

      try {
        // Execute node
        console.log(`         ⚡ Calling node.execute()...`);
        const result = await nodeInstance.execute(context);
        console.log(`         ✅ Node executed successfully`);
        console.log(`         📊 Result success: ${result.success}`);

        // Handle Loop Node - execute sub-workflow for each item
        if (node.type === 'loop' && result.success && (result.output as any)?._isLoop) {
          const loopData = result.output as any;
          const loopArray = loopData._loopArray as unknown[];
          const itemVariable = loopData._loopItemVariable as string;
          const indexVariable = loopData._loopIndexVariable as string | undefined;
          
          console.log(`         🔁 Loop detected: ${loopArray.length} items to process`);
          
          // Get nodes that should be executed for each loop item
          const loopNextNodes = this.getNextNodes(currentNodeId);
          
          if (loopNextNodes.length === 0) {
            console.log(`         ⚠️  No nodes after loop, skipping iteration`);
            // Just store loop result and continue
            state.nodeResults = {
              ...state.nodeResults,
              [currentNodeId]: result.output,
            };
            state.metadata.visitedNodes = [...state.metadata.visitedNodes, currentNodeId];
            break; // End of workflow
          }
          
          // Store original state for restoration after loop
          const originalNodeResults = { ...state.nodeResults };
          const originalInput = { ...state.input };
          
          // Execute sub-workflow for each item
          const loopResults: unknown[] = [];
          const loopErrors: Array<{ index: number; error: string }> = [];
          
          for (let i = 0; i < loopArray.length; i++) {
            const item = loopArray[i];
            
            console.log(`         🔄 Processing loop item ${i + 1}/${loopArray.length}`);
            
            try {
              // Update state with current item
              state.nodeResults = {
                ...originalNodeResults,
                [currentNodeId]: result.output,
                [itemVariable]: item,
                ...(indexVariable ? { [indexVariable]: i } : {}),
              };
              
              state.input = {
                ...originalInput,
                [itemVariable]: item,
                ...(indexVariable ? { [indexVariable]: i } : {}),
              };
              
              // Execute sub-workflow starting from first node after loop
              // Create a temporary visited set that excludes the loop node
              const loopVisited = new Set<string>([currentNodeId]);
              
              // Execute each subsequent node for this item
              let loopNodeId = loopNextNodes[0];
              let itemSuccess = true;
              let itemError: string | undefined;
              
              while (loopNodeId && !state.error) {
                if (loopVisited.has(loopNodeId)) {
                  console.log(`         ⚠️  Circular dependency in loop iteration at node: ${loopNodeId}`);
                  break;
                }
                loopVisited.add(loopNodeId);
                
                const loopNode = this.nodes.get(loopNodeId);
                if (!loopNode) break;
                
                const loopNodeInstance = this.nodeInstances.get(loopNodeId);
                if (!loopNodeInstance) break;
                
                console.log(`            🔄 Executing ${loopNodeId} for item ${i + 1}`);
                
                const loopContext = {
                  node: loopNode,
                  state,
                  previousResults: state.nodeResults,
                };
                
                const loopResult = await loopNodeInstance.execute(loopContext);
                
                // Update state with loop result
                state.nodeResults = {
                  ...state.nodeResults,
                  [loopNodeId]: loopResult.output,
                };
                
                if (!loopResult.success) {
                  itemSuccess = false;
                  itemError = loopResult.error?.message || 'Unknown error';
                  console.log(`            ❌ Item ${i + 1} failed at node ${loopNodeId}: ${itemError}`);
                  break;
                }
                
                // Get next node for this iteration
                const nextLoopNodes = this.getNextNodes(loopNodeId);
                if (nextLoopNodes.length === 0) {
                  break; // End of sub-workflow for this item
                }
                
                // Handle condition nodes in loop
                if (loopNode.type === 'condition' && nextLoopNodes.length > 1) {
                  const conditionResult = loopResult.output as { result?: boolean } | undefined;
                  loopNodeId = conditionResult?.result === true ? nextLoopNodes[0] : nextLoopNodes[1] || nextLoopNodes[0];
                } else {
                  loopNodeId = nextLoopNodes[0];
                }
              }
              
              loopResults.push({
                index: i,
                item,
                success: itemSuccess,
                error: itemError,
              });
              
              if (!itemSuccess) {
                loopErrors.push({
                  index: i,
                  error: itemError || 'Unknown error',
                });
              }
              
            } catch (error) {
              const errorMsg = error instanceof Error ? error.message : 'Unknown error';
              console.error(`         ❌ Error processing loop item ${i + 1}:`, errorMsg);
              loopResults.push({
                index: i,
                item,
                success: false,
                error: errorMsg,
              });
              loopErrors.push({
                index: i,
                error: errorMsg,
              });
            }
          }
          
          // Restore original state (but keep loop results)
          const loopNodeResult = originalNodeResults[currentNodeId] || {};
          state.nodeResults = {
            ...originalNodeResults,
            [currentNodeId]: {
              ...(typeof loopNodeResult === 'object' && loopNodeResult !== null ? loopNodeResult : {}),
              loopResults,
              loopErrors: loopErrors.length > 0 ? loopErrors : undefined,
            },
          };
          state.input = originalInput;
          
          console.log(`         ✅ Loop completed: ${loopResults.filter((r: any) => r.success).length}/${loopArray.length} successful`);
          
          // Continue to nodes after the loop (if any)
          // The loop has been fully processed, so we need to find nodes that come after all loop iterations
          // For now, we'll end here - nodes after loop would need special handling
          const finalNextNodes = this.getNextNodes(currentNodeId);
          if (finalNextNodes.length > 0) {
            // There are nodes after the loop - we'll execute them once with aggregated results
            currentNodeId = finalNextNodes[0];
            console.log(`         ➡️  Continuing after loop to: ${currentNodeId}`);
          } else {
            // End of workflow
            console.log(`         ✅ End of workflow reached after loop`);
            break;
          }
          
          state.metadata.visitedNodes = [...state.metadata.visitedNodes, currentNodeId];
          continue; // Skip normal next node logic
        }

        // Update state with results
        state.nodeResults = {
          ...state.nodeResults,
          [currentNodeId]: result.output,
        };
        state.metadata.visitedNodes = [...state.metadata.visitedNodes, currentNodeId];

        // Handle errors
        if (!result.success && result.error) {
          console.error(`         ❌ Node execution failed:`, result.error);
          if (result.error.message === 'WAITING_APPROVAL') {
            // Suspend execution for approval
            console.log(`         ⏸️  Waiting for approval at node: ${currentNodeId}`);
            state.waitingForApproval = {
              nodeId: currentNodeId,
              message: (node.data as any)?.message || 'Approval required',
              requestedAt: new Date(),
            };
            // State will be saved by the processor
            break;
          } else {
            state.error = {
              message: result.error.message,
              stack: result.error.stack,
              nodeId: currentNodeId,
            };
            break;
          }
        }
        
        // If approval was granted and we just passed the approval node, clear the waiting state
        if (state.metadata.approvalGranted && state.waitingForApproval?.nodeId === currentNodeId && result.success) {
          console.log(`         ✅ Approval granted, clearing waiting state and continuing...`);
          state.waitingForApproval = undefined;
        }
      } catch (nodeError) {
        const errorMsg = nodeError instanceof Error ? nodeError.message : 'Unknown node error';
        const errorStack = nodeError instanceof Error ? nodeError.stack : undefined;
        console.error(`         ❌ Exception during node execution:`, errorMsg);
        if (errorStack) {
          console.error(`         Stack:`, errorStack);
        }
        state.error = {
          message: `Node execution error: ${errorMsg}`,
          stack: errorStack,
          nodeId: currentNodeId,
        };
        break;
      }

      // Determine next node
      const nextNodes = this.getNextNodes(currentNodeId);
      console.log(`         🔗 Next nodes: ${nextNodes.length} (${nextNodes.join(', ') || 'none'})`);
      
      if (nextNodes.length === 0) {
        // End of workflow
        console.log(`         ✅ End of workflow reached`);
        break;
      } else if (nextNodes.length === 1) {
        currentNodeId = nextNodes[0];
        console.log(`         ➡️  Moving to next node: ${currentNodeId}`);
      } else {
        // Multiple edges - handle condition node
        if (node.type === 'condition') {
          const nodeResult = state.nodeResults[currentNodeId] as { result?: boolean } | undefined;
          const conditionResult = nodeResult as { result?: boolean } | undefined;
          const selectedPath = conditionResult?.result === true ? nextNodes[0] : nextNodes[1] || nextNodes[0];
          console.log(`         🔀 Condition result: ${conditionResult?.result}, selected path: ${selectedPath}`);
          currentNodeId = selectedPath;
        } else {
          // Take first edge by default
          currentNodeId = nextNodes[0];
          console.log(`         ➡️  Multiple paths, taking first: ${currentNodeId}`);
        }
      }
    }

    console.log(`      ✅ Graph execution completed`);
    console.log(`         Total nodes visited: ${visited.size}`);
    console.log(`         Final state has error: ${!!state.error}`);
    console.log(`         Final state waiting for approval: ${!!state.waitingForApproval}`);
    return state;
  }

  /**
   * Get next nodes from current node
   */
  private getNextNodes(nodeId: string): string[] {
    const edges = this.edges.get(nodeId) || [];
    return edges.map((e) => e.target);
  }

  /**
   * Compile graph to executable
   */
  compile(): CompiledGraph {
    return this.build();
  }
}
