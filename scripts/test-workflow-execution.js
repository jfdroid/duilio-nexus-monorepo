#!/usr/bin/env node

/**
 * Teste de Execução Real de Workflows
 * 
 * Cria e executa workflows completos para validar que tudo funciona
 */

const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:3000';
const TEST_EMAIL = `test-exec-${Date.now()}@example.com`;
const TEST_PASSWORD = 'test123456';

let authToken = null;

async function makeRequest(method, endpoint, data = null, token = null) {
  try {
    const config = {
      method,
      url: `${API_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      ...(data && { data }),
    };

    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500,
    };
  }
}

async function authenticate() {
  const registerResult = await makeRequest('POST', '/api/auth/register', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    name: 'Test Execution User',
  });

  if (!registerResult.success) {
    console.error('❌ Falha ao registrar:', registerResult.error);
    return false;
  }

  authToken = registerResult.data.token;
  return true;
}

async function testConditionWithTemplate() {
  console.log('\n🧪 Testando Condition com Template Interpolation...\n');

  // Criar workflow com condition usando template
  const workflow = {
    name: 'Test Condition Template',
    description: 'Testa condition com {{variable}}',
    nodesJson: [
      {
        id: 'start1',
        type: 'start',
        position: { x: 100, y: 200 },
        data: { label: 'Início' },
      },
      {
        id: 'httpRequest1',
        type: 'http',
        position: { x: 300, y: 200 },
        data: {
          label: 'Requisição Web',
          method: 'GET',
          url: 'https://httpbin.org/json',
        },
      },
      {
        id: 'condition1',
        type: 'condition',
        position: { x: 500, y: 200 },
        data: {
          label: 'Condição',
          condition: '{{httpRequest1.status}} === 200',
        },
      },
    ],
    edgesJson: [
      { id: 'e1', source: 'start1', target: 'httpRequest1' },
      { id: 'e2', source: 'httpRequest1', target: 'condition1' },
    ],
    triggerType: 'manual',
  };

  const createResult = await makeRequest('POST', '/api/workflows', workflow, authToken);
  
  if (!createResult.success) {
    console.error('❌ Falha ao criar workflow:', createResult.error);
    return false;
  }

  console.log('✅ Workflow criado:', createResult.data.workflow.id);

  // Executar workflow
  const executeResult = await makeRequest(
    'POST',
    `/api/workflows/${createResult.data.workflow.id}/execute`,
    { inputData: {} },
    authToken
  );

  if (!executeResult.success) {
    console.error('❌ Falha ao executar workflow:', executeResult.error);
    return false;
  }

  console.log('✅ Workflow executado:', executeResult.data.execution.id);

  // Aguardar processamento
  await new Promise(resolve => setTimeout(resolve, 3000));

  // Verificar status
  const executionResult = await makeRequest(
    'GET',
    `/api/executions/${executeResult.data.execution.id}`,
    null,
    authToken
  );

  if (executionResult.success) {
    const exec = executionResult.data.execution;
    console.log(`\n📊 Status: ${exec.status}`);
    
    if (exec.status === 'COMPLETED') {
      console.log('✅ Workflow executado com sucesso!');
      return true;
    } else if (exec.status === 'FAILED') {
      console.error('❌ Workflow falhou');
      if (exec.errorMessage) {
        console.error('   Erro:', exec.errorMessage);
      }
      return false;
    }
  }

  return false;
}

async function main() {
  console.log('='.repeat(80));
  console.log('🧪 TESTE DE EXECUÇÃO REAL DE WORKFLOWS');
  console.log('='.repeat(80));

  if (!(await authenticate())) {
    process.exit(1);
  }

  const results = [];

  // Teste 1: Condition com template
  try {
    const result = await testConditionWithTemplate();
    results.push({ name: 'Condition com Template', success: result });
  } catch (error) {
    console.error('❌ Erro:', error.message);
    results.push({ name: 'Condition com Template', success: false, error: error.message });
  }

  // Resumo
  console.log('\n' + '='.repeat(80));
  console.log('📊 RESUMO');
  console.log('='.repeat(80));

  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  console.log(`\n✅ Passou: ${passed}/${results.length}`);
  console.log(`❌ Falhou: ${failed}/${results.length}\n`);

  for (const result of results) {
    const icon = result.success ? '✅' : '❌';
    console.log(`${icon} ${result.name}`);
    if (result.error) {
      console.log(`   Erro: ${result.error}`);
    }
  }

  process.exit(failed > 0 ? 1 : 0);
}

main().catch(error => {
  console.error('Erro fatal:', error);
  process.exit(1);
});
