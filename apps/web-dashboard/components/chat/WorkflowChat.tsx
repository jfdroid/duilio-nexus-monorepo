'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@nexus/ui';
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
      content: '👋 Olá! Sou o assistente de IA do DuilioBot.\n\n**Como funciona:**\n1. Você descreve o que precisa\n2. Eu crio o workflow automaticamente\n3. O workflow aparece no editor para você editar\n\n**Exemplos:**\n• "Crie um workflow que envia email quando receber webhook do GitHub"\n• "Workflow que busca dados de API, processa com IA e envia por Telegram"\n• "Automação que monitora preços e envia alerta quando baixar"',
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

      const nodes = Array.isArray(workflow.nodesJson) ? workflow.nodesJson : [];
      const edges = Array.isArray(workflow.edgesJson) ? workflow.edgesJson : [];
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `✅ **Workflow gerado com sucesso!**\n\n**${workflow.name}**\n${workflow.description || 'Workflow de automação gerado por IA'}\n\n📊 **Estrutura:**\n• ${nodes.length} blocos criados\n• ${edges.length} conexões configuradas\n\n🔄 O workflow será importado automaticamente em 2 segundos...`,
        workflow: {
          nodes,
          edges,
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

  const [importedWorkflows, setImportedWorkflows] = useState<Set<string>>(new Set());
  
  const handleImportWorkflow = (workflow: WorkflowGraph) => {
    // Emitir evento para o componente pai importar o workflow
    window.dispatchEvent(
      new CustomEvent('import-workflow', { detail: workflow })
    );
  };

  // Auto-import workflow when generated (only once per workflow)
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (
      lastMessage?.workflow && 
      lastMessage.role === 'assistant' &&
      !importedWorkflows.has(lastMessage.id)
    ) {
      // Auto-import after a short delay to show the success message
      const timer = setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent('import-workflow', { detail: lastMessage.workflow! })
        );
        setImportedWorkflows(prev => new Set([...prev, lastMessage.id]));
      }, 2500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [messages, importedWorkflows]);

  return (
    <div className="h-full flex flex-col bg-background border-l">
      {/* Header */}
      <div className="border-b p-4 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950 dark:to-indigo-950">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              💬 Assistente de IA
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Descreva o que você precisa e eu crio o workflow automaticamente
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-lg p-4 shadow-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-muted border text-foreground'
              }`}
            >
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {msg.content.split('**').map((part, i) => 
                  i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                )}
              </div>
              {msg.workflow && (
                <div className="mt-3 pt-3 border-t border-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold">📋 Workflow Gerado:</span>
                    <span className="text-xs bg-green-100 dark:bg-green-900 px-2 py-1 rounded">
                      {msg.workflow.nodes.length} blocos • {msg.workflow.edges.length} conexões
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => handleImportWorkflow(msg.workflow!)}
                  >
                    ✅ Importar Automaticamente
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    (Será importado automaticamente em 2 segundos...)
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-muted border rounded-lg p-4 max-w-[85%]">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <p className="text-sm">🤔 Analisando sua descrição e gerando workflow...</p>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t p-4 bg-background">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Exemplo: Crie um workflow que envia email quando receber um webhook do GitHub com novo commit..."
            className="flex-1 px-4 py-3 border rounded-lg bg-background resize-none"
            disabled={loading}
            rows={3}
          />
          <Button 
            onClick={handleSend} 
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'Enviar'
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          💡 Seja específico: mencione integrações (GitHub, Telegram, Email), ações (enviar, processar, analisar) e condições
        </p>
      </div>
    </div>
  );
}
