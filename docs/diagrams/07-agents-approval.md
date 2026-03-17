# 07 — Agents & human-in-the-loop (approval)

**Topics:** Agents, human-in-the-loop, approval node, resume job.

---

## Key concepts

- An **agent** in this context is a workflow that can **pause** and wait for human input (e.g. "approve" or "reject") before continuing.
- The **Approval node** does that: it sets execution status to `WAITING_APPROVAL`, stores which node is waiting, and stops the graph. Later, when the user approves via API or dashboard, a **resume job** is enqueued with the saved state so the Worker continues from the next node.
- This is a simple form of **human-in-the-loop**: the "agent" (workflow) delegates a decision to a human, then continues automatically after the answer.

---

## Approval flow (overview)

![Approval flow](./images/07-01-approval-flow.jpg)

- When the graph reaches the **Approval node**, it does **not** call the next node. It updates the execution (status, `approvalNodeId`, state), then exits the processor.
- The **frontend** or an external system calls `POST /api/approvals/:executionId` with `{ approved: true }`. The API then enqueues a **resume-workflow** job with the same `executionId` and approval flag.
- The **Worker** picks the resume job, loads the execution and saved state, and continues from the node after the Approval node.

---

## Sequence: pause and resume

![Pause and resume sequence](./images/07-02-pause-resume-sequence.jpg)

---

## Why "agent-like"?

![Agent-like flow](./images/07-03-agent-like.jpg)

- The workflow **decides** where to pause (the Approval node) and **what** to ask (e.g. "Approve this request?"). The human only answers; the rest is automated.
- You can teach this as a minimal **agent** pattern: system runs until it needs human input, then continues after the input.

---

## Resume job vs normal job

| Job name | When | Payload |
|----------|------|---------|
| `execute-workflow` | User or webhook triggers run | `executionId`, `workflowId`, `inputData` |
| `resume-workflow` | User (or API) approves/rejects | `executionId`, `action: 'approve'` (and optionally saved state); Worker may reload state from DB |

- In the Worker, `job.name === 'resume-workflow'` triggers a different path: load execution, load saved state, optionally merge `approvalGranted`, and run the graph from the node **after** the Approval node instead of from Start.

---

## Where it is in the code

| What | Where |
|------|--------|
| Approval node (pause, set status) | `packages/engine-core/src/nodes/approval.ts` |
| API: list pending, respond | `apps/api-gateway/src/routes/approvals.ts` |
| Enqueue resume job | Same file: `workflowQueue.add('resume-workflow', { executionId, action: 'approve' })` |
| Worker: handle resume | `apps/worker-engine/src/index.ts` (check `job.name === 'resume-workflow'`) and workflow processor (resume from state). |

---

[← Back to diagrams index](./README.md)
