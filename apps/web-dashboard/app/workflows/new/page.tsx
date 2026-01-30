'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { WorkflowEditor } from '@/components/workflow-editor/WorkflowEditor';
import { api } from '@/lib/api';
import { Button } from '@nexus/ui';
import type { WorkflowNode, WorkflowEdge } from '@nexus/shared-types';

export default function NewWorkflowPage() {
  const router = useRouter();
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Please enter a workflow name');
      return;
    }

    if (nodes.length === 0) {
      alert('Please add at least one node');
      return;
    }

    setSaving(true);
    try {
      await api.post('/api/workflows', {
        name,
        nodesJson: nodes,
        edgesJson: edges,
        triggerType: 'manual',
      });
      router.push('/workflows');
    } catch (error) {
      console.error('Error saving workflow:', error);
      alert('Failed to save workflow');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="border-b p-4 flex items-center justify-between">
        <input
          type="text"
          placeholder="Workflow name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="text-2xl font-bold bg-transparent border-none outline-none"
        />
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Workflow'}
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
