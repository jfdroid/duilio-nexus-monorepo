'use client';

/**
 * Workflow Editor Component using React Flow
 */

import React, { useCallback, useEffect, useState } from 'react';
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

const nodeTypes = {
  start: StartNode,
  http: HttpNode,
  llm: LLMNode,
  approval: ApprovalNode,
  condition: ConditionNode,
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

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdges = addEdge(params, edges);
      setEdges(newEdges);
      onEdgesChange?.(convertToWorkflowEdges(newEdges));
    },
    [edges, setEdges, onEdgesChange, convertToWorkflowEdges]
  );

  // Sync nodes to parent when they change
  useEffect(() => {
    onNodesChange?.(convertToWorkflowNodes(nodes));
  }, [nodes, onNodesChange, convertToWorkflowNodes]);

  // Sync edges to parent when they change
  useEffect(() => {
    onEdgesChange?.(convertToWorkflowEdges(edges));
  }, [edges, onEdgesChange, convertToWorkflowEdges]);

  const handleAddNode = useCallback((node: WorkflowNode) => {
    const newNodes = [...nodes, convertToReactFlowNodes([node])[0]];
    setNodes(newNodes);
    onNodesChange?.(convertToWorkflowNodes(newNodes));
  }, [nodes, setNodes, onNodesChange, convertToReactFlowNodes, convertToWorkflowNodes]);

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
    onNodesChange?.(convertToWorkflowNodes(updatedNodes));
  }, [nodes, setNodes, onNodesChange, convertToReactFlowNodes, convertToWorkflowNodes]);

  const handlePaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  return (
    <div className="w-full h-screen flex">
      {showNodePanel && <NodePanel onAddNode={handleAddNode} />}
      <div className="flex-1">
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
      {selectedNode && (
        <NodeEditorPanel
          selectedNode={selectedNode}
          onUpdate={handleNodeUpdate}
          onClose={() => setSelectedNode(null)}
        />
      )}
    </div>
  );
}
