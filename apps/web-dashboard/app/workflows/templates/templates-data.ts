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
            url: 'https://jsonplaceholder.typicode.com/posts/1',
          },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'Gerar Resumo',
            model: 'llama2',
            prompt: 'Resuma o seguinte artigo de forma concisa em 3-4 frases:\n\nTítulo: {{http-1.data.title}}\n\nConteúdo: {{http-1.data.body}}',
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
            botToken: '8247210626:AAHtDum5PnRANA5rQXlXhO76hbxE4FFCsEY',
            chatId: '1096616877',
            message: '📝 Resumo Gerado:\n\n{{llm-1}}',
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
  // ========== VENDAS ==========
  {
    id: 'follow-up-leads',
    name: 'Follow-up de Leads',
    description: 'Envia follow-up automático para novos leads via email',
    category: 'Vendas',
    icon: '📞',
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
            label: 'Buscar Novos Leads',
            connectionString: 'postgresql://user:pass@host:5432/crm',
            query: "SELECT * FROM leads WHERE status = 'new' AND created_at > NOW() - INTERVAL '1 day';",
            operation: 'select',
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Formatar Email',
            transformCode: `
              const leads = previousResults['database-1'].rows;
              return leads.map(lead => ({
                to: lead.email,
                subject: \`Olá \${lead.name}, obrigado pelo interesse!\`,
                body: \`Olá \${lead.name},\\n\\nObrigado por entrar em contato! Em breve nossa equipe entrará em contato.\\n\\nAtenciosamente,\\nEquipe de Vendas\`
              }));
            `,
          },
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 700, y: 100 },
          data: {
            label: 'Enviar Follow-up',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'vendas@empresa.com',
            smtpPassword: 'sua_senha',
            from: 'vendas@empresa.com',
            to: '{{json-transform-1.to}}',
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
    id: 'qualificar-lead',
    name: 'Qualificação de Lead',
    description: 'Qualifica leads usando IA e atualiza CRM',
    category: 'Vendas',
    icon: '🎯',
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
            label: 'Buscar Lead',
            method: 'GET',
            url: 'https://api.crm.com/leads/{{input.leadId}}',
            headers: '{"Authorization": "Bearer {{input.token}}"}',
          },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'Qualificar com IA',
            model: 'llama2',
            prompt: `Analise o seguinte lead e determine:
1. Score de qualificação (0-100)
2. Probabilidade de conversão (baixa/média/alta)
3. Próximos passos recomendados

Dados do lead:
{{http-1.data}}`,
            temperature: 0.3,
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 700, y: 100 },
          data: {
            label: 'Extrair Score',
            transformCode: `
              const llmResult = previousResults['llm-1'];
              const scoreMatch = llmResult.match(/Score[\\s:]+(\\d+)/i);
              const score = scoreMatch ? parseInt(scoreMatch[1]) : 50;
              return { score, qualification: llmResult };
            `,
          },
        },
        {
          id: 'http-2',
          type: 'http',
          position: { x: 900, y: 100 },
          data: {
            label: 'Atualizar CRM',
            method: 'PATCH',
            url: 'https://api.crm.com/leads/{{input.leadId}}',
            headers: '{"Authorization": "Bearer {{input.token}}", "Content-Type": "application/json"}',
            body: '{"score": {{json-transform-1.score}}, "qualification": "{{json-transform-1.qualification}}"}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'http-1', target: 'llm-1' },
        { id: 'e3', source: 'llm-1', target: 'json-transform-1' },
        { id: 'e4', source: 'json-transform-1', target: 'http-2' },
      ],
    },
  },
  {
    id: 'relatorio-vendas',
    name: 'Relatório de Vendas Diário',
    description: 'Gera e envia relatório diário de vendas por email',
    category: 'Vendas',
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
          id: 'database-1',
          type: 'database',
          position: { x: 300, y: 100 },
          data: {
            label: 'Buscar Vendas do Dia',
            connectionString: 'postgresql://user:pass@host:5432/crm',
            query: "SELECT COUNT(*) as total, SUM(amount) as revenue FROM sales WHERE date = CURRENT_DATE;",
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
              const data = previousResults['database-1'].rows[0];
              return {
                subject: \`Relatório de Vendas - \${new Date().toLocaleDateString('pt-BR')}\`,
                body: \`
                  📊 RELATÓRIO DE VENDAS DIÁRIO
                  
                  Total de Vendas: \${data.total}
                  Receita Total: R$ \${data.revenue.toFixed(2)}
                  
                  Data: \${new Date().toLocaleDateString('pt-BR')}
                \`
              };
            `,
          },
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 700, y: 100 },
          data: {
            label: 'Enviar Relatório',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'vendas@empresa.com',
            smtpPassword: 'sua_senha',
            from: 'vendas@empresa.com',
            to: 'gerencia@empresa.com',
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
  // ========== MARKETING ==========
  {
    id: 'campanha-email',
    name: 'Campanha de Email Marketing',
    description: 'Envia campanha de email para lista de contatos',
    category: 'Marketing',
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
            label: 'Buscar Contatos',
            connectionString: 'postgresql://user:pass@host:5432/crm',
            query: "SELECT email, name FROM contacts WHERE subscribed = true AND segment = '{{input.segment}}';",
            operation: 'select',
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Personalizar Emails',
            transformCode: `
              const contacts = previousResults['database-1'].rows;
              return contacts.map(contact => ({
                to: contact.email,
                subject: \`Olá \${contact.name}, temos novidades para você!\`,
                body: \`Olá \${contact.name},\\n\\n{{input.campaignMessage}}\\n\\nAtenciosamente,\\nEquipe de Marketing\`
              }));
            `,
          },
        },
        {
          id: 'delay-1',
          type: 'delay',
          position: { x: 700, y: 100 },
          data: {
            label: 'Aguardar 2s',
            delayType: 'seconds',
            amount: 2,
          },
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 900, y: 100 },
          data: {
            label: 'Enviar Email',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'marketing@empresa.com',
            smtpPassword: 'sua_senha',
            from: 'marketing@empresa.com',
            to: '{{json-transform-1.to}}',
            subject: '{{json-transform-1.subject}}',
            body: '{{json-transform-1.body}}',
            isHtml: true,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'database-1' },
        { id: 'e2', source: 'database-1', target: 'json-transform-1' },
        { id: 'e3', source: 'json-transform-1', target: 'delay-1' },
        { id: 'e4', source: 'delay-1', target: 'email-1' },
      ],
    },
  },
  {
    id: 'analytics-social',
    name: 'Analytics de Redes Sociais',
    description: 'Coleta métricas de redes sociais e envia relatório',
    category: 'Marketing',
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
            label: 'Buscar Métricas Instagram',
            method: 'GET',
            url: 'https://graph.instagram.com/me/insights?metric=impressions,reach&access_token={{input.instagramToken}}',
          },
        },
        {
          id: 'http-2',
          type: 'http',
          position: { x: 500, y: 100 },
          data: {
            label: 'Buscar Métricas Facebook',
            method: 'GET',
            url: 'https://graph.facebook.com/v18.0/me/insights?metric=page_impressions&access_token={{input.facebookToken}}',
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 700, y: 100 },
          data: {
            label: 'Consolidar Métricas',
            transformCode: `
              const instagram = previousResults['http-1'].data;
              const facebook = previousResults['http-2'].data;
              return {
                subject: 'Relatório de Analytics - Redes Sociais',
                body: \`
                  📊 RELATÓRIO DE ANALYTICS
                  
                  INSTAGRAM:
                  - Impressões: \${instagram.data?.[0]?.values?.[0]?.value || 'N/A'}
                  - Alcance: \${instagram.data?.[1]?.values?.[0]?.value || 'N/A'}
                  
                  FACEBOOK:
                  - Impressões: \${facebook.data?.[0]?.values?.[0]?.value || 'N/A'}
                  
                  Data: \${new Date().toLocaleDateString('pt-BR')}
                \`
              };
            `,
          },
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 900, y: 100 },
          data: {
            label: 'Enviar Relatório',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'marketing@empresa.com',
            smtpPassword: 'sua_senha',
            from: 'marketing@empresa.com',
            to: 'marketing@empresa.com',
            subject: '{{json-transform-1.subject}}',
            body: '{{json-transform-1.body}}',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'start-1', target: 'http-2' },
        { id: 'e3', source: 'http-1', target: 'json-transform-1' },
        { id: 'e4', source: 'http-2', target: 'json-transform-1' },
        { id: 'e5', source: 'json-transform-1', target: 'email-1' },
      ],
    },
  },
  {
    id: 'post-automatico',
    name: 'Post Automático em Redes Sociais',
    description: 'Publica conteúdo automaticamente em múltiplas redes sociais',
    category: 'Marketing',
    icon: '🚀',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 300, y: 100 },
          data: {
            label: 'Gerar Post com IA',
            model: 'llama2',
            prompt: `Crie um post para redes sociais sobre: {{input.topic}}
            
Requisitos:
- Tom profissional mas amigável
- Inclua emojis relevantes
- Máximo 280 caracteres
- Inclua call-to-action`,
            temperature: 0.8,
          },
        },
        {
          id: 'http-1',
          type: 'http',
          position: { x: 500, y: 50 },
          data: {
            label: 'Postar no Twitter',
            method: 'POST',
            url: 'https://api.twitter.com/2/tweets',
            headers: '{"Authorization": "Bearer {{input.twitterToken}}", "Content-Type": "application/json"}',
            body: '{"text": "{{llm-1}}"}',
          },
        },
        {
          id: 'http-2',
          type: 'http',
          position: { x: 500, y: 150 },
          data: {
            label: 'Postar no LinkedIn',
            method: 'POST',
            url: 'https://api.linkedin.com/v2/ugcPosts',
            headers: '{"Authorization": "Bearer {{input.linkedinToken}}", "Content-Type": "application/json"}',
            body: '{"text": {"text": "{{llm-1}}"}}',
          },
        },
        {
          id: 'slack-1',
          type: 'slack',
          position: { x: 700, y: 100 },
          data: {
            label: 'Notificar no Slack',
            webhookUrl: 'https://hooks.slack.com/services/...',
            text: '✅ Post publicado automaticamente:\n{{llm-1}}',
            channel: '#marketing',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'llm-1' },
        { id: 'e2', source: 'llm-1', target: 'http-1' },
        { id: 'e3', source: 'llm-1', target: 'http-2' },
        { id: 'e4', source: 'http-1', target: 'slack-1' },
        { id: 'e5', source: 'http-2', target: 'slack-1' },
      ],
    },
  },
  // ========== CRIAÇÃO DE CONTEÚDO ==========
  {
    id: 'gerar-artigo-ia',
    name: 'Gerar Artigo com IA',
    description: 'Gera artigo completo usando IA e salva em arquivo',
    category: 'Criação de Conteúdo',
    icon: '✍️',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 300, y: 100 },
          data: {
            label: 'Gerar Artigo',
            model: 'llama2',
            prompt: `Escreva um artigo completo sobre: {{input.topic}}

Estrutura:
1. Introdução
2. Desenvolvimento (3-4 parágrafos)
3. Conclusão

Tamanho: aproximadamente 800 palavras
Tom: profissional e informativo`,
            temperature: 0.7,
            maxTokens: 2000,
          },
        },
        {
          id: 'llm-2',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'Gerar Título',
            model: 'llama2',
            prompt: `Crie um título atraente e SEO-friendly para o seguinte artigo:

{{llm-1}}

Requisitos:
- Máximo 60 caracteres
- Inclua palavras-chave relevantes
- Seja chamativo mas profissional`,
            temperature: 0.8,
            maxTokens: 50,
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 700, y: 100 },
          data: {
            label: 'Formatar Markdown',
            transformCode: `
              const title = previousResults['llm-2'];
              const content = previousResults['llm-1'];
              return \`# \${title}\\n\\n\${content}\\n\\n---\\n\\n*Gerado automaticamente em \${new Date().toLocaleString('pt-BR')}*\`;
            `,
          },
        },
        {
          id: 'file-1',
          type: 'file',
          position: { x: 900, y: 100 },
          data: {
            label: 'Salvar Artigo',
            operation: 'write',
            filePath: '/content/articles/{{input.topic}}-{{input.date}}.md',
            content: '{{json-transform-1}}',
            encoding: 'utf8',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'llm-1' },
        { id: 'e2', source: 'llm-1', target: 'llm-2' },
        { id: 'e3', source: 'llm-1', target: 'json-transform-1' },
        { id: 'e4', source: 'llm-2', target: 'json-transform-1' },
        { id: 'e5', source: 'json-transform-1', target: 'file-1' },
      ],
    },
  },
  {
    id: 'resumir-conteudo',
    name: 'Resumir Conteúdo com IA',
    description: 'Lê conteúdo de URL e gera resumo usando IA',
    category: 'Criação de Conteúdo',
    icon: '📝',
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
            label: 'Buscar Conteúdo',
            method: 'GET',
            url: '{{input.url}}',
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Extrair Texto',
            transformCode: `
              const response = previousResults['http-1'];
              // Extrair texto do HTML (simplificado)
              const text = response.data?.text || response.data?.content || JSON.stringify(response.data);
              return { text: text.substring(0, 5000) }; // Limitar tamanho
            `,
          },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 700, y: 100 },
          data: {
            label: 'Gerar Resumo',
            model: 'llama2',
            prompt: `Resuma o seguinte conteúdo de forma concisa e objetiva:

{{json-transform-1.text}}

Requisitos:
- Máximo 200 palavras
- Destaque os pontos principais
- Mantenha o tom original`,
            temperature: 0.5,
            maxTokens: 300,
          },
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 900, y: 100 },
          data: {
            label: 'Enviar Resumo',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'conteudo@empresa.com',
            smtpPassword: 'sua_senha',
            from: 'conteudo@empresa.com',
            to: '{{input.email}}',
            subject: 'Resumo: {{input.url}}',
            body: '{{llm-1}}',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'http-1', target: 'json-transform-1' },
        { id: 'e3', source: 'json-transform-1', target: 'llm-1' },
        { id: 'e4', source: 'llm-1', target: 'email-1' },
      ],
    },
  },
  {
    id: 'gerar-posts-redes',
    name: 'Gerar Posts para Redes Sociais',
    description: 'Gera múltiplos posts para diferentes redes sociais usando IA',
    category: 'Criação de Conteúdo',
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
          id: 'llm-1',
          type: 'llm',
          position: { x: 300, y: 50 },
          data: {
            label: 'Post Twitter',
            model: 'llama2',
            prompt: `Crie um tweet sobre: {{input.topic}}
            
Requisitos:
- Máximo 280 caracteres
- Tom casual e engajador
- Inclua hashtags relevantes`,
            temperature: 0.9,
          },
        },
        {
          id: 'llm-2',
          type: 'llm',
          position: { x: 300, y: 150 },
          data: {
            label: 'Post LinkedIn',
            model: 'llama2',
            prompt: `Crie um post profissional para LinkedIn sobre: {{input.topic}}
            
Requisitos:
- Tom profissional
- 3-4 parágrafos
- Inclua insights e valor`,
            temperature: 0.7,
          },
        },
        {
          id: 'llm-3',
          type: 'llm',
          position: { x: 300, y: 250 },
          data: {
            label: 'Post Instagram',
            model: 'llama2',
            prompt: `Crie uma legenda para Instagram sobre: {{input.topic}}
            
Requisitos:
- Tom visual e inspirador
- Inclua emojis
- Máximo 500 caracteres
- Inclua call-to-action`,
            temperature: 0.8,
          },
        },
        {
          id: 'json-transform-1',
          type: 'json-transform',
          position: { x: 500, y: 150 },
          data: {
            label: 'Consolidar Posts',
            transformCode: `
              const twitter = previousResults['llm-1'];
              const linkedin = previousResults['llm-2'];
              const instagram = previousResults['llm-3'];
              return {
                twitter,
                linkedin,
                instagram,
                summary: \`Posts gerados para: Twitter, LinkedIn, Instagram\`
              };
            `,
          },
        },
        {
          id: 'file-1',
          type: 'file',
          position: { x: 700, y: 150 },
          data: {
            label: 'Salvar Posts',
            operation: 'write',
            filePath: '/content/posts/{{input.topic}}-{{input.date}}.json',
            content: '{{json-transform-1}}',
            encoding: 'utf8',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'llm-1' },
        { id: 'e2', source: 'start-1', target: 'llm-2' },
        { id: 'e3', source: 'start-1', target: 'llm-3' },
        { id: 'e4', source: 'llm-1', target: 'json-transform-1' },
        { id: 'e5', source: 'llm-2', target: 'json-transform-1' },
        { id: 'e6', source: 'llm-3', target: 'json-transform-1' },
        { id: 'e7', source: 'json-transform-1', target: 'file-1' },
      ],
    },
  },
  // ========== TEMPLATES COM LOOP ==========
  {
    id: 'email-em-lote',
    name: 'Enviar Emails em Lote',
    description: 'Envia emails personalizados para uma lista de contatos usando loop',
    category: 'Marketing',
    icon: '📬',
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
            label: 'Buscar Contatos',
            connectionString: 'postgresql://user:pass@host:5432/crm',
            query: "SELECT email, name FROM contacts WHERE subscribed = true;",
            operation: 'select',
          },
        },
        {
          id: 'loop-1',
          type: 'loop',
          position: { x: 500, y: 100 },
          data: {
            label: 'Iterar Contatos',
            arraySource: 'database-1.rows',
            itemVariable: 'contact',
            indexVariable: 'index',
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
            smtpUser: 'marketing@empresa.com',
            smtpPassword: 'sua_senha',
            from: 'marketing@empresa.com',
            to: '{{contact.email}}',
            subject: 'Olá {{contact.name}}, temos novidades!',
            body: 'Olá {{contact.name}},\n\nTemos novidades especiais para você!\n\nAtenciosamente,\nEquipe de Marketing',
            isHtml: false,
          },
        },
        {
          id: 'delay-1',
          type: 'delay',
          position: { x: 900, y: 100 },
          data: {
            label: 'Aguardar 2s',
            delayType: 'seconds',
            amount: 2,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'database-1' },
        { id: 'e2', source: 'database-1', target: 'loop-1' },
        { id: 'e3', source: 'loop-1', target: 'email-1' },
        { id: 'e4', source: 'email-1', target: 'delay-1' },
      ],
    },
  },
  {
    id: 'processar-leads',
    name: 'Processar Múltiplos Leads',
    description: 'Qualifica múltiplos leads usando IA em loop',
    category: 'Vendas',
    icon: '🎯',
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
            label: 'Buscar Leads',
            connectionString: 'postgresql://user:pass@host:5432/crm',
            query: "SELECT * FROM leads WHERE status = 'new' LIMIT 10;",
            operation: 'select',
          },
        },
        {
          id: 'loop-1',
          type: 'loop',
          position: { x: 500, y: 100 },
          data: {
            label: 'Iterar Leads',
            arraySource: 'database-1.rows',
            itemVariable: 'lead',
          },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 700, y: 100 },
          data: {
            label: 'Qualificar Lead',
            model: 'llama2',
            prompt: `Analise o seguinte lead e determine um score de 0-100:

Nome: {{lead.name}}
Email: {{lead.email}}
Empresa: {{lead.company}}
Interesse: {{lead.interest}}

Retorne apenas o número do score.`,
            temperature: 0.3,
          },
        },
        {
          id: 'database-2',
          type: 'database',
          position: { x: 900, y: 100 },
          data: {
            label: 'Atualizar Score',
            connectionString: 'postgresql://user:pass@host:5432/crm',
            query: "UPDATE leads SET score = {{llm-1}}, qualified_at = NOW() WHERE id = '{{lead.id}}';",
            operation: 'update',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'database-1' },
        { id: 'e2', source: 'database-1', target: 'loop-1' },
        { id: 'e3', source: 'loop-1', target: 'llm-1' },
        { id: 'e4', source: 'llm-1', target: 'database-2' },
      ],
    },
  },
  {
    id: 'multi-model-pipeline',
    name: 'Pipeline com Múltiplos Modelos',
    description: 'Demonstra como usar diferentes modelos de IA de forma complementar no mesmo workflow',
    category: 'IA & Automação',
    icon: '🤖',
    workflow: {
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          position: { x: 100, y: 200 },
          data: { label: 'Início' },
        },
        {
          id: 'http-1',
          type: 'http',
          position: { x: 300, y: 200 },
          data: {
            label: 'Buscar Dados',
            method: 'GET',
            url: 'https://api.example.com/reviews',
            headers: {},
          },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'Analisar Sentimento (Mistral)',
            model: 'mistral',
            prompt: `Analise o sentimento das seguintes avaliações e classifique cada uma como: POSITIVO, NEGATIVO ou NEUTRO.

Avaliações:
{{http-1.response}}

Retorne um JSON com a análise:
{
  "total": número,
  "positivos": número,
  "negativos": número,
  "neutros": número,
  "resumo": "breve análise"
}`,
            temperature: 0.3,
          },
        },
        {
          id: 'llm-2',
          type: 'llm',
          position: { x: 700, y: 200 },
          data: {
            label: 'Gerar Relatório (Llama2)',
            model: 'llama2',
            prompt: `Com base na análise de sentimento abaixo, gere um relatório estruturado em Markdown:

Análise:
{{llm-1.response}}

O relatório deve incluir:
1. Título
2. Resumo executivo
3. Estatísticas principais
4. Recomendações`,
            temperature: 0.5,
          },
        },
        {
          id: 'llm-3',
          type: 'llm',
          position: { x: 900, y: 100 },
          data: {
            label: 'Revisar Qualidade (Mistral)',
            model: 'mistral',
            prompt: `Revise e melhore a qualidade do seguinte relatório. Mantenha o formato Markdown e melhore a clareza e profissionalismo:

Relatório:
{{llm-2.response}}

Retorne o relatório revisado e melhorado.`,
            temperature: 0.4,
          },
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 1100, y: 200 },
          data: {
            label: 'Enviar Relatório',
            to: 'gerencia@empresa.com',
            subject: 'Relatório de Análise de Sentimento - {{new Date().toLocaleDateString()}}',
            body: `Olá,

Segue o relatório de análise de sentimento:

{{llm-3.response}}

Atenciosamente,
Sistema de Automação`,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start-1', target: 'http-1' },
        { id: 'e2', source: 'http-1', target: 'llm-1' },
        { id: 'e3', source: 'llm-1', target: 'llm-2' },
        { id: 'e4', source: 'llm-2', target: 'llm-3' },
        { id: 'e5', source: 'llm-3', target: 'email-1' },
      ],
    },
  },
];
