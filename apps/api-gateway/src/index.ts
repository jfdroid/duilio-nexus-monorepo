/**
 * API Gateway - Fastify server
 * Handles authentication, webhooks, and CRUD operations
 */

import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import dotenv from 'dotenv';

import { authRoutes } from './routes/auth';
import { workflowRoutes } from './routes/workflows';
import { executionRoutes } from './routes/executions';
import { webhookRoutes } from './routes/webhooks';

// Load environment variables
dotenv.config();

const fastify = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
}).withTypeProvider<TypeBoxTypeProvider>();

// Start server
const start = async () => {
  try {
    // Register plugins
    await fastify.register(cors, {
      origin: process.env.CORS_ORIGIN || '*',
    });

    await fastify.register(jwt, {
      secret: process.env.JWT_SECRET || 'change-this-secret-in-production',
    });

    await fastify.register(rateLimit, {
      max: 100,
      timeWindow: '1 minute',
    });

    // Health check
    fastify.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    // Register routes
    await fastify.register(authRoutes);
    await fastify.register(workflowRoutes, { prefix: '/api/workflows' });
    await fastify.register(executionRoutes, { prefix: '/api/executions' });
    await fastify.register(webhookRoutes, { prefix: '/webhooks' });

    const port = parseInt(process.env.API_PORT || '3000');
    const host = process.env.API_HOST || '0.0.0.0';

    await fastify.listen({ port, host });
    console.log(`🚀 API Gateway running on http://localhost:${port}`);
    console.log(`📚 Health check: http://localhost:${port}/health`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();

// Export for testing
export { fastify };
