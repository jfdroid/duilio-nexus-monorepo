# 📊 Monitoramento de Google Sheets - Guia Completo

## Como Funciona a Detecção de Novas Linhas

O workflow de monitoramento do Google Sheets funciona da seguinte forma:

### 1. **Mecanismo de Detecção**

O `GoogleSheetsNode` detecta novas linhas comparando o estado atual da planilha com o estado anterior:

1. **Primeira Execução**: 
   - Lê todas as linhas da planilha
   - Armazena o `lastRowId` (ID da última linha)
   - **Não detecta novas linhas** (primeira execução serve como baseline)

2. **Execuções Subsequentes**:
   - Lê todas as linhas novamente
   - Compara com o `lastRowId` armazenado
   - Se encontrar linhas após o `lastRowId`, marca como **novas linhas**
   - Atualiza o `lastRowId` para a última linha atual

### 2. **Fluxo do Workflow**

```
┌─────────┐
│  Start  │
└────┬────┘
     │
     ▼
┌──────────────────┐
│ Ler Google Sheets│ ← Lê planilha e detecta novas linhas
└────┬─────────────┘
     │
     ▼
┌──────────────────┐
│ Tem Novos Dados? │ ← Verifica hasNewData === true
└────┬─────────────┘
     │
     ├─ Sim ──────────────────┐
     │                        │
     ▼                        ▼
┌──────────────────┐  ┌──────────────┐
│ Formatar Mensagem │  │ (Não faz nada)│
└────┬──────────────┘  └──────────────┘
     │
     ▼
┌──────────────────┐
│ Enviar Telegram  │
└──────────────────┘
```

### 3. **Como Monitorar o Funcionamento**

#### A. **Via Interface Web (Execuções)**

1. Acesse a página **"Execuções"** no dashboard
2. Clique em uma execução específica
3. Veja a seção **"Timeline de Execução"** com todos os logs
4. Procure por logs do tipo `Google Sheets: ✅ X nova(s) linha(s) detectada(s)`

#### B. **Via Logs do Worker Engine**

O Worker Engine imprime logs detalhados no terminal:

```bash
cd apps/worker-engine
pnpm dev
```

Você verá logs como:
```
🔄 Executing node: googleSheets1 (googleSheets)
   ✅ Node executed successfully
   📊 Result success: true
```

#### C. **Via Resultados da Execução**

Na página de detalhes da execução, veja a seção **"Resultados por Bloco"**:

- **googleSheets1**: Mostra `hasNewData`, `newRowCount`, `rowCount`, etc.
- **detectionInfo**: Informações sobre como a detecção foi feita

### 4. **Agendamento Automático (Cron)**

Para monitorar continuamente, você precisa agendar o workflow:

```typescript
// Exemplo: Executar a cada 5 minutos
scheduleCron: "*/5 * * * *"

// Exemplo: Executar a cada hora
scheduleCron: "0 * * * *"

// Exemplo: Executar a cada 30 minutos
scheduleCron: "*/30 * * * *"
```

**Como configurar:**
1. Edite o workflow
2. Configure o campo **"Agendamento (Cron)"**
3. Salve o workflow
4. O sistema executará automaticamente conforme o cron configurado

### 5. **Informações de Monitoramento Disponíveis**

Cada execução do Google Sheets Node agora inclui:

```json
{
  "rows": [...],           // Todas as linhas da planilha
  "newRows": [...],        // Apenas as novas linhas detectadas
  "rowCount": 10,          // Total de linhas
  "newRowCount": 2,        // Quantidade de novas linhas
  "hasNewData": true,      // Boolean: tem novas linhas?
  "headers": [...],        // Cabeçalhos da planilha
  "lastRowId": "row-10",    // ID da última linha (para próxima execução)
  "detectionInfo": {       // Informações de detecção
    "previousLastRowId": "row-8",
    "currentTotalRows": 10,
    "newRowsDetected": 2,
    "detectionMethod": "comparison"
  }
}
```

### 6. **Logs Detalhados**

O sistema agora registra logs específicos para monitoramento:

- **✅ X nova(s) linha(s) detectada(s)**: Quando novas linhas são encontradas
- **ℹ️ Nenhuma nova linha encontrada**: Quando não há novas linhas
- **Metadata completo**: URL da planilha, contagens, IDs, método de detecção

### 7. **Troubleshooting**

#### Problema: Não detecta novas linhas

**Possíveis causas:**
1. **Primeira execução**: Na primeira vez, não há `lastRowId`, então não detecta novas linhas
2. **lastRowId não está sendo persistido**: Verifique se o workflow está salvando o estado
3. **Planilha não está sendo atualizada**: Verifique se realmente há novas linhas

**Solução:**
- Execute o workflow manualmente duas vezes
- Na primeira execução, ele estabelece o baseline
- Na segunda execução, ele detecta as novas linhas

#### Problema: Detecta todas as linhas como novas

**Causa**: O `lastRowId` anterior não foi encontrado na planilha atual

**Solução**: Isso é normal na primeira execução ou se a planilha foi resetada

### 8. **Exemplo de Uso**

1. **Configurar o workflow**:
   - URL da planilha: `https://docs.google.com/spreadsheets/d/SEU_ID/edit`
   - Método: `csv` (para planilhas públicas) ou `api` (com API key)
   - Range: `A:Z` (todas as colunas)

2. **Agendar execução**:
   - Cron: `*/5 * * * *` (a cada 5 minutos)

3. **Monitorar**:
   - Acesse "Execuções" no dashboard
   - Veja os logs de cada execução
   - Verifique se novas linhas foram detectadas

4. **Receber notificações**:
   - Quando novas linhas forem detectadas, o workflow envia Telegram/Email/WhatsApp automaticamente

## 📝 Notas Importantes

- **Primeira execução**: Sempre retorna `hasNewData: false` (estabelece baseline)
- **Persistência**: O `lastRowId` é armazenado no resultado do node e usado na próxima execução
- **Performance**: Para planilhas grandes, considere usar range específico (ex: `A1:Z100`)
- **API Key**: Para planilhas privadas, use método `api` com API key do Google
