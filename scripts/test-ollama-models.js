#!/usr/bin/env node

/**
 * Script para testar diferentes modelos Ollama e comparar resultados
 * Demonstra como modelos podem ser complementares
 */

const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

async function testModel(modelName, prompt) {
  try {
    console.log(`\n🧪 Testando ${modelName}...`);
    const start = Date.now();
    
    const response = await axios.post(
      `${OLLAMA_URL}/api/generate`,
      {
        model: modelName,
        prompt,
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 100,
        },
      },
      { timeout: 60000 }
    );
    
    const duration = Date.now() - start;
    const answer = response.data.response.trim();
    
    console.log(`   ✅ Resposta (${duration}ms):`);
    console.log(`   ${answer.substring(0, 200)}${answer.length > 200 ? '...' : ''}`);
    
    return { model: modelName, answer, duration, success: true };
  } catch (error) {
    console.error(`   ❌ Erro: ${error.message}`);
    return { model: modelName, error: error.message, success: false };
  }
}

async function main() {
  console.log('🚀 Testando modelos Ollama instalados...\n');
  
  // Listar modelos instalados
  try {
    const modelsResponse = await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 5000 });
    const installedModels = (modelsResponse.data.models || []).map(m => m.name);
    
    if (installedModels.length === 0) {
      console.log('❌ Nenhum modelo instalado!');
      console.log('   Execute: docker exec nexus-ollama ollama pull llama2');
      process.exit(1);
    }
    
    console.log(`📦 Modelos instalados: ${installedModels.join(', ')}\n`);
    
    // Teste 1: Análise de texto (Mistral geralmente é melhor)
    console.log('='.repeat(60));
    console.log('TESTE 1: Análise de Sentimento');
    console.log('='.repeat(60));
    const sentimentPrompt = 'Analise o sentimento desta frase: "Estou muito feliz com os resultados do projeto!"';
    
    for (const model of installedModels) {
      await testModel(model, sentimentPrompt);
    }
    
    // Teste 2: Geração de código (Llama2 geralmente é melhor)
    console.log('\n' + '='.repeat(60));
    console.log('TESTE 2: Geração de Código');
    console.log('='.repeat(60));
    const codePrompt = 'Escreva uma função JavaScript que calcula a média de um array de números.';
    
    for (const model of installedModels) {
      await testModel(model, codePrompt);
    }
    
    // Teste 3: Resposta criativa (depende do modelo)
    console.log('\n' + '='.repeat(60));
    console.log('TESTE 3: Resposta Criativa');
    console.log('='.repeat(60));
    const creativePrompt = 'Explique o que é automação de workflows de forma criativa e divertida.';
    
    for (const model of installedModels) {
      await testModel(model, creativePrompt);
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ Testes concluídos!');
    console.log('='.repeat(60));
    console.log('\n💡 Dica: Use modelos diferentes para tarefas diferentes:');
    console.log('   - Mistral: Melhor para análise, raciocínio, tarefas gerais');
    console.log('   - Llama2: Melhor para código, instruções técnicas');
    console.log('   - Gemma: Leve e rápido, bom para tarefas simples');
    console.log('   - Phi3: Muito eficiente para seu tamanho');
    console.log('\n🔄 Em workflows, você pode usar múltiplos modelos:');
    console.log('   1. Mistral analisa dados → 2. Llama2 gera código → 3. Mistral revisa');
    
  } catch (error) {
    console.error('❌ Erro ao conectar com Ollama:', error.message);
    console.log('\n💡 Verifique se o Ollama está rodando:');
    console.log('   docker ps | grep ollama');
    process.exit(1);
  }
}

main().catch(console.error);
