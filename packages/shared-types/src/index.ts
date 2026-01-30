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

// Re-export TypeBox schemas (Fastify validation)
export * as TypeBox from './typebox';
