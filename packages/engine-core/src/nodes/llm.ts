/**
 * LLM Node - Ollama integration
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { LLMNode as LLMNodeType } from '@nexus/shared-types';
import axios from 'axios';

interface OllamaResponse {
  model?: string;
  created_at?: string;
  response: string;
  done: boolean;
  error?: string;
}

export class LLMNode extends BaseNode {
  private ollamaBaseUrl: string;

  constructor(ollamaBaseUrl: string = 'http://localhost:11434') {
    super();
    this.ollamaBaseUrl = ollamaBaseUrl;
  }

  /**
   * Check if Ollama is available and model exists
   */
  private async checkOllamaHealth(): Promise<{ available: boolean; error?: string }> {
    try {
      await axios.get(`${this.ollamaBaseUrl}/api/tags`, { timeout: 5000 });
      return { available: true };
    } catch (error) {
      return {
        available: false,
        error: axios.isAxiosError(error)
          ? `Ollama não está disponível: ${error.message}`
          : 'Ollama não está disponível',
      };
    }
  }

  /**
   * Check if model is installed
   */
  private async checkModel(model: string): Promise<{ installed: boolean; error?: string }> {
    try {
      const response = await axios.get(`${this.ollamaBaseUrl}/api/tags`, { timeout: 5000 });
      const models = (response.data.models || []).map((m: any) => m.name);
      const isInstalled = models.some((m: string) => m.includes(model) || model.includes(m.split(':')[0]));
      
      if (!isInstalled) {
        return {
          installed: false,
          error: `Modelo "${model}" não está instalado. Modelos disponíveis: ${models.join(', ') || 'nenhum'}`,
        };
      }
      return { installed: true };
    } catch (error) {
      return {
        installed: false,
        error: axios.isAxiosError(error)
          ? `Erro ao verificar modelos: ${error.message}`
          : 'Erro ao verificar modelos',
      };
    }
  }

  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<LLMNodeType['data']>(context);
    
    try {
      // 1. Validate prompt
      if (!nodeData.prompt || nodeData.prompt.trim().length === 0) {
        return this.createErrorResult('Prompt não pode estar vazio');
      }

      // 2. Validate model
      if (!nodeData.model || nodeData.model.trim().length === 0) {
        return this.createErrorResult('Modelo não especificado');
      }

      // 3. Check Ollama availability
      const healthCheck = await this.checkOllamaHealth();
      if (!healthCheck.available) {
        return this.createErrorResult(healthCheck.error || 'Ollama não está disponível');
      }

      // 4. Check if model is installed
      const modelCheck = await this.checkModel(nodeData.model);
      if (!modelCheck.installed) {
        return this.createErrorResult(
          modelCheck.error || `Modelo "${nodeData.model}" não está instalado`
        );
      }

      // 5. Interpolate prompt with previous results
      let prompt = nodeData.prompt;
      const previousResults = context.previousResults;
      
      // Enhanced template interpolation: {{key}} or {{key.path}}
      prompt = prompt.replace(/\{\{([\w.]+)\}\}/g, (match, key) => {
        const keys = key.split('.');
        let value: any = previousResults;
        
        for (const k of keys) {
          if (value && typeof value === 'object') {
            value = value[k];
          } else {
            return match; // Key not found, return original
          }
        }
        
        return value !== undefined ? String(value) : match;
      });

      // 6. Prepare request
      const requestBody: any = {
        model: nodeData.model,
        prompt,
        stream: false,
      };

      // Add options only if provided
      if (nodeData.temperature !== undefined || nodeData.maxTokens !== undefined) {
        requestBody.options = {};
        if (nodeData.temperature !== undefined) {
          requestBody.options.temperature = nodeData.temperature;
        }
        if (nodeData.maxTokens !== undefined) {
          requestBody.options.num_predict = nodeData.maxTokens;
        }
      }

      // 7. Call Ollama API
      const response = await axios.post<OllamaResponse>(
        `${this.ollamaBaseUrl}/api/generate`,
        requestBody,
        {
          timeout: 120000, // 2 minutes for LLM
        }
      );

      // 8. Check for errors in response
      if (response.data.error) {
        return this.createErrorResult(
          `Ollama retornou erro: ${response.data.error}`
        );
      }

      if (!response.data.response) {
        return this.createErrorResult('Ollama retornou resposta vazia');
      }

      // 9. Return success
      return this.createSuccessResult({
        response: response.data.response,
        model: response.data.model || nodeData.model,
        done: response.data.done ?? true,
        prompt: prompt, // Include interpolated prompt for debugging
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // More detailed error messages
        if (error.code === 'ECONNREFUSED') {
          return this.createErrorResult(
            `Não foi possível conectar ao Ollama em ${this.ollamaBaseUrl}. Verifique se o Ollama está rodando.`
          );
        }
        if (error.code === 'ETIMEDOUT') {
          return this.createErrorResult(
            'Timeout ao chamar Ollama. O modelo pode estar muito lento ou o servidor sobrecarregado.'
          );
        }
        if (error.response) {
          const status = error.response.status;
          const data = error.response.data as any;
          return this.createErrorResult(
            `Erro HTTP ${status}: ${data?.error || data?.message || error.message}`
          );
        }
        return this.createErrorResult(
          `Erro de conexão com Ollama: ${error.message}`,
          error.stack
        );
      }
      
      return this.createErrorResult(
        'Erro desconhecido ao executar LLM',
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
