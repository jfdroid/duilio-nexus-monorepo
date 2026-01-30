'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Badge } from '@nexus/ui';
import { api } from '@/lib/api';
import { WorkflowEditor } from '@/components/workflow-editor/WorkflowEditor';
import type { WorkflowGraph } from '@nexus/shared-types';

// Import templates
import { TEMPLATES } from '../templates-data';

export default function TemplatePreviewPage() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.id as string;
  
  const [template, setTemplate] = useState<any>(null);
  const [graph, setGraph] = useState<WorkflowGraph>({ nodes: [], edges: [] });
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    const found = TEMPLATES.find(t => t.id === templateId);
    if (found) {
      setTemplate(found);
      setGraph({
        nodes: found.workflow.nodes,
        edges: found.workflow.edges,
      });
    }
  }, [templateId]);

  const handleImport = async () => {
    if (!template) return;
    
    setImporting(true);
    try {
      const response = await api.post('/api/workflows', {
        name: `${template.name} (Template)`,
        description: template.description,
        nodesJson: graph.nodes,
        edgesJson: graph.edges,
        triggerType: 'manual',
        isActive: false,
      });

      alert('✅ Template importado com sucesso!');
      router.push(`/workflows/${response.data.workflow.id}`);
    } catch (error: any) {
      console.error('Error importing template:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.details || error.message;
      alert(`❌ Erro ao importar template: ${errorMsg}`);
    } finally {
      setImporting(false);
    }
  };

  if (!template) {
    return (
      <div className="container mx-auto p-8">
        <p>Template não encontrado</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden" style={{ marginTop: '57px', height: 'calc(100vh - 57px)' }}>
      <div className="border-b bg-background px-4 py-2 flex items-center justify-between flex-shrink-0" style={{ position: 'sticky', top: '57px', zIndex: 40 }}>
        <div className="flex items-center gap-3">
          <span className="text-lg">{template.icon}</span>
          <div>
            <h1 className="text-xl font-bold">{template.name}</h1>
            <p className="text-xs text-muted-foreground">{template.description}</p>
          </div>
          <div className="flex gap-2 ml-2">
            <Badge variant="outline" className="text-xs">{template.workflow.nodes.length} blocos</Badge>
            <Badge variant="outline" className="text-xs">{template.workflow.edges.length} conexões</Badge>
            <Badge variant="outline" className="text-xs">{template.category}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push('/workflows/templates')}>
            ← Voltar
          </Button>
          <Button onClick={handleImport} disabled={importing}>
            {importing ? 'Importando...' : '📥 Importar Template'}
          </Button>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden">
        <WorkflowEditor
          initialNodes={graph.nodes}
          initialEdges={graph.edges}
          onNodesChange={(nodes) => setGraph(prev => ({ ...prev, nodes }))}
          onEdgesChange={(edges) => setGraph(prev => ({ ...prev, edges }))}
          showNodePanel={false}
        />
      </div>
    </div>
  );
}
