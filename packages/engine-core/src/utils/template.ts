/**
 * Template interpolation utilities
 * Supports {{variable}} syntax for dynamic values
 */

export function interpolateTemplate(
  template: string,
  variables: Record<string, unknown>
): string {
  return template.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const trimmedPath = path.trim();
    const value = getNestedValue(variables, trimmedPath);
    
    if (value === undefined || value === null) {
      return match; // Return original if not found
    }
    
    // Se for um objeto, tenta converter de forma inteligente
    if (typeof value === 'object' && !Array.isArray(value)) {
      const obj = value as Record<string, unknown>;
      // Tenta propriedades comuns em ordem de prioridade
      if ('response' in obj && typeof obj.response === 'string') {
        return obj.response;
      }
      if ('data' in obj && typeof obj.data === 'object' && obj.data !== null) {
        const data = obj.data as Record<string, unknown>;
        if ('response' in data && typeof data.response === 'string') {
          return data.response;
        }
        if ('text' in data && typeof data.text === 'string') {
          return data.text;
        }
        if ('content' in data && typeof data.content === 'string') {
          return data.content;
        }
      }
      if ('output' in obj && typeof obj.output === 'string') {
        return obj.output;
      }
      if ('text' in obj && typeof obj.text === 'string') {
        return obj.text;
      }
      if ('content' in obj && typeof obj.content === 'string') {
        return obj.content;
      }
      if ('message' in obj && typeof obj.message === 'string') {
        return obj.message;
      }
      // Se não encontrar propriedade string, tenta JSON stringify
      try {
        return JSON.stringify(value, null, 2);
      } catch {
        return '[object Object]';
      }
    }
    
    return String(value);
  });
}

export function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split('.');
  let current: unknown = obj;
  
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  
  // Se o valor final é um objeto e não foi especificado um caminho completo,
  // tenta acessar propriedades comuns automaticamente
  if (current && typeof current === 'object' && !Array.isArray(current) && parts.length === 1) {
    const obj = current as Record<string, unknown>;
    // Tenta propriedades comuns em ordem de prioridade
    if ('response' in obj) return obj.response;
    if ('data' in obj && typeof obj.data === 'object' && obj.data !== null) {
      const data = obj.data as Record<string, unknown>;
      if ('response' in data) return data.response;
      if ('text' in data) return data.text;
      if ('content' in data) return data.content;
    }
    if ('output' in obj) return obj.output;
    if ('text' in obj) return obj.text;
    if ('content' in obj) return obj.content;
    if ('message' in obj) return obj.message;
  }
  
  return current;
}

export function interpolateObject(
  obj: Record<string, unknown>,
  variables: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      result[key] = interpolateTemplate(value, variables);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      result[key] = interpolateObject(value as Record<string, unknown>, variables);
    } else {
      result[key] = value;
    }
  }
  
  return result;
}
