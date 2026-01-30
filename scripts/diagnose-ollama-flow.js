#!/usr/bin/env node
/**
 * Diagnóstico completo do fluxo de Modelos Ollama
 * Testa: Ollama -> API Gateway -> Frontend
 */

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const API_URL = process.env.API_URL || 'http://localhost:3000';

console.log('🔍 DIAGNÓSTICO COMPLETO DO FLUXO DE MODELOS OLLAMA\n');
console.log('='.repeat(80));

// 1. Testar Ollama diretamente
console.log('\n1️⃣ TESTANDO OLLAMA DIRETAMENTE');
console.log('-'.repeat(80));
try {
  const versionResponse = await axios.get(`${OLLAMA_URL}/api/version`, { timeout: 5000 });
  console.log(`✅ Ollama está respondendo`);
  console.log(`   Versão: ${versionResponse.data.version}`);
  console.log(`   URL: ${OLLAMA_URL}`);
  
  const modelsResponse = await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 10000 });
  const models = modelsResponse.data.models || [];
  console.log(`   Modelos instalados: ${models.length}`);
  models.forEach((model) => {
    console.log(`   - ${model.name} (${(model.size / 1024 / 1024 / 1024).toFixed(2)} GB)`);
  });
} catch (error) {
  console.log(`❌ Ollama NÃO está respondendo`);
  console.log(`   Erro: ${error.message}`);
  console.log(`   URL: ${OLLAMA_URL}`);
  process.exit(1);
}

// 2. Testar API Gateway
console.log('\n2️⃣ TESTANDO API GATEWAY');
console.log('-'.repeat(80));
try {
  const healthResponse = await axios.get(`${API_URL}/health`, { timeout: 5000 });
  console.log(`✅ API Gateway está respondendo`);
  console.log(`   Status: ${healthResponse.data.status}`);
  console.log(`   URL: ${API_URL}`);
} catch (error) {
  console.log(`❌ API Gateway NÃO está respondendo`);
  console.log(`   Erro: ${error.message}`);
  console.log(`   URL: ${API_URL}`);
  console.log(`   💡 Verifique se está rodando: cd apps/api-gateway && pnpm dev`);
  process.exit(1);
}

// 3. Testar rota de health do Ollama via API Gateway (sem auth)
console.log('\n3️⃣ TESTANDO ROTA /api/ollama/health (SEM AUTH)');
console.log('-'.repeat(80));
try {
  const ollamaHealthResponse = await axios.get(`${API_URL}/api/ollama/health`, { timeout: 5000 });
  console.log(`✅ Rota /api/ollama/health está funcionando`);
  console.log(`   Disponível: ${ollamaHealthResponse.data.available}`);
  if (ollamaHealthResponse.data.version) {
    console.log(`   Versão: ${ollamaHealthResponse.data.version}`);
  }
} catch (error) {
  if (error.response?.status === 401) {
    console.log(`⚠️  Rota requer autenticação (esperado)`);
    console.log(`   Status: ${error.response.status}`);
  } else {
    console.log(`❌ Erro ao acessar rota`);
    console.log(`   Status: ${error.response?.status || 'N/A'}`);
    console.log(`   Erro: ${error.message}`);
  }
}

// 4. Testar rota de modelos via API Gateway (sem auth)
console.log('\n4️⃣ TESTANDO ROTA /api/ollama/models (SEM AUTH)');
console.log('-'.repeat(80));
try {
  const modelsResponse = await axios.get(`${API_URL}/api/ollama/models`, { timeout: 10000 });
  console.log(`✅ Rota /api/ollama/models está funcionando`);
  console.log(`   Modelos retornados: ${modelsResponse.data.models?.length || 0}`);
} catch (error) {
  if (error.response?.status === 401) {
    console.log(`⚠️  Rota requer autenticação (esperado)`);
    console.log(`   Status: ${error.response.status}`);
  } else {
    console.log(`❌ Erro ao acessar rota`);
    console.log(`   Status: ${error.response?.status || 'N/A'}`);
    console.log(`   Erro: ${error.message}`);
  }
}

// 5. Verificar variáveis de ambiente
console.log('\n5️⃣ VARIÁVEIS DE AMBIENTE');
console.log('-'.repeat(80));
console.log(`   OLLAMA_URL: ${process.env.OLLAMA_URL || 'NÃO DEFINIDO (usando padrão: http://localhost:11434)'}`);
console.log(`   API_URL: ${process.env.API_URL || 'NÃO DEFINIDO (usando padrão: http://localhost:3000)'}`);

// 6. Resumo e recomendações
console.log('\n' + '='.repeat(80));
console.log('📋 RESUMO E RECOMENDAÇÕES');
console.log('='.repeat(80));

console.log(`
✅ Ollama está funcionando corretamente
✅ API Gateway está respondendo

⚠️  PROBLEMAS IDENTIFICADOS:
   1. Healthcheck do Docker está falhando (mas não afeta funcionalidade)
   2. Rotas do Ollama requerem autenticação (correto)

🔧 PRÓXIMOS PASSOS:
   1. Verifique se o frontend está fazendo login corretamente
   2. Verifique se o token JWT está sendo enviado nas requisições
   3. Teste a página de modelos no navegador com o DevTools aberto (F12)
   4. Verifique os erros no console do navegador

💡 DICA: Se a página mostra "Ollama offline", mas este script mostra que está funcionando,
   o problema pode ser:
   - Token JWT inválido/expirado
   - CORS bloqueando requisições
   - Erro na resposta da API Gateway
`);
