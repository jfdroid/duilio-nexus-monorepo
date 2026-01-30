/**
 * Condition Node - Conditional branching
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { ConditionNode as ConditionNodeType } from '@nexus/shared-types';

export class ConditionNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<ConditionNodeType['data']>(context);
    
    try {
      // Create a safe evaluation context
      const evalContext = {
        ...context.state.input,
        ...context.previousResults,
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

      // Evaluate condition
      // Using Function constructor for safer evaluation (still be careful!)
      const conditionFn = new Function(
        ...Object.keys(evalContext),
        `return ${nodeData.condition}`
      );

      const result = conditionFn(...Object.values(evalContext));

      return this.createSuccessResult({
        condition: nodeData.condition,
        result: Boolean(result),
        evaluated: result,
      });
    } catch (error) {
      return this.createErrorResult(
        `Condition evaluation error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
