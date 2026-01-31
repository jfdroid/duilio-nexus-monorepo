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
    id: 'telegramNotification',
    name: 'Notificação Telegram',
    description: 'Envia notificação via Telegram quando um evento ocorre',
    category: 'Mensagens',
    icon: '📱',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Verificar Evento',
            method: 'GET',
            url: 'https://api.example.com/events',
          },
        },
        {
          id: 'telegram1',
          type: 'telegram',
          position: { x: 500, y: 100 },
          data: {
            label: 'Enviar Telegram',
            botToken: 'SEU_BOT_TOKEN',
            chatId: 'SEU_CHAT_ID',
            message: 'Novo evento detectado: {{httpRequest1.data.title}}',
            parseMode: 'HTML',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'telegram1' },
      ],
    },
  },
  {
    id: 'emailReport',
    name: 'Relatório por Email',
    description: 'Gera e envia relatório diário por email',
    category: 'Mensagens',
    icon: '📧',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database1',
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
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Formatar Relatório',
            transformCode: `
              const data = previousResults['database1'];
              return {
                subject: 'Relatório Diário',
                body: \`Total de registros: \${data.rows.length}\`
              };
            `,
          },
        },
        {
          id: 'email1',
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
            subject: '{{jsonTransform1.subject}}',
            body: '{{jsonTransform1.body}}',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'database1' },
        { id: 'e2', source: 'database1', target: 'jsonTransform1' },
        { id: 'e3', source: 'jsonTransform1', target: 'email1' },
      ],
    },
  },
  {
    id: 'slackAlert',
    name: 'Alerta Slack',
    description: 'Envia alerta para canal do Slack quando condição é atendida',
    category: 'Mensagens',
    icon: '💼',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Verificar Status',
            method: 'GET',
            url: 'https://api.example.com/status',
          },
        },
        {
          id: 'condition1',
          type: 'condition',
          position: { x: 500, y: 100 },
          data: {
            label: 'Status Crítico?',
            condition: "previousResults['httpRequest1'].data.status === 'critical'",
          },
        },
        {
          id: 'slack1',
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
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'condition1' },
        { id: 'e3', source: 'condition1', target: 'slack1' },
      ],
    },
  },
  {
    id: 'approvalWorkflow',
    name: 'Workflow com Aprovação',
    description: 'Solicita aprovação manual antes de executar ação crítica',
    category: 'Aprovações',
    icon: '⏸️',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Preparar Dados',
            method: 'GET',
            url: 'https://api.example.com/data',
          },
        },
        {
          id: 'approval1',
          type: 'approval',
          position: { x: 500, y: 100 },
          data: {
            label: 'Aprovar Ação',
            message: 'Deseja executar esta ação crítica?',
          },
        },
        {
          id: 'httpRequest2',
          type: 'http',
          position: { x: 700, y: 100 },
          data: {
            label: 'Executar Ação',
            method: 'POST',
            url: 'https://api.example.com/execute',
            body: '{{httpRequest1.data}}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'approval1' },
        { id: 'e3', source: 'approval1', target: 'httpRequest2' },
      ],
    },
  },
  {
    id: 'aiSummary',
    name: 'Resumo com IA',
    description: 'Gera resumo de texto usando IA',
    category: 'IA',
    icon: '🤖',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Buscar Texto',
            method: 'GET',
            url: 'https://jsonplaceholder.typicode.com/posts/1',
          },
        },
        {
          id: 'llm1',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'Gerar Resumo',
            model: 'llama2',
            prompt: 'Resuma o seguinte artigo de forma concisa em 3-4 frases:\n\nTítulo: {{httpRequest1.data.title}}\n\nConteúdo: {{httpRequest1.data.body}}',
            temperature: 0.7,
            maxTokens: 200,
          },
        },
        {
          id: 'telegram1',
          type: 'telegram',
          position: { x: 700, y: 100 },
          data: {
            label: 'Enviar Resumo',
            botToken: '8247210626:AAHtDum5PnRANA5rQXlXhO76hbxE4FFCsEY',
            chatId: '1096616877',
            message: '📝 Resumo Gerado:\n\n{{llm1}}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'llm1' },
        { id: 'e3', source: 'llm1', target: 'telegram1' },
      ],
    },
  },
  {
    id: 'backupAutomatico',
    name: 'Backup Automático',
    description: 'Faz backup de dados e envia por email',
    category: 'Automação',
    icon: '💾',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database1',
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
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Formatar Backup',
            transformCode: `
              const data = previousResults['database1'];
              return JSON.stringify(data.rows, null, 2);
            `,
          },
        },
        {
          id: 'file1',
          type: 'file',
          position: { x: 700, y: 100 },
          data: {
            label: 'Salvar Arquivo',
            operation: 'write',
            filePath: '/backups/backup-{{input.date}}.json',
            content: '{{jsonTransform1}}',
            encoding: 'utf8',
          },
        },
        {
          id: 'email1',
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
        { id: 'e1', source: 'start1', target: 'database1' },
        { id: 'e2', source: 'database1', target: 'jsonTransform1' },
        { id: 'e3', source: 'jsonTransform1', target: 'file1' },
        { id: 'e4', source: 'file1', target: 'email1' },
      ],
    },
  },
  {
    id: 'monitorApi',
    name: 'Monitoramento de API',
    description: 'Monitora status de API e envia alertas',
    category: 'Monitoramento',
    icon: '📊',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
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
          id: 'condition1',
          type: 'condition',
          position: { x: 500, y: 100 },
          data: {
            label: 'API Online?',
            condition: "previousResults['httpRequest1'].status === 200",
          },
        },
        {
          id: 'delay1',
          type: 'delay',
          position: { x: 700, y: 50 },
          data: {
            label: 'Aguardar 5min',
            delayType: 'minutes',
            amount: 5,
          },
        },
        {
          id: 'discord1',
          type: 'discord',
          position: { x: 700, y: 150 },
          data: {
            label: 'Alerta de Falha',
            webhookUrl: 'https://discord.com/api/webhooks/...',
            content: '⚠️ API está offline! Status: {{httpRequest1.status}}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'condition1' },
        { id: 'e3', source: 'condition1', target: 'delay1' },
        { id: 'e4', source: 'condition1', target: 'discord1' },
      ],
    },
  },
  // ========== VENDAS ==========
  {
    id: 'followUpLeads',
    name: 'Follow-up de Leads',
    description: 'Envia follow-up automático para novos leads via email',
    category: 'Vendas',
    icon: '📞',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database1',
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
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Formatar Email',
            transformCode: `
              const leads = previousResults['database1'].rows;
              return leads.map(lead => ({
                to: lead.email,
                subject: \`Olá \${lead.name}, obrigado pelo interesse!\`,
                body: \`Olá \${lead.name},\\n\\nObrigado por entrar em contato! Em breve nossa equipe entrará em contato.\\n\\nAtenciosamente,\\nEquipe de Vendas\`
              }));
            `,
          },
        },
        {
          id: 'email1',
          type: 'email',
          position: { x: 700, y: 100 },
          data: {
            label: 'Enviar Follow-up',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'vendas@empresa.com',
            smtpPassword: 'sua_senha',
            from: 'vendas@empresa.com',
            to: '{{jsonTransform1.to}}',
            subject: '{{jsonTransform1.subject}}',
            body: '{{jsonTransform1.body}}',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'database1' },
        { id: 'e2', source: 'database1', target: 'jsonTransform1' },
        { id: 'e3', source: 'jsonTransform1', target: 'email1' },
      ],
    },
  },
  {
    id: 'qualificarLead',
    name: 'Qualificação de Lead',
    description: 'Qualifica leads usando IA e atualiza CRM',
    category: 'Vendas',
    icon: '🎯',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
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
          id: 'llm1',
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
{{httpRequest1.data}}`,
            temperature: 0.3,
          },
        },
        {
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 700, y: 100 },
          data: {
            label: 'Extrair Score',
            transformCode: `
              const llmResult = previousResults['llm1'];
              const scoreMatch = llmResult.match(/Score[\\s:]+(\\d+)/i);
              const score = scoreMatch ? parseInt(scoreMatch[1]) : 50;
              return { score, qualification: llmResult };
            `,
          },
        },
        {
          id: 'httpRequest2',
          type: 'http',
          position: { x: 900, y: 100 },
          data: {
            label: 'Atualizar CRM',
            method: 'PATCH',
            url: 'https://api.crm.com/leads/{{input.leadId}}',
            headers: '{"Authorization": "Bearer {{input.token}}", "Content-Type": "application/json"}',
            body: '{"score": {{jsonTransform1.score}}, "qualification": "{{jsonTransform1.qualification}}"}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'llm1' },
        { id: 'e3', source: 'llm1', target: 'jsonTransform1' },
        { id: 'e4', source: 'jsonTransform1', target: 'httpRequest2' },
      ],
    },
  },
  {
    id: 'relatorioVendas',
    name: 'Relatório de Vendas Diário',
    description: 'Gera e envia relatório diário de vendas por email',
    category: 'Vendas',
    icon: '📊',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database1',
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
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Formatar Relatório',
            transformCode: `
              const data = previousResults['database1'].rows[0];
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
          id: 'email1',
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
            subject: '{{jsonTransform1.subject}}',
            body: '{{jsonTransform1.body}}',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'database1' },
        { id: 'e2', source: 'database1', target: 'jsonTransform1' },
        { id: 'e3', source: 'jsonTransform1', target: 'email1' },
      ],
    },
  },
  // ========== MARKETING ==========
  {
    id: 'campanhaEmail',
    name: 'Campanha de Email Marketing',
    description: 'Envia campanha de email para lista de contatos',
    category: 'Marketing',
    icon: '📧',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database1',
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
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Personalizar Emails',
            transformCode: `
              const contacts = previousResults['database1'].rows;
              return contacts.map(contact => ({
                to: contact.email,
                subject: \`Olá \${contact.name}, temos novidades para você!\`,
                body: \`Olá \${contact.name},\\n\\n{{input.campaignMessage}}\\n\\nAtenciosamente,\\nEquipe de Marketing\`
              }));
            `,
          },
        },
        {
          id: 'delay1',
          type: 'delay',
          position: { x: 700, y: 100 },
          data: {
            label: 'Aguardar 2s',
            delayType: 'seconds',
            amount: 2,
          },
        },
        {
          id: 'email1',
          type: 'email',
          position: { x: 900, y: 100 },
          data: {
            label: 'Enviar Email',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'marketing@empresa.com',
            smtpPassword: 'sua_senha',
            from: 'marketing@empresa.com',
            to: '{{jsonTransform1.to}}',
            subject: '{{jsonTransform1.subject}}',
            body: '{{jsonTransform1.body}}',
            isHtml: true,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'database1' },
        { id: 'e2', source: 'database1', target: 'jsonTransform1' },
        { id: 'e3', source: 'jsonTransform1', target: 'delay1' },
        { id: 'e4', source: 'delay1', target: 'email1' },
      ],
    },
  },
  {
    id: 'analyticsSocial',
    name: 'Analytics de Redes Sociais',
    description: 'Coleta métricas de redes sociais e envia relatório',
    category: 'Marketing',
    icon: '📱',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Buscar Métricas Instagram',
            method: 'GET',
            url: 'https://graph.instagram.com/me/insights?metric=impressions,reach&access_token={{input.instagramToken}}',
          },
        },
        {
          id: 'httpRequest2',
          type: 'http',
          position: { x: 500, y: 100 },
          data: {
            label: 'Buscar Métricas Facebook',
            method: 'GET',
            url: 'https://graph.facebook.com/v18.0/me/insights?metric=page_impressions&access_token={{input.facebookToken}}',
          },
        },
        {
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 700, y: 100 },
          data: {
            label: 'Consolidar Métricas',
            transformCode: `
              const instagram = previousResults['httpRequest1'].data;
              const facebook = previousResults['httpRequest2'].data;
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
          id: 'email1',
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
            subject: '{{jsonTransform1.subject}}',
            body: '{{jsonTransform1.body}}',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'start1', target: 'httpRequest2' },
        { id: 'e3', source: 'httpRequest1', target: 'jsonTransform1' },
        { id: 'e4', source: 'httpRequest2', target: 'jsonTransform1' },
        { id: 'e5', source: 'jsonTransform1', target: 'email1' },
      ],
    },
  },
  {
    id: 'postAutomatico',
    name: 'Post Automático em Redes Sociais',
    description: 'Publica conteúdo automaticamente em múltiplas redes sociais',
    category: 'Marketing',
    icon: '🚀',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'llm1',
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
          id: 'httpRequest1',
          type: 'http',
          position: { x: 500, y: 50 },
          data: {
            label: 'Postar no Twitter',
            method: 'POST',
            url: 'https://api.twitter.com/2/tweets',
            headers: '{"Authorization": "Bearer {{input.twitterToken}}", "Content-Type": "application/json"}',
            body: '{"text": "{{llm1}}"}',
          },
        },
        {
          id: 'httpRequest2',
          type: 'http',
          position: { x: 500, y: 150 },
          data: {
            label: 'Postar no LinkedIn',
            method: 'POST',
            url: 'https://api.linkedin.com/v2/ugcPosts',
            headers: '{"Authorization": "Bearer {{input.linkedinToken}}", "Content-Type": "application/json"}',
            body: '{"text": {"text": "{{llm1}}"}}',
          },
        },
        {
          id: 'slack1',
          type: 'slack',
          position: { x: 700, y: 100 },
          data: {
            label: 'Notificar no Slack',
            webhookUrl: 'https://hooks.slack.com/services/...',
            text: '✅ Post publicado automaticamente:\n{{llm1}}',
            channel: '#marketing',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'llm1' },
        { id: 'e2', source: 'llm1', target: 'httpRequest1' },
        { id: 'e3', source: 'llm1', target: 'httpRequest2' },
        { id: 'e4', source: 'httpRequest1', target: 'slack1' },
        { id: 'e5', source: 'httpRequest2', target: 'slack1' },
      ],
    },
  },
  // ========== CRIAÇÃO DE CONTEÚDO ==========
  {
    id: 'gerarArtigoIa',
    name: 'Gerar Artigo com IA',
    description: 'Gera artigo completo usando IA e salva em arquivo',
    category: 'Criação de Conteúdo',
    icon: '✍️',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'llm1',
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
          id: 'llm2',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'Gerar Título',
            model: 'llama2',
            prompt: `Crie um título atraente e SEO-friendly para o seguinte artigo:

{{llm1}}

Requisitos:
- Máximo 60 caracteres
- Inclua palavras-chave relevantes
- Seja chamativo mas profissional`,
            temperature: 0.8,
            maxTokens: 50,
          },
        },
        {
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 700, y: 100 },
          data: {
            label: 'Formatar Markdown',
            transformCode: `
              const title = previousResults['llm2'];
              const content = previousResults['llm1'];
              return \`# \${title}\\n\\n\${content}\\n\\n---\\n\\n*Gerado automaticamente em \${new Date().toLocaleString('pt-BR')}*\`;
            `,
          },
        },
        {
          id: 'file1',
          type: 'file',
          position: { x: 900, y: 100 },
          data: {
            label: 'Salvar Artigo',
            operation: 'write',
            filePath: '/content/articles/{{input.topic}}-{{input.date}}.md',
            content: '{{jsonTransform1}}',
            encoding: 'utf8',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'llm1' },
        { id: 'e2', source: 'llm1', target: 'llm2' },
        { id: 'e3', source: 'llm1', target: 'jsonTransform1' },
        { id: 'e4', source: 'llm2', target: 'jsonTransform1' },
        { id: 'e5', source: 'jsonTransform1', target: 'file1' },
      ],
    },
  },
  {
    id: 'resumirConteudo',
    name: 'Resumir Conteúdo com IA',
    description: 'Lê conteúdo de URL e gera resumo usando IA',
    category: 'Criação de Conteúdo',
    icon: '📝',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
          type: 'http',
          position: { x: 300, y: 100 },
          data: {
            label: 'Buscar Conteúdo',
            method: 'GET',
            url: '{{input.url}}',
          },
        },
        {
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 500, y: 100 },
          data: {
            label: 'Extrair Texto',
            transformCode: `
              const response = previousResults['httpRequest1'];
              // Extrair texto do HTML (simplificado)
              const text = response.data?.text || response.data?.content || JSON.stringify(response.data);
              return { text: text.substring(0, 5000) }; // Limitar tamanho
            `,
          },
        },
        {
          id: 'llm1',
          type: 'llm',
          position: { x: 700, y: 100 },
          data: {
            label: 'Gerar Resumo',
            model: 'llama2',
            prompt: `Resuma o seguinte conteúdo de forma concisa e objetiva:

{{jsonTransform1.text}}

Requisitos:
- Máximo 200 palavras
- Destaque os pontos principais
- Mantenha o tom original`,
            temperature: 0.5,
            maxTokens: 300,
          },
        },
        {
          id: 'email1',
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
            body: '{{llm1}}',
            isHtml: false,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'jsonTransform1' },
        { id: 'e3', source: 'jsonTransform1', target: 'llm1' },
        { id: 'e4', source: 'llm1', target: 'email1' },
      ],
    },
  },
  {
    id: 'gerarPostsRedes',
    name: 'Gerar Posts para Redes Sociais',
    description: 'Gera múltiplos posts para diferentes redes sociais usando IA',
    category: 'Criação de Conteúdo',
    icon: '📱',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'llm1',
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
          id: 'llm2',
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
          id: 'llm3',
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
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 500, y: 150 },
          data: {
            label: 'Consolidar Posts',
            transformCode: `
              const twitter = previousResults['llm1'];
              const linkedin = previousResults['llm2'];
              const instagram = previousResults['llm3'];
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
          id: 'file1',
          type: 'file',
          position: { x: 700, y: 150 },
          data: {
            label: 'Salvar Posts',
            operation: 'write',
            filePath: '/content/posts/{{input.topic}}-{{input.date}}.json',
            content: '{{jsonTransform1}}',
            encoding: 'utf8',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'llm1' },
        { id: 'e2', source: 'start1', target: 'llm2' },
        { id: 'e3', source: 'start1', target: 'llm3' },
        { id: 'e4', source: 'llm1', target: 'jsonTransform1' },
        { id: 'e5', source: 'llm2', target: 'jsonTransform1' },
        { id: 'e6', source: 'llm3', target: 'jsonTransform1' },
        { id: 'e7', source: 'jsonTransform1', target: 'file1' },
      ],
    },
  },
  // ========== TEMPLATES COM LOOP ==========
  {
    id: 'emailEmLote',
    name: 'Enviar Emails em Lote',
    description: 'Envia emails personalizados para uma lista de contatos usando loop',
    category: 'Marketing',
    icon: '📬',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database1',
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
          id: 'loop1',
          type: 'loop',
          position: { x: 500, y: 100 },
          data: {
            label: 'Iterar Contatos',
            arraySource: 'database1.rows',
            itemVariable: 'contact',
            indexVariable: 'index',
          },
        },
        {
          id: 'email1',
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
          id: 'delay1',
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
        { id: 'e1', source: 'start1', target: 'database1' },
        { id: 'e2', source: 'database1', target: 'loop1' },
        { id: 'e3', source: 'loop1', target: 'email1' },
        { id: 'e4', source: 'email1', target: 'delay1' },
      ],
    },
  },
  {
    id: 'processarLeads',
    name: 'Processar Múltiplos Leads',
    description: 'Qualifica múltiplos leads usando IA em loop',
    category: 'Vendas',
    icon: '🎯',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'database1',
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
          id: 'loop1',
          type: 'loop',
          position: { x: 500, y: 100 },
          data: {
            label: 'Iterar Leads',
            arraySource: 'database1.rows',
            itemVariable: 'lead',
          },
        },
        {
          id: 'llm1',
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
          id: 'database2',
          type: 'database',
          position: { x: 900, y: 100 },
          data: {
            label: 'Atualizar Score',
            connectionString: 'postgresql://user:pass@host:5432/crm',
            query: "UPDATE leads SET score = {{llm1}}, qualified_at = NOW() WHERE id = '{{lead.id}}';",
            operation: 'update',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'database1' },
        { id: 'e2', source: 'database1', target: 'loop1' },
        { id: 'e3', source: 'loop1', target: 'llm1' },
        { id: 'e4', source: 'llm1', target: 'database2' },
      ],
    },
  },
  {
    id: 'multiModelPipeline',
    name: 'Pipeline com Múltiplos Modelos',
    description: 'Demonstra como usar diferentes modelos de IA de forma complementar no mesmo workflow',
    category: 'IA & Automação',
    icon: '🤖',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 200 },
          data: { label: 'Início' },
        },
        {
          id: 'httpRequest1',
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
          id: 'llm1',
          type: 'llm',
          position: { x: 500, y: 100 },
          data: {
            label: 'Analisar Sentimento (Mistral)',
            model: 'mistral',
            prompt: `Analise o sentimento das seguintes avaliações e classifique cada uma como: POSITIVO, NEGATIVO ou NEUTRO.

Avaliações:
{{httpRequest1.response}}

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
          id: 'llm2',
          type: 'llm',
          position: { x: 700, y: 200 },
          data: {
            label: 'Gerar Relatório (Llama2)',
            model: 'llama2',
            prompt: `Com base na análise de sentimento abaixo, gere um relatório estruturado em Markdown:

Análise:
{{llm1.response}}

O relatório deve incluir:
1. Título
2. Resumo executivo
3. Estatísticas principais
4. Recomendações`,
            temperature: 0.5,
          },
        },
        {
          id: 'llm3',
          type: 'llm',
          position: { x: 900, y: 100 },
          data: {
            label: 'Revisar Qualidade (Mistral)',
            model: 'mistral',
            prompt: `Revise e melhore a qualidade do seguinte relatório. Mantenha o formato Markdown e melhore a clareza e profissionalismo:

Relatório:
{{llm2.response}}

Retorne o relatório revisado e melhorado.`,
            temperature: 0.4,
          },
        },
        {
          id: 'email1',
          type: 'email',
          position: { x: 1100, y: 200 },
          data: {
            label: 'Enviar Relatório',
            to: 'gerencia@empresa.com',
            subject: 'Relatório de Análise de Sentimento - {{new Date().toLocaleDateString()}}',
            body: `Olá,

Segue o relatório de análise de sentimento:

{{llm3.response}}

Atenciosamente,
Sistema de Automação`,
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'httpRequest1' },
        { id: 'e2', source: 'httpRequest1', target: 'llm1' },
        { id: 'e3', source: 'llm1', target: 'llm2' },
        { id: 'e4', source: 'llm2', target: 'llm3' },
        { id: 'e5', source: 'llm3', target: 'email1' },
      ],
    },
  },
  {
    id: 'googleSheetsNotification',
    name: 'Monitorar Google Sheets - Completo',
    description: 'Monitora uma planilha do Google Sheets periodicamente e envia notificações quando novos dados são adicionados. IMPORTANTE: Configure o agendamento (cron) para executar automaticamente (ex: a cada 5 minutos). O sistema não monitora em tempo real, mas executa periodicamente conforme agendado.',
    category: 'Integração',
    icon: '📊',
    workflow: {
      nodes: [
        {
          id: 'start1',
          type: 'start',
          position: { x: 100, y: 100 },
          data: { label: 'Início' },
        },
        {
          id: 'googleSheets1',
          type: 'googleSheets',
          position: { x: 300, y: 100 },
          data: {
            label: 'Ler Google Sheets',
            spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/SEU_SPREADSHEET_ID/edit',
            method: 'csv',
            range: 'A:Z',
            sheetName: '',
            apiKey: '',
            lastRowId: '',
          },
        },
        {
          id: 'condition1',
          type: 'condition',
          position: { x: 500, y: 100 },
          data: {
            label: 'Tem Novos Dados?',
            condition: '{{googleSheets1.hasNewData}} === true',
          },
        },
        {
          id: 'jsonTransform1',
          type: 'jsonTransform',
          position: { x: 700, y: 50 },
          data: {
            label: 'Formatar Mensagem',
            transformCode: `
              const sheetsData = previousResults['googleSheets1'];
              const newRows = sheetsData.newRows || [];
              
              if (newRows.length === 0) {
                return { 
                  title: '📊 Nenhum novo dado',
                  message: 'Nenhum novo registro foi encontrado na planilha.',
                  summary: \`Total de \${sheetsData.rowCount || 0} linhas na planilha\`
                };
              }
              
              // Formatar cada nova linha de forma mais legível
              const formattedRows = newRows.map((row, index) => {
                const rowData = Object.entries(row)
                  .filter(([key]) => !key.startsWith('_'))
                  .map(([key, value]) => {
                    const formattedValue = value || '(vazio)';
                    return \`  • \${key}: \${formattedValue}\`;
                  })
                  .join('\\n');
                return \`📝 Registro #\${index + 1}:\\n\${rowData}\`;
              }).join('\\n\\n');
              
              return {
                title: \`📊 \${newRows.length} novo(s) registro(s) detectado(s)!\`,
                message: \`\${formattedRows}\`,
                summary: \`Total de \${sheetsData.rowCount || 0} linhas na planilha | \${newRows.length} nova(s) linha(s) adicionada(s)\`,
                newRowsCount: newRows.length,
                totalRows: sheetsData.rowCount || 0,
              };
            `,
          },
        },
        {
          id: 'telegram1',
          type: 'telegram',
          position: { x: 900, y: 50 },
          data: {
            label: 'Enviar Telegram',
            botToken: '8247210626:AAHtDum5PnRANA5rQXlXhO76hbxE4FFCsEY',
            chatId: '1096616877',
            message: '<b>{{jsonTransform1.title}}</b>\\n\\n{{jsonTransform1.message}}\\n\\n<i>{{jsonTransform1.summary}}</i>\\n\\n🕐 Verificado em: {{new Date().toLocaleString(\'pt-BR\')}}',
            parseMode: 'HTML',
          },
        },
        {
          id: 'email1',
          type: 'email',
          position: { x: 900, y: 150 },
          data: {
            label: 'Enviar Email (Opcional)',
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'jsil.tech@gmail.com',
            smtpPassword: 'vwld moif anwz susn',
            from: 'jsil.tech@gmail.com',
            to: 'jsil.tech@gmail.com',
            subject: '{{jsonTransform1.title}}',
            body: '{{jsonTransform1.title}}\\n\\n{{jsonTransform1.message}}\\n\\n{{jsonTransform1.summary}}\\n\\nVerificado em: {{new Date().toLocaleString(\'pt-BR\')}}',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'start1', target: 'googleSheets1' },
        { id: 'e2', source: 'googleSheets1', target: 'condition1' },
        { id: 'e3', source: 'condition1', target: 'jsonTransform1', label: 'Sim' },
        { id: 'e4', source: 'jsonTransform1', target: 'telegram1' },
        { id: 'e5', source: 'jsonTransform1', target: 'email1' },
      ],
    },
  },
];
