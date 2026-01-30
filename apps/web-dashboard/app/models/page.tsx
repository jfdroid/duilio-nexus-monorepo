'use client';

import { useEffect, useState } from 'react';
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

interface OllamaHealth {
  available: boolean;
  version?: string;
  url: string;
  error?: string;
  apiUrl?: string; // API Gateway URL for debugging
}

export default function ModelsPage() {
  const [health, setHealth] = useState<OllamaHealth | null>(null);
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);

  useEffect(() => {
    fetchHealth();
    fetchModels();
    // Load selected model from localStorage
    const saved = localStorage.getItem('selectedOllamaModel');
    if (saved) {
      setSelectedModel(saved);
    }
  }, []);

  // Auto-refresh models every 5 seconds if Ollama is available
  useEffect(() => {
    if (health?.available) {
      const interval = setInterval(() => {
        fetchModels();
      }, 5000);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [health?.available]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleModelSelect = (modelName: string) => {
    setSelectedModel(modelName);
    localStorage.setItem('selectedOllamaModel', modelName);
    alert(`✅ Modelo "${modelName}" selecionado como padrão para novos workflows!`);
  };

  const fetchHealth = async () => {
    try {
      const response = await api.get('/api/ollama/health');
      setHealth(response.data);
    } catch (error: any) {
      console.error('Error fetching Ollama health:', error);
      
      // Determine error type
      let errorMessage = 'Erro ao verificar saúde do Ollama';
      if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
        errorMessage = 'API Gateway não está respondendo. Verifique se está rodando na porta 3000.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Não autorizado. Faça login novamente.';
      } else if (error.response?.status === 503) {
        errorMessage = error.response?.data?.error || 'Ollama não está disponível';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      setHealth({
        available: false,
        url: 'http://localhost:11434',
        error: errorMessage,
        apiUrl, // Include API URL in error for debugging
      });
    }
  };

  const fetchModels = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/ollama/models');
      const modelsData = response.data.models || [];
      
      // Format models with proper status
      const formattedModels = modelsData.map((model: any) => ({
        name: model.name,
        size: model.size,
        modifiedAt: model.modifiedAt || model.modified_at,
        digest: model.digest,
        details: model.details,
        sizeGB: model.size ? (model.size / 1024 / 1024 / 1024).toFixed(2) + ' GB' : null,
        status: 'installed', // All models returned are installed
      }));
      
      setModels(formattedModels);
      
      // Notify other components that models were updated
      window.dispatchEvent(new CustomEvent('models-updated'));
    } catch (error: any) {
      console.error('Error fetching models:', error);
      setModels([]);
      
      // Update health if models fetch fails
      if (error.response?.status === 503 || error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
        let errorMessage = 'Ollama não está respondendo';
        if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
          errorMessage = 'API Gateway não está respondendo. Verifique se está rodando na porta 3000.';
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        }
        
        setHealth({
          available: false,
          url: 'http://localhost:11434',
          error: errorMessage,
        });
      }
    } finally {
      setLoading(false);
    }
  };


  const handleTest = async (modelName: string) => {
    setTesting(modelName);
    try {
      const response = await api.post(`/api/ollama/models/${modelName}/test`, {
        prompt: 'Responda apenas: "Modelo funcionando!"',
      });
      alert(`✅ Teste bem-sucedido!\n\nResposta: ${response.data.response}`);
    } catch (error: any) {
      console.error('Error testing model:', error);
      alert(`❌ Erro ao testar modelo: ${error.response?.data?.error || error.message}`);
    } finally {
      setTesting(null);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <p>Carregando modelos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-6" style={{ marginTop: '57px', paddingTop: '2rem' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">🤖 Modelos Ollama</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os modelos de IA disponíveis para seus workflows
          </p>
        </div>
        <Button
          variant="outline"
          onClick={async () => {
            console.log('🔄 Botão Atualizar clicado');
            setLoading(true);
            try {
              await fetchHealth();
              await fetchModels();
            } catch (error) {
              console.error('Erro ao atualizar:', error);
            } finally {
              setLoading(false);
            }
          }}
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2 inline-block"></div>
              Atualizando...
            </>
          ) : (
            '🔄 Atualizar'
          )}
        </Button>
      </div>

      {/* Status do Ollama */}
      <Card>
        <CardHeader>
          <CardTitle>📊 Status do Ollama</CardTitle>
        </CardHeader>
        <CardContent>
          {health?.available ? (
            <div className="flex items-center gap-4">
              <Badge variant="default" className="bg-green-600">
                ✅ Online
              </Badge>
              <div className="text-sm">
                <span className="text-muted-foreground">Versão: </span>
                <span className="font-semibold">{health.version || 'N/A'}</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">URL: </span>
                <span className="font-mono text-xs">{health.url}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <Badge variant="destructive">❌ Offline</Badge>
                <div className="text-sm text-destructive font-medium">
                  {health?.error || 'Ollama não está disponível'}
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>
                  <strong>Soluções possíveis:</strong>
                </div>
                <div>1. Verifique se o Ollama está rodando: <code className="bg-muted px-1 rounded">docker compose ps ollama</code></div>
                <div>2. Verifique se a API Gateway está rodando: <code className="bg-muted px-1 rounded">cd apps/api-gateway && pnpm dev</code></div>
                <div>3. Verifique se a porta está livre: <code className="bg-muted px-1 rounded">lsof -ti:3000</code></div>
                {health?.apiUrl && (
                  <div className="text-xs text-muted-foreground mt-1">
                    API Gateway esperado em: <code className="bg-muted px-1 rounded">{health.apiUrl}</code>
                  </div>
                )}
                {health?.error?.includes('API Gateway') && (
                  <div className="mt-2 p-2 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded">
                    <strong>⚠️ API Gateway não está respondendo!</strong>
                    <br />
                    <div className="mt-1">
                      URL esperada: <code className="bg-muted px-1 rounded">{health.apiUrl || 'http://localhost:3000'}</code>
                    </div>
                    <div className="mt-1">
                      Execute: <code className="bg-muted px-1 rounded">cd apps/api-gateway && pnpm dev</code>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modelo Selecionado */}
      {selectedModel && (
        <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                  ✅ Modelo Padrão Selecionado
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  {selectedModel} será usado como padrão em novos workflows LLM
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedModel(null);
                  localStorage.removeItem('selectedOllamaModel');
                  alert('Modelo padrão removido');
                }}
              >
                Limpar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de Modelos */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          Modelos Instalados ({models.length})
        </h2>
        {models.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              {health?.available ? (
                <>
                  <p className="text-muted-foreground mb-2">
                    Nenhum modelo instalado.
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Instale modelos diretamente no Ollama usando:
                  </p>
                  <div className="bg-muted p-3 rounded-md inline-block">
                    <code className="text-sm">docker exec nexus-ollama ollama pull llama2</code>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    Ou use: <code className="bg-muted px-2 py-1 rounded">ollama pull mistral</code>
                  </p>
                </>
              ) : (
                <>
                  <p className="text-destructive mb-2 font-semibold">
                    ⚠️ Ollama não está disponível
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Verifique se o Ollama está rodando:
                  </p>
                  <div className="bg-muted p-3 rounded-md inline-block">
                    <code className="text-sm">docker compose ps ollama</code>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {models.map((model) => (
              <Card 
                key={model.name} 
                className={`hover:shadow-lg transition-shadow ${
                  selectedModel === model.name ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950' : ''
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{model.name.split(':')[0]}</CardTitle>
                      <CardDescription>
                        {model.sizeGB ? `${model.sizeGB} GB` : 'Tamanho desconhecido'}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="default" className="bg-green-600">
                        ✅ Instalado
                      </Badge>
                      {selectedModel === model.name && (
                        <Badge variant="default" className="bg-blue-600 text-xs">
                          ⭐ Padrão
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm space-y-1">
                    <div>
                      <span className="text-muted-foreground">Status: </span>
                      <span className="font-medium text-green-600">✅ Disponível</span>
                    </div>
                    {model.modifiedAt && (
                      <div>
                        <span className="text-muted-foreground">Modificado: </span>
                        <span>{new Date(model.modifiedAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Switch para selecionar modelo */}
                  <div className="pt-2 border-t">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm font-medium">
                        {selectedModel === model.name ? 'Modelo padrão ativo' : 'Usar como padrão'}
                      </span>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={selectedModel === model.name}
                          onChange={() => handleModelSelect(model.name)}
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
                  
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTest(model.name)}
                      disabled={testing === model.name}
                      className="flex-1"
                    >
                      {testing === model.name ? '⏳ Testando...' : '🧪 Testar'}
                    </Button>
                    <Link href={`/models/${encodeURIComponent(model.name)}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        📋 Detalhes
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
