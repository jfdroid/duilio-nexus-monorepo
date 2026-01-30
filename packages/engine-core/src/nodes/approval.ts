/**
 * Approval Node - Human-in-the-loop
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { ApprovalNode as ApprovalNodeType } from '@nexus/shared-types';

export class ApprovalNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    // Check if approval was already granted (resuming after approval)
    if (context.state.metadata.approvalGranted && context.state.waitingForApproval?.nodeId === context.node.id) {
      // Approval was granted, continue execution
      console.log(`   ✅ Approval granted, continuing past approval node: ${context.node.id}`);
      return this.createSuccessResult({
        approved: true,
        message: 'Approval granted',
      });
    }

    // Check if we're waiting for approval on this node
    if (context.state.waitingForApproval?.nodeId === context.node.id) {
      // Still waiting, don't execute again
      return {
        success: false,
        error: {
          message: 'WAITING_APPROVAL',
        },
      };
    }

    // First time reaching this node - request approval
    return {
      success: false,
      error: {
        message: 'WAITING_APPROVAL',
      },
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
