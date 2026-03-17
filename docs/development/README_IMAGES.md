# Suggested images for the GitHub README

Use these ideas to create or capture images that make the project page clear and attractive.

---

## 1. Hero / overview

- **Architecture diagram**  
  One simple diagram showing: Browser (Web Dashboard) → API → PostgreSQL + Redis; Worker reading from Redis and writing to DB.  
  You can reuse or adapt: `docs/diagrams/images/01-02-architecture.jpg` (or export from `docs/diagrams/source/01-02-architecture.mmd`).

- **System + Docker**  
  Diagram with containers (PostgreSQL, Redis, Ollama) and the three apps (API, Worker, Web).  
  Source: `docs/diagrams/source/01-01-containers-ports.mmd` → already has JPG at `docs/diagrams/images/01-01-containers-ports.jpg`.

---

## 2. Product screenshots (most impactful)

- **Workflow editor**  
  Screenshot of the Web Dashboard with a workflow open: canvas with several nodes (e.g. Start, HTTP, LLM, Condition) and connections.  
  Captures: “You build flows visually.”

- **Execution result / log**  
  Screenshot of an execution detail page: status, logs, input/output.  
  Captures: “You see what happened when the workflow ran.”

- **Approvals (optional)**  
  Screenshot of the approvals list or the “approve / reject” screen.  
  Captures: “You can approve steps from the browser.”

---

## 3. Flow and behavior

- **From editor to result**  
  Simple flow: “Editor → Save → Run → Worker runs steps → Result in UI.”  
  You can use: `docs/diagrams/images/04-01-editor-to-result.jpg`.

- **Approval flow**  
  Diagram: workflow pauses at Approval node → user approves in dashboard/API → workflow resumes.  
  You can use: `docs/diagrams/images/07-01-approval-flow.jpg`.

---

## 4. Tech / “how it runs”

- **Request path**  
  “Browser → API → DB/Redis; Worker → Redis → DB.”  
  Option: `docs/diagrams/images/03-01-request-flow.jpg`.

- **Ollama / local AI (if you highlight it)**  
  Diagram showing Worker calling Ollama for LLM steps.  
  Option: `docs/diagrams/images/05-01-ollama-position.jpg` or `05-02-llm-sequence.jpg`.

---

## Recommended order in the README

1. **At the top:** Logo/badge (you already have a badge) + one **architecture or system diagram** (e.g. 01-02 or 01-01).
2. **After “What is” / “Features”:** One or two **screenshots** (editor + execution result).
3. **Optional:** One short “flow” image (editor → result or approval) and, if you want to stress local AI, one Ollama diagram.

Suggested filenames if you generate new assets:

- `docs/assets/readme-architecture.png` — high-level architecture.
- `docs/assets/readme-editor.png` — workflow editor screenshot.
- `docs/assets/readme-execution.png` — execution result screenshot.
- `docs/assets/readme-flow.png` — editor → run → result (or reuse 04-01).

You can then reference them in the README with relative paths, e.g. `docs/assets/readme-editor.png`, or copy the chosen images to the repo root and use `./readme-editor.png` in the README.
