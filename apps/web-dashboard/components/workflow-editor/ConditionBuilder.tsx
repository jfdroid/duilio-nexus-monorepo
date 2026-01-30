'use client';

import { useState, useEffect } from 'react';
import { Button, Label } from '@nexus/ui';
import type { WorkflowNode, WorkflowEdge } from '@nexus/shared-types';
import { VariableSelector } from './VariableSelector';

interface ConditionRule {
  leftOperand: string;
  operator: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan' | 'exists';
  rightOperand: string;
}

interface ConditionBuilderProps {
  value: string;
  onChange: (condition: string) => void;
  allNodes: WorkflowNode[];
  allEdges: WorkflowEdge[];
  currentNodeId: string;
}

export function ConditionBuilder({
  value,
  onChange,
  allNodes,
  allEdges,
  currentNodeId,
}: ConditionBuilderProps) {
  const [showVariableSelector, setShowVariableSelector] = useState(false);
  const [variableSelectorTarget, setVariableSelectorTarget] = useState<'left' | 'right' | null>(null);
  const [advancedMode, setAdvancedMode] = useState(false);
  const [advancedCondition, setAdvancedCondition] = useState('');
  const [rule, setRule] = useState<ConditionRule>({
    leftOperand: '',
    operator: 'equals',
    rightOperand: '',
  });

  // Parse existing condition if it's a simple format
  useEffect(() => {
    if (value && !value.includes('&&') && !value.includes('||')) {
      // Try to parse simple conditions like: previousResults.http-1.status === 200
      const match = value.match(/(\S+)\s*(===|!==|>|<|includes|exists)\s*(.*)/);
      if (match) {
        setRule({
          leftOperand: match[1] || '',
          operator: match[2] === '===' ? 'equals' : match[2] === '!==' ? 'notEquals' : match[2] === '>' ? 'greaterThan' : match[2] === '<' ? 'lessThan' : match[2] === 'includes' ? 'contains' : 'exists',
          rightOperand: match[3] || '',
        });
      }
    }
    // Set advanced condition from value
    if (value) {
      setAdvancedCondition(value);
    }
  }, [value]);

  const generateCondition = (r: ConditionRule): string => {
    if (r.operator === 'exists') {
      return `${r.leftOperand} !== undefined && ${r.leftOperand} !== null`;
    }

    const operators: Record<string, string> = {
      equals: '===',
      notEquals: '!==',
      contains: '.includes',
      greaterThan: '>',
      lessThan: '<',
    };

    const op = operators[r.operator];
    if (r.operator === 'contains') {
      return `${r.leftOperand}${op}(${r.rightOperand})`;
    }

    // Try to determine if right operand is a number or string
    const isNumber = !isNaN(Number(r.rightOperand)) && r.rightOperand.trim() !== '';
    const rightValue = isNumber ? r.rightOperand : `"${r.rightOperand}"`;

    return `${r.leftOperand} ${op} ${rightValue}`;
  };

  const handleUpdate = (newRule: ConditionRule) => {
    setRule(newRule);
    const condition = generateCondition(newRule);
    onChange(condition);
  };

  const handleVariableSelected = (variable: string) => {
    if (variableSelectorTarget === 'left') {
      handleUpdate({ ...rule, leftOperand: variable });
    } else if (variableSelectorTarget === 'right') {
      handleUpdate({ ...rule, rightOperand: variable });
    }
    setShowVariableSelector(false);
    setVariableSelectorTarget(null);
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Condição (Se/Então)</Label>
          <Button
            type="button"
            variant={advancedMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              if (advancedMode) {
                // Switching from advanced to visual - try to parse
                onChange(advancedCondition);
              } else {
                // Switching to advanced - set current condition
                setAdvancedCondition(value || generateCondition(rule));
              }
              setAdvancedMode(!advancedMode);
            }}
            className="text-xs"
          >
            {advancedMode ? '📝 Modo Visual' : '⚙️ Modo Avançado'}
          </Button>
        </div>
        
        {advancedMode ? (
          <div className="space-y-2">
            <Label>Editar condição JavaScript diretamente:</Label>
            <textarea
              value={advancedCondition}
              onChange={(e) => {
                setAdvancedCondition(e.target.value);
                onChange(e.target.value);
              }}
              placeholder='Exemplo: {{googleSheets1.hasNewData}} === true'
              className="w-full px-3 py-2 border rounded-md font-mono text-sm min-h-[120px]"
            />
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-md border border-yellow-200 dark:border-yellow-800">
              <p className="text-xs text-yellow-800 dark:text-yellow-200">
                ⚠️ <strong>Modo Avançado:</strong> Você pode usar JavaScript completo aqui. Use variáveis com <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">{'{{nomeDoNode.propriedade}}'}</code> e operadores como <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">===</code>, <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">&&</code>, <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">||</code>, etc.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div>
              <Label>Se (condição)</Label>
              <div className="flex gap-2 items-center mt-1">
            <div className="flex-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Variável ou valor"
                  value={rule.leftOperand}
                  onChange={(e) => handleUpdate({ ...rule, leftOperand: e.target.value })}
                  className="flex-1 px-3 py-2 border rounded-md text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setVariableSelectorTarget('left');
                    setShowVariableSelector(true);
                  }}
                  className="text-xs"
                >
                  + Variável
                </Button>
              </div>
            </div>
            <select
              value={rule.operator}
              onChange={(e) => handleUpdate({ ...rule, operator: e.target.value as ConditionRule['operator'] })}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="equals">é igual a</option>
              <option value="notEquals">é diferente de</option>
              <option value="contains">contém</option>
              <option value="greaterThan">é maior que</option>
              <option value="lessThan">é menor que</option>
              <option value="exists">existe</option>
            </select>
            {rule.operator !== 'exists' && (
              <div className="flex-1">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Valor para comparar"
                    value={rule.rightOperand}
                    onChange={(e) => handleUpdate({ ...rule, rightOperand: e.target.value })}
                    className="flex-1 px-3 py-2 border rounded-md text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVariableSelectorTarget('right');
                      setShowVariableSelector(true);
                    }}
                    className="text-xs"
                  >
                    + Variável
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

            <div className="p-3 bg-muted rounded-md border">
              <p className="text-xs font-medium mb-1">Condição gerada:</p>
              <code className="text-xs font-mono bg-background p-2 rounded block break-all">
                {generateCondition(rule)}
              </code>
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md border border-blue-200 dark:border-blue-800">
              <p className="text-xs text-blue-800 dark:text-blue-200">
                💡 <strong>Como funciona:</strong> Se a condição for verdadeira, o workflow seguirá pelo caminho &quot;Sim&quot;. Se for falsa, seguirá pelo caminho &quot;Não&quot;.
              </p>
            </div>
          </>
        )}
      </div>

      {showVariableSelector && (
        <VariableSelector
          nodes={allNodes}
          edges={allEdges}
          currentNodeId={currentNodeId}
          onSelect={handleVariableSelected}
          onClose={() => {
            setShowVariableSelector(false);
            setVariableSelectorTarget(null);
          }}
        />
      )}
    </>
  );
}
