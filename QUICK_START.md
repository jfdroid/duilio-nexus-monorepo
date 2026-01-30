# 🚀 Quick Start Guide - Nexus Automate

Guia rápido para iniciar e testar o sistema completo.

## ⚡ Início Rápido

### 1. Iniciar Infraestrutura

```bash
# Iniciar Docker (PostgreSQL, Redis, Ollama)
docker-compose up -d

# Verificar status
docker-compose ps
```

### 2. Setup Banco de Dados

```bash
# Gerar Prisma Client
pnpm db:generate

# Rodar migrations
pnpm db:migrate
```

### 3. Iniciar Aplicações

**Terminal 1 - API Gateway:**
```bash
pnpm --filter @nexus/api-gateway dev
# http://localhost:3000
```

**Terminal 2 - Worker Engine:**
```bash
pnpm --filter @nexus/worker-engine dev
```

**Terminal 3 - Web Dashboard:**
```bash
pnpm --filter @nexus/web-dashboard dev
# http://localhost:3001 (porta configurada)
```

## 🧪 Testar Backend

```bash
# Teste automatizado completo
pnpm test:backend

# Ou usando o script diretamente
node scripts/test-backend.js
```

O script testa:
- ✅ Health check
- ✅ Autenticação (register/login)
- ✅ Criação de workflow
- ✅ Listagem de workflows
- ✅ Execução de workflow
- ✅ Verificação de status em tempo real
- ✅ Listagem de execuções

## 🎨 Testar Frontend

1. **Acesse:** `http://localhost:3001`
2. **Login/Registro:**
   - Digite email e senha
   - Sistema registra automaticamente se for novo usuário
3. **Criar Workflow:**
   - Clique em "Create Workflow"
   - Use o painel lateral para adicionar nodes
   - Conecte os nodes arrastando
   - Salve o workflow
4. **Executar:**
   - Na página do workflow, clique em "Execute Workflow"
   - Veja a execução em tempo real na página de execução

## 📊 Fluxo Completo de Teste

### Via Backend (cURL)

```bash
# 1. Registrar
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'

# 2. Criar Workflow (use o token do passo 1)
TOKEN="seu-token"
curl -X POST http://localhost:3000/api/workflows \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test",
    "nodesJson": [{"id":"start-1","type":"start","position":{"x":100,"y":100},"data":{"label":"Start"}}],
    "edgesJson": [],
    "triggerType": "manual"
  }'

# 3. Executar (use o workflow ID do passo 2)
WORKFLOW_ID="id-do-workflow"
curl -X POST http://localhost:3000/api/workflows/$WORKFLOW_ID/execute \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"inputData": {}}'
```

### Via Frontend

1. Acesse `http://localhost:3001`
2. Faça login
3. Crie um workflow visualmente
4. Execute e veja os resultados

## 🔍 Verificar Logs

**Worker Engine:**
- Logs aparecem no terminal onde o worker está rodando
- Mostra progresso de cada execução
- Erros são exibidos em vermelho

**API Gateway:**
- Logs de requisições HTTP
- Erros de autenticação
- Validações de schema

## ✅ Checklist de Funcionamento

- [ ] Docker containers rodando (postgres, redis, ollama)
- [ ] API Gateway respondendo em :3000
- [ ] Worker Engine processando jobs
- [ ] Web Dashboard carregando em :3001
- [ ] Autenticação funcionando
- [ ] Criação de workflow funcionando
- [ ] Execução de workflow funcionando
- [ ] Visualização de execução em tempo real

## 🐛 Troubleshooting

**API não responde:**
- Verifique se está rodando: `lsof -i :3000`
- Verifique logs do API Gateway
- Verifique variáveis de ambiente

**Worker não processa:**
- Verifique conexão Redis: `docker-compose exec redis redis-cli ping`
- Verifique logs do worker
- Verifique se há jobs na fila

**Frontend não carrega:**
- Verifique se Next.js está rodando
- Verifique console do navegador
- Verifique `NEXT_PUBLIC_API_URL` no `.env.local`

## 📝 Próximos Passos

Após confirmar que tudo está funcionando:
1. Teste workflows mais complexos
2. Teste integração com Ollama (LLM nodes)
3. Teste human-in-the-loop (Approval nodes)
4. Explore o editor visual
5. Veja logs em tempo real
