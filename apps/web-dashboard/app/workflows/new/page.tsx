'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { WorkflowEditor } from '@/components/workflow-editor/WorkflowEditor';
import { WorkflowOnboarding, useWorkflowOnboarding } from '@/components/workflow-editor/WorkflowOnboarding';
import { WorkflowChat } from '@/components/chat/WorkflowChat';
import { api } from '@/lib/api';
import { Button } from '@nexus/ui';
import type { WorkflowNode, WorkflowEdge, WorkflowGraph } from '@nexus/shared-types';

export default function NewWorkflowPage() {
  const router = useRouter();
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const shouldShowOnboarding = useWorkflowOnboarding();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showChat, setShowChat] = useState(false);
  
  // Listen for workflow import from chat
  useEffect(() => {
    const handleImport = (event: CustomEvent<WorkflowGraph>) => {
      const workflow = event.detail;
      if (workflow.nodes && workflow.nodes.length > 0) {
        setNodes(workflow.nodes);
        setEdges(workflow.edges);
        // Auto-fill name if not set
        if (!name.trim() && workflow.nodes.length > 0) {
          const workflowName = (workflow.nodes[0]?.data as any)?.label || 'Workflow Gerado por IA';
          setName(workflowName);
        }
        // Close chat and show success
        setShowChat(false);
        // Show subtle notification instead of alert
        const notification = document.createElement('div');
        notification.className = 'fixed top-20 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        notification.textContent = '✅ Workflow importado! Agora você pode editar e salvar.';
        document.body.appendChild(notification);
        setTimeout(() => {
          notification.remove();
        }, 3000);
      }
    };

    window.addEventListener('import-workflow', handleImport as EventListener);
    return () => {
      window.removeEventListener('import-workflow', handleImport as EventListener);
    };
  }, [name]);

  // Only show onboarding after component mounts (client-side only)
  useEffect(() => {
    if (shouldShowOnboarding) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        setShowOnboarding(true);
      }, 500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [shouldShowOnboarding]);

  const validateWorkflow = (): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // 1. Check if workflow has nodes
    if (nodes.length === 0) {
      errors.push('Workflow não possui blocos. Adicione pelo menos um bloco.');
      return { valid: false, errors };
    }

    // 2. Check if there's a start node
    const hasStartNode = nodes.some(n => n.type === 'start');
    if (!hasStartNode) {
      errors.push('Workflow precisa ter um bloco "Início".');
    }

    // 3. Check if nodes are connected (at least one edge)
    if (edges.length === 0 && nodes.length > 1) {
      errors.push('Os blocos precisam estar conectados. Conecte os blocos arrastando das saídas para as entradas.');
    }

    // 4. Check LLM nodes for model configuration (async check removed for sync validation)
    const llmNodes = nodes.filter(n => n.type === 'llm');
    for (const llmNode of llmNodes) {
      const modelName = (llmNode.data as any)?.model;
      if (!modelName) {
        errors.push(`Bloco LLM "${(llmNode.data as any)?.label || llmNode.id}" não tem modelo configurado.`);
      }
    }

    // 5. Check for orphaned nodes (nodes without connections)
    const connectedNodeIds = new Set<string>();
    edges.forEach(edge => {
      connectedNodeIds.add(edge.source);
      connectedNodeIds.add(edge.target);
    });
    
    const orphanedNodes = nodes.filter(n => 
      n.type !== 'start' && 
      !connectedNodeIds.has(n.id) && 
      nodes.length > 1
    );
    
    if (orphanedNodes.length > 0) {
      errors.push(
        `${orphanedNodes.length} bloco(s) não estão conectados: ` +
        orphanedNodes.map(n => (n.data as any)?.label || n.id).join(', ')
      );
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Por favor, digite um nome para o workflow');
      return;
    }

    if (nodes.length === 0) {
      alert('Por favor, adicione pelo menos um bloco ao workflow');
      return;
    }

    // Validate workflow before saving
    const validation = await validateWorkflow();
    if (!validation.valid) {
      const errorMsg = '⚠️ Avisos de validação:\n\n' + validation.errors.join('\n') + 
        '\n\nDeseja salvar mesmo assim?';
      const confirmed = window.confirm(errorMsg);
      if (!confirmed) {
        return;
      }
    }

    setSaving(true);
    try {
      console.log('💾 Salvando workflow...', { name, nodesCount: nodes.length, edgesCount: edges.length });
      
      const response = await api.post('/api/workflows', {
        name,
        nodesJson: nodes,
        edgesJson: edges,
        triggerType: 'manual',
      }, {
        timeout: 30000, // 30 seconds
      });
      
      console.log('✅ Workflow salvo:', response.data);
      router.push('/workflows');
    } catch (error: any) {
      console.error('❌ Error saving workflow:', error);
      
      let errorMsg = 'Erro ao salvar workflow.';
      let details = '';
      
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        errorMsg = 'Timeout ao salvar workflow.';
        details = 'O API Gateway pode estar lento ou não está respondendo. Verifique se está rodando.';
      } else if (error.response) {
        // Server responded with error
        const status = error.response.status;
        if (status === 401) {
          errorMsg = 'Não autorizado. Faça login novamente.';
          details = 'Seu token de autenticação pode ter expirado ou é inválido.';
          // Redirect to login after showing error
          setTimeout(() => {
            localStorage.removeItem('token');
            router.push('/auth/login');
          }, 3000);
        } else if (status === 400) {
          errorMsg = 'Dados inválidos.';
          details = error.response.data?.error || error.response.data?.details || 'Verifique os dados do workflow.';
        } else if (status === 500) {
          errorMsg = 'Erro interno do servidor.';
          details = error.response.data?.details || error.response.data?.error || 'O servidor encontrou um erro.';
        } else {
          errorMsg = error.response.data?.error || `Erro do servidor: ${status}`;
          details = error.response.data?.details || error.response.data?.message || '';
        }
      } else if (error.request) {
        // Request was made but no response
        errorMsg = 'Não foi possível conectar ao API Gateway.';
        details = 'Verifique se o API Gateway está rodando em http://localhost:3000';
      } else if (error.message) {
        errorMsg = error.message;
      }
      
      alert(
        `❌ ${errorMsg}\n\n${details}\n\n` +
        `📋 Verifique:\n` +
        `1. API Gateway está rodando? (cd apps/api-gateway && pnpm dev)\n` +
        `2. Verifique o console do navegador (F12) para mais detalhes`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col overflow-hidden" style={{ marginTop: '57px', height: 'calc(100vh - 57px)' }}>
      <WorkflowOnboarding
        run={showOnboarding}
        onComplete={() => setShowOnboarding(false)}
      />
      {/* Header fixo - não scrolla */}
      <div className="border-b px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 flex-shrink-0 z-40" style={{ position: 'sticky', top: '57px' }}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 flex items-center gap-3">
            <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">
              Nome:
            </label>
            <input
              type="text"
              placeholder="Ex: Teste GitHub API"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-lg font-semibold bg-transparent border-b-2 border-blue-500 focus:border-blue-700 outline-none flex-1 max-w-md"
              data-tour="workflow-name"
            />
          </div>
          <div className="flex gap-2">
            <Button 
              variant={showChat ? "default" : "outline"} 
              size="sm"
              onClick={() => setShowChat(!showChat)}
              className={showChat ? "bg-purple-600 hover:bg-purple-700 text-white" : ""}
            >
              {showChat ? '✕ Fechar Chat' : '💬 Criar com IA'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => router.back()}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving || !name.trim() || nodes.length === 0}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4"
              data-tour="save-button"
            >
              {saving ? '💾 Salvando...' : '💾 Salvar'}
            </Button>
          </div>
        </div>
        {(!name.trim() || nodes.length === 0) ? (
          <div className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
            {!name.trim() && '⚠️ Digite um nome para o workflow. '}
            {nodes.length === 0 && '⚠️ Adicione pelo menos um bloco ao workflow.'}
          </div>
        ) : (
          <div className="text-xs text-green-600 dark:text-green-400 mt-1">
            ✅ Workflow pronto! Clique em <strong>&quot;💾 Salvar&quot;</strong> acima para salvar.
          </div>
        )}
      </div>
      {/* Área principal - Editor + Sidebars */}
      <div className="flex-1 flex overflow-hidden relative min-h-0">
        {/* Main Editor - Always visible */}
        <div className={`flex-1 transition-all duration-300 min-w-0 ${showChat ? 'mr-[400px]' : ''}`}>
          <WorkflowEditor
            initialNodes={nodes}
            initialEdges={edges}
            onNodesChange={setNodes}
            onEdgesChange={setEdges}
          />
        </div>
        
        {/* Chat Sidebar - Slides in from right */}
        {showChat && (
          <div 
            className="absolute right-0 top-0 bottom-0 w-[400px] bg-background border-l shadow-2xl z-50 flex-shrink-0"
            style={{
              animation: 'slideInRight 0.3s ease-out'
            }}
          >
            <WorkflowChat />
          </div>
        )}
      </div>
      
      {/* Footer fixo - não scrolla */}
      <footer className="border-t bg-background px-4 py-2 text-xs text-muted-foreground flex items-center justify-between flex-shrink-0">
        <div>
          <span className="font-medium">DuilioBot</span> - Plataforma de Automação com IA
        </div>
        <div>
          {nodes.length} bloco(s) • {edges.length} conexão(ões)
        </div>
      </footer>
    </div>
  );
}
