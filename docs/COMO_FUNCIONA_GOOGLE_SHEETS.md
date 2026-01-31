# 📊 Como Funciona o Monitoramento de Google Sheets

## ⚠️ IMPORTANTE: Como o Sistema Funciona

**O sistema NÃO monitora em tempo real!** Ele funciona da seguinte forma:

1. **Execução Periódica**: O workflow é executado em intervalos regulares (configurados via cron)
2. **Verificação Pontual**: A cada execução, o sistema lê a planilha e compara com a última execução
3. **Detecção de Mudanças**: Se houver novas linhas desde a última execução, elas são detectadas
4. **Notificação**: Se novas linhas forem encontradas, as notificações são enviadas

### Exemplo Prático:

```
10:00 - Primeira execução: Lê planilha, encontra 5 linhas, armazena lastRowId = "row-5"
10:05 - Segunda execução: Lê planilha, encontra 7 linhas, detecta 2 novas (row-6, row-7)
       → Envia notificação com as 2 novas linhas
10:10 - Terceira execução: Lê planilha, encontra 7 linhas, nenhuma nova
       → Não envia notificação
10:15 - Quarta execução: Lê planilha, encontra 9 linhas, detecta 2 novas (row-8, row-9)
       → Envia notificação com as 2 novas linhas
```

## 🚀 Como Configurar

### Passo 1: Importar o Template

1. Acesse **"Templates"** no menu
2. Encontre **"Monitorar Google Sheets - Completo"**
3. Clique em **"Importar"**

### Passo 2: Configurar a Planilha

1. Abra o workflow importado
2. Clique no bloco **"Ler Google Sheets"**
3. Configure:
   - **URL da Planilha**: Cole a URL completa do Google Sheets
     - Exemplo: `https://docs.google.com/spreadsheets/d/1ABC123.../edit`
   - **Método**: 
     - `csv` - Para planilhas públicas (mais simples)
     - `api` - Para planilhas privadas (requer API Key do Google)
   - **Range**: `A:Z` (todas as colunas) ou `A1:D100` (específico)

### Passo 3: Configurar Notificações

#### Telegram (Já configurado com credenciais padrão):
- Bot Token: `8247210626:AAHtDum5PnRANA5rQXlXhO76hbxE4FFCsEY`
- Chat ID: `1096616877`
- ✅ Já está configurado e funcionando!

#### Email (Opcional):
- Configure suas credenciais SMTP se quiser receber por email também

### Passo 4: Configurar Agendamento (CRÍTICO!)

**Este é o passo mais importante!** Sem agendamento, o workflow não executará automaticamente.

1. No editor do workflow, clique em **"Config"**
2. Configure:
   - **Tipo de Trigger**: Selecione **"Agendado (executar automaticamente)"**
   - **Preset Rápido**: Escolha um intervalo:
     - `*/5 * * * *` - A cada 5 minutos (recomendado para testes)
     - `*/15 * * * *` - A cada 15 minutos
     - `*/30 * * * *` - A cada 30 minutos
     - `0 * * * *` - A cada hora
   - **Workflow Ativo**: ✅ Marque esta opção
3. Clique em **"💾 Salvar Configurações"**
4. **Salve o workflow** (botão "Salvar" no topo)

### Passo 5: Verificar Worker Engine

O Worker Engine precisa estar rodando para processar os agendamentos:

```bash
cd apps/worker-engine
pnpm dev
```

Você deve ver:
```
📅 Starting Workflow Scheduler...
   Found X scheduled workflows
   ✅ Scheduler started
🚀 Worker Engine started
```

## 📋 Estrutura da Planilha

A planilha deve ter:
- **Primeira linha**: Cabeçalhos (nome das colunas)
- **Linhas seguintes**: Dados

Exemplo:
```
| nome      | email              | time      | status  |
|-----------|--------------------|-----------|---------|
| João      | joao@email.com     | Flamengo  | Ativo   |
| Maria     | maria@email.com    | Corinthians | Ativo |
```

## 🔍 Como Funciona a Detecção

### Primeira Execução:
- Lê todas as linhas da planilha
- Armazena o `lastRowId` (ID da última linha)
- **Não detecta novas linhas** (estabelece baseline)

### Execuções Seguintes:
- Lê todas as linhas novamente
- Compara com o `lastRowId` anterior
- Se houver linhas após o `lastRowId`, marca como **novas**
- Atualiza o `lastRowId` para a última linha atual

### Exemplo de Detecção:

**Execução 1 (10:00):**
```
Planilha tem: [Linha1, Linha2, Linha3]
lastRowId = "row-3"
hasNewData = false (primeira execução)
```

**Execução 2 (10:05) - Adicionou 2 linhas:**
```
Planilha tem: [Linha1, Linha2, Linha3, Linha4, Linha5]
Compara: lastRowId anterior = "row-3"
Novas linhas: [Linha4, Linha5]
hasNewData = true
newRowCount = 2
→ Envia notificação!
```

## 🧪 Teste Manual

Para testar sem agendamento:

1. Execute o workflow manualmente (botão "▶️ Executar")
2. Adicione uma nova linha na planilha
3. Execute novamente manualmente
4. Deve detectar a nova linha e enviar notificação

## 📊 Monitoramento

### Ver Execuções:
1. Acesse **"Execuções"** no menu
2. Veja todas as execuções do workflow
3. Clique em uma execução para ver detalhes

### Ver Resultados:
Na página de detalhes da execução, veja:
- **googleSheets1**: Resultado da leitura
  - `hasNewData`: `true` se houver novas linhas
  - `newRowCount`: Quantidade de novas linhas
  - `rowCount`: Total de linhas
  - `newRows`: Array com as novas linhas detectadas

### Logs:
Na seção **"Timeline de Execução"**, veja:
- `Google Sheets: ✅ X nova(s) linha(s) detectada(s)` - Quando encontra novas linhas
- `Google Sheets: ℹ️ Nenhuma nova linha encontrada` - Quando não há novas linhas

## ⚙️ Configurações Avançadas

### Método API (Planilhas Privadas):

1. Obtenha uma API Key do Google:
   - Acesse: https://console.cloud.google.com/
   - Crie um projeto
   - Ative Google Sheets API
   - Crie uma credencial (API Key)

2. Configure no workflow:
   - Método: `api`
   - API Key: Cole sua API Key
   - Compartilhe a planilha com o email da API Key (se necessário)

### Range Específico:

Se sua planilha tem muitas colunas, use range específico:
- `A1:D100` - Colunas A a D, linhas 1 a 100
- `A:Z` - Todas as colunas, todas as linhas (padrão)

### Sheet Name:

Se sua planilha tem múltiplas abas:
- Deixe vazio para usar a primeira aba
- Ou especifique: `Planilha1`, `Dados`, etc.

## 🐛 Troubleshooting

### Problema: Não detecta novas linhas

**Solução:**
1. Execute manualmente duas vezes
2. Primeira execução estabelece baseline
3. Segunda execução detecta mudanças

### Problema: Workflow não executa automaticamente

**Verifique:**
1. ✅ Worker Engine está rodando?
2. ✅ Workflow está marcado como "Ativo"?
3. ✅ Trigger está configurado como "Agendado"?
4. ✅ Cron expression está correta?

### Problema: Erro ao ler planilha

**Verifique:**
1. URL está correta?
2. Planilha está pública (se usando método CSV)?
3. API Key está correta (se usando método API)?

## 📝 Resumo

1. **Importe o template**
2. **Configure a URL da planilha**
3. **Configure o agendamento (cron)** - CRÍTICO!
4. **Ative o workflow**
5. **Verifique se Worker Engine está rodando**
6. **Aguarde a primeira execução** (estabelece baseline)
7. **Adicione dados na planilha**
8. **Aguarde próxima execução** (detecta e notifica)

**Lembre-se**: O sistema executa periodicamente, não em tempo real. Configure o intervalo de acordo com suas necessidades!
