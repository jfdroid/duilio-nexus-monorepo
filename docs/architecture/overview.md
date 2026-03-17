# Architecture — Overview

Nexus Automate is a **monorepo** with an event-driven architecture, designed to run on modest hardware and avoid GPU bottlenecks (Ollama).

## Main concepts

- **Monorepo:** Turborepo + pnpm; shared apps and packages.
- **Event-driven:** workflow executions are queued in Redis (BullMQ) and processed by the Worker.
- **Orchestration:** visual workflows are compiled to LangGraph (engine-core) and executed by the Worker.
- **Self-hosted:** PostgreSQL, Redis, and Ollama under your control; optionally all via Docker.

## High-level diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND                                 │
├──────────────────────────┬──────────────────────────────────┤
│  Web Dashboard (3001)    │  Admin Dashboard (3002)           │
│  Workflows, Executions   │  Users, Credits, System          │
└───────────┬──────────────┴──────────────┬───────────────────┘
            │                              │
            └──────────────┬───────────────┘
                           │
            ┌──────────────▼──────────────┐
            │   API Gateway (3000)         │
            │   JWT, CRUD, Webhooks       │
            └──────────────┬──────────────┘
                           │
        ┌──────────────────┴──────────────────┐
        │                                      │
┌───────▼────────┐                  ┌─────────▼────────┐
│  PostgreSQL    │                  │      Redis       │
│  Users,        │                  │  BullMQ (queue)  │
│  Workflows,    │                  │  Cache           │
│  Executions    │                  └─────────┬────────┘
└────────────────┘                            │
                                    ┌─────────▼────────┐
                                    │  Worker Engine   │
                                    │  LangGraph run   │
                                    │  Ollama / HTTP   │
                                    └──────────────────┘
```

## Execution flow

1. **User** or **webhook** triggers an execution via the API (`POST /api/workflows/:id/execute` or `POST /webhooks/:path`).
2. **API Gateway** validates JWT (when applicable), persists the execution in PostgreSQL (status PENDING), and enqueues a job in **Redis (BullMQ)**.
3. **Worker Engine** consumes the job, loads the workflow (graphConfig), runs the LangGraph graph (engine-core), and updates state and logs in the database.
4. **Frontend** can follow progress in real time via WebSocket or polling at `/api/executions/:id`.

## Stack summary

| Layer | Technology |
|-------|------------|
| Monorepo | Turborepo, pnpm |
| API | Fastify, TypeBox, JWT |
| Queue | BullMQ, Redis |
| Orchestration | LangGraph.js (engine-core) |
| Database | PostgreSQL 16, Prisma |
| Frontend | Next.js 14 (App Router), React Flow, Shadcn/UI |
| Mobile | Expo, Tamagui (planned) |
| Local LLM | Ollama (optional) |

Details per component: [Components](./components.md). Data model: [Data model](./data-model.md).
