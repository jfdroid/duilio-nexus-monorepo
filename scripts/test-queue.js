/**
 * Test script to verify Redis queue connection and job addition
 */

import { Queue } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = parseInt(process.env.REDIS_PORT || '6379');
const redisPassword = process.env.REDIS_PASSWORD;

console.log('🔌 Testing Redis Queue Connection...');
console.log(`   Host: ${redisHost}`);
console.log(`   Port: ${redisPort}`);
console.log(`   Password: ${redisPassword ? '***' : 'none'}\n`);

const queue = new Queue('workflow-execution', {
  connection: {
    host: redisHost,
    port: redisPort,
    password: redisPassword,
  },
});

queue.on('error', (error) => {
  console.error('❌ Queue error:', error.message);
  process.exit(1);
});

async function testQueue() {
  try {
    console.log('📊 Queue status:');
    const waiting = await queue.getWaiting();
    const active = await queue.getActive();
    const completed = await queue.getCompleted();
    const failed = await queue.getFailed();
    
    console.log(`   Waiting: ${waiting.length}`);
    console.log(`   Active: ${active.length}`);
    console.log(`   Completed: ${completed.length}`);
    console.log(`   Failed: ${failed.length}\n`);

    console.log('🧪 Adding test job...');
    const job = await queue.add('test-job', {
      test: true,
      timestamp: new Date().toISOString(),
    });
    
    console.log(`✅ Test job added: ${job.id}\n`);

    // Check again
    const waitingAfter = await queue.getWaiting();
    console.log(`📊 Waiting jobs after add: ${waitingAfter.length}`);

    if (waitingAfter.length > 0) {
      console.log(`✅ SUCCESS: Job is in the queue!`);
      console.log(`   Job ID: ${job.id}`);
      console.log(`   Job data:`, job.data);
    } else {
      console.log(`⚠️  WARNING: Job was added but not found in waiting queue`);
      console.log(`   This might mean it was processed immediately or there's an issue`);
    }

    // Clean up test job
    await job.remove();
    console.log(`\n🧹 Test job removed`);

    await queue.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
    await queue.close();
    process.exit(1);
  }
}

testQueue();
