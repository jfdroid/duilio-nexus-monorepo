#!/usr/bin/env node

/**
 * Script de Teste - Templates de Workflows
 * 
 * Testa a criação de workflows a partir de templates
 * 
 * Uso: node scripts/test-templates.js
 */

const axios = require('axios');

// Cores para output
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

// Configuração
const API_URL = process.env.API_URL || 'http://localhost:3000';
const TEST_EMAIL = `test-templates-${Date.now()}@example.com`;
const TEST_PASSWORD = 'test123456';

let authToken = null;
let createdWorkflows = [];

// Templates de teste (usando novo padrão camelCase)
const TEMPLATES = [
  {
    name: 'Template - Notificação HTTP',
    description: 'Template básico com requisição HTTP',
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
    name: 'Template - HTTP + Condition',
    description: 'Template com HTTP e condição',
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
    name: 'Template - Loop sobre Array',
    description: 'Template que itera sobre um array',
    nodes: [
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
    edges: [
      { id: 'e1', source: 'start1', target: 'loop1' },
      { id: 'e2', source: 'loop1', target: 'httpRequest1' },
    ],
  },
];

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
  log.section('Autenticação');

  // Registrar
  log.info('Registrando usuário...');
  const registerResult = await makeRequest('POST', '/api/auth/register', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    name: 'Test Templates User',
  });

  if (!registerResult.success) {
    log.error(`Falha ao registrar: ${JSON.stringify(registerResult.error)}`);
    return false;
  }

  authToken = registerResult.data.token;
  log.success('Usuário registrado e autenticado');
  return true;
}

async function testTemplate(template) {
  log.info(`Criando workflow do template: ${template.name}...`);

  const result = await makeRequest(
    'POST',
    '/api/workflows',
    {
      name: template.name,
      description: template.description,
      nodesJson: template.nodes,
      edgesJson: template.edges,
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

  // Validar estrutura
  const workflow = result.data.workflow;
  const nodeCount = workflow.nodesJson?.length || 0;
  const edgeCount = workflow.edgesJson?.length || 0;

  log.info(`  - Nodes: ${nodeCount}`);
  log.info(`  - Edges: ${edgeCount}`);

  // Validar que todos os IDs são camelCase
  const invalidIds = [];
  if (workflow.nodesJson) {
    for (const node of workflow.nodesJson) {
      if (node.id && node.id.includes('-')) {
        invalidIds.push(node.id);
      }
    }
  }

  if (invalidIds.length > 0) {
    log.warning(`  ⚠️  IDs com hífen encontrados: ${invalidIds.join(', ')}`);
  } else {
    log.success(`  ✅ Todos os IDs estão em camelCase`);
  }

  return true;
}

async function cleanup() {
  log.section('Limpeza');

  for (const workflowId of createdWorkflows) {
    const result = await makeRequest(
      'DELETE',
      `/api/workflows/${workflowId}`,
      null,
      authToken
    );

    if (result.success) {
      log.success(`Workflow removido: ${workflowId}`);
    }
  }
}

async function main() {
  console.log('\n' + '='.repeat(80));
  console.log(colors.bold('🧪 TESTE DE TEMPLATES'));
  console.log('='.repeat(80) + '\n');

  // Autenticar
  if (!(await authenticate())) {
    process.exit(1);
  }

  // Testar cada template
  log.section('Testando Templates');

  const results = [];
  for (const template of TEMPLATES) {
    try {
      const startTime = Date.now();
      const result = await testTemplate(template);
      const duration = Date.now() - startTime;

      results.push({
        name: template.name,
        success: result,
        duration,
      });
    } catch (error) {
      log.error(`Erro ao testar template: ${error.message}`);
      results.push({
        name: template.name,
        success: false,
        error: error.message,
      });
    }
  }

  // Limpeza
  await cleanup();

  // Resumo
  console.log('\n' + '='.repeat(80));
  console.log(colors.bold('📊 RESUMO'));
  console.log('='.repeat(80));

  const passed = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  console.log(`\n✅ Passou: ${passed}/${results.length}`);
  console.log(`❌ Falhou: ${failed}/${results.length}\n`);

  for (const result of results) {
    const icon = result.success ? '✅' : '❌';
    const duration = result.duration ? ` (${result.duration}ms)` : '';
    console.log(`${icon} ${result.name}${duration}`);
  }

  console.log('\n' + '='.repeat(80) + '\n');

  process.exit(failed > 0 ? 1 : 0);
}

main().catch((error) => {
  log.error(`Erro fatal: ${error.message}`);
  console.error(error);
  process.exit(1);
});
