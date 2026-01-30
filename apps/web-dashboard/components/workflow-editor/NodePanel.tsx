'use client';

import { useCallback } from 'react';
import { Button } from '@nexus/ui';
import type { WorkflowNode } from '@nexus/shared-types';

interface NodePanelProps {
  onAddNode: (node: WorkflowNode) => void;
}

import { generateNodeId, getDefaultLabel, NODE_TYPES, type NodeType } from '@nexus/shared-types';

export function NodePanel({ onAddNode }: NodePanelProps) {
  const handleAddNode = useCallback((type: string) => {
    // Usa o novo sistema de nomenclatura (camelCase sem hífens)
    const nodeType = type as NodeType;
    const id = generateNodeId(nodeType, []);
    const baseNode = {
      id,
      type: nodeType,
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
      case 'telegram':
        node = {
          ...baseNode,
          type: 'telegram',
          data: {
            label: 'Telegram',
            botToken: '',
            chatId: '',
            message: '{{input}}',
          },
        };
        break;
      case 'whatsapp':
        node = {
          ...baseNode,
          type: 'whatsapp',
          data: {
            label: 'WhatsApp',
            apiUrl: 'https://api.whatsapp.com',
            apiKey: '',
            phoneNumber: '',
            message: '{{input}}',
          },
        };
        break;
      case 'email':
        node = {
          ...baseNode,
          type: 'email',
          data: {
            label: 'Email',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: '',
            smtpPassword: '',
            from: '',
            to: '',
            subject: '',
            body: '',
          },
        };
        break;
      case 'discord':
        node = {
          ...baseNode,
          type: 'discord',
          data: {
            label: 'Discord',
            webhookUrl: '',
            content: '{{input}}',
          },
        };
        break;
      case 'slack':
        node = {
          ...baseNode,
          type: 'slack',
          data: {
            label: 'Slack',
            webhookUrl: '',
            text: '{{input}}',
          },
        };
        break;
      case 'delay':
        node = {
          ...baseNode,
          type: 'delay',
          data: {
            label: 'Aguardar',
            delayType: 'seconds',
            amount: 5,
          },
        };
        break;
      case 'setVariable':
        node = {
          ...baseNode,
          type: 'setVariable',
          data: {
            label: 'Definir Variável',
            variables: [{ name: 'var1', value: '{{input}}' }],
          },
        };
        break;
      case 'jsonTransform':
        node = {
          ...baseNode,
          type: 'jsonTransform',
          data: {
            label: 'Transformar JSON',
            transformCode: 'return input;',
          },
        };
        break;
      case 'database':
        node = {
          ...baseNode,
          type: 'database',
          data: {
            label: 'Banco de Dados',
            connectionString: '',
            query: 'SELECT * FROM table;',
            operation: 'select',
          },
        };
        break;
      case 'file':
        node = {
          ...baseNode,
          type: 'file',
          data: {
            label: 'Arquivo',
            operation: 'read',
            filePath: '',
          },
        };
        break;
      case 'googleSheets':
        node = {
          ...baseNode,
          type: 'googleSheets',
          data: {
            label: 'Google Sheets',
            spreadsheetUrl: '',
            sheetName: '',
            range: 'A:Z',
            method: 'csv',
            apiKey: '',
          },
        };
        break;
      case 'loop':
        node = {
          ...baseNode,
          type: 'loop',
          data: {
            label: 'Loop / Iterar',
            arraySource: 'database1.rows',
            itemVariable: 'item',
            indexVariable: 'index',
          },
        };
        break;
      default:
        return;
    }

    onAddNode(node);
  }, [onAddNode]);

  return (
    <div className="w-64 border-r bg-background flex flex-col h-full overflow-hidden" data-tour="node-panel">
      {/* Header fixo */}
      <div className="p-4 border-b flex-shrink-0">
        <h3 className="font-semibold mb-2">Adicionar Bloco</h3>
        <p className="text-xs text-muted-foreground">
          Clique nos botões abaixo para adicionar blocos ao seu workflow
        </p>
      </div>
      
      {/* Conteúdo scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 min-h-0">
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
        
        <div className="pt-4 border-t mt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase">Mensagens</h4>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('telegram')}
          >
            <span className="mr-2">📱</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Telegram</span>
              <span className="text-xs text-muted-foreground">Enviar mensagem</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('whatsapp')}
          >
            <span className="mr-2">💬</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">WhatsApp</span>
              <span className="text-xs text-muted-foreground">Enviar mensagem</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('email')}
          >
            <span className="mr-2">📧</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Email</span>
              <span className="text-xs text-muted-foreground">Enviar email</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('discord')}
          >
            <span className="mr-2">🎮</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Discord</span>
              <span className="text-xs text-muted-foreground">Webhook</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('slack')}
          >
            <span className="mr-2">💼</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Slack</span>
              <span className="text-xs text-muted-foreground">Webhook</span>
            </div>
          </Button>
        </div>
        
        <div className="pt-4 border-t mt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase">Utilitários</h4>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('delay')}
          >
            <span className="mr-2">⏱️</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Aguardar</span>
              <span className="text-xs text-muted-foreground">Pausar execução</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('setVariable')}
          >
            <span className="mr-2">📝</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Definir Variável</span>
              <span className="text-xs text-muted-foreground">Criar variáveis</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('jsonTransform')}
          >
            <span className="mr-2">🔄</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Transformar JSON</span>
              <span className="text-xs text-muted-foreground">Processar dados</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('loop')}
          >
            <span className="mr-2">🔁</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Loop / Iterar</span>
              <span className="text-xs text-muted-foreground">Repetir para cada item</span>
            </div>
          </Button>
        </div>
        
        <div className="pt-4 border-t mt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase">Dados</h4>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('database')}
          >
            <span className="mr-2">🗄️</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Banco de Dados</span>
              <span className="text-xs text-muted-foreground">SQL query</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('file')}
          >
            <span className="mr-2">📄</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Arquivo</span>
              <span className="text-xs text-muted-foreground">Ler/Escrever</span>
            </div>
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('googleSheets')}
          >
            <span className="mr-2">📊</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Google Sheets</span>
              <span className="text-xs text-muted-foreground">Ler planilha</span>
            </div>
          </Button>
        </div>
        
        <div className="pt-4 border-t mt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase">Evolution API (Gratuito)</h4>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleAddNode('evolutionApi')}
          >
            <span className="mr-2">🚀</span>
            <div className="flex flex-col items-start">
              <span className="font-medium">Evolution API</span>
              <span className="text-xs text-muted-foreground">WhatsApp, Instagram, Telegram GRÁTIS</span>
            </div>
          </Button>
        </div>
      </div>
      
      {/* Footer fixo */}
      <div className="p-4 border-t flex-shrink-0 bg-background">
        <p className="text-xs text-muted-foreground text-center">
          DuilioBot - Plataforma de Automação com IA
        </p>
      </div>
    </div>
  );
}
