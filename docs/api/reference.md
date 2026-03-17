# API reference

Summary of HTTP endpoints for the **API Gateway** (port 3000). Authentication is via JWT except where noted as public.

**Base URL (local):** `http://localhost:3000`

---

## Public (no authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Service health check. |
| POST | `/api/auth/register` | Register: body `{ email, password, name? }`. Returns `{ user, token }`. |
| POST | `/api/auth/login` | Login: body `{ email, password }`. Returns `{ user, token }`. |
| POST | `/webhooks/:path` | Trigger workflow by webhook; JSON body becomes `inputData`. |

---

## Authenticated (header: `Authorization: Bearer <token>`)

### Workflows

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workflows` | List the user’s workflows. |
| GET | `/api/workflows/:id` | Get a single workflow. |
| POST | `/api/workflows` | Create workflow: body with `name`, `nodesJson`, `edgesJson`, `triggerType`, etc. |
| PUT | `/api/workflows/:id` | Update workflow. |
| DELETE | `/api/workflows/:id` | Delete workflow. |
| POST | `/api/workflows/:id/execute` | Trigger execution: body `{ inputData? }`. Returns execution (status PENDING). |

### Executions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/executions` | List executions (query params to filter by workflow, status, etc.). |
| GET | `/api/executions/:id` | Get a single execution (status, logs, outputData). |

### Approvals (human-in-the-loop)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/approvals/pending` | List the user’s pending approvals. |
| GET | `/api/approvals/:executionId` | Get pending approval details for an execution. |
| POST | `/api/approvals/:executionId` | Respond to approval: body `{ approved: boolean }`. |

### Ollama (proxy/status)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ollama/health` | Ollama status. |
| GET | `/api/ollama/models` | List installed models. |
| GET | `/api/ollama/models/:modelName` | Get model info. |
| POST | `/api/ollama/models/:modelName/pull` | Pull a model. |
| DELETE | `/api/ollama/models/:modelName` | Remove a model. |
| POST | `/api/ollama/models/:modelName/test` | Test a model. |

---

## WebSocket

| Endpoint | Description |
|----------|-------------|
| GET | `/ws` | WebSocket connection for real-time execution logs (authentication per implementation). |

---

## Response and error format

- Success: JSON body (object or array); 2xx status.
- Validation error: 400 with body `{ error: string }` or schema details.
- Unauthorized: 401 (missing or invalid token).
- Forbidden: 403 (e.g. admin route for non-admin).
- Not found: 404.

For exact contracts (body and response schemas), see the code in `apps/api-gateway/src/routes/`.
