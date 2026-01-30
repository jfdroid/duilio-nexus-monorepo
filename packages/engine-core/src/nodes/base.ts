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

  /**
   * Normalizes previousResults to extract outputs from NodeResult objects
   * This ensures consistent data access across all nodes
   */
  protected normalizePreviousResults(
    previousResults: Record<string, unknown>
  ): Record<string, unknown> {
    const normalized: Record<string, unknown> = {};
    
    for (const [key, value] of Object.entries(previousResults)) {
      // Check if value is a NodeResult-like object with output property
      if (
        value &&
        typeof value === 'object' &&
        'output' in value &&
        'success' in value
      ) {
        // Extract output from NodeResult
        normalized[key] = (value as { output?: unknown }).output;
      } else {
        // Use value directly if it's already the output
        normalized[key] = value;
      }
    }
    
    return normalized;
  }

  /**
   * Gets a normalized evaluation context for condition/expression evaluation
   * Handles both input and previousResults in a consistent way
   */
  protected getEvaluationContext(context: NodeContext): Record<string, unknown> {
    const normalizedPreviousResults = this.normalizePreviousResults(context.previousResults);
    
    return {
      input: context.state.input,
      ...normalizedPreviousResults,
      // Helper functions
      Math,
      JSON,
      String,
      Number,
      Boolean,
      Array,
      Object,
      Date,
    };
  }
}
