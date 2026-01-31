#!/bin/bash

# Script para iniciar TODOS os serviços do Duilio Nexus
# Uso: ./scripts/start-all-services.sh

set -e

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     🚀 Iniciando TODOS os Serviços - Duilio Nexus       ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════════╝${NC}"
echo ""

# Ir para o diretório raiz do projeto
cd "$(dirname "$0")/.."
PROJECT_ROOT=$(pwd)

# 1. Verificar se Docker está rodando
echo -e "${YELLOW}📦 Verificando Docker...${NC}"
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker não está rodando!${NC}"
    echo "   Por favor, inicie o Docker Desktop e tente novamente."
    exit 1
fi
echo -e "${GREEN}✅ Docker está rodando${NC}"
echo ""

# 2. Iniciar infraestrutura Docker (PostgreSQL, Redis, Ollama)
echo -e "${YELLOW}🐳 Iniciando infraestrutura Docker (PostgreSQL, Redis, Ollama)...${NC}"
docker-compose up -d

# Aguardar serviços ficarem prontos
echo -e "${YELLOW}⏳ Aguardando serviços Docker ficarem prontos...${NC}"
sleep 8

# Verificar saúde dos serviços Docker
echo -e "${YELLOW}🏥 Verificando saúde dos serviços Docker...${NC}"
if docker-compose ps | grep -q "nexus-postgres.*healthy\|Up"; then
    echo -e "${GREEN}✅ PostgreSQL está rodando${NC}"
else
    echo -e "${YELLOW}⚠️  PostgreSQL pode não estar pronto ainda${NC}"
fi

if docker-compose ps | grep -q "nexus-redis.*healthy\|Up"; then
    echo -e "${GREEN}✅ Redis está rodando${NC}"
else
    echo -e "${YELLOW}⚠️  Redis pode não estar pronto ainda${NC}"
fi

if docker-compose ps | grep -q "nexus-ollama.*healthy\|Up"; then
    echo -e "${GREEN}✅ Ollama está rodando${NC}"
else
    echo -e "${YELLOW}⚠️  Ollama pode não estar pronto ainda${NC}"
fi
echo ""

# 3. Verificar/Criar arquivo .env na raiz
if [ ! -f .env ]; then
    echo -e "${YELLOW}📝 Criando arquivo .env...${NC}"
    cat > .env << EOF
# Database Configuration
POSTGRES_USER=nexus
POSTGRES_PASSWORD=nexus_dev_password_change_in_production
POSTGRES_DB=nexus_db
DATABASE_URL=postgresql://nexus:nexus_dev_password_change_in_production@localhost:5432/nexus_db?schema=public

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=nexus_redis_password_change_in_production
REDIS_URL=redis://:nexus_redis_password_change_in_production@localhost:6379

# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_DEFAULT_MODEL=llama2

# JWT Configuration
JWT_SECRET=change_this_to_a_secure_random_string_in_production
JWT_EXPIRES_IN=7d

# API Configuration
API_PORT=3000
API_HOST=0.0.0.0
NODE_ENV=development

# Worker Configuration
WORKER_CONCURRENCY=5
WORKER_MAX_ATTEMPTS=3
EOF
    echo -e "${GREEN}✅ Arquivo .env criado${NC}"
else
    echo -e "${GREEN}✅ Arquivo .env já existe${NC}"
fi
echo ""

# 4. Copiar .env para apps se não existirem
echo -e "${YELLOW}📝 Verificando arquivos .env nos apps...${NC}"
for app in api-gateway worker-engine web-dashboard; do
    if [ ! -f "apps/$app/.env" ]; then
        echo "   Copiando .env para apps/$app/..."
        cp .env "apps/$app/.env"
        echo -e "${GREEN}✅ .env copiado para apps/$app/${NC}"
    else
        echo -e "${GREEN}✅ .env já existe em apps/$app/${NC}"
    fi
done
echo ""

# 5. Instalar dependências se necessário
echo -e "${YELLOW}📦 Verificando dependências...${NC}"
if [ ! -d "node_modules" ]; then
    echo "   Instalando dependências (isso pode demorar alguns minutos)..."
    pnpm install
    echo -e "${GREEN}✅ Dependências instaladas${NC}"
else
    echo -e "${GREEN}✅ Dependências já instaladas${NC}"
fi
echo ""

# 6. Gerar Prisma Client e rodar migrations
echo -e "${YELLOW}🗄️  Configurando banco de dados...${NC}"
if pnpm db:generate > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Prisma Client gerado${NC}"
else
    echo -e "${YELLOW}⚠️  Erro ao gerar Prisma Client (pode já estar gerado)${NC}"
fi

if pnpm db:migrate > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Migrations aplicadas${NC}"
else
    echo -e "${YELLOW}⚠️  Erro ao aplicar migrations (pode já estar aplicado)${NC}"
fi
echo ""

# 7. Iniciar serviços Node.js em background
echo -e "${YELLOW}🚀 Iniciando serviços Node.js...${NC}"

# Matar processos existentes nas portas
echo "   Limpando portas 3000, 3001..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true
sleep 2

# API Gateway
echo -e "${BLUE}   → Iniciando API Gateway (porta 3000)...${NC}"
cd "$PROJECT_ROOT/apps/api-gateway"
pnpm dev > /tmp/nexus-api-gateway.log 2>&1 &
API_GATEWAY_PID=$!
echo "     PID: $API_GATEWAY_PID"
sleep 3

# Worker Engine
echo -e "${BLUE}   → Iniciando Worker Engine...${NC}"
cd "$PROJECT_ROOT/apps/worker-engine"
pnpm dev > /tmp/nexus-worker-engine.log 2>&1 &
WORKER_ENGINE_PID=$!
echo "     PID: $WORKER_ENGINE_PID"
sleep 3

# Web Dashboard
echo -e "${BLUE}   → Iniciando Web Dashboard (porta 3001)...${NC}"
cd "$PROJECT_ROOT/apps/web-dashboard"
pnpm dev > /tmp/nexus-web-dashboard.log 2>&1 &
WEB_DASHBOARD_PID=$!
echo "     PID: $WEB_DASHBOARD_PID"
sleep 5

# Voltar para o diretório raiz
cd "$PROJECT_ROOT"

# 8. Verificar se os serviços estão rodando
echo ""
echo -e "${YELLOW}🔍 Verificando se os serviços estão respondendo...${NC}"
sleep 5

# Verificar API Gateway
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ API Gateway está respondendo (http://localhost:3000)${NC}"
else
    echo -e "${YELLOW}⚠️  API Gateway pode não estar pronto ainda${NC}"
    echo "     Logs: tail -f /tmp/nexus-api-gateway.log"
fi

# Verificar Web Dashboard
if curl -s http://localhost:3001 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Web Dashboard está respondendo (http://localhost:3001)${NC}"
else
    echo -e "${YELLOW}⚠️  Web Dashboard pode não estar pronto ainda${NC}"
    echo "     Logs: tail -f /tmp/nexus-web-dashboard.log"
fi

# 9. Salvar PIDs em arquivo para facilitar parar depois
echo "$API_GATEWAY_PID" > /tmp/nexus-api-gateway.pid
echo "$WORKER_ENGINE_PID" > /tmp/nexus-worker-engine.pid
echo "$WEB_DASHBOARD_PID" > /tmp/nexus-web-dashboard.pid

# 10. Resumo final
echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║           ✅ TODOS OS SERVIÇOS INICIADOS!                ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📋 Serviços rodando:${NC}"
echo ""
echo -e "   ${GREEN}🐳 Docker Services:${NC}"
echo "   • PostgreSQL:  localhost:5432"
echo "   • Redis:        localhost:6379"
echo "   • Ollama:       localhost:11434"
echo ""
echo -e "   ${GREEN}🚀 Node.js Services:${NC}"
echo "   • API Gateway:  http://localhost:3000"
echo "   • Worker Engine: (background)"
echo "   • Web Dashboard: http://localhost:3001"
echo ""
echo -e "${YELLOW}📝 Para ver os logs:${NC}"
echo "   • API Gateway:    tail -f /tmp/nexus-api-gateway.log"
echo "   • Worker Engine:  tail -f /tmp/nexus-worker-engine.log"
echo "   • Web Dashboard:  tail -f /tmp/nexus-web-dashboard.log"
echo ""
echo -e "${YELLOW}🛑 Para parar os serviços:${NC}"
echo "   • Docker:         docker-compose down"
echo "   • Node.js:        ./scripts/stop-all-services.sh (ou kill manualmente)"
echo ""
echo -e "${GREEN}🎉 Pronto! Acesse http://localhost:3001 no navegador${NC}"
echo ""
