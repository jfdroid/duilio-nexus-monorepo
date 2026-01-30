'use client';

import { useState, useEffect } from 'react';
import { Button, Label } from '@nexus/ui';
import type { WorkflowNode } from '@nexus/shared-types';

interface NodeEditorPanelProps {
  selectedNode: WorkflowNode | null;
  onUpdate: (node: WorkflowNode) => void;
  onClose: () => void;
}

export function NodeEditorPanel({ selectedNode, onUpdate, onClose }: NodeEditorPanelProps) {
  const [nodeData, setNodeData] = useState<any>({});

  useEffect(() => {
    if (selectedNode) {
      setNodeData(selectedNode.data || {});
    }
  }, [selectedNode]);

  if (!selectedNode) return null;

  const handleSave = () => {
    onUpdate({
      ...selectedNode,
      data: nodeData,
    });
    onClose();
  };

  const renderEditor = () => {
    switch (selectedNode.type) {
      case 'http':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="http-method">Método HTTP</Label>
              <select
                id="http-method"
                value={nodeData.method || 'GET'}
                onChange={(e) => setNodeData({ ...nodeData, method: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>

            <div>
              <Label htmlFor="http-url">URL</Label>
              <input
                id="http-url"
                type="text"
                placeholder="https://api.github.com/users/octocat"
                value={nodeData.url || ''}
                onChange={(e) => setNodeData({ ...nodeData, url: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Exemplos: https://api.github.com/users/octocat, https://jsonplaceholder.typicode.com/posts/1
              </p>
            </div>

            <div>
              <Label htmlFor="http-headers">Headers (JSON)</Label>
              <textarea
                id="http-headers"
                placeholder='{"Authorization": "Bearer token", "Content-Type": "application/json"}'
                value={nodeData.headers ? JSON.stringify(nodeData.headers, null, 2) : ''}
                onChange={(e) => {
                  try {
                    const headers = e.target.value ? JSON.parse(e.target.value) : {};
                    setNodeData({ ...nodeData, headers });
                  } catch {
                    // Invalid JSON, keep as is
                  }
                }}
                className="w-full mt-1 px-3 py-2 border rounded-md font-mono text-sm"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Formato JSON. Para GitHub: {"{"}"Authorization": "Bearer seu_token"{"}"}
              </p>
            </div>

            {['POST', 'PUT', 'PATCH'].includes(nodeData.method || 'GET') && (
              <div>
                <Label htmlFor="http-body">Body (JSON ou texto)</Label>
                <textarea
                  id="http-body"
                  placeholder='{"key": "value"}'
                  value={nodeData.body || ''}
                  onChange={(e) => setNodeData({ ...nodeData, body: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border rounded-md font-mono text-sm"
                  rows={4}
                />
              </div>
            )}

            <div>
              <Label htmlFor="http-timeout">Timeout (segundos)</Label>
              <input
                id="http-timeout"
                type="number"
                placeholder="30"
                value={nodeData.timeout || ''}
                onChange={(e) => setNodeData({ ...nodeData, timeout: parseInt(e.target.value) || undefined })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
          </div>
        );

      case 'llm':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="llm-model">Modelo</Label>
              <input
                id="llm-model"
                type="text"
                placeholder="llama2"
                value={nodeData.model || ''}
                onChange={(e) => setNodeData({ ...nodeData, model: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Modelos disponíveis: llama2, mistral, codellama, etc.
              </p>
            </div>

            <div>
              <Label htmlFor="llm-prompt">Prompt</Label>
              <textarea
                id="llm-prompt"
                placeholder="Processar: {{input}}"
                value={nodeData.prompt || ''}
                onChange={(e) => setNodeData({ ...nodeData, prompt: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={6}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use {'{{'}chave{'}}'} para referenciar resultados de nós anteriores
              </p>
            </div>

            <div>
              <Label htmlFor="llm-temperature">Temperature (0-1)</Label>
              <input
                id="llm-temperature"
                type="number"
                step="0.1"
                min="0"
                max="1"
                placeholder="0.7"
                value={nodeData.temperature || ''}
                onChange={(e) => setNodeData({ ...nodeData, temperature: parseFloat(e.target.value) || undefined })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
          </div>
        );

      case 'approval':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="approval-message">Mensagem de Aprovação</Label>
              <textarea
                id="approval-message"
                placeholder="Por favor, aprove esta etapa"
                value={nodeData.message || ''}
                onChange={(e) => setNodeData({ ...nodeData, message: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={4}
              />
            </div>
          </div>
        );

      case 'condition':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="condition-expression">Expressão de Condição</Label>
              <textarea
                id="condition-expression"
                placeholder="true"
                value={nodeData.condition || ''}
                onChange={(e) => setNodeData({ ...nodeData, condition: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md font-mono"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Expressão JavaScript que retorna true/false
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div>
            <Label htmlFor="node-label">Nome do Bloco</Label>
            <input
              id="node-label"
              type="text"
              value={nodeData.label || ''}
              onChange={(e) => setNodeData({ ...nodeData, label: e.target.value })}
              className="mt-1 w-full px-3 py-2 border rounded-md"
            />
          </div>
        );
    }
  };

  return (
    <div className="w-80 border-l bg-background p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Configurar Bloco</h3>
        <Button variant="outline" size="sm" onClick={onClose}>
          ✕
        </Button>
      </div>

      <div className="mb-4">
        <div className="text-sm text-muted-foreground">
          Tipo: <span className="font-medium">{selectedNode.type}</span>
        </div>
        <div className="text-sm text-muted-foreground">
          ID: <span className="font-mono text-xs">{selectedNode.id}</span>
        </div>
      </div>

      <div className="space-y-4 mb-4">
        {renderEditor()}
      </div>

      <div className="flex gap-2">
        <Button onClick={handleSave} className="flex-1">
          Salvar
        </Button>
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
