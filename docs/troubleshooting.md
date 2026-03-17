# Troubleshooting — Nexus Automate

## Common issues and solutions

### ❌ "pnpm test:backend doesn’t work"

**Symptom:** Error "Cannot connect to http://localhost:3000"

**Cause:** The API Gateway is not running.

**Solution:**
1. Start the API Gateway first:
   ```bash
   cd apps/api-gateway
   pnpm dev
   ```
2. Wait for: `🚀 API Gateway running on http://localhost:3000`
3. In another terminal, run: `pnpm test:backend`

**Alternative:** Use the automatic test that starts the server:
```bash
pnpm test:backend:auto
```

---

### ❌ "http://localhost:3001 doesn’t work"

**Symptom:** Page doesn’t load in the browser

**Cause:** The Web Dashboard is not running or is on the wrong port.

**Solution:**
1. Check if it’s running:
   ```bash
   lsof -i :3001
   ```
2. If not, start it:
   ```bash
   cd apps/web-dashboard
   pnpm dev
   ```
3. Wait for: `ready - started server on 0.0.0.0:3001`
4. Open: `http://localhost:3001`

**Note:** Next.js may show `localhost:3000` in the console; use `localhost:3001` if that’s what you configured.

---

### ❌ "Database connection failed"

**Symptom:** Error connecting to PostgreSQL

**Cause:** PostgreSQL is not running or configuration is wrong.

**Solution:**
1. Check Docker:
   ```bash
   docker-compose ps
   ```
2. If not running:
   ```bash
   docker-compose up -d postgres
   ```
3. Check `apps/api-gateway/.env`:
   ```bash
   cat apps/api-gateway/.env | grep DATABASE_URL
   ```
4. It should be: `postgresql://nexus:nexus_dev_password_change_in_production@localhost:5432/nexus_db?schema=public`

---

### ❌ "Redis connection failed"

**Symptom:** Worker doesn’t process jobs

**Cause:** Redis is not running or password is wrong.

**Solution:**
1. Check Docker:
   ```bash
   docker-compose ps redis
   ```
2. Test connection:
   ```bash
   docker-compose exec redis redis-cli -a nexus_redis_password_change_in_production ping
   ```
3. Should return: `PONG`

---

### ❌ "Worker doesn’t process workflows"

**Symptom:** Executions stay PENDING

**Cause:** Worker Engine is not running or can’t connect to Redis.

**Solution:**
1. Check if the worker is running:
   ```bash
   ps aux | grep worker-engine
   ```
2. Check worker logs
3. Check Redis connection (see above)
4. Check `apps/worker-engine/.env`

---

### ❌ "TypeScript errors when building"

**Symptom:** Type errors when building

**Solution:**
1. Build packages first:
   ```bash
   pnpm --filter @nexus/shared-types build
   pnpm --filter @nexus/db build
   pnpm --filter @nexus/ui build
   pnpm --filter @nexus/engine-core build
   ```
2. Try again

---

### ❌ "Module not found" or "Cannot find module"

**Symptom:** Error importing workspace packages

**Solution:**
1. Reinstall dependencies:
   ```bash
   pnpm install
   ```
2. Check packages are in `pnpm-workspace.yaml`
3. Check package names (should start with `@nexus/`)

---

### ❌ "Port already in use"

**Symptom:** Error starting server (port in use)

**Solution:**
1. Find the process using the port:
   ```bash
   lsof -i :3000  # API Gateway
   lsof -i :3001  # Web Dashboard
   ```
2. Kill the process:
   ```bash
   kill -9 <PID>
   ```
3. Or change the port in `.env`

---

### ❌ "Ollama unhealthy" in Docker

**Symptom:** `nexus-ollama` shows status `unhealthy`

**Cause:** Ollama may be slow to start or has no models.

**Solution:**
1. Check logs:
   ```bash
   docker-compose logs ollama
   ```
2. Wait a few minutes (first startup is slow)
3. Test manually:
   ```bash
   curl http://localhost:11434/api/tags
   ```
4. If needed, pull a model:
   ```bash
   docker-compose exec ollama ollama pull llama2
   ```

---

## Useful diagnostic commands

```bash
# Check ports in use
lsof -i :3000
lsof -i :3001
lsof -i :5432
lsof -i :6379

# Check Docker
docker-compose ps
docker-compose logs postgres
docker-compose logs redis
docker-compose logs ollama

# Check Node processes
ps aux | grep node

# Test connections
curl http://localhost:3000/health
curl http://localhost:11434/api/tags
docker-compose exec redis redis-cli -a nexus_redis_password_change_in_production ping
docker-compose exec postgres pg_isready -U nexus

# Check environment variables
cat apps/api-gateway/.env
cat apps/worker-engine/.env
cat apps/web-dashboard/.env.local
```

---

## Still having issues?

1. Check each service’s logs
2. Ensure dependencies are installed: `pnpm install`
3. Ensure database is migrated: `pnpm db:migrate`
4. Ensure Prisma client is generated: `pnpm db:generate`
