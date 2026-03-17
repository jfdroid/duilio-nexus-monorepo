# 05 — AI & Ollama

**Topics:** Local LLMs, Ollama, LLM node in workflows.

---

## Key concepts

- **Ollama** runs LLMs locally (e.g. Llama, Mistral). It exposes an HTTP API on port 11434.
- The **LLM node** in a workflow sends a **prompt** (and optional system message) to Ollama and uses the model's text response in the next steps.
- The Worker calls Ollama; the API Gateway can **proxy** Ollama (e.g. `/api/ollama/models`) so the frontend can list/pull models without talking to 11434 directly.
- Running LLMs **locally** keeps data on your machine and avoids external API keys.

---

## Where Ollama sits

![Ollama position](./images/05-01-ollama-position.jpg)

- The **LLM node** is executed inside the Worker; it uses `OLLAMA_BASE_URL` (e.g. `http://localhost:11434`) to call Ollama.
- No API key is required for local Ollama.

---

## LLM node flow (simplified)

![LLM node flow](./images/05-02-llm-sequence.jpg)

- **Prompt** can include placeholders that the engine replaces from `context.state` (e.g. previous node output).
- **Model** must be pulled first (e.g. `ollama pull llama2`). The node fails clearly if the model is missing.

---

## Optional: API Gateway as Ollama proxy

![Ollama proxy](./images/05-03-ollama-proxy.jpg)

- Useful so the **browser** doesn't need to reach 11434 (CORS, different host). The dashboard can list models, pull, or run a test via the API.
- The **Worker** still talks to Ollama directly (same machine or over network via `OLLAMA_BASE_URL`).

---

## Why local AI?

![Why local AI](./images/05-04-why-local-ai.jpg)

- Good for **teaching** (no keys, no cost), **privacy**, and **offline** demos.
- **Trade-off:** need enough RAM/GPU for the model; Nexus doesn't mandate GPU (CPU is slower but works).

---

## Where it is in the code

| What | Where |
|------|--------|
| LLM node implementation | `packages/engine-core/src/nodes/llm.ts` |
| Ollama URL for Worker | `process.env.OLLAMA_BASE_URL` in workflow processor, passed to `GraphBuilder` |
| API proxy to Ollama | `apps/api-gateway/src/routes/ollama.ts` (health, models, pull, test) |
| Docker (optional Ollama) | `docker-compose.yml` service `ollama` |

---

[← Back to diagrams index](./README.md)
