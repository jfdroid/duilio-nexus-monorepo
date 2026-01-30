/**
 * Execution routes
 */

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@nexus/db';
import { authenticate } from '../middleware/auth';

export async function executionRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook('onRequest', authenticate);

  // Get executions
  fastify.get('/', async (request: FastifyRequest) => {
    const userId = (request.user as any).userId;
    const workflowId = (request.query as any)?.workflowId;

    const executions = await prisma.execution.findMany({
      where: {
        workflow: {
          userId,
          ...(workflowId ? { id: workflowId } : {}),
        },
      },
      include: {
        workflow: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { startedAt: 'desc' },
      take: 50,
    });

    return { executions };
  });

  // Get execution by ID
  fastify.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const userId = (request.user as any).userId;
    const { id } = request.params;

    const execution = await prisma.execution.findFirst({
      where: {
        id,
        workflow: {
          userId,
        },
      },
      include: {
        workflow: {
          select: {
            id: true,
            name: true,
            description: true,
            nodesJson: true,
            edgesJson: true,
          },
        },
      },
    });

    if (!execution) {
      return reply.status(404).send({ error: 'Execution not found' });
    }

    return { execution };
  });
}
