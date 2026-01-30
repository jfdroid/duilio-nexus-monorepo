/**
 * Workflow processor - Executes workflow jobs
 */

import { prisma, updateExecutionStatus, addExecutionLog, debitCredits } from '@nexus/db';
import { GraphBuilder } from '@nexus/engine-core';
import type { ExecutionState } from '@nexus/engine-core';

interface WorkflowJobData {
  executionId: string;
  workflowId?: string;
  inputData?: Record<string, unknown>;
  resumeFromState?: ExecutionState;
  approvalGranted?: boolean;
}

export async function processWorkflowJob(data: WorkflowJobData) {
  console.log(`\n📦 Processing workflow job`);
  console.log(`   Raw data:`, JSON.stringify(data, null, 2));
  
  const { executionId, workflowId, inputData = {}, resumeFromState, approvalGranted } = data;

  // Validate data
  if (!executionId) {
    throw new Error(`Missing executionId in job data: ${JSON.stringify(data)}`);
  }

  console.log(`   ✅ Data validated`);
  console.log(`   Execution ID: ${executionId}`);
  console.log(`   Workflow ID: ${workflowId}`);
  console.log(`   Input data:`, JSON.stringify(inputData));

  try {
    // Update execution status
    console.log(`   ⏳ Updating status to RUNNING...`);
    console.log(`      Calling updateExecutionStatus with executionId: "${executionId}"`);
    await updateExecutionStatus(executionId, 'RUNNING');
    console.log(`   ✅ Status updated to RUNNING`);

    // Get workflow (use workflowId from data or from execution)
    let finalWorkflowId = workflowId;
    if (!finalWorkflowId) {
      const execution = await prisma.execution.findUnique({
        where: { id: executionId },
        select: { workflowId: true },
      });
      if (!execution) {
        throw new Error(`Execution ${executionId} not found`);
      }
      finalWorkflowId = execution.workflowId;
    }
    
    console.log(`   📋 Fetching workflow from database...`);
    const workflow = await prisma.workflow.findUnique({
      where: { id: finalWorkflowId },
    });

    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    console.log(`   ✅ Workflow found: ${workflow.name}`);
    console.log(`   📊 Nodes: ${Array.isArray(workflow.nodesJson) ? workflow.nodesJson.length : 0}`);
    console.log(`   🔗 Edges: ${Array.isArray(workflow.edgesJson) ? workflow.edgesJson.length : 0}`);

    // Get user for credits check
    const user = await prisma.user.findUnique({
      where: { id: workflow.userId },
      select: { id: true, email: true, credits: true },
    });

    if (!user) {
      throw new Error(`User ${workflow.userId} not found`);
    }

    console.log(`   👤 User: ${user.email} (Credits: ${user.credits})`);

    // Check if workflow has LLM nodes and validate credits
    const hasLLMNode = Array.isArray(workflow.nodesJson) && 
      workflow.nodesJson.some((node: any) => node.type === 'llm');
    
    if (hasLLMNode) {
      const LLM_CREDIT_COST = parseInt(process.env.LLM_CREDIT_COST || '1');
      console.log(`   💰 LLM nodes detected. Credit cost per LLM call: ${LLM_CREDIT_COST}`);
      
      if (user.credits < LLM_CREDIT_COST) {
        const errorMsg = `Insufficient credits. Required: ${LLM_CREDIT_COST}, Available: ${user.credits}`;
        console.error(`   ❌ ${errorMsg}`);
        await updateExecutionStatus(executionId, 'FAILED', errorMsg);
        await addExecutionLog(executionId, {
          timestamp: new Date(),
          level: 'error',
          message: errorMsg,
        });
        throw new Error(errorMsg);
      }
      console.log(`   ✅ Sufficient credits available`);
    }

    // Add log
    await addExecutionLog(executionId, {
      timestamp: new Date(),
      level: 'info',
      message: 'Workflow execution started',
    });

    // Build graph from workflow JSON
    console.log(`   🔨 Building graph from workflow JSON...`);
    const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    console.log(`   🤖 Ollama URL: ${ollamaUrl}`);

    // Use finalWorkflowId instead of workflowId
    const finalWorkflowIdForState = finalWorkflowId;
    
    const graphBuilder = new GraphBuilder(
      {
        nodes: workflow.nodesJson as any,
        edges: workflow.edgesJson as any,
      },
      ollamaUrl
    );

    console.log(`   ✅ GraphBuilder created`);
    console.log(`   🔧 Compiling graph...`);
    const compiledGraph = graphBuilder.compile();
    console.log(`   ✅ Graph compiled successfully`);

    // Create initial state (resume from checkpoint if available)
    console.log(`   📝 Creating initial state...`);
    let initialState: ExecutionState;
    
    if (resumeFromState && approvalGranted) {
      // Resume from previous state after approval
      console.log(`   🔄 Resuming from previous state after approval...`);
      const approvalNodeId = resumeFromState.waitingForApproval?.nodeId;
      
      initialState = {
        ...resumeFromState,
        workflowId: finalWorkflowIdForState, // Ensure workflowId is set
        // Keep approval info temporarily so ApprovalNode knows it was granted
        waitingForApproval: resumeFromState.waitingForApproval,
        // Mark that approval was granted
        metadata: {
          ...resumeFromState.metadata,
          approvalGranted: true,
        },
        // Set current node to approval node so we resume from there
        currentNodeId: approvalNodeId,
      };
      console.log(`   ✅ Resumed from checkpoint at approval node: ${approvalNodeId}`);
    } else {
      // New execution
      initialState = {
        input: inputData,
        executionId,
        workflowId: finalWorkflowIdForState,
        nodeResults: {},
        metadata: {
          startedAt: new Date(),
          visitedNodes: [],
        },
      };
      console.log(`   ✅ Initial state created`);
    }

    // Track LLM node executions for credit billing
    let llmNodesExecuted = 0;
    const LLM_CREDIT_COST = parseInt(process.env.LLM_CREDIT_COST || '1');

    // Execute graph
    console.log(`   ⚡ Executing graph...`);
    // Save state before execution for checkpointing
    await prisma.execution.update({
      where: { id: executionId },
      data: {
        currentState: initialState as any,
      },
    });
    
    const finalState = await compiledGraph.execute(initialState);
    console.log(`   ✅ Graph execution completed`);
    
    // Update state after execution
    await prisma.execution.update({
      where: { id: executionId },
      data: {
        currentState: finalState as any,
      },
    });
    
    // Count LLM nodes that were successfully executed
    if (Array.isArray(workflow.nodesJson)) {
      llmNodesExecuted = workflow.nodesJson.filter((node: any) => {
        return node.type === 'llm' && finalState.nodeResults[node.id] !== undefined;
      }).length;
    }

    // Charge credits for LLM nodes executed
    if (llmNodesExecuted > 0) {
      const totalCost = llmNodesExecuted * LLM_CREDIT_COST;
      console.log(`   💰 Charging ${totalCost} credits for ${llmNodesExecuted} LLM node(s) executed`);
      
      try {
        await debitCredits(
          user.id,
          totalCost,
          `LLM execution: ${llmNodesExecuted} node(s) in workflow "${workflow.name}"`,
          executionId
        );
        console.log(`   ✅ Credits debited successfully. Remaining: ${user.credits - totalCost}`);
        
        await addExecutionLog(executionId, {
          timestamp: new Date(),
          level: 'info',
          message: `Credits debited: ${totalCost} (${llmNodesExecuted} LLM node(s) × ${LLM_CREDIT_COST})`,
        });
      } catch (error: any) {
        console.error(`   ⚠️  Failed to debit credits:`, error.message);
        // Don't fail the execution if credit debit fails - log it
        await addExecutionLog(executionId, {
          timestamp: new Date(),
          level: 'warn',
          message: `Failed to debit credits: ${error.message}`,
        });
      }
    }
    console.log(`   📊 Final state:`, {
      hasError: !!finalState.error,
      waitingForApproval: !!finalState.waitingForApproval,
      nodeResultsCount: Object.keys(finalState.nodeResults || {}).length,
    });

    // Check for approval requirement
    if (finalState.waitingForApproval) {
      await updateExecutionStatus(executionId, 'WAITING_APPROVAL');
      await prisma.execution.update({
        where: { id: executionId },
        data: {
          approvalNodeId: finalState.waitingForApproval.nodeId,
          approvalRequestedAt: finalState.waitingForApproval.requestedAt,
          currentState: finalState as any, // Save state for resuming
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
        finishedAt: new Date(),
        durationMs: Date.now() - finalState.metadata.startedAt.getTime(),
      },
    });

    await addExecutionLog(executionId, {
      timestamp: new Date(),
      level: 'info',
      message: 'Workflow execution completed successfully',
    });

    // Update workflow run count (only for completed executions, not resumed)
    if (!resumeFromState) {
      await prisma.workflow.update({
        where: { id: finalWorkflowIdForState },
        data: {
          runCount: { increment: 1 },
          lastRunAt: new Date(),
        },
      });
    }

    console.log(`   ✅ Workflow execution completed successfully\n`);
    return { status: 'COMPLETED', output: finalState.nodeResults };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;

    console.error(`   ❌ Error processing workflow:`, errorMessage);
    if (errorStack) {
      console.error(`   Stack:`, errorStack);
    }

    await updateExecutionStatus(executionId, 'FAILED', errorMessage, errorStack);

    await addExecutionLog(executionId, {
      timestamp: new Date(),
      level: 'error',
      message: errorMessage,
      metadata: { stack: errorStack },
    });

    console.error(`   ❌ Workflow execution failed\n`);
    throw error;
  }
}
