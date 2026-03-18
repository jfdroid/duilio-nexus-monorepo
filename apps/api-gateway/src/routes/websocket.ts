/**
 * WebSocket routes for real-time updates
 */

import type { FastifyInstance } from 'fastify';
import { Redis } from 'ioredis';
import { authenticate } from '../middleware/auth';

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = parseInt(process.env.REDIS_PORT || '6379');
const redisPassword = process.env.REDIS_PASSWORD || undefined;

const redis = new Redis({
  host: redisHost,
  port: redisPort,
  password: redisPassword || undefined,
});

export async function websocketRoutes(fastify: FastifyInstance) {
  fastify.get('/ws', { websocket: true }, async (connection, req) => {
    // Authenticate manually for WebSocket
    try {
      await authenticate(req as any, {} as any);
    } catch (error) {
      connection.socket.close(1008, 'Unauthorized');
      return;
    }

    const userId = (req as any).user?.userId;
    
    if (!userId) {
      connection.socket.close(1008, 'Unauthorized');
      return;
    }

    console.log(`🔌 WebSocket connection opened for user: ${userId}`);

    // Subscribe to execution updates for this user
    const subscriber = redis.duplicate();
    // Ensure subscriber has password if Redis requires it
    if (redisPassword) {
      subscriber.options.password = redisPassword;
    }
    const channel = `execution:updates:${userId}`;

    subscriber.subscribe(channel, (err) => {
      if (err) {
        console.error('Error subscribing to Redis channel:', err);
        connection.socket.close(1011, 'Subscription error');
      } else {
        console.log(`   ✅ Subscribed to channel: ${channel}`);
      }
    });

    subscriber.on('message', (_ch, message) => {
      try {
        const data = JSON.parse(message);
        connection.socket.send(JSON.stringify(data));
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    });

    connection.socket.on('close', () => {
      console.log(`🔌 WebSocket connection closed for user: ${userId}`);
      subscriber.unsubscribe(channel);
      subscriber.quit();
    });

    connection.socket.on('error', (error: Error) => {
      console.error(`❌ WebSocket error for user ${userId}:`, error);
      subscriber.unsubscribe(channel);
      subscriber.quit();
    });
  });
}
