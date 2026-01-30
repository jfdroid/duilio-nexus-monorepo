/**
 * Admin routes - Credits management
 * Mocked system for easy admin management
 */

import { Type, type Static } from '@sinclair/typebox';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@nexus/db';
import { authenticate } from '../middleware/auth';
import { creditUser, debitCredits } from '@nexus/db';

// Simple admin check - in production, use proper role-based access control
const isAdmin = (email: string): boolean => {
  // Mock: Email containing @admin (e.g., admin@admin.com, teste@admin.com) is admin
  // In production, add a role field to User model
  return email.includes('@admin') || email === process.env.ADMIN_EMAIL;
};

const AdminCheck = async (request: FastifyRequest, reply: FastifyReply) => {
  const user = (request as any).user;
  if (!user || !isAdmin(user.email)) {
    return reply.status(403).send({ error: 'Admin access required' });
  }
};

const UpdateCreditsSchema = Type.Object({
  userId: Type.String(),
  amount: Type.Integer({ minimum: -10000, maximum: 10000 }),
  description: Type.Optional(Type.String()),
});

const SetCreditsSchema = Type.Object({
  userId: Type.String(),
  credits: Type.Integer({ minimum: 0, maximum: 100000 }),
});

export async function adminRoutes(fastify: FastifyInstance) {
  // All admin routes require authentication
  fastify.addHook('onRequest', authenticate);
  fastify.addHook('onRequest', AdminCheck);

  // Get all users with credits info
  fastify.get('/users', async (request: FastifyRequest) => {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        credits: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            workflows: true,
            transactions: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { users };
  });

  // Get user details with transaction history
  fastify.get('/users/:userId', async (request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) => {
    const { userId } = request.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        transactions: {
          take: 50,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            type: true,
            amount: true,
            description: true,
            executionId: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            workflows: true,
            transactions: true,
          },
        },
      },
    });

    if (!user) {
      return reply.status(404).send({ error: 'User not found' });
    }

    return { user };
  });

  // Add/Remove credits (transaction)
  fastify.post(
    '/users/:userId/credits',
    {
      schema: {
        body: UpdateCreditsSchema,
      },
    },
    async (request: FastifyRequest<{ Params: { userId: string }; Body: Static<typeof UpdateCreditsSchema> }>, reply: FastifyReply) => {
      const { userId } = request.params;
      const { amount, description } = request.body;
      const adminUser = request.user as any;

      try {
        if (amount > 0) {
          // Add credits
          const result = await creditUser(
            userId,
            amount,
            description || `Admin credit adjustment by ${adminUser.email}`,
            'CREDIT'
          );
          return {
            message: 'Credits added successfully',
            user: result,
          };
        } else if (amount < 0) {
          // Remove credits (debit)
          const result = await debitCredits(
            userId,
            Math.abs(amount),
            description || `Admin debit adjustment by ${adminUser.email}`
          );
          return {
            message: 'Credits debited successfully',
            user: result,
          };
        } else {
          return reply.status(400).send({ error: 'Amount must be non-zero' });
        }
      } catch (error: any) {
        return reply.status(400).send({
          error: error.message || 'Failed to update credits',
        });
      }
    }
  );

  // Set credits to specific amount (absolute)
  fastify.put(
    '/users/:userId/credits',
    {
      schema: {
        body: SetCreditsSchema,
      },
    },
    async (request: FastifyRequest<{ Params: { userId: string }; Body: Static<typeof SetCreditsSchema> }>, reply: FastifyReply) => {
      const { userId } = request.params;
      const { credits } = request.body;
      const adminUser = request.user as any;

      try {
        // Get current credits
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { credits: true },
        });

        if (!user) {
          return reply.status(404).send({ error: 'User not found' });
        }

        const difference = credits - user.credits;

        if (difference === 0) {
          return {
            message: 'Credits already at target amount',
            user: { credits },
          };
        }

        if (difference > 0) {
          // Add credits
          const result = await creditUser(
            userId,
            difference,
            `Admin set credits to ${credits} by ${adminUser.email}`,
            'CREDIT'
          );
          return {
            message: 'Credits set successfully',
            user: result,
          };
        } else {
          // Remove credits
          const result = await debitCredits(
            userId,
            Math.abs(difference),
            `Admin set credits to ${credits} by ${adminUser.email}`
          );
          return {
            message: 'Credits set successfully',
            user: result,
          };
        }
      } catch (error: any) {
        return reply.status(400).send({
          error: error.message || 'Failed to set credits',
        });
      }
    }
  );

  // Get credit transactions (all users or filtered)
  fastify.get('/transactions', async (request: FastifyRequest) => {
    const userId = (request.query as any)?.userId;
    const limit = parseInt((request.query as any)?.limit || '100');

    const transactions = await prisma.creditTransaction.findMany({
      where: userId ? { userId } : {},
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return { transactions };
  });

  // Delete user (and all related data)
  fastify.delete('/users/:userId', async (request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) => {
    const { userId } = request.params;
    const adminUser = (request as any).user;

    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true },
      });

      if (!user) {
        return reply.status(404).send({ error: 'User not found' });
      }

      // Prevent self-deletion
      if (userId === adminUser.userId) {
        return reply.status(400).send({ error: 'Cannot delete your own account' });
      }

      // Delete user (cascade will delete workflows, executions, transactions)
      await prisma.user.delete({
        where: { id: userId },
      });

      return {
        message: 'User deleted successfully',
        deletedUser: { id: user.id, email: user.email },
      };
    } catch (error: any) {
      return reply.status(500).send({
        error: 'Failed to delete user',
        details: error.message,
      });
    }
  });
}
