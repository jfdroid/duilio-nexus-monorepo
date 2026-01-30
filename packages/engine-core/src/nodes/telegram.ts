/**
 * Telegram Node - Send message via Telegram Bot API
 */

import axios from 'axios';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { TelegramNode as TelegramNodeType } from '@nexus/shared-types';
import { interpolateTemplate } from '../utils/template';

export class TelegramNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<TelegramNodeType['data']>(context);
    
    try {
      // Interpolate variables in botToken, chatId, and message
      const botToken = interpolateTemplate(nodeData.botToken, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const chatId = interpolateTemplate(nodeData.chatId, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const message = interpolateTemplate(nodeData.message, {
        ...context.state.nodeResults,
        input: context.state.input,
      });

      const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
      
      const response = await axios.post(url, {
        chat_id: chatId,
        text: message,
        parse_mode: nodeData.parseMode || 'None',
      }, {
        timeout: 10000,
      });

      return this.createSuccessResult({
        messageId: response.data.result?.message_id,
        chat: response.data.result?.chat,
        sent: true,
        response: response.data,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return this.createErrorResult(
          `Telegram API error: ${error.response?.data?.description || error.message}`,
          error.stack
        );
      }
      
      return this.createErrorResult(
        'Unknown Telegram error',
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
