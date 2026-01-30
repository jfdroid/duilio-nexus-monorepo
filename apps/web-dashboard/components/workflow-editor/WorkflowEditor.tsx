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

const nodeTypes = {
  start: StartNode,
  http: HttpNode,
  llm: LLMNode,
  approval: ApprovalNode,
  condition: ConditionNode,
  loop: LoopNode,
  telegram: TelegramNode,
  // Fallback para outros tipos de mensagens (usar HttpNode como base)
  whatsapp: HttpNode,
  email: HttpNode,
  discord: HttpNode,
  slack: HttpNode,
  delay: HttpNode,
};

import { NodePanel } from './NodePanel';
import { NodeEditorPanel } from './NodeEditorPanel';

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
      type: node.type,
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
    
    const nodesStr = JSON.stringify(nodes);
    const prevNodesStr = JSON.stringify(prevNodesRef.current);
    
    // Only sync if nodes actually changed
    if (nodesStr !== prevNodesStr) {
      onNodesChange?.(convertToWorkflowNodes(nodes));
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
    
    const edgesStr = JSON.stringify(edges);
    const prevEdgesStr = JSON.stringify(prevEdgesRef.current);
    
    // Only sync if edges actually changed
    if (edgesStr !== prevEdgesStr) {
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
    const updatedNodes = nodes.map((n) =>
      n.id === updatedNode.id ? convertToReactFlowNodes([updatedNode])[0] : n
    );
    setNodes(updatedNodes);
    // Don't call onNodesChange here - the useEffect will handle it
  }, [nodes, setNodes, convertToReactFlowNodes]);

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
      
      {/* Coluna da direita: Node Editor Panel (permite scroll) */}
      {selectedNode && (
        <div className="flex-shrink-0 border-l bg-background flex flex-col overflow-hidden" style={{ width: '384px' }}>
          <NodeEditorPanel
            selectedNode={selectedNode}
            onUpdate={handleNodeUpdate}
            onClose={() => setSelectedNode(null)}
            allNodes={convertToWorkflowNodes(nodes)}
            allEdges={convertToWorkflowEdges(edges)}
          />
        </div>
      )}
    </div>
  );
}
