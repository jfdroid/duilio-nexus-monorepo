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

  if (loading) {
    return (
      <div className="container mx-auto p-8">
        <p>Loading executions...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Executions</h1>

      <div className="space-y-4">
        {executions.map((execution) => (
          <Link key={execution.id} href={`/executions/${execution.id}`}>
            <Card className="hover:bg-accent cursor-pointer transition-colors">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{execution.workflow.name}</CardTitle>
                    <CardDescription>
                      Started: {new Date(execution.startedAt).toLocaleString()}
                    </CardDescription>
                  </div>
                  <Badge variant={getStatusColor(execution.status)}>
                    {execution.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>ID: {execution.id.substring(0, 8)}...</span>
                  {execution.durationMs && (
                    <span>Duration: {(execution.durationMs / 1000).toFixed(2)}s</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {executions.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No executions yet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
