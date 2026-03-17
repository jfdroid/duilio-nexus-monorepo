# Nexus Automate Architecture

## Overview

Nexus Automate is a **web-focused**, self-hosted automation platform. One frontend (Web Dashboard), one API, one Worker. No admin dashboard or credits system — the project runs on the user's machine; a future fork can add management features.

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                         │
│  Web Dashboard (3001)                                        │
│  - Workflows, Executions, Visual editor                       │
└───────────┬──────────────────────────────────────────────────┘
            │
            ┌──────────────▼──────────────┐
            │   API Gateway (3000)        │
            │   - Authentication (JWT)   │
            │   - CRUD Workflows          │
            │   - CRUD Executions         │
            │   - Webhooks                │
            └──────────────┬──────────────┘
                           │
        ┌──────────────────┴──────────────────┐
        │                                      │
┌───────▼────────┐                  ┌─────────▼────────┐
│  PostgreSQL    │                  │      Redis       │
│  - Users       │                  │  BullMQ (queue)  │
│  - Workflows   │                  │  - Job queue      │
│  - Executions  │                  │  - Cache         │
└────────────────┘                  └─────────┬────────┘
                                              │
                                    ┌─────────▼────────┐
                                    │  Worker Engine   │
                                    │  - Processes    │
                                    │    workflows     │
                                    │  - Runs nodes    │
                                    └──────────────────┘
```

## Component relationships

- **Single PostgreSQL** (port 5432): users, workflows, executions.
- **Single API Gateway** (port 3000): auth, workflows, executions, webhooks, approvals, Ollama proxy.
- **Single Web Dashboard** (port 3001): create and run workflows, view executions.
- **Worker Engine:** consumes BullMQ jobs, runs LangGraph workflows.

## Authentication

1. User logs in → API Gateway (`/api/auth/login`).
2. Receives JWT token.
3. Token stored in localStorage; all requests use `Authorization: Bearer <token>`.
4. API Gateway validates token and returns user data.

## Database (PostgreSQL)

- `users` — id, email, password, name.
- `workflows` — user workflows (nodesJson, edgesJson, triggerType, etc.).
- `executions` — workflow runs (status, logs, inputData, outputData).
- `system_config` — optional key/value config.

## How to start

**3 terminals:**

```bash
# Terminal 1 — API Gateway
cd apps/api-gateway && pnpm dev

# Terminal 2 — Worker Engine
cd apps/worker-engine && pnpm dev

# Terminal 3 — Web Dashboard
cd apps/web-dashboard && pnpm dev
```

Or from root: `pnpm dev` (runs all apps).

## URLs

- **Web Dashboard:** http://localhost:3001
- **API Gateway:** http://localhost:3000
- **API Health:** http://localhost:3000/health

## Common issues

- **"Cannot find module @nexus/ui"** — Run `pnpm install` at the monorepo root.
- **Port in use** — Use `lsof -i :3000` (or 3001) and stop the process, or change the port in `.env`.
