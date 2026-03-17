# How Nexus Automate works (simple version)

This page explains the project in very simple terms — like for a young reader.

---

## What is it?

**Nexus Automate** is like a **drawing board for robots**. You draw a path (a “workflow”) with boxes and arrows. When you say “go”, the system follows that path and does each step: send an email, call a website, ask a robot brain (AI), or wait for a person to say “yes” or “no”.

Everything runs **on your own computer** (or server). No need to send your data to someone else’s cloud.

---

## The main pieces (like in a board game)

1. **Web Dashboard** (the “drawing board”)  
   - You open it in the browser (e.g. http://localhost:3001).  
   - You create workflows: add boxes (nodes), connect them with arrows, and save.  
   - You can click “Run” to start a workflow and see the result.

2. **API Gateway** (the “post office”)  
   - It’s a program that runs in the background (port 3000).  
   - The browser talks only to it. It checks who you are (login), saves your workflows and runs, and passes “run this workflow” to the next piece.

3. **Worker** (the “runner”)  
   - Another program that runs in the background.  
   - It receives “run this workflow” from the API, does the real work (send email, call AI, etc.), and writes the result back.

4. **Database (PostgreSQL)**  
   - Like a big filing cabinet. It stores users, workflows, and the history of runs.

5. **Redis**  
   - Like a quick notepad. The API writes “please run workflow X” there, and the Worker reads from it. That way the API doesn’t have to wait for the work to finish.

6. **Ollama** (optional)  
   - A local “robot brain” (AI). If your workflow has an “LLM” step, the Worker talks to Ollama on your machine so the AI runs at home, not in the cloud.

---

## How to run it (step by step)

1. **Install what you need**  
   - Node.js (version 20 or higher), pnpm, Docker and Docker Compose, and Git.  
   - (A grown-up can install these from the [Installation](installation.md) guide.)

2. **Get the project**  
   ```bash
   git clone https://github.com/jfdroid/duilio-nexus-monorepo.git
   cd duilio-nexus-monorepo
   ```

3. **Install dependencies**  
   ```bash
   pnpm install
   ```

4. **Start the “filing cabinet” and “notepad”** (PostgreSQL and Redis) with Docker:  
   ```bash
   docker-compose up -d
   ```

5. **Configure environment**  
   - Copy `docker/env.example` to `.env` at the project root and leave as is for a first try (or change passwords later).

6. **Prepare the database**  
   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

7. **Start all three programs** (API, Worker, Web Dashboard) in one go:  
   ```bash
   pnpm dev
   ```

8. **Open the app**  
   - In the browser, go to: **http://localhost:3001**  
   - Register a user, log in, create a workflow (e.g. Start → HTTP → save), then click Run and see the result.

---

## In one sentence

You draw a workflow on the web page; the API and Worker run it step by step using the database and Redis, and you see the result in the same page — all on your own machine.

For more detail, see [Installation](installation.md) and [First workflow](first-workflow.md).
