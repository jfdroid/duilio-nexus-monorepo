# Contributing

Thank you for considering contributing to Nexus Automate. Below are the recommended practices for local setup, testing, and submitting changes.

## Local setup

1. Follow [Installation](../getting-started/installation.md): clone, `pnpm install`, Docker (PostgreSQL, Redis, optional Ollama), `.env`, `pnpm db:generate`, `pnpm db:migrate`.
2. Start the services in separate terminals (or `pnpm dev`):
   - API Gateway: `pnpm --filter @nexus/api-gateway dev`
   - Worker Engine: `pnpm --filter @nexus/worker-engine dev`
   - Web Dashboard: `pnpm --filter @nexus/web-dashboard dev`
3. Confirm tests pass: `pnpm test:backend` (with API running) or `pnpm test:backend:auto`.

## Code standards

- **TypeScript** in all packages and apps; avoid `any` when possible.
- **Formatting:** Prettier (config at root). Run `pnpm format` before committing.
- **Lint:** `pnpm lint` at root; fix errors before opening a PR.
- **Types:** `pnpm type-check` at root.
- **Commits:** clear messages; prefer small, atomic commits.

## Tests

- **Backend:** `pnpm test:backend` (API must be running) or `pnpm test:backend:auto`. Scripts live in `scripts/` (e.g. `test-backend.js`, `test-with-server.js`).
- **Packages:** `pnpm test` (Turbo runs tests in all workspaces). Unit tests use Vitest (e.g. `packages/engine-core`).
- **Frontend:** manual testing via the dashboard; add automated tests as needed.

## Repository structure

- **apps/** — applications (api-gateway, worker-engine, web-dashboard, admin-dashboard).
- **packages/** — shared code (db, engine-core, shared-types, ui).
- **docs/** — documentation (getting-started, architecture, guides, api, development).
- **scripts/** — utilities and integration tests.

## Submitting changes

1. Create a branch from `main` (or `develop`, per project convention): `git checkout -b feature/my-feature`.
2. Make your changes, then format and run lint/type-check/tests.
3. Commit and push; open a **Pull Request** with a clear description of what was done and why.
4. Address review feedback if requested.

## Reporting bugs and suggesting improvements

- Use the repository **Issues**.
- Include steps to reproduce (for bugs), environment (OS, Node, pnpm), and log snippets when relevant.

## Documentation

- When adding features, update the documentation in `docs/` when appropriate (new nodes, endpoints, env flags).
- The documentation index is at [docs/README.md](../README.md).

Thank you for contributing.
