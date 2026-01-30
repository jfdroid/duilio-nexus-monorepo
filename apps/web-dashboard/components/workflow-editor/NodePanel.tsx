'use client';

import { useCallback } from 'react';
import { Button } from '@nexus/ui';
import type { WorkflowNode } from '@nexus/shared-types';

interface NodePanelProps {
  onAddNode: (node: WorkflowNode) => void;
}

export function NodePanel({ onAddNode }: NodePanelProps) {
  const handleAddNode = useCallback((type: string) => {
    const id = `${type}-${Date.now()}`;
    const baseNode = {
      id,
      type,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 400 + 100 },
      data: {},
    };

    let node: WorkflowNode;

    switch (type) {
      case 'start':
        node = {
          ...baseNode,
          type: 'start',
          data: { label: 'Início' },
        };
        break;
      case 'http':
        node = {
          ...baseNode,
          type: 'http',
          data: {
            label: 'Requisição Web',
            method: 'GET',
            url: 'https://api.example.com',
          },
        };
        break;
      case 'llm':
        node = {
          ...baseNode,
          type: 'llm',
          data: {
            label: 'Inteligência Artificial',
            model: 'llama2',
            prompt: 'Processar: {{input}}',
          },
        };
        break;
      case 'approval':
        node = {
          ...baseNode,
          type: 'approval',
          data: {
            label: 'Aprovação Manual',
            message: 'Por favor, aprove esta etapa',
          },
        };
        break;
      case 'condition':
        node = {
          ...baseNode,
          type: 'condition',
          data: {
            label: 'Condição',
            condition: 'true',
          },
        };
        break;
      default:
        return;
    }

    onAddNode(node);
  }, [onAddNode]);

  return (
    <div className="w-64 border-r bg-background p-4 space-y-2" data-tour="node-panel">
      <h3 className="font-semibold mb-4">Adicionar Bloco</h3>
      <p className="text-xs text-muted-foreground mb-4">
        Clique nos botões abaixo para adicionar blocos ao seu workflow
      </p>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('start')}
        data-tour="start-node"
      >
        <span className="mr-2">🟢</span>
        <div className="flex flex-col items-start">
          <span className="font-medium">Início</span>
          <span className="text-xs text-muted-foreground">Ponto de partida</span>
        </div>
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('http')}
        data-tour="http-node"
      >
        <span className="mr-2">🔵</span>
        <div className="flex flex-col items-start">
          <span className="font-medium">Requisição Web</span>
          <span className="text-xs text-muted-foreground">Chamar API ou site</span>
        </div>
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('llm')}
        data-tour="llm-node"
      >
        <span className="mr-2">🟣</span>
        <div className="flex flex-col items-start">
          <span className="font-medium">Inteligência Artificial</span>
          <span className="text-xs text-muted-foreground">Processar com IA</span>
        </div>
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('approval')}
        data-tour="approval-node"
      >
        <span className="mr-2">🟡</span>
        <div className="flex flex-col items-start">
          <span className="font-medium">Aprovação Manual</span>
          <span className="text-xs text-muted-foreground">Pedir confirmação</span>
        </div>
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('condition')}
        data-tour="condition-node"
      >
        <span className="mr-2">⚪</span>
        <div className="flex flex-col items-start">
          <span className="font-medium">Condição</span>
          <span className="text-xs text-muted-foreground">Se/Então (If/Else)</span>
        </div>
      </Button>
    </div>
  );
}
