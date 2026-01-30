# 🚀 Duilio Nexus Monorepo

**Self-hosted AI automation platform** - A robust, user-friendly alternative to n8n with LangGraph orchestration, designed to run efficiently on consumer hardware.

## 🏗️ Architecture Overview

This is a **monorepo** built with:
- **Turborepo** + **pnpm** for fast builds and efficient disk usage
- **Event-driven architecture** to handle GPU bottlenecks (Ollama)
- **LangGraph.js** for stateful workflow orchestration
- **BullMQ + Redis** for async job processing
- **PostgreSQL + Prisma** for data persistence
- **Next.js 14** (App Router) for web dashboard
- **Expo** for mobile app (approvals & monitoring)

## 📁 Project Structure

```
duilio-nexus-monorepo/
├── apps/
│   ├── api-gateway/      # Fastify API (JWT auth, webhooks, CRUD)
│   ├── worker-engine/    # BullMQ consumer (executes LangGraph workflows)
│   ├── web-dashboard/    # Next.js 14 (React Flow visual editor)
│   └── mobile-app/       # Expo (approvals, status monitoring)
├── packages/
│   ├── db/               # Prisma Client singleton
│   ├── shared-types/     # Zod/TypeBox schemas (cross-platform)
│   ├── ui/               # Shared UI components
│   └── engine-core/      # JSON-to-LangGraph compiler
├── docker/               # Docker configurations
└── scripts/              # Utility scripts
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 20.0.0
- **pnpm** >= 8.0.0
- **Docker** & **Docker Compose**
- **NVIDIA GPU** (optional, for Ollama acceleration)

### 1. Clone and Install

```bash
cd duilio-nexus-monorepo
pnpm install
```

### 2. Start Infrastructure (Docker)

```bash
docker-compose up -d
```

This starts:
- PostgreSQL 16 (port 5432)
- Redis (port 6379)
- Ollama (port 11434)

### 3. Configure Environment

Copy the example env file:
```bash
cp docker/env.example .env
```

Edit `.env` with your configuration (especially passwords in production).

### 4. Setup Database

```bash
# Generate Prisma Client
pnpm db:generate

# Run migrations
pnpm db:migrate

# Seed database (optional)
pnpm db:seed
```

### 5. Start Development

```bash
# Start all apps in development mode
pnpm dev

# Or start specific apps
pnpm --filter @nexus/api-gateway dev
pnpm --filter @nexus/worker-engine dev
pnpm --filter @nexus/web-dashboard dev
```

## 📦 Available Scripts

- `pnpm build` - Build all packages and apps
- `pnpm dev` - Start all apps in development mode
- `pnpm test` - Run all tests
- `pnpm lint` - Lint all code
- `pnpm db:generate` - Generate Prisma Client
- `pnpm db:migrate` - Run database migrations
- `pnpm db:studio` - Open Prisma Studio
- `pnpm clean` - Clean all build artifacts

## 🏛️ Technology Stack

### Backend
- **Fastify** - High-performance HTTP server
- **TypeBox** - Fast JSON Schema validation
- **BullMQ** - Job queue with Redis
- **LangGraph.js** - Stateful workflow orchestration
- **Prisma** - Type-safe database ORM

### Frontend
- **Next.js 14** (App Router) - React framework
- **React Flow** - Visual workflow editor
- **Shadcn/UI** - UI component library
- **Zod** - Runtime type validation

### Mobile
- **Expo** - React Native framework
- **Tamagui** - Universal UI system

### Infrastructure
- **PostgreSQL 16** - Primary database
- **Redis** - Queue & caching
- **Ollama** - Local LLM inference
- **Docker Compose** - Container orchestration

## 🔐 Security Notes

⚠️ **IMPORTANT**: The default passwords in `docker-compose.yml` and `docker/env.example` are for **development only**. 

**Before deploying to production:**
1. Change all default passwords
2. Use strong, randomly generated secrets
3. Enable HTTPS/TLS
4. Configure proper CORS policies
5. Set up rate limiting
6. Use environment variable management (e.g., HashiCorp Vault)

## 📊 Development Status

### ✅ Phase 1: Foundation (Current)
- [x] Monorepo setup (Turborepo + pnpm)
- [x] Docker infrastructure (PostgreSQL, Redis, Ollama)
- [x] Prisma schema (User, Workflow, Execution)
- [ ] Package: shared-types
- [ ] Package: db (Prisma Client)
- [ ] Package: ui (base components)

### 🚧 Phase 2: Core Backend (Next)
- [ ] API Gateway (Fastify)
- [ ] Worker Engine (BullMQ consumer)
- [ ] Engine Core (JSON-to-LangGraph compiler)

### 📋 Phase 3: Frontend
- [ ] Web Dashboard (Next.js + React Flow)
- [ ] Mobile App (Expo)

### 🔄 Phase 4: Advanced Features
- [ ] Ollama integration
- [ ] Credits system
- [ ] Push notifications
- [ ] Performance optimizations
- [ ] Monitoring & observability

## 🤝 Contributing

This is a private project. For questions or suggestions, please contact the maintainer.

## 📄 License

Private - All rights reserved

---

**Built with ❤️ for self-hosted automation**
