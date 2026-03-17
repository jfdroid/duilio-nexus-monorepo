<p align="center">
  <img src="https://img.shields.io/badge/Nexus-Automate-7c3aed?style=for-the-badge&logo=node.js" alt="Nexus Automate" />
</p>

<h1 align="center">Nexus Automate</h1>
<p align="center">
  <strong>Self-hosted AI automation platform</strong> — visual workflows, LangGraph orchestration, local LLMs. Your data, your infrastructure.
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="docs/README.md">Documentation</a> •
  <a href="#-contributing">Contributing</a> •
  <a href="#-license">License</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Node-%3E%3D20-339933?logo=node.js" alt="Node 20+" />
  <img src="https://img.shields.io/badge/pnpm-8+-f69220?logo=pnpm" alt="pnpm 8+" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript" alt="TypeScript 5" />
</p>

---

## What is Nexus Automate?

Nexus Automate is an **open source**, self-hosted alternative to tools like n8n and Zapier. Build visual workflows with a drag-and-drop editor, run them with **LangGraph.js** for stateful orchestration, and use **Ollama** for local LLMs — no vendor lock-in, no cloud required.

- **Visual workflow builder** — React Flow–based editor; connect nodes, set conditions, loop over data.
- **LangGraph execution** — Workflows compile to executable graphs with proper state and branching.
- **Async job queue** — BullMQ + Redis so heavy or LLM workloads don’t block your API.
- **Local-first AI** — Ollama integration for private, on-prem LLM nodes.
- **Webhooks, approvals, schedules** — Trigger from HTTP, cron, or human-in-the-loop steps.

---

## ✨ Features

| Area | Capabilities |
|------|--------------|
| **Workflows** | Visual editor, Start/Condition/Loop/Delay, manual + webhook + schedule triggers |
| **Integrations** | HTTP, Email, Telegram, Slack, Discord, WhatsApp, Google Sheets, PostgreSQL, Files |
| **AI** | LLM node (Ollama), prompt/model/temperature, optional credits system |
| **Control flow** | Conditions, loops, set variable, JSON transform, approval (human-in-the-loop) |
| **Platform** | REST API (Fastify), WebSocket logs, JWT auth, admin dashboard, Docker Compose |

See [Architecture](ARCHITECTURE.md) and [docs](docs/README.md) for details.

---

## 🚀 Quick Start

**Prerequisites:** Node.js ≥ 20, pnpm ≥ 8, Docker & Docker Compose.

```bash
# Clone
git clone https://github.com/YOUR_ORG/nexus-automate.git && cd nexus-automate

# Install
pnpm install

# Start infrastructure (PostgreSQL, Redis, Ollama)
docker-compose up -d

# Environment (copy and edit as needed)
cp docker/env.example .env

# Database
pnpm db:generate && pnpm db:migrate

# Run all apps (API :3000, Worker, Web Dashboard :3001)
pnpm dev
```

- **API:** http://localhost:3000  
- **Web UI:** http://localhost:3001  
- **Health:** http://localhost:3000/health  

Full setup: [Installation](docs/getting-started/installation.md). First workflow: [First workflow](docs/getting-started/first-workflow.md). Problems: [Troubleshooting](docs/troubleshooting.md).

---

## 📁 Project structure

```
nexus-automate/
├── apps/
│   ├── api-gateway/      # Fastify API (auth, workflows, executions, webhooks)
│   ├── worker-engine/    # BullMQ worker (runs LangGraph workflows)
│   ├── web-dashboard/    # Next.js 14 + React Flow (visual editor)
│   └── admin-dashboard/ # Admin UI (users, credits)
├── packages/
│   ├── db/               # Prisma (PostgreSQL)
│   ├── shared-types/     # Zod/TypeBox schemas
│   ├── ui/               # Shared React components
│   └── engine-core/      # JSON → LangGraph compiler + node implementations
├── docs/                 # Documentation
├── docker/               # Docker configs
└── scripts/              # Test and utility scripts
```

---

## 📚 Documentation

| Topic | Links |
|-------|--------|
| **Getting started** | [Installation](docs/getting-started/installation.md) · [First workflow](docs/getting-started/first-workflow.md) |
| **Architecture** | [Overview](docs/architecture/overview.md) · [Components](docs/architecture/components.md) · [Data model](docs/architecture/data-model.md) |
| **Guides** | [Workflows](docs/guides/workflows.md) · [Nodes](docs/guides/nodes-reference.md) · [Webhooks](docs/guides/webhooks.md) |
| **Development** | [Contributing](docs/development/contributing.md) · [API reference](docs/api/reference.md) |
| **Reference** | [ARCHITECTURE.md](ARCHITECTURE.md) · [Troubleshooting](docs/troubleshooting.md) |

Full index: **[docs/README.md](docs/README.md)**.

---

## 🛠 Tech stack

- **Monorepo:** Turborepo, pnpm workspaces  
- **Backend:** Fastify, TypeBox, JWT, BullMQ, Redis, Prisma, PostgreSQL 16  
- **Orchestration:** LangGraph.js (engine-core)  
- **Frontend:** Next.js 14 (App Router), React Flow, Shadcn/UI  
- **Infra:** Docker Compose (Postgres, Redis, Ollama)

---

## 🤝 Contributing

We welcome contributions: code, docs, and ideas. Please read [Contributing](docs/development/contributing.md), then open an issue or pull request. Ensure tests and lint pass before submitting.

---

## 🔐 Security

Default credentials in `docker-compose` and `docker/env.example` are **for development only**. In production: change all secrets, use HTTPS, tighten CORS and rate limits, and manage env vars securely.

---

## 📄 License

[MIT](LICENSE). You can use, modify, and distribute Nexus Automate under the terms of the MIT License.

---

<p align="center">
  <strong>Nexus Automate</strong> — open source, self-hosted workflow automation with AI.
</p>
