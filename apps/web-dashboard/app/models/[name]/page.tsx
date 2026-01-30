'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge } from '@nexus/ui';
import Link from 'next/link';

interface Model {
  name: string;
  size: number;
  modifiedAt: string;
  digest: string;
  details: any;
  sizeGB: string | null;
  info?: any;
}

export default function ModelDetailPage() {
  const params = useParams();
  const router = useRouter();
  const modelName = decodeURIComponent(params.name as string);
  
  const [model, setModel] = useState<Model | null>(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testPrompt, setTestPrompt] = useState('Responda apenas: "Modelo funcionando!"');
  const [selectedModel, setSelectedModel] = useState<string | null>(null);

  useEffect(() => {
    // Load selected model from localStorage
    const saved = localStorage.getItem('selectedOllamaModel');
    if (saved) {
      setSelectedModel(saved);
    }
  }, []);

  useEffect(() => {
    fetchModel();
    // Load selected model from localStorage
    const saved = localStorage.getItem('selectedOllamaModel');
    if (saved) {
      setSelectedModel(saved);
    }
  }, [modelName]);

  const fetchModel = async () => {
    try {
      const response = await api.get(`/api/ollama/models/${modelName}`);
      setModel(response.data);
    } catch (error: any) {
      console.error('Error fetching model:', error);
      if (error.response?.status === 404) {
        alert('❌ Modelo não encontrado');
        router.push('/models');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const response = await api.post(`/api/ollama/models/${modelName}/test`, {
        prompt: testPrompt,
      });
      setTestResult(response.data.response);
    } catch (error: any) {
      console.error('Error testing model:', error);
      setTestResult(`❌ Erro: ${error.response?.data?.error || error.message}`);
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <p>Carregando modelo...</p>
        </div>
      </div>
    );
  }

  if (!model) {
    return (
      <div className="container mx-auto p-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-destructive mb-4">Modelo não encontrado</p>
            <Link href="/models">
              <Button variant="outline">← Voltar para lista de modelos</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-6" style={{ marginTop: '57px', paddingTop: '2rem' }}>
      <div className="flex items-center justify-between">
        <div>
          <Link href="/models">
            <Button variant="outline" size="sm" className="mb-4">
              ← Voltar
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">{model.name}</h1>
          <p className="text-muted-foreground mt-1">Detalhes do modelo de IA</p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          ✅ Instalado
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>📊 Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Nome</span>
              <p className="text-sm mt-1 font-semibold">{model.name}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Tamanho</span>
              <p className="text-lg mt-1 font-bold">
                {model.sizeGB ? `${model.sizeGB} GB` : 'N/A'}
              </p>
            </div>
            {model.modifiedAt && (
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Modificado</span>
                <p className="text-sm mt-1">
                  {new Date(model.modifiedAt).toLocaleString('pt-BR')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🔍 Identificação</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {model.digest && (
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Digest</span>
                <p className="font-mono text-xs mt-1 break-all bg-muted p-2 rounded">
                  {model.digest}
                </p>
              </div>
            )}
            {model.details && (
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Detalhes</span>
                <pre className="text-xs mt-1 bg-muted p-2 rounded overflow-auto max-h-32">
                  {JSON.stringify(model.details, null, 2)}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>⚡ Ações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium">
                  Usar como modelo padrão
                </span>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={selectedModel === model.name}
                    onChange={() => {
                      const newSelected = selectedModel === model.name ? null : model.name;
                      setSelectedModel(newSelected);
                      if (newSelected) {
                        localStorage.setItem('selectedOllamaModel', newSelected);
                        alert(`✅ Modelo "${model.name}" selecionado como padrão!`);
                      } else {
                        localStorage.removeItem('selectedOllamaModel');
                        alert('Modelo padrão removido');
                      }
                    }}
                    className="sr-only"
                  />
                  <div
                    className={`w-11 h-6 rounded-full transition-colors ${
                      selectedModel === model.name
                        ? 'bg-blue-600'
                        : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
                        selectedModel === model.name ? 'translate-x-5' : 'translate-x-0.5'
                      } mt-0.5`}
                    />
                  </div>
                </div>
              </label>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                // Copy model name to clipboard
                navigator.clipboard.writeText(model.name);
                alert('✅ Nome do modelo copiado para a área de transferência!');
              }}
            >
              📋 Copiar Nome
            </Button>
            <Link href={`/workflows/new?model=${encodeURIComponent(model.name)}`}>
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                ➕ Criar Workflow com este Modelo
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Informações Técnicas */}
      {model.info && (
        <Card>
          <CardHeader>
            <CardTitle>🔧 Informações Técnicas</CardTitle>
            <CardDescription>Detalhes internos do modelo</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-md overflow-auto text-sm max-h-96 border">
              {JSON.stringify(model.info, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Teste do Modelo */}
      <Card>
        <CardHeader>
          <CardTitle>🧪 Testar Modelo</CardTitle>
          <CardDescription>Teste o modelo com um prompt personalizado</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Prompt de Teste
            </label>
            <textarea
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              className="w-full px-3 py-2 border rounded-md min-h-[100px] font-mono text-sm"
              placeholder="Digite o prompt para testar..."
            />
          </div>
          <Button
            onClick={handleTest}
            disabled={testing || !testPrompt.trim()}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {testing ? '⏳ Testando...' : '▶️ Executar Teste'}
          </Button>
          
          {testResult && (
            <div className="mt-4 p-4 bg-muted rounded-md border">
              <p className="text-sm font-semibold mb-2">Resposta:</p>
              <p className="text-sm whitespace-pre-wrap">{testResult}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
