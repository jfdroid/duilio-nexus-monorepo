/**
 * Script para testar conexão com Ollama e instalar modelo padrão
 * 
 * Uso: node scripts/test-ollama.js [modelo]
 * Exemplo: node scripts/test-ollama.js llama2
 */

import axios from 'axios';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const DEFAULT_MODEL = process.argv[2] || 'llama2';

async function testOllama() {
  console.log('\n🔍 Testando conexão com Ollama...');
  console.log(`   URL: ${OLLAMA_URL}`);
  console.log('');

  try {
    // 1. Testar se Ollama está rodando
    console.log('1️⃣  Verificando se Ollama está rodando...');
    const versionResponse = await axios.get(`${OLLAMA_URL}/api/version`, {
      timeout: 5000,
    });
    console.log(`   ✅ Ollama está rodando!`);
    console.log(`   Versão: ${versionResponse.data.version || 'N/A'}`);
    console.log('');

    // 2. Listar modelos instalados
    console.log('2️⃣  Listando modelos instalados...');
    const tagsResponse = await axios.get(`${OLLAMA_URL}/api/tags`, {
      timeout: 5000,
    });
    const models = tagsResponse.data.models || [];
    console.log(`   Modelos encontrados: ${models.length}`);
    if (models.length > 0) {
      models.forEach((model) => {
        console.log(`   - ${model.name} (${(model.size / 1024 / 1024 / 1024).toFixed(2)} GB)`);
      });
    } else {
      console.log('   ⚠️  Nenhum modelo instalado!');
    }
    console.log('');

    // 3. Verificar se o modelo padrão está instalado
    const hasModel = models.some((m) => m.name.includes(DEFAULT_MODEL));
    
    if (!hasModel) {
      console.log(`3️⃣  Modelo "${DEFAULT_MODEL}" não encontrado.`);
      console.log(`   Instalando modelo "${DEFAULT_MODEL}"...`);
      console.log('   ⏳ Isso pode levar alguns minutos...');
      console.log('');

      // Instalar modelo
      const pullResponse = await axios.post(
        `${OLLAMA_URL}/api/pull`,
        { name: DEFAULT_MODEL },
        {
          timeout: 300000, // 5 minutos
          onDownloadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
              process.stdout.write(`\r   Progresso: ${percent}%`);
            }
          },
        }
      );
      console.log('\n   ✅ Modelo instalado com sucesso!');
      console.log('');
    } else {
      console.log(`3️⃣  Modelo "${DEFAULT_MODEL}" já está instalado!`);
      console.log('');
    }

    // 4. Testar geração de texto
    console.log('4️⃣  Testando geração de texto...');
    const testPrompt = 'Responda apenas: "Ollama está funcionando!"';
    
    const generateResponse = await axios.post(
      `${OLLAMA_URL}/api/generate`,
      {
        model: DEFAULT_MODEL,
        prompt: testPrompt,
        stream: false,
      },
      {
        timeout: 60000, // 1 minuto
      }
    );

    console.log(`   ✅ Teste de geração bem-sucedido!`);
    console.log(`   Resposta: ${generateResponse.data.response.trim()}`);
    console.log('');

    console.log('🎉 Ollama está funcionando perfeitamente!');
    console.log('');
    console.log('📋 Próximos passos:');
    console.log('   1. Crie um workflow no web dashboard');
    console.log('   2. Adicione um nó LLM');
    console.log('   3. Configure o modelo:', DEFAULT_MODEL);
    console.log('   4. Execute o workflow');
    console.log('');

  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNREFUSED') {
        console.error('❌ Erro: Ollama não está rodando!');
        console.error('   Execute: docker compose up -d ollama');
      } else if (error.response) {
        console.error(`❌ Erro HTTP ${error.response.status}:`, error.response.data);
      } else {
        console.error('❌ Erro de conexão:', error.message);
      }
    } else {
      console.error('❌ Erro desconhecido:', error);
    }
    process.exit(1);
  }
}

testOllama();
