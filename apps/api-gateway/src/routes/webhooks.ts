/**
 * Webhook routes
 */

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@nexus/db';
import { Queue } from 'bullmq';

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = parseInt(process.env.REDIS_PORT || '6379');
const redisPassword = process.env.REDIS_PASSWORD || undefined;

const redisConnection: any = {
  host: redisHost,
  port: redisPort,
};

if (redisPassword && redisPassword.trim() !== '') {
  redisConnection.password = redisPassword.trim();
}

const workflowQueue = new Queue('workflow-execution', {
  connection: redisConnection,
});

export async function webhookRoutes(fastify: FastifyInstance) {
  // Webhook endpoint - no authentication required (uses path as secret)
  fastify.post('/:path', async (request: FastifyRequest<{ Params: { path: string } }>, reply: FastifyReply) => {
    const { path } = request.params;
    const body = request.body;

    // Find workflow by webhook path
    const workflow = await prisma.workflow.findFirst({
      where: {
        webhookPath: path,
        isActive: true,
        triggerType: 'webhook',
      },
    });

    if (!workflow) {
      return reply.status(404).send({ error: 'Webhook not found' });
    }

    // Create execution
    const execution = await prisma.execution.create({
      data: {
        workflowId: workflow.id,
        status: 'PENDING',
        inputData: (body as any) || {},
        logs: [],
      },
    });

    // Add to queue
    await workflowQueue.add('execute-workflow', {
      executionId: execution.id,
      workflowId: workflow.id,
      inputData: body,
    });

    return {
      message: 'Workflow execution queued',
      executionId: execution.id,
    };
  });
}
