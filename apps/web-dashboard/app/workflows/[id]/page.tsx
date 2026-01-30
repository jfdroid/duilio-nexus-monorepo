'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { WorkflowEditor } from '@/components/workflow-editor/WorkflowEditor';
import { Button } from '@nexus/ui';
import type { WorkflowNode, WorkflowEdge } from '@nexus/shared-types';

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  nodesJson: WorkflowNode[];
  edgesJson: WorkflowEdge[];
  isActive: boolean;
  triggerType: string;
}

export default function WorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [executing, setExecuting] = useState(false);

  useEffect(() => {
    fetchWorkflow();
  }, [id]);

  const fetchWorkflow = async () => {
    try {
      const response = await api.get(`/api/workflows/${id}`);
      const wf = response.data.workflow;
      setWorkflow(wf);
      setNodes(wf.nodesJson || []);
      setEdges(wf.edgesJson || []);
    } catch (error) {
      console.error('Error fetching workflow:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!workflow) return;
    
    setSaving(true);
    try {
      await api.patch(`/api/workflows/${id}`, {
        nodesJson: nodes,
        edgesJson: edges,
      });
      alert('Workflow saved successfully!');
    } catch (error) {
      console.error('Error saving workflow:', error);
      alert('Failed to save workflow');
    } finally {
      setSaving(false);
    }
  };

  const handleExecute = async () => {
    if (!workflow) return;
    
    setExecuting(true);
    try {
      const response = await api.post(`/api/workflows/${id}/execute`, {
        inputData: {},
      });
      
      const executionId = response.data.execution.id;
      alert(`Workflow execution started! Execution ID: ${executionId}`);
      
      // Redirect to execution page
      router.push(`/executions/${executionId}`);
    } catch (error: any) {
      console.error('Error executing workflow:', error);
      alert(error.response?.data?.error || 'Failed to execute workflow');
    } finally {
      setExecuting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8">
        <p>Loading workflow...</p>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="container mx-auto p-8">
        <p>Workflow not found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="border-b p-4 flex items-center justify-between bg-background">
        <div>
          <h1 className="text-2xl font-bold">{workflow.name}</h1>
          <p className="text-sm text-muted-foreground">{workflow.description || 'No description'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Back
          </Button>
          <Button variant="outline" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
          <Button onClick={handleExecute} disabled={executing}>
            {executing ? 'Executing...' : 'Execute Workflow'}
          </Button>
        </div>
      </div>
      <div className="flex-1">
        <WorkflowEditor
          initialNodes={nodes}
          initialEdges={edges}
          onNodesChange={setNodes}
          onEdgesChange={setEdges}
        />
      </div>
    </div>
  );
}
