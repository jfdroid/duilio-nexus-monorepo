/**
 * Zod schemas for workflow structures
 */

import { z } from 'zod';

export const PositionSchema = z.object({
  x: z.number(),
  y: z.number(),
});

export const BaseNodeSchema = z.object({
  id: z.string(),
  type: z.string(),
  position: PositionSchema,
  data: z.record(z.unknown()),
});

export const StartNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('start'),
  data: z.object({
    label: z.string(),
  }),
});

export const LLMNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('llm'),
  data: z.object({
    label: z.string(),
    model: z.string(),
    prompt: z.string(),
    temperature: z.number().min(0).max(2).optional(),
    maxTokens: z.number().positive().optional(),
  }),
});

export const HttpNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('http'),
  data: z.object({
    label: z.string(),
    method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
    url: z.string().url(),
    headers: z.record(z.string()).optional(),
    body: z.union([z.string(), z.record(z.unknown())]).optional(),
    timeout: z.number().positive().optional(),
  }),
});

export const ApprovalNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('approval'),
  data: z.object({
    label: z.string(),
    message: z.string(),
    timeout: z.number().positive().optional(),
    requireReason: z.boolean().optional(),
  }),
});

export const ConditionNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('condition'),
  data: z.object({
    label: z.string(),
    condition: z.string(), // JavaScript expression
  }),
});

export const WorkflowNodeSchema = z.discriminatedUnion('type', [
  StartNodeSchema,
  LLMNodeSchema,
  HttpNodeSchema,
  ApprovalNodeSchema,
  ConditionNodeSchema,
  BaseNodeSchema,
]);

export const WorkflowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().optional(),
  targetHandle: z.string().optional(),
  animated: z.boolean().optional(),
  style: z.record(z.unknown()).optional(),
});

export const WorkflowGraphSchema = z.object({
  nodes: z.array(WorkflowNodeSchema),
  edges: z.array(WorkflowEdgeSchema),
});
