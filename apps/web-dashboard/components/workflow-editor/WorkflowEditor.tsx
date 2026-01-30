'use client';

/**
 * Workflow Editor Component using React Flow
 */

import React, { useCallback, useEffect, useState, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import type { WorkflowNode, WorkflowEdge } from '@nexus/shared-types';
import { StartNode } from './custom-nodes/StartNode';
import { HttpNode } from './custom-nodes/HttpNode';
import { LLMNode } from './custom-nodes/LLMNode';
import { ApprovalNode } from './custom-nodes/ApprovalNode';
import { ConditionNode } from './custom-nodes/ConditionNode';
import { LoopNode } from './custom-nodes/LoopNode';
import { TelegramNode } from './custom-nodes/TelegramNode';
import { GoogleSheetsNode } from './custom-nodes/GoogleSheetsNode';
import { EvolutionApiNode } from './custom-nodes/EvolutionApiNode';

import { getComponentKey, NODE_TYPES } from '@nexus/shared-types';

const nodeTypes = {
  start: StartNode,
  http: HttpNode,
  llm: LLMNode,
  approval: ApprovalNode,
  condition: ConditionNode,
  loop: LoopNode,
  telegram: TelegramNode,
  // Usando novo padrão camelCase
  googleSheets: GoogleSheetsNode,
  evolutionApi: EvolutionApiNode,
  // Fallback para outros tipos de mensagens (usar HttpNode como base)
  whatsapp: HttpNode,
  email: HttpNode,
  discord: HttpNode,
  slack: HttpNode,
  delay: HttpNode,
};

import { NodePanel } from './NodePanel';
import { NodeEditorPanel } from './NodeEditorPanel';

// Componente para NodeEditorPanel com resize
function ResizableNodeEditorPanel(props: Parameters<typeof NodeEditorPanel>[0]) {
  const [width, setWidth] = useState(384);
  const [isResizing, setIsResizing] = useState(false);
  const minWidth = 300;
  const maxWidth = 800;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = window.innerWidth - e.clientX;
      if (newWidth >= minWidth && newWidth <= maxWidth) {
        setWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  return (
    <div className="flex-shrink-0 border-l bg-background flex flex-col overflow-hidden relative" style={{ width: `${width}px` }}>
      {/* Resize handle */}
      <div
        onMouseDown={handleMouseDown}
        className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500 transition-colors z-10"
        style={{ cursor: 'col-resize' }}
      />
      <NodeEditorPanel {...props} />
    </div>
  );
}

interface WorkflowEditorProps {
  initialNodes?: WorkflowNode[];
  initialEdges?: WorkflowEdge[];
  onNodesChange?: (nodes: WorkflowNode[]) => void;
  onEdgesChange?: (edges: WorkflowEdge[]) => void;
  showNodePanel?: boolean;
}

export function WorkflowEditor({
  initialNodes = [],
  initialEdges = [],
  onNodesChange,
  onEdgesChange,
  showNodePanel = true,
}: WorkflowEditorProps) {
  // Convert WorkflowNode to ReactFlow Node
  const convertToReactFlowNodes = useCallback((nodes: WorkflowNode[]): Node[] => {
    return nodes.map((node) => ({
      id: node.id,
      type: getComponentKey(node.type as any) || node.type, // Use component key for React Flow
      position: node.position,
      data: {
        ...node.data,
        label: (node.data as any)?.label || node.type,
      },
      // Add dimensions to prevent React Flow errors
      width: 150,
      height: 50,
    }));
  }, []);

  // Convert ReactFlow Node to WorkflowNode
  const convertToWorkflowNodes = useCallback((nodes: Node[]): WorkflowNode[] => {
    return nodes.map((node) => ({
      id: node.id,
      type: node.type as string,
      position: node.position,
      data: node.data,
    }));
  }, []);

  // Convert WorkflowEdge to ReactFlow Edge
  const convertToReactFlowEdges = useCallback((edges: WorkflowEdge[]): Edge[] => {
    return edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle,
      targetHandle: edge.targetHandle,
      animated: edge.animated,
      style: edge.style as any,
    }));
  }, []);

  // Convert ReactFlow Edge to WorkflowEdge
  const convertToWorkflowEdges = useCallback((edges: Edge[]): WorkflowEdge[] => {
    return edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle || undefined,
      targetHandle: edge.targetHandle || undefined,
      animated: edge.animated,
      style: edge.style as any,
    }));
  }, []);

  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(
    convertToReactFlowNodes(initialNodes)
  );
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(
    convertToReactFlowEdges(initialEdges)
  );

  // Track if we're syncing from parent to avoid loops
  const isSyncingFromParentRef = useRef(false);
  const prevInitialNodesRef = useRef(initialNodes);
  const prevInitialEdgesRef = useRef(initialEdges);
  
  // Update internal state only when initialNodes/initialEdges change from parent (not from our own updates)
  useEffect(() => {
    const nodesChanged = JSON.stringify(prevInitialNodesRef.current) !== JSON.stringify(initialNodes);
    const edgesChanged = JSON.stringify(prevInitialEdgesRef.current) !== JSON.stringify(initialEdges);
    
    // Only update if parent values actually changed
    if (nodesChanged || edgesChanged) {
      isSyncingFromParentRef.current = true;
      if (nodesChanged) {
        setNodes(convertToReactFlowNodes(initialNodes));
        prevInitialNodesRef.current = initialNodes;
      }
      if (edgesChanged) {
        setEdges(convertToReactFlowEdges(initialEdges));
        prevInitialEdgesRef.current = initialEdges;
      }
      // Reset flag after a short delay
      setTimeout(() => {
        isSyncingFromParentRef.current = false;
      }, 100);
    }
  }, [initialNodes, initialEdges, setNodes, setEdges, convertToReactFlowNodes, convertToReactFlowEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdges = addEdge(params, edges);
      setEdges(newEdges);
      onEdgesChange?.(convertToWorkflowEdges(newEdges));
    },
    [edges, setEdges, onEdgesChange, convertToWorkflowEdges]
  );

  // Sync nodes to parent when they change (but not when syncing from parent)
  const prevNodesRef = useRef(nodes);
  useEffect(() => {
    if (isSyncingFromParentRef.current) {
      prevNodesRef.current = nodes;
      return; // Don't sync back to parent if we're syncing from parent
    }
    
    // Use reference comparison - much faster than JSON.stringify
    // React Flow creates new array references when nodes actually change
    if (prevNodesRef.current !== nodes) {
      const workflowNodes = convertToWorkflowNodes(nodes);
      console.log('🔄 WorkflowEditor: Sincronizando nodes para parent', {
        nodesCount: workflowNodes.length,
        nodeIds: workflowNodes.map(n => n.id),
      });
      onNodesChange?.(workflowNodes);
      prevNodesRef.current = nodes;
    }
  }, [nodes, onNodesChange, convertToWorkflowNodes]);

  // Sync edges to parent when they change (but not when syncing from parent)
  const prevEdgesRef = useRef(edges);
  useEffect(() => {
    if (isSyncingFromParentRef.current) {
      prevEdgesRef.current = edges;
      return; // Don't sync back to parent if we're syncing from parent
    }
    
    // Use reference comparison - much faster than JSON.stringify
    // React Flow creates new array references when edges actually change
    if (prevEdgesRef.current !== edges) {
      onEdgesChange?.(convertToWorkflowEdges(edges));
      prevEdgesRef.current = edges;
    }
  }, [edges, onEdgesChange, convertToWorkflowEdges]);

  const handleAddNode = useCallback((node: WorkflowNode) => {
    const newNodes = [...nodes, convertToReactFlowNodes([node])[0]];
    setNodes(newNodes);
    // Don't call onNodesChange here - the useEffect will handle it
  }, [nodes, setNodes, convertToReactFlowNodes]);

  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);

  const handleNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    const workflowNode: WorkflowNode = {
      id: node.id,
      type: node.type as string,
      position: node.position,
      data: node.data,
    };
    setSelectedNode(workflowNode);
  }, []);

  const handleNodeUpdate = useCallback((updatedNode: WorkflowNode) => {
    console.log('🔄 WorkflowEditor: handleNodeUpdate chamado', {
      nodeId: updatedNode.id,
      nodeType: updatedNode.type,
      nodeData: updatedNode.data,
      currentNodesCount: nodes.length,
      selectedNodeId: selectedNode?.id,
    });
    
    const updatedNodes = nodes.map((n) =>
      n.id === updatedNode.id ? convertToReactFlowNodes([updatedNode])[0] : n
    );
    
    console.log('🔄 WorkflowEditor: Nodes atualizados internamente', {
      updatedNodesCount: updatedNodes.length,
      updatedNodeData: updatedNodes.find(n => n.id === updatedNode.id)?.data,
      allNodeIds: updatedNodes.map(n => n.id),
    });
    
    setNodes(updatedNodes);
    
    // Update selectedNode if it's the one being updated
    if (selectedNode && selectedNode.id === updatedNode.id) {
      console.log('🔄 WorkflowEditor: Atualizando selectedNode também');
      setSelectedNode(updatedNode);
    }
    
    // Immediately propagate to parent to ensure changes are saved
    const workflowNodes = convertToWorkflowNodes(updatedNodes);
    console.log('🔄 WorkflowEditor: FORÇANDO propagação imediata para parent', {
      workflowNodesCount: workflowNodes.length,
      updatedNodeInWorkflow: workflowNodes.find(n => n.id === updatedNode.id),
      allWorkflowNodeIds: workflowNodes.map(n => n.id),
    });
    
    // Call immediately, don't wait for useEffect
    if (onNodesChange) {
      onNodesChange(workflowNodes);
    }
  }, [nodes, setNodes, convertToReactFlowNodes, onNodesChange, convertToWorkflowNodes, selectedNode]);

  const handlePaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  return (
    <div className="w-full h-full flex overflow-hidden">
      {/* Coluna da esquerda: Node Panel (permite scroll) */}
      {showNodePanel && (
        <div className="flex-shrink-0 border-r bg-background flex flex-col overflow-hidden" style={{ width: '256px' }}>
          <NodePanel onAddNode={handleAddNode} />
        </div>
      )}
      
      {/* Coluna central: Workflow Canvas (permite scroll) */}
      <div className="flex-1 min-w-0 overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChangeInternal}
          onEdgesChange={onEdgesChangeInternal}
          onConnect={onConnect}
          onNodeClick={handleNodeClick}
          onPaneClick={handlePaneClick}
          nodeTypes={nodeTypes}
          fitView
          data-tour="workflow-canvas"
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
      
      {/* Coluna da direita: Node Editor Panel (permite scroll) - com resize */}
      {selectedNode && (
        <ResizableNodeEditorPanel
          selectedNode={selectedNode}
          onUpdate={handleNodeUpdate}
          onClose={() => setSelectedNode(null)}
          allNodes={convertToWorkflowNodes(nodes)}
          allEdges={convertToWorkflowEdges(edges)}
        />
      )}
    </div>
  );
}
