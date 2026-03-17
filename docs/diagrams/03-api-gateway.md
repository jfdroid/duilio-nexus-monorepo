# 03 — API Gateway

**Topics:** REST API, Fastify, routes, JWT, HTTP flow.

---

## Key concepts

- The **API Gateway** is a single Fastify server that handles auth, workflows, executions, webhooks, and approvals.
- **Public routes** (no JWT): `/health`, `/api/auth/register`, `/api/auth/login`, `/webhooks/:path`.
- **Protected routes** require header: `Authorization: Bearer <token>`.
- **Webhooks** are public by design so external systems can trigger workflows without auth.

---

## Request flow (simplified)

![Request flow](./images/03-01-request-flow.jpg)

---

## Route map (by prefix)

![Route map](./images/03-02-route-map.jpg)

| Prefix | Purpose |
|--------|---------|
| `/health` | Liveness check |
| `/api/auth/*` | Register, login (returns JWT) |
| `/api/workflows` | CRUD + `POST :id/execute` |
| `/api/executions` | List, get by id |
| `/api/approvals` | Pending, respond (approve/reject) |
| `/api/ollama` | Proxy to Ollama (models, health) |
| `/webhooks/:path` | Trigger workflow by path (no auth) |
| `/ws` | Real-time execution logs |

---

## Auth flow (JWT)

![Auth flow](./images/03-03-auth-flow.jpg)

- Token is created at login/register and should be sent in every protected request.
- No refresh token in this design; expiry is configured in `@fastify/jwt`.

---

## Execute workflow (API side)

![Execute workflow](./images/03-04-execute-workflow.jpg)

The actual run happens in the Worker; the API only enqueues the job and returns the execution id.

---

## Where it is in the code

| What | File |
|------|------|
| Server setup, plugins | `apps/api-gateway/src/index.ts` |
| Auth (register, login, JWT) | `apps/api-gateway/src/routes/auth.ts` |
| Workflows (CRUD, execute) | `apps/api-gateway/src/routes/workflows.ts` |
| Executions | `apps/api-gateway/src/routes/executions.ts` |
| Webhooks | `apps/api-gateway/src/routes/webhooks.ts` |
| Approvals | `apps/api-gateway/src/routes/approvals.ts` |
| Ollama proxy | `apps/api-gateway/src/routes/ollama.ts` |

---

[← Back to diagrams index](./README.md)
