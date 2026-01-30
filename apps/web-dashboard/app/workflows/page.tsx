'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@nexus/ui';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  triggerType: string;
  createdAt: string;
  updatedAt: string;
  runCount: number;
}

export default function WorkflowsPage() {
  const { user, loading: authLoading } = useAuth();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      fetchWorkflows();
    }
  }, [authLoading, user]);

  const fetchWorkflows = async () => {
    try {
      const response = await api.get('/api/workflows');
      setWorkflows(response.data.workflows);
    } catch (error) {
      console.error('Error fetching workflows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (workflowId: string, workflowName: string) => {
    const confirmed = window.confirm(
      `⚠️ Tem certeza que deseja deletar o workflow "${workflowName}"?\n\n` +
      `Esta ação não pode ser desfeita e todas as execuções relacionadas serão mantidas no histórico.`
    );

    if (!confirmed) return;

    setDeletingId(workflowId);
    try {
      await api.delete(`/api/workflows/${workflowId}`);
      // Remove from list immediately for better UX
      setWorkflows(workflows.filter(w => w.id !== workflowId));
      alert('✅ Workflow deletado com sucesso!');
    } catch (error: any) {
      console.error('Error deleting workflow:', error);
      const errorMsg = error.response?.data?.error || 'Erro ao deletar workflow';
      alert(`❌ Erro ao deletar workflow: ${errorMsg}`);
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <div className="container mx-auto px-4 py-6">
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen" style={{ marginTop: '57px', paddingTop: '2rem' }}>
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Workflows</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie seus workflows de automação
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/workflows/templates">
              <Button variant="outline">📋 Ver Templates</Button>
            </Link>
            <Link href="/workflows/new">
              <Button className="bg-blue-600 hover:bg-blue-700">
                ➕ Criar Workflow
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {workflows.map((workflow) => (
            <Card key={workflow.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg break-words">{workflow.name}</CardTitle>
                    <CardDescription className="mt-1 break-words">
                      {workflow.description || 'Sem descrição'}
                    </CardDescription>
                  </div>
                  {workflow.isActive && (
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 shrink-0">
                      Ativo
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground block mb-1">Tipo de Trigger:</span>
                      <span className="font-medium capitalize">{workflow.triggerType}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-1">Execuções:</span>
                      <span className="font-medium">{workflow.runCount}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-1">Criado em:</span>
                      <span className="font-medium text-xs">{formatDate(workflow.createdAt)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-1">Atualizado em:</span>
                      <span className="font-medium text-xs">{formatDate(workflow.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4 pt-4 border-t">
                    <Link href={`/workflows/${workflow.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        ✏️ Editar
                      </Button>
                    </Link>
                    <Link href={`/executions?workflow=${workflow.id}`}>
                      <Button variant="outline" size="sm">
                        📊 Execuções
                      </Button>
                    </Link>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(workflow.id, workflow.name)}
                      disabled={deletingId === workflow.id}
                      className="px-3"
                    >
                      {deletingId === workflow.id ? '🗑️...' : '🗑️'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {workflows.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Nenhum workflow ainda. Crie seu primeiro workflow!</p>
              <Link href="/workflows/new">
                <Button className="mt-4">Criar Workflow</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
