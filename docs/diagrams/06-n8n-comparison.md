# 06 — Nexus vs n8n (workflow automation)

**Topics:** Workflow automation, self-hosted vs cloud, n8n comparison.

---

## Key concepts

- **n8n** is a popular open-source workflow automation tool (nodes, edges, triggers, self-hosted or cloud).
- **Nexus Automate** is a **self-hosted** alternative with a similar idea: visual workflows, triggers (manual, webhook, schedule), and many integrations (HTTP, email, Telegram, Google Sheets, etc.).
- Main differences: Nexus uses **LangGraph-style** execution (stateful graph in code), **BullMQ + Redis** for async runs, and **Ollama** for local LLMs out of the box.

---

## Shared concepts (workflow automation)

![Shared concepts](./images/06-01-shared-concepts.jpg)

- **Trigger:** when the workflow runs (e.g. "on button click", "on webhook POST", "every 5 min").
- **Nodes:** discrete steps (request, condition, send email, etc.).
- **Edges:** define the order and branching (after node A, go to B or C).

---

## High-level comparison

![Nexus vs n8n](./images/06-02-comparison.jpg)

| Aspect | n8n | Nexus Automate |
|--------|-----|----------------|
| Editor | Visual, nodes + edges | Visual (React Flow), nodes + edges |
| Execution | Built-in engine | Worker + engine-core (GraphBuilder + nodes) |
| Queue | Internal or Redis | **Redis + BullMQ** (explicit queue) |
| LLM | Integrations (OpenAI, etc.) | **Ollama** (local) in core |
| API | REST API | REST API + webhooks |
| Data | DB (SQLite/Postgres etc.) | **PostgreSQL** + Prisma |

---

## When to use Nexus in teaching

- **Redis/BullMQ:** Show a real queue: API enqueues, Worker consumes.
- **Docker:** Compose with Postgres, Redis, Ollama.
- **APIs:** Fastify, JWT, webhooks.
- **Workflow engines:** From JSON graph to executable steps (GraphBuilder, state).
- **Local AI:** Ollama as a first-class node type.

Nexus is a **single codebase** that ties these together; good for "full stack" or "systems" talks.

---

## Trigger types (like n8n)

![Trigger types](./images/06-03-triggers.jpg)

- **Manual:** User clicks "Run" or calls `POST /api/workflows/:id/execute`.
- **Webhook:** External system calls `POST /webhooks/<path>`; body becomes `inputData`.
- **Schedule:** A scheduler (e.g. cron or internal loop) creates executions and enqueues jobs; workflow has `scheduleCron`.
- **Event:** Custom/internal events that enqueue a job (project-specific).

---

[← Back to diagrams index](./README.md)
