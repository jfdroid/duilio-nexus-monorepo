/**
 * LLM Node - Ollama integration
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { LLMNode as LLMNodeType } from '@nexus/shared-types';
import axios from 'axios';

interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}

export class LLMNode extends BaseNode {
  private ollamaBaseUrl: string;

  constructor(ollamaBaseUrl: string = 'http://localhost:11434') {
    super();
    this.ollamaBaseUrl = ollamaBaseUrl;
  }

  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<LLMNodeType['data']>(context);
    
    try {
      // Interpolate prompt with previous results
      let prompt = nodeData.prompt;
      const previousResults = context.previousResults;
      
      // Simple template interpolation: {{key}}
      prompt = prompt.replace(/\{\{(\w+)\}\}/g, (match, key) => {
        const value = previousResults[key];
        return value !== undefined ? String(value) : match;
      });

      const requestBody = {
        model: nodeData.model,
        prompt,
        stream: false,
        options: {
          temperature: nodeData.temperature ?? 0.7,
          num_predict: nodeData.maxTokens,
        },
      };

      const response = await axios.post<OllamaResponse>(
        `${this.ollamaBaseUrl}/api/generate`,
        requestBody,
        {
          timeout: 120000, // 2 minutes for LLM
        }
      );

      return this.createSuccessResult({
        response: response.data.response,
        model: response.data.model,
        done: response.data.done,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return this.createErrorResult(
          `Ollama error: ${error.message}`,
          error.stack
        );
      }
      
      return this.createErrorResult(
        'Unknown LLM error',
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
