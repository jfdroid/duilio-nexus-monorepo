/**
 * Discord Node - Send message via Discord Webhook
 */

import axios from 'axios';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { DiscordNode as DiscordNodeType } from '@nexus/shared-types';
import { interpolateTemplate, interpolateObject } from '../utils/template';

export class DiscordNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<DiscordNodeType['data']>(context);
    
    try {
      // Interpolate variables
      const webhookUrl = interpolateTemplate(nodeData.webhookUrl, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const content = nodeData.content 
        ? interpolateTemplate(nodeData.content, {
            ...context.state.nodeResults,
            input: context.state.input,
          })
        : undefined;
      const username = nodeData.username;
      const avatarUrl = nodeData.avatarUrl;

      const payload: Record<string, unknown> = {};
      
      if (content) {
        payload.content = content;
      }
      
      if (username) {
        payload.username = username;
      }
      
      if (avatarUrl) {
        payload.avatar_url = avatarUrl;
      }
      
      if (nodeData.embeds && nodeData.embeds.length > 0) {
        // Interpolate embeds
        payload.embeds = nodeData.embeds.map(embed => 
          interpolateObject(embed as Record<string, unknown>, {
            ...context.state.nodeResults,
            input: context.state.input,
          })
        );
      }

      const response = await axios.post(webhookUrl, payload, {
        timeout: 10000,
      });

      return this.createSuccessResult({
        sent: true,
        messageId: response.data?.id,
        response: response.data,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return this.createErrorResult(
          `Discord webhook error: ${error.response?.data?.message || error.message}`,
          error.stack
        );
      }
      
      return this.createErrorResult(
        'Unknown Discord error',
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
