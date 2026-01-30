'use client';

import { useState, useEffect } from 'react';
import { Button, Label } from '@nexus/ui';
import type { WorkflowNode } from '@nexus/shared-types';
import Link from 'next/link';
import { NodeDocumentation } from './NodeDocumentation';
import { api } from '@/lib/api';
import { VariableSelector } from './VariableSelector';
import { KeyValueEditor } from './KeyValueEditor';
import { ConditionBuilder } from './ConditionBuilder';
import type { WorkflowEdge } from '@nexus/shared-types';

interface NodeEditorPanelProps {
  selectedNode: WorkflowNode | null;
  onUpdate: (node: WorkflowNode) => void;
  onClose: () => void;
  allNodes?: WorkflowNode[];
  allEdges?: WorkflowEdge[];
}

export function NodeEditorPanel({ selectedNode, onUpdate, onClose, allNodes = [], allEdges = [] }: NodeEditorPanelProps) {
  const [nodeData, setNodeData] = useState<any>({});
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [defaultModel, setDefaultModel] = useState<string | null>(null);
  const [loadingModels, setLoadingModels] = useState(false);
  const [showVariableSelector, setShowVariableSelector] = useState(false);
  const [variableSelectorTarget, setVariableSelectorTarget] = useState<{ field: string; textarea: HTMLTextAreaElement | null } | null>(null);
  const [httpHeadersMode, setHttpHeadersMode] = useState<'visual' | 'json'>('visual');
  const [httpBodyMode, setHttpBodyMode] = useState<'visual' | 'json'>('visual');
  const [showDocs, setShowDocs] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (selectedNode) {
      const data = selectedNode.data || {};
      // Load default model from localStorage if not set
      if (selectedNode.type === 'llm' && !(data as any).model) {
        const saved = localStorage.getItem('selectedOllamaModel');
        if (saved) {
          setDefaultModel(saved);
          setNodeData({ ...data, model: saved });
        } else {
          setNodeData(data);
        }
      } else {
        setNodeData(data);
      }
    }
  }, [selectedNode]);

  // No auto-save - changes are only saved when user clicks "Salvar" button

  // Load available models when editing LLM node
  useEffect(() => {
    if (selectedNode?.type === 'llm') {
      const fetchModels = async () => {
        setLoadingModels(true);
        try {
          const response = await api.get('/api/ollama/models');
          const models = (response.data.models || []).map((m: any) => m.name);
          setAvailableModels(models);
        } catch (error) {
          console.error('Error fetching models:', error);
          setAvailableModels([]); // Empty array if error
        } finally {
          setLoadingModels(false);
        }
      };
      
      fetchModels();
      
      // Listen for model updates from /models page
      const handleModelUpdate = () => {
        fetchModels();
      };
      
      window.addEventListener('models-updated', handleModelUpdate);
      return () => {
        window.removeEventListener('models-updated', handleModelUpdate);
      };
    } else {
      setAvailableModels([]);
      return undefined;
    }
  }, [selectedNode]);

  if (!selectedNode) return null;

  // Close panel without saving - user must click "Salvar" to persist changes
  const handleClose = () => {
    onClose();
  };

  // Handle explicit save button click
  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveSuccess(false);
      
      // Update the node in the workflow
      const updatedNode = {
        ...selectedNode,
        data: nodeData,
      };
      
      console.log('💾 NodeEditorPanel: Salvando node', {
        nodeId: updatedNode.id,
        nodeType: updatedNode.type,
        nodeData: updatedNode.data,
      });
      
      onUpdate(updatedNode);
      
      // Small delay to ensure state update is processed
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Show success feedback
      setSaveSuccess(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Error saving node:', error);
      alert('❌ Erro ao salvar configurações do bloco');
    } finally {
      setSaving(false);
    }
  };

  const handleInsertVariable = (field: string) => {
    setVariableSelectorTarget({ field, textarea: null });
    setShowVariableSelector(true);
  };

  const handleVariableSelected = (variable: string) => {
    if (!variableSelectorTarget) return;
    
    const field = variableSelectorTarget.field;
    const currentValue = nodeData[field] || '';
    
    // Insere a variável no campo
    setNodeData({
      ...nodeData,
      [field]: currentValue + (currentValue ? ' ' : '') + variable,
    });
    
    setShowVariableSelector(false);
    setVariableSelectorTarget(null);
  };

  const renderEditor = () => {
    switch (selectedNode.type) {
      case 'http':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="http-method">Método HTTP</Label>
              <select
                id="http-method"
                value={nodeData.method || 'GET'}
                onChange={(e) => setNodeData({ ...nodeData, method: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>

            <div>
              <Label htmlFor="http-url">URL</Label>
              <input
                id="http-url"
                type="text"
                placeholder="https://api.github.com/users/octocat"
                value={nodeData.url || ''}
                onChange={(e) => setNodeData({ ...nodeData, url: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Exemplos: https://api.github.com/users/octocat, https://jsonplaceholder.typicode.com/posts/1
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="http-headers">Headers HTTP</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={httpHeadersMode === 'visual' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setHttpHeadersMode('visual')}
                    className="text-xs"
                  >
                    Visual
                  </Button>
                  <Button
                    type="button"
                    variant={httpHeadersMode === 'json' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setHttpHeadersMode('json')}
                    className="text-xs"
                  >
                    JSON
                  </Button>
                </div>
              </div>
              
              {httpHeadersMode === 'visual' ? (
                <div className="space-y-2">
                  <KeyValueEditor
                    pairs={(() => {
                      const headers = nodeData.headers || {};
                      const pairs = Object.entries(headers).map(([key, value]) => ({
                        key,
                        value: String(value),
                      }));
                      return pairs.length > 0 ? pairs : [{ key: '', value: '' }];
                    })()}
                    onChange={(pairs) => {
                      const headers: Record<string, string> = {};
                      pairs.forEach((pair) => {
                        if (pair.key.trim()) {
                          headers[pair.key.trim()] = pair.value;
                        }
                      });
                      setNodeData({ ...nodeData, headers });
                    }}
                    keyPlaceholder="Ex: Authorization"
                    valuePlaceholder="Ex: Bearer token123"
                    addButtonLabel="+ Adicionar Header"
                  />
                  <p className="text-xs text-muted-foreground">
                    💡 Adicione headers como Authorization, Content-Type, etc.
                  </p>
                </div>
              ) : (
                <textarea
                  id="http-headers"
                  placeholder='{"Authorization": "Bearer token", "Content-Type": "application/json"}'
                  value={nodeData.headers ? JSON.stringify(nodeData.headers, null, 2) : ''}
                  onChange={(e) => {
                    try {
                      const headers = e.target.value ? JSON.parse(e.target.value) : {};
                      setNodeData({ ...nodeData, headers });
                    } catch {
                      // Invalid JSON, keep as is
                    }
                  }}
                  className="w-full mt-1 px-3 py-2 border rounded-md font-mono text-sm"
                  rows={4}
                />
              )}
            </div>

            {['POST', 'PUT', 'PATCH'].includes(nodeData.method || 'GET') && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label htmlFor="http-body">Body (Corpo da Requisição)</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={httpBodyMode === 'visual' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setHttpBodyMode('visual')}
                      className="text-xs"
                    >
                      Visual
                    </Button>
                    <Button
                      type="button"
                      variant={httpBodyMode === 'json' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setHttpBodyMode('json')}
                      className="text-xs"
                    >
                      JSON
                    </Button>
                  </div>
                </div>
                
                {httpBodyMode === 'visual' ? (
                  <div className="space-y-2">
                    <KeyValueEditor
                      pairs={(() => {
                        try {
                          const body = typeof nodeData.body === 'string' 
                            ? (nodeData.body.trim() ? JSON.parse(nodeData.body) : {})
                            : (nodeData.body || {});
                          if (typeof body === 'object' && !Array.isArray(body)) {
                            const pairs = Object.entries(body).map(([key, value]) => ({
                              key,
                              value: String(value),
                            }));
                            return pairs.length > 0 ? pairs : [{ key: '', value: '' }];
                          }
                        } catch {}
                        return [{ key: '', value: '' }];
                      })()}
                      onChange={(pairs) => {
                        const body: Record<string, string> = {};
                        pairs.forEach((pair) => {
                          if (pair.key.trim()) {
                            body[pair.key.trim()] = pair.value;
                          }
                        });
                        setNodeData({ ...nodeData, body: JSON.stringify(body, null, 2) });
                      }}
                      keyPlaceholder="Ex: name"
                      valuePlaceholder="Ex: João"
                      addButtonLabel="+ Adicionar Campo"
                    />
                    <p className="text-xs text-muted-foreground">
                      💡 Adicione campos do JSON que serão enviados na requisição.
                    </p>
                  </div>
                ) : (
                  <textarea
                    id="http-body"
                    placeholder='{"key": "value"}'
                    value={nodeData.body || ''}
                    onChange={(e) => setNodeData({ ...nodeData, body: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-md font-mono text-sm"
                    rows={4}
                  />
                )}
              </div>
            )}

            <div>
              <Label htmlFor="http-timeout">Timeout (segundos)</Label>
              <input
                id="http-timeout"
                type="number"
                placeholder="30"
                value={nodeData.timeout || ''}
                onChange={(e) => setNodeData({ ...nodeData, timeout: parseInt(e.target.value) || undefined })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
          </div>
        );

      case 'llm':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="llm-model" className="flex items-center gap-2">
                🤖 Modelo de IA
                <span className="text-xs font-normal text-muted-foreground">
                  (Escolha o modelo mais adequado para sua tarefa)
                </span>
              </Label>
              
              {/* Model descriptions for user-friendly interface */}
              {(() => {
                const modelDescriptions: Record<string, { name: string; description: string; bestFor: string[] }> = {
                  'mistral': {
                    name: 'Mistral 7B',
                    description: 'Excelente para análise, raciocínio e qualidade geral',
                    bestFor: ['Análise de texto', 'Revisão de conteúdo', 'Raciocínio complexo', 'Tarefas gerais']
                  },
                  'llama2': {
                    name: 'Llama 2',
                    description: 'Ótimo para código e instruções técnicas',
                    bestFor: ['Geração de código', 'Instruções técnicas', 'Tarefas estruturadas', 'Documentação']
                  },
                  'gemma': {
                    name: 'Gemma',
                    description: 'Rápido e eficiente para tarefas gerais',
                    bestFor: ['Tarefas rápidas', 'Classificação', 'Respostas simples', 'Processamento em lote']
                  },
                  'phi3': {
                    name: 'Phi-3 Mini',
                    description: 'Muito leve e eficiente para seu tamanho',
                    bestFor: ['Tarefas simples', 'Classificação rápida', 'Filtros', 'Quando precisa de velocidade']
                  },
                  'codellama': {
                    name: 'CodeLlama',
                    description: 'Especializado exclusivamente em código',
                    bestFor: ['Geração de código', 'Refatoração', 'Debug', 'Documentação técnica']
                  }
                };

                const getModelInfo = (modelName: string) => {
                  const key = modelName.toLowerCase().split(':')[0];
                  return modelDescriptions[key] || {
                    name: modelName,
                    description: 'Modelo de IA para processamento de linguagem',
                    bestFor: ['Tarefas gerais']
                  };
                };

                const selectedModelInfo = nodeData.model || defaultModel 
                  ? getModelInfo(nodeData.model || defaultModel || '')
                  : null;

                // Use only models actually installed (no fallback)
                const installedModels = availableModels.length > 0 ? availableModels : [];

                return (
                  <div className="space-y-2">
                    {loadingModels ? (
                      <div className="flex items-center gap-2 p-3 border rounded-md bg-muted">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                        <span className="text-sm text-muted-foreground">Carregando modelos...</span>
                      </div>
                    ) : installedModels.length === 0 ? (
                      <div className="p-3 border rounded-md bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
                        <p className="text-sm text-amber-800 dark:text-amber-200 mb-2">
                          ⚠️ Nenhum modelo instalado
                        </p>
                        <p className="text-xs text-amber-700 dark:text-amber-300">
                          Instale modelos no Ollama e atualize a página de <Link href="/models" className="underline font-semibold">Modelos</Link>.
                        </p>
                      </div>
                    ) : (
                      <select
                        id="llm-model"
                        value={nodeData.model || defaultModel || ''}
                        onChange={(e) => setNodeData({ ...nodeData, model: e.target.value })}
                        className="mt-1 w-full px-3 py-2 border rounded-md bg-background"
                        required
                      >
                        <option value="">Selecione um modelo...</option>
                        {installedModels.map((model) => {
                          const info = getModelInfo(model);
                          return (
                            <option key={model} value={model}>
                              {info.name} {model === defaultModel ? '⭐ (padrão)' : ''}
                            </option>
                          );
                        })}
                      </select>
                    )}
                    
                    {selectedModelInfo && (
                      <div className="mt-2 p-3 bg-muted rounded-md border border-border">
                        <div className="font-semibold text-sm mb-1">{selectedModelInfo.name}</div>
                        <p className="text-xs text-muted-foreground mb-2">{selectedModelInfo.description}</p>
                        <div className="text-xs">
                          <span className="font-medium">Melhor para:</span>
                          <ul className="list-disc list-inside mt-1 space-y-0.5">
                            {selectedModelInfo.bestFor.map((use, idx) => (
                              <li key={idx} className="text-muted-foreground">{use}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                    
                    {installedModels.length > 0 && (
                      <>
                        {defaultModel && !nodeData.model && (
                          <p className="text-xs text-muted-foreground mt-1">
                            💡 Usando modelo padrão: <strong>{defaultModel}</strong>
                          </p>
                        )}
                        {!defaultModel && (
                          <p className="text-xs text-muted-foreground mt-1">
                            💡 Selecione um modelo padrão em <Link href="/models" className="underline font-semibold">/models</Link> para facilitar
                          </p>
                        )}
                      </>
                    )}
                  </div>
                );
              })()}
            </div>

            <div>
              <Label htmlFor="llm-prompt" className="flex items-center gap-2">
                ✍️ O que você quer que a IA faça?
              </Label>
              <textarea
                id="llm-prompt"
                placeholder="Exemplo: Analise esta mensagem e me diga se é positiva ou negativa: [mensagem aqui]"
                value={nodeData.prompt || ''}
                onChange={(e) => setNodeData({ ...nodeData, prompt: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md text-sm"
                rows={6}
              />
              <div className="mt-3 space-y-2">
                <div className="p-3 bg-green-50 dark:bg-green-950 rounded-md border border-green-200 dark:border-green-800">
                  <p className="font-semibold text-sm mb-1 text-green-900 dark:text-green-100">
                    ✅ Onde vai aparecer a resposta?
                  </p>
                  <p className="text-xs text-green-800 dark:text-green-200">
                    A resposta da IA ficará disponível para os próximos blocos do workflow. Você pode usar essa resposta em blocos de Email, Telegram, ou qualquer outro bloco que vier depois.
                  </p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md border border-blue-200 dark:border-blue-800">
                  <p className="font-semibold text-sm mb-1 text-blue-900 dark:text-blue-100">
                    💡 Como usar dados de blocos anteriores?
                  </p>
                  <p className="text-xs text-blue-800 dark:text-blue-200 mb-2">
                    Se você quer que a IA processe algo que veio de um bloco anterior, escreva assim:
                  </p>
                  <div className="bg-background p-2 rounded font-mono text-xs mb-2">
                    Analise esta mensagem: {'{'}mensagem{'}'}
                  </div>
                  <p className="text-xs text-blue-800 dark:text-blue-200">
                    O sistema automaticamente substituirá {'{'}mensagem{'}'} pelo resultado do bloco anterior.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="llm-temperature" className="flex items-center gap-2">
                🌡️ Criatividade (Temperature)
                <span className="text-xs font-normal text-muted-foreground">
                  (0 = preciso, 1 = criativo)
                </span>
              </Label>
              <div className="space-y-2">
                <input
                  id="llm-temperature"
                  type="number"
                  step="0.1"
                  min="0"
                  max="1"
                  placeholder="0.7"
                  value={nodeData.temperature || ''}
                  onChange={(e) => setNodeData({ ...nodeData, temperature: parseFloat(e.target.value) || undefined })}
                  className="mt-1 w-full px-3 py-2 border rounded-md"
                />
                <div className="flex gap-4 text-xs">
                  <div className="flex-1 p-2 bg-muted rounded">
                    <div className="font-medium">0.0 - 0.3</div>
                    <div className="text-muted-foreground">Muito preciso, respostas previsíveis</div>
                  </div>
                  <div className="flex-1 p-2 bg-muted rounded">
                    <div className="font-medium">0.4 - 0.7</div>
                    <div className="text-muted-foreground">Equilibrado (recomendado)</div>
                  </div>
                  <div className="flex-1 p-2 bg-muted rounded">
                    <div className="font-medium">0.8 - 1.0</div>
                    <div className="text-muted-foreground">Muito criativo, respostas variadas</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'approval':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="approval-message">Mensagem de Aprovação</Label>
              <textarea
                id="approval-message"
                placeholder="Por favor, aprove esta etapa"
                value={nodeData.message || ''}
                onChange={(e) => setNodeData({ ...nodeData, message: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={4}
              />
            </div>
          </div>
        );

      case 'condition':
        return (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="condition-expression">Condição (Se/Então)</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // Switch to JSON mode - for now just show builder
                    }}
                    className="text-xs"
                  >
                    Modo Avançado
                  </Button>
                </div>
              </div>
              <ConditionBuilder
                value={nodeData.condition || ''}
                onChange={(condition) => setNodeData({ ...nodeData, condition })}
                allNodes={allNodes}
                allEdges={allEdges}
                currentNodeId={selectedNode.id}
              />
            </div>
          </div>
        );

      case 'telegram':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="telegram-bot-token">Bot Token</Label>
              <input
                id="telegram-bot-token"
                type="password"
                placeholder="123456:ABC-DEF..."
                value={nodeData.botToken || ''}
                onChange={(e) => setNodeData({ ...nodeData, botToken: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Token do bot do Telegram (obtenha em @BotFather)
              </p>
            </div>
            <div>
              <Label htmlFor="telegram-chat-id">Chat ID</Label>
              <input
                id="telegram-chat-id"
                type="text"
                placeholder="123456789 ou {{variable}}"
                value={nodeData.chatId || ''}
                onChange={(e) => setNodeData({ ...nodeData, chatId: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                ID do chat ou use {'{{'}variable{'}}'} para dinâmico
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="telegram-message">Mensagem</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertVariable('message')}
                  className="text-xs"
                >
                  + Inserir Variável
                </Button>
              </div>
              <textarea
                id="telegram-message"
                placeholder="Olá {{input.name}}!"
                value={nodeData.message || ''}
                onChange={(e) => setNodeData({ ...nodeData, message: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use {'{{'}variable{'}}'} para interpolar valores ou clique em &quot;Inserir Variável&quot;
              </p>
            </div>
            <div>
              <Label htmlFor="telegram-parse-mode">Formato</Label>
              <select
                id="telegram-parse-mode"
                value={nodeData.parseMode || 'None'}
                onChange={(e) => setNodeData({ ...nodeData, parseMode: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="None">Texto simples</option>
                <option value="HTML">HTML</option>
                <option value="Markdown">Markdown</option>
                <option value="MarkdownV2">Markdown V2</option>
              </select>
            </div>
          </div>
        );

      case 'whatsapp':
        return (
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
              <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
                💬 Como Funciona o WhatsApp
              </p>
              <p className="text-xs text-blue-800 dark:text-blue-200">
                Para enviar mensagens via WhatsApp, você precisa de um <strong>provedor de API</strong> (como Twilio, MessageBird, Evolution API). 
                Eles fornecem a URL e a chave de API que você vai usar aqui.
              </p>
            </div>
            
            <div>
              <Label htmlFor="whatsapp-api-url">URL da API</Label>
              <input
                id="whatsapp-api-url"
                type="url"
                placeholder="https://api.evolutionapi.com/v1/message/sendText"
                value={nodeData.apiUrl || ''}
                onChange={(e) => setNodeData({ ...nodeData, apiUrl: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Cole a URL completa fornecida pelo seu provedor. Exemplos:
              </p>
              <ul className="text-xs text-muted-foreground mt-1 ml-4 list-disc">
                <li>Evolution API: <code className="bg-muted px-1 rounded">https://api.evolutionapi.com/v1/message/sendText</code></li>
                <li>Twilio: <code className="bg-muted px-1 rounded">https://api.twilio.com/2010-04-01/Accounts/ACxxx/Messages.json</code></li>
              </ul>
            </div>
            
            <div>
              <Label htmlFor="whatsapp-api-key">API Key (Chave de API)</Label>
              <input
                id="whatsapp-api-key"
                type="password"
                placeholder="Cole sua chave de API aqui"
                value={nodeData.apiKey || ''}
                onChange={(e) => setNodeData({ ...nodeData, apiKey: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Esta é a <strong>senha secreta</strong> fornecida pelo seu provedor. Guarde com segurança! 
                Você encontra isso no painel do seu provedor de API WhatsApp.
              </p>
            </div>
            
            <div>
              <Label htmlFor="whatsapp-phone">Número de Telefone do Destinatário</Label>
              <input
                id="whatsapp-phone"
                type="text"
                placeholder="5511999999999 ou {{variable}}"
                value={nodeData.phoneNumber || ''}
                onChange={(e) => setNodeData({ ...nodeData, phoneNumber: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded border border-yellow-200 dark:border-yellow-800">
                <p className="text-xs font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                  📱 Formato do Número (MUITO IMPORTANTE!)
                </p>
                <ul className="text-xs text-yellow-800 dark:text-yellow-200 space-y-1 list-disc list-inside">
                  <li><strong>Código do país</strong> (55 para Brasil, 1 para EUA, etc)</li>
                  <li><strong>+ DDD</strong> (11 para São Paulo, 21 para Rio, etc)</li>
                  <li><strong>+ Número completo</strong> (9 dígitos para celular)</li>
                  <li><strong>SEM espaços, parênteses, hífens ou +</strong></li>
                </ul>
                <p className="text-xs text-yellow-800 dark:text-yellow-200 mt-2">
                  <strong>Exemplos corretos:</strong>
                </p>
                <ul className="text-xs text-yellow-800 dark:text-yellow-200 space-y-1 ml-4">
                  <li>Brasil (SP): <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">5511999999999</code></li>
                  <li>Brasil (RJ): <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">5521987654321</code></li>
                  <li>EUA: <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">15551234567</code></li>
                </ul>
                <p className="text-xs text-yellow-800 dark:text-yellow-200 mt-2">
                  <strong>❌ ERRADO:</strong> (11) 99999-9999, +55 11 99999-9999, 11 99999-9999
                </p>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="whatsapp-message">Mensagem</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertVariable('message')}
                  className="text-xs"
                >
                  + Inserir Variável
                </Button>
              </div>
              <textarea
                id="whatsapp-message"
                placeholder="Olá {{input.name}}!"
                value={nodeData.message || ''}
                onChange={(e) => setNodeData({ ...nodeData, message: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use {'{{'}variable{'}}'} para interpolar valores ou clique em &quot;Inserir Variável&quot;
              </p>
            </div>
          </div>
        );

      case 'email':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email-smtp-host">Servidor SMTP</Label>
                <input
                  id="email-smtp-host"
                  type="text"
                  placeholder="smtp.gmail.com"
                  value={nodeData.smtpHost || ''}
                  onChange={(e) => setNodeData({ ...nodeData, smtpHost: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div>
                <Label htmlFor="email-smtp-port">Porta</Label>
                <input
                  id="email-smtp-port"
                  type="number"
                  placeholder="587"
                  value={nodeData.smtpPort || ''}
                  onChange={(e) => setNodeData({ ...nodeData, smtpPort: parseInt(e.target.value) || 587 })}
                  className="mt-1 w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email-smtp-user">Usuário</Label>
                <input
                  id="email-smtp-user"
                  type="text"
                  placeholder="seu@email.com"
                  value={nodeData.smtpUser || ''}
                  onChange={(e) => setNodeData({ ...nodeData, smtpUser: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border rounded-md"
                />
              </div>
            <div>
              <Label htmlFor="email-smtp-password">Senha / Senha de App</Label>
              <input
                id="email-smtp-password"
                type="password"
                placeholder="Sua senha ou senha de app"
                value={nodeData.smtpPassword || ''}
                onChange={(e) => setNodeData({ ...nodeData, smtpPassword: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Para Gmail: Use uma <strong>Senha de App</strong> (não sua senha normal). 
                <a href="https://support.google.com/accounts/answer/185833" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline ml-1">
                  Como criar
                </a>
              </p>
            </div>
            </div>
            <div>
              <Label htmlFor="email-from">De (From)</Label>
              <input
                id="email-from"
                type="email"
                placeholder="seu@email.com"
                value={nodeData.from || ''}
                onChange={(e) => setNodeData({ ...nodeData, from: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <Label htmlFor="email-to">Para (To)</Label>
              <input
                id="email-to"
                type="email"
                placeholder="destino@email.com ou {{variable}}"
                value={nodeData.to || ''}
                onChange={(e) => setNodeData({ ...nodeData, to: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <Label htmlFor="email-subject">Assunto</Label>
              <input
                id="email-subject"
                type="text"
                placeholder="Assunto do email"
                value={nodeData.subject || ''}
                onChange={(e) => setNodeData({ ...nodeData, subject: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="email-body">Corpo do Email</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertVariable('body')}
                  className="text-xs"
                >
                  + Inserir Variável
                </Button>
              </div>
              <textarea
                id="email-body"
                placeholder="Conteúdo do email..."
                value={nodeData.body || ''}
                onChange={(e) => setNodeData({ ...nodeData, body: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={6}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use variáveis como <code className="bg-muted px-1 rounded">{'{{jsonTransform1.message}}'}</code> para incluir dados dinâmicos
              </p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
              <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
                📧 Configuração de Email
              </p>
              <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                <li><strong>Gmail:</strong> smtp.gmail.com, porta 587, use Senha de App</li>
                <li><strong>Outlook:</strong> smtp-mail.outlook.com, porta 587</li>
                <li><strong>Yahoo:</strong> smtp.mail.yahoo.com, porta 587</li>
                <li>Para outros provedores, consulte as configurações SMTP</li>
              </ul>
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={nodeData.isHtml || false}
                  onChange={(e) => setNodeData({ ...nodeData, isHtml: e.target.checked })}
                />
                <span className="text-sm">Enviar como HTML</span>
              </label>
            </div>
          </div>
        );

      case 'discord':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="discord-webhook-url">Webhook URL</Label>
              <input
                id="discord-webhook-url"
                type="url"
                placeholder="https://discord.com/api/webhooks/..."
                value={nodeData.webhookUrl || ''}
                onChange={(e) => setNodeData({ ...nodeData, webhookUrl: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Obtenha em: Configurações do Canal → Integrações → Webhooks
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="discord-content">Mensagem</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertVariable('content')}
                  className="text-xs"
                >
                  + Inserir Variável
                </Button>
              </div>
              <textarea
                id="discord-content"
                placeholder="Mensagem para o Discord..."
                value={nodeData.content || ''}
                onChange={(e) => setNodeData({ ...nodeData, content: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use {'{{'}variable{'}}'} para interpolar valores ou clique em &quot;Inserir Variável&quot;
              </p>
            </div>
            <div>
              <Label htmlFor="discord-username">Nome do Bot (opcional)</Label>
              <input
                id="discord-username"
                type="text"
                placeholder="Meu Bot"
                value={nodeData.username || ''}
                onChange={(e) => setNodeData({ ...nodeData, username: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
          </div>
        );

      case 'slack':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="slack-webhook-url">Webhook URL</Label>
              <input
                id="slack-webhook-url"
                type="url"
                placeholder="https://hooks.slack.com/services/..."
                value={nodeData.webhookUrl || ''}
                onChange={(e) => setNodeData({ ...nodeData, webhookUrl: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Obtenha em: Apps → Incoming Webhooks → Add to Slack
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="slack-text">Mensagem</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertVariable('text')}
                  className="text-xs"
                >
                  + Inserir Variável
                </Button>
              </div>
              <textarea
                id="slack-text"
                placeholder="Mensagem para o Slack..."
                value={nodeData.text || ''}
                onChange={(e) => setNodeData({ ...nodeData, text: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use {'{{'}variable{'}}'} para interpolar valores ou clique em &quot;Inserir Variável&quot;
              </p>
            </div>
            <div>
              <Label htmlFor="slack-channel">Canal (opcional)</Label>
              <input
                id="slack-channel"
                type="text"
                placeholder="#geral ou {{variable}}"
                value={nodeData.channel || ''}
                onChange={(e) => setNodeData({ ...nodeData, channel: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
          </div>
        );

      case 'delay':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="delay-amount">Quantidade</Label>
              <input
                id="delay-amount"
                type="number"
                min="1"
                placeholder="5"
                value={nodeData.amount || ''}
                onChange={(e) => setNodeData({ ...nodeData, amount: parseInt(e.target.value) || 1 })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <Label htmlFor="delay-type">Tipo</Label>
              <select
                id="delay-type"
                value={nodeData.delayType || 'seconds'}
                onChange={(e) => setNodeData({ ...nodeData, delayType: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="seconds">Segundos</option>
                <option value="minutes">Minutos</option>
                <option value="hours">Horas</option>
                <option value="days">Dias</option>
              </select>
            </div>
          </div>
        );

      case 'setVariable':
        return (
          <div className="space-y-4">
            <div>
              <Label>Variáveis</Label>
              <div className="space-y-2 mt-2">
                {(nodeData.variables || []).map((variable: any, index: number) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Nome"
                      value={variable.name || ''}
                      onChange={(e) => {
                        const newVars = [...(nodeData.variables || [])];
                        newVars[index] = { ...variable, name: e.target.value };
                        setNodeData({ ...nodeData, variables: newVars });
                      }}
                      className="flex-1 px-3 py-2 border rounded-md text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Valor ou {{variable}}"
                      value={variable.value || ''}
                      onChange={(e) => {
                        const newVars = [...(nodeData.variables || [])];
                        newVars[index] = { ...variable, value: e.target.value };
                        setNodeData({ ...nodeData, variables: newVars });
                      }}
                      className="flex-1 px-3 py-2 border rounded-md text-sm"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newVars = (nodeData.variables || []).filter((_: any, i: number) => i !== index);
                        setNodeData({ ...nodeData, variables: newVars });
                      }}
                    >
                      ✕
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setNodeData({
                      ...nodeData,
                      variables: [...(nodeData.variables || []), { name: '', value: '' }],
                    });
                  }}
                >
                  + Adicionar Variável
                </Button>
              </div>
            </div>
          </div>
        );

      case 'jsonTransform':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="json-transform-code">Código JavaScript</Label>
              <textarea
                id="json-transform-code"
                placeholder="return input;"
                value={nodeData.transformCode || ''}
                onChange={(e) => setNodeData({ ...nodeData, transformCode: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md font-mono text-sm"
                rows={8}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use <code>input</code> para dados de entrada, <code>previousResults</code> para resultados anteriores.
                Deve retornar o objeto transformado.
              </p>
            </div>
          </div>
        );

      case 'database':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="database-connection">String de Conexão</Label>
              <input
                id="database-connection"
                type="text"
                placeholder="postgresql://user:pass@host:5432/db"
                value={nodeData.connectionString || ''}
                onChange={(e) => setNodeData({ ...nodeData, connectionString: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
            </div>
            <div>
              <Label htmlFor="database-operation">Operação</Label>
              <select
                id="database-operation"
                value={nodeData.operation || 'select'}
                onChange={(e) => setNodeData({ ...nodeData, operation: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="select">SELECT (Consultar)</option>
                <option value="insert">INSERT (Inserir)</option>
                <option value="update">UPDATE (Atualizar)</option>
                <option value="delete">DELETE (Deletar)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="database-query">Query SQL</Label>
              <textarea
                id="database-query"
                placeholder="SELECT * FROM users WHERE id = {{input.id}};"
                value={nodeData.query || ''}
                onChange={(e) => setNodeData({ ...nodeData, query: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md font-mono text-sm"
                rows={6}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use {'{{'}variable{'}}'} para interpolar valores
              </p>
            </div>
          </div>
        );

      case 'file':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="file-operation">Operação</Label>
              <select
                id="file-operation"
                value={nodeData.operation || 'read'}
                onChange={(e) => setNodeData({ ...nodeData, operation: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="read">Ler arquivo</option>
                <option value="write">Escrever arquivo</option>
                <option value="append">Adicionar ao arquivo</option>
                <option value="delete">Deletar arquivo</option>
              </select>
            </div>
            <div>
              <Label htmlFor="file-path">Caminho do Arquivo</Label>
              <input
                id="file-path"
                type="text"
                placeholder="/path/to/file.txt ou {{variable}}"
                value={nodeData.filePath || ''}
                onChange={(e) => setNodeData({ ...nodeData, filePath: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
            </div>
            {['write', 'append'].includes(nodeData.operation) && (
              <div>
                <Label htmlFor="file-content">Conteúdo</Label>
                <textarea
                  id="file-content"
                  placeholder="Conteúdo do arquivo..."
                  value={nodeData.content || ''}
                  onChange={(e) => setNodeData({ ...nodeData, content: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border rounded-md font-mono text-sm"
                  rows={6}
                />
              </div>
            )}
            <div>
              <Label htmlFor="file-encoding">Codificação</Label>
              <select
                id="file-encoding"
                value={nodeData.encoding || 'utf8'}
                onChange={(e) => setNodeData({ ...nodeData, encoding: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="utf8">UTF-8 (Texto)</option>
                <option value="base64">Base64</option>
                <option value="binary">Binário</option>
              </select>
            </div>
          </div>
        );
      case 'googleSheets':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="sheets-url">URL da Planilha Google Sheets</Label>
              <input
                id="sheets-url"
                type="text"
                placeholder="https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit"
                value={nodeData.spreadsheetUrl || ''}
                onChange={(e) => setNodeData({ ...nodeData, spreadsheetUrl: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Cole a URL completa da sua planilha do Google Sheets
              </p>
            </div>
            <div>
              <Label htmlFor="sheets-method">Método de Acesso</Label>
              <select
                id="sheets-method"
                value={nodeData.method || 'csv'}
                onChange={(e) => setNodeData({ ...nodeData, method: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="csv">CSV Público (Recomendado - Sem autenticação)</option>
                <option value="api">Google Sheets API (Requer API Key)</option>
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                CSV funciona para planilhas públicas. API requer configuração adicional.
              </p>
            </div>
            {nodeData.method === 'api' && (
              <div>
                <Label htmlFor="sheets-api-key">Google Sheets API Key</Label>
                <input
                  id="sheets-api-key"
                  type="password"
                  placeholder="AIzaSy..."
                  value={nodeData.apiKey || ''}
                  onChange={(e) => setNodeData({ ...nodeData, apiKey: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Obtenha sua API Key em: <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">Google Cloud Console</a>
                </p>
              </div>
            )}
            <div>
              <Label htmlFor="sheets-sheet-name">Nome da Aba (Opcional)</Label>
              <input
                id="sheets-sheet-name"
                type="text"
                placeholder="Página1 ou deixe vazio para primeira aba"
                value={nodeData.sheetName || ''}
                onChange={(e) => setNodeData({ ...nodeData, sheetName: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <Label htmlFor="sheets-range">Intervalo de Células</Label>
              <input
                id="sheets-range"
                type="text"
                placeholder="A:Z (todas as colunas) ou A1:D10"
                value={nodeData.range || 'A:Z'}
                onChange={(e) => setNodeData({ ...nodeData, range: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Exemplos: A:Z (todas as colunas), A1:D10 (intervalo específico)
              </p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
              <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
                💡 Dica: Para planilhas públicas
              </p>
              <p className="text-xs text-blue-800 dark:text-blue-200">
                Certifique-se de que sua planilha está configurada como &quot;Qualquer pessoa com o link pode visualizar&quot; nas configurações de compartilhamento.
              </p>
            </div>
          </div>
        );
      case 'loop':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="loop-array-source">Origem do Array</Label>
              <input
                id="loop-array-source"
                type="text"
                placeholder="database1.rows ou input.items"
                value={nodeData.arraySource || ''}
                onChange={(e) => setNodeData({ ...nodeData, arraySource: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Caminho para o array: nodeId.propriedade ou input.propriedade
                <br />
                Exemplos: database1.rows, httpRequest1.data.items, input.contacts
              </p>
            </div>
            <div>
              <Label htmlFor="loop-item-variable">Nome da Variável do Item</Label>
              <input
                id="loop-item-variable"
                type="text"
                placeholder="item"
                value={nodeData.itemVariable || ''}
                onChange={(e) => setNodeData({ ...nodeData, itemVariable: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Nome da variável que conterá o item atual (ex: item, lead, contact)
                <br />
                Use {'{{'}item{'}}'} nos próximos nós para acessar o item atual
              </p>
            </div>
            <div>
              <Label htmlFor="loop-index-variable">Nome da Variável do Índice (opcional)</Label>
              <input
                id="loop-index-variable"
                type="text"
                placeholder="index"
                value={nodeData.indexVariable || ''}
                onChange={(e) => setNodeData({ ...nodeData, indexVariable: e.target.value || undefined })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Nome da variável que conterá o índice atual (0, 1, 2...)
              </p>
            </div>
            <div className="bg-muted p-3 rounded text-sm">
              <p className="font-medium mb-1">💡 Como usar:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>O loop processa cada item do array</li>
                <li>Use {'{{'}item{'}}'} nos nós seguintes para acessar o item atual</li>
                <li>Use {'{{'}index{'}}'} para acessar a posição (se configurado)</li>
                <li>Os nós após o loop serão executados para cada item</li>
              </ul>
            </div>
          </div>
        );
      case 'evolutionApi':
        return (
          <div className="space-y-4">
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800">
              <p className="text-xs font-semibold text-green-900 dark:text-green-100 mb-1">
                🚀 Evolution API - 100% GRATUITO!
              </p>
              <p className="text-xs text-green-800 dark:text-green-200">
                Envie mensagens <strong>gratuitamente</strong> por WhatsApp, Instagram, Telegram e Email. 
                Sem custos por mensagem! A Evolution API roda no seu próprio servidor via Docker.
              </p>
            </div>
            
            <div>
              <Label htmlFor="evolution-base-url">URL da Evolution API</Label>
              <input
                id="evolution-base-url"
                type="url"
                placeholder="http://localhost:8080"
                value={nodeData.baseUrl || 'http://localhost:8080'}
                onChange={(e) => setNodeData({ ...nodeData, baseUrl: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                URL base da sua instalação Evolution API. Se estiver rodando localmente via Docker: <code className="bg-muted px-1 rounded">http://localhost:8080</code>
              </p>
            </div>
            
            <div>
              <Label htmlFor="evolution-api-key">API Key (Opcional)</Label>
              <input
                id="evolution-api-key"
                type="password"
                placeholder="Deixe vazio se não configurou autenticação"
                value={nodeData.apiKey || ''}
                onChange={(e) => setNodeData({ ...nodeData, apiKey: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Se você configurou autenticação na Evolution API, cole a API Key aqui. Caso contrário, deixe vazio.
              </p>
            </div>
            
            <div>
              <Label htmlFor="evolution-instance">Nome da Instância</Label>
              <input
                id="evolution-instance"
                type="text"
                placeholder="default"
                value={nodeData.instanceName || 'default'}
                onChange={(e) => setNodeData({ ...nodeData, instanceName: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Nome da instância criada na Evolution API (geralmente &quot;default&quot; ou o nome que você escolheu)
              </p>
            </div>
            
            <div>
              <Label htmlFor="evolution-channel">Canal de Mensagem</Label>
              <select
                id="evolution-channel"
                value={nodeData.channel || 'whatsapp'}
                onChange={(e) => setNodeData({ ...nodeData, channel: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="whatsapp">📱 WhatsApp</option>
                <option value="instagram">📷 Instagram</option>
                <option value="telegram">✈️ Telegram</option>
                <option value="email">📧 Email</option>
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                Escolha o canal que deseja usar para enviar a mensagem
              </p>
            </div>
            
            <div>
              <Label htmlFor="evolution-to">Destinatário</Label>
              <input
                id="evolution-to"
                type="text"
                placeholder={
                  nodeData.channel === 'whatsapp' 
                    ? '5511999999999 (código país + DDD + número)'
                    : nodeData.channel === 'instagram'
                    ? '@username ou ID do Instagram'
                    : nodeData.channel === 'telegram'
                    ? 'Chat ID do Telegram'
                    : 'email@exemplo.com'
                }
                value={nodeData.to || ''}
                onChange={(e) => setNodeData({ ...nodeData, to: e.target.value })}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {nodeData.channel === 'whatsapp' && 'Formato: código do país + DDD + número (ex: 5511999999999)'}
                {nodeData.channel === 'instagram' && 'Username do Instagram (ex: @usuario) ou ID numérico'}
                {nodeData.channel === 'telegram' && 'Chat ID do Telegram (obtido via @BotFather)'}
                {nodeData.channel === 'email' && 'Endereço de email do destinatário'}
              </p>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="evolution-message">Mensagem</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertVariable('message')}
                  className="text-xs"
                >
                  + Inserir Variável
                </Button>
              </div>
              <textarea
                id="evolution-message"
                placeholder="Sua mensagem aqui... Use {{variable}} para dados dinâmicos"
                value={nodeData.message || ''}
                onChange={(e) => setNodeData({ ...nodeData, message: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use variáveis como <code className="bg-muted px-1 rounded">{'{{jsonTransform1.mensagem}}'}</code> para incluir dados dinâmicos
              </p>
            </div>
            
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
              <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
                📚 Como Configurar Evolution API
              </p>
              <ol className="text-xs text-blue-800 dark:text-blue-200 space-y-1 list-decimal list-inside">
                <li>Execute <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">docker-compose up -d</code> para iniciar a Evolution API</li>
                <li>Acesse <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">http://localhost:8080</code> no navegador</li>
                <li>Crie uma instância (ex: &quot;default&quot;)</li>
                <li>Escaneie o QR Code com seu WhatsApp/Instagram</li>
                <li>Use o nome da instância e a URL acima</li>
              </ol>
            </div>
          </div>
        );
      default:
        return (
          <div>
            <Label htmlFor="node-label">Nome do Bloco</Label>
            <input
              id="node-label"
              type="text"
              value={nodeData.label || ''}
              onChange={(e) => setNodeData({ ...nodeData, label: e.target.value })}
              className="mt-1 w-full px-3 py-2 border rounded-md"
            />
          </div>
        );
    }
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between flex-shrink-0">
        <h3 className="font-semibold text-lg">Configurar Bloco</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowDocs(!showDocs)}>
            {showDocs ? '📝 Config' : '📚 Docs'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleClose}>
            ✕
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-32 min-h-0">
        {showDocs ? (
          <NodeDocumentation nodeType={selectedNode.type} />
        ) : (
          <>
            <div className="mb-4">
              <div className="text-sm text-muted-foreground">
                Tipo: <span className="font-medium">{selectedNode.type}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                ID: <span className="font-mono text-xs">{selectedNode.id}</span>
              </div>
            </div>

            <div className="space-y-4">
              {renderEditor()}
            </div>
          </>
        )}
      </div>

      {!showDocs && (
        <div className="p-4 border-t bg-background sticky bottom-0">
          <div className="flex gap-2 mb-2">
            <Button 
              onClick={handleSave} 
              className="flex-1"
              disabled={saving}
            >
              {saving ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Salvando...
                </>
              ) : saveSuccess ? (
                <>
                  <span className="mr-2">✅</span>
                  Salvo!
                </>
              ) : (
                '💾 Salvar Bloco'
              )}
            </Button>
            <Button variant="outline" onClick={handleClose} disabled={saving}>
              Cancelar
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            💡 Lembre-se de clicar em &quot;💾 Salvar&quot; no topo da página para persistir no banco de dados
          </p>
        </div>
      )}

      {showVariableSelector && selectedNode && (
        <VariableSelector
          nodes={allNodes}
          edges={allEdges}
          currentNodeId={selectedNode.id}
          onSelect={handleVariableSelected}
          onClose={() => {
            setShowVariableSelector(false);
            setVariableSelectorTarget(null);
          }}
        />
      )}
    </div>
  );
}
