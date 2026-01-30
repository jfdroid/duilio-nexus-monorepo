/**
 * Workflow processor - Executes workflow jobs
 */

import { prisma, updateExecutionStatus, addExecutionLog } from '@nexus/db';
import { GraphBuilder } from '@nexus/engine-core';
import type { ExecutionState } from '@nexus/engine-core';

interface WorkflowJobData {
  executionId: string;
  workflowId: string;
  inputData: Record<string, unknown>;
}

export async function processWorkflowJob(data: WorkflowJobData) {
  const { executionId, workflowId, inputData } = data;

  try {
    // Update execution status
    await updateExecutionStatus(executionId, 'RUNNING');

    // Get workflow
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    // Add log
    await addExecutionLog(executionId, {
      timestamp: new Date(),
      level: 'info',
      message: 'Workflow execution started',
    });

    // Build graph from workflow JSON
    const graphBuilder = new GraphBuilder(
      {
        nodes: workflow.nodesJson as any,
        edges: workflow.edgesJson as any,
      },
      process.env.OLLAMA_BASE_URL || 'http://localhost:11434'
    );

    const compiledGraph = graphBuilder.compile();

    // Create initial state
    const initialState: ExecutionState = {
      input: inputData,
      executionId,
      workflowId,
      nodeResults: {},
      metadata: {
        startedAt: new Date(),
        visitedNodes: [],
      },
    };

    // Execute graph
    const finalState = await compiledGraph.execute(initialState);

    // Check for approval requirement
    if (finalState.waitingForApproval) {
      await updateExecutionStatus(executionId, 'WAITING_APPROVAL');
      await prisma.execution.update({
        where: { id: executionId },
        data: {
          approvalNodeId: finalState.waitingForApproval.nodeId,
          approvalRequestedAt: finalState.waitingForApproval.requestedAt,
        },
      });

      await addExecutionLog(executionId, {
        timestamp: new Date(),
        level: 'info',
        message: `Waiting for approval at node: ${finalState.waitingForApproval.nodeId}`,
        nodeId: finalState.waitingForApproval.nodeId,
      });

      return { status: 'WAITING_APPROVAL', state: finalState };
    }

    // Check for errors
    if (finalState.error) {
      await updateExecutionStatus(
        executionId,
        'FAILED',
        finalState.error.message,
        finalState.error.stack
      );

      await addExecutionLog(executionId, {
        timestamp: new Date(),
        level: 'error',
        message: finalState.error.message,
        nodeId: finalState.error.nodeId,
      });

      return { status: 'FAILED', error: finalState.error };
    }

    // Success
    await updateExecutionStatus(executionId, 'COMPLETED');
    await prisma.execution.update({
      where: { id: executionId },
      data: {
        outputData: finalState.nodeResults as any,
        currentState: finalState as any,
      },
    });

    await addExecutionLog(executionId, {
      timestamp: new Date(),
      level: 'info',
      message: 'Workflow execution completed successfully',
    });

    // Update workflow run count
    await prisma.workflow.update({
      where: { id: workflowId },
      data: {
        runCount: { increment: 1 },
        lastRunAt: new Date(),
      },
    });

    return { status: 'COMPLETED', output: finalState.nodeResults };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;

    await updateExecutionStatus(executionId, 'FAILED', errorMessage, errorStack);

    await addExecutionLog(executionId, {
      timestamp: new Date(),
      level: 'error',
      message: errorMessage,
      metadata: { stack: errorStack },
    });

    throw error;
  }
}
