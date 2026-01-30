# 🏗️ Arquitetura do Nexus Automate

## 📊 Visão Geral

O Nexus Automate é um monorepo com **separação clara de responsabilidades**:

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                        │
├──────────────────────────┬──────────────────────────────────┤
│  Web Dashboard (3001)    │  Admin Dashboard (3002)         │
│  - Workflows             │  - Gerenciar Usuários           │
│  - Execuções             │  - Gerenciar Créditos           │
│  - Editor Visual         │  - Transações                   │
│  - Para USUÁRIOS         │  - Para ADMINISTRADORES         │
└───────────┬──────────────┴──────────────┬───────────────────┘
            │                             │
            └─────────────┬───────────────┘
                          │
            ┌─────────────▼───────────────┐
            │   API Gateway (3000)        │
            │   - Autenticação (JWT)      │
            │   - CRUD Workflows          │
            │   - CRUD Executions         │
            │   - Admin Routes            │
            │   - Webhooks                │
            └─────────────┬───────────────┘
                          │
        ┌─────────────────┴─────────────────┐
        │                                     │
┌───────▼────────┐                  ┌────────▼────────┐
│  PostgreSQL    │                  │     Redis       │
│  (Banco único) │                  │  (Fila BullMQ)   │
│                │                  │                  │
│  - Users       │                  │  - Job Queue    │
│  - Workflows   │                  │  - Cache         │
│  - Executions  │                  │                  │
│  - Transactions│                  │                  │
└────────────────┘                  └──────────────────┘
        │
        │
┌───────▼────────┐
│ Worker Engine  │
│ (BullMQ Worker)│
│                │
│ - Processa     │
│   workflows    │
│ - Executa nós  │
│ - Debita       │
│   créditos     │
└────────────────┘
```

## 🔗 Relação entre os Componentes

### **Banco de Dados: COMPARTILHADO**

✅ **SIM, os bancos estão relacionados!** Ambos os dashboards (web e admin) compartilham:

- **Mesmo PostgreSQL** (porta 5432)
- **Mesma API Gateway** (porta 3000)
- **Mesmo Worker Engine**
- **Mesmo Redis** (porta 6379)

**Por quê?**
- É um **monorepo** - código compartilhado, mas **apps separados**
- Ambos acessam os **mesmos dados** (usuários, workflows, execuções)
- A diferença é apenas na **interface** e **permissões**

### **Frontend: SEPARADO**

❌ **NÃO compartilham código frontend:**

- **Web Dashboard** (`apps/web-dashboard/`)
  - Porta: **3001**
  - Foco: Criar e executar workflows
  - Usuários: **Todos os usuários**
  - Autenticação: JWT padrão

- **Admin Dashboard** (`apps/admin-dashboard/`)
  - Porta: **3002**
  - Foco: Gerenciar sistema
  - Usuários: **Apenas administradores**
  - Autenticação: JWT + verificação de admin

### **Backend: COMPARTILHADO**

✅ **API Gateway único** (`apps/api-gateway/`)

- Porta: **3000**
- Rotas públicas:
  - `/api/auth/*` - Login/Registro
  - `/health` - Health check
- Rotas autenticadas:
  - `/api/workflows/*` - CRUD workflows
  - `/api/executions/*` - Execuções
  - `/api/admin/*` - **Apenas admins** (verifica email)
- Rotas públicas (webhooks):
  - `/webhooks/*` - Webhooks

## 🔐 Fluxo de Autenticação

### Web Dashboard (Usuários)
```
1. Usuário faz login → API Gateway (/api/auth/login)
2. Recebe JWT token
3. Token armazenado em localStorage
4. Todas as requisições incluem: Authorization: Bearer <token>
5. API Gateway valida token e retorna dados do usuário
```

### Admin Dashboard (Administradores)
```
1. Admin faz login → API Gateway (/api/auth/login)
2. Recebe JWT token
3. Token armazenado em localStorage
4. Hook useAuth() verifica se email termina com @admin
5. Se não for admin → redireciona para login
6. Todas as requisições para /api/admin/* verificam admin no backend
```

## 💾 Estrutura do Banco de Dados

**Único PostgreSQL** com as seguintes tabelas:

- `users` - Todos os usuários (com campo `credits`)
- `workflows` - Workflows criados pelos usuários
- `executions` - Execuções dos workflows
- `credit_transactions` - Histórico de créditos

**Ambos os dashboards leem/escrevem nas mesmas tabelas**, mas:
- **Web Dashboard**: Apenas dados do próprio usuário
- **Admin Dashboard**: Todos os dados (com permissões)

## 🚀 Como Iniciar

### Opção 1: Manual (4 terminais)

```bash
# Terminal 1 - API Gateway
cd apps/api-gateway && pnpm dev

# Terminal 2 - Worker Engine
cd apps/worker-engine && pnpm dev

# Terminal 3 - Web Dashboard
cd apps/web-dashboard && pnpm dev

# Terminal 4 - Admin Dashboard
cd apps/admin-dashboard && pnpm dev
```

### Opção 2: Script Automático

```bash
# Inicia infraestrutura (Docker)
./scripts/start-all.sh

# Depois inicie os 4 serviços manualmente
```

## 📍 URLs

- **Web Dashboard**: http://localhost:3001
- **Admin Dashboard**: http://localhost:3002
- **API Gateway**: http://localhost:3000
- **API Health**: http://localhost:3000/health

## 🔍 Verificar se está rodando

```bash
# Ver processos Next.js
ps aux | grep "next dev"

# Ver portas em uso
lsof -i :3001  # Web Dashboard
lsof -i :3002  # Admin Dashboard
lsof -i :3000  # API Gateway
```

## ⚠️ Problemas Comuns

### "ERR_CONNECTION_REFUSED" no admin-dashboard
- **Causa**: Admin Dashboard não está rodando
- **Solução**: Execute `cd apps/admin-dashboard && pnpm dev`

### "403 Forbidden" ao acessar /api/admin/*
- **Causa**: Usuário não é admin
- **Solução**: Use um email terminando em `@admin` ou configure `ADMIN_EMAIL`

### "Cannot find module @nexus/ui"
- **Causa**: Dependências não instaladas
- **Solução**: Execute `pnpm install` na raiz do monorepo
