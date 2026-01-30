'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge } from '@nexus/ui';

interface Execution {
  id: string;
  status: string;
  inputData: Record<string, unknown>;
  outputData: Record<string, unknown> | null;
  logs: Array<{
    timestamp: string;
    level: string;
    message: string;
    nodeId?: string;
  }>;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  errorMessage: string | null;
  workflow: {
    id: string;
    name: string;
  };
}

export default function ExecutionDetailPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [execution, setExecution] = useState<Execution | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExecution();
    // Poll for updates every 2 seconds
    const interval = setInterval(fetchExecution, 2000);
    return () => clearInterval(interval);
  }, [id]);

  const fetchExecution = async () => {
    try {
      const response = await api.get(`/api/executions/${id}`);
      setExecution(response.data.execution);
    } catch (error) {
      console.error('Error fetching execution:', error);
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

  if (loading && !execution) {
    return (
      <div className="container mx-auto p-8">
        <p>Loading execution...</p>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="container mx-auto p-8">
        <p>Execution not found</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Execution Details</h1>
          <p className="text-muted-foreground">Workflow: {execution.workflow.name}</p>
        </div>
        <Badge variant={getStatusColor(execution.status)}>
          {execution.status}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Execution Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">ID:</span>
              <p className="font-mono text-sm">{execution.id}</p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Started:</span>
              <p>{new Date(execution.startedAt).toLocaleString()}</p>
            </div>
            {execution.finishedAt && (
              <div>
                <span className="text-sm text-muted-foreground">Finished:</span>
                <p>{new Date(execution.finishedAt).toLocaleString()}</p>
              </div>
            )}
            {execution.durationMs && (
              <div>
                <span className="text-sm text-muted-foreground">Duration:</span>
                <p>{(execution.durationMs / 1000).toFixed(2)}s</p>
              </div>
            )}
          </CardContent>
        </Card>

        {execution.errorMessage && (
          <Card>
            <CardHeader>
              <CardTitle className="text-destructive">Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{execution.errorMessage}</p>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Input Data</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-md overflow-auto text-sm">
            {JSON.stringify(execution.inputData, null, 2)}
          </pre>
        </CardContent>
      </Card>

      {execution.outputData && (
        <Card>
          <CardHeader>
            <CardTitle>Output Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-md overflow-auto text-sm">
              {JSON.stringify(execution.outputData, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Logs</CardTitle>
          <CardDescription>{execution.logs.length} log entries</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-auto">
            {execution.logs.map((log, index) => (
              <div
                key={index}
                className={`p-2 rounded text-sm ${
                  log.level === 'error' ? 'bg-destructive/10 text-destructive' :
                  log.level === 'warn' ? 'bg-yellow-500/10 text-yellow-600' :
                  'bg-muted'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="text-xs font-semibold uppercase">{log.level}</span>
                  {log.nodeId && (
                    <span className="text-xs text-muted-foreground">Node: {log.nodeId}</span>
                  )}
                </div>
                <p className="mt-1">{log.message}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
