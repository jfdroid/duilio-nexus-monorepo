# 01 — System overview & Docker

**Topics:** Docker, containers, system architecture, ports.

---

## Key concepts

- **Docker Compose** runs PostgreSQL, Redis, and (optionally) Ollama as separate containers.
- **Node.js apps** (API Gateway, Worker, Web Dashboard) run on the host (or in other containers); they connect to these services by port.
- Each service has a **fixed port** so you can reason about "who talks to whom."

---

## Containers and ports

![Containers and ports](./images/01-01-containers-ports.jpg)

- **API Gateway (3000):** REST API; writes to PostgreSQL and enqueues jobs in Redis.
- **Worker:** Connects to Redis (BullMQ) and PostgreSQL; optionally calls Ollama (HTTP) for LLM nodes.
- **Web / Admin dashboards:** Browser apps; they only talk to the API.

---

## High-level architecture (simplified)

![High-level architecture](./images/01-02-architecture.jpg)

---

## Docker Compose services (conceptual)

![Docker Compose services](./images/01-03-docker-compose.jpg)

**In the repo:** `docker-compose.yml` defines these services; `.env` (from `docker/env.example`) sets passwords and URLs. The apps use `localhost` and these ports to connect.

---

## Port summary (cheat sheet)

| Port | Service | Used by |
|------|---------|---------|
| 3000 | API Gateway | Browser, webhooks, Worker (HTTP only for health if needed) |
| 3001 | Web Dashboard | User |
| 3002 | Admin Dashboard | Admin user |
| 5432 | PostgreSQL | API Gateway, Worker |
| 6379 | Redis | API Gateway (BullMQ Queue), Worker (BullMQ Worker) |
| 11434 | Ollama | Worker (LLM node HTTP calls) |

---

[← Back to diagrams index](./README.md)
