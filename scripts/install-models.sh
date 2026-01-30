#!/bin/bash

# Script para instalar modelos LLM recomendados no Ollama
# Complementa o llama2 com modelos especializados

echo "🚀 Instalando modelos LLM complementares ao llama2..."
echo ""

# Modelos recomendados (em ordem de prioridade)
MODELS=(
  "mistral:7b"           # Melhor para código e raciocínio
  "gemma:7b"             # Leve e rápido, boa qualidade
  "phi3:mini"            # Muito eficiente para seu tamanho
  "llama3:8b"            # Quando disponível - próxima geração
  "codellama:7b"         # Especializado em código
  "neural-chat:7b"       # Boa para conversação
)

echo "📦 Modelos a instalar:"
for model in "${MODELS[@]}"; do
  echo "   - $model"
done
echo ""

# Verificar se Ollama está rodando
if ! docker ps | grep -q nexus-ollama; then
  echo "❌ Ollama não está rodando!"
  echo "💡 Execute: docker compose up -d ollama"
  exit 1
fi

echo "✅ Ollama está rodando"
echo ""

# Instalar cada modelo
for model in "${MODELS[@]}"; do
  echo "📥 Instalando $model..."
  docker exec nexus-ollama ollama pull "$model" 2>&1 | grep -E "(pulling|success|Error)" || echo "   ⚠️  Verifique manualmente"
  echo ""
done

echo "✅ Instalação concluída!"
echo ""
echo "📊 Modelos instalados:"
docker exec nexus-ollama ollama list
