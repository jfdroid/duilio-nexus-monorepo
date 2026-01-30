/**
 * Node Naming System - Centralized Naming Convention
 * 
 * CONTEXTO:
 * Este arquivo centraliza toda a nomenclatura de nodes e componentes do sistema.
 * O padrão anterior usava hífens (ex: "google-sheets-1") que causava problemas
 * em avaliações JavaScript dinâmicas. O novo padrão usa camelCase para garantir
 * compatibilidade com identificadores JavaScript válidos.
 * 
 * PADRÃO DE NOMENCLATURA:
 * - Node IDs: camelCase com sufixo numérico (ex: "googleSheets1", "httpRequest1")
 * - Node Types: camelCase (ex: "googleSheets", "httpRequest")
 * - Component Keys: camelCase (ex: "googleSheets", "evolutionApi")
 * 
 * REGRAS:
 * 1. Sempre use camelCase (primeira letra minúscula)
 * 2. Números são permitidos apenas no final (para sequência)
 * 3. Sem hífens, underscores ou caracteres especiais
 * 4. Mantenha nomes descritivos mas concisos
 */

// ============================================================================
// SEÇÃO 1: TIPOS DE NODES (Node Types)
// ============================================================================
// Estes são os tipos de nodes suportados pelo sistema.
// Usados para identificar o tipo de node no workflow.

export const NODE_TYPES = {
  // Nodes básicos
  START: 'start',
  END: 'end',
  
  // Nodes de lógica
  CONDITION: 'condition',
  LOOP: 'loop',
  
  // Nodes de comunicação HTTP
  HTTP: 'http',
  WEBHOOK: 'webhook',
  
  // Nodes de IA/LLM
  LLM: 'llm',
  
  // Nodes de aprovação
  APPROVAL: 'approval',
  
  // Nodes de integração - Google
  GOOGLE_SHEETS: 'googleSheets',
  GOOGLE_DRIVE: 'googleDrive',
  GOOGLE_CALENDAR: 'googleCalendar',
  
  // Nodes de integração - Mensageria
  TELEGRAM: 'telegram',
  WHATSAPP: 'whatsapp',
  EMAIL: 'email',
  SLACK: 'slack',
  DISCORD: 'discord',
  
  // Nodes de integração - APIs
  EVOLUTION_API: 'evolutionApi',
  
  // Nodes de dados
  DATABASE: 'database',
  JSON_TRANSFORM: 'jsonTransform',
  SET_VARIABLE: 'setVariable',
  
  // Nodes de sistema
  DELAY: 'delay',
  FILE: 'file',
} as const;

// Tipo TypeScript para node types
export type NodeType = typeof NODE_TYPES[keyof typeof NODE_TYPES];

// ============================================================================
// SEÇÃO 2: COMPONENT KEYS (React Flow Node Types)
// ============================================================================
// Estes são os keys usados no React Flow para renderizar os componentes.
// Mapeiam node types para componentes React.

export const COMPONENT_KEYS = {
  // Mapeamento direto (node type = component key)
  [NODE_TYPES.START]: 'start',
  [NODE_TYPES.HTTP]: 'http',
  [NODE_TYPES.LLM]: 'llm',
  [NODE_TYPES.APPROVAL]: 'approval',
  [NODE_TYPES.CONDITION]: 'condition',
  [NODE_TYPES.LOOP]: 'loop',
  [NODE_TYPES.TELEGRAM]: 'telegram',
  
  // Mapeamentos especiais (node type != component key)
  [NODE_TYPES.GOOGLE_SHEETS]: 'googleSheets',
  [NODE_TYPES.EVOLUTION_API]: 'evolutionApi',
  
  // Fallbacks (usam HttpNode como base)
  [NODE_TYPES.WHATSAPP]: 'whatsapp',
  [NODE_TYPES.EMAIL]: 'email',
  [NODE_TYPES.DISCORD]: 'discord',
  [NODE_TYPES.SLACK]: 'slack',
  [NODE_TYPES.DELAY]: 'delay',
} as const;

// ============================================================================
// SEÇÃO 3: PREFIXOS DE ID (ID Prefixes)
// ============================================================================
// Prefixos usados para gerar IDs únicos de nodes.
// Formato: prefixo + número sequencial (ex: "googleSheets1", "httpRequest2")

export const ID_PREFIXES = {
  [NODE_TYPES.START]: 'start',
  [NODE_TYPES.END]: 'end',
  [NODE_TYPES.CONDITION]: 'condition',
  [NODE_TYPES.LOOP]: 'loop',
  [NODE_TYPES.HTTP]: 'httpRequest',
  [NODE_TYPES.WEBHOOK]: 'webhook',
  [NODE_TYPES.LLM]: 'llm',
  [NODE_TYPES.APPROVAL]: 'approval',
  [NODE_TYPES.GOOGLE_SHEETS]: 'googleSheets',
  [NODE_TYPES.GOOGLE_DRIVE]: 'googleDrive',
  [NODE_TYPES.GOOGLE_CALENDAR]: 'googleCalendar',
  [NODE_TYPES.TELEGRAM]: 'telegram',
  [NODE_TYPES.WHATSAPP]: 'whatsapp',
  [NODE_TYPES.EMAIL]: 'email',
  [NODE_TYPES.SLACK]: 'slack',
  [NODE_TYPES.DISCORD]: 'discord',
  [NODE_TYPES.EVOLUTION_API]: 'evolutionApi',
  [NODE_TYPES.DATABASE]: 'database',
  [NODE_TYPES.JSON_TRANSFORM]: 'jsonTransform',
  [NODE_TYPES.SET_VARIABLE]: 'setVariable',
  [NODE_TYPES.DELAY]: 'delay',
  [NODE_TYPES.FILE]: 'file',
} as const;

// ============================================================================
// SEÇÃO 4: LABELS PADRÃO (Default Labels)
// ============================================================================
// Labels padrão exibidos na UI para cada tipo de node.

export const DEFAULT_LABELS = {
  [NODE_TYPES.START]: 'Início',
  [NODE_TYPES.END]: 'Fim',
  [NODE_TYPES.CONDITION]: 'Condição',
  [NODE_TYPES.LOOP]: 'Loop',
  [NODE_TYPES.HTTP]: 'Requisição Web',
  [NODE_TYPES.WEBHOOK]: 'Webhook',
  [NODE_TYPES.LLM]: 'Inteligência Artificial',
  [NODE_TYPES.APPROVAL]: 'Aprovação Manual',
  [NODE_TYPES.GOOGLE_SHEETS]: 'Google Sheets',
  [NODE_TYPES.GOOGLE_DRIVE]: 'Google Drive',
  [NODE_TYPES.GOOGLE_CALENDAR]: 'Google Calendar',
  [NODE_TYPES.TELEGRAM]: 'Telegram',
  [NODE_TYPES.WHATSAPP]: 'WhatsApp',
  [NODE_TYPES.EMAIL]: 'Email',
  [NODE_TYPES.SLACK]: 'Slack',
  [NODE_TYPES.DISCORD]: 'Discord',
  [NODE_TYPES.EVOLUTION_API]: 'Evolution API',
  [NODE_TYPES.DATABASE]: 'Banco de Dados',
  [NODE_TYPES.JSON_TRANSFORM]: 'Transformar JSON',
  [NODE_TYPES.SET_VARIABLE]: 'Definir Variável',
  [NODE_TYPES.DELAY]: 'Aguardar',
  [NODE_TYPES.FILE]: 'Arquivo',
} as const;

// ============================================================================
// SEÇÃO 5: FUNÇÕES UTILITÁRIAS
// ============================================================================

/**
 * Gera um ID único para um node baseado no tipo
 * 
 * @param nodeType - Tipo do node (ex: "googleSheets", "http")
 * @param existingIds - Array de IDs existentes para evitar duplicatas
 * @returns ID único no formato camelCase (ex: "googleSheets1", "httpRequest2")
 * 
 * @example
 * generateNodeId('googleSheets', ['start1']) // "googleSheets1"
 * generateNodeId('http', ['start1', 'httpRequest1']) // "httpRequest2"
 */
export function generateNodeId(
  nodeType: NodeType,
  existingIds: string[] = []
): string {
  const prefix = (ID_PREFIXES as Record<string, string>)[nodeType] || nodeType;
  
  // Encontra o próximo número disponível
  let counter = 1;
  let newId = `${prefix}${counter}`;
  
  // Incrementa até encontrar um ID único
  while (existingIds.includes(newId)) {
    counter++;
    newId = `${prefix}${counter}`;
  }
  
  return newId;
}

/**
 * Gera um ID único usando timestamp (para casos especiais)
 * 
 * @param nodeType - Tipo do node
 * @returns ID único com timestamp (ex: "googleSheets1234567890")
 */
export function generateNodeIdWithTimestamp(nodeType: NodeType): string {
  const prefix = ID_PREFIXES[nodeType] || nodeType;
  return `${prefix}${Date.now()}`;
}

/**
 * Obtém o component key para um node type
 * 
 * @param nodeType - Tipo do node
 * @returns Component key para React Flow
 */
export function getComponentKey(nodeType: NodeType): string {
  return (COMPONENT_KEYS as Record<string, string>)[nodeType] || nodeType;
}

/**
 * Obtém o label padrão para um node type
 * 
 * @param nodeType - Tipo do node
 * @returns Label padrão
 */
export function getDefaultLabel(nodeType: NodeType): string {
  return (DEFAULT_LABELS as Record<string, string>)[nodeType] || nodeType;
}

/**
 * Valida se um ID segue o padrão camelCase
 * 
 * @param id - ID para validar
 * @returns true se válido, false caso contrário
 */
export function isValidNodeId(id: string): boolean {
  // Padrão: camelCase com números permitidos no final
  // Exemplos válidos: "googleSheets1", "httpRequest2", "start1"
  // Exemplos inválidos: "google-sheets-1", "http_request", "123start"
  const pattern = /^[a-z][a-zA-Z0-9]*\d*$/;
  return pattern.test(id);
}

/**
 * Converte um ID antigo (com hífen) para o novo formato (camelCase)
 * 
 * @param oldId - ID no formato antigo (ex: "google-sheets-1")
 * @returns ID no novo formato (ex: "googleSheets1")
 * 
 * @example
 * convertOldIdToNew('google-sheets-1') // "googleSheets1"
 * convertOldIdToNew('http-1') // "httpRequest1"
 */
export function convertOldIdToNew(oldId: string): string {
  // Remove hífens e converte para camelCase
  const parts = oldId.split('-');
  
  if (parts.length === 0) return oldId;
  
  // Primeira parte em minúscula
  let newId = parts[0].toLowerCase();
  
  // Demais partes com primeira letra maiúscula
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (part) {
      // Se for número, mantém como está
      if (/^\d+$/.test(part)) {
        newId += part;
      } else {
        // Converte para camelCase
        newId += part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
      }
    }
  }
  
  return newId;
}

/**
 * Mapeamento de tipos antigos para novos (para migração)
 */
export const OLD_TO_NEW_TYPE_MAP: Record<string, NodeType> = {
  'google-sheets': NODE_TYPES.GOOGLE_SHEETS,
  'evolution-api': NODE_TYPES.EVOLUTION_API,
  'json-transform': NODE_TYPES.JSON_TRANSFORM,
  'set-variable': NODE_TYPES.SET_VARIABLE,
};

/**
 * Converte um tipo antigo (com hífen) para o novo formato (camelCase)
 * 
 * @param oldType - Tipo no formato antigo (ex: "google-sheets")
 * @returns Tipo no novo formato (ex: "googleSheets")
 */
export function convertOldTypeToNew(oldType: string): NodeType {
  // Verifica se existe mapeamento direto
  if (OLD_TO_NEW_TYPE_MAP[oldType]) {
    return OLD_TO_NEW_TYPE_MAP[oldType];
  }
  
  // Converte automaticamente
  const parts = oldType.split('-');
  if (parts.length === 1) return oldType as NodeType;
  
  let newType = parts[0].toLowerCase();
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (part) {
      newType += part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    }
  }
  
  return newType as NodeType;
}

// ============================================================================
// SEÇÃO 6: EXPORTS
// ============================================================================

export default {
  NODE_TYPES,
  COMPONENT_KEYS,
  ID_PREFIXES,
  DEFAULT_LABELS,
  generateNodeId,
  generateNodeIdWithTimestamp,
  getComponentKey,
  getDefaultLabel,
  isValidNodeId,
  convertOldIdToNew,
  convertOldTypeToNew,
  OLD_TO_NEW_TYPE_MAP,
};
