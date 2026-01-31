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
      const evalContext = this.getEvaluationContext(context);
      
      const botToken = interpolateTemplate(nodeData.botToken, evalContext);
      const chatId = interpolateTemplate(nodeData.chatId, evalContext);
      const message = interpolateTemplate(nodeData.message, evalContext);

      // Validate that botToken and chatId don't contain unresolved templates
      if (botToken.includes('{{') || botToken.includes('}}')) {
        return this.createErrorResult(
          `Telegram botToken contains unresolved template variables: ${botToken}`
        );
      }
      
      if (chatId.includes('{{') || chatId.includes('}}')) {
        return this.createErrorResult(
          `Telegram chatId contains unresolved template variables: ${chatId}`
        );
      }

      // Validate botToken format (should be numeric:hash format)
      if (!/^\d+:[A-Za-z0-9_-]+$/.test(botToken)) {
        return this.createErrorResult(
          `Invalid Telegram botToken format. Expected format: "123456789:ABCdefGHIjklMNOpqrsTUVwxyz"`
        );
      }

      // Validate chatId (should be numeric or start with @)
      if (!/^-?\d+$|^@\w+$/.test(chatId)) {
        return this.createErrorResult(
          `Invalid Telegram chatId format. Expected numeric ID or username starting with @`
        );
      }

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
        const errorMessage = error.response?.data?.description || error.message;
        const errorCode = error.response?.status;
        
        // Provide more specific error messages
        if (errorCode === 404) {
          return this.createErrorResult(
            `Telegram API 404: Bot not found or invalid botToken. Check if the bot token is correct and the bot is active.`,
            error.stack
          );
        }
        
        if (errorCode === 400) {
          const description = error.response?.data?.description || '';
          if (description.includes('chat not found')) {
            return this.createErrorResult(
              `Telegram API 400: Chat not found. Make sure the chatId is correct and the bot has sent at least one message to the chat.`,
              error.stack
            );
          }
          return this.createErrorResult(
            `Telegram API 400: ${description || errorMessage}`,
            error.stack
          );
        }
        
        return this.createErrorResult(
          `Telegram API error (${errorCode || 'unknown'}): ${errorMessage}`,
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
