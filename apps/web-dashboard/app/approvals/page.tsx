'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge } from '@nexus/ui';
import Link from 'next/link';

interface ApprovalExecution {
  id: string;
  workflowId: string;
  workflowName: string;
  startedAt: string;
  approvalNodeId: string | null;
  approvalRequestedAt: string | null;
  inputData: Record<string, unknown>;
  currentState: Record<string, unknown> | null;
  approvalNode: {
    id: string;
    data: {
      label?: string;
      message?: string;
    };
  } | null;
}

export default function ApprovalsPage() {
  const [executions, setExecutions] = useState<ApprovalExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingApprovals();
    // Poll for new approvals every 5 seconds
    const interval = setInterval(fetchPendingApprovals, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      const response = await api.get('/api/approvals/pending');
      setExecutions(response.data.executions || []);
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (executionId: string, approved: boolean, comment?: string) => {
    setResponding(executionId);
    try {
      await api.post(`/api/approvals/${executionId}/respond`, {
        approved,
        comment: comment || undefined,
      });
      
      alert(approved ? '✅ Aprovação concedida! O workflow continuará a execução.' : '❌ Aprovação negada. O workflow foi interrompido.');
      fetchPendingApprovals();
    } catch (error: any) {
      console.error('Error responding to approval:', error);
      alert(`❌ Erro ao processar aprovação: ${error.response?.data?.error || error.message}`);
    } finally {
      setResponding(null);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <p>Carregando aprovações pendentes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-6" style={{ marginTop: '57px', paddingTop: '2rem' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">⏸️ Aprovações Pendentes</h1>
          <p className="text-muted-foreground mt-1">
            Workflows aguardando sua aprovação para continuar
          </p>
        </div>
        <Button
          variant="outline"
          onClick={fetchPendingApprovals}
        >
          🔄 Atualizar
        </Button>
      </div>

      {executions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-2">
              🎉 Nenhuma aprovação pendente!
            </p>
            <p className="text-sm text-muted-foreground">
              Todos os workflows estão executando normalmente.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {executions.map((execution) => (
            <Card key={execution.id} className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      ⏸️ {execution.workflowName}
                      <Badge variant="outline" className="bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200">
                        Aguardando Aprovação
                      </Badge>
                    </CardTitle>
                    <CardDescription className="mt-2">
                      Iniciado em: {new Date(execution.startedAt).toLocaleString('pt-BR')}
                    </CardDescription>
                  </div>
                  <Link href={`/executions/${execution.id}`}>
                    <Button variant="outline" size="sm">
                      📊 Ver Detalhes
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {execution.approvalNode && (
                  <div className="bg-white dark:bg-amber-900/50 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                    <p className="text-sm font-semibold text-amber-900 dark:text-amber-100 mb-2">
                      📝 Mensagem de Aprovação:
                    </p>
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      {execution.approvalNode.data?.message || 'Aprovação necessária para continuar'}
                    </p>
                  </div>
                )}

                {execution.currentState && (
                  <details className="bg-muted p-3 rounded-lg">
                    <summary className="text-sm font-medium cursor-pointer">
                      🔍 Ver dados do workflow até este ponto
                    </summary>
                    <pre className="mt-2 text-xs overflow-auto max-h-48 bg-background p-3 rounded border">
                      {JSON.stringify(execution.currentState, null, 2)}
                    </pre>
                  </details>
                )}

                <div className="flex gap-2 pt-2 border-t">
                  <Button
                    onClick={() => {
                      const comment = prompt('Comentário (opcional):');
                      handleApproval(execution.id, true, comment || undefined);
                    }}
                    disabled={responding === execution.id}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  >
                    {responding === execution.id ? '⏳ Processando...' : '✅ Aprovar'}
                  </Button>
                  <Button
                    onClick={() => {
                      const comment = prompt('Motivo da rejeição (opcional):');
                      handleApproval(execution.id, false, comment || undefined);
                    }}
                    disabled={responding === execution.id}
                    variant="destructive"
                    className="flex-1"
                  >
                    {responding === execution.id ? '⏳ Processando...' : '❌ Rejeitar'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
