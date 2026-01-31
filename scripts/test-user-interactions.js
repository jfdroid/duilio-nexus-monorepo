#!/usr/bin/env node

/**
 * Script de Teste Completo - Interações Padrão dos Usuários
 * 
 * Testa:
 * - Autenticação (login/register)
 * - Criação de workflows
 * - Uso de templates
 * - Execução de workflows
 * - Diferentes tipos de nodes
 * - Condições e loops
 * - Webhooks
 * 
 * Uso: node scripts/test-user-interactions.js
 */

const axios = require('axios');

// Configuração
const API_URL = process.env.API_URL || 'http://localhost:3000';
const TEST_EMAIL = `test-${Date.now()}@example.com`;
const TEST_PASSWORD = 'test123456';
const TEST_NAME = 'Test User';

// Cores para output (sem dependência externa)
const colors = {
  blue: (str) => `\x1b[34m${str}\x1b[0m`,
  green: (str) => `\x1b[32m${str}\x1b[0m`,
  red: (str) => `\x1b[31m${str}\x1b[0m`,
  yellow: (str) => `\x1b[33m${str}\x1b[0m`,
  cyan: (str) => `\x1b[36m${str}\x1b[0m`,
  bold: (str) => `\x1b[1m${str}\x1b[0m`,
};

const log = {
  info: (msg) => console.log(colors.blue(`ℹ️  ${msg}`)),
  success: (msg) => console.log(colors.green(`✅ ${msg}`)),
  error: (msg) => console.log(colors.red(`❌ ${msg}`)),
  warning: (msg) => console.log(colors.yellow(`⚠️  ${msg}`)),
  section: (msg) => console.log(colors.cyan(`\n${'='.repeat(80)}\n📋 ${msg}\n${'='.repeat(80)}`)),
};

// Estado global
let authToken = null;
let userId = null;
let createdWorkflows = [];

// ============================================================================
// HELPERS
// ============================================================================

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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ============================================================================
// TESTE 1: AUTENTICAÇÃO
// ============================================================================

async function testAuthentication() {
  log.section('TESTE 1: Autenticação');

  // 1.1 Registrar usuário
  log.info('Registrando novo usuário...');
  const registerResult = await makeRequest('POST', '/api/auth/register', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    name: TEST_NAME,
  });

  if (!registerResult.success) {
    log.error(`Falha ao registrar: ${JSON.stringify(registerResult.error)}`);
    return false;
  }

  log.success(`Usuário registrado: ${registerResult.data.user.email}`);
  authToken = registerResult.data.token;
  userId = registerResult.data.user.id;

  // 1.2 Login
  log.info('Fazendo login...');
  const loginResult = await makeRequest('POST', '/api/auth/login', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  });

  if (!loginResult.success) {
    log.error(`Falha ao fazer login: ${JSON.stringify(loginResult.error)}`);
    return false;
  }

  log.success(`Login realizado com sucesso`);
  authToken = loginResult.data.token;

  return true;
}

// ============================================================================
// TESTE 2: CRIAÇÃO DE WORKFLOWS BÁSICOS
// ============================================================================

async function testCreateBasicWorkflows() {
  log.section('TESTE 2: Criação de Workflows Básicos');

  const workflows = [
    {
      name: 'Workflow Simples - HTTP',
      description: 'Workflow básico com um nó HTTP',
      nodes: [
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
            url: 'https://api.github.com/users/octocat',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
      ],
    },
    {
      name: 'Workflow com Condição',
      description: 'Workflow com nó de condição usando camelCase',
      nodes: [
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
            url: 'https://httpbin.org/status/200',
          },
        },
        {
          id: 'condition1',
          type: 'condition',
          position: { x: 500, y: 200 },
          data: {
            label: 'Condição',
            condition: 'httpRequest1.status === 200',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'condition1' },
      ],
    },
    {
      name: 'Workflow com LLM',
      description: 'Workflow usando LLM para processar texto',
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 200 },
          data: { label: 'Início' },
        },
        {
          id: 'llm1',
          type: 'llm',
          position: { x: 300, y: 200 },
          data: {
            label: 'Inteligência Artificial',
            model: 'llama2',
            prompt: 'Resuma o seguinte texto em uma frase: {{input.text}}',
            temperature: 0.7,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'llm1' },
      ],
    },
  ];

  for (const workflowData of workflows) {
    log.info(`Criando workflow: ${workflowData.name}...`);

    const result = await makeRequest(
      'POST',
      '/api/workflows',
      {
        name: workflowData.name,
        description: workflowData.description,
        nodesJson: workflowData.nodes,
        edgesJson: workflowData.edges,
        triggerType: 'manual',
      },
      authToken
    );

    if (!result.success) {
      log.error(`Falha ao criar workflow: ${JSON.stringify(result.error)}`);
      continue;
    }

    log.success(`Workflow criado: ${result.data.workflow.id}`);
    createdWorkflows.push(result.data.workflow.id);
  }

  return createdWorkflows.length > 0;
}

// ============================================================================
// TESTE 3: LISTAR E OBTER WORKFLOWS
// ============================================================================

async function testListAndGetWorkflows() {
  log.section('TESTE 3: Listar e Obter Workflows');

  // 3.1 Listar todos os workflows
  log.info('Listando todos os workflows...');
  const listResult = await makeRequest('GET', '/api/workflows', null, authToken);

  if (!listResult.success) {
    log.error(`Falha ao listar workflows: ${JSON.stringify(listResult.error)}`);
    return false;
  }

  log.success(`Encontrados ${listResult.data.workflows.length} workflows`);

  // 3.2 Obter workflow específico
  if (createdWorkflows.length > 0) {
    const workflowId = createdWorkflows[0];
    log.info(`Obtendo workflow: ${workflowId}...`);

    const getResult = await makeRequest(
      'GET',
      `/api/workflows/${workflowId}`,
      null,
      authToken
    );

    if (!getResult.success) {
      log.error(`Falha ao obter workflow: ${JSON.stringify(getResult.error)}`);
      return false;
    }

    log.success(`Workflow obtido: ${getResult.data.workflow.name}`);
    log.info(`  - Nodes: ${getResult.data.workflow.nodesJson?.length || 0}`);
    log.info(`  - Edges: ${getResult.data.workflow.edgesJson?.length || 0}`);
  }

  return true;
}

// ============================================================================
// TESTE 4: ATUALIZAR WORKFLOW
// ============================================================================

async function testUpdateWorkflow() {
  log.section('TESTE 4: Atualizar Workflow');

  if (createdWorkflows.length === 0) {
    log.warning('Nenhum workflow criado, pulando teste de atualização');
    return true;
  }

  const workflowId = createdWorkflows[0];
  log.info(`Atualizando workflow: ${workflowId}...`);

  const result = await makeRequest(
    'PATCH',
    `/api/workflows/${workflowId}`,
    {
      name: 'Workflow Atualizado',
      description: 'Descrição atualizada do workflow',
    },
    authToken
  );

  if (!result.success) {
    log.error(`Falha ao atualizar workflow: ${JSON.stringify(result.error)}`);
    return false;
  }

  log.success(`Workflow atualizado com sucesso`);

  return true;
}

// ============================================================================
// TESTE 5: EXECUTAR WORKFLOW
// ============================================================================

async function testExecuteWorkflow() {
  log.section('TESTE 5: Executar Workflow');

  if (createdWorkflows.length === 0) {
    log.warning('Nenhum workflow criado, pulando teste de execução');
    return true;
  }

  const workflowId = createdWorkflows[0];
  log.info(`Executando workflow: ${workflowId}...`);

  const result = await makeRequest(
    'POST',
    `/api/workflows/${workflowId}/execute`,
    {
      inputData: {
        text: 'Este é um texto de teste para processamento',
      },
    },
    authToken
  );

  if (!result.success) {
    log.error(`Falha ao executar workflow: ${JSON.stringify(result.error)}`);
    return false;
  }

  log.success(`Workflow executado: ${result.data.execution.id}`);
  log.info(`  - Status: ${result.data.execution.status}`);
  log.info(`  - Execution ID: ${result.data.execution.id}`);

  // Aguardar um pouco para a execução processar
  log.info('Aguardando processamento...');
  await sleep(2000);

  // Verificar status da execução
  const executionId = result.data.execution.id;
  const executionResult = await makeRequest(
    'GET',
    `/api/executions/${executionId}`,
    null,
    authToken
  );

  if (executionResult.success) {
    log.info(`Status da execução: ${executionResult.data.execution.status}`);
  }

  return true;
}

// ============================================================================
// TESTE 6: WORKFLOW COM CONDITION (NOVO PADRÃO CAMELCASE)
// ============================================================================

async function testConditionWorkflow() {
  log.section('TESTE 6: Workflow com Condition (CamelCase)');

  log.info('Criando workflow com condition usando camelCase...');

  const workflowData = {
    name: 'Workflow Condition CamelCase',
    description: 'Testa o novo padrão camelCase em condições',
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
          condition: 'httpRequest1.status === 200 && httpRequest1.data !== undefined',
        },
      },
    ],
    edgesJson: [
      { id: 'e1', source: 'start1', target: 'httpRequest1' },
      { id: 'e2', source: 'httpRequest1', target: 'condition1' },
    ],
  };

  const result = await makeRequest(
    'POST',
    '/api/workflows',
    {
      ...workflowData,
      triggerType: 'manual',
    },
    authToken
  );

  if (!result.success) {
    log.error(`Falha ao criar workflow: ${JSON.stringify(result.error)}`);
    return false;
  }

  log.success(`Workflow criado: ${result.data.workflow.id}`);
  createdWorkflows.push(result.data.workflow.id);

  // Executar o workflow
  log.info('Executando workflow com condition...');
  const executeResult = await makeRequest(
    'POST',
    `/api/workflows/${result.data.workflow.id}/execute`,
    { inputData: {} },
    authToken
  );

  if (executeResult.success) {
    log.success(`Workflow executado: ${executeResult.data.execution.id}`);
  } else {
    log.warning(`Falha ao executar: ${JSON.stringify(executeResult.error)}`);
  }

  return true;
}

// ============================================================================
// TESTE 7: WORKFLOW COM LOOP
// ============================================================================

async function testLoopWorkflow() {
  log.section('TESTE 7: Workflow com Loop');

  log.info('Criando workflow com loop...');

  const workflowData = {
    name: 'Workflow com Loop',
    description: 'Workflow que itera sobre um array',
    nodesJson: [
      {
        id: 'start1',
        type: 'start',
        position: { x: 100, y: 200 },
        data: { label: 'Início' },
      },
      {
        id: 'loop1',
        type: 'loop',
        position: { x: 300, y: 200 },
        data: {
          label: 'Loop',
          arraySource: 'input.items',
          itemVariable: 'item',
        },
      },
      {
        id: 'httpRequest1',
        type: 'http',
        position: { x: 500, y: 200 },
        data: {
          label: 'Processar Item',
          method: 'POST',
          url: 'https://httpbin.org/post',
          body: '{{item}}',
        },
      },
    ],
    edgesJson: [
      { id: 'e1', source: 'start1', target: 'loop1' },
      { id: 'e2', source: 'loop1', target: 'httpRequest1' },
    ],
  };

  const result = await makeRequest(
    'POST',
    '/api/workflows',
    {
      ...workflowData,
      triggerType: 'manual',
    },
    authToken
  );

  if (!result.success) {
    log.error(`Falha ao criar workflow: ${JSON.stringify(result.error)}`);
    return false;
  }

  log.success(`Workflow criado: ${result.data.workflow.id}`);
  createdWorkflows.push(result.data.workflow.id);

  // Executar com dados de teste
  log.info('Executando workflow com loop...');
  const executeResult = await makeRequest(
    'POST',
    `/api/workflows/${result.data.workflow.id}/execute`,
    {
      inputData: {
        items: [
          { id: 1, name: 'Item 1' },
          { id: 2, name: 'Item 2' },
          { id: 3, name: 'Item 3' },
        ],
      },
    },
    authToken
  );

  if (executeResult.success) {
    log.success(`Workflow executado: ${executeResult.data.execution.id}`);
  }

  return true;
}

// ============================================================================
// TESTE 8: WORKFLOW COM WEBHOOK
// ============================================================================

async function testWebhookWorkflow() {
  log.section('TESTE 8: Workflow com Webhook');

  log.info('Criando workflow com webhook...');

  const workflowData = {
    name: 'Workflow Webhook',
    description: 'Workflow acionado via webhook',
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
          label: 'Processar Webhook',
          method: 'POST',
          url: 'https://httpbin.org/post',
          body: '{{input}}',
        },
      },
    ],
    edgesJson: [
      { id: 'e1', source: 'start1', target: 'httpRequest1' },
    ],
    triggerType: 'webhook',
    webhookPath: `webhook-test-${Date.now()}`,
  };

  const result = await makeRequest(
    'POST',
    '/api/workflows',
    workflowData,
    authToken
  );

  if (!result.success) {
    log.error(`Falha ao criar workflow: ${JSON.stringify(result.error)}`);
    return false;
  }

  log.success(`Workflow criado: ${result.data.workflow.id}`);
  log.info(`  - Webhook Path: ${result.data.workflow.webhookPath}`);

  // Ativar o workflow
  await makeRequest(
    'PATCH',
    `/api/workflows/${result.data.workflow.id}`,
    { isActive: true },
    authToken
  );

  // Testar webhook
  log.info('Testando webhook...');
  const webhookResult = await makeRequest(
    'POST',
    `/webhooks/${result.data.workflow.webhookPath}`,
    { test: 'data', timestamp: Date.now() }
  );

  if (webhookResult.success) {
    log.success(`Webhook acionado: ${webhookResult.data.executionId}`);
  } else {
    log.warning(`Falha ao acionar webhook: ${JSON.stringify(webhookResult.error)}`);
  }

  return true;
}

// ============================================================================
// TESTE 9: WORKFLOW COM TEMPLATE INTERPOLATION
// ============================================================================

async function testTemplateInterpolation() {
  log.section('TESTE 9: Workflow com Template Interpolation');

  log.info('Criando workflow com condition usando template interpolation...');

  const workflowData = {
    name: 'Workflow Template Interpolation',
    description: 'Testa condition com {{variable}} syntax',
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
  };

  const result = await makeRequest(
    'POST',
    '/api/workflows',
    {
      ...workflowData,
      triggerType: 'manual',
    },
    authToken
  );

  if (!result.success) {
    log.error(`Falha ao criar workflow: ${JSON.stringify(result.error)}`);
    return false;
  }

  log.success(`Workflow criado: ${result.data.workflow.id}`);
  createdWorkflows.push(result.data.workflow.id);

  // Executar o workflow
  log.info('Executando workflow com template interpolation...');
  const executeResult = await makeRequest(
    'POST',
    `/api/workflows/${result.data.workflow.id}/execute`,
    { inputData: {} },
    authToken
  );

  if (executeResult.success) {
    log.success(`Workflow executado: ${executeResult.data.execution.id}`);
    
    // Aguardar processamento
    await sleep(3000);
    
    // Verificar status
    const executionResult = await makeRequest(
      'GET',
      `/api/executions/${executeResult.data.execution.id}`,
      null,
      authToken
    );

    if (executionResult.success && executionResult.data.execution.status === 'COMPLETED') {
      log.success('Workflow executado com sucesso!');
    } else {
      log.warning(`Status: ${executionResult.data?.execution?.status || 'unknown'}`);
    }
  } else {
    log.warning(`Falha ao executar: ${JSON.stringify(executeResult.error)}`);
  }

  return true;
}

// ============================================================================
// TESTE 10: GERAR WORKFLOW VIA LLM
// ============================================================================

async function testGenerateWorkflow() {
  log.section('TESTE 9: Gerar Workflow via LLM');

  log.info('Gerando workflow a partir de descrição...');

  const result = await makeRequest(
    'POST',
    '/api/workflows/generate',
    {
      description: 'Crie um workflow que faz uma requisição HTTP para obter dados de uma API e depois envia um email com os resultados',
    },
    authToken
  );

  if (!result.success) {
    log.warning(`Falha ao gerar workflow: ${JSON.stringify(result.error)}`);
    log.warning('Isso é esperado se o Ollama não estiver rodando');
    return true; // Não falha o teste completo
  }

  log.success(`Workflow gerado: ${result.data.workflow.id}`);
  log.info(`  - Nome: ${result.data.workflow.name}`);
  log.info(`  - Nodes: ${result.data.workflow.nodesJson?.length || 0}`);

  createdWorkflows.push(result.data.workflow.id);

  return true;
}

// ============================================================================
// TESTE 11: LIMPEZA
// ============================================================================

async function cleanup() {
  log.section('TESTE 10: Limpeza');

  log.info('Removendo workflows criados...');

  for (const workflowId of createdWorkflows) {
    const result = await makeRequest(
      'DELETE',
      `/api/workflows/${workflowId}`,
      null,
      authToken
    );

    if (result.success) {
      log.success(`Workflow removido: ${workflowId}`);
    } else {
      log.warning(`Falha ao remover workflow ${workflowId}`);
    }
  }

  return true;
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  console.log('\n' + '='.repeat(80));
  console.log(colors.bold('🧪 TESTE COMPLETO DE INTERAÇÕES DO USUÁRIO'));
  console.log('='.repeat(80) + '\n');

  const tests = [
    { name: 'Autenticação', fn: testAuthentication },
    { name: 'Criar Workflows Básicos', fn: testCreateBasicWorkflows },
    { name: 'Listar e Obter Workflows', fn: testListAndGetWorkflows },
    { name: 'Atualizar Workflow', fn: testUpdateWorkflow },
    { name: 'Executar Workflow', fn: testExecuteWorkflow },
    { name: 'Workflow com Condition (CamelCase)', fn: testConditionWorkflow },
    { name: 'Workflow com Loop', fn: testLoopWorkflow },
    { name: 'Workflow com Webhook', fn: testWebhookWorkflow },
    { name: 'Workflow com Template Interpolation', fn: testTemplateInterpolation },
    { name: 'Gerar Workflow via LLM', fn: testGenerateWorkflow },
    { name: 'Limpeza', fn: cleanup },
  ];

  const results = [];

  for (const test of tests) {
    try {
      const startTime = Date.now();
      const result = await test.fn();
      const duration = Date.now() - startTime;

      results.push({
        name: test.name,
        success: result,
        duration,
      });

      if (result) {
        log.success(`${test.name}: PASSOU (${duration}ms)`);
      } else {
        log.error(`${test.name}: FALHOU (${duration}ms)`);
      }
    } catch (error) {
      log.error(`${test.name}: ERRO - ${error.message}`);
      results.push({
        name: test.name,
        success: false,
        error: error.message,
      });
    }

    // Pequena pausa entre testes
    await sleep(500);
  }

  // Resumo
  console.log('\n' + '='.repeat(80));
  console.log(colors.bold('📊 RESUMO DOS TESTES'));
  console.log('='.repeat(80));

  const passed = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;
  const totalDuration = results.reduce((sum, r) => sum + (r.duration || 0), 0);

  console.log(`\n✅ Passou: ${passed}/${results.length}`);
  console.log(`❌ Falhou: ${failed}/${results.length}`);
  console.log(`⏱️  Duração total: ${totalDuration}ms\n`);

  for (const result of results) {
    const icon = result.success ? '✅' : '❌';
    const duration = result.duration ? ` (${result.duration}ms)` : '';
    console.log(`${icon} ${result.name}${duration}`);
    if (result.error) {
      console.log(`   Erro: ${result.error}`);
    }
  }

  console.log('\n' + '='.repeat(80) + '\n');

  process.exit(failed > 0 ? 1 : 0);
}

// Executar
main().catch((error) => {
  log.error(`Erro fatal: ${error.message}`);
  console.error(error);
  process.exit(1);
});
