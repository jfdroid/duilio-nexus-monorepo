/**
 * Workflow routes
 */

import { Type, type Static } from '@sinclair/typebox';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@nexus/db';
import { authenticate } from '../middleware/auth';
import { Queue } from 'bullmq';
import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = parseInt(process.env.REDIS_PORT || '6379');
const redisPassword = process.env.REDIS_PASSWORD || undefined;

console.log('🔌 API Gateway: Connecting to Redis for queue...');
console.log(`   Host: ${redisHost}`);
console.log(`   Port: ${redisPort}`);
console.log(`   Password: ${redisPassword ? '***' : 'none (Redis sem senha)'}`);
console.log(`   Password length: ${redisPassword?.length || 0}`);

// Build connection config
const redisConnection: any = {
  host: redisHost,
  port: redisPort,
};

// Only add password if it's defined and not empty
if (redisPassword && redisPassword.trim() !== '') {
  redisConnection.password = redisPassword.trim();
  console.log(`   ✅ Password configurada (${redisPassword.trim().length} caracteres)`);
} else {
  console.log(`   ⚠️  AVISO: Redis password não configurada - pode falhar se Redis requer senha`);
}

const workflowQueue = new Queue('workflow-execution', {
  connection: redisConnection,
});

workflowQueue.on('error', (error) => {
  console.error('❌ Queue error:', error.message);
  if (error.message.includes('NOAUTH') || error.message.includes('Authentication')) {
    console.error('   ⚠️  Redis authentication failed!');
    console.error(`   Verifique se REDIS_PASSWORD está correto no .env`);
    console.error(`   Senha atual: ${redisPassword ? `*** (${redisPassword.length} chars)` : 'NÃO DEFINIDA'}`);
    console.error(`   REDIS_HOST: ${redisHost}`);
    console.error(`   REDIS_PORT: ${redisPort}`);
  }
});

// Test connection on startup
// Note: BullMQ Queue doesn't have a 'ready' event
// Connection is established lazily when first operation is performed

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
    async (request: FastifyRequest<{ Body: Static<typeof CreateWorkflowSchema> }>, reply: FastifyReply) => {
      const startTime = Date.now();
      const userId = (request.user as any).userId;
      const { name, description, nodesJson, edgesJson, triggerType, webhookPath, scheduleCron } = request.body;

      console.log(`\n${'='.repeat(80)}`);
      console.log(`📝 CREATE WORKFLOW REQUEST`);
      console.log(`   User ID: ${userId}`);
      console.log(`   Name: ${name}`);
      console.log(`   Nodes: ${Array.isArray(nodesJson) ? nodesJson.length : 0}`);
      console.log(`   Edges: ${Array.isArray(edgesJson) ? edgesJson.length : 0}`);
      console.log(`   Trigger Type: ${triggerType}`);
      console.log(`   Timestamp: ${new Date().toISOString()}`);
      console.log(`${'='.repeat(80)}`);

      try {
        // Generate webhook path if not provided
        const finalWebhookPath = webhookPath || `webhook-${Date.now()}-${Math.random().toString(36).substring(7)}`;

        console.log(`   💾 Creating workflow in database...`);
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

        const duration = Date.now() - startTime;
        console.log(`   ✅ Workflow created: ${workflow.id}`);
        console.log(`   Duration: ${duration}ms`);
        console.log(`${'='.repeat(80)}\n`);

        return reply.send({ workflow });
      } catch (error: any) {
        const duration = Date.now() - startTime;
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        const errorStack = error instanceof Error ? error.stack : undefined;
        
        console.error(`   ❌ Error creating workflow:`, errorMsg);
        if (errorStack) {
          console.error(`   Stack:`, errorStack);
        }
        console.error(`   Duration: ${duration}ms`);
        console.error(`${'='.repeat(80)}\n`);

        return reply.status(500).send({
          error: 'Failed to create workflow',
          details: errorMsg,
        });
      }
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

      // If schedule changed, notify worker to reload (via Redis pub/sub or queue message)
      // For now, we'll rely on worker polling or manual reload
      // TODO: Implement Redis pub/sub for real-time scheduler updates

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
    const startTime = Date.now();
    const userId = (request.user as any).userId;
    const { id } = request.params;
    const inputData = (request.body as any)?.inputData || {};

    console.log(`\n${'='.repeat(80)}`);
    console.log(`📥 WORKFLOW EXECUTION REQUEST`);
    console.log(`   Workflow ID: ${id}`);
    console.log(`   User ID: ${userId}`);
    console.log(`   Input Data:`, JSON.stringify(inputData));
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    console.log(`${'='.repeat(80)}`);

    try {
      // Get workflow
      console.log(`   📋 Fetching workflow from database...`);
      const workflow = await prisma.workflow.findFirst({
        where: { id, userId },
      });

      if (!workflow) {
        console.log(`   ❌ Workflow not found`);
        return reply.status(404).send({ error: 'Workflow not found' });
      }

      console.log(`   ✅ Workflow found: ${workflow.name}`);

      // Create execution
      console.log(`   📝 Creating execution in database...`);
      const execution = await prisma.execution.create({
        data: {
          workflowId: id,
          status: 'PENDING',
          inputData: inputData as any,
          logs: [],
        },
      });

      console.log(`   ✅ Execution created: ${execution.id}`);

      // Add to queue
      console.log(`   📤 Adding job to queue...`);
      const job = await workflowQueue.add('execute-workflow', {
        executionId: execution.id,
        workflowId: id,
        inputData,
      }, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      const duration = Date.now() - startTime;
      console.log(`   ✅ Job added to queue: ${job.id}`);
      console.log(`   Queue: workflow-execution`);
      console.log(`   Job name: execute-workflow`);
      console.log(`   Execution ID: ${execution.id}`);
      console.log(`   Duration: ${duration}ms`);
      console.log(`${'='.repeat(80)}\n`);

      return reply.send({ execution });
    } catch (error: any) {
      const duration = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      
      console.error(`   ❌ Error:`, errorMsg);
      if (errorStack) {
        console.error(`   Stack:`, errorStack);
      }
      console.error(`   Duration: ${duration}ms`);
      console.error(`${'='.repeat(80)}\n`);

      // If execution was created but job failed, update it
      if (error.message?.includes('execution')) {
        // Try to find and update execution if it exists
        try {
          const existingExecution = await prisma.execution.findFirst({
            where: { workflowId: id, status: 'PENDING' },
            orderBy: { startedAt: 'desc' },
          });
          
          if (existingExecution) {
            await prisma.execution.update({
              where: { id: existingExecution.id },
              data: {
                status: 'FAILED',
                errorMessage: `Failed to queue execution: ${errorMsg}`,
                logs: [
                  {
                    timestamp: new Date().toISOString(),
                    level: 'error',
                    message: `Failed to queue execution: ${errorMsg}`,
                  },
                ],
              },
            });
          }
        } catch (updateError) {
          // Ignore update errors
        }
      }

      return reply.status(500).send({ 
        error: 'Failed to execute workflow',
        details: errorMsg,
      });
    }
  });
}
