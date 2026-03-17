# First workflow

Step-by-step tutorial to create, save, and run your first workflow in Nexus Automate.

## Prerequisites

- [Installation](./installation.md) completed: Docker, database, API Gateway, Worker, and Web Dashboard running.
- Access to the Web Dashboard at http://localhost:3001.

---

## 1. Open the dashboard

1. Open http://localhost:3001.
2. **Log in** or **register** (any email/password; the system registers new users automatically).

---

## 2. Create a new workflow

1. Click **"Create Workflow"** (or equivalent in the menu).
2. You will be taken to the **visual editor** (React Flow):
   - Center: canvas where nodes are placed.
   - Side panel: list of available nodes (Start, HTTP, LLM, Condition, etc.).

---

## 3. Add nodes

1. **Start** — Drag the **Start** node onto the canvas (it may already exist as the entry point).
2. **Second node** — e.g. **Set Variable** or **HTTP**:
   - Drag it from the panel onto the canvas.
   - Connect the **Start** output to the new node’s input (drag from the output handle to the input handle).

Minimal example: **Start** → **Set Variable** (set a variable) → end.

---

## 4. Configure nodes

- Click a node to open the **configuration panel** on the side.
- Fill in required fields (e.g. for Set Variable: variable name and value).
- Save changes in the panel if there is a save button.

---

## 5. Save the workflow

1. Use the **Save** button at the top of the editor.
2. Enter a **name** (and optionally a description) for the workflow.
3. After saving, the workflow appears under “Workflows” and can be edited again.

---

## 6. Execute

1. On the workflow page, click **"Execute Workflow"**.
2. If prompted, enter **input data** (JSON) or leave it empty `{}`.
3. The execution is enqueued (BullMQ) and processed by the Worker.
4. You are redirected to the **execution** page, where you can see:
   - Status (PENDING → RUNNING → COMPLETED or FAILED).
   - Real-time logs (if WebSocket is active).
   - Final result in **output data**.

---

## 7. Next steps

- Add more nodes: [Nodes reference](../guides/nodes-reference.md).
- Trigger by URL: [Webhooks](../guides/webhooks.md).
- Understand the architecture: [Overview](../architecture/overview.md).

If something fails, check [Troubleshooting](../troubleshooting.md) and the Worker and API logs.
