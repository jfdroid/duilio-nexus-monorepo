# Components

Description of the main components of Nexus Automate.

## API Gateway (`apps/api-gateway`)

- **Stack:** Fastify, TypeBox (validation), JWT, CORS, rate limit, WebSocket.
- **Port:** 3000 (configurable).
- **Responsibilities:**
  - Authentication: register and login (`/api/auth/*`).
  - CRUD for workflows and executions (`/api/workflows`, `/api/executions`).
  - Trigger execution: `POST /api/workflows/:id/execute`.
  - Public webhooks: `POST /webhooks/:path`.
  - Approvals (human-in-the-loop): `/api/approvals`.
  - Ollama proxy/status: `/api/ollama/*`.
  - WebSocket for real-time logs: `/ws`.
- **Persistence:** PostgreSQL via `@nexus/db`; Redis queue (BullMQ) for enqueueing jobs.

## Worker Engine (`apps/worker-engine`)

- **Stack:** BullMQ, Redis, LangGraph (via engine-core).
- **Responsibilities:**
  - Consume jobs from the queue (each job = one workflow execution).
  - Load workflow definition (graphConfig) and compile/run the graph (engine-core).
  - Update status, logs, and output in PostgreSQL.
  - Call Ollama, HTTP, Telegram, etc., according to the workflow nodes.

## Engine Core (`packages/engine-core`)

- **Stack:** LangGraph.js, Zod, axios, nodemailer, etc.
- **Responsibilities:**
  - Compile editor JSON (nodes/edges) into an executable LangGraph graph.
  - Implement nodes: Start, HTTP, LLM, Condition, Loop, Approval, Telegram, Email, File, Google Sheets, etc.
  - Expose the interface used by the Worker to run an execution and persist state/logs.

## Web Dashboard (`apps/web-dashboard`)

- **Stack:** Next.js 14 (App Router), React Flow, Shadcn/UI.
- **Port:** 3001 (configurable).
- **Responsibilities:**
  - Login/register and list workflows and executions.
  - Visual workflow editor (drag nodes, connect, configure).
  - Manual execution trigger and result/log viewing (including WebSocket).

## Admin Dashboard (`apps/admin-dashboard`)

- **Stack:** Next.js, same API Gateway.
- **Port:** 3002.
- **Responsibilities:**
  - User, credit, and transaction management (routes `/api/admin/*`).
  - Restricted to users considered admin (e.g. email ending in `@admin`).

## Shared packages

| Package | Purpose |
|---------|---------|
| `@nexus/db` | Prisma client singleton (PostgreSQL). |
| `@nexus/shared-types` | Zod/TypeBox schemas and types shared between API, Worker, and frontend. |
| `@nexus/ui` | Reusable UI components (e.g. buttons, forms). |

## Infrastructure (Docker)

- **PostgreSQL 16:** primary database (Users, Workflows, Executions, etc.).
- **Redis:** BullMQ queue and cache.
- **Ollama:** optional service for local LLM models (port 11434).

See also: [Overview](./overview.md), [Data model](./data-model.md).
