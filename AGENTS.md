# AGENTS.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

**Duilio Nexus** is a self-hosted AI automation platform - an n8n alternative with LangGraph orchestration, designed to run efficiently on consumer hardware. This is an event-driven, monorepo-based system that handles GPU bottlenecks through async job queuing.

**Core Value Proposition**: Visual workflow builder + LangGraph.js execution + BullMQ job queue + local LLM support (Ollama)

## Architecture

### Monorepo Structure
- **Turborepo** orchestrates builds with caching
- **pnpm workspace** manages inter-package dependencies
- **4 apps** (api-gateway, worker-engine, web-dashboard, mobile-app)
- **4 packages** (db, shared-types, ui, engine-core)

### Key Architectural Patterns

#### Event-Driven Workflow Execution
The system uses an **async job queue pattern** to handle workflows:
1. **API Gateway** (Fastify) receives requests, enqueues jobs to BullMQ
2. **Worker Engine** (BullMQ consumer) pulls jobs and executes workflows
3. **Engine Core** compiles visual workflows (React Flow JSON) → LangGraph execution graphs

#### Workflow Compilation Flow
- Visual workflows are stored as `nodesJson` + `edgesJson` in Prisma (React Flow format)
- `GraphBuilder` (packages/engine-core/src/compiler/graph-builder.ts) converts JSON → executable graph
- Execution uses a state machine with `ExecutionState` tracking node results, errors, and approval requests
- Node types: StartNode, HttpNode, LLMNode, ApprovalNode, ConditionNode

#### State Management
`ExecutionState` (packages/engine-core/src/state/types.ts) tracks:
- Current node, input/output data, node results
- Execution metadata (visited nodes, timestamps)
- Human-in-the-loop approval state
- Error state with node-level attribution

#### Node Execution
All nodes extend `BaseNode` (packages/engine-core/src/nodes/base.ts) and implement:
```typescript
execute(context: NodeContext): Promise<NodeResult>
```
- Nodes receive context with: current node config, execution state, previous node results
- Nodes return success/failure with output data or errors
- ApprovalNode can suspend execution (WAITING_APPROVAL status)

#### Database Schema (Prisma)
- **User**: authentication + credits system
- **Workflow**: stores visual graph (nodesJson/edgesJson) + compiled config + trigger settings
- **Execution**: tracks workflow runs (status, logs, checkpoints, approvals)
- **CreditTransaction**: monetization tracking for LLM API calls

### Technology Stack
- Backend: Fastify (TypeBox validation), BullMQ (Redis), Prisma (PostgreSQL), LangGraph.js
- Frontend: Next.js 14 (App Router), React Flow (visual editor), Shadcn/UI
- Mobile: Expo (React Native), Tamagui
- Infrastructure: PostgreSQL 16, Redis 7, Ollama (local LLM)

## Development Commands

### Initial Setup
```bash
pnpm install                    # Install all dependencies
docker-compose up -d            # Start PostgreSQL, Redis, Ollama
cp docker/env.example .env      # Configure environment
pnpm db:generate                # Generate Prisma Client
pnpm db:migrate                 # Run database migrations
pnpm db:seed                    # Seed database (optional)
```

### Development
```bash
pnpm dev                              # Start all apps in watch mode
pnpm --filter @nexus/api-gateway dev  # Start single app
pnpm --filter @nexus/worker-engine dev
pnpm --filter @nexus/web-dashboard dev
```

### Building & Type Checking
```bash
pnpm build                      # Build all packages/apps (Turbo caches)
pnpm type-check                 # Type check all TypeScript
pnpm lint                       # Lint all code (Next.js ESLint)
```

### Database Operations
```bash
pnpm db:generate                # Regenerate Prisma Client (run after schema changes)
pnpm db:migrate                 # Apply migrations to PostgreSQL
pnpm db:studio                  # Open Prisma Studio (GUI for database)
```

### Testing
```bash
pnpm test                       # Run all tests (Turbo pipeline)
pnpm test:backend              # Run backend integration tests (scripts/test-backend.sh)
./scripts/test-backend.sh      # Manual backend API test (requires running services)
```

Note: Backend tests require API Gateway and infrastructure to be running (docker-compose up -d && pnpm --filter @nexus/api-gateway dev)

### Cleaning
```bash
pnpm clean                      # Clean all build artifacts + node_modules
turbo run clean                 # Clean build outputs only
```

### Package Management
```bash
pnpm add <package> --filter @nexus/<app>     # Add dependency to specific workspace
pnpm remove <package> --filter @nexus/<app>  # Remove dependency
pnpm --filter @nexus/db build                # Build single package
```

## Important Conventions

### Package Names
All packages use `@nexus/*` scope:
- `@nexus/api-gateway`
- `@nexus/worker-engine`
- `@nexus/web-dashboard`
- `@nexus/mobile-app`
- `@nexus/db`
- `@nexus/shared-types`
- `@nexus/ui`
- `@nexus/engine-core`

### Shared Type System
- Use `@nexus/shared-types` for cross-app types
- TypeBox schemas (packages/shared-types/src/typebox/) for API validation
- Zod schemas (packages/shared-types/src/zod/) for frontend validation
- TypeScript types (packages/shared-types/src/types/) for shared interfaces

### Database Access
- Never import `@prisma/client` directly
- Use `@nexus/db` package which provides singleton Prisma Client
- Prisma Client is generated to `packages/db/src/generated/`

### Environment Variables
- Development: copy `docker/env.example` to `.env` at root
- Never commit production credentials
- All apps load env via `dotenv.config()` in entry files

### Node Types
When adding new node types to the workflow engine:
1. Add interface to `packages/shared-types/src/types/workflow.ts`
2. Create node class in `packages/engine-core/src/nodes/` extending `BaseNode`
3. Update GraphBuilder in `packages/engine-core/src/compiler/graph-builder.ts`
4. Create React Flow custom node in `apps/web-dashboard/components/workflow-editor/custom-nodes/`

### API Routes (Fastify)
- Authentication: JWT via `@fastify/jwt`
- Validation: TypeBox schemas with `@fastify/type-provider-typebox`
- Protected routes use `authMiddleware` (apps/api-gateway/src/middleware/auth.ts)
- Routes: auth.ts, workflows.ts, executions.ts, webhooks.ts

### Worker Engine
- BullMQ worker listens to `workflow-execution` queue
- Concurrency controlled by `WORKER_CONCURRENCY` env var (default: 5)
- Job processor: `apps/worker-engine/src/processors/workflow-processor.ts`
- Updates execution status in PostgreSQL via Prisma

## Critical Design Decisions

### Why BullMQ + Redis?
Ollama (LLM) is a GPU bottleneck. Async queues prevent API timeouts and enable:
- Concurrent execution limits
- Retry logic for failed workflows
- Job prioritization

### Why LangGraph.js?
Provides stateful workflow orchestration with:
- Checkpointing (resume from failure)
- Conditional routing (ConditionNode)
- Human-in-the-loop (ApprovalNode)

### Why Separate API Gateway + Worker Engine?
- **API Gateway**: Stateless, handles auth/CRUD, scales horizontally
- **Worker Engine**: Stateful, executes workflows, scales independently based on workload

### Credits System
Monetization strategy for LLM API calls:
- Each user has a `credits` balance (User.credits)
- LLM calls deduct credits tracked in `CreditTransaction`
- Default: 100 credits, 1 credit per LLM call (configurable via env)

## Development Status
Currently in **Phase 1 (Foundation)**. Core infrastructure is set up:
- ✅ Monorepo + Docker infrastructure
- ✅ Prisma schema
- ✅ API Gateway skeleton
- ✅ Worker Engine skeleton
- ✅ Engine Core (basic graph builder + node types)
- 🚧 Web Dashboard (Next.js + React Flow editor - in progress)
- 📋 Mobile App (Expo - planned)

## Common Pitfalls

### Prisma Client Generation
After modifying `packages/db/prisma/schema.prisma`, always run:
```bash
pnpm db:generate
```
The Prisma Client is generated to `packages/db/src/generated/` (not `node_modules/.prisma/client`)

### TypeScript Module Resolution
- All packages use `"type": "module"` in package.json
- Import files with `.js` extension in TS files (ESM requirement)
- Example: `import { foo } from './utils.js'` (not `.ts`)

### Turborepo Cache
If builds are stale or failing mysteriously:
```bash
turbo run clean
pnpm clean
pnpm install
pnpm build
```

### Docker Networking
Services in docker-compose use bridge network `nexus-network`:
- From host → use `localhost:5432` (PostgreSQL), `localhost:6379` (Redis)
- From containers → use `postgres:5432`, `redis:6379`

### Redis Authentication
Redis in docker-compose requires password:
```bash
REDIS_PASSWORD=nexus_redis_password_change_in_production
```
Set in `.env` for all apps connecting to Redis.

## Security Defaults
Default passwords in `docker-compose.yml` and `docker/env.example` are **DEVELOPMENT ONLY**:
- PostgreSQL: `nexus_dev_password_change_in_production`
- Redis: `nexus_redis_password_change_in_production`
- JWT Secret: `change_this_to_a_secure_random_string_in_production`

Before deploying to production, change all secrets via environment variables.

## Useful File Paths
- Prisma schema: `packages/db/prisma/schema.prisma`
- API routes: `apps/api-gateway/src/routes/`
- Node definitions: `packages/engine-core/src/nodes/`
- Workflow types: `packages/shared-types/src/types/workflow.ts`
- Graph builder: `packages/engine-core/src/compiler/graph-builder.ts`
- Docker setup: `docker-compose.yml`, `docker/env.example`
- Test script: `scripts/test-backend.sh`
