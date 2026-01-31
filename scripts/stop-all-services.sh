#!/bin/bash

# Script para parar TODOS os serviços do Duilio Nexus
# Uso: ./scripts/stop-all-services.sh

set -e

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🛑 Parando todos os serviços...${NC}"
echo ""

# Parar serviços Node.js
if [ -f /tmp/nexus-api-gateway.pid ]; then
    PID=$(cat /tmp/nexus-api-gateway.pid)
    if kill -0 $PID 2>/dev/null; then
        kill $PID 2>/dev/null || true
        echo -e "${GREEN}✅ API Gateway parado${NC}"
    fi
    rm -f /tmp/nexus-api-gateway.pid
fi

if [ -f /tmp/nexus-worker-engine.pid ]; then
    PID=$(cat /tmp/nexus-worker-engine.pid)
    if kill -0 $PID 2>/dev/null; then
        kill $PID 2>/dev/null || true
        echo -e "${GREEN}✅ Worker Engine parado${NC}"
    fi
    rm -f /tmp/nexus-worker-engine.pid
fi

if [ -f /tmp/nexus-web-dashboard.pid ]; then
    PID=$(cat /tmp/nexus-web-dashboard.pid)
    if kill -0 $PID 2>/dev/null; then
        kill $PID 2>/dev/null || true
        echo -e "${GREEN}✅ Web Dashboard parado${NC}"
    fi
    rm -f /tmp/nexus-web-dashboard.pid
fi

# Parar Docker services
cd "$(dirname "$0")/.."
echo -e "${YELLOW}🐳 Parando serviços Docker...${NC}"
docker-compose down

echo ""
echo -e "${GREEN}✅ Todos os serviços foram parados${NC}"
