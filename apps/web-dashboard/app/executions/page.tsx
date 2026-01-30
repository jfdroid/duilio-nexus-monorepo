'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge } from '@nexus/ui';
import Link from 'next/link';

interface Execution {
  id: string;
  status: string;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  workflow: {
    id: string;
    name: string;
  };
  metadata?: {
    visitedNodes?: string[];
    currentNodeId?: string;
  };
  error?: {
    message: string;
    nodeId?: string;
  };
}

export default function ExecutionsPage() {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExecutions();
    // Refresh every 5 seconds
    const interval = setInterval(fetchExecutions, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchExecutions = async () => {
    try {
      const response = await api.get('/api/executions');
      setExecutions(response.data.executions);
    } catch (error) {
      console.error('Error fetching executions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'default';
      case 'RUNNING':
        return 'secondary';
      case 'FAILED':
        return 'destructive';
      case 'WAITING_APPROVAL':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return '✅ Concluído';
      case 'RUNNING':
        return '⚡ Executando';
      case 'FAILED':
        return '❌ Falhou';
      case 'WAITING_APPROVAL':
        return '⏸️ Aguardando Aprovação';
      case 'PENDING':
        return '⏳ Aguardando';
      default:
        return status;
    }
  };

  const formatDuration = (ms: number | null) => {
    if (!ms) return 'N/A';
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(0);
    return `${minutes}m ${seconds}s`;
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Agora';
    if (diffMins < 60) return `Há ${diffMins} min`;
    if (diffHours < 24) return `Há ${diffHours}h`;
    if (diffDays < 7) return `Há ${diffDays} dias`;
    return date.toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <div className="container mx-auto px-4 py-6">
          <p>Carregando execuções...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ marginTop: '57px', paddingTop: '2rem' }}>
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Execuções</h1>
            <p className="text-muted-foreground mt-1">
              Histórico e status de todas as execuções de workflows
            </p>
          </div>
          <Badge variant="outline" className="text-base px-3 py-1">
            {executions.length} execução(ões)
          </Badge>
        </div>

        <div className="space-y-4">
          {executions.map((execution) => (
            <Link key={execution.id} href={`/executions/${execution.id}`}>
              <Card className="hover:shadow-lg cursor-pointer transition-all border-l-4 border-l-transparent hover:border-l-primary">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1 min-w-0 space-y-4">
                      <div className="flex items-center gap-3 flex-wrap">
                        <CardTitle className="text-xl break-words">
                          {execution.workflow.name}
                        </CardTitle>
                        <Badge variant={getStatusColor(execution.status)} className="shrink-0 text-sm px-3 py-1">
                          {getStatusLabel(execution.status)}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
                        <div className="space-y-1">
                          <div className="text-muted-foreground text-xs font-medium">Iniciado</div>
                          <div className="font-semibold">
                            {formatRelativeTime(execution.startedAt)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(execution.startedAt).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </div>
                        </div>
                        
                        {execution.finishedAt && (
                          <div className="space-y-1">
                            <div className="text-muted-foreground text-xs font-medium">Finalizado</div>
                            <div className="font-semibold">
                              {formatRelativeTime(execution.finishedAt)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(execution.finishedAt).toLocaleString('pt-BR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                              })}
                            </div>
                          </div>
                        )}
                        
                        <div className="space-y-1">
                          <div className="text-muted-foreground text-xs font-medium">Duração</div>
                          <div className="font-semibold text-lg">
                            {formatDuration(execution.durationMs)}
                          </div>
                          {execution.status === 'RUNNING' && (
                            <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                              ⚡ Em andamento...
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          <div className="text-muted-foreground text-xs font-medium">Blocos Executados</div>
                          <div className="font-semibold text-lg">
                            {execution.metadata?.visitedNodes?.length || 0}
                          </div>
                          {execution.metadata?.currentNodeId && (
                            <div className="text-xs text-muted-foreground break-all">
                              <span className="font-medium">Atual:</span> {execution.metadata.currentNodeId}
                            </div>
                          )}
                          {execution.metadata?.visitedNodes && execution.metadata.visitedNodes.length > 0 && (
                            <div className="text-xs text-muted-foreground">
                              {execution.metadata.visitedNodes.slice(0, 3).join(', ')}
                              {execution.metadata.visitedNodes.length > 3 && ` +${execution.metadata.visitedNodes.length - 3} mais`}
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          <div className="text-muted-foreground text-xs font-medium">ID da Execução</div>
                          <div className="font-mono text-xs break-all bg-muted p-2 rounded">
                            {execution.id}
                          </div>
                        </div>
                      </div>
                      
                      {execution.error && (
                        <div className="mt-4 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
                          <div className="flex items-start gap-2">
                            <span className="text-destructive text-xl">⚠️</span>
                            <div className="flex-1">
                              <div className="font-semibold text-destructive mb-1">Erro na Execução</div>
                              <div className="text-destructive/90 text-sm break-words">{execution.error.message}</div>
                              {execution.error.nodeId && (
                                <div className="text-xs text-muted-foreground mt-2">
                                  <span className="font-medium">Bloco com erro:</span> {execution.error.nodeId}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="shrink-0 flex items-center text-muted-foreground">
                      <span className="text-2xl">→</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {executions.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground text-lg">Nenhuma execução ainda.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Execute um workflow para ver as execuções aqui.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
