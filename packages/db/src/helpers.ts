/**
 * Database helper functions and utilities
 */

import { prisma } from './index';
import type { ExecutionStatus } from '@nexus/shared-types';

/**
 * Get user with workflows count
 */
export async function getUserWithWorkflows(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      workflows: {
        select: {
          id: true,
          name: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          runCount: true,
        },
      },
      _count: {
        select: {
          workflows: true,
        },
      },
    },
  });
}

/**
 * Get workflow with execution count
 */
export async function getWorkflowWithExecutions(workflowId: string) {
  return prisma.workflow.findUnique({
    where: { id: workflowId },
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
      _count: {
        select: {
          executions: true,
        },
      },
    },
  });
}

/**
 * Get executions by status
 */
export async function getExecutionsByStatus(
  status: ExecutionStatus,
  limit: number = 50,
  offset: number = 0
) {
  return prisma.execution.findMany({
    where: { status },
    take: limit,
    skip: offset,
    orderBy: { startedAt: 'desc' },
    include: {
      workflow: {
        select: {
          id: true,
          name: true,
          userId: true,
        },
      },
    },
  });
}

/**
 * Get pending approvals for a user
 */
export async function getPendingApprovals(userId: string) {
  // Get workflows owned by user
  const workflows = await prisma.workflow.findMany({
    where: { userId },
    select: { id: true },
  });

  const workflowIds = workflows.map((w) => w.id);

  return prisma.execution.findMany({
    where: {
      workflowId: { in: workflowIds },
      status: 'WAITING_APPROVAL',
    },
    include: {
      workflow: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { approvalRequestedAt: 'desc' },
  });
}

/**
 * Update execution status with logging
 */
export async function updateExecutionStatus(
  executionId: string,
  status: ExecutionStatus,
  errorMessage?: string,
  errorStack?: string
) {
  // Validate executionId
  if (!executionId || typeof executionId !== 'string') {
    throw new Error(`Invalid executionId: ${executionId} (type: ${typeof executionId})`);
  }

  const updateData: {
    status: ExecutionStatus;
    errorMessage?: string;
    errorStack?: string;
    finishedAt?: Date;
    durationMs?: number;
  } = {
    status,
  };

  if (errorMessage) {
    updateData.errorMessage = errorMessage;
  }

  if (errorStack) {
    updateData.errorStack = errorStack;
  }

  if (status === 'COMPLETED' || status === 'FAILED' || status === 'CANCELLED') {
    const execution = await prisma.execution.findUnique({
      where: { id: executionId },
      select: { startedAt: true },
    });

    if (execution) {
      updateData.finishedAt = new Date();
      updateData.durationMs =
        updateData.finishedAt.getTime() - execution.startedAt.getTime();
    }
  }

  return prisma.execution.update({
    where: { id: executionId },
    data: updateData,
  });
}

/**
 * Add log entry to execution
 */
export async function addExecutionLog(
  executionId: string,
  logEntry: {
    timestamp: Date;
    level: 'info' | 'warn' | 'error' | 'debug';
    message: string;
    nodeId?: string;
    metadata?: Record<string, unknown>;
  }
) {
  const execution = await prisma.execution.findUnique({
    where: { id: executionId },
    select: { logs: true },
  });

  if (!execution) {
    throw new Error(`Execution ${executionId} not found`);
  }

  const logs = (execution.logs as unknown[]) || [];
  logs.push(logEntry);

  return prisma.execution.update({
    where: { id: executionId },
    data: { logs: logs as any },
  });
}

