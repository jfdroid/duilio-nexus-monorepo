/**
 * Set Variable Node - Set variables for use in subsequent nodes
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { SetVariableNode as SetVariableNodeType } from '@nexus/shared-types';
import { interpolateTemplate } from '../utils/template';

export class SetVariableNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<SetVariableNodeType['data']>(context);
    
    try {
      const variables: Record<string, unknown> = {};
      
      // Process each variable
      for (const variable of nodeData.variables) {
        // Interpolate the value
        const interpolatedValue = interpolateTemplate(variable.value, {
          ...context.state.nodeResults,
          input: context.state.input,
        });
        
        // Try to parse as JSON if it looks like JSON
        try {
          const parsed = JSON.parse(interpolatedValue);
          variables[variable.name] = parsed;
        } catch {
          // If not JSON, use as string
          variables[variable.name] = interpolatedValue;
        }
      }

      return this.createSuccessResult({
        variables: variables,
        set: true,
      });
    } catch (error) {
      return this.createErrorResult(
        `Set variable error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
