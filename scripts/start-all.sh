#!/bin/bash

# Script para iniciar todos os serviços do Nexus Automate

set -e

echo "🚀 Iniciando Nexus Automate..."
echo ""

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 1. Verificar se Docker está rodando
echo "📦 Verificando Docker..."
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker não está rodando!${NC}"
    echo "   Por favor, inicie o Docker Desktop e tente novamente."
    exit 1
fi
echo -e "${GREEN}✅ Docker está rodando${NC}"
echo ""

# 2. Iniciar infraestrutura (PostgreSQL, Redis, Ollama)
echo "🐳 Iniciando infraestrutura (PostgreSQL, Redis, Ollama)..."
cd "$(dirname "$0")/.."
docker-compose up -d

# Aguardar serviços ficarem prontos
echo "⏳ Aguardando serviços ficarem prontos..."
sleep 5

# Verificar saúde dos serviços
echo "🏥 Verificando saúde dos serviços..."
if docker-compose ps | grep -q "nexus-postgres.*healthy"; then
    echo -e "${GREEN}✅ PostgreSQL está saudável${NC}"
else
    echo -e "${YELLOW}⚠️  PostgreSQL pode não estar pronto ainda${NC}"
fi

if docker-compose ps | grep -q "nexus-redis.*healthy"; then
    echo -e "${GREEN}✅ Redis está saudável${NC}"
else
    echo -e "${YELLOW}⚠️  Redis pode não estar pronto ainda${NC}"
fi
echo ""

# 3. Verificar/Criar arquivo .env na raiz
if [ ! -f .env ]; then
    echo "📝 Criando arquivo .env..."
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

# Credits System
DEFAULT_CREDITS=100
CREDIT_COST_PER_LLM_CALL=1
EOF
    echo -e "${GREEN}✅ Arquivo .env criado${NC}"
else
    echo -e "${GREEN}✅ Arquivo .env já existe${NC}"
fi
echo ""

# 4. Copiar .env para apps se não existirem
for app in api-gateway worker-engine web-dashboard admin-dashboard; do
    if [ ! -f "apps/$app/.env" ]; then
        echo "📝 Copiando .env para apps/$app/..."
        cp .env "apps/$app/.env"
        echo -e "${GREEN}✅ .env copiado para apps/$app/${NC}"
    fi
done
echo ""

# 5. Gerar Prisma Client e rodar migrations
echo "🗄️  Configurando banco de dados..."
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

# 6. Instalar dependências se necessário
echo "📦 Verificando dependências..."
if [ ! -d "node_modules" ]; then
    echo "   Instalando dependências..."
    pnpm install
    echo -e "${GREEN}✅ Dependências instaladas${NC}"
else
    echo -e "${GREEN}✅ Dependências já instaladas${NC}"
fi
echo ""

# 7. Mostrar instruções
echo -e "${GREEN}✅ Infraestrutura iniciada com sucesso!${NC}"
echo ""
echo "📋 Próximos passos:"
echo ""
echo "   Abra 4 terminais separados e execute:"
echo ""
echo -e "   ${YELLOW}Terminal 1 - API Gateway:${NC}"
echo "   cd apps/api-gateway && pnpm dev"
echo ""
echo -e "   ${YELLOW}Terminal 2 - Worker Engine:${NC}"
echo "   cd apps/worker-engine && pnpm dev"
echo ""
echo -e "   ${YELLOW}Terminal 3 - Web Dashboard:${NC}"
echo "   cd apps/web-dashboard && pnpm dev"
echo ""
echo -e "   ${YELLOW}Terminal 4 - Admin Dashboard:${NC}"
echo "   cd apps/admin-dashboard && pnpm dev"
echo ""
echo "   Depois acesse:"
echo "   - Web Dashboard: http://localhost:3001"
echo "   - Admin Dashboard: http://localhost:3002"
echo "   - API Gateway: http://localhost:3000"
echo ""
echo -e "${GREEN}🚀 Tudo pronto!${NC}"