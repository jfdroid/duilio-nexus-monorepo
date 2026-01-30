# 🔧 Troubleshooting - Nexus Automate

## Problemas Comuns e Soluções

### ❌ "pnpm test:backend não funciona"

**Sintoma:** Erro "Cannot connect to http://localhost:3000"

**Causa:** O API Gateway não está rodando.

**Solução:**
1. Inicie o API Gateway primeiro:
   ```bash
   cd apps/api-gateway
   pnpm dev
   ```
2. Aguarde a mensagem: `🚀 API Gateway running on http://localhost:3000`
3. Em outro terminal, rode: `pnpm test:backend`

**Alternativa:** Use o teste automático que inicia o servidor:
```bash
pnpm test:backend:auto
```

---

### ❌ "http://localhost:3001 não funciona"

**Sintoma:** Página não carrega no navegador

**Causa:** O Web Dashboard não está rodando ou está na porta errada.

**Solução:**
1. Verifique se está rodando:
   ```bash
   lsof -i :3001
   ```
2. Se não estiver, inicie:
   ```bash
   cd apps/web-dashboard
   pnpm dev
   ```
3. Aguarde: `ready - started server on 0.0.0.0:3001`
4. Acesse: `http://localhost:3001`

**Nota:** O Next.js pode mostrar `localhost:3000` no console, mas acesse `localhost:3001` se configurado.

---

### ❌ "Database connection failed"

**Sintoma:** Erro ao conectar ao PostgreSQL

**Causa:** PostgreSQL não está rodando ou configuração incorreta.

**Solução:**
1. Verifique Docker:
   ```bash
   docker-compose ps
   ```
2. Se não estiver rodando:
   ```bash
   docker-compose up -d postgres
   ```
3. Verifique o arquivo `.env` em `apps/api-gateway/.env`:
   ```bash
   cat apps/api-gateway/.env | grep DATABASE_URL
   ```
4. Deve ser: `postgresql://nexus:nexus_dev_password_change_in_production@localhost:5432/nexus_db?schema=public`

---

### ❌ "Redis connection failed"

**Sintoma:** Worker não processa jobs

**Causa:** Redis não está rodando ou senha incorreta.

**Solução:**
1. Verifique Docker:
   ```bash
   docker-compose ps redis
   ```
2. Teste conexão:
   ```bash
   docker-compose exec redis redis-cli -a nexus_redis_password_change_in_production ping
   ```
3. Deve retornar: `PONG`

---

### ❌ "Worker não processa workflows"

**Sintoma:** Execuções ficam em PENDING

**Causa:** Worker Engine não está rodando ou não consegue conectar ao Redis.

**Solução:**
1. Verifique se o worker está rodando:
   ```bash
   ps aux | grep worker-engine
   ```
2. Verifique logs do worker
3. Verifique conexão Redis (veja acima)
4. Verifique arquivo `.env` em `apps/worker-engine/.env`

---

### ❌ "TypeScript errors ao compilar"

**Sintoma:** Erros de tipo ao fazer build

**Solução:**
1. Build packages primeiro:
   ```bash
   pnpm --filter @nexus/shared-types build
   pnpm --filter @nexus/db build
   pnpm --filter @nexus/ui build
   pnpm --filter @nexus/engine-core build
   ```
2. Depois tente novamente

---

### ❌ "Module not found" ou "Cannot find module"

**Sintoma:** Erro ao importar packages do workspace

**Solução:**
1. Reinstale dependências:
   ```bash
   pnpm install
   ```
2. Verifique se os packages estão no `pnpm-workspace.yaml`
3. Verifique se os nomes dos packages estão corretos (começam com `@nexus/`)

---

### ❌ "Port already in use"

**Sintoma:** Erro ao iniciar servidor (porta já em uso)

**Solução:**
1. Encontre o processo usando a porta:
   ```bash
   lsof -i :3000  # Para API Gateway
   lsof -i :3001  # Para Web Dashboard
   ```
2. Mate o processo:
   ```bash
   kill -9 <PID>
   ```
3. Ou mude a porta no `.env`

---

### ❌ "Ollama unhealthy" no Docker

**Sintoma:** `nexus-ollama` mostra status `unhealthy`

**Causa:** Ollama pode estar demorando para iniciar ou não tem modelos.

**Solução:**
1. Verifique logs:
   ```bash
   docker-compose logs ollama
   ```
2. Aguarde alguns minutos (primeira inicialização é lenta)
3. Teste manualmente:
   ```bash
   curl http://localhost:11434/api/tags
   ```
4. Se necessário, baixe um modelo:
   ```bash
   docker-compose exec ollama ollama pull llama2
   ```

---

## 🔍 Comandos Úteis de Diagnóstico

```bash
# Verificar portas em uso
lsof -i :3000
lsof -i :3001
lsof -i :5432
lsof -i :6379

# Verificar Docker
docker-compose ps
docker-compose logs postgres
docker-compose logs redis
docker-compose logs ollama

# Verificar processos Node
ps aux | grep node

# Testar conexões
curl http://localhost:3000/health
curl http://localhost:11434/api/tags
docker-compose exec redis redis-cli -a nexus_redis_password_change_in_production ping
docker-compose exec postgres pg_isready -U nexus

# Verificar variáveis de ambiente
cat apps/api-gateway/.env
cat apps/worker-engine/.env
cat apps/web-dashboard/.env.local
```

---

## 📞 Ainda com problemas?

1. Verifique os logs de cada serviço
2. Verifique se todas as dependências estão instaladas: `pnpm install`
3. Verifique se o banco de dados está migrado: `pnpm db:migrate`
4. Verifique se o Prisma Client está gerado: `pnpm db:generate`
