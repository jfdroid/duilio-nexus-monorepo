# 🧪 Guia de Testes - Nexus Automate

Este documento descreve como testar o sistema completo, desde o backend até o frontend.

## 📋 Pré-requisitos

1. Docker e Docker Compose instalados
2. Node.js >= 20.0.0
3. pnpm >= 8.0.0
4. `jq` instalado (para scripts de teste)

## 🚀 Setup Inicial

### 1. Iniciar Infraestrutura

```bash
# Iniciar PostgreSQL, Redis e Ollama
docker-compose up -d

# Verificar status
docker-compose ps
```

### 2. Configurar Banco de Dados

```bash
# Gerar Prisma Client
pnpm db:generate

# Rodar migrations
pnpm db:migrate

# (Opcional) Seed com dados de teste
pnpm db:seed
```

### 3. Iniciar Backend

**Terminal 1 - API Gateway:**
```bash
cd apps/api-gateway
pnpm dev
# API estará em http://localhost:3000
```

**Terminal 2 - Worker Engine:**
```bash
cd apps/worker-engine
pnpm dev
# Worker processando jobs da fila
```

### 4. Iniciar Frontend

**Terminal 3 - Web Dashboard:**
```bash
cd apps/web-dashboard
pnpm dev
# Dashboard estará em http://localhost:3001
```

## 🧪 Testes do Backend

### Teste Automatizado

```bash
# Executar script de teste completo
./scripts/test-backend.sh
```

O script testa:
- ✅ Health check
- ✅ Autenticação (register/login)
- ✅ Criação de workflow
- ✅ Listagem de workflows
- ✅ Execução de workflow
- ✅ Verificação de status
- ✅ Listagem de execuções

### Teste Manual com cURL

#### 1. Health Check
```bash
curl http://localhost:3000/health
```

#### 2. Registrar Usuário
```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

#### 3. Login
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Salve o `token` retornado.

#### 4. Criar Workflow
```bash
TOKEN="seu-token-aqui"

curl -X POST http://localhost:3000/api/workflows \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "My First Workflow",
    "description": "A simple HTTP request workflow",
    "nodesJson": [
      {
        "id": "start-1",
        "type": "start",
        "position": {"x": 100, "y": 100},
        "data": {"label": "Start"}
      },
      {
        "id": "http-1",
        "type": "http",
        "position": {"x": 300, "y": 100},
        "data": {
          "label": "Fetch GitHub API",
          "method": "GET",
          "url": "https://api.github.com"
        }
      }
    ],
    "edgesJson": [
      {
        "id": "e1",
        "source": "start-1",
        "target": "http-1"
      }
    ],
    "triggerType": "manual"
  }'
```

#### 5. Executar Workflow
```bash
WORKFLOW_ID="id-do-workflow"

curl -X POST http://localhost:3000/api/workflows/$WORKFLOW_ID/execute \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"inputData": {}}'
```

#### 6. Verificar Execução
```bash
EXECUTION_ID="id-da-execucao"

curl -X GET http://localhost:3000/api/executions/$EXECUTION_ID \
  -H "Authorization: Bearer $TOKEN"
```

## 🎨 Testes do Frontend

### 1. Acessar Dashboard

Abra o navegador em: `http://localhost:3001`

### 2. Login/Registro

- A página inicial redireciona para `/auth/login`
- Digite email e senha
- O sistema tenta registrar, se falhar, tenta login
- Após autenticação, redireciona para `/workflows`

### 3. Criar Workflow

1. Clique em "Create Workflow"
2. Digite um nome para o workflow
3. No editor visual:
   - Arraste nodes do painel lateral (quando implementado)
   - Ou use o menu de contexto para adicionar nodes
   - Conecte nodes arrastando das handles
4. Clique em "Save Workflow"

### 4. Executar Workflow

1. Na página de detalhes do workflow (`/workflows/[id]`)
2. Clique em "Execute Workflow"
3. Aguarde a execução
4. Será redirecionado para a página de execução

### 5. Visualizar Execução

Na página `/executions/[id]` você verá:
- Status da execução (atualiza a cada 2 segundos)
- Input data
- Output data (quando completo)
- Logs em tempo real
- Duração da execução

## 🔍 Verificações Importantes

### Backend

- [ ] API Gateway responde em `http://localhost:3000`
- [ ] Worker Engine está processando jobs
- [ ] Redis está recebendo jobs da fila
- [ ] PostgreSQL está armazenando dados
- [ ] Logs aparecem no console do worker

### Frontend

- [ ] Dashboard carrega sem erros
- [ ] Autenticação funciona
- [ ] Editor visual renderiza
- [ ] Workflows são salvos
- [ ] Execuções são criadas
- [ ] Status atualiza em tempo real

## 🐛 Troubleshooting

### API Gateway não inicia
- Verifique se a porta 3000 está livre
- Verifique variáveis de ambiente no `.env`
- Verifique se PostgreSQL e Redis estão rodando

### Worker não processa jobs
- Verifique conexão com Redis
- Verifique logs do worker
- Verifique se há jobs na fila: `redis-cli LLEN bull:workflow-execution:wait`

### Frontend não conecta à API
- Verifique `NEXT_PUBLIC_API_URL` no `.env`
- Verifique CORS no API Gateway
- Verifique console do navegador para erros

### Workflow não executa
- Verifique se o worker está rodando
- Verifique logs do worker
- Verifique se o workflow tem um node "start"
- Verifique se as edges conectam os nodes corretamente

## 📊 Exemplo de Workflow de Teste

Workflow simples que faz uma requisição HTTP:

```json
{
  "nodes": [
    {
      "id": "start-1",
      "type": "start",
      "position": {"x": 100, "y": 100},
      "data": {"label": "Start"}
    },
    {
      "id": "http-1",
      "type": "http",
      "position": {"x": 300, "y": 100},
      "data": {
        "label": "Get GitHub",
        "method": "GET",
        "url": "https://api.github.com"
      }
    }
  ],
  "edges": [
    {
      "id": "e1",
      "source": "start-1",
      "target": "http-1"
    }
  ]
}
```

Este workflow deve:
1. Iniciar no node "start"
2. Fazer requisição GET para GitHub API
3. Retornar o resultado
4. Status final: COMPLETED

## ✅ Checklist de Testes Completos

- [ ] Backend: Health check
- [ ] Backend: Autenticação
- [ ] Backend: CRUD Workflows
- [ ] Backend: Executar workflow
- [ ] Backend: Ver execuções
- [ ] Frontend: Login/Registro
- [ ] Frontend: Listar workflows
- [ ] Frontend: Criar workflow
- [ ] Frontend: Editar workflow
- [ ] Frontend: Executar workflow
- [ ] Frontend: Ver execução em tempo real
- [ ] Integração: Fluxo completo end-to-end
