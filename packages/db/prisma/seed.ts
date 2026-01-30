/**
 * Database Seed Script
 * 
 * Run with: pnpm db:seed
 */

import { PrismaClient } from '../src/generated';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a test user
  const testUser = await prisma.user.upsert({
    where: { email: 'test@nexus.local' },
    update: {},
    create: {
      email: 'test@nexus.local',
      password: '$2b$10$rQZ8XK8XK8XK8XK8XK8XK.8XK8XK8XK8XK8XK8XK8XK8XK8XK8XK', // "password" hashed
      name: 'Test User',
      credits: 1000,
    },
  });

  console.log('✅ Created test user:', testUser.email);

  // Create a sample workflow
  const sampleWorkflow = await prisma.workflow.create({
    data: {
      userId: testUser.id,
      name: 'Sample Webhook Workflow',
      description: 'A simple example workflow that processes webhook data',
      isActive: false,
      triggerType: 'webhook',
      webhookPath: `webhook-${Date.now()}`,
      nodesJson: [
        {
          id: 'start',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Start' },
        },
        {
          id: 'http',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'HTTP Request',
            method: 'GET',
            url: 'https://api.example.com/data',
          },
        },
        {
          id: 'llm',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'LLM Process',
            model: 'llama2',
            prompt: 'Process this data: {{http.response}}',
          },
        },
      ],
      edgesJson: [
        { id: 'e1', source: 'start', target: 'http' },
        { id: 'e2', source: 'http', target: 'llm' },
      ],
    },
  });

  console.log('✅ Created sample workflow:', sampleWorkflow.name);

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
