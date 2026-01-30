/**
 * Ollama API Routes
 * Proxy routes to interact with Ollama service
 */

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import axios from 'axios';
import { authenticate } from '../middleware/auth';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

export async function ollamaRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook('onRequest', authenticate);

  // Get Ollama version and health
  fastify.get('/health', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const response = await axios.get(`${OLLAMA_URL}/api/version`, {
        timeout: 5000,
      });
      return {
        available: true,
        version: response.data.version,
        url: OLLAMA_URL,
      };
    } catch (error: any) {
      return reply.status(503).send({
        available: false,
        error: axios.isAxiosError(error)
          ? error.message
          : 'Ollama não está disponível',
        url: OLLAMA_URL,
      });
    }
  });

  // List all installed models
  fastify.get('/models', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const response = await axios.get(`${OLLAMA_URL}/api/tags`, {
        timeout: 10000,
      });
      
      const models = (response.data.models || []).map((model: any) => ({
        name: model.name,
        size: model.size,
        modifiedAt: model.modified_at,
        digest: model.digest,
        details: model.details,
        // Calculate human-readable size
        sizeGB: model.size ? (model.size / 1024 / 1024 / 1024).toFixed(2) : null,
      }));

      return { models };
    } catch (error: any) {
      return reply.status(503).send({
        error: axios.isAxiosError(error)
          ? `Erro ao listar modelos: ${error.message}`
          : 'Erro ao listar modelos',
        models: [],
      });
    }
  });

  // Get model details
  fastify.get('/models/:modelName', async (
    request: FastifyRequest<{ Params: { modelName: string } }>,
    reply: FastifyReply
  ) => {
    const { modelName } = request.params;
    
    try {
      // First, get all models to find the specific one
      const tagsResponse = await axios.get(`${OLLAMA_URL}/api/tags`, {
        timeout: 10000,
      });
      
      const model = (tagsResponse.data.models || []).find(
        (m: any) => m.name === modelName || m.name.includes(modelName)
      );

      if (!model) {
        return reply.status(404).send({
          error: `Modelo "${modelName}" não encontrado`,
        });
      }

      // Try to get model info (if available)
      let modelInfo = null;
      try {
        const showResponse = await axios.post(
          `${OLLAMA_URL}/api/show`,
          { name: modelName },
          { timeout: 10000 }
        );
        modelInfo = showResponse.data;
      } catch (e) {
        // Model info not available, that's ok
      }

      return {
        name: model.name,
        size: model.size,
        modifiedAt: model.modified_at,
        digest: model.digest,
        details: model.details,
        sizeGB: model.size ? (model.size / 1024 / 1024 / 1024).toFixed(2) : null,
        info: modelInfo,
      };
    } catch (error: any) {
      return reply.status(503).send({
        error: axios.isAxiosError(error)
          ? `Erro ao buscar modelo: ${error.message}`
          : 'Erro ao buscar modelo',
      });
    }
  });

  // Install/pull a model
  fastify.post('/models/:modelName/pull', async (
    request: FastifyRequest<{ Params: { modelName: string } }>,
    reply: FastifyReply
  ) => {
    const { modelName } = request.params;
    
    try {
      // Start pull (async)
      const pullResponse = await axios.post(
        `${OLLAMA_URL}/api/pull`,
        { name: modelName },
        {
          timeout: 300000, // 5 minutes
          // Don't wait for completion, return immediately
        }
      );

      return {
        message: `Instalação do modelo "${modelName}" iniciada`,
        model: modelName,
        status: 'pulling',
      };
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        return reply.status(error.response.status).send({
          error: error.response.data?.error || `Erro ao instalar modelo: ${error.message}`,
        });
      }
      return reply.status(503).send({
        error: axios.isAxiosError(error)
          ? `Erro ao instalar modelo: ${error.message}`
          : 'Erro ao instalar modelo',
      });
    }
  });

  // Delete a model
  fastify.delete('/models/:modelName', async (
    request: FastifyRequest<{ Params: { modelName: string } }>,
    reply: FastifyReply
  ) => {
    const { modelName } = request.params;
    
    try {
      await axios.delete(`${OLLAMA_URL}/api/delete`, {
        data: { name: modelName },
        timeout: 30000,
      });

      return {
        message: `Modelo "${modelName}" deletado com sucesso`,
        model: modelName,
      };
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        return reply.status(error.response.status).send({
          error: error.response.data?.error || `Erro ao deletar modelo: ${error.message}`,
        });
      }
      return reply.status(503).send({
        error: axios.isAxiosError(error)
          ? `Erro ao deletar modelo: ${error.message}`
          : 'Erro ao deletar modelo',
      });
    }
  });

  // Test model generation (quick test)
  fastify.post('/models/:modelName/test', async (
    request: FastifyRequest<{ 
      Params: { modelName: string };
      Body: { prompt?: string };
    }>,
    reply: FastifyReply
  ) => {
    const { modelName } = request.params;
    const { prompt = 'Responda apenas: "Modelo funcionando!"' } = request.body || {};
    
    try {
      const response = await axios.post(
        `${OLLAMA_URL}/api/generate`,
        {
          model: modelName,
          prompt,
          stream: false,
        },
        {
          timeout: 60000, // 1 minute
        }
      );

      return {
        success: true,
        model: modelName,
        response: response.data.response,
        done: response.data.done,
      };
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        return reply.status(error.response.status).send({
          error: error.response.data?.error || `Erro ao testar modelo: ${error.message}`,
        });
      }
      return reply.status(503).send({
        error: axios.isAxiosError(error)
          ? `Erro ao testar modelo: ${error.message}`
          : 'Erro ao testar modelo',
      });
    }
  });
}
