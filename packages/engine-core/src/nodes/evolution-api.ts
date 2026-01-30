/**
 * Evolution API Node - Send messages via Evolution API
 * Supports WhatsApp, Instagram, Telegram, and other channels
 * Completely FREE - no per-message costs!
 */

import axios from 'axios';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import { interpolateTemplate } from '../utils/template';

export interface EvolutionApiNodeData {
  label?: string;
  baseUrl: string; // Evolution API base URL (e.g., http://localhost:8080)
  apiKey?: string; // API Key if required
  instanceName: string; // WhatsApp/Instagram instance name
  channel: 'whatsapp' | 'instagram' | 'telegram' | 'email';
  to: string; // Phone number, Instagram username, Telegram chat ID, or email
  message: string; // Message content
  mediaUrl?: string; // Optional media URL for images/videos
}

export class EvolutionApiNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<EvolutionApiNodeData>(context);
    
    try {
      // Interpolate variables
      const baseUrl = interpolateTemplate(nodeData.baseUrl, {
        ...context.state.nodeResults,
        input: context.state.input,
      }).replace(/\/$/, ''); // Remove trailing slash
      
      const apiKey = nodeData.apiKey 
        ? interpolateTemplate(nodeData.apiKey, {
            ...context.state.nodeResults,
            input: context.state.input,
          })
        : undefined;
      
      const instanceName = interpolateTemplate(nodeData.instanceName, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      
      const to = interpolateTemplate(nodeData.to, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      
      const message = interpolateTemplate(nodeData.message, {
        ...context.state.nodeResults,
        input: context.state.input,
      });

      const mediaUrl = nodeData.mediaUrl
        ? interpolateTemplate(nodeData.mediaUrl, {
            ...context.state.nodeResults,
            input: context.state.input,
          })
        : undefined;

      // Build headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (apiKey) {
        headers['apikey'] = apiKey;
      }

      let response;
      
      switch (nodeData.channel) {
        case 'whatsapp':
          // Evolution API WhatsApp endpoint
          const whatsappUrl = `${baseUrl}/message/sendText/${instanceName}`;
          response = await axios.post(
            whatsappUrl,
            {
              number: to,
              text: message,
              ...(mediaUrl && { mediaUrl }),
            },
            {
              headers,
              timeout: 30000,
            }
          );
          break;

        case 'instagram':
          // Evolution API Instagram endpoint (if supported)
          const instagramUrl = `${baseUrl}/instagram/sendMessage/${instanceName}`;
          response = await axios.post(
            instagramUrl,
            {
              username: to,
              message: message,
              ...(mediaUrl && { mediaUrl }),
            },
            {
              headers,
              timeout: 30000,
            }
          );
          break;

        case 'telegram':
          // Evolution API Telegram endpoint (if supported)
          const telegramUrl = `${baseUrl}/telegram/sendMessage/${instanceName}`;
          response = await axios.post(
            telegramUrl,
            {
              chatId: to,
              message: message,
              ...(mediaUrl && { mediaUrl }),
            },
            {
              headers,
              timeout: 30000,
            }
          );
          break;

        case 'email':
          // Evolution API Email endpoint (if supported)
          const emailUrl = `${baseUrl}/email/send/${instanceName}`;
          response = await axios.post(
            emailUrl,
            {
              to: to,
              subject: message.split('\n')[0] || 'Mensagem do DuilioBot',
              body: message,
            },
            {
              headers,
              timeout: 30000,
            }
          );
          break;

        default:
          throw new Error(`Canal não suportado: ${nodeData.channel}`);
      }

      return this.createSuccessResult({
        sent: true,
        messageId: response.data?.key?.id || response.data?.id || response.data?.messageId,
        channel: nodeData.channel,
        to: to,
        response: response.data,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || 
                           error.response?.data?.error || 
                           error.message;
        return this.createErrorResult(
          `Evolution API error (${nodeData.channel}): ${errorMessage}`,
          error.stack
        );
      }
      
      return this.createErrorResult(
        `Unknown Evolution API error (${nodeData.channel})`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
