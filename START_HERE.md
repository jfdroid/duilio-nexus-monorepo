# 🚀 START HERE - Nexus Automate

## ⚡ Início Rápido (3 passos)

### 1. Iniciar Infraestrutura

```bash
# Iniciar PostgreSQL, Redis e Ollama
docker-compose up -d

# Verificar se está rodando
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

Abra **3 terminais separados**:

**Terminal 1 - API Gateway (porta 3000):**
```bash
cd apps/api-gateway
pnpm dev
```

**Terminal 2 - Worker Engine:**
```bash
cd apps/worker-engine
pnpm dev
```

**Terminal 3 - Web Dashboard (porta 3001):**
```bash
cd apps/web-dashboard
pnpm dev
```

## ✅ Verificar se está funcionando

### Teste Backend

**IMPORTANTE:** O API Gateway precisa estar rodando primeiro!

**Opção 1 - Teste Manual (API Gateway já rodando):**
```bash
# Em um novo terminal (após iniciar API Gateway)
pnpm test:backend
```

**Opção 2 - Teste Automático (inicia o servidor automaticamente):**
```bash
# Este comando inicia o API Gateway e roda os testes
pnpm test:backend:auto
```

Se o teste passar, você verá:
- ✅ Health check
- ✅ Autenticação
- ✅ Criação de workflow
- ✅ Execução de workflow

### Teste Frontend

1. Abra o navegador: `http://localhost:3001`
2. Faça login (email qualquer + senha)
3. Crie um workflow
4. Execute e veja os resultados

## 🐛 Problemas Comuns

### "Cannot connect to localhost:3000"
- **Solução:** Certifique-se de que o API Gateway está rodando no Terminal 1
- Verifique: `lsof -i :3000`

### "Cannot connect to localhost:3001"
- **Solução:** Certifique-se de que o Web Dashboard está rodando no Terminal 3
- Verifique: `lsof -i :3001`

### "Database connection failed"
- **Solução:** Verifique se PostgreSQL está rodando: `docker-compose ps`
- Verifique o arquivo `.env` em `apps/api-gateway/`

### "test:backend não funciona"
- **Solução:** O API Gateway precisa estar rodando primeiro
- Inicie o API Gateway e depois rode: `pnpm test:backend`

## 📝 Arquivos de Configuração

Os arquivos `.env` foram criados automaticamente em:
- `apps/api-gateway/.env`
- `apps/worker-engine/.env`
- `apps/web-dashboard/.env.local`

Se precisar recriar, copie de `docker/env.example`

## 🎯 Próximos Passos

1. ✅ Verificar que todos os serviços estão rodando
2. ✅ Rodar `pnpm test:backend` para testar o backend
3. ✅ Acessar `http://localhost:3001` para testar o frontend
4. ✅ Criar seu primeiro workflow!
