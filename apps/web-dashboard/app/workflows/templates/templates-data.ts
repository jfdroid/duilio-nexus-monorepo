/**
 * Workflow Templates Data
 * Centralized templates that can be imported by users
 */

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  workflow: {
    nodes: any[];
    edges: any[];
  };
}

export const TEMPLATES: Template[] = [
  {
    id: 'telegram-notification',
    name: 'Notificação Telegram',
    description: 'Envia notificação via Telegram quando um evento ocorre',
    category: 'Mensagens',
    icon: '📱',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'http-1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Verificar Evento',
            method: 'GET',
            url: 'https://api.example.com/events',
          },
        },
        {
          id: 'telegram-1',
          type: 'telegram',
          position: { x: 500, y: 100 },
          data: {
            label: 'Enviar Telegram',
            botToken: 'SEU_BOT_TOKEN',
            chatId: 'SEU_CHAT_ID',
            message: 'Novo evento detectado: {{http-1.data.title}}',
            parseMode: 'HTML',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'http-1', target: 'telegram-1' },
      ],
    },
  },
  {
    id: 'email-report',
    name: 'Relatório por Email',
    description: 'Gera e envia relatório diário por email',
    category: 'Mensagens',
    icon: '📧',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database-1',
          type: 'database',
          position: { x: 300, y: 100 },
          data: {
            label: 'Buscar Dados',
            connectionString: 'postgresql://user:pass@host:5432/db',
            query: 'SELECT * FROM reports WHERE date = CURRENT_DATE;',
            operation: 'select',
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Formatar Relatório',
            transformCode: `
              const data = previousResults['database-1'];
              return {
                subject: 'Relatório Diário',
                body: \`Total de registros: \${data.rows.length}\`
              };
            `,
          },
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 700, y: 100 },
          data: {
            label: 'Enviar Email',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'seu@email.com',
            smtpPassword: 'sua_senha',
            from: 'seu@email.com',
            to: 'destino@email.com',
            subject: '{{json-transform-1.subject}}',
            body: '{{json-transform-1.body}}',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'database-1' },
        { id: 'e2', source: 'database-1', target: 'json-transform-1' },
        { id: 'e3', source: 'json-transform-1', target: 'email-1' },
      ],
    },
  },
  {
    id: 'slack-alert',
    name: 'Alerta Slack',
    description: 'Envia alerta para canal do Slack quando condição é atendida',
    category: 'Mensagens',
    icon: '💼',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'http-1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Verificar Status',
            method: 'GET',
            url: 'https://api.example.com/status',
          },
        },
        {
          id: 'condition-1',
          type: 'condition',
          position: { x: 500, y: 100 },
          data: {
            label: 'Status Crítico?',
            condition: "previousResults['http-1'].data.status === 'critical'",
          },
        },
        {
          id: 'slack-1',
          type: 'slack',
          position: { x: 700, y: 50 },
          data: {
            label: 'Alerta Slack',
            webhookUrl: 'https://hooks.slack.com/services/...',
            text: '⚠️ Status crítico detectado!',
            channel: '#alerts',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'http-1', target: 'condition-1' },
        { id: 'e3', source: 'condition-1', target: 'slack-1' },
      ],
    },
  },
  {
    id: 'approval-workflow',
    name: 'Workflow com Aprovação',
    description: 'Solicita aprovação manual antes de executar ação crítica',
    category: 'Aprovações',
    icon: '⏸️',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'http-1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Preparar Dados',
            method: 'GET',
            url: 'https://api.example.com/data',
          },
        },
        {
          id: 'approval-1',
          type: 'approval',
          position: { x: 500, y: 100 },
          data: {
            label: 'Aprovar Ação',
            message: 'Deseja executar esta ação crítica?',
          },
        },
        {
          id: 'http-2',
          type: 'http',
          position: { x: 700, y: 100 },
          data: {
            label: 'Executar Ação',
            method: 'POST',
            url: 'https://api.example.com/execute',
            body: '{{http-1.data}}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'http-1', target: 'approval-1' },
        { id: 'e3', source: 'approval-1', target: 'http-2' },
      ],
    },
  },
  {
    id: 'ai-summary',
    name: 'Resumo com IA',
    description: 'Gera resumo de texto usando IA',
    category: 'IA',
    icon: '🤖',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'http-1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Buscar Texto',
            method: 'GET',
            url: 'https://api.example.com/article',
          },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'Gerar Resumo',
            model: 'llama2',
            prompt: 'Resuma o seguinte texto de forma concisa:\n\n{{http-1.data.content}}',
            temperature: 0.7,
            maxTokens: 200,
          },
        },
        {
          id: 'telegram-1',
          type: 'telegram',
          position: { x: 700, y: 100 },
          data: {
            label: 'Enviar Resumo',
            botToken: 'SEU_BOT_TOKEN',
            chatId: 'SEU_CHAT_ID',
            message: '📝 Resumo:\n\n{{llm-1}}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'http-1', target: 'llm-1' },
        { id: 'e3', source: 'llm-1', target: 'telegram-1' },
      ],
    },
  },
  {
    id: 'backup-automatico',
    name: 'Backup Automático',
    description: 'Faz backup de dados e envia por email',
    category: 'Automação',
    icon: '💾',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database-1',
          type: 'database',
          position: { x: 300, y: 100 },
          data: {
            label: 'Exportar Dados',
            connectionString: 'postgresql://user:pass@host:5432/db',
            query: 'SELECT * FROM important_data;',
            operation: 'select',
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Formatar Backup',
            transformCode: `
              const data = previousResults['database-1'];
              return JSON.stringify(data.rows, null, 2);
            `,
          },
        },
        {
          id: 'file-1',
          type: 'file',
          position: { x: 700, y: 100 },
          data: {
            label: 'Salvar Arquivo',
            operation: 'write',
            filePath: '/backups/backup-{{input.date}}.json',
            content: '{{json-transform-1}}',
            encoding: 'utf8',
          },
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 900, y: 100 },
          data: {
            label: 'Enviar Backup',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'seu@email.com',
            smtpPassword: 'sua_senha',
            from: 'seu@email.com',
            to: 'backup@email.com',
            subject: 'Backup Automático - {{input.date}}',
            body: 'Backup automático anexado.',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'database-1' },
        { id: 'e2', source: 'database-1', target: 'json-transform-1' },
        { id: 'e3', source: 'json-transform-1', target: 'file-1' },
        { id: 'e4', source: 'file-1', target: 'email-1' },
      ],
    },
  },
  {
    id: 'monitor-api',
    name: 'Monitoramento de API',
    description: 'Monitora status de API e envia alertas',
    category: 'Monitoramento',
    icon: '📊',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'http-1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Verificar API',
            method: 'GET',
            url: 'https://api.example.com/health',
            timeout: 5,
          },
        },
        {
          id: 'condition-1',
          type: 'condition',
          position: { x: 500, y: 100 },
          data: {
            label: 'API Online?',
            condition: "previousResults['http-1'].status === 200",
          },
        },
        {
          id: 'delay-1',
          type: 'delay',
          position: { x: 700, y: 50 },
          data: {
            label: 'Aguardar 5min',
            delayType: 'minutes',
            amount: 5,
          },
        },
        {
          id: 'discord-1',
          type: 'discord',
          position: { x: 700, y: 150 },
          data: {
            label: 'Alerta de Falha',
            webhookUrl: 'https://discord.com/api/webhooks/...',
            content: '⚠️ API está offline! Status: {{http-1.status}}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'http-1', target: 'condition-1' },
        { id: 'e3', source: 'condition-1', target: 'delay-1' },
        { id: 'e4', source: 'condition-1', target: 'discord-1' },
      ],
    },
  },
];
