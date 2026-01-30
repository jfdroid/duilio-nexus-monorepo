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
      <div className="container mx-auto p-8">
        <p>Loading executions...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Execuções</h1>
        <Badge variant="outline">{executions.length} execução(ões)</Badge>
      </div>

      <div className="space-y-3">
        {executions.map((execution) => (
          <Link key={execution.id} href={`/executions/${execution.id}`}>
            <Card className="hover:bg-accent cursor-pointer transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-lg mb-0 truncate">
                        {execution.workflow.name}
                      </CardTitle>
                      <Badge variant={getStatusColor(execution.status)} className="shrink-0">
                        {getStatusLabel(execution.status)}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Iniciado:</span>
                        <div className="font-medium">
                          {formatRelativeTime(execution.startedAt)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(execution.startedAt).toLocaleString('pt-BR')}
                        </div>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground">Duração:</span>
                        <div className="font-medium">
                          {formatDuration(execution.durationMs)}
                        </div>
                        {execution.status === 'RUNNING' && (
                          <div className="text-xs text-blue-600 dark:text-blue-400">
                            Em andamento...
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground">Blocos executados:</span>
                        <div className="font-medium">
                          {execution.metadata?.visitedNodes?.length || 0}
                        </div>
                        {execution.metadata?.currentNodeId && (
                          <div className="text-xs text-muted-foreground truncate">
                            Atual: {execution.metadata.currentNodeId.substring(0, 20)}...
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground">ID:</span>
                        <div className="font-mono text-xs truncate">
                          {execution.id.substring(0, 8)}...
                        </div>
                        {execution.error && (
                          <div className="text-xs text-destructive mt-1 truncate" title={execution.error.message}>
                            ⚠️ {execution.error.message.substring(0, 30)}...
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {execution.error && (
                      <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-sm">
                        <div className="font-medium text-destructive">Erro:</div>
                        <div className="text-destructive/80">{execution.error.message}</div>
                        {execution.error.nodeId && (
                          <div className="text-xs text-muted-foreground mt-1">
                            No bloco: {execution.error.nodeId}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="shrink-0">
                    <div className="text-xs text-muted-foreground">→</div>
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
            <p className="text-muted-foreground">Nenhuma execução ainda.</p>
            <p className="text-sm text-muted-foreground mt-2">
              Execute um workflow para ver as execuções aqui.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
