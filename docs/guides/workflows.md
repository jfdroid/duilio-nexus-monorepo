# Workflows

How to create, edit, save, and trigger workflows in Nexus Automate.

## What is a workflow

A workflow is a directed graph of **nodes** and **edges**. Each node is a step (HTTP, LLM, condition, etc.); edges define the flow. The visual editor (React Flow) produces JSON (`nodesJson`, `edgesJson`) that **engine-core** compiles to LangGraph and the **Worker** executes.

## Create and edit

1. In the **Web Dashboard** (http://localhost:3001), use **Create Workflow**.
2. In the editor:
   - **Add nodes:** drag from the side panel onto the canvas.
   - **Connect:** drag from one node’s output handle to another’s input handle.
   - **Configure:** click a node and fill the side panel (fields, credentials, etc.).
3. **Save:** use the Save button at the top; enter a name (and optionally a description). The workflow is persisted via the API.

## Trigger types

Configurable on the workflow (`triggerType` and related fields):

| Type | Use |
|------|-----|
| **manual** | Trigger from the dashboard or API `POST /api/workflows/:id/execute`. |
| **webhook** | Trigger via HTTP `POST /webhooks/:webhookPath`; body is passed as `inputData`. |
| **schedule** | Scheduled by cron (`scheduleCron`); requires a scheduler (e.g. cron job or service) that calls the API. |
| **event** | Triggered by internal events (project-specific implementation). |

## Execution

- **Manual (dashboard):** on the workflow page, click “Execute Workflow”; optionally provide JSON input data.
- **API:** `POST /api/workflows/:id/execute` with header `Authorization: Bearer <token>` and body `{ "inputData": { ... } }`.
- **Webhook:** `POST /webhooks/:path` (no auth); path is the workflow’s `webhookPath`.

Each execution creates a record under **Executions** (status PENDING → RUNNING → COMPLETED/FAILED/WAITING_APPROVAL). The Worker processes jobs from the BullMQ queue and updates status and logs.

## Viewing executions

- List: **Executions** in the dashboard menu.
- Detail: click an execution to see status, logs (real time if WebSocket is active), and `outputData`.

## Best practices

- Use **clear names** for workflows and nodes.
- Use **Set Variable** and **Condition** for reusable conditional flows.
- For external integrations (Telegram, Google Sheets, etc.), configure credentials on the nodes as described in the [nodes reference](./nodes-reference.md) and each integration’s docs.

More on available nodes: [Nodes reference](./nodes-reference.md). Webhooks: [Webhooks](./webhooks.md).
