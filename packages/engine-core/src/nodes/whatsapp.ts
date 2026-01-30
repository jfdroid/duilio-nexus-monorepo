/**
 * WhatsApp Node - Send message via WhatsApp API
 * Supports various WhatsApp API providers
 */

import axios from 'axios';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { WhatsAppNode as WhatsAppNodeType } from '@nexus/shared-types';
import { interpolateTemplate } from '../utils/template';

export class WhatsAppNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<WhatsAppNodeType['data']>(context);
    
    try {
      // Interpolate variables
      const apiKey = interpolateTemplate(nodeData.apiKey, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const phoneNumber = interpolateTemplate(nodeData.phoneNumber, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const message = interpolateTemplate(nodeData.message, {
        ...context.state.nodeResults,
        input: context.state.input,
      });

      // Standard WhatsApp Business API format
      const response = await axios.post(
        nodeData.apiUrl,
        {
          to: phoneNumber,
          message: message,
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      );

      return this.createSuccessResult({
        sent: true,
        messageId: response.data?.messageId || response.data?.id,
        response: response.data,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return this.createErrorResult(
          `WhatsApp API error: ${error.response?.data?.error?.message || error.message}`,
          error.stack
        );
      }
      
      return this.createErrorResult(
        'Unknown WhatsApp error',
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
