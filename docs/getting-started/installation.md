# Installation

This guide covers full installation of Nexus Automate in a local environment (development or self-hosted).

## Prerequisites

| Requirement | Minimum version |
|-------------|-----------------|
| **Node.js** | 20.0.0 |
| **pnpm** | 8.0.0 |
| **Docker** and **Docker Compose** | — |
| **Git** | — |

Optional (for local model acceleration):

- **NVIDIA GPU** with CUDA drivers (for Ollama)

---

## 1. Clone the repository

```bash
git clone https://github.com/<your-username>/nexus-monorepo.git
cd nexus-monorepo
```

---

## 2. Install dependencies

From the monorepo root:

```bash
pnpm install
```

This installs dependencies for all workspaces (`apps/` and `packages/`).

---

## 3. Infrastructure (Docker)

Start the required services:

```bash
docker-compose up -d
```

This starts:

| Service | Port | Purpose |
|---------|------|---------|
| PostgreSQL 16 | 5432 | Primary database |
| Redis | 6379 | BullMQ queue and cache |
| Ollama | 11434 | Local LLM models (optional) |

Check that they are running:

```bash
docker-compose ps
```

---

## 4. Environment variables

Copy the example file and adjust as needed:

```bash
cp docker/env.example .env
```

Per-app `.env` files (created or copied manually):

- Root: `.env` (used by scripts and Docker)
- `apps/api-gateway/.env` — `DATABASE_URL`, `JWT_SECRET`, `REDIS_*`, etc.
- `apps/worker-engine/.env` — same `DATABASE_URL` and Redis
- `apps/web-dashboard/.env.local` — `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:3000`)

**Production:** change all default passwords and use strong secrets.

---

## 5. Database

Generate the Prisma client and run migrations:

```bash
pnpm db:generate
pnpm db:migrate
```

Optional — seed with initial data:

```bash
pnpm db:seed
```

---

## 6. (Optional) Ollama models

If you will use LLM nodes with Ollama:

```bash
# List available models
curl http://localhost:11434/api/tags

# Pull a model (e.g. llama2)
docker-compose exec ollama ollama pull llama2
```

Or use the script:

```bash
./scripts/install-models.sh
```

---

## 7. Start the applications

**Development (recommended: one terminal per app):**

```bash
# Terminal 1 — API Gateway (port 3000)
pnpm --filter @nexus/api-gateway dev

# Terminal 2 — Worker Engine
pnpm --filter @nexus/worker-engine dev

# Terminal 3 — Web Dashboard (port 3001)
pnpm --filter @nexus/web-dashboard dev
```

Or from the root, all at once (in parallel):

```bash
pnpm dev
```

**URLs:**

- API: http://localhost:3000  
- Health: http://localhost:3000/health  
- Web Dashboard: http://localhost:3001  

---

## 8. Verify installation

1. **API:** `curl http://localhost:3000/health` should return OK.
2. **Full backend:** `pnpm test:backend` (with API already running) or `pnpm test:backend:auto`.
3. **Frontend:** open http://localhost:3001, log in or register, and create a test workflow.

Common issues: [Troubleshooting](../troubleshooting.md).
