'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge } from '@nexus/ui';
import { api } from '@/lib/api';
import { TEMPLATES, type Template } from './templates-data';

export default function TemplatesPage() {
  const router = useRouter();
  const [importing, setImporting] = useState<string | null>(null);

  const handleImport = async (template: Template) => {
    setImporting(template.id);
    try {
      // Create workflow from template
      const response = await api.post('/api/workflows', {
        name: `${template.name} (Template)`,
        description: template.description,
        nodesJson: template.workflow.nodes,
        edgesJson: template.workflow.edges,
        triggerType: 'manual', // Default trigger type for templates
      });

      alert('✅ Template importado com sucesso!');
      router.push(`/workflows/${response.data.workflow.id}`);
    } catch (error: any) {
      console.error('Error importing template:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.details || error.message;
      alert(`❌ Erro ao importar template: ${errorMsg}`);
    } finally {
      setImporting(null);
    }
  };

  const categories = Array.from(new Set(TEMPLATES.map(t => t.category)));

  return (
    <div className="container mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">📋 Templates de Workflows</h1>
        <p className="text-muted-foreground mt-2">
          Escolha um template pronto ou use como inspiração para criar seu workflow
        </p>
      </div>

      {categories.map((category) => (
        <div key={category} className="space-y-4">
          <h2 className="text-xl font-semibold">{category}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES.filter(t => t.category === category).map((template) => (
              <Card key={template.id} className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">{template.icon}</span>
                    {template.name}
                  </CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                  <div className="mt-2 flex gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      {template.workflow.nodes.length} blocos
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {template.workflow.edges.length} conexões
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => router.push(`/workflows/templates/${template.id}`)}
                  >
                    👁️ Visualizar
                  </Button>
                  <Button
                    onClick={() => handleImport(template)}
                    disabled={importing === template.id}
                    className="w-full"
                  >
                    {importing === template.id ? '⏳ Importando...' : '📥 Importar Template'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
