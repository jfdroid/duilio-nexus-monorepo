/**
 * Approval Routes
 * Handle workflow execution approvals (human-in-the-loop)
 */

import { Type, type Static } from '@sinclair/typebox';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@nexus/db';
import { authenticate } from '../middleware/auth';
import { Queue } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config();

// BullMQ queue for resuming workflows after approval
const workflowQueue = new Queue('workflow-execution', {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
  },
});

// Schema for approval response
const ApprovalResponseSchema = Type.Object({
  approved: Type.Boolean(),
  comment: Type.Optional(Type.String()),
});

export async function approvalRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook('onRequest', authenticate);

  // Get all executions waiting for approval
  fastify.get('/pending', async (request: FastifyRequest) => {
    const user = (request as any).user;
    
    const executions = await prisma.execution.findMany({
      where: {
        status: 'WAITING_APPROVAL',
        workflow: {
          userId: user.userId,
        },
      },
      include: {
        workflow: {
          select: {
            id: true,
            name: true,
            nodesJson: true,
          },
        },
      },
      orderBy: {
        startedAt: 'desc',
      },
    });

    return {
      executions: executions.map((exec) => ({
        id: exec.id,
        workflowId: exec.workflowId,
        workflowName: exec.workflow.name,
        startedAt: exec.startedAt,
        approvalNodeId: exec.approvalNodeId,
        approvalRequestedAt: exec.approvalRequestedAt,
        inputData: exec.inputData,
        currentState: exec.currentState,
        // Get approval node details
        approvalNode: exec.approvalNodeId
          ? (exec.workflow.nodesJson as any[])?.find((n: any) => n.id === exec.approvalNodeId)
          : null,
      })),
    };
  });

  // Get a specific execution waiting for approval
  fastify.get('/:executionId', async (
    request: FastifyRequest<{ Params: { executionId: string } }>,
    reply: FastifyReply
  ) => {
    const { executionId } = request.params;
    const user = (request as any).user;

    const execution = await prisma.execution.findFirst({
      where: {
        id: executionId,
        status: 'WAITING_APPROVAL',
        workflow: {
          userId: user.userId,
        },
      },
      include: {
        workflow: {
          select: {
            id: true,
            name: true,
            nodesJson: true,
            edgesJson: true,
          },
        },
      },
    });

    if (!execution) {
      return reply.status(404).send({
        error: 'Execution not found or not waiting for approval',
      });
    }

    return {
      execution: {
        id: execution.id,
        workflowId: execution.workflowId,
        workflowName: execution.workflow.name,
        startedAt: execution.startedAt,
        approvalNodeId: execution.approvalNodeId,
        approvalRequestedAt: execution.approvalRequestedAt,
        inputData: execution.inputData,
        currentState: execution.currentState,
        nodeResults: (execution.currentState as any)?.nodeResults || {},
        approvalNode: execution.approvalNodeId
          ? (execution.workflow.nodesJson as any[])?.find((n: any) => n.id === execution.approvalNodeId)
          : null,
      },
    };
  });

  // Approve or reject an execution
  fastify.post(
    '/:executionId/respond',
    {
      schema: {
        body: ApprovalResponseSchema,
      },
    },
    async (
      request: FastifyRequest<{
        Params: { executionId: string };
        Body: Static<typeof ApprovalResponseSchema>;
      }>,
      reply: FastifyReply
    ) => {
      const { executionId } = request.params;
      const { approved, comment } = request.body;
      const user = (request as any).user;

      // Find execution
      const execution = await prisma.execution.findFirst({
        where: {
          id: executionId,
          status: 'WAITING_APPROVAL',
          workflow: {
            userId: user.userId,
          },
        },
        include: {
          workflow: true,
        },
      });

      if (!execution) {
        return reply.status(404).send({
          error: 'Execution not found or not waiting for approval',
        });
      }

      // Update execution with approval response
      const updatedExecution = await prisma.execution.update({
        where: { id: executionId },
        data: {
          approvalResponse: {
            approved,
            comment: comment || null,
            respondedAt: new Date(),
            respondedBy: user.userId,
          },
          status: approved ? 'RUNNING' : 'FAILED',
          errorMessage: approved ? null : `Rejected by user: ${comment || 'No comment'}`,
        },
      });

      // If approved, resume workflow execution
      if (approved) {
        try {
          // Get current state from execution
          const currentState = execution.currentState as any;
          
          if (!currentState) {
            return reply.status(400).send({
              error: 'No current state found to resume from',
            });
          }
          
          // Add job to queue to resume execution
          await workflowQueue.add(
            'resume-workflow',
            {
              executionId,
              workflowId: execution.workflowId,
              action: 'approve',
              resumeFromState: currentState,
              approvalGranted: true,
            },
            {
              jobId: `resume-${executionId}`,
              attempts: 3,
            }
          );

          // Add log
          await prisma.execution.update({
            where: { id: executionId },
            data: {
              logs: {
                push: {
                  timestamp: new Date(),
                  level: 'info',
                  message: `Approval granted by user. Resuming workflow execution.`,
                  nodeId: execution.approvalNodeId,
                  metadata: { comment },
                },
              },
            },
          });
        } catch (error: any) {
          console.error('Error resuming workflow after approval:', error);
          return reply.status(500).send({
            error: 'Failed to resume workflow execution',
            details: error.message,
          });
        }
      } else {
        // Add log for rejection
        await prisma.execution.update({
          where: { id: executionId },
          data: {
            logs: {
              push: {
                timestamp: new Date(),
                level: 'warn',
                message: `Approval rejected by user: ${comment || 'No comment'}`,
                nodeId: execution.approvalNodeId,
                metadata: { comment },
              },
            },
          },
        });
      }

      return {
        message: approved ? 'Approval granted. Workflow will resume.' : 'Approval rejected. Workflow stopped.',
        execution: {
          id: updatedExecution.id,
          status: updatedExecution.status,
          approvalResponse: updatedExecution.approvalResponse,
        },
      };
    }
  );
}
