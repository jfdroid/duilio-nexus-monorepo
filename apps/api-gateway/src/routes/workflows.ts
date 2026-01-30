/**
 * Workflow routes
 */

import { Type, type Static } from '@sinclair/typebox';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@nexus/db';
import { authenticate } from '../middleware/auth';
import { Queue } from 'bullmq';

const workflowQueue = new Queue('workflow-execution', {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
  },
});

const CreateWorkflowSchema = Type.Object({
  name: Type.String(),
  description: Type.Optional(Type.String()),
  nodesJson: Type.Array(Type.Any()),
  edgesJson: Type.Array(Type.Any()),
  triggerType: Type.Union([
    Type.Literal('webhook'),
    Type.Literal('schedule'),
    Type.Literal('manual'),
    Type.Literal('event'),
  ]),
  webhookPath: Type.Optional(Type.String()),
  scheduleCron: Type.Optional(Type.String()),
});

const UpdateWorkflowSchema = Type.Partial(CreateWorkflowSchema);

export async function workflowRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook('onRequest', authenticate);

  // Get all workflows
  fastify.get('/', async (request: FastifyRequest) => {
    const userId = (request.user as any).userId;

    const workflows = await prisma.workflow.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        description: true,
        isActive: true,
        triggerType: true,
        webhookPath: true,
        createdAt: true,
        updatedAt: true,
        lastRunAt: true,
        runCount: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return { workflows };
  });

  // Get workflow by ID
  fastify.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const userId = (request.user as any).userId;
    const { id } = request.params;

    const workflow = await prisma.workflow.findFirst({
      where: { id, userId },
      include: {
        executions: {
          take: 10,
          orderBy: { startedAt: 'desc' },
          select: {
            id: true,
            status: true,
            startedAt: true,
            finishedAt: true,
            durationMs: true,
          },
        },
      },
    });

    if (!workflow) {
      return reply.status(404).send({ error: 'Workflow not found' });
    }

    return { workflow };
  });

  // Create workflow
  fastify.post(
    '/',
    {
      schema: {
        body: CreateWorkflowSchema,
      },
    },
    async (request: FastifyRequest<{ Body: Static<typeof CreateWorkflowSchema> }>) => {
      const userId = (request.user as any).userId;
      const { name, description, nodesJson, edgesJson, triggerType, webhookPath, scheduleCron } = request.body;

      // Generate webhook path if not provided
      const finalWebhookPath = webhookPath || `webhook-${Date.now()}-${Math.random().toString(36).substring(7)}`;

      const workflow = await prisma.workflow.create({
        data: {
          userId,
          name,
          description,
          nodesJson: nodesJson as any,
          edgesJson: edgesJson as any,
          triggerType,
          webhookPath: triggerType === 'webhook' ? finalWebhookPath : null,
          scheduleCron: triggerType === 'schedule' ? scheduleCron : null,
        },
      });

      return { workflow };
    }
  );

  // Update workflow
  fastify.patch(
    '/:id',
    {
      schema: {
        body: UpdateWorkflowSchema,
      },
    },
    async (
      request: FastifyRequest<{ Params: { id: string }; Body: Static<typeof UpdateWorkflowSchema> }>,
      reply: FastifyReply
    ) => {
      const userId = (request.user as any).userId;
      const { id } = request.params;
      const updateData = request.body;

      const workflow = await prisma.workflow.updateMany({
        where: { id, userId },
        data: updateData as any,
      });

      if (workflow.count === 0) {
        return reply.status(404).send({ error: 'Workflow not found' });
      }

      const updated = await prisma.workflow.findUnique({
        where: { id },
      });

      return { workflow: updated };
    }
  );

  // Delete workflow
  fastify.delete('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const userId = (request.user as any).userId;
    const { id } = request.params;

    const workflow = await prisma.workflow.deleteMany({
      where: { id, userId },
    });

    if (workflow.count === 0) {
      return reply.status(404).send({ error: 'Workflow not found' });
    }

    return { message: 'Workflow deleted' };
  });

  // Execute workflow manually
  fastify.post('/:id/execute', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const userId = (request.user as any).userId;
    const { id } = request.params;
    const inputData = (request.body as any)?.inputData || {};

    const workflow = await prisma.workflow.findFirst({
      where: { id, userId },
    });

    if (!workflow) {
      return reply.status(404).send({ error: 'Workflow not found' });
    }

    // Create execution
    const execution = await prisma.execution.create({
      data: {
        workflowId: id,
        status: 'PENDING',
        inputData: inputData as any,
        logs: [],
      },
    });

    // Add to queue
    await workflowQueue.add('execute-workflow', {
      executionId: execution.id,
      workflowId: id,
      inputData,
    });

    return { execution };
  });
}
