#!/bin/bash

# Script de teste completo para validar salvamento de workflow
# Testa: Login -> Buscar Workflow -> Atualizar Node -> Salvar -> Verificar no PostgreSQL

set -e

API_URL="http://localhost:3000"
EMAIL="admin@test.com"
PASSWORD="password123"

echo "🧪 =========================================="
echo "🧪 TESTE COMPLETO DE SALVAMENTO DE WORKFLOW"
echo "🧪 =========================================="
echo ""

# Cores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 1. Fazer login
echo -e "${BLUE}📝 Passo 1: Fazendo login...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "${API_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${EMAIL}\",\"password\":\"${PASSWORD}\"}")

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token // .accessToken // empty')

if [ -z "$TOKEN" ] || [ "$TOKEN" == "null" ]; then
  echo -e "${RED}❌ Erro ao fazer login${NC}"
  echo "Resposta: $LOGIN_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Login realizado com sucesso${NC}"
echo "Token: ${TOKEN:0:20}..."
echo ""

# 2. Buscar workflows
echo -e "${BLUE}📝 Passo 2: Buscando workflows...${NC}"
WORKFLOWS_RESPONSE=$(curl -s -X GET "${API_URL}/api/workflows" \
  -H "Authorization: Bearer ${TOKEN}")

WORKFLOW_ID=$(echo $WORKFLOWS_RESPONSE | jq -r '.workflows[0].id // empty')

if [ -z "$WORKFLOW_ID" ] || [ "$WORKFLOW_ID" == "null" ]; then
  echo -e "${YELLOW}⚠️  Nenhum workflow encontrado. Criando um novo...${NC}"
  
  # Criar workflow de teste
  CREATE_RESPONSE=$(curl -s -X POST "${API_URL}/api/workflows" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "name": "Test Workflow Save",
      "nodesJson": [
        {
          "id": "start-1",
          "type": "start",
          "position": {"x": 100, "y": 100},
          "data": {}
        },
        {
          "id": "google-sheets-1",
          "type": "google-sheets",
          "position": {"x": 300, "y": 100},
          "data": {
            "spreadsheetUrl": "",
            "method": "csv"
          }
        }
      ],
      "edgesJson": [
        {
          "id": "e1",
          "source": "start-1",
          "target": "google-sheets-1"
        }
      ],
      "triggerType": "manual"
    }')
  
  WORKFLOW_ID=$(echo $CREATE_RESPONSE | jq -r '.workflow.id // empty')
  
  if [ -z "$WORKFLOW_ID" ] || [ "$WORKFLOW_ID" == "null" ]; then
    echo -e "${RED}❌ Erro ao criar workflow${NC}"
    echo "Resposta: $CREATE_RESPONSE"
    exit 1
  fi
  
  echo -e "${GREEN}✅ Workflow criado: ${WORKFLOW_ID}${NC}"
else
  echo -e "${GREEN}✅ Workflow encontrado: ${WORKFLOW_ID}${NC}"
fi

echo ""

# 3. Buscar workflow completo
echo -e "${BLUE}📝 Passo 3: Buscando workflow completo...${NC}"
GET_WORKFLOW_RESPONSE=$(curl -s -X GET "${API_URL}/api/workflows/${WORKFLOW_ID}" \
  -H "Authorization: Bearer ${TOKEN}")

WORKFLOW_NAME=$(echo $GET_WORKFLOW_RESPONSE | jq -r '.workflow.name // empty')
NODES_BEFORE=$(echo $GET_WORKFLOW_RESPONSE | jq -r '.workflow.nodesJson // []')
NODES_COUNT_BEFORE=$(echo $NODES_BEFORE | jq 'length')

echo -e "${GREEN}✅ Workflow: ${WORKFLOW_NAME}${NC}"
echo "Nodes antes: ${NODES_COUNT_BEFORE}"
echo ""

# 4. Verificar estado atual no PostgreSQL
echo -e "${BLUE}📝 Passo 4: Verificando estado atual no PostgreSQL...${NC}"
PG_NODES_BEFORE=$(docker exec nexus-postgres psql -U nexus -d nexus_db -t -A -c \
  "SELECT \"nodesJson\"::text FROM workflows WHERE id = '${WORKFLOW_ID}';" 2>/dev/null | head -1 | tr -d '\r' | xargs)

if [ ! -z "$PG_NODES_BEFORE" ]; then
  PG_NODES_COUNT_BEFORE=$(echo $PG_NODES_BEFORE | jq 'length // 0' 2>/dev/null || echo "0")
  echo -e "${GREEN}✅ Nodes no PostgreSQL antes: ${PG_NODES_COUNT_BEFORE}${NC}"
  
  # Verificar se há node google-sheets e sua URL
  GOOGLE_SHEETS_NODE_BEFORE=$(echo $PG_NODES_BEFORE | jq '.[] | select(.type == "google-sheets") | .data.spreadsheetUrl // ""' 2>/dev/null || echo "")
  echo "URL do Google Sheets antes: ${GOOGLE_SHEETS_NODE_BEFORE}"
else
  echo -e "${YELLOW}⚠️  Não foi possível consultar PostgreSQL${NC}"
fi
echo ""

# 5. Atualizar workflow com nova URL
echo -e "${BLUE}📝 Passo 5: Atualizando workflow com nova URL...${NC}"
TEST_URL="https://docs.google.com/spreadsheets/d/TEST_SHEET_ID_123/edit"

# Buscar nodes atuais e atualizar o google-sheets
UPDATED_NODES=$(echo $GET_WORKFLOW_RESPONSE | jq --arg url "$TEST_URL" '
  .workflow.nodesJson | 
  map(
    if .type == "google-sheets" then 
      .data.spreadsheetUrl = $url | .
    else 
      . 
    end
  )
')

# Construir payload usando jq para evitar problemas de parsing
UPDATE_PAYLOAD=$(echo "$GET_WORKFLOW_RESPONSE" | jq --argjson updatedNodes "$UPDATED_NODES" '{
  nodesJson: $updatedNodes,
  edgesJson: .workflow.edgesJson,
  name: .workflow.name,
  triggerType: .workflow.triggerType,
  scheduleCron: .workflow.scheduleCron,
  isActive: .workflow.isActive
}')

echo "Payload de atualização:"
echo "$UPDATE_PAYLOAD" | jq '.nodesJson[] | select(.type == "google-sheets") | {id, type, data}'
echo ""

UPDATE_RESPONSE=$(curl -s -X PATCH "${API_URL}/api/workflows/${WORKFLOW_ID}" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "$UPDATE_PAYLOAD")

if echo "$UPDATE_RESPONSE" | jq -e '.error' > /dev/null 2>&1; then
  echo -e "${RED}❌ Erro ao atualizar workflow${NC}"
  echo "Resposta: $UPDATE_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Workflow atualizado via API${NC}"
echo ""

# 6. Verificar Redis (se houver jobs na fila)
echo -e "${BLUE}📝 Passo 6: Verificando Redis...${NC}"
REDIS_QUEUE_LENGTH=$(docker exec nexus-redis redis-cli -a nexus_redis_password_change_in_production LLEN bull:workflow-execution:wait 2>/dev/null | xargs)
REDIS_ACTIVE_JOBS=$(docker exec nexus-redis redis-cli -a nexus_redis_password_change_in_production LLEN bull:workflow-execution:active 2>/dev/null | xargs)

if [ ! -z "$REDIS_QUEUE_LENGTH" ]; then
  echo -e "${GREEN}✅ Jobs na fila de espera: ${REDIS_QUEUE_LENGTH}${NC}"
else
  echo -e "${YELLOW}⚠️  Não foi possível consultar fila de espera no Redis${NC}"
fi

if [ ! -z "$REDIS_ACTIVE_JOBS" ]; then
  echo -e "${GREEN}✅ Jobs ativos: ${REDIS_ACTIVE_JOBS}${NC}"
else
  echo -e "${YELLOW}⚠️  Não foi possível consultar jobs ativos no Redis${NC}"
fi

# Verificar se há dados do workflow no Redis (cache, se houver)
REDIS_WORKFLOW_KEY=$(docker exec nexus-redis redis-cli -a nexus_redis_password_change_in_production KEYS "*workflow*${WORKFLOW_ID}*" 2>/dev/null | head -1 | xargs)
if [ ! -z "$REDIS_WORKFLOW_KEY" ] && [ "$REDIS_WORKFLOW_KEY" != "" ]; then
  echo -e "${GREEN}✅ Chave encontrada no Redis: ${REDIS_WORKFLOW_KEY}${NC}"
  REDIS_WORKFLOW_DATA=$(docker exec nexus-redis redis-cli -a nexus_redis_password_change_in_production GET "$REDIS_WORKFLOW_KEY" 2>/dev/null | head -1)
  if [ ! -z "$REDIS_WORKFLOW_DATA" ]; then
    echo "Dados no Redis: ${REDIS_WORKFLOW_DATA:0:100}..."
  fi
else
  echo -e "${YELLOW}ℹ️  Nenhuma chave de workflow encontrada no Redis (normal, pode não usar cache)${NC}"
fi
echo ""

# 7. Aguardar um pouco para garantir que foi salvo
echo -e "${BLUE}📝 Passo 7: Aguardando 2 segundos...${NC}"
sleep 2
echo ""

# 8. Verificar no PostgreSQL se foi salvo
echo -e "${BLUE}📝 Passo 8: Verificando se foi salvo no PostgreSQL...${NC}"
PG_NODES_COUNT_AFTER=$(docker exec nexus-postgres psql -U nexus -d nexus_db -t -A -c \
  "SELECT jsonb_array_length(\"nodesJson\") FROM workflows WHERE id = '${WORKFLOW_ID}';" 2>/dev/null | xargs)

# Buscar URL do Google Sheets diretamente do JSONB
GOOGLE_SHEETS_NODE_AFTER=$(docker exec nexus-postgres psql -U nexus -d nexus_db -t -A -c \
  "SELECT \"nodesJson\"->1->'data'->>'spreadsheetUrl' FROM workflows WHERE id = '${WORKFLOW_ID}';" 2>/dev/null | xargs)

if [ ! -z "$PG_NODES_COUNT_AFTER" ] && [ "$PG_NODES_COUNT_AFTER" != "" ]; then
  echo -e "${GREEN}✅ Nodes no PostgreSQL depois: ${PG_NODES_COUNT_AFTER}${NC}"
  echo "URL do Google Sheets depois: ${GOOGLE_SHEETS_NODE_AFTER:-'(vazio)'}"
  echo ""
  
  if [ "$GOOGLE_SHEETS_NODE_AFTER" == "$TEST_URL" ]; then
    echo -e "${GREEN}✅✅✅ SUCESSO! URL foi salva corretamente no PostgreSQL!${NC}"
  else
    echo -e "${RED}❌❌❌ FALHA! URL não foi salva corretamente${NC}"
    echo "Esperado: ${TEST_URL}"
    echo "Encontrado: ${GOOGLE_SHEETS_NODE_AFTER}"
  fi
else
  echo -e "${YELLOW}⚠️  Não foi possível consultar PostgreSQL diretamente${NC}"
  GOOGLE_SHEETS_NODE_AFTER=""
fi
echo ""

# 9. Buscar workflow via API novamente para confirmar
echo -e "${BLUE}📝 Passo 9: Buscando workflow via API para confirmar...${NC}"
GET_WORKFLOW_AFTER=$(curl -s -X GET "${API_URL}/api/workflows/${WORKFLOW_ID}" \
  -H "Authorization: Bearer ${TOKEN}")

API_NODES_AFTER=$(echo $GET_WORKFLOW_AFTER | jq '.workflow.nodesJson // []')
API_GOOGLE_SHEETS_URL=$(echo $API_NODES_AFTER | jq -r '.[] | select(.type == "google-sheets") | .data.spreadsheetUrl // ""')

echo "URL do Google Sheets na API: ${API_GOOGLE_SHEETS_URL}"

if [ "$API_GOOGLE_SHEETS_URL" == "$TEST_URL" ]; then
  echo -e "${GREEN}✅✅✅ SUCESSO! URL está correta na API também!${NC}"
else
  echo -e "${RED}❌❌❌ FALHA! URL não está correta na API${NC}"
  echo "Esperado: ${TEST_URL}"
  echo "Encontrado: ${API_GOOGLE_SHEETS_URL}"
fi
echo ""

# 10. Verificar Redis novamente após salvamento
echo -e "${BLUE}📝 Passo 10: Verificando Redis após salvamento...${NC}"
REDIS_QUEUE_LENGTH_AFTER=$(docker exec nexus-redis redis-cli -a nexus_redis_password_change_in_production LLEN bull:workflow-execution:wait 2>/dev/null | xargs)
REDIS_ACTIVE_JOBS_AFTER=$(docker exec nexus-redis redis-cli -a nexus_redis_password_change_in_production LLEN bull:workflow-execution:active 2>/dev/null | xargs)

if [ ! -z "$REDIS_QUEUE_LENGTH_AFTER" ]; then
  echo -e "${GREEN}✅ Jobs na fila de espera (após): ${REDIS_QUEUE_LENGTH_AFTER}${NC}"
fi

if [ ! -z "$REDIS_ACTIVE_JOBS_AFTER" ]; then
  echo -e "${GREEN}✅ Jobs ativos (após): ${REDIS_ACTIVE_JOBS_AFTER}${NC}"
fi

# Verificar todas as chaves relacionadas ao workflow
echo "Chaves Redis relacionadas ao workflow:"
docker exec nexus-redis redis-cli -a nexus_redis_password_change_in_production KEYS "*${WORKFLOW_ID}*" 2>/dev/null | head -10
echo ""

# 11. Resumo final
echo -e "${BLUE}📊 =========================================="
echo "📊 RESUMO DO TESTE"
echo "📊 ==========================================${NC}"
echo ""
echo "Workflow ID: ${WORKFLOW_ID}"
echo "URL de teste: ${TEST_URL}"
echo ""
echo "Estado no PostgreSQL:"
if [ "$GOOGLE_SHEETS_NODE_AFTER" == "$TEST_URL" ]; then
  echo -e "  ${GREEN}✅ URL salva corretamente${NC}"
else
  echo -e "  ${RED}❌ URL NÃO foi salva${NC}"
fi
echo ""
echo "Estado na API:"
if [ "$API_GOOGLE_SHEETS_URL" == "$TEST_URL" ]; then
  echo -e "  ${GREEN}✅ URL retornada corretamente${NC}"
else
  echo -e "  ${RED}❌ URL NÃO está correta${NC}"
fi
echo ""
echo "Estado no Redis:"
echo -e "  ${GREEN}✅ Fila de espera: ${REDIS_QUEUE_LENGTH_AFTER:-0} jobs${NC}"
echo -e "  ${GREEN}✅ Jobs ativos: ${REDIS_ACTIVE_JOBS_AFTER:-0} jobs${NC}"
echo ""

if [ "$GOOGLE_SHEETS_NODE_AFTER" == "$TEST_URL" ] && [ "$API_GOOGLE_SHEETS_URL" == "$TEST_URL" ]; then
  echo -e "${GREEN}🎉🎉🎉 TESTE PASSOU! Tudo funcionando corretamente!${NC}"
  exit 0
else
  echo -e "${RED}💥💥💥 TESTE FALHOU! Há um problema no fluxo de salvamento.${NC}"
  exit 1
fi
