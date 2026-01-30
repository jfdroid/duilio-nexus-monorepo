/**
 * API Gateway - Fastify server
 * Handles authentication, webhooks, and CRUD operations
 */

import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import dotenv from 'dotenv';

import { authRoutes } from './routes/auth';
import { workflowRoutes } from './routes/workflows';
import { executionRoutes } from './routes/executions';
import { webhookRoutes } from './routes/webhooks';
import { adminRoutes } from './routes/admin';
import { ollamaRoutes } from './routes/ollama';
import { approvalRoutes } from './routes/approvals';
import { websocketRoutes } from './routes/websocket';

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

    await fastify.register(websocket);

    // Health check
    fastify.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

        // Register routes
        await fastify.register(authRoutes, { prefix: '/api/auth' });
        await fastify.register(workflowRoutes, { prefix: '/api/workflows' });
        await fastify.register(executionRoutes, { prefix: '/api/executions' });
        await fastify.register(webhookRoutes, { prefix: '/webhooks' });
        await fastify.register(adminRoutes, { prefix: '/api/admin' });
        await fastify.register(ollamaRoutes, { prefix: '/api/ollama' });
        await fastify.register(approvalRoutes, { prefix: '/api/approvals' });
        await fastify.register(websocketRoutes);

    const port = parseInt(process.env.API_PORT || '3000');
    const host = process.env.API_HOST || '0.0.0.0';

    await fastify.listen({ port, host });
    console.log(`\n${'='.repeat(80)}`);
    console.log(`🚀 API Gateway started successfully!`);
    console.log(`   URL: http://localhost:${port}`);
    console.log(`   Health: http://localhost:${port}/health`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`${'='.repeat(80)}\n`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();

// Export for testing
export { fastify };
