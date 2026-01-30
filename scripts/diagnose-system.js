#!/usr/bin/env node

/**
 * Script de diagnóstico do sistema DuilioBot
 * Verifica: Ollama, Database, Auth, Workflows
 */

const { PrismaClient } = require('@nexus/db');
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'postgresql://nexus:nexus_dev_password_change_in_production@localhost:5432/nexus_db?schema=public',
    },
  },
});

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const API_URL = process.env.API_URL || 'http://localhost:3000';

async function checkOllama() {
  console.log('\n🔍 Verificando Ollama...');
  try {
    const version = await axios.get(`${OLLAMA_URL}/api/version`, { timeout: 5000 });
    console.log(`   ✅ Ollama está rodando (versão: ${version.data.version})`);
    
    const models = await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 5000 });
    const modelList = models.data.models || [];
    console.log(`   📦 Modelos instalados: ${modelList.length}`);
    
    if (modelList.length === 0) {
      console.log('   ⚠️  Nenhum modelo instalado! Execute: docker exec nexus-ollama ollama pull llama2');
    } else {
      modelList.forEach((m) => {
        console.log(`      - ${m.name} (${(m.size / 1024 / 1024 / 1024).toFixed(2)} GB)`);
      });
    }
    
    // Testar geração
    if (modelList.length > 0) {
      const testModel = modelList[0].name;
      console.log(`   🧪 Testando modelo ${testModel}...`);
      try {
        const test = await axios.post(
          `${OLLAMA_URL}/api/generate`,
          {
            model: testModel,
            prompt: 'Say "Hello"',
            stream: false,
          },
          { timeout: 30000 }
        );
        console.log(`   ✅ Modelo funcionando! Resposta: "${test.data.response.substring(0, 50)}..."`);
      } catch (error) {
        console.log(`   ❌ Erro ao testar modelo: ${error.message}`);
      }
    }
  } catch (error) {
    console.log(`   ❌ Ollama não está disponível: ${error.message}`);
    console.log(`   💡 Execute: docker compose up -d ollama`);
  }
}

async function checkDatabase() {
  console.log('\n🔍 Verificando Database...');
  try {
    const userCount = await prisma.user.count();
    console.log(`   ✅ Database conectado`);
    console.log(`   👥 Usuários cadastrados: ${userCount}`);
    
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, credits: true },
      take: 5,
    });
    
    if (users.length > 0) {
      console.log(`   📋 Usuários:`);
      users.forEach((u) => {
        console.log(`      - ${u.email} (${u.name || 'Sem nome'}) - ${u.credits} créditos`);
      });
    }
    
    const workflowCount = await prisma.workflow.count();
    console.log(`   📊 Workflows cadastrados: ${workflowCount}`);
    
    if (workflowCount > 0) {
      const workflows = await prisma.workflow.findMany({
        include: { user: { select: { email: true } } },
        take: 5,
      });
      console.log(`   📋 Workflows:`);
      workflows.forEach((w) => {
        console.log(`      - "${w.name}" (${w.user.email}) - ${w.triggerType}`);
      });
    }
    
    // Verificar usuário específico
    const jdroid = await prisma.user.findFirst({
      where: { email: { contains: 'jdroid' } },
      include: {
        workflows: {
          select: { id: true, name: true },
        },
      },
    });
    
    if (jdroid) {
      console.log(`\n   🔎 Usuário jdroid encontrado:`);
      console.log(`      ID: ${jdroid.id}`);
      console.log(`      Email: ${jdroid.email}`);
      console.log(`      Workflows: ${jdroid.workflows.length}`);
      if (jdroid.workflows.length > 0) {
        jdroid.workflows.forEach((w) => {
          console.log(`         - ${w.name} (${w.id})`);
        });
      }
    } else {
      console.log(`\n   ⚠️  Usuário jdroid não encontrado no banco`);
    }
  } catch (error) {
    console.log(`   ❌ Erro ao conectar database: ${error.message}`);
  }
}

async function checkAPI() {
  console.log('\n🔍 Verificando API Gateway...');
  try {
    const health = await axios.get(`${API_URL}/health`, { timeout: 5000 });
    console.log(`   ✅ API Gateway está rodando`);
    console.log(`   📊 Status: ${health.data.status}`);
  } catch (error) {
    console.log(`   ❌ API Gateway não está disponível: ${error.message}`);
    console.log(`   💡 Execute: cd apps/api-gateway && pnpm dev`);
  }
}

async function main() {
  console.log('='.repeat(80));
  console.log('🔧 DIAGNÓSTICO DO SISTEMA DULIOBOT');
  console.log('='.repeat(80));
  
  await checkOllama();
  await checkDatabase();
  await checkAPI();
  
  console.log('\n' + '='.repeat(80));
  console.log('✅ Diagnóstico completo!');
  console.log('='.repeat(80) + '\n');
  
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error('❌ Erro no diagnóstico:', error);
  process.exit(1);
});
