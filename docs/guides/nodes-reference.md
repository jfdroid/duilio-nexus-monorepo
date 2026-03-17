# Nodes reference

List of nodes available in the workflow editor and engine. Each node is implemented in `packages/engine-core/src/nodes/`.

## Flow and control

| Node | Description |
|------|-------------|
| **Start** | Entry point of the workflow; forwards execution `inputData`. |
| **Condition** | Branch by condition (e.g. comparisons, field presence). Configure rules in the editor. |
| **Loop** | Iterates over an array in state and runs a subflow for each item. |
| **Delay** | Waits a set time before continuing (useful for rate limiting or retries). |

## Integrations and communication

| Node | Description |
|------|-------------|
| **HTTP** | HTTP request (GET, POST, etc.) to external URLs. |
| **Email** | Send email (SMTP); configure server and credentials on the node. |
| **Telegram** | Send messages (and optionally receive) via Telegram Bot API. |
| **Slack** | Send messages to Slack channels/users. |
| **Discord** | Send messages to Discord channels (webhook or bot). |
| **WhatsApp** | WhatsApp integration (provider-dependent setup). |

## AI and data

| Node | Description |
|------|-------------|
| **LLM** | Call a model via Ollama (prompt, model, temperature). Requires Ollama running and model pulled. |
| **Set Variable** | Set or update variables in workflow state for use in later nodes. |
| **JSON Transform** | Transform JSON (field mapping, jq-like or expressions). |
| **Database** | Run SQL (SELECT/INSERT/UPDATE) against PostgreSQL. |
| **File** | Read/write files on the Worker’s filesystem. |
| **Google Sheets** | Read and write Google Sheets (OAuth or service account). See [Google Sheets](../GOOGLE_SHEETS.md). |

## Human-in-the-loop

| Node | Description |
|------|-------------|
| **Approval** | Pauses execution until a human approves or rejects (via dashboard or API `/api/approvals`). Execution status: `WAITING_APPROVAL`. |

---

## Using the editor

- **Add:** drag a node from the panel onto the canvas.
- **Connect:** link one node’s output to the next node’s input; flow follows the edges.
- **Configure:** click the node and fill the panel (URLs, API keys, prompts, etc.).

Sensitive credentials (tokens, passwords) should be set per node or via environment variables, never committed to the repository.

## Specific documentation

- **Google Sheets:** [GOOGLE_SHEETS.md](../GOOGLE_SHEETS.md) and [GOOGLE_SHEETS_MONITORING.md](../GOOGLE_SHEETS_MONITORING.md).

For detailed parameters of each node, see the code in `packages/engine-core/src/nodes/` and the node panel UI in the Web Dashboard.
