/**
 * Start node - Entry point of workflow
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';

export class StartNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    // Start node just passes through the input
    const input = context.state.input;
    
    return this.createSuccessResult(input);
  }
}
