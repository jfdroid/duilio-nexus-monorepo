'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@nexus/ui';

interface NodeDoc {
  name: string;
  description: string;
  icon: string;
  useCases: string[];
  requiredFields: { field: string; description: string }[];
  optionalFields: { field: string; description: string }[];
  examples: { title: string; code: string }[];
  tips: string[];
}

const NODE_DOCUMENTATION: Record<string, NodeDoc> = {
  start: {
    name: 'Início',
    description: 'Nó inicial do workflow. Todo workflow deve começar com este nó.',
    icon: '🚀',
    useCases: ['Ponto de entrada do workflow', 'Trigger manual ou automático'],
    requiredFields: [],
    optionalFields: [],
    examples: [
      {
        title: 'Workflow básico',
        code: 'Início → Requisição HTTP → Processar Dados',
      },
    ],
    tips: ['Todo workflow precisa de exatamente um nó de início'],
  },
  http: {
    name: 'Requisição Web',
    description: 'Faz requisições HTTP para APIs externas ou internas.',
    icon: '🌐',
    useCases: [
      'Buscar dados de APIs',
      'Enviar dados para serviços externos',
      'Integração com sistemas terceiros',
    ],
    requiredFields: [
      { field: 'url', description: 'URL completa da requisição' },
      { field: 'method', description: 'Método HTTP (GET, POST, PUT, DELETE)' },
    ],
    optionalFields: [
      { field: 'headers', description: 'Cabeçalhos HTTP customizados (JSON)' },
      { field: 'body', description: 'Corpo da requisição (para POST/PUT)' },
      { field: 'timeout', description: 'Timeout em segundos (padrão: 30)' },
    ],
    examples: [
      {
        title: 'Buscar dados do GitHub',
        code: 'GET https://api.github.com/users/octocat',
      },
      {
        title: 'Enviar dados via POST',
        code: 'POST https://api.example.com/webhook\nBody: {"name": "Teste"}',
      },
    ],
    tips: [
      'Use {{variable}} para interpolar valores de nós anteriores',
      'Para APIs que requerem autenticação, adicione headers com token',
      'Timeouts longos podem causar travamentos - use com cuidado',
    ],
  },
  llm: {
    name: 'IA / LLM',
    description: 'Gera texto usando modelos de linguagem (Ollama).',
    icon: '🤖',
    useCases: [
      'Gerar resumos de texto',
      'Traduzir conteúdo',
      'Responder perguntas',
      'Criar conteúdo criativo',
    ],
    requiredFields: [
      { field: 'model', description: 'Modelo Ollama a ser usado (ex: llama2)' },
      { field: 'prompt', description: 'Prompt para o modelo' },
    ],
    optionalFields: [
      { field: 'temperature', description: 'Criatividade (0-1, padrão: 0.7)' },
      { field: 'maxTokens', description: 'Máximo de tokens na resposta' },
    ],
    examples: [
      {
        title: 'Resumir texto',
        code: 'Prompt: Resuma o seguinte texto:\n{{http-1.data.content}}',
      },
      {
        title: 'Traduzir',
        code: 'Prompt: Traduza para inglês:\n{{previous-node.data.text}}',
      },
    ],
    tips: [
      'Use {{variable}} para incluir dados de nós anteriores no prompt',
      'Temperatura baixa (0.2-0.5) = mais preciso, alta (0.8-1.0) = mais criativo',
      'Cada execução consome créditos - use com moderação',
    ],
  },
  telegram: {
    name: 'Telegram',
    description: 'Envia mensagens via bot do Telegram.',
    icon: '📱',
    useCases: [
      'Notificações instantâneas',
      'Alertas de sistema',
      'Relatórios diários',
    ],
    requiredFields: [
      { field: 'botToken', description: 'Token do bot Telegram (@BotFather)' },
      { field: 'chatId', description: 'ID do chat ou canal' },
      { field: 'message', description: 'Mensagem a ser enviada' },
    ],
    optionalFields: [
      { field: 'parseMode', description: 'HTML ou Markdown para formatação' },
    ],
    examples: [
      {
        title: 'Notificação simples',
        code: 'Mensagem: Novo evento detectado: {{http-1.data.title}}',
      },
    ],
    tips: [
      'Obtenha o botToken criando um bot com @BotFather no Telegram',
      'Use {{variable}} para incluir dados dinâmicos na mensagem',
      'Para canais, use o @username do canal como chatId',
    ],
  },
  email: {
    name: 'Email',
    description: 'Envia emails via SMTP.',
    icon: '📧',
    useCases: [
      'Relatórios por email',
      'Notificações importantes',
      'Campanhas de marketing',
    ],
    requiredFields: [
      { field: 'smtpHost', description: 'Servidor SMTP (ex: smtp.gmail.com)' },
      { field: 'smtpPort', description: 'Porta SMTP (587 para TLS)' },
      { field: 'smtpUser', description: 'Usuário SMTP' },
      { field: 'smtpPassword', description: 'Senha SMTP' },
      { field: 'from', description: 'Email remetente' },
      { field: 'to', description: 'Email destinatário' },
      { field: 'subject', description: 'Assunto do email' },
      { field: 'body', description: 'Corpo do email' },
    ],
    optionalFields: [
      { field: 'isHtml', description: 'Se o corpo é HTML (padrão: false)' },
    ],
    examples: [
      {
        title: 'Relatório diário',
        code: 'Assunto: Relatório Diário - {{input.date}}\nCorpo: Total de vendas: {{database-1.data.total}}',
      },
    ],
    tips: [
      'Para Gmail, use senha de app (não a senha normal)',
      'Use {{variable}} para personalizar assunto e corpo',
      'isHtml=true permite formatação rica (cores, links, etc)',
    ],
  },
  database: {
    name: 'Banco de Dados',
    description: 'Executa queries SQL em PostgreSQL.',
    icon: '🗄️',
    useCases: [
      'Buscar dados do banco',
      'Inserir/atualizar registros',
      'Gerar relatórios',
    ],
    requiredFields: [
      { field: 'connectionString', description: 'String de conexão PostgreSQL' },
      { field: 'query', description: 'Query SQL a ser executada' },
      { field: 'operation', description: 'Tipo: select, insert, update, delete' },
    ],
    optionalFields: [],
    examples: [
      {
        title: 'Buscar vendas do dia',
        code: "SELECT * FROM sales WHERE date = CURRENT_DATE;",
      },
    ],
    tips: [
      'Use parâmetros preparados para evitar SQL injection',
      'Para SELECT, os resultados estarão em data.rows',
      'Connection string: postgresql://user:pass@host:5432/dbname',
    ],
  },
  condition: {
    name: 'Condição',
    description: 'Executa caminhos diferentes baseado em condições.',
    icon: '🔀',
    useCases: [
      'Tomar decisões no workflow',
      'Filtrar dados',
      'Criar fluxos condicionais',
    ],
    requiredFields: [
      { field: 'condition', description: 'Expressão JavaScript que retorna true/false' },
    ],
    optionalFields: [],
    examples: [
      {
        title: 'Verificar status',
        code: "previousResults['http-1'].status === 200",
      },
    ],
    tips: [
      'Use previousResults[\'node-id\'] para acessar resultados de nós anteriores',
      'A expressão deve retornar um boolean',
      'True = caminho superior, False = caminho inferior',
    ],
  },
  delay: {
    name: 'Atraso',
    description: 'Pausa a execução por um período determinado.',
    icon: '⏱️',
    useCases: [
      'Aguardar entre requisições',
      'Simular espera humana',
      'Rate limiting',
    ],
    requiredFields: [
      { field: 'delayType', description: 'Tipo: seconds, minutes, hours' },
      { field: 'amount', description: 'Quantidade de tempo' },
    ],
    optionalFields: [],
    examples: [
      {
        title: 'Aguardar 5 minutos',
        code: 'Tipo: minutes\nQuantidade: 5',
      },
    ],
    tips: [
      'Use com moderação - delays longos podem travar o workflow',
      'Útil para APIs com rate limits',
      'Não use para agendamentos - use triggers de schedule',
    ],
  },
  approval: {
    name: 'Aprovação',
    description: 'Pausa o workflow aguardando aprovação manual.',
    icon: '⏸️',
    useCases: [
      'Aprovar ações críticas',
      'Revisar antes de executar',
      'Human-in-the-loop',
    ],
    requiredFields: [
      { field: 'message', description: 'Mensagem exibida para aprovação' },
    ],
    optionalFields: [],
    examples: [
      {
        title: 'Aprovar deploy',
        code: 'Mensagem: Deseja fazer deploy da versão {{build-1.data.version}}?',
      },
    ],
    tips: [
      'O workflow pausa até que alguém aprove ou rejeite',
      'Aprovações aparecem na página de Aprovações',
      'Use para ações que não podem ser revertidas',
    ],
  },
  loop: {
    name: 'Loop / Iterar',
    description: 'Repete a execução para cada item de um array.',
    icon: '🔁',
    useCases: [
      'Processar múltiplos itens',
      'Enviar emails em lote',
      'Processar lista de leads',
      'Iterar sobre resultados de banco de dados',
    ],
    requiredFields: [
      { field: 'arraySource', description: 'Caminho para o array (ex: database-1.rows ou input.items)' },
      { field: 'itemVariable', description: 'Nome da variável para o item atual (ex: item, lead)' },
    ],
    optionalFields: [
      { field: 'indexVariable', description: 'Nome da variável para o índice atual (ex: index)' },
    ],
    examples: [
      {
        title: 'Processar leads',
        code: 'Origem: database-1.rows\nVariável do item: lead\nVariável do índice: index',
      },
      {
        title: 'Enviar emails em lote',
        code: 'Origem: input.contacts\nVariável do item: contact\nUse {{contact.email}} no nó Email',
      },
    ],
    tips: [
      'O array pode vir de um nó anterior (ex: database-1.rows) ou do input (ex: input.items)',
      'Use {{item}} nos nós seguintes para acessar o item atual do loop',
      'Cada nó após o loop será executado uma vez para cada item',
      'Se o array estiver vazio, o loop não executa nada',
    ],
  },
};

interface NodeDocumentationProps {
  nodeType: string;
}

export function NodeDocumentation({ nodeType }: NodeDocumentationProps) {
  const doc = NODE_DOCUMENTATION[nodeType];
  
  if (!doc) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Documentação não disponível</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Documentação para o tipo &quot;{nodeType}&quot; ainda não foi criada.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-h-[600px] overflow-y-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-2xl">{doc.icon}</span>
          {doc.name}
        </CardTitle>
        <CardDescription>{doc.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-semibold mb-2">Casos de Uso:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            {doc.useCases.map((useCase, idx) => (
              <li key={idx}>{useCase}</li>
            ))}
          </ul>
        </div>

        {doc.requiredFields.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Campos Obrigatórios:</h4>
            <div className="space-y-2">
              {doc.requiredFields.map((field, idx) => (
                <div key={idx} className="text-sm">
                  <span className="font-medium">{field.field}:</span>{' '}
                  <span className="text-muted-foreground">{field.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {doc.optionalFields.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Campos Opcionais:</h4>
            <div className="space-y-2">
              {doc.optionalFields.map((field, idx) => (
                <div key={idx} className="text-sm">
                  <span className="font-medium">{field.field}:</span>{' '}
                  <span className="text-muted-foreground">{field.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {doc.examples.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Exemplos:</h4>
            <div className="space-y-2">
              {doc.examples.map((example, idx) => (
                <div key={idx} className="bg-muted p-3 rounded text-sm">
                  <div className="font-medium mb-1">{example.title}</div>
                  <pre className="text-xs whitespace-pre-wrap">{example.code}</pre>
                </div>
              ))}
            </div>
          </div>
        )}

        {doc.tips.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">💡 Dicas:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {doc.tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
