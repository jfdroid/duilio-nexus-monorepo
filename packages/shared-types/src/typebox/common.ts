/**
 * TypeBox schemas for common types (ultra-fast JSON Schema validation)
 */

import { Type, Static } from '@sinclair/typebox';

export const UUIDSchema = Type.String({ format: 'uuid' });
export type UUID = Static<typeof UUIDSchema>;

export const ExecutionStatusSchema = Type.Union([
  Type.Literal('PENDING'),
  Type.Literal('RUNNING'),
  Type.Literal('COMPLETED'),
  Type.Literal('FAILED'),
  Type.Literal('WAITING_APPROVAL'),
  Type.Literal('CANCELLED'),
]);
export type ExecutionStatus = Static<typeof ExecutionStatusSchema>;

export const TriggerTypeSchema = Type.Union([
  Type.Literal('webhook'),
  Type.Literal('schedule'),
  Type.Literal('manual'),
  Type.Literal('event'),
]);
export type TriggerType = Static<typeof TriggerTypeSchema>;

export const LogLevelSchema = Type.Union([
  Type.Literal('info'),
  Type.Literal('warn'),
  Type.Literal('error'),
  Type.Literal('debug'),
]);
export type LogLevel = Static<typeof LogLevelSchema>;

export const LogEntrySchema = Type.Object({
  timestamp: Type.Date(),
  level: LogLevelSchema,
  message: Type.String(),
  nodeId: Type.Optional(Type.String()),
  metadata: Type.Optional(Type.Record(Type.String(), Type.Any())),
});
export type LogEntry = Static<typeof LogEntrySchema>;

export const ApprovalResponseSchema = Type.Object({
  approved: Type.Boolean(),
  userId: Type.Optional(UUIDSchema),
  timestamp: Type.Date(),
  reason: Type.Optional(Type.String()),
});
export type ApprovalResponse = Static<typeof ApprovalResponseSchema>;
