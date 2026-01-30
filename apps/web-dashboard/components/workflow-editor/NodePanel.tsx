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
          data: { label: 'Start' },
        };
        break;
      case 'http':
        node = {
          ...baseNode,
          type: 'http',
          data: {
            label: 'HTTP Request',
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
            label: 'LLM Process',
            model: 'llama2',
            prompt: 'Process this: {{input}}',
          },
        };
        break;
      case 'approval':
        node = {
          ...baseNode,
          type: 'approval',
          data: {
            label: 'Approval',
            message: 'Please approve this step',
          },
        };
        break;
      case 'condition':
        node = {
          ...baseNode,
          type: 'condition',
          data: {
            label: 'Condition',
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
    <div className="w-64 border-r bg-background p-4 space-y-2">
      <h3 className="font-semibold mb-4">Add Node</h3>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('start')}
      >
        🟢 Start
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('http')}
      >
        🔵 HTTP Request
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('llm')}
      >
        🟣 LLM
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('approval')}
      >
        🟡 Approval
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start"
        onClick={() => handleAddNode('condition')}
      >
        ⚪ Condition
      </Button>
    </div>
  );
}
