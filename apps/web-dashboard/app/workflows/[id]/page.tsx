'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { WorkflowEditor } from '@/components/workflow-editor/WorkflowEditor';
import { ScheduleConfig } from '@/components/workflow-editor/ScheduleConfig';
import { Button } from '@nexus/ui';
import type { WorkflowGraph } from '@nexus/shared-types';

export default function EditWorkflowPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;
  
  const [workflow, setWorkflow] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [graph, setGraph] = useState<WorkflowGraph>({ nodes: [], edges: [] });
  const [configPanelOpen, setConfigPanelOpen] = useState(false);

  const fetchWorkflow = useCallback(async () => {
    if (!workflowId || workflowId === 'undefined') {
      console.error('Invalid workflow ID:', workflowId);
      setLoading(false);
      router.push('/workflows');
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(`/api/workflows/${workflowId}`);
      const wf = response.data.workflow;
      
      if (!wf) {
        throw new Error('Workflow not found');
      }
      
      setWorkflow(wf);
      
      // Load graph from JSON
      if (wf.nodesJson && wf.edgesJson) {
        setGraph({
          nodes: Array.isArray(wf.nodesJson) ? wf.nodesJson : [],
          edges: Array.isArray(wf.edgesJson) ? wf.edgesJson : [],
        });
      }
    } catch (error: any) {
      console.error('Error fetching workflow:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Erro desconhecido';
      alert(`Erro ao carregar workflow: ${errorMsg}`);
      router.push('/workflows');
    } finally {
      setLoading(false);
    }
  }, [workflowId, router]);

  useEffect(() => {
    if (workflowId && workflowId !== 'undefined') {
      fetchWorkflow();
    } else if (workflowId === 'undefined') {
      console.error('Workflow ID is undefined');
      alert('Erro: ID do workflow não encontrado');
      router.push('/workflows');
    }
  }, [workflowId, router, fetchWorkflow]);

  const validateWorkflow = (): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    // Check if there's at least one start node
    const startNodes = graph.nodes.filter(n => n.type === 'start');
    if (startNodes.length === 0) {
      errors.push('Workflow deve ter pelo menos um nó de início');
    }
    if (startNodes.length > 1) {
      errors.push('Workflow deve ter apenas um nó de início');
    }
    
    // Check if all edges reference existing nodes
    const nodeIds = new Set(graph.nodes.map(n => n.id));
    for (const edge of graph.edges) {
      if (!nodeIds.has(edge.source)) {
        errors.push(`Aresta ${edge.id} referencia nó inexistente: ${edge.source}`);
      }
      if (!nodeIds.has(edge.target)) {
        errors.push(`Aresta ${edge.id} referencia nó inexistente: ${edge.target}`);
      }
    }
    
    // Check for orphaned nodes (nodes with no connections)
    const connectedNodes = new Set<string>();
    graph.edges.forEach(edge => {
      connectedNodes.add(edge.source);
      connectedNodes.add(edge.target);
    });
    const orphanedNodes = graph.nodes.filter(n => n.type !== 'start' && !connectedNodes.has(n.id));
    if (orphanedNodes.length > 0) {
      errors.push(`${orphanedNodes.length} nó(s) desconectado(s) do workflow`);
    }
    
    return { valid: errors.length === 0, errors };
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      console.log('💾 EditWorkflowPage: Iniciando salvamento', {
        workflowId,
        nodesCount: graph.nodes.length,
        edgesCount: graph.edges.length,
        nodes: graph.nodes.map(n => ({
          id: n.id,
          type: n.type,
          dataKeys: Object.keys(n.data || {}),
          data: n.data,
        })),
      });
      
      // Validate workflow before saving
      const validation = validateWorkflow();
      if (!validation.valid) {
        alert(`❌ Erros de validação:\n\n${validation.errors.join('\n')}`);
        return;
      }
      
      const payload = {
        name: workflow.name,
        nodesJson: graph.nodes,
        edgesJson: graph.edges,
        triggerType: workflow.triggerType,
        scheduleCron: workflow.scheduleCron,
        isActive: workflow.isActive,
      };
      
      console.log('💾 EditWorkflowPage: Enviando para API', {
        payload: {
          ...payload,
          nodesJson: payload.nodesJson.map(n => ({
            id: n.id,
            type: n.type,
            dataKeys: Object.keys(n.data || {}),
            data: n.data, // Log completo para verificar se os dados estão corretos
          })),
        },
      });
      
      await api.patch(`/api/workflows/${workflowId}`, payload);
      
      console.log('✅ EditWorkflowPage: Workflow salvo com sucesso');
      alert('✅ Workflow salvo com sucesso!');
      fetchWorkflow(); // Reload to get updated data
    } catch (error: any) {
      console.error('❌ EditWorkflowPage: Erro ao salvar', error);
      alert(`❌ Erro ao salvar: ${error.response?.data?.error || error.message}`);
    } finally {
      setSaving(false);
    }
  };

  // Memoize callbacks to prevent unnecessary re-renders
  const handleNodesChange = useCallback((nodes: any[]) => {
    console.log('📝 EditWorkflowPage: handleNodesChange chamado', {
      nodesCount: nodes.length,
      nodes: nodes.map(n => ({ 
        id: n.id, 
        type: n.type, 
        dataKeys: Object.keys(n.data || {}),
        data: n.data, // Log completo dos dados para debug
      })),
    });
    
    setGraph(prev => {
      // Always update - React Flow creates new array references when nodes change
      // This ensures we capture all updates, including node data changes
      const newGraph = { ...prev, nodes };
      console.log('📝 EditWorkflowPage: Graph atualizado', {
        prevNodesCount: prev.nodes.length,
        newNodesCount: newGraph.nodes.length,
        nodeIds: newGraph.nodes.map(n => n.id),
        // Verificar se os dados do node atualizado estão presentes
        updatedNodeData: newGraph.nodes.find(n => nodes.some(newN => newN.id === n.id))?.data,
      });
      return newGraph;
    });
  }, []);

  const handleEdgesChange = useCallback((edges: any[]) => {
    setGraph(prev => {
      // Always update - React Flow creates new array references when edges change
      return { ...prev, edges };
    });
  }, []);

  const handleExecute = async () => {
    try {
      setExecuting(true);
      const response = await api.post(`/api/workflows/${workflowId}/execute`, {
        inputData: {},
      });
      
      // Redirect to execution details
      router.push(`/executions/${response.data.execution.id}`);
    } catch (error: any) {
      console.error('Error executing workflow:', error);
      alert(`❌ Erro ao executar: ${error.response?.data?.error || error.message}`);
      setExecuting(false);
    }
  };

  const handleExport = () => {
    const exportData = {
      name: workflow.name,
      nodes: graph.nodes,
      edges: graph.edges,
      exportedAt: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflow.name.replace(/\s+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const imported = JSON.parse(text);
        
        if (imported.nodes && imported.edges) {
          setGraph({
            nodes: imported.nodes,
            edges: imported.edges,
          });
          alert('✅ Workflow importado! Clique em "Salvar" para aplicar as mudanças.');
        } else {
          alert('❌ Formato de arquivo inválido. O arquivo deve conter "nodes" e "edges".');
        }
      } catch (error) {
        console.error('Error importing workflow:', error);
        alert('❌ Erro ao importar workflow. Verifique se o arquivo é um JSON válido.');
      }
    };
    input.click();
  };

  const handleScheduleUpdate = async (data: { triggerType: string; scheduleCron?: string; isActive: boolean }) => {
    try {
      await api.patch(`/api/workflows/${workflowId}`, {
        triggerType: data.triggerType,
        scheduleCron: data.scheduleCron,
        isActive: data.isActive,
      });
      setWorkflow({ ...workflow, ...data });
      alert('✅ Configurações salvas com sucesso!');
    } catch (error: any) {
      console.error('Error updating schedule:', error);
      alert(`❌ Erro ao salvar configurações: ${error.response?.data?.error || error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8">
        <p>Carregando workflow...</p>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="container mx-auto p-8">
        <p>Workflow não encontrado</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ marginTop: '57px' }}>
      {/* Header com título e botões - fixo */}
      <div 
        className="border-b bg-background px-3 py-1.5 flex items-center justify-between flex-shrink-0"
        style={{ height: '48px' }}
      >
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold leading-tight">{workflow.name}</h1>
          <span className="text-xs text-muted-foreground hidden sm:inline">Editando workflow</span>
        </div>
        <div className="flex gap-1.5">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setConfigPanelOpen(!configPanelOpen)}
            className={`text-xs h-7 px-2 ${configPanelOpen ? 'bg-muted' : ''}`}
          >
            {configPanelOpen ? '⚙️ Ocultar' : '⚙️ Config'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleImport} className="text-xs h-7 px-2">
            📥 Importar
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport} className="text-xs h-7 px-2">
            📤 Exportar
          </Button>
          <Button variant="outline" size="sm" onClick={handleSave} disabled={saving} className="text-xs h-7 px-2">
            {saving ? 'Salvando...' : '💾 Salvar'}
          </Button>
          <Button size="sm" onClick={handleExecute} disabled={executing || saving} className="text-xs h-7 px-2">
            {executing ? 'Executando...' : '▶️ Executar'}
          </Button>
        </div>
      </div>
      
      {/* Área principal - 3 colunas lado a lado */}
      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 57px - 48px - 40px)' }}>
        {/* Coluna 1: Sidebar de Configurações (opcional) */}
        {configPanelOpen && (
          <div 
            className="border-r bg-background flex flex-col flex-shrink-0"
            style={{ width: '320px' }}
          >
            <div className="border-b p-3 flex items-center justify-between bg-muted/50 flex-shrink-0">
              <h3 className="font-semibold text-sm">⚙️ Configurações</h3>
              <button
                onClick={() => setConfigPanelOpen(false)}
                className="text-muted-foreground hover:text-foreground text-lg leading-none w-6 h-6 flex items-center justify-center rounded hover:bg-muted transition-colors"
                aria-label="Fechar configurações"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <ScheduleConfig
                triggerType={workflow?.triggerType || 'manual'}
                scheduleCron={workflow?.scheduleCron || null}
                isActive={workflow?.isActive || false}
                onUpdate={handleScheduleUpdate}
              />
            </div>
          </div>
        )}
        
        {/* Coluna 2: Workflow Editor (sempre visível) */}
        <div className="flex-1 overflow-hidden min-w-0">
          <WorkflowEditor
            key={workflowId}
            initialNodes={graph.nodes}
            initialEdges={graph.edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
          />
        </div>
      </div>
      
      {/* Footer fixo */}
      <footer 
        className="border-t bg-background px-4 py-2 text-xs text-muted-foreground flex items-center justify-between flex-shrink-0"
        style={{ height: '40px' }}
      >
        <div>
          <span className="font-medium">DuilioBot</span> - Plataforma de Automação com IA
        </div>
        <div>
          {graph.nodes.length} bloco(s) • {graph.edges.length} conexão(ões) • {workflow?.runCount || 0} execuções
        </div>
      </footer>
    </div>
  );
}
