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
                    DelayNode | SetVariableNode | JsonTransformNode | DatabaseNode | FileNode | LoopNode;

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
        case 'set-variable':
          instance = new SetVariableNode();
          break;
        case 'json-transform':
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
      default:
        throw new Error(`Unknown node type: ${node.type}`);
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
          const conditionResult = result.output as { result?: boolean } | undefined;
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
