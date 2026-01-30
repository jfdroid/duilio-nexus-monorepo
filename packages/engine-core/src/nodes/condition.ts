/**
 * Condition Node - Conditional branching
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { ConditionNode as ConditionNodeType } from '@nexus/shared-types';

export class ConditionNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<ConditionNodeType['data']>(context);
    
    try {
      // Get normalized evaluation context from base class
      const evalContext = this.getEvaluationContext(context);

      // STEP 1: Process template interpolation first ({{variable}} syntax)
      // This converts {{googleSheets1.hasNewData}} to the actual value
      // We need to handle nested property access in templates
      let processedCondition = nodeData.condition;
      
      // Replace {{variable.path}} with the actual value from evalContext
      // This handles cases like {{googleSheets1.hasNewData}} === true
      processedCondition = processedCondition.replace(/\{\{([^}]+)\}\}/g, (_match, path) => {
        const trimmedPath = path.trim();
        const value = this.getNestedValue(evalContext, trimmedPath);
        
        if (value === undefined || value === null) {
          // If not found, try to convert path to JavaScript expression
          // e.g., googleSheets1.hasNewData -> googleSheets1?.hasNewData
          return trimmedPath.replace(/\./g, '?.');
        }
        
        // Convert value to JavaScript literal
        if (typeof value === 'boolean') {
          return String(value);
        }
        if (typeof value === 'number') {
          return String(value);
        }
        if (typeof value === 'string') {
          return JSON.stringify(value);
        }
        if (value === null) {
          return 'null';
        }
        // For objects/arrays, use JSON.stringify
        try {
          return JSON.stringify(value);
        } catch {
          return 'undefined';
        }
      });

      // STEP 3: Evaluate as JavaScript expression
      // With the new naming system (camelCase), all node IDs are valid JavaScript identifiers
      const isValidIdentifier = (key: string): boolean => {
        // Valid JS identifier: starts with letter/underscore/$ followed by letters/numbers/underscore/$
        return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key);
      };

      // Extract all identifiers mentioned in the condition
      // This allows us to create variables for keys that might not be in the context yet
      const identifierPattern = /\b([a-zA-Z_$][a-zA-Z0-9_$]*)\b/g;
      const mentionedIdentifiers = new Set<string>();
      let match;
      while ((match = identifierPattern.exec(processedCondition)) !== null) {
        const identifier = match[1];
        // Skip JavaScript keywords and built-ins
        if (!['true', 'false', 'null', 'undefined', 'Math', 'JSON', 'String', 'Number', 'Boolean', 'Array', 'Object', 'Date'].includes(identifier)) {
          mentionedIdentifiers.add(identifier);
        }
      }

      // Build function body: create local variables for all valid identifiers
      // Include both context keys and mentioned identifiers (for undefined checks)
      const allKeys = new Set([...Object.keys(evalContext), ...Array.from(mentionedIdentifiers)]);
      const validKeys: string[] = [];
      const invalidKeys: string[] = [];
      
      for (const key of allKeys) {
        if (isValidIdentifier(key)) {
          validKeys.push(key);
        } else {
          // Fallback for any edge cases (shouldn't happen with new naming system)
          invalidKeys.push(key);
        }
      }

      // Create function body with local variables for valid keys
      // Keys not in context will be undefined, which is what we want
      const localVars = validKeys.map(key => `const ${key} = ctx['${key}'];`).join('\n');
      
      // Use the processed condition (after template interpolation)
      const condition = processedCondition;

      // Create function that receives context object
      const functionBody = `${localVars}\nreturn ${condition};`;
      const conditionFn = new Function('ctx', functionBody);

      const result = conditionFn(evalContext);

      return this.createSuccessResult({
        condition: nodeData.condition,
        result: Boolean(result),
        evaluated: result,
      });
    } catch (error) {
      return this.createErrorResult(
        `Condition evaluation error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }

  private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    const parts = path.split('.');
    let current: unknown = obj;
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      
      if (current && typeof current === 'object') {
        const currentObj = current as Record<string, unknown>;
        
        // Try direct access
        if (part in currentObj) {
          current = currentObj[part];
          continue;
        }
        
        // If current is a NodeResult-like object, try accessing output
        if ('output' in currentObj && typeof currentObj.output === 'object' && currentObj.output !== null) {
          const output = currentObj.output as Record<string, unknown>;
          if (part in output) {
            current = output[part];
            continue;
          }
        }
        
        // If we're at the first part and it's a node ID, try to get its output
        if (i === 0 && part in obj) {
          const nodeResult = obj[part];
          if (nodeResult && typeof nodeResult === 'object') {
            const nodeObj = nodeResult as Record<string, unknown>;
            // If it has output, use that for the next part
            if ('output' in nodeObj && i + 1 < parts.length) {
              const output = nodeObj.output as Record<string, unknown>;
              if (output && typeof output === 'object') {
                current = output;
                continue;
              }
            }
            // Otherwise, use the node result itself
            current = nodeObj;
            continue;
          }
        }
      }
      
      return undefined;
    }
    
    return current;
  }
}
