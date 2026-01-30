/**
 * Common TypeScript types shared across the monorepo
 */

export type UUID = string;

export type ExecutionStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'COMPLETED'
  | 'FAILED'
  | 'WAITING_APPROVAL'
  | 'CANCELLED';

export type TriggerType = 'webhook' | 'schedule' | 'manual' | 'event';

export type CreditTransactionType = 'DEBIT' | 'CREDIT' | 'PURCHASE' | 'REFUND';

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  nodeId?: string;
  metadata?: Record<string, unknown>;
}

export interface ApprovalResponse {
  approved: boolean;
  userId?: string;
  timestamp: Date;
  reason?: string;
}
