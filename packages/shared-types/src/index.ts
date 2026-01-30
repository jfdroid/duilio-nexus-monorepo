/**
 * @nexus/shared-types
 * 
 * Shared types, schemas, and validators for the Nexus monorepo
 * 
 * Exports:
 * - TypeScript types (./types)
 * - Zod schemas (./zod) - Runtime validation
 * - TypeBox schemas (./typebox) - Fast JSON Schema validation
 */

// Re-export TypeScript types
export * from './types/common';
export * from './types/workflow';

// Re-export Zod schemas (runtime validation)
export * as Zod from './zod';
// Re-export Zod types directly
export type {
  StartNode,
  LLMNode,
  HttpNode,
  ApprovalNode,
  ConditionNode,
  TelegramNode,
  WhatsAppNode,
  EmailNode,
  DiscordNode,
  SlackNode,
  DelayNode,
  SetVariableNode,
  JsonTransformNode,
  DatabaseNode,
  FileNode,
  LoopNode,
  GoogleSheetsNode,
  EvolutionApiNode,
  WorkflowNode,
  WorkflowEdge,
  WorkflowGraph,
  Position,
} from './zod/workflow';

// Re-export TypeBox schemas (Fastify validation)
export * as TypeBox from './typebox';

// Re-export Node Naming System
export * from './naming/node-naming';
