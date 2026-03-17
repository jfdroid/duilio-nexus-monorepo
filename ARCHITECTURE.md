# 🏗️ Nexus Automate Architecture

## 📊 Overview

Nexus Automate is a monorepo with **clear separation of responsibilities**:

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                        │
├──────────────────────────┬──────────────────────────────────┤
│  Web Dashboard (3001)    │  Admin Dashboard (3002)           │
│  - Workflows             │  - Manage users                   │
│  - Executions            │  - Manage credits                │
│  - Visual editor         │  - Transactions                   │
│  - For USERS             │  - For ADMINISTRATORS             │
└───────────┬──────────────┴──────────────┬───────────────────┘
            │                             │
            └─────────────┬───────────────┘
                          │
            ┌─────────────▼───────────────┐
            │   API Gateway (3000)        │
            │   - Authentication (JWT)   │
            │   - CRUD Workflows          │
            │   - CRUD Executions         │
            │   - Admin routes           │
            │   - Webhooks               │
            └─────────────┬───────────────┘
                          │
        ┌─────────────────┴─────────────────┐
        │                                     │
┌───────▼────────┐                  ┌────────▼────────┐
│  PostgreSQL    │                  │     Redis       │
│  (Single DB)   │                  │  (BullMQ queue) │
│                │                  │                 │
│  - Users       │                  │  - Job queue    │
│  - Workflows   │                  │  - Cache        │
│  - Executions  │                  │                 │
│  - Transactions│                  │                 │
└────────────────┘                  └─────────────────┘
        │
        │
┌───────▼────────┐
│ Worker Engine  │
│ (BullMQ Worker)│
│                │
│ - Processes    │
│   workflows   │
│ - Runs nodes  │
│ - Debits      │
│   credits     │
└────────────────┘
```

## 🔗 Component relationships

### **Database: SHARED**

✅ **Yes, the databases are related.** Both dashboards (web and admin) share:

- **Same PostgreSQL** (port 5432)
- **Same API Gateway** (port 3000)
- **Same Worker Engine**
- **Same Redis** (port 6379)

**Why?**
- It’s a **monorepo** — shared code but **separate apps**
- Both use the **same data** (users, workflows, executions)
- The difference is only in **UI** and **permissions**

### **Frontend: SEPARATE**

❌ **They do not share frontend code:**

- **Web Dashboard** (`apps/web-dashboard/`)
  - Port: **3001**
  - Focus: Create and run workflows
  - Users: **All users**
  - Auth: Standard JWT

- **Admin Dashboard** (`apps/admin-dashboard/`)
  - Port: **3002**
  - Focus: System management
  - Users: **Administrators only**
  - Auth: JWT + admin check

### **Backend: SHARED**

✅ **Single API Gateway** (`apps/api-gateway/`)

- Port: **3000**
- Public routes:
  - `/api/auth/*` — Login / Register
  - `/health` — Health check
- Authenticated routes:
  - `/api/workflows/*` — Workflow CRUD
  - `/api/executions/*` — Executions
  - `/api/admin/*` — **Admins only** (email check)
- Public (webhooks):
  - `/webhooks/*` — Webhooks

## 🔐 Authentication flow

### Web Dashboard (users)
```
1. User logs in → API Gateway (/api/auth/login)
2. Receives JWT token
3. Token stored in localStorage
4. All requests include: Authorization: Bearer <token>
5. API Gateway validates token and returns user data
```

### Admin Dashboard (administrators)
```
1. Admin logs in → API Gateway (/api/auth/login)
2. Receives JWT token
3. Token stored in localStorage
4. useAuth() checks if email ends with @admin
5. If not admin → redirect to login
6. All requests to /api/admin/* are checked for admin on the backend
```

## 💾 Database structure

**Single PostgreSQL** with these tables:

- `users` — All users (with `credits` field)
- `workflows` — Workflows created by users
- `executions` — Workflow executions
- `credit_transactions` — Credit history

**Both dashboards read/write the same tables**, but:
- **Web Dashboard:** Only the current user’s data
- **Admin Dashboard:** All data (with permissions)

## 🚀 How to start

### Option 1: Manual (4 terminals)

```bash
# Terminal 1 — API Gateway
cd apps/api-gateway && pnpm dev

# Terminal 2 — Worker Engine
cd apps/worker-engine && pnpm dev

# Terminal 3 — Web Dashboard
cd apps/web-dashboard && pnpm dev

# Terminal 4 — Admin Dashboard
cd apps/admin-dashboard && pnpm dev
```

### Option 2: Script

```bash
# Start infrastructure (Docker)
./scripts/start-all.sh

# Then start the 4 services manually
```

## 📍 URLs

- **Web Dashboard:** http://localhost:3001
- **Admin Dashboard:** http://localhost:3002
- **API Gateway:** http://localhost:3000
- **API Health:** http://localhost:3000/health

## 🔍 Check what’s running

```bash
# Next.js processes
ps aux | grep "next dev"

# Ports in use
lsof -i :3001  # Web Dashboard
lsof -i :3002  # Admin Dashboard
lsof -i :3000  # API Gateway
```

## ⚠️ Common issues

### "ERR_CONNECTION_REFUSED" on admin-dashboard
- **Cause:** Admin Dashboard is not running
- **Fix:** Run `cd apps/admin-dashboard && pnpm dev`

### "403 Forbidden" when accessing /api/admin/*
- **Cause:** User is not an admin
- **Fix:** Use an email ending in `@admin` or set `ADMIN_EMAIL`

### "Cannot find module @nexus/ui"
- **Cause:** Dependencies not installed
- **Fix:** Run `pnpm install` at the monorepo root
