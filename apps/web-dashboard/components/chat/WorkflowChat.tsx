'use client';

import { useState, useRef, useEffect } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@nexus/ui';
import { api } from '@/lib/api';
import type { WorkflowGraph } from '@nexus/shared-types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  workflow?: WorkflowGraph;
}

export function WorkflowChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Olá! Sou o assistente do DuilioBot. Descreva o workflow que você quer criar e eu vou gerar para você! 🚀\n\nExemplo: "Crie um workflow que envia email quando receber um webhook do GitHub"',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Chamar API para gerar workflow com LLM
      const response = await api.post('/api/workflows/generate', {
        description: input,
      });

      const workflow = response.data.workflow;

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `✅ Workflow gerado com sucesso!\n\n**${workflow.name}**\n${workflow.description || ''}\n\nClique em "Importar Workflow" para adicionar ao seu editor.`,
        workflow: {
          nodes: workflow.nodesJson || [],
          edges: workflow.edgesJson || [],
        },
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ Erro ao gerar workflow: ${error.response?.data?.error || error.message}\n\nTente descrever de forma mais específica o que você precisa.`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleImportWorkflow = (workflow: WorkflowGraph) => {
    // Emitir evento para o componente pai importar o workflow
    window.dispatchEvent(
      new CustomEvent('import-workflow', { detail: workflow })
    );
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>💬 Criar Workflow por Chat</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-muted text-foreground'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.workflow && (
                  <Button
                    size="sm"
                    className="mt-2"
                    onClick={() => handleImportWorkflow(msg.workflow!)}
                  >
                    📥 Importar Workflow
                  </Button>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg p-3">
                <p>🤔 Pensando...</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Descreva o workflow que você quer criar..."
            className="flex-1 px-4 py-2 border rounded-md bg-background"
            disabled={loading}
          />
          <Button onClick={handleSend} disabled={loading || !input.trim()}>
            Enviar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
