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

// Telegram Node
export const TelegramNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('telegram'),
  data: z.object({
    label: z.string(),
    botToken: z.string(), // Can use {{variable}} syntax
    chatId: z.string(), // Can use {{variable}} syntax
    message: z.string(), // Can use {{variable}} syntax
    parseMode: z.enum(['HTML', 'Markdown', 'MarkdownV2', 'None']).optional(),
  }),
});

// WhatsApp Node (via API)
export const WhatsAppNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('whatsapp'),
  data: z.object({
    label: z.string(),
    apiUrl: z.string().url(), // e.g., https://api.whatsapp.com
    apiKey: z.string(), // Can use {{variable}} syntax
    phoneNumber: z.string(), // Can use {{variable}} syntax
    message: z.string(), // Can use {{variable}} syntax
  }),
});

// Email Node (SMTP)
export const EmailNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('email'),
  data: z.object({
    label: z.string(),
    smtpHost: z.string(),
    smtpPort: z.number().int().min(1).max(65535),
    smtpUser: z.string(),
    smtpPassword: z.string(), // Can use {{variable}} syntax
    from: z.string().email(),
    to: z.string().email(), // Can use {{variable}} syntax
    subject: z.string(), // Can use {{variable}} syntax
    body: z.string(), // Can use {{variable}} syntax
    isHtml: z.boolean().optional(),
  }),
});

// Discord Webhook Node
export const DiscordNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('discord'),
  data: z.object({
    label: z.string(),
    webhookUrl: z.string().url(), // Can use {{variable}} syntax
    content: z.string().optional(), // Can use {{variable}} syntax
    username: z.string().optional(),
    avatarUrl: z.string().url().optional(),
    embeds: z.array(z.record(z.unknown())).optional(),
  }),
});

// Slack Webhook Node
export const SlackNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('slack'),
  data: z.object({
    label: z.string(),
    webhookUrl: z.string().url(), // Can use {{variable}} syntax
    channel: z.string().optional(), // Can use {{variable}} syntax
    text: z.string(), // Can use {{variable}} syntax
    username: z.string().optional(),
    iconEmoji: z.string().optional(),
    iconUrl: z.string().url().optional(),
  }),
});

// Delay Node
export const DelayNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('delay'),
  data: z.object({
    label: z.string(),
    delayType: z.enum(['seconds', 'minutes', 'hours', 'days']),
    amount: z.number().positive(),
  }),
});

// Set Variable Node
export const SetVariableNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('setVariable'),
  data: z.object({
    label: z.string(),
    variables: z.array(z.object({
      name: z.string(),
      value: z.string(), // Can use {{variable}} syntax
    })),
  }),
});

// JSON Transform Node
export const JsonTransformNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('jsonTransform'),
  data: z.object({
    label: z.string(),
    transformCode: z.string(), // JavaScript code to transform data
  }),
});

// Database Node (SQL)
export const DatabaseNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('database'),
  data: z.object({
    label: z.string(),
    connectionString: z.string(), // Can use {{variable}} syntax
    query: z.string(), // SQL query, can use {{variable}} syntax
    operation: z.enum(['select', 'insert', 'update', 'delete']),
  }),
});

// File Operations Node
export const FileNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('file'),
  data: z.object({
    label: z.string(),
    operation: z.enum(['read', 'write', 'append', 'delete']),
    filePath: z.string(), // Can use {{variable}} syntax
    content: z.string().optional(), // For write/append, can use {{variable}} syntax
    encoding: z.enum(['utf8', 'base64', 'binary']).optional(),
  }),
});

export const LoopNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('loop'),
  data: z.object({
    label: z.string(),
    arraySource: z.string(), // e.g., "database1.rows" or "input.items"
    itemVariable: z.string(), // Variable name for current item, e.g., "item"
    indexVariable: z.string().optional(), // Variable name for current index, e.g., "index"
  }),
});

// Google Sheets Node
export const GoogleSheetsNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('googleSheets'),
  data: z.object({
    label: z.string(),
    spreadsheetUrl: z.string().url(),
    range: z.string().optional(),
    operation: z.enum(['read', 'append', 'update']).optional(),
    values: z.array(z.array(z.string())).optional(),
    lastRowId: z.string().optional(),
  }),
});

// Evolution API Node
export const EvolutionApiNodeSchema = BaseNodeSchema.omit({ data: true }).extend({
  type: z.literal('evolutionApi'),
  data: z.object({
    label: z.string(),
    baseUrl: z.string().url(),
    apiKey: z.string().optional(),
    instanceName: z.string(),
    channel: z.enum(['whatsapp', 'instagram', 'telegram', 'email']),
    to: z.string(),
    message: z.string(),
    mediaUrl: z.string().url().optional(),
  }),
});

export const WorkflowNodeSchema = z.discriminatedUnion('type', [
  StartNodeSchema,
  LLMNodeSchema,
  HttpNodeSchema,
  ApprovalNodeSchema,
  ConditionNodeSchema,
  TelegramNodeSchema,
  WhatsAppNodeSchema,
  EmailNodeSchema,
  DiscordNodeSchema,
  SlackNodeSchema,
  DelayNodeSchema,
  SetVariableNodeSchema,
  JsonTransformNodeSchema,
  DatabaseNodeSchema,
  FileNodeSchema,
  LoopNodeSchema,
  GoogleSheetsNodeSchema,
  EvolutionApiNodeSchema,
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

// Export TypeScript types from Zod schemas
export type StartNode = z.infer<typeof StartNodeSchema>;
export type LLMNode = z.infer<typeof LLMNodeSchema>;
export type HttpNode = z.infer<typeof HttpNodeSchema>;
export type ApprovalNode = z.infer<typeof ApprovalNodeSchema>;
export type ConditionNode = z.infer<typeof ConditionNodeSchema>;
export type TelegramNode = z.infer<typeof TelegramNodeSchema>;
export type WhatsAppNode = z.infer<typeof WhatsAppNodeSchema>;
export type EmailNode = z.infer<typeof EmailNodeSchema>;
export type DiscordNode = z.infer<typeof DiscordNodeSchema>;
export type SlackNode = z.infer<typeof SlackNodeSchema>;
export type DelayNode = z.infer<typeof DelayNodeSchema>;
export type SetVariableNode = z.infer<typeof SetVariableNodeSchema>;
export type JsonTransformNode = z.infer<typeof JsonTransformNodeSchema>;
export type DatabaseNode = z.infer<typeof DatabaseNodeSchema>;
export type FileNode = z.infer<typeof FileNodeSchema>;
export type LoopNode = z.infer<typeof LoopNodeSchema>;
export type GoogleSheetsNode = z.infer<typeof GoogleSheetsNodeSchema>;
export type EvolutionApiNode = z.infer<typeof EvolutionApiNodeSchema>;
export type WorkflowNode = z.infer<typeof WorkflowNodeSchema>;
export type WorkflowEdge = z.infer<typeof WorkflowEdgeSchema>;
export type WorkflowGraph = z.infer<typeof WorkflowGraphSchema>;
export type Position = z.infer<typeof PositionSchema>;
