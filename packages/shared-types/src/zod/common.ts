/**
 * Zod schemas for common types
 */

import { z } from 'zod';

export const UUIDSchema = z.string().uuid();

export const ExecutionStatusSchema = z.enum([
  'PENDING',
  'RUNNING',
  'COMPLETED',
  'FAILED',
  'WAITING_APPROVAL',
  'CANCELLED',
]);

export const TriggerTypeSchema = z.enum(['webhook', 'schedule', 'manual', 'event']);

export const CreditTransactionTypeSchema = z.enum([
  'DEBIT',
  'CREDIT',
  'PURCHASE',
  'REFUND',
]);

export const LogLevelSchema = z.enum(['info', 'warn', 'error', 'debug']);

export const LogEntrySchema = z.object({
  timestamp: z.date(),
  level: LogLevelSchema,
  message: z.string(),
  nodeId: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const ApprovalResponseSchema = z.object({
  approved: z.boolean(),
  userId: z.string().uuid().optional(),
  timestamp: z.date(),
  reason: z.string().optional(),
});
