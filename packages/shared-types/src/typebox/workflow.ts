/**
 * TypeBox schemas for workflow structures (Fastify validation)
 */

import { Type, Static } from '@sinclair/typebox';

export const PositionSchema = Type.Object({
  x: Type.Number(),
  y: Type.Number(),
});
export type Position = Static<typeof PositionSchema>;

export const BaseNodeSchema = Type.Object({
  id: Type.String(),
  type: Type.String(),
  position: PositionSchema,
  data: Type.Record(Type.String(), Type.Any()),
});

export const StartNodeSchema = Type.Intersect([
  BaseNodeSchema,
  Type.Object({
    type: Type.Literal('start'),
    data: Type.Object({
      label: Type.String(),
    }),
  }),
]);
export type StartNode = Static<typeof StartNodeSchema>;

export const LLMNodeSchema = Type.Intersect([
  BaseNodeSchema,
  Type.Object({
    type: Type.Literal('llm'),
    data: Type.Object({
      label: Type.String(),
      model: Type.String(),
      prompt: Type.String(),
      temperature: Type.Optional(Type.Number({ minimum: 0, maximum: 2 })),
      maxTokens: Type.Optional(Type.Number({ minimum: 1 })),
    }),
  }),
]);
export type LLMNode = Static<typeof LLMNodeSchema>;

export const HttpNodeSchema = Type.Intersect([
  BaseNodeSchema,
  Type.Object({
    type: Type.Literal('http'),
    data: Type.Object({
      label: Type.String(),
      method: Type.Union([
        Type.Literal('GET'),
        Type.Literal('POST'),
        Type.Literal('PUT'),
        Type.Literal('DELETE'),
        Type.Literal('PATCH'),
      ]),
      url: Type.String({ format: 'uri' }),
      headers: Type.Optional(Type.Record(Type.String(), Type.String())),
      body: Type.Optional(Type.Union([Type.String(), Type.Record(Type.String(), Type.Any())])),
      timeout: Type.Optional(Type.Number({ minimum: 1 })),
    }),
  }),
]);
export type HttpNode = Static<typeof HttpNodeSchema>;

export const ApprovalNodeSchema = Type.Intersect([
  BaseNodeSchema,
  Type.Object({
    type: Type.Literal('approval'),
    data: Type.Object({
      label: Type.String(),
      message: Type.String(),
      timeout: Type.Optional(Type.Number({ minimum: 1 })),
      requireReason: Type.Optional(Type.Boolean()),
    }),
  }),
]);
export type ApprovalNode = Static<typeof ApprovalNodeSchema>;

export const LoopNodeSchema = Type.Intersect([
  BaseNodeSchema,
  Type.Object({
    type: Type.Literal('loop'),
    data: Type.Object({
      label: Type.String(),
      arraySource: Type.String(),
      itemVariable: Type.String(),
      indexVariable: Type.Optional(Type.String()),
    }),
  }),
]);
export type LoopNode = Static<typeof LoopNodeSchema>;

export const WorkflowNodeSchema = Type.Union([
  StartNodeSchema,
  LLMNodeSchema,
  HttpNodeSchema,
  ApprovalNodeSchema,
  LoopNodeSchema,
  BaseNodeSchema,
]);
export type WorkflowNode = Static<typeof WorkflowNodeSchema>;

export const WorkflowEdgeSchema = Type.Object({
  id: Type.String(),
  source: Type.String(),
  target: Type.String(),
  sourceHandle: Type.Optional(Type.String()),
  targetHandle: Type.Optional(Type.String()),
  animated: Type.Optional(Type.Boolean()),
  style: Type.Optional(Type.Record(Type.String(), Type.Any())),
});
export type WorkflowEdge = Static<typeof WorkflowEdgeSchema>;

export const WorkflowGraphSchema = Type.Object({
  nodes: Type.Array(WorkflowNodeSchema),
  edges: Type.Array(WorkflowEdgeSchema),
});
export type WorkflowGraph = Static<typeof WorkflowGraphSchema>;
