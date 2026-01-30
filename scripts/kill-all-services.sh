#!/bin/bash

# Script para matar todos os serviços do Nexus Automate

echo "🛑 Parando todos os serviços do Nexus Automate..."
echo ""

# Matar processos na porta 3000 (API Gateway)
echo "🔴 Matando processos na porta 3000 (API Gateway)..."
PIDS_3000=$(lsof -ti:3000 2>/dev/null)
if [ -n "$PIDS_3000" ]; then
    echo "$PIDS_3000" | xargs kill -9 2>/dev/null
    echo "   ✅ Processos na porta 3000 finalizados"
else
    echo "   ℹ️  Nenhum processo na porta 3000"
fi

# Matar processos na porta 3001 (Web Dashboard)
echo "🔴 Matando processos na porta 3001 (Web Dashboard)..."
PIDS_3001=$(lsof -ti:3001 2>/dev/null)
if [ -n "$PIDS_3001" ]; then
    echo "$PIDS_3001" | xargs kill -9 2>/dev/null
    echo "   ✅ Processos na porta 3001 finalizados"
else
    echo "   ℹ️  Nenhum processo na porta 3001"
fi

# Matar processos do API Gateway
echo "🔴 Matando processos do API Gateway..."
pkill -f "api-gateway.*tsx" 2>/dev/null
pkill -f "apps/api-gateway" 2>/dev/null
echo "   ✅ Processos do API Gateway finalizados"

# Matar processos do Worker Engine
echo "🔴 Matando processos do Worker Engine..."
pkill -f "worker-engine.*tsx" 2>/dev/null
pkill -f "apps/worker-engine" 2>/dev/null
echo "   ✅ Processos do Worker Engine finalizados"

# Matar processos do Web Dashboard
echo "🔴 Matando processos do Web Dashboard..."
pkill -f "web-dashboard.*next" 2>/dev/null
pkill -f "apps/web-dashboard" 2>/dev/null
echo "   ✅ Processos do Web Dashboard finalizados"

echo ""
echo "✅ Todos os serviços foram finalizados!"
echo ""
echo "📋 Para reiniciar, siga as instruções em INICIAR_SERVICOS.md"
