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
        code: 'Prompt: Resuma o seguinte texto:\n{{httpRequest1.data.content}}',
      },
      {
        title: 'Traduzir',
        code: 'Prompt: Traduza para inglês:\n{{previousNode.data.text}}',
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
    description: 'Envia mensagens via bot do Telegram. Fácil de configurar e gratuito!',
    icon: '📱',
    useCases: [
      'Notificações instantâneas',
      'Alertas de sistema',
      'Relatórios diários',
      'Comunicação com equipe',
    ],
    requiredFields: [
      { field: 'botToken', description: 'Token do bot Telegram (obtido do @BotFather)' },
      { field: 'chatId', description: 'ID do chat, grupo ou canal que receberá a mensagem' },
      { field: 'message', description: 'Texto da mensagem (pode usar variáveis {{nomeDoNode.dado}})' },
    ],
    optionalFields: [
      { field: 'parseMode', description: 'Formato: HTML ou Markdown para mensagens formatadas (opcional)' },
    ],
    examples: [
      {
        title: 'Notificação simples',
        code: 'Mensagem: Novo evento detectado: {{httpRequest1.data.title}}',
      },
      {
        title: 'Mensagem formatada com HTML',
        code: 'Parse Mode: HTML\nMensagem: <b>Alerta!</b> Novo pedido: {{jsonTransform1.pedidoId}}',
      },
    ],
    tips: [
      '🤖 Para criar um bot: Fale com @BotFather no Telegram e digite /newbot',
      '💬 Para obter Chat ID: Envie uma mensagem para seu bot e acesse: https://api.telegram.org/botSEU_TOKEN/getUpdates',
      '📝 Use {{variable}} para incluir dados dinâmicos na mensagem',
      '📢 Para canais: Use o @username do canal (ex: @meucanal) ou o ID numérico',
      '✨ Parse Mode HTML permite usar <b>negrito</b>, <i>itálico</i>, <code>código</code>, etc',
    ],
  },
  email: {
    name: 'Email',
    description: 'Envia emails via SMTP. Funciona com Gmail, Outlook, Yahoo e outros provedores.',
    icon: '📧',
    useCases: [
      'Relatórios por email',
      'Notificações importantes',
      'Campanhas de marketing',
      'Alertas e avisos',
    ],
    requiredFields: [
      { field: 'smtpHost', description: 'Servidor SMTP do seu provedor (ex: smtp.gmail.com para Gmail)' },
      { field: 'smtpPort', description: 'Porta SMTP (geralmente 587 para TLS ou 465 para SSL)' },
      { field: 'smtpUser', description: 'Seu email completo (ex: seuemail@gmail.com)' },
      { field: 'smtpPassword', description: 'Sua senha ou Senha de App (Gmail requer Senha de App)' },
      { field: 'from', description: 'Email que aparecerá como remetente (geralmente o mesmo de smtpUser)' },
      { field: 'to', description: 'Email do destinatário (pode usar variáveis como {{variable}})' },
      { field: 'subject', description: 'Assunto do email (pode usar variáveis)' },
      { field: 'body', description: 'Corpo do email (pode usar variáveis e HTML se isHtml=true)' },
    ],
    optionalFields: [
      { field: 'isHtml', description: 'Marque se o corpo do email contém HTML (permite formatação rica)' },
    ],
    examples: [
      {
        title: 'Relatório diário simples',
        code: 'Assunto: Relatório Diário - {{input.date}}\nCorpo: Total de vendas: {{database1.data.total}}',
      },
      {
        title: 'Email formatado com HTML',
        code: 'isHtml: true\nCorpo: <h1>Olá!</h1><p>Seu pedido <strong>{{jsonTransform1.pedidoId}}</strong> foi confirmado.</p>',
      },
    ],
    tips: [
      '📧 Gmail: Use "Senha de App" (não sua senha normal). Como criar: https://support.google.com/accounts/answer/185833',
      '📧 Outlook: smtp-mail.outlook.com, porta 587',
      '📧 Yahoo: smtp.mail.yahoo.com, porta 587',
      '💡 Use {{variable}} para personalizar assunto e corpo com dados dinâmicos',
      '🎨 isHtml=true permite usar HTML: <b>negrito</b>, <a href="">links</a>, cores, etc',
      '📝 Para múltiplos destinatários, separe com vírgula: email1@exemplo.com, email2@exemplo.com',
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
        code: "previousResults['httpRequest1'].status === 200",
      },
    ],
    tips: [
      'Use previousResults[\'node-id\'] para acessar resultados de nós anteriores',
      'A expressão deve retornar um boolean',
      'True = caminho superior, False = caminho inferior',
    ],
  },
  whatsapp: {
    name: 'WhatsApp',
    description: 'Envia mensagens via WhatsApp usando APIs de terceiros (Twilio, MessageBird, Evolution API, etc).',
    icon: '💬',
    useCases: [
      'Enviar notificações via WhatsApp',
      'Alertas importantes para clientes',
      'Comunicação automatizada com equipe',
      'Lembretes e avisos',
    ],
    requiredFields: [
      { field: 'apiUrl', description: 'URL da API do seu provedor WhatsApp (ex: https://api.evolutionapi.com/v1/message/sendText)' },
      { field: 'apiKey', description: 'Chave de API (API Key) fornecida pelo seu provedor' },
      { field: 'phoneNumber', description: 'Número de telefone do destinatário (formato: código do país + DDD + número)' },
      { field: 'message', description: 'Mensagem a ser enviada (pode usar variáveis {{nomeDoNode.dado}})' },
    ],
    optionalFields: [],
    examples: [
      {
        title: 'Notificação simples',
        code: 'URL: https://api.evolutionapi.com/v1/message/sendText\nAPI Key: sua-chave-aqui\nTelefone: 5511999999999\nMensagem: Olá! Seu pedido foi processado.',
      },
      {
        title: 'Mensagem com dados dinâmicos',
        code: 'Mensagem: Olá {{jsonTransform1.nome}}!\nSeu pedido #{{jsonTransform1.pedido}} foi confirmado.',
      },
    ],
    tips: [
      '📱 Formato do telefone: código do país + DDD + número (sem espaços ou caracteres especiais)',
      '🔑 Você precisa de um provedor de API WhatsApp (Twilio, MessageBird, Evolution API, etc)',
      '💡 Use {{variable}} para incluir dados de nós anteriores na mensagem',
      '⚠️ Alguns provedores requerem números verificados ou números de WhatsApp Business',
      '📞 Exemplo de número: 5511999999999 (55 = Brasil, 11 = DDD, 999999999 = número)',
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
        code: 'Mensagem: Deseja fazer deploy da versão {{build1.data.version}}?',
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
      { field: 'arraySource', description: 'Caminho para o array (ex: database1.rows ou input.items)' },
      { field: 'itemVariable', description: 'Nome da variável para o item atual (ex: item, lead)' },
    ],
    optionalFields: [
      { field: 'indexVariable', description: 'Nome da variável para o índice atual (ex: index)' },
    ],
    examples: [
      {
        title: 'Processar leads',
        code: 'Origem: database1.rows\nVariável do item: lead\nVariável do índice: index',
      },
      {
        title: 'Enviar emails em lote',
        code: 'Origem: input.contacts\nVariável do item: contact\nUse {{contact.email}} no nó Email',
      },
    ],
    tips: [
      'O array pode vir de um nó anterior (ex: database1.rows) ou do input (ex: input.items)',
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
        {/* Guia Passo a Passo para WhatsApp */}
        {nodeType === 'whatsapp' && (
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 mb-4">
            <h4 className="font-bold text-blue-900 dark:text-blue-100 mb-3 flex items-center gap-2">
              📚 Guia Passo a Passo - Como Configurar WhatsApp
            </h4>
            <div className="space-y-3 text-sm text-blue-800 dark:text-blue-200">
              <div>
                <strong className="text-blue-900 dark:text-blue-100">Passo 1: Escolha um Provedor de API WhatsApp</strong>
                <p className="mt-1">Você precisa de um serviço que forneça API para WhatsApp. Opções populares:</p>
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li><strong>Evolution API</strong> - Gratuito, open source (mais técnico)</li>
                  <li><strong>Twilio</strong> - Pago, muito confiável (https://www.twilio.com)</li>
                  <li><strong>MessageBird</strong> - Pago, fácil de usar (https://www.messagebird.com)</li>
                  <li><strong>ChatAPI</strong> - Pago, boa documentação (https://www.chatapi.com)</li>
                </ul>
              </div>
              <div>
                <strong className="text-blue-900 dark:text-blue-100">Passo 2: Crie uma Conta e Obtenha suas Credenciais</strong>
                <p className="mt-1">Após criar conta no provedor escolhido, você receberá:</p>
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li><strong>API URL:</strong> Endpoint para enviar mensagens (ex: https://api.evolutionapi.com/v1/message/sendText)</li>
                  <li><strong>API Key:</strong> Chave secreta para autenticação (guarde com segurança!)</li>
                </ul>
              </div>
              <div>
                <strong className="text-blue-900 dark:text-blue-100">Passo 3: Configure o Número de Telefone</strong>
                <p className="mt-1">Formato correto do número:</p>
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li>Use o <strong>código do país</strong> (55 para Brasil)</li>
                  <li>Adicione o <strong>DDD</strong> (11 para São Paulo)</li>
                  <li>Adicione o <strong>número</strong> completo</li>
                  <li><strong>Sem espaços, parênteses ou hífens</strong></li>
                  <li>Exemplo: <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">5511999999999</code></li>
                </ul>
              </div>
              <div>
                <strong className="text-blue-900 dark:text-blue-100">Passo 4: Preencha os Campos no Bloco</strong>
                <ol className="list-decimal list-inside ml-4 mt-1 space-y-1">
                  <li>Cole a <strong>API URL</strong> do seu provedor</li>
                  <li>Cole sua <strong>API Key</strong> (senha secreta)</li>
                  <li>Digite o <strong>número do destinatário</strong> no formato correto</li>
                  <li>Escreva a <strong>mensagem</strong> ou use variáveis como <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">{'{{jsonTransform1.mensagem}}'}</code></li>
                </ol>
              </div>
              <div>
                <strong className="text-blue-900 dark:text-blue-100">Passo 5: Teste o Envio</strong>
                <p className="mt-1">Clique em &quot;Salvar&quot; e depois em &quot;Executar&quot; para testar. Se der erro, verifique:</p>
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li>API URL está correta?</li>
                  <li>API Key está correta e ativa?</li>
                  <li>Número está no formato correto?</li>
                  <li>O número está cadastrado/verificado no provedor?</li>
                </ul>
              </div>
            </div>
          </div>
        )}
        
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
