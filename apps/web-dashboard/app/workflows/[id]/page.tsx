'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { WorkflowEditor } from '@/components/workflow-editor/WorkflowEditor';
import { api } from '@/lib/api';
import { Button } from '@nexus/ui';
import type { WorkflowNode, WorkflowEdge } from '@nexus/shared-types';

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  nodesJson: WorkflowNode[];
  edgesJson: WorkflowEdge[];
  triggerType: string;
}

export default function EditWorkflowPage() {
  const router = useRouter();
  const params = useParams();
  const workflowId = params.id as string;
  
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkflow();
  }, [workflowId]);

  const fetchWorkflow = async () => {
    try {
      const response = await api.get(`/api/workflows/${workflowId}`);
      const wf = response.data.workflow;
      setWorkflow(wf);
      setName(wf.name);
      setNodes((wf.nodesJson as any) || []);
      setEdges((wf.edgesJson as any) || []);
    } catch (error) {
      console.error('Error fetching workflow:', error);
      alert('Erro ao carregar workflow');
      router.push('/workflows');
    } finally {
      setLoading(false);
    }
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

    setSaving(true);
    try {
      await api.patch(`/api/workflows/${workflowId}`, {
        name,
        nodesJson: nodes,
        edgesJson: edges,
        triggerType: workflow?.triggerType || 'manual',
      });
      alert('Workflow salvo com sucesso!');
    } catch (error) {
      console.error('Error saving workflow:', error);
      alert('Erro ao salvar workflow. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleExecute = async () => {
    if (!workflow) return;

    setExecuting(true);
    try {
      console.log('🚀 Executando workflow...', { workflowId, workflowName: workflow.name });
      
      const response = await api.post(`/api/workflows/${workflowId}/execute`, {
        inputData: {},
      }, {
        timeout: 30000, // 30 second timeout (allows time for DB operations and queue)
      });
      
      console.log('✅ Resposta recebida:', response.data);
      
      const executionId = response.data.execution?.id;
      if (executionId) {
        console.log('✅ Execution criada:', executionId);
        // Redirect immediately to execution page
        router.push(`/executions/${executionId}`);
        // Don't reset executing state - let the execution page handle it
        return;
      } else {
        console.error('❌ Execution criada mas sem ID:', response.data);
        throw new Error('Execução criada mas sem ID retornado');
      }
    } catch (error: any) {
      console.error('❌ Error executing workflow:', error);
      setExecuting(false);
      
      let errorMsg = 'Erro desconhecido';
      let details = '';
      
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        errorMsg = 'Timeout ao criar execução. O API Gateway pode estar lento ou não está respondendo.';
        details = 'O timeout aconteceu antes mesmo de criar a execução. Verifique se o API Gateway está rodando e respondendo.';
      } else if (error.response) {
        // Server responded with error
        errorMsg = error.response.data?.error || `Erro do servidor: ${error.response.status}`;
        details = error.response.data?.details || '';
      } else if (error.request) {
        // Request was made but no response
        errorMsg = 'Não foi possível conectar ao API Gateway.';
        details = 'Verifique se o API Gateway está rodando em http://localhost:3000';
      } else if (error.message) {
        errorMsg = error.message;
      }
      
      alert(
        `❌ Erro ao executar workflow\n\n${errorMsg}\n\n` +
        (details ? `${details}\n\n` : '') +
        `📋 Verifique:\n` +
        `1. API Gateway está rodando? (cd apps/api-gateway && pnpm dev)\n` +
        `2. Worker Engine está rodando? (cd apps/worker-engine && pnpm dev)\n` +
        `3. Redis está rodando? (docker-compose ps | grep redis)`
      );
    }
  };

  const handleDelete = async () => {
    if (!workflow) return;

    const confirmed = window.confirm(
      `⚠️ Tem certeza que deseja deletar o workflow "${workflow.name}"?\n\n` +
      `Esta ação não pode ser desfeita e todas as execuções relacionadas serão mantidas no histórico.`
    );

    if (!confirmed) return;

    setDeleting(true);
    try {
      await api.delete(`/api/workflows/${workflowId}`);
      alert('✅ Workflow deletado com sucesso!');
      router.push('/workflows');
    } catch (error: any) {
      console.error('Error deleting workflow:', error);
      const errorMsg = error.response?.data?.error || 'Erro ao deletar workflow';
      alert(`❌ Erro ao deletar workflow: ${errorMsg}`);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Carregando workflow...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="border-b p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
        <div className="flex items-center justify-between mb-2">
          <div className="flex-1">
            <label className="text-sm font-medium text-muted-foreground block mb-1">
              Nome do Workflow
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-2xl font-bold bg-transparent border-b-2 border-blue-500 focus:border-blue-700 outline-none w-full max-w-md"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push('/workflows')}>
              ← Voltar
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving || deleting || !name.trim() || nodes.length === 0}
              variant="outline"
            >
              {saving ? '💾 Salvando...' : '💾 Salvar'}
            </Button>
            <Button 
              onClick={handleExecute} 
              disabled={executing || deleting || nodes.length === 0}
              className="bg-green-600 hover:bg-green-700 text-white px-6"
            >
              {executing ? '⚡ Executando...' : '▶️ Executar Workflow'}
            </Button>
            <Button 
              onClick={handleDelete} 
              disabled={deleting || saving || executing}
              variant="destructive"
              className="px-4"
            >
              {deleting ? '🗑️ Deletando...' : '🗑️ Deletar'}
            </Button>
          </div>
        </div>
        <div className="text-sm text-muted-foreground mt-2">
          💡 <strong>Dica:</strong> Clique em um bloco para configurá-lo. Depois clique em "Executar Workflow" para testar.
        </div>
      </div>
      <div className="flex-1">
        <WorkflowEditor
          initialNodes={nodes}
          initialEdges={edges}
          onNodesChange={setNodes}
          onEdgesChange={setEdges}
        />
      </div>
    </div>
  );
}
