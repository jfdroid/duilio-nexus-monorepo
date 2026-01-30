/**
 * Base node implementation
 */

import type { NodeContext, NodeResult } from '../state/types';

export abstract class BaseNode {
  abstract execute(context: NodeContext): Promise<NodeResult>;

  protected getNodeData<T = Record<string, unknown>>(context: NodeContext): T {
    return context.node.data as T;
  }

  protected createSuccessResult(output: unknown, nextNodeId?: string): NodeResult {
    return {
      success: true,
      output,
      nextNodeId,
    };
  }

  protected createErrorResult(message: string, stack?: string): NodeResult {
    return {
      success: false,
      error: {
        message,
        stack,
      },
    };
  }
}
