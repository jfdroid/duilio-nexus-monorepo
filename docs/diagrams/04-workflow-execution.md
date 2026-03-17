# 04 — Workflow execution (end to end)

**Topics:** Workflow automation, LangGraph, from UI to executed graph.

---

## Key concepts

- A **workflow** is a graph: **nodes** (steps) and **edges** (connections). Stored as `nodesJson` + `edgesJson` in the DB (React Flow format).
- **GraphBuilder** (engine-core) turns that JSON into an executable graph: it instantiates node classes (Start, HTTP, LLM, Condition, etc.) and runs them in order following the edges.
- Execution is **stateful**: each node reads from and writes to a shared **ExecutionState** (input, results per node, approval state, etc.).

---

## From editor to result (high level)

![From editor to result](./images/04-01-editor-to-result.jpg)

---

## Execution pipeline (detailed)

![Execution pipeline](./images/04-02-execution-pipeline.jpg)

---

## How the graph is run (one path)

![Graph path](./images/04-03-graph-path.jpg)

- **GraphBuilder** finds the node with `type: 'start'`, then for each node gets outgoing edges and calls the corresponding node's `execute(context)`.
- **ConditionNode** evaluates a condition and returns the next node id (e.g. "true" vs "false" branch).
- **LoopNode** iterates over an array and runs a subflow per item.
- State (input, previous results, variables) is passed through `ExecutionState` and updated after each node.

---

## Data flow (state)

![State flow](./images/04-04-state-flow.jpg)

- **context** contains: state, executionId, workflowId, and helpers to add logs.
- Node can read `context.state.nodeResults[previousNodeId]` and write its result so the next node can use it.

---

## Where it is in the code

| What | Where |
|------|--------|
| Save workflow (nodes/edges) | Web Dashboard → `POST /api/workflows` → Prisma `workflow.create` |
| Trigger execution | `POST /api/workflows/:id/execute` → create execution → `workflowQueue.add('execute-workflow', …)` |
| Process job | `apps/worker-engine/src/processors/workflow-processor.ts` → `processWorkflowJob()` |
| Build and run graph | `GraphBuilder` in `packages/engine-core/src/compiler/graph-builder.ts` |
| Node implementations | `packages/engine-core/src/nodes/*.ts` (Start, Http, LLM, Condition, etc.) |

---

[← Back to diagrams index](./README.md)
