# Diagrams — Nexus Automate

Didactic diagrams for teaching and presentations. Each page embeds **JPG images** generated from Mermaid source (in `source/*.mmd`). To regenerate images after editing `.mmd` files, run:

```bash
pnpm docs:diagrams
```

---

## Index by topic

| Topic | Diagram | Use in presentations |
|-------|---------|------------------------|
| **Docker & system overview** | [01 - Overview & Docker](./01-overview-docker.md) | Intro to the stack, containers, ports |
| **Redis & BullMQ** | [02 - Redis & BullMQ](./02-redis-bullmq.md) | Job queues, async processing, Redis as queue backend |
| **REST API** | [03 - API Gateway](./03-api-gateway.md) | Fastify, routes, JWT, HTTP flow |
| **Workflow execution** | [04 - Workflow execution](./04-workflow-execution.md) | From UI to LangGraph: editor → queue → worker → nodes |
| **AI & LLMs** | [05 - AI & Ollama](./05-ai-ollama.md) | Local LLMs, Ollama, LLM node in workflows |
| **n8n comparison** | [06 - Nexus vs n8n](./06-n8n-comparison.md) | Workflow automation, self-hosted vs cloud |
| **Agents & human-in-the-loop** | [07 - Agents & approval](./07-agents-approval.md) | Approval node, resume jobs, agent-like flows |

---

## How to use

- **Slides:** Copy the Mermaid code into [Mermaid Live](https://mermaid.live/) or use a Mermaid-capable slide tool (Marp, reveal.js, etc.).
- **Docs:** Links above open the full diagram + explanation in each file.
- **Teaching:** Each file has a short “Key concepts” section and step-by-step flow.

All paths and component names match the actual codebase (`apps/`, `packages/`, queue name `workflow-execution`, etc.).
