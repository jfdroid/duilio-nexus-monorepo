# 📚 Documentation — Nexus Automate

Central documentation for **Nexus Automate**: a self-hosted AI automation platform and n8n alternative with LangGraph orchestration.

---

## 🗂️ Index

### Getting started

| Document | Description |
|----------|-------------|
| [Installation](./getting-started/installation.md) | Prerequisites, clone, Docker, database, and environment variables |
| [First workflow](./getting-started/first-workflow.md) | Step-by-step tutorial: create, connect nodes, and run your first flow |

### Architecture

| Document | Description |
|----------|-------------|
| [Overview](./architecture/overview.md) | Diagram and concepts: monorepo, events, queues, and services |
| [Components](./architecture/components.md) | API Gateway, Worker Engine, Engine Core, Web and Admin dashboards |
| [Data model](./architecture/data-model.md) | PostgreSQL, Prisma: Users, Workflows, Executions |

### Guides

| Document | Description |
|----------|-------------|
| [Workflows](./guides/workflows.md) | How to create, edit, save, and trigger workflows (manual, webhook, schedule) |
| [Nodes reference](./guides/nodes-reference.md) | All nodes: Start, LLM, Condition, HTTP, Telegram, Google Sheets, etc. |
| [Webhooks](./guides/webhooks.md) | Configure and call webhooks to trigger workflows |
| [Google Sheets](./GOOGLE_SHEETS.md) | Spreadsheet integration (read/write) |
| [Google Sheets monitoring](./GOOGLE_SHEETS_MONITORING.md) | Monitor executions via spreadsheets |

### Development and API

| Document | Description |
|----------|-------------|
| [Contributing](./development/contributing.md) | How to contribute: local setup, tests, code standards |
| [API reference](./api/reference.md) | REST endpoints: auth, workflows, executions, webhooks, approvals |

### Troubleshooting

| Document | Description |
|----------|-------------|
| [Troubleshooting](./troubleshooting.md) | Common issues (API, database, Redis, Worker, ports) and solutions |

### Diagrams (teaching & presentations)

Didactic diagrams (Mermaid) for talks and courses: Docker, Redis/BullMQ, API, workflow execution, AI/Ollama, n8n comparison, agents/approval.

| Topic | Document |
|-------|----------|
| **Index** | [Diagrams](./diagrams/README.md) — list of all diagrams with suggested use |
| Docker & overview | [01 - Overview & Docker](./diagrams/01-overview-docker.md) |
| Redis & BullMQ | [02 - Redis & BullMQ](./diagrams/02-redis-bullmq.md) |
| API Gateway | [03 - API Gateway](./diagrams/03-api-gateway.md) |
| Workflow execution | [04 - Workflow execution](./diagrams/04-workflow-execution.md) |
| AI & Ollama | [05 - AI & Ollama](./diagrams/05-ai-ollama.md) |
| Nexus vs n8n | [06 - Nexus vs n8n](./diagrams/06-n8n-comparison.md) |
| Agents & approval | [07 - Agents & approval](./diagrams/07-agents-approval.md) |

---

## 🚀 Quick links (repository root)

- [Main README](../README.md) — Project overview and quick start
- [ARCHITECTURE.md](../ARCHITECTURE.md) — Architecture summary (ports, dashboards, auth)

---

## 📌 Conventions

- **Ports:** API `3000`, Web Dashboard `3001`, Admin Dashboard `3002`, PostgreSQL `5432`, Redis `6379`, Ollama `11434`
- **Authentication:** JWT via `Authorization: Bearer <token>`
- **Admin:** users with email ending in `@admin` (configurable)

If something is unclear or missing, open an issue in the repository or submit a pull request.
