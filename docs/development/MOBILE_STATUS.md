# Mobile app (Expo) — status

## What the docs say

The documentation mentions:

- **Expo** and **Tamagui** for a future mobile app.
- Use cases: **approvals** (human-in-the-loop) and **monitoring** (e.g. see executions and approve/reject from the phone).

## Current implementation status

| Item | Status |
|------|--------|
| **App folder** | `apps/mobile-app/` exists but is **empty** (no source files). |
| **Expo / Tamagui** | Not started; planned only. |
| **Approvals** | Today you use the **Web Dashboard** (browser): list pending approvals and approve/reject via the API (`/api/approvals/*`). A mobile app would call the same API. |
| **Monitoring** | Same: today the web app shows executions and logs; a future mobile app would reuse the same API to show runs and approve steps. |

So: **mobile is planned, not implemented.** The API already supports approvals and executions; a future Expo app would be a second front-end (with Tamagui) talking to the same API. No backend changes are required for that.

## If you want to start the mobile app

1. Initialize an Expo app under `apps/mobile-app/` (e.g. `npx create-expo-app`).
2. Use Tamagui (or another UI lib) for the interface.
3. Call the same endpoints as the web app: auth (`/api/auth/*`), workflows, executions, and **approvals** (`GET /api/approvals/pending`, `POST /api/approvals/:executionId`).
4. Point the app at your API (e.g. `http://YOUR_PC_IP:3000` when testing on a device).

The [API reference](../api/reference.md) and [Contributing](contributing.md) docs apply the same way for a future mobile client.
