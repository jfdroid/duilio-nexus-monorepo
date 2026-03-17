# Data model

Nexus Automate uses a single **PostgreSQL** database managed with **Prisma**. Summary of the main entities.

## Entities

### User

- **Table:** `users`
- **Fields:** `id` (UUID), `email` (unique), `password` (bcrypt hash), `name`, `createdAt`, `updatedAt`.
- **Relations:** one user has many `Workflow`.

### Workflow

- **Table:** `workflows`
- **Main fields:**
  - `id`, `userId`, `name`, `description`, `isActive`
  - `nodesJson`, `edgesJson` — editor data (React Flow)
  - `graphConfig` — serialized LangGraph for execution
  - `triggerType`: `'manual' | 'webhook' | 'schedule' | 'event'`
  - `webhookPath` — unique path for webhook trigger (e.g. `/webhooks/abc123`)
  - `scheduleCron` — cron expression for scheduling
  - `createdAt`, `updatedAt`, `lastRunAt`, `runCount`
- **Relations:** belongs to one `User`; has many `Execution`.

### Execution

- **Table:** `executions`
- **Main fields:**
  - `id`, `workflowId`
  - `status`: `'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'WAITING_APPROVAL' | 'CANCELLED'`
  - `inputData`, `outputData`, `currentState` (JSON)
  - `logs` (array of log entries), `errorMessage`, `errorStack`
  - `startedAt`, `finishedAt`, `durationMs`
  - `checkpointId` — LangGraph checkpoint (if used)
  - `approvalNodeId`, `approvalRequestedAt`, `approvalResponse` — human-in-the-loop
- **Relations:** belongs to one `Workflow`.

### SystemConfig (optional)

- **Table:** `system_config`
- **Fields:** `id`, `key` (unique), `value` (JSON), `updatedAt`.
- Purpose: global system configuration.

## Main indexes

- `users`: `email`
- `workflows`: `userId`, `isActive`, `webhookPath`
- `executions`: `workflowId`, `status`, `startedAt`, `checkpointId`

## Migrations

- Generate Prisma client: `pnpm db:generate`
- Run migrations: `pnpm db:migrate`
- Prisma Studio: `pnpm db:studio`

Full schema is in `packages/db/prisma/schema.prisma`.
