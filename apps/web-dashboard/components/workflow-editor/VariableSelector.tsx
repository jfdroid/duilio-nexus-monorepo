'use client';

import { Button } from '@nexus/ui';
import type { WorkflowNode, WorkflowEdge } from '@nexus/shared-types';

interface VariableSelectorProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  currentNodeId: string;
  onSelect: (variable: string) => void;
  onClose: () => void;
}

// Mapeia tipos de nós para suas propriedades disponíveis
const nodeProperties: Record<string, { label: string; path: string; description: string }[]> = {
  llm: [
    { label: 'Resposta da IA', path: 'response', description: 'Texto gerado pela IA' },
    { label: 'Modelo usado', path: 'model', description: 'Nome do modelo utilizado' },
  ],
  http: [
    { label: 'Dados completos', path: 'data', description: 'Todos os dados da resposta HTTP' },
    { label: 'Status HTTP', path: 'status', description: 'Código de status (200, 404, etc)' },
    { label: 'Corpo da resposta', path: 'data.data', description: 'Corpo da resposta JSON' },
  ],
  start: [
    { label: 'Dados de entrada', path: '', description: 'Dados iniciais do workflow' },
  ],
  database: [
    { label: 'Linhas retornadas', path: 'rows', description: 'Array de linhas do banco' },
    { label: 'Quantidade', path: 'rowCount', description: 'Número de linhas afetadas' },
  ],
  email: [
    { label: 'ID da mensagem', path: 'messageId', description: 'ID da mensagem enviada' },
  ],
  telegram: [
    { label: 'ID da mensagem', path: 'messageId', description: 'ID da mensagem no Telegram' },
  ],
  whatsapp: [
    { label: 'ID da mensagem', path: 'messageId', description: 'ID da mensagem no WhatsApp' },
  ],
};

// Função para encontrar nós anteriores no workflow
function getPreviousNodes(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  currentNodeId: string
): WorkflowNode[] {
  // Encontra todas as arestas que apontam para o nó atual
  const incomingEdges = edges.filter(edge => edge.target === currentNodeId);
  
  // Pega os nós de origem dessas arestas
  const previousNodeIds = new Set(incomingEdges.map(edge => edge.source));
  
  // Retorna os nós correspondentes
  return nodes.filter(node => previousNodeIds.has(node.id));
}

export function VariableSelector({
  nodes,
  edges,
  currentNodeId,
  onSelect,
  onClose,
}: VariableSelectorProps) {
  const previousNodes = getPreviousNodes(nodes, edges, currentNodeId);

  const handleSelect = (nodeId: string, path: string) => {
    const variable = path ? `{{${nodeId}.${path}}}` : `{{${nodeId}}}`;
    onSelect(variable);
    onClose();
  };

  if (previousNodes.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
          <h3 className="text-lg font-semibold mb-4">Variáveis Disponíveis</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Não há blocos anteriores conectados a este bloco.
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            Conecte blocos anteriores para usar seus resultados aqui.
          </p>
          <Button onClick={onClose} className="w-full">Fechar</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 shadow-xl max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Selecionar Variável</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>✕</Button>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4">
          Clique em uma variável para inserir automaticamente no campo de mensagem.
        </p>

        <div className="space-y-4">
          {previousNodes.map((node) => {
            const nodeType = node.type;
            const nodeLabel = (node.data as any)?.label || node.id;
            const properties = nodeProperties[nodeType] || [
              { label: 'Resultado completo', path: '', description: 'Todos os dados do bloco' },
            ];

            return (
              <div key={node.id} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    {nodeLabel}
                  </span>
                  <span className="text-xs text-muted-foreground bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {nodeType}
                  </span>
                </div>
                
                <div className="space-y-2">
                  {properties.map((prop) => (
                    <button
                      key={prop.path}
                      onClick={() => handleSelect(node.id, prop.path)}
                      className="w-full text-left p-3 rounded-md border hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-mono text-sm text-blue-600 dark:text-blue-400 group-hover:underline">
                            {`{{${node.id}${prop.path ? '.' + prop.path : ''}}}`}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {prop.label}
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground ml-2">
                          →
                        </span>
                      </div>
                      {prop.description && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {prop.description}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            💡 Dica: Você também pode digitar manualmente usando a sintaxe {'{{'}nodeId.propriedade{'}}'}
          </p>
        </div>
      </div>
    </div>
  );
}
