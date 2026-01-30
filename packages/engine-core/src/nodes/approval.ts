/**
 * Approval Node - Human-in-the-loop
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { ApprovalNode as ApprovalNodeType } from '@nexus/shared-types';

export class ApprovalNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    // Check if approval was already provided
    const approvalResponse = context.state.waitingForApproval;
    
    if (approvalResponse && approvalResponse.nodeId === context.node.id) {
      // Approval was already handled, continue
      return this.createSuccessResult({
        approved: true,
        message: 'Approval granted',
      });
    }

    // Request approval - suspend execution
    return {
      success: false,
      error: {
        message: 'WAITING_APPROVAL',
      },
      // This will be handled by the executor
    };
  }

  /**
   * Check if approval is pending for this node
   */
  static isWaitingForApproval(state: { waitingForApproval?: { nodeId: string } }): boolean {
    return !!state.waitingForApproval;
  }

  /**
   * Get approval request details
   */
  static getApprovalRequest(context: NodeContext): { nodeId: string; message: string } | null {
    const nodeData = context.node.data as ApprovalNodeType['data'];
    
    if (context.node.type === 'approval') {
      return {
        nodeId: context.node.id,
        message: nodeData.message,
      };
    }
    
    return null;
  }
}
