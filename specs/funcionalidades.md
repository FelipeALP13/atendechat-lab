# Inventário funcional do AtendeChat

Análise de 02/12/2026 sobre a cópia local. Arquitetura em [arquitetura.md](arquitetura.md), telas em [interface.md](interface.md), riscos em [memoria.md](memoria.md).

## Como ler

**Classificação**
- **Implementada**: há caminho completo (tela, API, serviço) conforme o código.
- **Parcialmente implementada**: existe, com limitação ou parte faltando.
- **Incompleta**: começada e não concluída.
- **Planejada**: prevista em documento, sem código.

**Evidência** (não confundir com a classificação)
- **[E]** executada e conferida nesta máquina.
- **[L]** lógica lida no código, não executada.
- **[M]** mapeada por rotas, telas, modelos e nomes; a lógica interna **não** foi lida. A classificação, nesses casos, é provisória.

"Implementada [L]" ou "[M]" não garante que funciona em produção. Nenhuma integração com serviço externo foi executada com conta real.

Caminhos: `BE` = `backend/src`, `FE` = `frontend/src`.

---

## Módulo 1. Acesso e conta

### 1.1 Login e sessão — Implementada [L]
- **Objetivo:** autenticar usuários por empresa.
- **Fluxo:** e-mail e senha em `/login` → token de acesso (8 h) e cookie `jrt` (30 d) → refresh automático em 403.
- **Regras:** respeita horário de trabalho (`ERR_OUT_OF_HOURS`); sessão encerrada se a conta for usada em outro computador (evento `auth`); `tokenVersion` invalida refresh.
- **Arquivos:** `FE/pages/Login`, `FE/hooks/useAuth.js`, `FE/routes/Route.js`, `BE/services/UserServices/AuthUserService.ts`, `BE/services/AuthServices/RefreshTokenService.ts`, `BE/helpers/CreateTokens.ts`, `BE/middleware/isAuth.ts`.
- **API:** `/auth/login`, `/auth/refresh_token`, `/auth/logout`, `/auth/me`.
- **Limitações:** token em `localStorage`; não há recuperação de senha (nenhuma rota encontrada).
- **Esperado:** credencial inválida retorna 401 com `ERR_INVALID_CREDENTIALS`.

### 1.2 Cadastro público de empresa — Implementada [M]
- **Objetivo:** autoatendimento de novas empresas.
- **Fluxo:** `/signup` → valida CNPJ → cria empresa, usuário e configurações.
- **Regras:** link só aparece com `userCreation` habilitado.
- **Arquivos:** `FE/pages/Signup`, `BE/services/CompanyService/CreateCompanyService.ts`, `BE/controllers/UserController.ts`.
- **API:** `/auth/signup`, `/auth/validate-cnpj`.
- **Dependências:** planos; e-mail (`MAIL_*`) quando configurado.

### 1.3 Whitelabel e idiomas — Implementada [L]
- **Objetivo:** marca própria por empresa.
- **Itens:** nome, cor primária clara e escura, logos, favicon, fundo do login, idiomas habilitados.
- **Regras:** `/public-settings` só entrega chaves de uma lista fechada (`GetPublicSettingService.ts`); sem `companyId` usa a empresa 1.
- **Arquivos:** `FE/App.js`, `FE/components/Settings/Whitelabel.js`, `BE/controllers/SettingController.ts`.
- **API:** `/public-settings/:key`, `/settings-whitelabel/logo`, `/settings`.
- **Limitações:** muitos textos fixos em português fora do i18n.

---

## Módulo 2. Plataforma (SaaS)

### 2.1 Empresas e planos — Implementada [L parcial]
- **Objetivo:** multiempresa com limites e módulos por plano.
- **Regras:** criação de usuário, fila e conexão respeita `plan.users`, `plan.queues`, `plan.connections` (erro "Número máximo de ... já alcançado"); módulos ligados por flags `use*`; empresa vencida só acessa `/financeiro-aberto`; empresa 1 nunca vence.
- **Arquivos:** `FE/pages/Companies`, `FE/components/{CompaniesManager,PlansManager}`, `BE/services/{CompanyService,PlanService}`, `CreateUserService.ts`, `CreateQueueService.ts`, `CreateWhatsAppService.ts`.
- **API:** `/companies`, `/plans`; externas em `/api/*` com `COMPANY_TOKEN`.

### 2.2 Assinatura e faturas — Parcialmente implementada [L]
- **Objetivo:** cobrar a assinatura da empresa.
- **Fluxo:** job horário gera fatura → empresa paga (Efí, Stripe, Mercado Pago, Asaas) → webhook marca paga e soma 30 dias ao vencimento.
- **Arquivos:** `FE/pages/{Financeiro,Subscription}`, `FE/components/CheckoutPage`, `BE/controllers/{SubscriptionController,InvoicesController}.ts`, `BE/queues.ts`.
- **API:** `/invoices`, `/subscription`, `/subscription/*webhook*`.
- **Limitação grave:** os webhooks de **Asaas** e **Stripe** não verificam assinatura nem consultam o provedor antes de marcar a fatura como paga. Efí e Mercado Pago consultam o provedor. Ver [memoria.md](memoria.md), risco S1.
- **Outras:** não executado; `PlanCheckoutProviders` apenas redireciona.

### 2.3 Super administração — Implementada [M]
- Informativos globais, todas as conexões (`/allConnections`), empresas, ajuda. Controle por `user.super`.
- **Arquivos:** `FE/pages/{AllConnections,Annoucements,Companies}`, `BE/middleware/isSuper.ts`.

### 2.4 Detalhe de empresa e checkout por provedor — Incompleta [L]
- `FE/pages/CompanyDetails` e `FE/pages/PlanCheckoutProviders` são só redirecionamentos.

---

## Módulo 3. Usuários e permissões

### 3.1 Usuários — Implementada [L parcial]
- **Objetivo:** gerir a equipe.
- **Dados:** perfil (`admin`/`user`), filas, horário, foto, cor, tema e menu padrão, despedida, aniversário, WhatsApp padrão.
- **Arquivos:** `FE/pages/Users`, `FE/components/UserModal`, `BE/services/UserServices`.
- **API:** `/users`, `/users/:id/media-upload`, `/users/online`.

### 3.2 Permissões — Implementada [L]
- **Regras:** perfil define as ações de `FE/rules.js` (admin); flags por usuário: `showDashboard`, `showContacts`, `showCampaign`, `showFlow`, `allowConnections`, `allowRealTime`, `allTicket` (valor `"enable"`), `allUserChat`, `allHistoric`, `allowGroup`, `userClosePendingTicket`, `allowSeeMessagesInPendingTickets`.
- **Arquivos:** `FE/components/Can`, `FE/layout/useNavSections.js`, `BE/models/User.ts`, controllers.
- **Limitação:** parte das restrições é só de interface; não há matriz única verificada no backend.
- **Departamentos/equipes:** não há entidade própria; o papel é das **filas**.

### 3.3 Presença — Implementada [L]
- Heartbeat por socket; offline após 30 s. `BE/libs/socket.ts`, `FE/hooks/useOnlineUsers.js`.

---

## Módulo 4. Atendimento

### 4.1 Lista de atendimentos — Implementada [E parcial]
- **Objetivo:** organizar a caixa de entrada.
- **Fluxo:** abas Atendendo, Aguardando, Grupos, Resolvidos; busca; filtros por tag, conexão, status, usuário (admin), fila; ordenação; mostrar todos.
- **Regras de visibilidade:** dependem de perfil, filas do usuário, `allUserChat`, `allHistoric`, `allTicket` e carteiras.
- **Arquivos:** `FE/pages/Tickets`, `FE/components/{TicketsManagerTabs,TicketsListCustom,TicketListItemCustom}`, `BE/services/TicketServices/ListTicketsService.ts`.
- **API:** `/tickets`. **Tempo real:** `company-<id>-ticket`, `-appMessage`.
- **Esperado:** testado nesta máquina: listagem, abas, contadores, abrir conversa.

### 4.2 Ciclo de vida do atendimento — Implementada [L]; aceitar [E]
- **Status:** `pending`, `open`, `closed`, `group`, `chatbot`, `nps`, `lgpd`.
- **Regras:**
  - Reaproveita ticket ativo do mesmo contato e conexão.
  - Grupo vira ticket comum só com `groupAsTicket`.
  - Ao fechar: pesquisa de satisfação se `userRating` e mensagem configurada; senão despedida do usuário ou da conexão.
  - `requiredTag` exige tag para fechar.
  - Finalização pode pedir valor de venda e motivo.
  - Fechamento automático por tempo e inatividade.
  - "Fechar todos" disponível a admin.
- **Arquivos:** `BE/services/TicketServices/{FindOrCreateTicketService,UpdateTicketService,CreateTicketService,DeleteTicketService}.ts`, `FE/components/{TicketActionButtonsCustom,FinalizacaoVendaModal,NewTicketModal,AcceptTicketWithoutQueueModal}`.
- **API:** `/tickets`, `/tickets/:id`, `/tickets/closeAll`, `/tickets/u/:uuid`.

### 4.3 Transferência e atribuição — Implementada [L]
- Para fila e/ou atendente, com mensagem de transferência opcional; `closeTicketOnTransfer` fecha e abre outro; transferência manual nunca sorteia atendente; transferência em lote entre usuários ou conexões.
- **Arquivos:** `UpdateTicketService.ts`, `FE/components/TransferTicketModalCustom`.
- **API:** `PUT /tickets/:id`, `/transfer-tickets`.

### 4.4 Distribuição automática — Implementada [M]
- Roteador/aleatório por fila (`ativarRoteador`, `tempoRoteador`, `typeRandomMode`) em cron de 1 min; `userRandom` nas configurações; carteiras (`DirectTicketsToWallets`).
- **Arquivos:** `BE/queues.ts`, `BE/models/{Queue,QueueStates}.ts`.

### 4.5 Chat e mensagens — Implementada [L parcial; envio não testado]
- **Recursos:** texto, mídias, áudio gravado, emoji, citação, edição, exclusão, encaminhamento, vCard, localização, câmera, modelos oficiais, assinatura, link de reunião, disparar fluxo, agendar.
- **Arquivos:** `FE/components/{Ticket,TicketHeader,TicketInfo,MessagesList,MessageInput,MessageOptionsMenu,ForwardMessageModal,TemplateMetaModal}`, `BE/controllers/MessageController.ts`, `BE/services/{MessageServices,WbotServices,WhatsAppOficial,FacebookServices}`.
- **API:** `/messages/:ticketId`, `/messages-template/:ticketId`, `/messages/edit/:id`, `/forwardmessage`, `/message/forward`.
- **Restrições:** upload JSON de 5 MB no corpo; edição e exclusão dependem do canal.

### 4.6 Notas internas e observações — Implementada [L]
- Mensagem `isPrivate` visível só à equipe; em tickets pendentes o campo fica em modo nota. Observações por ticket/contato (`TicketNote`).
- **Arquivos:** `MessageInput` (abas Responder/Nota), `CreateMessageService.ts`, `FE/components/ContactNotes`.
- **API:** `/messages`, `/ticket-notes`.

### 4.7 Respostas rápidas — Implementada [M]
- Atalho `/`, com mídia ou áudio, escopo pessoal ou geral; modelos oficiais sincronizados.
- **Arquivos:** `FE/pages/QuickMessages`, `FE/components/{QuickMessageDialog,QuickMessageModal}`, `BE/services/QuickMessageService`.
- **API:** `/quick-messages`.
- **Ponto de atenção:** `Ticket.handleQuickMessageSelect` dispara o evento `insertQuickMessage` em formato diferente do esperado pelo ouvinte.

### 4.8 Transcrição de áudio — Parcialmente implementada [L]
- Botão no áudio chama serviço externo `TRANSCRIBE_URL` (`/transcrever`). Sem a variável não funciona.
- **Arquivos:** `FE/components/AudioModal`, `BE/services/MessageServices/TranscribeAudioMessageService.ts`.
- **API:** `/message/transcribeAudio`.

### 4.9 Avaliação (NPS) — Implementada [L]
- Nota do cliente limitada entre 0 e 10; envia mensagem de conclusão e fecha.
- **Arquivos:** `wbotMessageListener.ts` (`verifyRating`, `handleRating`), `BE/models/{UserRating,TicketTraking}.ts`.

### 4.10 LGPD — Implementada [L parcial]
- Mensagem e consentimento antes de atender (status `lgpd`), link, ocultar número, apagar mensagem. Chaves `enableLGPD`, `lgpd*`.

### 4.11 Sem resposta — Implementada [E]
- **Regra:** `open`/`pending`, não grupo, última mensagem não privada do cliente; mais antigas primeiro; admin vê tudo, atendente vê os próprios e sem responsável das suas filas.
- **Arquivos:** `BE/services/AttendanceService`, `FE/components/AwaitingReply`, `FE/hooks/useAwaiting`.
- **API:** `GET /attendance/awaiting`. Limite de 500.

### 4.12 Sugestão de resposta por IA — Parcialmente implementada (pendente de integração) [E nas recusas]
- Usa chave, modelo e instruções do Agente N1; põe rascunho no campo; **nunca envia**. Exige última mensagem de texto do cliente. Consome a conta Anthropic da empresa.
- **Arquivos:** `AttendanceService` (`suggestReply`), `FE/components/SuggestReply`.
- **API:** `POST /attendance/tickets/:ticketId/suggestion`.
- **Não testado:** geração com chave real.

### 4.13 Histórico, log e exportação — Implementada [M]
- Log do ticket (`/tickets-log/:id`), exportar PDF, linha do tempo do contato (item 6.4).

---

## Módulo 5. Canais e conexões

### 5.1 WhatsApp por QR (Baileys) — Implementada [L; não conectado]
- Parear por QR, reiniciar, desconectar, importar histórico, grupos, mensagens automáticas por conexão, horários, férias coletivas, cor.
- **Arquivos:** `FE/pages/Connections`, `FE/components/{WhatsAppModal,QrcodeModal}`, `BE/libs/wbot.ts`, `BE/services/{WhatsappService,WbotServices}`.
- **API:** `/whatsapp`, `/whatsappsession/:id`, `/whatsapp-restart`, `/closedimported/:id`.
- **Restrições:** API não oficial; biblioteca vinda de fork; risco de bloqueio do número.

### 5.2 WhatsApp Oficial (Cloud API) — Implementada [M]
- Via `api_oficial/` e `USE_WHATSAPP_OFICIAL`; modelos sincronizados.
- **Arquivos:** `BE/services/WhatsAppOficial`, `BE/libs/whatsAppOficial`, `api_oficial/src`.
- **API:** `/whatsapp/sync-templates/:id`.

### 5.3 Facebook e Instagram — Implementada [M]
- Webhook `/webhook` com assinatura quando `FACEBOOK_APP_SECRET` definido.
- **Arquivos:** `BE/services/FacebookServices`, `backend/docs/meta_integration.md`.

### 5.4 Chamadas (Wavoip) — Parcialmente implementada [M]
- Histórico de chamadas (`/call`, tela `/call-historicals`) e aviso para recusar chamadas. Nenhum discador foi encontrado no frontend.

---

## Módulo 6. Contatos e CRM

### 6.1 Contatos — Implementada [L parcial]
- Cadastro, edição, bloqueio, exclusão em massa ou total, foto, campos extras, aniversário, desligar bot, aceitar áudio, mídias, busca nas mensagens, participantes de grupo, mapeamento LID.
- **Arquivos:** `FE/pages/Contacts`, `FE/components/{ContactModal,ContactDrawer,ContactForm}`, `BE/services/ContactServices`.
- **API:** `/contacts/*`.

### 6.2 Importação — Implementada [M]
- Do aparelho/WhatsApp, planilha e para listas de campanha.
- **Arquivos:** `FE/pages/Contacts/import.js`, `ImportContactsService.ts`, `ContactController.importXls`.
- **API:** `/contacts/import`, `/contactsImport`, `/contacts/upload`.

### 6.3 Tags — Implementada [L]
- Tags de contato e de ticket; tags Kanban (`kanban`) com tempo na raia, próxima raia e mensagem; cron move tickets entre raias.
- **Arquivos:** `FE/pages/{Tags,TagsKanban}`, `FE/components/{TagsContainer,TagModal}`, `BE/services/TagServices`, `handleProcessLanes` em `queues.ts`.
- **API:** `/tags`, `/tags/sync`, `/ticket-tags`.

### 6.4 Linha do tempo do contato — Implementada [E]
- Outros atendimentos e negócios; negócios só para admin ou `showContacts`.
- **Arquivos:** `FE/components/ContactTimeline`, `AttendanceService.contactTimeline`.
- **API:** `GET /attendance/contacts/:contactId/timeline`.

### 6.5 Kanban de atendimentos — Implementada [M]
- Tickets em raias por tag, arrastar, ordem das raias salva.
- **Arquivos:** `FE/pages/Kanban`, `BE/services/CompanyKanbanService`.
- **API:** `/ticket/kanban`, `/tag/kanban`, `/company-kanban/lane-order`. Depende de `plan.useKanban`.

### 6.6 Carteiras — Implementada [M]
- Vincular contatos a atendentes e direcionar atendimentos. `FE/pages/Wallets`, `BE/models/ContactWallet.ts`. API `/contacts/wallet*`.

> **Desligados desde 08/12/2026 (D23):** funil, propostas, ponte ZapFlow, venda na finalização, relatório de vendas e financeiro. Voltam com `SALES_FEATURES=true` no backend e `REACT_APP_SALES_FEATURES=true` no frontend. `/financeiro-aberto` continua para empresa vencida.

### Prioridade e situação da conversa — Implementada [E por API e tela]
- Prioridade `low`, `normal`, `high`, `critical` e situação `waiting_customer`, `waiting_team`, `resolved`, sem mexer em `Ticket.status`.
- Quem vê a conversa muda; fica no histórico. Resposta do cliente desfaz "aguardando cliente" e "resolvido"; encerrar apaga a situação.
- **Arquivos:** `BE/helpers/support.ts`, `BE/services/AttendanceService/support.ts`, `FE/components/SupportBar`, `FE/helpers/support.js`. Filtros na busca de conversas (`FE/components/SupportFilter`, parâmetros `priorities`, `supportStatuses`, `categoryIds` em `GET /tickets`); como os outros filtros da busca, olham a conversa mais recente de cada contato.

### Categorias e motivos de contato — Implementada [E por API e tela]
- Lista por empresa em Configurações, aba Categorias (só admin grava); usa a tabela `TicketFinalizationReasons`.
- Cada conversa tem uma categoria (`Ticket.categoryId`), com histórico. Excluir a categoria limpa o campo.
- Filtro na busca de conversas. Falta: relatório por categoria.

### 6.7 Funil de vendas — Parcialmente implementada [E; falta validar exclusão e etapas]
- **Objetivo:** acompanhar negócios com valor. Adaptado do ZapFlow.
- **Fluxo:** criar negócio para um contato → arrastar ou usar setas → abrir conversa → histórico.
- **Regras:** etapas `open`/`won`/`lost` (padrão Novo, Em análise, Proposta, Reunião, Fechado, Perdido); 2 a 10, nomes únicos, só admin; título 2–120; valor ≥ 0; excluir só admin ou responsável; etapa ocupada não sai; acesso a admin ou `showContacts`.
- **Arquivos:** `FE/pages/Funnel`, `BE/services/FunnelService`, `BE/models/{FunnelStage,Deal,DealHistory}.ts`, `BE/controllers/FunnelController.ts`.
- **API:** `/funnel*`.

### 6.8 Propostas — Parcialmente implementada [E; envio real e exclusão não verificados]
- **O quê:** proposta com texto e valor, ligada a um contato e opcionalmente a um negócio do funil. Estados: rascunho, enviada, aceita, recusada.
- **Regras:** só rascunho é editado; enviada e aceita não são excluídas; alterar ou excluir é do responsável ou do admin; ao aceitar, mover o negócio para ganho é opcional.
- **Envio:** só em conversa de WhatsApp (Baileys) já aberta ou pendente; não cria atendimento. Envio feito por fora pode ser registrado como tal. API oficial, Facebook e Instagram: não atendidos.
- **PDF:** impressão do navegador (A4). Sem modelos, sem editor visual e sem geração por IA (existem no ZapFlow).
- **Arquivos:** `FE/pages/Proposals`, `BE/services/ProposalService`, `BE/models/Proposal.ts`, `BE/controllers/ProposalController.ts`.
- **Testado:** criar, reordenar, mover, histórico, isolamento entre empresas, valor negativo. **Não testado:** exclusão, edição de etapas, interface.

---

## Módulo 7. Filas e chatbot

### 7.1 Filas — Implementada [L]
- Nome, cor, saudação, ordem, fora do horário, horários, integração, arquivos, fechar ticket, roteador.
- **Arquivos:** `FE/pages/Queues`, `FE/components/QueueModal`, `BE/services/QueueService`. **API:** `/queue`.

### 7.2 Menu de filas e chatbot — Implementada [L parcial]
- Com uma fila sem chatbot, atribui direto e envia saudação (conforme `sendGreetingMessageOneQueues`); com várias, apresenta menu; posição na fila quando `sendQueuePosition`; chatbot em árvore.
- **Arquivos:** `wbotMessageListener.ts` (`verifyQueue`), `FE/components/ChatBots`, `BE/services/ChatBotServices`, `BE/models/Chatbot.ts`. **API:** `/chatbot`.
- `QueueOption` tem API (`/queue-options`) sem uso encontrado no frontend: **Parcialmente implementada**.

### 7.3 Horários e mensagens automáticas — Implementada [L]
- Expediente por empresa, conexão ou fila (`scheduleType`); saudação, despedida, conclusão, fora do horário, avaliação, inatividade, férias coletivas.
- **Não recriar.**

---

## Módulo 8. Automação e inteligência artificial

### Painel de automações — Implementada [E, só admin]
- Resumo de conexões, filas, fluxos, frases, campanhas, agendamentos, aniversários, N1, prompts e integrações, com link para onde se edita. Só leitura; não devolve textos nem chaves.
- Mostra a ordem comprovada no código: fluxo em andamento, depois N1, depois menus e robôs. A ordem entre as demais mensagens automáticas não foi mapeada.
- **Arquivos:** `FE/pages/Automations`, `BE/services/AutomationService`, `BE/controllers/AutomationController.ts`.

### 8.1 FlowBuilder — Implementada [L parcial]
- **Execução:** `BE/services/WebhookService/ActionsWebhookService.ts` trata nós `message`, `menu`, `input`, `conditionCompare`, `variable`, `httpRequest`, `randomizer`, `singleBlock`, `tag`, `removeTag`, `ticket`, `attendant`, `switchFlow`, `openai`, `gemini`; há versão própria para Facebook.
- **Editor:** `FE/pages/{FlowBuilder,FlowBuilderConfig,FlowDefault}`; também há nós de áudio, imagem, vídeo, intervalo, condição, pergunta, typebot (parte via `singleBlock`; **cada nó não foi verificado um a um**).
- **API:** `/flowbuilder`, `/flowdefault`, `/tickets/:id/trigger-flow`, `/preset-webhooks`.
- **Restrições:** depende de `showFlow`.

### 8.2 Fluxo por frase (campanhas de fluxo) — Implementada [M]
- Frase dispara fluxo. `FE/pages/CampaignsPhrase`, `BE/models/FlowCampaign.ts`. API `/flowcampaign`.

### 8.3 Integrações de fila/conexão — Implementada [L parcial]
- n8n, webhook, Typebot, Dialogflow, FlowBuilder, SGP. n8n/webhook enviam a mensagem por POST para a URL configurada.
- **Arquivos:** `FE/pages/QueueIntegration`, `handleMessageIntegration`, `BE/services/{QueueIntegrationServices,TypebotServices,IntegrationsServices/Sgp}`. **API:** `/queueIntegration`.

### 8.4 Prompts OpenAI/Gemini — Implementada [M]
- Por conexão, fila ou nó; limites de mensagens e tokens; voz (Azure). Chaves cifradas.
- **Arquivos:** `FE/pages/Prompts`, `BE/services/IntegrationsServices/{OpenAiService,aiShared}.ts`. **API:** `/prompt`. Depende de `plan.useOpenAi`.

### 8.5 Agente N1 (Claude) — Implementada [L; unitários E; sem chave real]
- **Configuração:** ligar, conexões, fila N2, instruções, chave, modelo, esforço, máximo de respostas, Portal opcional.
- **Fluxo:** mensagem → espera 2,5 s → modelo responde ou transfere → nota interna.
- **Regras:** não atende grupo, importado, ticket com humano ou já repassado, contato sem bot; transfere sem chamar o modelo se pedirem humano, vier sem texto ou atingir o limite.
- **Arquivos:** `FE/pages/N1Agent`, `BE/services/N1AgentService`. **API:** `/n1-agent`, `/test-portal`, `/simulate`.
- **Base de conhecimento:** só a do Portal externo; não há base própria.

---

## Módulo 9. Disparos e agendamentos

### 9.1 Campanhas — Implementada [L parcial]
- **Fluxo:** cria com lista ou tag, até 5 mensagens, mídia, confirmação, agendamento, recorrência → cron verifica → enfileira por contato com intervalo maior após N envios.
- **Status vistos:** `PROGRAMADA`, `EM_ANDAMENTO`, `CANCELADA`; retomar envia só pendentes.
- **Arquivos:** `FE/pages/{Campaigns,CampaignReport,CampaignsConfig}`, `BE/services/{CampaignService,CampaignSettingServices}`, `BE/queues.ts`.
- **API:** `/campaigns*`, `/campaign-settings`. Depende de `plan.useCampaigns` e `showCampaign`.
- **Riscos:** bloqueio do número; uma consulta com id interpolado em `queues.ts`.

### 9.2 Listas de contatos e arquivos — Implementada [M]
- `FE/pages/{ContactLists,ContactListItems,Files}`. API `/contact-lists`, `/contact-list-items`, `/files`.

### 9.3 Agendamentos — Implementada [L parcial]
- Mensagem futura por contato, com mídia, recorrência e lembrete; estados `PENDENTE`, `AGENDADA`, `CANCELADO_POR_LEMBRETE`.
- **Arquivos:** `FE/pages/Schedules`, `FE/components/ScheduleModal`, `BE/services/ScheduleServices`, `queues.ts`. **API:** `/schedules`. Depende de `plan.useSchedules`.

### 9.4 Mensagens programadas em lote — Implementada [M]
- `ScheduledMessages`, API `/schedules-message`, usada em `FE/components/MessageModal`.

### 9.5 Aniversários — Implementada [M]
- Mensagem automática a usuários e contatos; aviso na tela. `BE/jobs/BirthdayJob.ts`, `BE/services/BirthdayService`, `FE/components/BirthdaySettings`. API `/birthdays/*` (inclui rotas de depuração).

---

## Módulo 10. Indicadores, relatórios e notificações

### 10.1 Dashboard — Implementada [E]
- Contadores, tempos médios, mensagens, NPS, índice de avaliação, atendimentos por período e por atendente, sem resposta, conexões.
- **Arquivos:** `FE/pages/Dashboard`, `BE/services/ReportService`, `BE/controllers/DashbardController.ts` (nome com grafia existente). **API:** `/dashboard`, `/dashboard/ticketsDay`, `/dashboard/ticketsUsers`.

### 10.2 Relatórios, vendas e painel em tempo real — Implementada [M]
- `FE/pages/{Reports,RelatorioVendas,Moments}`. API `/ticketreport/reports`, `/ticketreport/vendas`, `/contacts-report`, `/usersMoments`.

### 10.3 Notificações — Implementada [M]
- Do navegador (Notification API), som com volume, contadores, faixa de nova versão.
- **Arquivos:** `FE/components/{NotificationsPopOver,NotificationsVolume,VersionControl}`, `FE/pages/Chat/ChatPopover.js`, `FE/serviceWorker.js`.
- Push remoto: dependência `react-onesignal` presente, uso não confirmado.

### 10.4 Informativos e ajuda — Implementada [L parcial]
- Informativos com ciência por usuário; vídeos de ajuda. `/announcements`, `/helps`.

---

## Módulo 11. Comunicação interna e produtividade

### 11.1 Chat interno — Implementada [M]
- Individual e grupo, anexos, resposta, edição, exclusão, encaminhamento, não lidas.
- **Arquivos:** `FE/pages/Chat`, `BE/services/{ChatService,ChatServices}`. **API:** `/chats`. Depende de `plan.useInternalChat`.

### 11.2 Lista de tarefas — Parcialmente implementada [L]
- `/todolist` guarda tarefas só no `localStorage` do navegador; sem backend e fora do menu.

---

## Módulo 12. API externa e integrações

### 12.1 API de mensagens — Implementada [L]
- `POST /api/messages/send` (texto/mídia, abrir ou fechar ticket), `/send/linkImage`, `/checkNumber`; token da conexão. Tela `/messages-api`. Depende de `plan.useExternalApi`.

### 12.2 API administrativa — Implementada [M]
- `/api/{plans,companies,helps,partners,invoices,contacts,messagesRange}` com `COMPANY_TOKEN`.

### 12.3 Ponte com o ZapFlow — Implementada [E]
- Copia mensagens para o CRM. Detalhes em [arquitetura.md](arquitetura.md). Só texto/rótulo, sem reenvio, uma empresa.

---

## Planejadas (documentadas em `docs/AUDITORIA.md`, sem código)
Agenda com Google Calendar; catálogo, financeiro operacional e rastreamento (ainda **a decidir**); responder pelo ZapFlow (fase 2 da ponte); atualização de stack.

## Não encontradas
Recuperação de senha; base de conhecimento própria; propostas; catálogo/estoque; financeiro operacional; integração com Google Calendar; departamentos como entidade.
