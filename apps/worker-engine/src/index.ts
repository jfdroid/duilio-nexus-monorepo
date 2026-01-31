/**
 * Worker Engine - BullMQ consumer
 * Executes workflows from the queue
 */

import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import dotenv from 'dotenv';
import { processWorkflowJob } from './processors/workflow-processor';
import { WorkflowScheduler } from './scheduler';

// Load environment variables
dotenv.config();

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = parseInt(process.env.REDIS_PORT || '6379');
const redisPassword = process.env.REDIS_PASSWORD;

console.log('🔌 Connecting to Redis...');
console.log(`   Host: ${redisHost}`);
console.log(`   Port: ${redisPort}`);
console.log(`   Password: ${redisPassword ? '***' : 'none'}`);

const redis = new Redis({
  host: redisHost,
  port: redisPort,
  password: redisPassword || undefined,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    console.log(`   Retrying Redis connection (attempt ${times})...`);
    return delay;
  },
});

redis.on('connect', () => {
  console.log('✅ Redis connected');
});

redis.on('error', (err) => {
  console.error('❌ Redis error:', err.message);
  if (err.message.includes('NOAUTH') || err.message.includes('Authentication')) {
    console.error('   ⚠️  Redis authentication failed!');
    console.error(`   Verifique se REDIS_PASSWORD está correto no .env`);
    console.error(`   REDIS_HOST: ${redisHost}`);
    console.error(`   REDIS_PORT: ${redisPort}`);
  }
});

const worker = new Worker(
  'workflow-execution',
  async (job) => {
    const startTime = Date.now();
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📦 JOB RECEIVED - ID: ${job.id}`);
    console.log(`   Execution ID: ${job.data?.executionId || 'MISSING'}`);
    console.log(`   Workflow ID: ${job.data?.workflowId || 'MISSING'}`);
    console.log(`   Job Name: ${job.name || 'N/A'}`);
    console.log(`   Job Data:`, JSON.stringify(job.data, null, 2));
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    console.log(`${'='.repeat(80)}`);
    
    // Validate job data
    if (!job.data?.executionId) {
      throw new Error('Job data missing executionId');
    }
    if (!job.data?.workflowId) {
      throw new Error('Job data missing workflowId');
    }
    
    try {
      // Check if this is a resume job (after approval)
      if (job.name === 'resume-workflow' && job.data.action === 'approve') {
        console.log(`\n🔄 RESUMING WORKFLOW AFTER APPROVAL...`);
        // Load execution state and continue from where it stopped
        const { prisma } = await import('@nexus/db');
        const execution = await prisma.execution.findUnique({
          where: { id: job.data.executionId },
          include: { workflow: true },
        });
        
        if (!execution || execution.status !== 'RUNNING') {
          throw new Error(`Execution ${job.data.executionId} not found or not in RUNNING state`);
        }
        
        // Resume from current state
        const currentState = execution.currentState as any;
        if (!currentState) {
          throw new Error('No current state found to resume from');
        }
        
        // Continue execution with approval response
        const result = await processWorkflowJob({
          ...job.data,
          resumeFromState: currentState,
          approvalGranted: true,
        });
        
        const duration = Date.now() - startTime;
        console.log(`\n✅ WORKFLOW RESUMED - ID: ${job.id}`);
        console.log(`   Duration: ${duration}ms`);
        return result;
      }
      
      console.log(`\n🚀 Starting processWorkflowJob...`);
      const result = await processWorkflowJob(job.data);
      const duration = Date.now() - startTime;
      console.log(`\n${'='.repeat(80)}`);
      console.log(`✅ JOB COMPLETED - ID: ${job.id}`);
      console.log(`   Duration: ${duration}ms (${(duration / 1000).toFixed(2)}s)`);
      console.log(`   Result:`, JSON.stringify(result, null, 2));
      console.log(`${'='.repeat(80)}\n`);
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error(`\n${'='.repeat(80)}`);
      console.error(`❌ JOB FAILED - ID: ${job.id}`);
      console.error(`   Duration: ${duration}ms (${(duration / 1000).toFixed(2)}s)`);
      console.error(`   Error: ${errorMsg}`);
      if (errorStack) {
        console.error(`   Stack:\n${errorStack}`);
      }
      console.error(`${'='.repeat(80)}\n`);
      throw error;
    }
  },
  {
    connection: {
      host: redisHost,
      port: redisPort,
      password: redisPassword || undefined,
    },
    concurrency: parseInt(process.env.WORKER_CONCURRENCY || '5'),
    removeOnComplete: {
      count: 100,
      age: 24 * 3600, // 24 hours
    },
    removeOnFail: {
      count: 1000,
    },
  }
);

worker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err.message);
  if (err.stack) {
    console.error('Stack:', err.stack);
  }
});

worker.on('error', (err) => {
  console.error('❌ Worker error:', err.message);
  if (err.stack) {
    console.error('Stack:', err.stack);
  }
});

worker.on('active', (job) => {
  console.log(`\n🔄 JOB ACTIVE - ID: ${job.id}`);
  console.log(`   Data:`, JSON.stringify(job.data, null, 2));
  console.log(`   Timestamp: ${new Date().toISOString()}\n`);
});

worker.on('stalled', (jobId) => {
  console.warn(`\n⚠️  JOB STALLED - ID: ${jobId}`);
  console.warn(`   Timestamp: ${new Date().toISOString()}\n`);
});

worker.on('progress', (job, progress) => {
  console.log(`📊 Job ${job.id} progress:`, progress);
});

worker.on('waiting', (jobId) => {
  console.log(`⏳ Job ${jobId} is waiting`);
});

// Initialize scheduler
const scheduler = new WorkflowScheduler();
scheduler.start().catch((err) => {
  console.error('❌ Failed to start scheduler:', err);
});

console.log('\n🚀 Worker Engine started');
console.log(`   Queue: workflow-execution`);
console.log(`   Concurrency: ${process.env.WORKER_CONCURRENCY || '5'}`);
console.log(`   Waiting for jobs...\n`);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing worker...');
  scheduler.stop();
  await worker.close();
  await redis.quit();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing worker...');
  scheduler.stop();
  await worker.close();
  await redis.quit();
  process.exit(0);
});
