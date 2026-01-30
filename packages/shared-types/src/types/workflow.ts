/**
 * Workflow node and edge types (React Flow compatible)
 */

export interface Position {
  x: number;
  y: number;
}

export interface BaseNode {
  id: string;
  type: string;
  position: Position;
  data: Record<string, unknown>;
}

export interface StartNode extends BaseNode {
  type: 'start';
  data: {
    label: string;
  };
}

export interface LLMNode extends BaseNode {
  type: 'llm';
  data: {
    label: string;
    model: string;
    prompt: string;
    temperature?: number;
    maxTokens?: number;
  };
}

export interface HttpNode extends BaseNode {
  type: 'http';
  data: {
    label: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    url: string;
    headers?: Record<string, string>;
    body?: string | Record<string, unknown>;
    timeout?: number;
  };
}

export interface ApprovalNode extends BaseNode {
  type: 'approval';
  data: {
    label: string;
    message: string;
    timeout?: number; // Timeout in seconds
    requireReason?: boolean;
  };
}

export interface ConditionNode extends BaseNode {
  type: 'condition';
  data: {
    label: string;
    condition: string; // JavaScript expression
  };
}

export type WorkflowNode =
  | StartNode
  | LLMNode
  | HttpNode
  | ApprovalNode
  | ConditionNode
  | BaseNode;

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  animated?: boolean;
  style?: Record<string, unknown>;
}

export interface WorkflowGraph {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}
