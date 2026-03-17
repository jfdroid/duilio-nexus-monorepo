# 02 — Redis & BullMQ

**Topics:** Redis, job queues, producer/consumer, async processing.

---

## Key concepts

- **Redis** is the backing store for **BullMQ**: job metadata, queues, and (optionally) results.
- **Producer:** API Gateway adds jobs to the queue when a workflow is triggered.
- **Consumer:** Worker Engine subscribes to the queue and processes one job at a time (per worker).
- Decoupling the **HTTP request** from **workflow execution** avoids timeouts and lets you scale workers.

---

## Producer and consumer

![Producer and consumer](./images/02-01-producer-consumer.jpg)

- **Queue name:** `workflow-execution` (same in API and Worker).
- **Job name:** `execute-workflow` (normal run) or `resume-workflow` (after approval).

---

## Sequence: from HTTP request to job processed

![Sequence: HTTP to job processed](./images/02-02-sequence.jpg)

---

## Why use Redis here?

![Why use Redis](./images/02-03-why-redis.jpg)

- **Durability:** If the worker crashes, the job stays in Redis and can be retried.
- **Scale:** You can run more than one worker process (same queue name).
- **Backpressure:** The API stays fast; heavy work (LLM, many nodes) runs in the worker.

---

## Where it is in the code

| What | Where |
|------|--------|
| Create queue (producer) | `apps/api-gateway/src/routes/workflows.ts` — `new Queue('workflow-execution', { connection })` |
| Add job | `workflowQueue.add('execute-workflow', { executionId, workflowId, inputData })` |
| Create worker (consumer) | `apps/worker-engine/src/index.ts` — `new Worker('workflow-execution', processWorkflowJob, { connection })` |
| Redis connection | Both use same Redis URL (e.g. `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` from `.env`) |

---

[← Back to diagrams index](./README.md)
