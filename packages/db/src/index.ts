/**
 * @nexus/db - Prisma Client Singleton
 * 
 * This package exports a singleton Prisma Client instance
 * to ensure connection pooling across the monorepo.
 */

import { PrismaClient } from '@prisma/client';

// Prevent multiple instances in development (hot reload)
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
    // Connection pool configuration
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Export Prisma types
export type { Prisma } from '@prisma/client';
export * from '@prisma/client';

// Helper function to disconnect (useful for tests)
export async function disconnect() {
  await prisma.$disconnect();
}

// Export helpers
export * from './helpers';
