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
        <h1 className="text-3xl font-bold">Workflows</h1>
        <Link href="/workflows/new">
          <Button>Create Workflow</Button>
        </Link>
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
                  <Link href={`/workflows/${workflow.id}`}>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm">
                    {workflow.isActive ? 'Deactivate' : 'Activate'}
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
