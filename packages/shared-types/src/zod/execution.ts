/**
 * Zod schemas for Execution
 */

import { z } from 'zod';
import { UUIDSchema, ExecutionStatusSchema, LogEntrySchema, ApprovalResponseSchema } from './common';

export const CreateExecutionSchema = z.object({
  workflowId: UUIDSchema,
  inputData: z.record(z.unknown()),
});

export const ExecutionSchema = z.object({
  id: UUIDSchema,
  workflowId: UUIDSchema,
  status: ExecutionStatusSchema,
  inputData: z.record(z.unknown()),
  outputData: z.record(z.unknown()).nullable(),
  currentState: z.record(z.unknown()).nullable(),
  logs: z.array(LogEntrySchema),
  errorMessage: z.string().nullable(),
  errorStack: z.string().nullable(),
  startedAt: z.date(),
  finishedAt: z.date().nullable(),
  durationMs: z.number().int().nullable(),
  checkpointId: z.string().nullable(),
  approvalNodeId: z.string().nullable(),
  approvalRequestedAt: z.date().nullable(),
  approvalResponse: ApprovalResponseSchema.nullable(),
});

export const ExecutionResponseSchema = ExecutionSchema;

export const UpdateExecutionSchema = z.object({
  status: ExecutionStatusSchema.optional(),
  outputData: z.record(z.unknown()).optional(),
  currentState: z.record(z.unknown()).optional(),
  errorMessage: z.string().optional(),
  errorStack: z.string().optional(),
  finishedAt: z.date().optional(),
  durationMs: z.number().int().optional(),
  checkpointId: z.string().optional(),
});
