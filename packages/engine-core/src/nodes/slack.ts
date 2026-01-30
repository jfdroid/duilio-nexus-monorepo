/**
 * Slack Node - Send message via Slack Webhook
 */

import axios from 'axios';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { SlackNode as SlackNodeType } from '@nexus/shared-types';
import { interpolateTemplate } from '../utils/template';

export class SlackNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<SlackNodeType['data']>(context);
    
    try {
      // Interpolate variables
      const webhookUrl = interpolateTemplate(nodeData.webhookUrl, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const channel = nodeData.channel 
        ? interpolateTemplate(nodeData.channel, {
            ...context.state.nodeResults,
            input: context.state.input,
          })
        : undefined;
      const text = interpolateTemplate(nodeData.text, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const username = nodeData.username;
      const iconEmoji = nodeData.iconEmoji;
      const iconUrl = nodeData.iconUrl;

      const payload: Record<string, unknown> = {
        text: text,
      };
      
      if (channel) {
        payload.channel = channel;
      }
      
      if (username) {
        payload.username = username;
      }
      
      if (iconEmoji) {
        payload.icon_emoji = iconEmoji;
      }
      
      if (iconUrl) {
        payload.icon_url = iconUrl;
      }

      const response = await axios.post(webhookUrl, payload, {
        timeout: 10000,
      });

      return this.createSuccessResult({
        sent: true,
        response: response.data,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return this.createErrorResult(
          `Slack webhook error: ${error.response?.data || error.message}`,
          error.stack
        );
      }
      
      return this.createErrorResult(
        'Unknown Slack error',
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
