#!/bin/bash

# Script para criar instâncias na Evolution API
# Suporta: WhatsApp, Telegram, Discord, SMS

set -e

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Função de ajuda
show_help() {
    echo "📖 Uso: $0 <canal> <nome-da-instancia>"
    echo ""
    echo "Canais suportados:"
    echo "  ${GREEN}whatsapp${NC}  - WhatsApp (via Baileys)"
    echo "  ${CYAN}telegram${NC}  - Telegram Bot"
    echo "  ${BLUE}discord${NC}   - Discord Bot"
    echo "  ${YELLOW}sms${NC}      - SMS (requer configuração adicional)"
    echo ""
    echo "Exemplos:"
    echo "  $0 whatsapp default"
    echo "  $0 telegram meu-bot"
    echo "  $0 discord discord-bot"
    echo "  $0 sms sms-instance"
    echo ""
    exit 1
}

# Verificar argumentos
if [ $# -lt 2 ]; then
    echo -e "${RED}❌ Erro: Faltam argumentos${NC}"
    echo ""
    show_help
fi

CHANNEL=$1
INSTANCE_NAME=$2

# Validar canal
case $CHANNEL in
    whatsapp|telegram|discord|sms)
        ;;
    *)
        echo -e "${RED}❌ Canal inválido: $CHANNEL${NC}"
        echo ""
        show_help
        ;;
esac

# Configurações
EVOLUTION_URL="${EVOLUTION_URL:-http://localhost:8080}"
API_KEY="${EVOLUTION_API_KEY:-evolution_api_key_change_in_production}"

echo "🚀 Criando instância $CHANNEL na Evolution API..."
echo ""

echo "📋 Configurações:"
echo "   URL: $EVOLUTION_URL"
echo "   Canal: $CHANNEL"
echo "   Nome da Instância: $INSTANCE_NAME"
echo "   API Key: ${API_KEY:0:10}..."
echo ""

# Verificar se Evolution API está rodando
echo "🔍 Verificando se Evolution API está rodando..."
if ! curl -s "$EVOLUTION_URL" > /dev/null 2>&1; then
    echo -e "${RED}❌ Evolution API não está respondendo em $EVOLUTION_URL${NC}"
    echo "   Execute: docker-compose up -d evolution-api"
    exit 1
fi
echo -e "${GREEN}✅ Evolution API está rodando${NC}"
echo ""

# Preparar payload baseado no canal
case $CHANNEL in
    whatsapp)
        echo "📱 Criando instância WhatsApp..."
        PAYLOAD="{
            \"instanceName\": \"$INSTANCE_NAME\",
            \"token\": \"$INSTANCE_NAME\",
            \"qrcode\": true,
            \"integration\": \"WHATSAPP-BAILEYS\"
        }"
        SUCCESS_MSG="✅ Instância WhatsApp criada com sucesso!"
        NEXT_STEPS="   1. Acesse: ${BLUE}$EVOLUTION_URL/instance/connect/$INSTANCE_NAME${NC}
   2. Escaneie o QR Code com seu WhatsApp
   3. Use o nome '$INSTANCE_NAME' no DuilioBot (Canal: WhatsApp)"
        ;;
    
    telegram)
        echo "📱 Criando instância Telegram..."
        PAYLOAD="{
            \"instanceName\": \"$INSTANCE_NAME\",
            \"token\": \"$INSTANCE_NAME\",
            \"integration\": \"TELEGRAM\"
        }"
        SUCCESS_MSG="✅ Instância Telegram criada com sucesso!"
        NEXT_STEPS="   1. Configure o Bot Token do Telegram na instância
   2. Acesse: ${BLUE}$EVOLUTION_URL/manager${NC} para configurar
   3. Use o nome '$INSTANCE_NAME' no DuilioBot (Canal: Telegram)
   
   ${YELLOW}⚠️  Nota: Você precisará do Bot Token do @BotFather no Telegram${NC}"
        ;;
    
    discord)
        echo "📱 Criando instância Discord..."
        PAYLOAD="{
            \"instanceName\": \"$INSTANCE_NAME\",
            \"token\": \"$INSTANCE_NAME\",
            \"integration\": \"DISCORD\"
        }"
        SUCCESS_MSG="✅ Instância Discord criada com sucesso!"
        NEXT_STEPS="   1. Configure o Bot Token do Discord na instância
   2. Acesse: ${BLUE}$EVOLUTION_URL/manager${NC} para configurar
   3. Use o nome '$INSTANCE_NAME' no DuilioBot (Canal: Discord)
   
   ${YELLOW}⚠️  Nota: Você precisará criar um Bot no Discord Developer Portal${NC}"
        ;;
    
    sms)
        echo "📱 Criando instância SMS..."
        PAYLOAD="{
            \"instanceName\": \"$INSTANCE_NAME\",
            \"token\": \"$INSTANCE_NAME\",
            \"integration\": \"SMS\"
        }"
        SUCCESS_MSG="✅ Instância SMS criada com sucesso!"
        NEXT_STEPS="   1. Configure o provedor SMS na instância
   2. Acesse: ${BLUE}$EVOLUTION_URL/manager${NC} para configurar
   3. Use o nome '$INSTANCE_NAME' no DuilioBot (Canal: SMS)
   
   ${YELLOW}⚠️  Nota: SMS requer configuração de provedor (Twilio, etc.)${NC}"
        ;;
esac

# Criar instância
RESPONSE=$(curl -s -X POST \
  "$EVOLUTION_URL/instance/create" \
  -H "Content-Type: application/json" \
  -H "apikey: $API_KEY" \
  -d "$PAYLOAD")

echo "Resposta: $RESPONSE"
echo ""

# Verificar se foi criada com sucesso
if echo "$RESPONSE" | grep -q "\"status\":200" || echo "$RESPONSE" | grep -q "created" || echo "$RESPONSE" | grep -q "success"; then
    echo -e "${GREEN}$SUCCESS_MSG${NC}"
    echo ""
    
    # Para WhatsApp, tentar conectar e obter QR Code
    if [ "$CHANNEL" = "whatsapp" ]; then
        echo "🔗 Conectando instância para gerar QR Code..."
        sleep 2
        
        # Tentar conectar a instância (isso gera o QR Code)
        CONNECT_RESPONSE=$(curl -s -X GET \
          "$EVOLUTION_URL/instance/connect/$INSTANCE_NAME" \
          -H "apikey: $API_KEY")
        
        # Verificar estado da conexão
        STATE_RESPONSE=$(curl -s -X GET \
          "$EVOLUTION_URL/instance/connectionState/$INSTANCE_NAME" \
          -H "apikey: $API_KEY")
        
        echo ""
        echo -e "${CYAN}📱 QR CODE DISPONÍVEL!${NC}"
        echo ""
        echo "Para ver o QR Code, acesse:"
        echo -e "   ${BLUE}$EVOLUTION_URL/manager/instance/$INSTANCE_NAME/dashboard${NC}"
        echo ""
        echo "Ou use o link direto da interface:"
        echo -e "   ${BLUE}$EVOLUTION_URL/manager${NC}"
        echo ""
        echo "📋 Instruções:"
        echo "   1. Abra o link acima no navegador"
        echo "   2. Você verá o QR Code na tela"
        echo "   3. Abra o WhatsApp no celular"
        echo "   4. Vá em: Configurações → Aparelhos conectados → Conectar um aparelho"
        echo "   5. Escaneie o QR Code"
        echo ""
    fi
    
    echo "📱 Próximos passos:"
    echo -e "$NEXT_STEPS"
    echo ""
    echo "💡 Interface web completa: ${BLUE}$EVOLUTION_URL/manager${NC}"
else
    echo -e "${YELLOW}⚠️  Resposta inesperada. Verifique os logs:${NC}"
    echo "   docker-compose logs evolution-api"
    echo ""
    echo "💡 Tente criar manualmente via interface web:"
    echo "   ${BLUE}$EVOLUTION_URL/manager${NC}"
    echo ""
    echo "Resposta completa:"
    echo "$RESPONSE" | jq . 2>/dev/null || echo "$RESPONSE"
fi
