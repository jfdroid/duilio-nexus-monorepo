/**
 * Workflow Scheduler - Handles cron-based workflow execution
 */

import { Queue } from 'bullmq';
import { prisma } from '@nexus/db';
// @ts-ignore - no types available
import cron from 'node-cron';
import dotenv from 'dotenv';

dotenv.config();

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

export class WorkflowScheduler {
  private scheduledTasks: Map<string, cron.ScheduledTask> = new Map();

  /**
   * Start scheduler - loads all active scheduled workflows
   */
  async start() {
    console.log('📅 Starting Workflow Scheduler...');
    
    // Load all active scheduled workflows
    const scheduledWorkflows = await prisma.workflow.findMany({
      where: {
        isActive: true,
        triggerType: 'schedule',
        scheduleCron: { not: null },
      },
    });

    console.log(`   Found ${scheduledWorkflows.length} scheduled workflows`);

    for (const workflow of scheduledWorkflows) {
      await this.scheduleWorkflow(workflow.id, workflow.scheduleCron as string);
    }

    console.log('   ✅ Scheduler started');
  }

  /**
   * Schedule a workflow with cron expression
   */
  async scheduleWorkflow(workflowId: string, cronExpression: string) {
    // Unschedule if already scheduled
    this.unscheduleWorkflow(workflowId);

    // Validate cron expression
    if (!cron.validate(cronExpression)) {
      console.error(`   ❌ Invalid cron expression for workflow ${workflowId}: ${cronExpression}`);
      return;
    }

    // Create scheduled task
    const task = cron.schedule(cronExpression, async () => {
      console.log(`   ⏰ Executing scheduled workflow: ${workflowId}`);
      
      try {
        // Create execution
        const execution = await prisma.execution.create({
          data: {
            workflowId,
            status: 'PENDING',
            inputData: {},
            logs: [],
          },
        });

        // Add to queue
        await workflowQueue.add('execute-workflow', {
          executionId: execution.id,
          workflowId,
          inputData: {},
        });

        console.log(`   ✅ Scheduled workflow ${workflowId} queued (execution: ${execution.id})`);
      } catch (error) {
        console.error(`   ❌ Error executing scheduled workflow ${workflowId}:`, error);
      }
    }, {
      scheduled: true,
      timezone: 'America/Sao_Paulo', // Adjust as needed
    });

    this.scheduledTasks.set(workflowId, task);
    console.log(`   ✅ Scheduled workflow ${workflowId} with cron: ${cronExpression}`);
  }

  /**
   * Unschedule a workflow
   */
  unscheduleWorkflow(workflowId: string) {
    const task = this.scheduledTasks.get(workflowId);
    if (task) {
      task.stop();
      this.scheduledTasks.delete(workflowId);
      console.log(`   🛑 Unscheduled workflow: ${workflowId}`);
    }
  }

  /**
   * Reload all scheduled workflows (useful when workflows are updated)
   */
  async reload() {
    console.log('   🔄 Reloading scheduled workflows...');
    
    // Stop all current tasks
    for (const [_workflowId, task] of this.scheduledTasks.entries()) {
      task.stop();
    }
    this.scheduledTasks.clear();

    // Reload from database
    await this.start();
  }

  /**
   * Stop scheduler
   */
  stop() {
    console.log('   🛑 Stopping scheduler...');
    for (const [id, task] of this.scheduledTasks.entries()) {
      task.stop();
      this.scheduledTasks.delete(id);
    }
    console.log('   ✅ Scheduler stopped');
  }
}
