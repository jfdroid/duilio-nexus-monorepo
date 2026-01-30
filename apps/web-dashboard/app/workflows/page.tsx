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
      <div className="container mx-auto p-8">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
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
          <Card key={workflow.id}>
            <CardHeader>
              <CardTitle>{workflow.name}</CardTitle>
              <CardDescription>{workflow.description || 'No description'}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Trigger: {workflow.triggerType}
                </p>
                <p className="text-sm text-muted-foreground">
                  Runs: {workflow.runCount}
                </p>
                <div className="flex gap-2 mt-4">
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
            <p className="text-muted-foreground">No workflows yet. Create your first workflow!</p>
            <Link href="/workflows/new">
              <Button className="mt-4">Create Workflow</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
