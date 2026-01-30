/**
 * Delay Node - Pause execution for a specified duration
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { DelayNode as DelayNodeType } from '@nexus/shared-types';

export class DelayNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<DelayNodeType['data']>(context);
    
    try {
      // Calculate delay in milliseconds
      let delayMs: number;
      
      switch (nodeData.delayType) {
        case 'seconds':
          delayMs = nodeData.amount * 1000;
          break;
        case 'minutes':
          delayMs = nodeData.amount * 60 * 1000;
          break;
        case 'hours':
          delayMs = nodeData.amount * 60 * 60 * 1000;
          break;
        case 'days':
          delayMs = nodeData.amount * 24 * 60 * 60 * 1000;
          break;
        default:
          delayMs = nodeData.amount * 1000;
      }

      // Wait for the specified duration
      await new Promise(resolve => setTimeout(resolve, delayMs));

      return this.createSuccessResult({
        delayed: true,
        duration: delayMs,
        delayType: nodeData.delayType,
        amount: nodeData.amount,
      });
    } catch (error) {
      return this.createErrorResult(
        `Delay error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
