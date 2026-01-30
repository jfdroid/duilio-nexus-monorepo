#!/usr/bin/env node

/**
 * Script para converter TODOS os IDs e tipos com hífen para camelCase
 * em todo o codebase
 */

const fs = require('fs');
const path = require('path');

// Mapeamento de tipos antigos para novos
const TYPE_MAP = {
  'google-sheets': 'googleSheets',
  'evolution-api': 'evolutionApi',
  'json-transform': 'jsonTransform',
  'set-variable': 'setVariable',
};

// Mapeamento de prefixos antigos para novos
const PREFIX_MAP = {
  'start-': 'start',
  'http-': 'httpRequest',
  'condition-': 'condition',
  'loop-': 'loop',
  'llm-': 'llm',
  'approval-': 'approval',
  'telegram-': 'telegram',
  'email-': 'email',
  'whatsapp-': 'whatsapp',
  'slack-': 'slack',
  'discord-': 'discord',
  'delay-': 'delay',
  'database-': 'database',
  'json-transform-': 'jsonTransform',
  'set-variable-': 'setVariable',
  'file-': 'file',
  'google-sheets-': 'googleSheets',
  'evolution-api-': 'evolutionApi',
};

function convertId(oldId) {
  // Se já está em camelCase, retorna
  if (!oldId.includes('-')) {
    return oldId;
  }

  // Se é um ID com número no final (ex: "start-1" -> "start1")
  const match = oldId.match(/^(.+?)-(\d+)$/);
  if (match) {
    const [, prefix, number] = match;
    
    // Verifica se tem mapeamento específico
    if (PREFIX_MAP[prefix + '-']) {
      return PREFIX_MAP[prefix + '-'] + number;
    }
    
    // Converte prefixo para camelCase
    const camelPrefix = prefix.split('-').map((part, i) => 
      i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)
    ).join('');
    
    return camelPrefix + number;
  }

  // Converte para camelCase genérico
  return oldId.split('-').map((part, i) => 
    i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)
  ).join('');
}

function convertType(oldType) {
  if (TYPE_MAP[oldType]) {
    return TYPE_MAP[oldType];
  }
  
  if (!oldType.includes('-')) {
    return oldType;
  }
  
  return oldType.split('-').map((part, i) => 
    i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)
  ).join('');
}

function processFile(filePath) {
  console.log(`\n📝 Processando: ${filePath}`);
  
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;
  let changes = [];

  // 1. Converter tipos em strings literais
  for (const [oldType, newType] of Object.entries(TYPE_MAP)) {
    const regex = new RegExp(`(['"]${oldType.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"])`, 'g');
    if (content.match(regex)) {
      content = content.replace(regex, `'${newType}'`);
      changes.push(`Tipo: ${oldType} -> ${newType}`);
      changed = true;
    }
  }

  // 2. Converter IDs com hífen
  const idPattern = /id:\s*['"]([^'"]+-[^'"]+)['"]/g;
  let match;
  while ((match = idPattern.exec(content)) !== null) {
    const oldId = match[1];
    const newId = convertId(oldId);
    if (oldId !== newId) {
      content = content.replace(match[0], `id: '${newId}'`);
      changes.push(`ID: ${oldId} -> ${newId}`);
      changed = true;
    }
  }

  // 3. Converter source/target em edges
  const edgePattern = /(source|target):\s*['"]([^'"]+-[^'"]+)['"]/g;
  while ((match = edgePattern.exec(content)) !== null) {
    const oldId = match[2];
    const newId = convertId(oldId);
    if (oldId !== newId) {
      content = content.replace(match[0], `${match[1]}: '${newId}'`);
      changes.push(`Edge ${match[1]}: ${oldId} -> ${newId}`);
      changed = true;
    }
  }

  // 4. Converter previousResults['id-com-hifen']
  const prevResultsPattern = /previousResults\[['"]([^'"]+-[^'"]+)['"]\]/g;
  while ((match = prevResultsPattern.exec(content)) !== null) {
    const oldId = match[1];
    const newId = convertId(oldId);
    if (oldId !== newId) {
      content = content.replace(match[0], `previousResults['${newId}']`);
      changes.push(`previousResults: ${oldId} -> ${newId}`);
      changed = true;
    }
  }

  // 5. Converter referências em template strings {{id-com-hifen.prop}}
  const templatePattern = /\{\{([^}]+-[^}]+)\}\}/g;
  while ((match = templatePattern.exec(content)) !== null) {
    const oldPath = match[1];
    const parts = oldPath.split('.');
    if (parts[0].includes('-')) {
      const newFirstPart = convertId(parts[0]);
      const newPath = [newFirstPart, ...parts.slice(1)].join('.');
      content = content.replace(match[0], `{{${newPath}}}`);
      changes.push(`Template: ${oldPath} -> ${newPath}`);
      changed = true;
    }
  }

  // 6. Converter condições com IDs antigos
  const conditionPattern = /(condition|arraySource):\s*['"]([^'"]*[a-z]+-[a-z0-9]+[^'"]*)['"]/g;
  while ((match = conditionPattern.exec(content)) !== null) {
    const oldValue = match[2];
    // Converte IDs dentro da string
    const newValue = oldValue.replace(/([a-z]+-[a-z0-9]+)/g, (m) => convertId(m));
    if (oldValue !== newValue) {
      content = content.replace(match[0], `${match[1]}: '${newValue}'`);
      changes.push(`${match[1]}: ${oldValue} -> ${newValue}`);
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Arquivo atualizado (${changes.length} mudanças)`);
    changes.forEach(c => console.log(`   - ${c}`));
    return true;
  } else {
    console.log(`   ✓ Sem mudanças necessárias`);
    return false;
  }
}

// Arquivos principais para processar
const mainFiles = [
  'apps/web-dashboard/app/workflows/templates/templates-data.ts',
  'apps/web-dashboard/components/workflow-editor/NodeDocumentation.tsx',
  'apps/web-dashboard/components/workflow-editor/ConditionBuilder.tsx',
  'apps/web-dashboard/components/workflow-editor/NodeEditorPanel.tsx',
  'apps/web-dashboard/components/workflow-editor/NodePanel.tsx',
];

const projectRoot = path.join(__dirname, '..');

console.log('='.repeat(80));
console.log('🔄 CONVERSÃO DE HÍFENS PARA CAMELCASE');
console.log('='.repeat(80));

let totalChanged = 0;

for (const file of mainFiles) {
  const filePath = path.join(projectRoot, file);
  if (fs.existsSync(filePath)) {
    if (processFile(filePath)) {
      totalChanged++;
    }
  } else {
    console.log(`⚠️  Arquivo não encontrado: ${file}`);
  }
}

console.log('\n' + '='.repeat(80));
console.log(`📊 RESUMO: ${totalChanged} arquivo(s) atualizado(s)`);
console.log('='.repeat(80) + '\n');
