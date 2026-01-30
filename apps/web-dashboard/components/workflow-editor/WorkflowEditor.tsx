'use client';

/**
 * Workflow Editor Component using React Flow
 */

import { useCallback } from 'react';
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

const nodeTypes = {
  start: StartNode,
  http: HttpNode,
  llm: LLMNode,
  approval: ApprovalNode,
};

import { NodePanel } from './NodePanel';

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

  const handleNodesChange = useCallback(
    (changes: any) => {
      onNodesChangeInternal(changes);
      const updatedNodes = changes.reduce((acc: Node[], change: any) => {
        if (change.type === 'remove') {
          return acc.filter((n) => n.id !== change.id);
        }
        if (change.type === 'add') {
          return [...acc, change.item];
        }
        return acc.map((n) => (n.id === change.id ? { ...n, ...change } : n));
      }, nodes);
      setNodes(updatedNodes);
      onNodesChange?.(convertToWorkflowNodes(updatedNodes));
    },
    [nodes, setNodes, onNodesChange, onNodesChangeInternal, convertToWorkflowNodes]
  );

  const handleEdgesChange = useCallback(
    (changes: any) => {
      onEdgesChangeInternal(changes);
      const updatedEdges = changes.reduce((acc: Edge[], change: any) => {
        if (change.type === 'remove') {
          return acc.filter((e) => e.id !== change.id);
        }
        if (change.type === 'add') {
          return [...acc, change.item];
        }
        return acc.map((e) => (e.id === change.id ? { ...e, ...change } : e));
      }, edges);
      setEdges(updatedEdges);
      onEdgesChange?.(convertToWorkflowEdges(updatedEdges));
    },
    [edges, setEdges, onEdgesChange, onEdgesChangeInternal, convertToWorkflowEdges]
  );

  const handleAddNode = useCallback((node: WorkflowNode) => {
    const newNodes = [...nodes, convertToReactFlowNodes([node])[0]];
    setNodes(newNodes);
    onNodesChange?.(convertToWorkflowNodes(newNodes));
  }, [nodes, setNodes, onNodesChange, convertToReactFlowNodes, convertToWorkflowNodes]);

  return (
    <div className="w-full h-screen flex">
      {showNodePanel && <NodePanel onAddNode={handleAddNode} />}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </div>
  );
}
