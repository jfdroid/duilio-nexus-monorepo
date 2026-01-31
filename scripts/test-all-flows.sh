#!/bin/bash

# Script para testar todos os fluxos de usuário
# Executa todos os testes de interação, templates e workflows

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

echo "=========================================="
echo "🧪 TESTE COMPLETO DE TODOS OS FLUXOS"
echo "=========================================="
echo ""

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar se API está rodando
echo -e "${BLUE}ℹ️  Verificando se API está rodando...${NC}"
if ! curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${RED}❌ API não está rodando em http://localhost:3000${NC}"
    echo -e "${YELLOW}⚠️  Inicie a API antes de executar os testes${NC}"
    echo ""
    echo "Para iniciar a API:"
    echo "  cd apps/api-gateway && pnpm dev"
    echo ""
    exit 1
fi

echo -e "${GREEN}✅ API está rodando${NC}"
echo ""

# Executar testes
echo "=========================================="
echo "1️⃣  TESTE DE INTERAÇÕES DO USUÁRIO"
echo "=========================================="
echo ""
pnpm test:interactions
INTERACTIONS_EXIT=$?

echo ""
echo "=========================================="
echo "2️⃣  TESTE DE TEMPLATES"
echo "=========================================="
echo ""
pnpm test:templates
TEMPLATES_EXIT=$?

# Resumo final
echo ""
echo "=========================================="
echo "📊 RESUMO FINAL"
echo "=========================================="
echo ""

if [ $INTERACTIONS_EXIT -eq 0 ]; then
    echo -e "${GREEN}✅ Teste de Interações: PASSOU${NC}"
else
    echo -e "${RED}❌ Teste de Interações: FALHOU${NC}"
fi

if [ $TEMPLATES_EXIT -eq 0 ]; then
    echo -e "${GREEN}✅ Teste de Templates: PASSOU${NC}"
else
    echo -e "${RED}❌ Teste de Templates: FALHOU${NC}"
fi

echo ""

# Exit code baseado nos resultados
if [ $INTERACTIONS_EXIT -eq 0 ] && [ $TEMPLATES_EXIT -eq 0 ]; then
    echo -e "${GREEN}✅ Todos os testes passaram!${NC}"
    exit 0
else
    echo -e "${RED}❌ Alguns testes falharam${NC}"
    exit 1
fi
