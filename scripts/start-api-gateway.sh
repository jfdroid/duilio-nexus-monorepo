#!/bin/bash
# Script para iniciar API Gateway com verificação de porta

set -e

API_PORT=${API_PORT:-3000}
API_HOST=${API_HOST:-0.0.0.0}

echo "🚀 Iniciando API Gateway..."
echo "   Porta: ${API_PORT}"
echo "   Host: ${API_HOST}"

# Verificar se porta está em uso
if lsof -ti:${API_PORT} > /dev/null 2>&1; then
  echo "⚠️  Porta ${API_PORT} já está em uso!"
  echo "   Processos usando a porta:"
  lsof -ti:${API_PORT} | xargs ps -p
  echo ""
  read -p "Deseja finalizar os processos e continuar? (s/N): " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Ss]$ ]]; then
    echo "🛑 Finalizando processos na porta ${API_PORT}..."
    lsof -ti:${API_PORT} | xargs kill -9 2>/dev/null || true
    sleep 2
  else
    echo "❌ Abortando. Por favor, libere a porta ${API_PORT} ou use outra porta."
    exit 1
  fi
fi

# Carregar variáveis de ambiente
if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
fi

# Iniciar API Gateway
cd apps/api-gateway
pnpm dev
