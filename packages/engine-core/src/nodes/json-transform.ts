/**
 * JSON Transform Node - Transform data using JavaScript code
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { JsonTransformNode as JsonTransformNodeType } from '@nexus/shared-types';

export class JsonTransformNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<JsonTransformNodeType['data']>(context);
    
    try {
      // Create a safe execution context
      const input = context.state.input;
      const previousResults = context.state.nodeResults;
      
      // Execute the transform code
      // Note: In production, you might want to use a sandboxed VM
      const transformFunction = new Function(
        'input',
        'previousResults',
        'nodeResults',
        `
        ${nodeData.transformCode}
        `
      );
      
      const result = transformFunction(input, previousResults, previousResults);
      
      return this.createSuccessResult({
        transformed: true,
        output: result,
      });
    } catch (error) {
      return this.createErrorResult(
        `JSON transform error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
