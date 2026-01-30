# 📋 Lista de TODOs - Duilio Nexus Monorepo

> **Contexto Geral**: Este é um monorepo de automação AI self-hosted (alternativa ao n8n) com arquitetura event-driven, usando LangGraph.js para orquestração de workflows, BullMQ para filas assíncronas, e Ollama para LLM local. O sistema é composto por 4 apps (api-gateway, worker-engine, web-dashboard, mobile-app) e 4 packages compartilhados (db, shared-types, ui, engine-core).

---

## 🔴 PRIORIDADE CRÍTICA - Correções e Bugs

### 1. ConditionNode - Teste de Undefined Values
**Contexto**: O ConditionNode foi refatorado para suportar identificadores com hífens (ex: `google-sheets-1`), mas 1 teste ainda falha relacionado a valores undefined com optional chaining.

**Tarefas**:
- [ ] Investigar e corrigir o teste "should handle condition with undefined values gracefully"
- [ ] Verificar se a transformação de condições com `?.` já presente está funcionando corretamente
- [ ] Adicionar casos de teste adicionais para edge cases com optional chaining
- [ ] Garantir que todas as 11 condições de teste passem com sucesso

**Arquivos relacionados**:
- `packages/engine-core/src/nodes/condition.ts`
- `packages/engine-core/src/nodes/__tests__/condition.test.ts`

---

### 2. Normalização de PreviousResults - Consistência entre Nodes
**Contexto**: Foi criado `normalizePreviousResults()` no BaseNode, mas nem todos os nodes estão usando essa normalização. Isso pode causar inconsistências no acesso aos dados.

**Tarefas**:
- [ ] Auditar todos os nodes que acessam `previousResults` diretamente
- [ ] Refatorar LoopNode para usar `normalizePreviousResults()`
- [ ] Refatorar LLMNode para usar `normalizePreviousResults()`
- [ ] Refatorar JsonTransformNode para usar `normalizePreviousResults()`
- [ ] Criar testes de integração para garantir consistência entre nodes
- [ ] Documentar o padrão de acesso a dados no BaseNode

**Arquivos relacionados**:
- `packages/engine-core/src/nodes/base.ts`
- `packages/engine-core/src/nodes/loop.ts`
- `packages/engine-core/src/nodes/llm.ts`
- `packages/engine-core/src/nodes/json-transform.ts`

---

### 3. Validação de Condições - Prevenção de Erros
**Contexto**: Condições JavaScript são avaliadas dinamicamente sem validação prévia, o que pode causar erros em runtime.

**Tarefas**:
- [ ] Implementar validação de sintaxe JavaScript antes da execução
- [ ] Adicionar sanitização de condições para prevenir code injection
- [ ] Criar whitelist de funções/objetos permitidos no contexto de avaliação
- [ ] Adicionar timeout para avaliação de condições complexas
- [ ] Melhorar mensagens de erro para ajudar usuários a corrigir condições inválidas

**Arquivos relacionados**:
- `packages/engine-core/src/nodes/condition.ts`
- `packages/engine-core/src/utils/` (criar `condition-validator.ts`)

---

## 🟠 PRIORIDADE ALTA - Testes e Qualidade

### 4. Cobertura de Testes - Engine Core
**Contexto**: Apenas alguns nodes têm testes. É necessário garantir cobertura completa para manter qualidade e prevenir regressões.

**Tarefas**:
- [ ] Criar testes para todos os nodes (HTTP, LLM, Email, Telegram, etc.)
- [ ] Adicionar testes de integração para GraphBuilder
- [ ] Criar testes para normalização de dados (BaseNode helpers)
- [ ] Adicionar testes de edge cases (valores null, undefined, arrays vazios)
- [ ] Implementar testes de performance para workflows complexos
- [ ] Configurar coverage reports (vitest coverage)
- [ ] Definir meta de cobertura mínima (ex: 80%)

**Arquivos relacionados**:
- `packages/engine-core/src/nodes/__tests__/`
- `packages/engine-core/vitest.config.ts`

---

### 5. Testes E2E - Workflow Completo
**Contexto**: Existe apenas 1 teste E2E básico. É necessário testar fluxos completos de workflows.

**Tarefas**:
- [ ] Criar testes E2E para workflow simples (Start → HTTP → End)
- [ ] Criar testes E2E para workflow com condicionais
- [ ] Criar testes E2E para workflow com loops
- [ ] Criar testes E2E para workflow com aprovações
- [ ] Criar testes E2E para workflow com múltiplos nós LLM
- [ ] Adicionar testes de erro handling (nó falha, retry, etc.)
- [ ] Configurar CI/CD para executar testes E2E

**Arquivos relacionados**:
- `apps/web-dashboard/e2e/`
- `apps/web-dashboard/playwright.config.ts`

---

### 6. Validação de Schemas - Type Safety
**Contexto**: Schemas Zod/TypeBox existem mas podem não estar sendo validados em todos os pontos de entrada.

**Tarefas**:
- [ ] Auditar todas as rotas da API Gateway para validação de schemas
- [ ] Adicionar validação de schemas no GraphBuilder antes de compilar
- [ ] Validar dados de nós antes da execução
- [ ] Criar tipos TypeScript estritos para todos os nós
- [ ] Adicionar validação de runtime no frontend antes de salvar workflows
- [ ] Documentar todos os schemas e suas validações

**Arquivos relacionados**:
- `packages/shared-types/src/zod/`
- `packages/shared-types/src/typebox/`
- `apps/api-gateway/src/routes/`

---

## 🟡 PRIORIDADE MÉDIA - Features e Funcionalidades

### 7. Sistema de Templates - Workflow Templates
**Contexto**: Existe estrutura básica de templates, mas precisa ser expandida e melhorada.

**Tarefas**:
- [ ] Criar sistema de categorização de templates
- [ ] Adicionar busca e filtros de templates
- [ ] Implementar preview de templates antes de usar
- [ ] Criar templates para casos de uso comuns (webhooks, notificações, etc.)
- [ ] Adicionar sistema de ratings/feedback para templates
- [ ] Permitir que usuários criem e compartilhem templates próprios
- [ ] Adicionar versionamento de templates

**Arquivos relacionados**:
- `apps/web-dashboard/app/workflows/templates/`
- `apps/api-gateway/src/routes/workflows.ts`

---

### 8. Sistema de Variáveis - Melhorias
**Contexto**: O SetVariableNode existe, mas o sistema de variáveis pode ser melhorado.

**Tarefas**:
- [ ] Adicionar tipos de variáveis (string, number, boolean, object, array)
- [ ] Implementar validação de tipos de variáveis
- [ ] Criar interface visual para gerenciar variáveis globais
- [ ] Adicionar variáveis de ambiente por workflow
- [ ] Implementar escopo de variáveis (global, workflow, node)
- [ ] Adicionar histórico de mudanças de variáveis
- [ ] Criar sistema de variáveis secretas (senhas, tokens)

**Arquivos relacionados**:
- `packages/engine-core/src/nodes/set-variable.ts`
- `apps/web-dashboard/components/workflow-editor/`

---

### 9. Sistema de Aprovações - Human-in-the-Loop
**Contexto**: ApprovalNode existe, mas precisa de melhorias na UX e funcionalidades.

**Tarefas**:
- [ ] Melhorar interface de aprovação no web dashboard
- [ ] Adicionar notificações push para aprovações pendentes
- [ ] Implementar aprovação por email (link de aprovação)
- [ ] Adicionar sistema de comentários em aprovações
- [ ] Criar histórico de aprovações
- [ ] Implementar aprovação em lote (múltiplas aprovações)
- [ ] Adicionar timeout para aprovações (auto-rejeitar após X tempo)
- [ ] Criar dashboard de aprovações pendentes

**Arquivos relacionados**:
- `packages/engine-core/src/nodes/approval.ts`
- `apps/web-dashboard/app/approvals/`
- `apps/api-gateway/src/routes/approvals.ts`

---

### 10. Sistema de Logs e Debugging
**Contexto**: Logs existem mas podem ser melhorados para debugging de workflows.

**Tarefas**:
- [ ] Implementar sistema de logs estruturados (JSON)
- [ ] Adicionar níveis de log (debug, info, warn, error)
- [ ] Criar visualizador de logs por execução
- [ ] Adicionar filtros de log (por nó, por tipo, por tempo)
- [ ] Implementar log streaming em tempo real
- [ ] Adicionar exportação de logs (JSON, CSV)
- [ ] Criar sistema de alertas baseado em logs
- [ ] Integrar com sistemas de observabilidade (OpenTelemetry)

**Arquivos relacionados**:
- `packages/engine-core/src/compiler/graph-builder.ts`
- `apps/web-dashboard/app/executions/[id]/page.tsx`
- `apps/worker-engine/src/processors/workflow-processor.ts`

---

### 11. Sistema de Agendamento - Scheduler
**Contexto**: Existe estrutura básica de scheduler, mas precisa ser expandida.

**Tarefas**:
- [ ] Implementar agendamento por cron expression
- [ ] Adicionar agendamento por intervalo (a cada X minutos/horas)
- [ ] Criar interface visual para configurar agendamentos
- [ ] Adicionar timezone support
- [ ] Implementar pausar/retomar agendamentos
- [ ] Adicionar histórico de execuções agendadas
- [ ] Criar sistema de notificações para falhas em agendamentos
- [ ] Implementar agendamento condicional (executar apenas se condição for verdadeira)

**Arquivos relacionados**:
- `apps/worker-engine/src/scheduler.ts`
- `apps/web-dashboard/components/workflow-editor/ScheduleConfig.tsx`

---

### 12. Sistema de Webhooks - Melhorias
**Contexto**: Webhooks existem mas podem ser melhorados.

**Tarefas**:
- [ ] Adicionar validação de assinatura (HMAC)
- [ ] Implementar retry automático para webhooks falhos
- [ ] Adicionar rate limiting por webhook
- [ ] Criar interface para testar webhooks
- [ ] Adicionar histórico de chamadas de webhook
- [ ] Implementar webhooks com autenticação (Bearer token, Basic auth)
- [ ] Adicionar transformação de payload antes de enviar
- [ ] Criar sistema de templates de webhook

**Arquivos relacionados**:
- `apps/api-gateway/src/routes/webhooks.ts`
- `packages/engine-core/src/nodes/http.ts`

---

## 🟢 PRIORIDADE BAIXA - Performance e Otimização

### 13. Otimização de Performance - Engine Core
**Contexto**: Workflows complexos podem ser lentos. Otimizações são necessárias.

**Tarefas**:
- [ ] Implementar cache de resultados de nós (quando possível)
- [ ] Adicionar paralelização de nós independentes
- [ ] Otimizar compilação de workflows (cache de GraphBuilder)
- [ ] Implementar lazy loading de dados grandes
- [ ] Adicionar streaming de resultados para workflows longos
- [ ] Otimizar queries do banco de dados
- [ ] Implementar paginação em listagens grandes
- [ ] Adicionar índices no banco de dados para queries frequentes

**Arquivos relacionados**:
- `packages/engine-core/src/compiler/graph-builder.ts`
- `packages/db/prisma/schema.prisma`

---

### 14. Otimização de Frontend - Web Dashboard
**Contexto**: O editor de workflows pode ficar lento com muitos nós.

**Tarefas**:
- [ ] Implementar virtualização de nós no React Flow
- [ ] Adicionar debounce em operações pesadas
- [ ] Otimizar re-renders desnecessários
- [ ] Implementar code splitting por rota
- [ ] Adicionar lazy loading de componentes pesados
- [ ] Otimizar bundle size (tree shaking, minification)
- [ ] Implementar service worker para cache
- [ ] Adicionar performance monitoring (Web Vitals)

**Arquivos relacionados**:
- `apps/web-dashboard/components/workflow-editor/`
- `apps/web-dashboard/next.config.js`

---

### 15. Otimização de Banco de Dados
**Contexto**: Com muitos workflows e execuções, queries podem ficar lentas.

**Tarefas**:
- [ ] Adicionar índices em colunas frequentemente consultadas
- [ ] Implementar particionamento de tabelas grandes (executions)
- [ ] Adicionar arquivamento de execuções antigas
- [ ] Implementar soft delete para workflows
- [ ] Criar sistema de limpeza automática de dados antigos
- [ ] Adicionar connection pooling otimizado
- [ ] Implementar read replicas para queries de leitura
- [ ] Adicionar análise de queries lentas

**Arquivos relacionados**:
- `packages/db/prisma/schema.prisma`
- `packages/db/prisma/migrations/`

---

## 🔵 INFRAESTRUTURA E DEVOPS

### 16. CI/CD Pipeline
**Contexto**: Não existe pipeline de CI/CD configurado.

**Tarefas**:
- [ ] Configurar GitHub Actions / GitLab CI
- [ ] Adicionar testes automáticos em PRs
- [ ] Implementar build automático
- [ ] Adicionar linting automático
- [ ] Criar pipeline de deploy (staging/production)
- [ ] Adicionar versionamento automático
- [ ] Implementar rollback automático em caso de falha
- [ ] Adicionar notificações de deploy

**Arquivos relacionados**:
- `.github/workflows/` (criar)
- `docker/` (melhorar)

---

### 17. Docker e Containerização
**Contexto**: Docker Compose existe mas pode ser melhorado.

**Tarefas**:
- [ ] Otimizar Dockerfiles (multi-stage builds)
- [ ] Adicionar health checks para todos os serviços
- [ ] Criar docker-compose para produção
- [ ] Adicionar docker-compose para desenvolvimento
- [ ] Implementar volumes persistentes corretos
- [ ] Adicionar secrets management (Docker secrets)
- [ ] Criar scripts de backup/restore
- [ ] Adicionar monitoring de containers

**Arquivos relacionados**:
- `docker-compose.yml`
- `docker/`

---

### 18. Monitoramento e Observabilidade
**Contexto**: Não existe sistema de monitoramento configurado.

**Tarefas**:
- [ ] Integrar Prometheus para métricas
- [ ] Adicionar Grafana para dashboards
- [ ] Implementar tracing distribuído (Jaeger/Zipkin)
- [ ] Adicionar alertas (Alertmanager)
- [ ] Criar dashboards de métricas de negócio
- [ ] Implementar log aggregation (ELK stack)
- [ ] Adicionar APM (Application Performance Monitoring)
- [ ] Criar health check endpoints detalhados

**Arquivos relacionados**:
- `apps/api-gateway/src/routes/` (health check)
- `docker-compose.yml` (adicionar serviços)

---

### 19. Backup e Disaster Recovery
**Contexto**: Não existe estratégia de backup definida.

**Tarefas**:
- [ ] Criar scripts de backup do PostgreSQL
- [ ] Implementar backup automático (diário/semanal)
- [ ] Adicionar backup de Redis (se necessário)
- [ ] Criar scripts de restore
- [ ] Implementar backup incremental
- [ ] Adicionar teste de restore periódico
- [ ] Criar documentação de disaster recovery
- [ ] Implementar backup off-site

**Arquivos relacionados**:
- `scripts/backup.sh` (criar)
- `scripts/restore.sh` (criar)

---

## 🟣 SEGURANÇA

### 20. Autenticação e Autorização
**Contexto**: JWT existe mas pode ser melhorado.

**Tarefas**:
- [ ] Implementar refresh tokens
- [ ] Adicionar rate limiting por usuário
- [ ] Implementar 2FA (Two-Factor Authentication)
- [ ] Adicionar OAuth2 (Google, GitHub, etc.)
- [ ] Criar sistema de permissões granulares
- [ ] Implementar RBAC (Role-Based Access Control)
- [ ] Adicionar auditoria de ações de usuários
- [ ] Implementar sessão única (logout de outros dispositivos)

**Arquivos relacionados**:
- `apps/api-gateway/src/middleware/auth.ts`
- `apps/api-gateway/src/routes/auth.ts`

---

### 21. Segurança de Dados
**Contexto**: Dados sensíveis precisam ser protegidos.

**Tarefas**:
- [ ] Implementar criptografia de dados sensíveis no banco
- [ ] Adicionar sanitização de inputs (prevenir SQL injection, XSS)
- [ ] Implementar CSP (Content Security Policy)
- [ ] Adicionar validação de CORS adequada
- [ ] Implementar rate limiting global
- [ ] Adicionar proteção contra DDoS
- [ ] Criar sistema de secrets management
- [ ] Implementar rotação de secrets

**Arquivos relacionados**:
- `apps/api-gateway/src/middleware/`
- `apps/api-gateway/src/utils/`

---

### 22. Segurança de Workflows
**Contexto**: Workflows executam código dinâmico que precisa ser seguro.

**Tarefas**:
- [ ] Implementar sandbox para execução de código
- [ ] Adicionar whitelist de funções permitidas
- [ ] Criar sistema de permissões por tipo de nó
- [ ] Implementar timeout para execuções
- [ ] Adicionar limites de recursos (CPU, memória)
- [ ] Criar sistema de aprovação para workflows perigosos
- [ ] Implementar auditoria de mudanças em workflows
- [ ] Adicionar validação de segurança antes de executar

**Arquivos relacionados**:
- `packages/engine-core/src/nodes/`
- `packages/engine-core/src/compiler/graph-builder.ts`

---

## 🟤 UX/UI

### 23. Melhorias no Editor de Workflows
**Contexto**: O editor React Flow pode ser melhorado.

**Tarefas**:
- [ ] Adicionar zoom controls melhorados
- [ ] Implementar minimap
- [ ] Adicionar busca de nós
- [ ] Criar sistema de atalhos de teclado
- [ ] Implementar undo/redo
- [ ] Adicionar validação visual de workflows
- [ ] Criar sistema de templates visuais
- [ ] Adicionar exportação/importação de workflows (JSON)

**Arquivos relacionados**:
- `apps/web-dashboard/components/workflow-editor/WorkflowEditor.tsx`

---

### 24. Dashboard de Execuções
**Contexto**: O dashboard de execuções pode ser mais informativo.

**Tarefas**:
- [ ] Adicionar filtros avançados (data, status, workflow)
- [ ] Implementar gráficos de execuções (sucesso/falha ao longo do tempo)
- [ ] Adicionar métricas de performance (tempo médio, etc.)
- [ ] Criar visualização de timeline de execução
- [ ] Adicionar comparação de execuções
- [ ] Implementar busca de execuções
- [ ] Criar exportação de relatórios
- [ ] Adicionar notificações de execuções importantes

**Arquivos relacionados**:
- `apps/web-dashboard/app/executions/`

---

### 25. Onboarding e Documentação
**Contexto**: Usuários novos precisam de guia.

**Tarefas**:
- [ ] Criar tutorial interativo de primeiro uso
- [ ] Adicionar tooltips explicativos em componentes
- [ ] Criar documentação inline no editor
- [ ] Implementar sistema de ajuda contextual
- [ ] Adicionar exemplos de workflows
- [ ] Criar vídeos tutoriais
- [ ] Implementar FAQ
- [ ] Adicionar changelog visível

**Arquivos relacionados**:
- `apps/web-dashboard/components/workflow-editor/WorkflowOnboarding.tsx`
- `apps/web-dashboard/components/workflow-editor/NodeDocumentation.tsx`

---

## 🟡 DOCUMENTAÇÃO

### 26. Documentação Técnica
**Contexto**: Documentação técnica precisa ser expandida.

**Tarefas**:
- [ ] Documentar arquitetura completa do sistema
- [ ] Criar guia de desenvolvimento para novos desenvolvedores
- [ ] Documentar API completa (OpenAPI/Swagger)
- [ ] Criar guia de contribuição
- [ ] Documentar todos os tipos de nós disponíveis
- [ ] Criar diagramas de fluxo de dados
- [ ] Documentar decisões de arquitetura (ADRs)
- [ ] Adicionar exemplos de código

**Arquivos relacionados**:
- `ARQUITETURA.md`
- `AGENTS.md`
- `docs/` (criar)

---

### 27. Documentação de Usuário
**Contexto**: Usuários finais precisam de documentação clara.

**Tarefas**:
- [ ] Criar guia de início rápido
- [ ] Documentar todos os tipos de nós
- [ ] Criar guia de criação de workflows
- [ ] Documentar sistema de variáveis
- [ ] Criar guia de troubleshooting
- [ ] Adicionar screenshots e exemplos visuais
- [ ] Criar glossário de termos
- [ ] Traduzir documentação (se necessário)

**Arquivos relacionados**:
- `docs/user-guide/` (criar)

---

## 🔴 MOBILE APP

### 28. Mobile App - Funcionalidades Básicas
**Contexto**: Mobile app existe mas precisa de desenvolvimento.

**Tarefas**:
- [ ] Implementar autenticação
- [ ] Criar lista de workflows
- [ ] Adicionar visualização de execuções
- [ ] Implementar sistema de aprovações
- [ ] Adicionar notificações push
- [ ] Criar dashboard de métricas
- [ ] Implementar dark mode
- [ ] Adicionar offline support básico

**Arquivos relacionados**:
- `apps/mobile-app/`

---

## 📊 MÉTRICAS E ANALYTICS

### 29. Sistema de Métricas
**Contexto**: Não existe sistema de métricas de negócio.

**Tarefas**:
- [ ] Implementar tracking de uso de workflows
- [ ] Adicionar métricas de performance por workflow
- [ ] Criar dashboard de analytics
- [ ] Implementar métricas de usuários ativos
- [ ] Adicionar métricas de erros por tipo
- [ ] Criar relatórios de uso
- [ ] Implementar exportação de métricas
- [ ] Adicionar alertas baseados em métricas

**Arquivos relacionados**:
- `packages/db/prisma/schema.prisma` (adicionar tabelas)
- `apps/web-dashboard/app/admin/` (criar)

---

## 🔄 INTEGRAÇÕES

### 30. Integrações com Serviços Externos
**Contexto**: Mais integrações são necessárias.

**Tarefas**:
- [ ] Adicionar integração com Slack
- [ ] Implementar integração com Discord
- [ ] Adicionar integração com Microsoft Teams
- [ ] Criar integração com Google Drive
- [ ] Adicionar integração com Dropbox
- [ ] Implementar integração com AWS S3
- [ ] Criar sistema de plugins para integrações customizadas
- [ ] Adicionar marketplace de integrações

**Arquivos relacionados**:
- `packages/engine-core/src/nodes/` (criar novos nodes)

---

## 🎯 CONCLUSÃO

Esta lista de TODOs está organizada por prioridade e categoria. Cada item inclui:
- **Contexto**: Explicação do porquê a tarefa é importante
- **Tarefas específicas**: Lista de ações concretas a serem realizadas
- **Arquivos relacionados**: Onde o trabalho precisa ser feito

**Próximos Passos Recomendados**:
1. Começar pelas tarefas de prioridade crítica
2. Trabalhar em paralelo em diferentes categorias quando possível
3. Revisar e atualizar esta lista regularmente
4. Marcar tarefas como concluídas quando completadas

**Nota**: Esta lista é um documento vivo e deve ser atualizada conforme o projeto evolui.
