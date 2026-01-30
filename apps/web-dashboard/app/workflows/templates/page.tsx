'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge } from '@nexus/ui';
import { api } from '@/lib/api';
import { TEMPLATES, type Template } from './templates-data';

export default function TemplatesPage() {
  const router = useRouter();
  const [importing, setImporting] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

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

  // Filter templates
  const filteredTemplates = TEMPLATES.filter(template => {
    const matchesSearch = 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredCategories = Array.from(new Set(filteredTemplates.map(t => t.category)));

  return (
    <div className="container mx-auto p-8 space-y-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
      <div>
        <h1 className="text-3xl font-bold">📋 Templates de Workflows</h1>
        <p className="text-muted-foreground mt-2">
          Escolha um template pronto ou use como inspiração para criar seu workflow
        </p>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4 items-center">
        <div className="flex-1">
          <input
            type="text"
            placeholder="🔍 Buscar templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border rounded-md"
          />
        </div>
        <select
          value={selectedCategory || ''}
          onChange={(e) => setSelectedCategory(e.target.value || null)}
          className="px-4 py-2 border rounded-md"
        >
          <option value="">Todas as categorias</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg">Nenhum template encontrado</p>
          <p className="text-sm mt-2">Tente ajustar sua busca ou filtro</p>
        </div>
      )}

      {filteredCategories.map((category) => (
        <div key={category} className="space-y-4">
          <h2 className="text-xl font-semibold">{category}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.filter(t => t.category === category).map((template) => (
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
