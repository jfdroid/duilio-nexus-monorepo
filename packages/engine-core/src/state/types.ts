/**
 * State types for LangGraph execution
 */

import type { WorkflowNode } from '@nexus/shared-types';

export interface ExecutionState {
  // Input data
  input: Record<string, unknown>;
  
  // Current node being executed
  currentNodeId?: string;
  
  // Results from each node
  nodeResults: Record<string, unknown>;
  
  // Execution metadata
  executionId: string;
  workflowId: string;
  
  // Error handling
  error?: {
    message: string;
    stack?: string;
    nodeId?: string;
  };
  
  // Human-in-the-loop
  waitingForApproval?: {
    nodeId: string;
    message: string;
    requestedAt: Date;
  };
  
  // Metadata
  metadata: {
    startedAt: Date;
    currentNodeStartTime?: Date;
    visitedNodes: string[];
    approvalGranted?: boolean; // Flag to indicate approval was granted
  };
}

export interface NodeContext {
  node: WorkflowNode;
  state: ExecutionState;
  previousResults: Record<string, unknown>;
}

export interface NodeResult {
  success: boolean;
  output?: unknown;
  error?: {
    message: string;
    stack?: string;
  };
  nextNodeId?: string;
}
