'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Button } from '@nexus/ui';

interface Execution {
  id: string;
  status: string;
  inputData: Record<string, unknown>;
  outputData: Record<string, unknown> | null;
  currentState: Record<string, unknown> | null;
  logs: Array<{
    timestamp: string;
    level: string;
    message: string;
    nodeId?: string;
    metadata?: Record<string, unknown>;
  }>;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  errorMessage: string | null;
  errorStack: string | null;
  checkpointId: string | null;
  approvalNodeId: string | null;
  approvalRequestedAt: string | null;
  approvalResponse: Record<string, unknown> | null;
  workflow: {
    id: string;
    name: string;
    nodesJson: any;
    edgesJson: any;
  };
}

export default function ExecutionDetailPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [execution, setExecution] = useState<Execution | null>(null);
  const [loading, setLoading] = useState(true);
  const [logFilter, setLogFilter] = useState<'all' | 'error' | 'warn' | 'info'>('all');
  const [logSearch, setLogSearch] = useState('');

  const fetchExecution = useCallback(async () => {
    try {
      const response = await api.get(`/api/executions/${id}`);
      setExecution(response.data.execution);
    } catch (error) {
      console.error('Error fetching execution:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchExecution();
  }, [fetchExecution]);

  useEffect(() => {
    // Poll for updates every 2 seconds if still running
    if (!execution) return;
    
    const status = execution.status;
    if (!['PENDING', 'RUNNING', 'WAITING_APPROVAL'].includes(status)) {
      return; // Don't poll if completed or failed
    }

    const interval = setInterval(fetchExecution, 2000);
    return () => clearInterval(interval);
  }, [execution?.status, fetchExecution]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'default';
      case 'RUNNING':
      case 'PENDING':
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
      case 'PENDING':
        return '⏳ Aguardando processamento...';
      case 'RUNNING':
        return '⚡ Executando...';
      case 'COMPLETED':
        return '✅ Concluído';
      case 'FAILED':
        return '❌ Falhou';
      case 'WAITING_APPROVAL':
        return '⏸️ Aguardando aprovação';
      default:
        return status;
    }
  };

  if (loading && !execution) {
    return (
      <div className="container mx-auto p-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <p>Carregando execução...</p>
        </div>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="container mx-auto p-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
          <h2 className="text-lg font-semibold text-destructive mb-2">Execução não encontrada</h2>
          <p className="text-sm text-muted-foreground">
            A execução pode não ter sido criada ou foi removida.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-7xl" style={{ marginTop: '57px', paddingTop: '2rem' }}>
      {/* Header Melhorado */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">Detalhes da Execução</h1>
            <Badge variant={getStatusColor(execution.status)} className="text-base px-3 py-1">
              {getStatusLabel(execution.status)}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>📋 Workflow: <strong className="text-foreground">{execution.workflow.name}</strong></span>
            {execution.durationMs && (
              <span>⏱️ Duração: <strong className="text-foreground">{(execution.durationMs / 1000).toFixed(2)}s</strong></span>
            )}
            {execution.logs.length > 0 && (
              <span>📊 Logs: <strong className="text-foreground">{execution.logs.length}</strong></span>
            )}
          </div>
        </div>
      </div>

      {execution.status === 'PENDING' && (
        <div className="bg-amber-50 dark:bg-amber-950 border-2 border-amber-300 dark:border-amber-700 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <span className="text-4xl">⏳</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100 mb-2">
                Aguardando processamento pelo Worker Engine
              </h3>
              <p className="text-sm text-amber-800 dark:text-amber-200 mb-4">
                A execução foi criada com sucesso e está na fila, aguardando o Worker Engine processar.
              </p>
              
              <div className="bg-white dark:bg-amber-900/30 p-4 rounded-lg border border-amber-200 dark:border-amber-800 mb-4">
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-100 mb-3">
                  🔧 Passos para resolver:
                </p>
                <ol className="text-sm text-amber-800 dark:text-amber-200 space-y-2 list-decimal list-inside">
                  <li>
                    <strong>Abra um novo terminal</strong>
                  </li>
                  <li>
                    Execute: 
                    <code className="bg-amber-200 dark:bg-amber-800 px-2 py-1 rounded ml-2 font-mono text-xs">
                      cd apps/worker-engine && pnpm dev
                    </code>
                  </li>
                  <li>
                    Você deve ver no terminal: 
                    <code className="bg-amber-200 dark:bg-amber-800 px-2 py-1 rounded ml-2 font-mono text-xs">
                      🚀 Worker Engine started
                    </code>
                  </li>
                  <li>
                    <strong>Aguarde alguns segundos</strong> - o workflow será processado automaticamente
                  </li>
                  <li>
                    Esta página será atualizada automaticamente quando o processamento começar
                  </li>
                </ol>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-amber-100 dark:bg-amber-900/50 p-3 rounded border border-amber-200 dark:border-amber-800">
                  <p className="text-xs font-semibold text-amber-900 dark:text-amber-100 mb-1">
                    ⏱️ Tempo de espera
                  </p>
                  <p className="text-lg font-bold text-amber-700 dark:text-amber-300">
                    {execution.startedAt 
                      ? `${Math.floor((Date.now() - new Date(execution.startedAt).getTime()) / 1000)}s`
                      : '0s'
                    }
                  </p>
                </div>
                <div className="bg-amber-100 dark:bg-amber-900/50 p-3 rounded border border-amber-200 dark:border-amber-800">
                  <p className="text-xs font-semibold text-amber-900 dark:text-amber-100 mb-1">
                    📊 Logs recebidos
                  </p>
                  <p className="text-lg font-bold text-amber-700 dark:text-amber-300">
                    {execution.logs.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {execution.status === 'RUNNING' && (
        <div className="bg-blue-50 dark:bg-blue-950 border-2 border-blue-300 dark:border-blue-700 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <span className="text-4xl animate-pulse">⚡</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-2">
                Executando workflow...
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-200 mb-4">
                O workflow está sendo processado pelo Worker Engine. Esta página será atualizada automaticamente a cada 2 segundos.
              </p>
              {execution.logs.length > 0 && (
                <div className="bg-white dark:bg-blue-900/30 p-3 rounded border border-blue-200 dark:border-blue-800">
                  <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
                    📝 Último log:
                  </p>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    {execution.logs[execution.logs.length - 1]?.message || 'N/A'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cards de Informações - Layout Melhorado */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>⏱️ Informações da Execução</CardTitle>
            <CardDescription>Dados temporais e identificação</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">ID da Execução</span>
              <p className="font-mono text-xs mt-1 break-all bg-muted p-2 rounded">{execution.id}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Iniciado</span>
                <p className="text-sm mt-1">{new Date(execution.startedAt).toLocaleString('pt-BR')}</p>
              </div>
              {execution.finishedAt && (
                <div>
                  <span className="text-xs font-semibold text-muted-foreground uppercase">Finalizado</span>
                  <p className="text-sm mt-1">{new Date(execution.finishedAt).toLocaleString('pt-BR')}</p>
                </div>
              )}
            </div>
            {execution.durationMs && (
              <div className="bg-green-50 dark:bg-green-950 p-3 rounded border border-green-200 dark:border-green-800">
                <span className="text-xs font-semibold text-green-700 dark:text-green-300 uppercase">Duração Total</span>
                <p className="text-lg mt-1 font-bold text-green-600 dark:text-green-400">
                  {(execution.durationMs / 1000).toFixed(2)}s
                </p>
              </div>
            )}
            {!execution.finishedAt && execution.startedAt && (
              <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded border border-blue-200 dark:border-blue-800">
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase">Tempo Decorrido</span>
                <p className="text-lg mt-1 font-bold text-blue-600 dark:text-blue-400">
                  {Math.floor((Date.now() - new Date(execution.startedAt).getTime()) / 1000)}s
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informações do Workflow</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Nome</span>
              <p className="text-sm mt-1 font-semibold">{execution.workflow.name}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Workflow ID</span>
              <p className="font-mono text-xs mt-1 break-all">{execution.workflow.id}</p>
            </div>
            {execution.workflow.nodesJson && Array.isArray(execution.workflow.nodesJson) && (
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Blocos Executados</span>
                <p className="text-sm mt-1 mb-2">
                  {execution.workflow.nodesJson.length} bloco(s) no workflow
                </p>
                <div className="mt-2 space-y-2">
                  {execution.workflow.nodesJson.map((node: any) => {
                    const hasOutput = execution.outputData && execution.outputData[node.id] !== undefined;
                    return (
                      <div 
                        key={node.id} 
                        className={`text-xs px-3 py-2 rounded border ${
                          hasOutput 
                            ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800' 
                            : 'bg-muted border-border'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {node.type === 'start' && '🟢'}
                            {node.type === 'http' && '🔵'}
                            {node.type === 'llm' && '🟣'}
                            {node.type === 'approval' && '🟡'}
                            {node.type === 'condition' && '⚪'}
                            {' '}
                            {node.data?.label || node.type}
                          </span>
                          {hasOutput && (
                            <Badge variant="default" className="text-xs ml-auto">
                              ✅ Executado
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono mt-1">{node.id}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {(execution.errorMessage || execution.checkpointId || execution.approvalNodeId || execution.status === 'PENDING') && (
          <Card>
            <CardHeader>
              <CardTitle>🔍 Diagnóstico & Debug</CardTitle>
              <CardDescription>Informações técnicas para troubleshooting</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {execution.errorMessage ? (
                <>
                  <div className="bg-destructive/10 border border-destructive rounded p-3">
                    <span className="text-xs font-semibold text-destructive uppercase">Erro</span>
                    <p className="text-sm mt-1 text-destructive font-semibold">{execution.errorMessage}</p>
                  </div>
                  {execution.errorStack && (
                    <details className="mt-2">
                      <summary className="text-xs text-muted-foreground cursor-pointer font-semibold">
                        Ver Stack Trace completo
                      </summary>
                      <pre className="text-xs mt-2 bg-muted p-3 rounded overflow-auto max-h-48 border">
                        {execution.errorStack}
                      </pre>
                    </details>
                  )}
                </>
              ) : (
                <div className="text-sm text-muted-foreground">
                  ✅ Nenhum erro registrado
                </div>
              )}
              
              {execution.checkpointId && (
                <div>
                  <span className="text-xs font-semibold text-muted-foreground uppercase">Checkpoint ID</span>
                  <p className="font-mono text-xs mt-1 bg-muted p-2 rounded">{execution.checkpointId}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Usado para retomar execução após interrupção
                  </p>
                </div>
              )}
              
              {execution.approvalNodeId && execution.status === 'WAITING_APPROVAL' && (
                <div className="bg-yellow-50 dark:bg-yellow-950 border-2 border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <span className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 uppercase">
                        ⏸️ Aguardando Aprovação Manual
                      </span>
                      <p className="text-sm mt-1 font-semibold">Nó: <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">{execution.approvalNodeId}</code></p>
                      {execution.approvalRequestedAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Solicitado: {new Date(execution.approvalRequestedAt).toLocaleString('pt-BR')}
                        </p>
                      )}
                    </div>
                    <Link href="/approvals">
                      <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700 text-white">
                        📋 Ir para Aprovações
                      </Button>
                    </Link>
                  </div>
                </div>
              )}

              {execution.status === 'PENDING' && (
                <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded p-3">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 mb-2">
                    ⚠️ Status: PENDING
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    A execução está na fila do Redis aguardando o Worker Engine processar.
                    <br />
                    <strong>Verifique se o Worker Engine está rodando!</strong>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Resultados por Nó - Visualização Organizada */}
      {execution.outputData && Object.keys(execution.outputData).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>📊 Resultados por Bloco</CardTitle>
            <CardDescription>
              Dados retornados por cada bloco do workflow
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from(new Set(Object.keys(execution.outputData!))).map((nodeId: string) => {
              const nodeOutput = (execution.outputData as any)[nodeId];
              // Encontrar informações do nó
              const node = execution.workflow.nodesJson?.find((n: any) => n.id === nodeId);
              const nodeType = node?.type || 'unknown';
              const nodeLabel = node?.data?.label || nodeId;
              
              // Determinar tipo de resultado para futuras melhorias
              // const resultType = nodeOutput?.data ? 'http' : typeof nodeOutput === 'string' ? 'text' : 'object';
              
              return (
                <div key={nodeId} className="border rounded-lg p-4 bg-card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {nodeType === 'start' && '🟢 Início'}
                          {nodeType === 'http' && '🔵 HTTP'}
                          {nodeType === 'llm' && '🟣 IA'}
                          {nodeType === 'approval' && '🟡 Aprovação'}
                          {nodeType === 'condition' && '⚪ Condição'}
                          {!['start', 'http', 'llm', 'approval', 'condition'].includes(nodeType) && nodeType}
                        </Badge>
                        <span className="font-semibold text-sm">{nodeLabel}</span>
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">{nodeId}</p>
                    </div>
                    {nodeOutput?.status && (
                      <Badge 
                        variant={nodeOutput.status >= 200 && nodeOutput.status < 300 ? 'default' : 'destructive'}
                        className="text-xs"
                      >
                        HTTP {nodeOutput.status}
                      </Badge>
                    )}
                  </div>
                  
                  {/* Preview do resultado */}
                  {nodeOutput?.data && (
                    <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded p-3 mb-3">
                      <p className="text-xs font-semibold text-green-700 dark:text-green-300 mb-2">
                        ✅ Dados Recebidos:
                      </p>
                      <div className="space-y-2">
                        {typeof nodeOutput.data === 'object' && nodeOutput.data !== null ? (
                          Object.entries(nodeOutput.data).slice(0, 5).map(([key, value]: [string, any]) => (
                            <div key={key} className="text-sm">
                              <span className="font-semibold text-green-800 dark:text-green-200">{key}:</span>{' '}
                              <span className="text-green-700 dark:text-green-300">
                                {typeof value === 'string' 
                                  ? (value.length > 50 ? `${value.substring(0, 50)}...` : value)
                                  : typeof value === 'object'
                                  ? JSON.stringify(value).substring(0, 50) + '...'
                                  : String(value)
                                }
                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-green-700 dark:text-green-300">
                            {String(nodeOutput.data).substring(0, 200)}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* JSON completo (colapsável) */}
                  <details className="mt-2">
                    <summary className="text-xs text-muted-foreground cursor-pointer font-semibold hover:text-foreground">
                      📄 Ver JSON completo
                    </summary>
                    <pre className="mt-2 bg-muted p-3 rounded text-xs overflow-auto max-h-64 border">
                      {JSON.stringify(nodeOutput, null, 2)}
                    </pre>
                  </details>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Dados de Entrada - Simplificado */}
      {Object.keys(execution.inputData).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>📥 Dados de Entrada</CardTitle>
            <CardDescription>Dados iniciais passados para o workflow</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(execution.inputData).length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum dado de entrada</p>
            ) : (
              <pre className="bg-muted p-4 rounded-md overflow-auto text-sm max-h-48 border">
                {JSON.stringify(execution.inputData, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      )}

      {/* Timeline de Execução - Visualização Melhorada */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>📋 Timeline de Execução</CardTitle>
              <CardDescription>
                {execution.logs.length} evento(s) registrado(s)
                {execution.status === 'COMPLETED' && execution.durationMs && (
                  <span className="ml-2 text-green-600 dark:text-green-400">
                    • Concluído em {(execution.durationMs / 1000).toFixed(2)}s
                  </span>
                )}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {execution.logs.length > 0 && (
            <div className="mb-4 space-y-3">
              {/* Filtros e Busca */}
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Busca por texto */}
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="🔍 Buscar nos logs..."
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    className="w-full px-3 py-2 text-sm border rounded-md bg-background"
                  />
                </div>
                {/* Filtro por nível */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setLogFilter('all')}
                    className={`px-3 py-2 text-xs rounded-md border transition-colors ${
                      logFilter === 'all'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-muted'
                    }`}
                  >
                    Todos
                  </button>
                  <button
                    onClick={() => setLogFilter('error')}
                    className={`px-3 py-2 text-xs rounded-md border transition-colors ${
                      logFilter === 'error'
                        ? 'bg-destructive text-destructive-foreground border-destructive'
                        : 'bg-background hover:bg-muted'
                    }`}
                  >
                    Erros
                  </button>
                  <button
                    onClick={() => setLogFilter('warn')}
                    className={`px-3 py-2 text-xs rounded-md border transition-colors ${
                      logFilter === 'warn'
                        ? 'bg-yellow-500 text-yellow-900 border-yellow-500'
                        : 'bg-background hover:bg-muted'
                    }`}
                  >
                    Avisos
                  </button>
                  <button
                    onClick={() => setLogFilter('info')}
                    className={`px-3 py-2 text-xs rounded-md border transition-colors ${
                      logFilter === 'info'
                        ? 'bg-blue-500 text-blue-900 border-blue-500'
                        : 'bg-background hover:bg-muted'
                    }`}
                  >
                    Info
                  </button>
                </div>
              </div>
            </div>
          )}
          {execution.logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">Nenhum log disponível ainda.</p>
              {execution.status === 'PENDING' && (
                <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-950 rounded-lg">
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-100 mb-2">
                    ⚠️ Execução aguardando processamento
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    O Worker Engine ainda não começou a processar esta execução.
                    Verifique se o Worker Engine está rodando.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="relative">
              {/* Linha vertical da timeline */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border"></div>
              
              <div className="space-y-4">
                {execution.logs
                  .filter((log) => {
                    // Filtro por nível
                    if (logFilter !== 'all' && log.level !== logFilter) {
                      return false;
                    }
                    // Busca por texto
                    if (logSearch.trim()) {
                      const searchLower = logSearch.toLowerCase();
                      const messageMatch = log.message.toLowerCase().includes(searchLower);
                      const nodeMatch = log.nodeId?.toLowerCase().includes(searchLower);
                      const metadataMatch = JSON.stringify(log.metadata || {}).toLowerCase().includes(searchLower);
                      if (!messageMatch && !nodeMatch && !metadataMatch) {
                        return false;
                      }
                    }
                    return true;
                  })
                  .map((log, index) => {
                  const node = execution.workflow.nodesJson?.find((n: any) => n.id === log.nodeId);
                  const nodeLabel = node?.data?.label || log.nodeId || 'Sistema';
                  
                  return (
                    <div key={index} className="relative pl-10">
                      {/* Ponto na timeline */}
                      <div className={`absolute left-3 top-2 w-3 h-3 rounded-full border-2 ${
                        log.level === 'error' 
                          ? 'bg-destructive border-destructive' :
                        log.level === 'warn' 
                          ? 'bg-yellow-500 border-yellow-500' :
                        log.level === 'info'
                          ? 'bg-blue-500 border-blue-500' :
                          'bg-muted-foreground border-muted-foreground'
                      }`}></div>
                      
                      {/* Card do log */}
                      <div className={`rounded-lg border p-4 ${
                        log.level === 'error' 
                          ? 'bg-destructive/5 border-destructive/30' :
                        log.level === 'warn' 
                          ? 'bg-yellow-500/5 border-yellow-500/30' :
                        log.level === 'info'
                          ? 'bg-blue-500/5 border-blue-500/30' :
                          'bg-muted border-border'
                      }`}>
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <Badge 
                                variant={log.level === 'error' ? 'destructive' : log.level === 'warn' ? 'outline' : 'secondary'}
                                className="text-xs"
                              >
                                {log.level.toUpperCase()}
                              </Badge>
                              {log.nodeId && (
                                <span className="text-xs font-semibold text-muted-foreground">
                                  Bloco: {nodeLabel}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium mt-1">{log.message}</p>
                          </div>
                          <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleTimeString('pt-BR', { 
                              hour: '2-digit', 
                              minute: '2-digit', 
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                        
                        {log.metadata && Object.keys(log.metadata).length > 0 && (
                          <details className="mt-2">
                            <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                              🔍 Ver detalhes técnicos
                            </summary>
                            <pre className="mt-2 text-xs bg-background p-2 rounded border overflow-auto max-h-32">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
