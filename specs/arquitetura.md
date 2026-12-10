# Arquitetura do AtendeChat Lab

> Levantado por leitura de código em 02/12/2026. Reflete a **cópia local**, que tem muitas alterações ainda não commitadas (ver [memoria.md](memoria.md)). Quando este texto divergir do código, vale o código.

## 1. Visão geral

SaaS multiempresa de atendimento por WhatsApp (e Facebook, Instagram, chat interno). Três aplicações no mesmo repositório:

| Pasta | O que é | Stack | Porta local |
|---|---|---|---|
| `backend/` | API REST, Socket.IO, filas, sessões WhatsApp | Node 20, TypeScript 4, Express 4, Sequelize 5 (`sequelize-typescript`), Bull, PostgreSQL, Redis | 8080 |
| `frontend/` | Painel web | React 16, Create React App, Material-UI 4 (principal) e MUI 5 (parcial) | 3000 |
| `api_oficial/` | Intermediário da WhatsApp Cloud API da Meta (opcional) | NestJS 10, Prisma 5, banco próprio | não roda no ambiente local |

Fora do repositório existe o **ZapFlow** (`C:\Felipe\zapflow`), CRM de terceiros (MIT) usado como referência e ligado por uma ponte (seção 11).

```
navegador ── HTTP/JWT ──> backend ──> PostgreSQL
    └────── Socket.IO ───┘   │  └──> Redis (Bull)
                             ├──> WhatsApp (Baileys)
                             ├──> api_oficial ──> Meta Cloud API
                             ├──> Meta Graph (Facebook/Instagram)
                             ├──> Anthropic / OpenAI / Gemini
                             └──> ZapFlow (ponte, opcional)
```

## 2. Estrutura de diretórios

```
atendechat-lab/
├── CLAUDE.md, specs/            documentação para o Claude
├── docs/AUDITORIA.md            comparação AtendeChat x ZapFlow e plano
├── THIRD_PARTY_NOTICES.md       licença MIT do ZapFlow
├── PROTOTIPO_ATENDECHAT_N1.html protótipo estático da direção visual
├── README.md                    instalação (parte desatualizada)
├── docker-compose.local.yml     só PostgreSQL e Redis
├── backend/
│   ├── src/
│   │   ├── server.ts, app.ts, bootstrap.ts, server-cluster.ts
│   │   ├── routes/              definição de endpoints (routes/api/ = API para integradores)
│   │   ├── controllers/         entrada HTTP, validação, permissão
│   │   ├── services/            regra de negócio, uma pasta por domínio
│   │   ├── models/              entidades Sequelize
│   │   ├── database/            conexão, migrations, seeds
│   │   ├── middleware/          autenticação
│   │   ├── helpers/, utils/     utilitários (inclui secretBox, ForwardToZapflow)
│   │   ├── libs/                socket, wbot (Baileys), fila, cache, API oficial
│   │   ├── jobs/, queues.ts     trabalho em segundo plano
│   │   └── __tests__/unit/      testes unitários
│   ├── config/database.js       usado pelo sequelize-cli
│   ├── scripts/e2e-n1.js        ponta a ponta do agente N1 com simulações
│   ├── docs/meta_integration.md webhooks Facebook/Instagram
│   ├── public/                  mídias servidas em /public
│   └── dist/                    saída do tsc (é o que roda)
├── frontend/src/
│   ├── App.js                   tema global, idioma, whitelabel
│   ├── routes/                  rotas e rota protegida
│   ├── layout/                  casca (NavRail, barra superior, navegação)
│   ├── pages/                   telas
│   ├── components/              componentes e modais
│   ├── context/, hooks/, stores/
│   ├── services/                axios e socket
│   ├── translate/               i18n (pt, en, es, ar, tr)
│   ├── styles/                  tokens.css, animations.css
│   └── utils/, helpers/, errors/, assets/
└── api_oficial/src/
    ├── @core/                   infra (Prisma, Redis, RabbitMQ, Meta, socket), guard, domínio
    └── resources/v1/            companies, whatsapp-oficial, webhook, send-message, templates
```

## 3. Backend

### 3.1 Inicialização
- `server.ts`: sobe o Express, inicia as sessões WhatsApp de todas as empresas ativas, depois as filas, o job de LID, e o Socket.IO. `uncaughtException` e `unhandledRejection` encerram o processo.
- `app.ts`: compressão, JSON até 5 MB (guarda `rawBody` para assinatura da Meta), CORS restrito a `FRONTEND_URL`, `/public` estático, rotas, Sentry e tratamento de erros. Helmet está desativado de propósito (comentário no código). Bull Board em `/admin/queues` quando `BULL_BOARD=true`, com basic auth.

### 3.2 Camadas
`routes → controllers → services → models`. Padrões:
- Um serviço por operação, em pastas por domínio (`TicketServices/UpdateTicketService.ts`). Os domínios novos usam um `index.ts` por pasta (`FunnelService`, `AttendanceService`).
- Erro de negócio: `throw new AppError(mensagem, status)`. `express-async-errors` encaminha para o handler, que devolve `{ error }`.
- Validação com `yup`.
- Empresa sempre de `req.user.companyId`. **Há código antigo que não segue isso**; código novo deve seguir.
- Mensagens ao usuário em português.

### 3.3 Autenticação e autorização
| Mecanismo | Arquivo | Uso |
|---|---|---|
| JWT de acesso (8 h) | `middleware/isAuth.ts` | painel |
| Refresh token (30 d), cookie `jrt` | `AuthServices/RefreshTokenService.ts` | renovação; invalidado por `tokenVersion` |
| Token da conexão WhatsApp | `middleware/tokenAuth.ts` | API externa `/api/messages/*` |
| `COMPANY_TOKEN` | `middleware/isAuthCompany.ts` | API administrativa `/api/*` |
| `ENV_TOKEN` | `middleware/envTokenAuth.ts` | `/public-settings/:key` |
| Super usuário | `middleware/isSuper.ts` | operações globais |
| Permissão por perfil | `middleware/requirePermission.ts` | escrita em conexões, filas, fluxos, campanhas |
| Limite de login | `helpers/loginLimiter.ts` | 8 erros por conta e endereço, 40 por conta, 100 por endereço, a cada 15 min; contadores no Redis |
| Webhooks da Meta | `helpers/metaSignature.ts`, `api_oficial/.../meta-signature.guard.ts` | exige `X-Hub-Signature-256` com `FACEBOOK_APP_SECRET` / `META_APP_SECRET`; sem segredo, só fora de produção |
| Recursos comerciais | `middleware/salesFeature.ts`, `helpers/salesEnabled.ts` | funil, propostas, relatório de vendas e cobrança respondem 404 sem `SALES_FEATURES=true` (frontend: `REACT_APP_SALES_FEATURES`) |
| Dono do registro | `middleware/sameCompany.ts` | rotas que recebem id; recusa registro de outra empresa |

- Resposta **403** faz o frontend tentar o refresh; **401** encerra a sessão.
- Perfis: `admin` e `user`. Permissões finas são colunas de `User` (`showDashboard`, `showContacts`, `showCampaign`, `showFlow`, `allowConnections`, `allowRealTime`, `allTicket`, `allUserChat`, `userClosePendingTicket`, `allowSeeMessagesInPendingTickets`...).
- Recursos por plano são colunas de `Plan` (`useKanban`, `useCampaigns`, `useSchedules`, `useInternalChat`, `useExternalApi`, `useOpenAi`, `useIntegrations`, `useFacebook`, `useInstagram`, `useWhatsappOfficial`, `wavoip`) e limites (`users`, `connections`, `queues`).
- Login respeita horário de trabalho do usuário (`ERR_OUT_OF_HOURS`).
- `secrets`: `config/auth.ts` tem valores padrão se `JWT_SECRET`/`JWT_REFRESH_SECRET` faltarem (risco, ver memoria.md).

### 3.4 Criptografia de chaves
`helpers/secretBox.ts`: AES-256-GCM, formato `enc:v1:...`, chave de `SECRETS_KEY` (ou derivada de `JWT_SECRET`). Chaves de IA e do Portal são guardadas cifradas.

### 3.5 Tempo real (Socket.IO)
- Namespace por empresa: `/<companyId>`. Handshake com `?token=Bearer <jwt>`; o `companyId` do token precisa bater com o namespace. `TOKEN_API_OFICIAL` também é aceito.
- Salas incluem `company-<id>`; o cliente entra na sala do ticket com `joinChatBox`.
- Eventos principais: `company-<id>-ticket`, `-appMessage`, `-contact`, `-whatsapp`, `-whatsappSession`, `-user`, `-chat`, `-queue`, `-campaign`, `company-announcement`, `user:online`/`offline`, `user-birthday`, `contact-birthday`.
- Presença: heartbeat; offline após 30 s sem sinal.

### 3.6 Filas e jobs
Bull sobre Redis (`queues.ts`): `UserMonitor`, `ScheduleMonitor`, `SendSacheduledMessages` (nome com erro de grafia, existente), `CampaignQueue`, `QueueMonitor`, `LidRetryQueue`, `MessageQueue` (limitada por `REDIS_OPT_LIMITER_MAX`/`DURATION`).

Cron: distribuição aleatória de atendimentos (1 min), movimentação de raias do Kanban (1 min), fechamento automático de tickets (1 min), geração de faturas (1 h), sincronização de LID (5 min), aniversários (diário e a cada 15/30 min).

### 3.7 Entrada de mensagem (WhatsApp via Baileys)
`services/WbotServices/wbotMessageListener.ts` (cerca de 5.500 linhas, o arquivo mais crítico). Ordem aproximada, lida em trechos:
1. Filtra, identifica contato (inclui LID) e acha ou cria o ticket (`FindOrCreateTicketService`).
2. Grava a mensagem (`verifyMessage` / `verifyMediaMessage` → `CreateMessageService`).
3. Atualiza `ticket.fromMe`.
4. Trata fora do expediente (conforme `scheduleType`: empresa, conexão ou fila), avaliação (NPS) e LGPD.
5. Campanhas de fluxo e modo IA do ticket.
6. Fluxo parado (FlowBuilder).
7. **Agente N1**: se atender, interrompe o restante.
8. Prompt OpenAI/Gemini da conexão.
9. Integração da conexão (n8n, webhook, Typebot, Dialogflow, SGP, FlowBuilder).
10. Menu de filas e chatbot (`verifyQueue`).

A API oficial segue caminho próprio (`services/WhatsAppOficial/`), assim como Facebook/Instagram (`services/FacebookServices/`).

### 3.8 API
Lista por domínio (verbos e caminhos completos em `src/routes/*.ts`):

| Domínio | Prefixos |
|---|---|
| Autenticação | `/auth/signup`, `/login`, `/refresh_token`, `/logout`, `/me`, `/validate-cnpj` |
| Atendimento | `/tickets`, `/messages`, `/ticket-notes`, `/ticket-tags`, `/ticketFinalizationReasons`, `/ticketreport` |
| Contatos | `/contacts`, `/contactTags`, `/tags`, `/contact-lists`, `/contact-list-items`, `/files` |
| Operação | `/queue`, `/queue-options`, `/users`, `/whatsapp`, `/whatsappsession`, `/chatbot`, `/quick-messages`, `/schedules`, `/schedules-message` |
| Automação | `/flowbuilder`, `/flowcampaign`, `/flowdefault`, `/queueIntegration`, `/prompt`, `/n1-agent`, `/preset-webhooks` |
| Campanhas | `/campaigns`, `/campaign-settings` |
| Gestão | `/dashboard`, `/usersMoments`, `/contacts-report`, `/announcements`, `/helps`, `/birthdays`, `/call` |
| CRM novo | `/funnel/*`, `/proposals*`, `/attendance/*` |
| Painel de automações | `/automations/overview` |
| Atividade e IA no Dashboard | `GET /attendance/overview` (admin ou `showDashboard`) |
| Regras de cobrança | `PUT /invoices/:id`, `POST|PUT /companies` e `POST /subscription/create/webhook`: só super administrador. Avisos de pagamento são confirmados no provedor antes de valer; o Stripe leva a fatura em `client_reference_id`. |
| Permissões de usuários e configurações | `helpers/access.ts`: cada um edita só os campos pessoais; admin edita a equipe; só super mexe em super e em `/setting/:key` e `/settings/privateFile`. `companySettings` aceita só colunas do modelo e só admin grava. Chaves secretas só para admin. Pastas de upload só com letras, números, `_` e `-`. |
| Plataforma | `/companies`, `/plans`, `/invoices`, `/subscription/*`, `/settings`, `/companySettings`, `/version` |
| Externas | `/api/messages/send`, `/send/linkImage`, `/checkNumber`; `/api/{plans,companies,...}`; `/webhook` (Meta) |
| Chat interno | `/chats/*` |
| Kanban | `/ticket/kanban`, `/tag/kanban`, `/company-kanban/lane-order` |

Endpoints criados em 11–12/2026:
- `GET /funnel`, `POST|PUT|DELETE /funnel/deals[...]`, `PUT /funnel/deals/:id/move`, `GET /funnel/deals/:id/history`, `PUT /funnel/stages` (admin).
- `GET|POST /proposals`, `PUT|DELETE /proposals/:id`, `POST /proposals/:id/{duplicate,send}`, `PUT /proposals/:id/status`. Mesma regra de acesso do funil.
- `GET /attendance/awaiting`, `POST /attendance/tickets/:ticketId/suggestion`, `GET /attendance/contacts/:contactId/timeline`.

## 4. Banco de dados

PostgreSQL. Cerca de 70 modelos e 332 migrations (`src/database/migrations`). Quase tudo tem `companyId`.

| Grupo | Entidades |
|---|---|
| Plataforma | Company, Plan, Subscriptions, Invoices, Partner, Setting, CompaniesSettings, Versions, Help, Announcement(+Ack) |
| Pessoas | User, UserQueue, UserRating, ContactWallet |
| Contatos | Contact, ContactCustomField, ContactTag, Tag (`kanban` marca raia), WhatsappLidMap, ContactList(+Item), BirthdaySettings |
| Atendimento | Ticket, Message, TicketNote, TicketTag, TicketTraking, LogTicket, TicketFinalizationReason, QuickMessage(+Component) |
| Canais e filas | Whatsapp, Baileys, Queue, QueueOption, QueueStates, WhatsappQueue, Chatbot, DialogChatBots |
| Automação | FlowBuilder, FlowCampaign, FlowDefault, FlowImg/Audio/Doc, QueueIntegrations, Integrations, Prompt, N1Agent, Webhook, PresetWebhook |
| Disparo | Campaign, CampaignSetting, CampaignShipping, Schedule, ScheduledMessages(+Envio), Files(+Options) |
| Chat interno | Chat, ChatUser, ChatMessage |
| Funil | FunnelStage, Deal, DealHistory |
| Propostas | Proposal |
| Outros | CallHistory, ApiUsages, MessageApi, CompanyKanbanConfig |

Pontos de atenção:
- `Ticket.status`: `pending`, `open`, `closed`, `group`, `chatbot`, `nps`, `lgpd`.
- `Ticket.n1Status`: `active`, `handed_off` ou nulo.
- `Ticket.priority` (padrão `normal`) e `Ticket.supportStatus` (nulo quando não há): ver `helpers/support.ts`.
- `Ticket.categoryId`: motivo em `TicketFinalizationReasons` (`SET NULL`).
- `Message.isPrivate` = nota interna. O `wid` de nota vira `PVT<id>`.
- `CreateMessageService` faz `upsert`; chamar duas vezes com o mesmo `wid` pode criar duas linhas.
- `Deals.stageId` usa `RESTRICT`: etapa com negócio não pode ser removida.

### Migrations
O banco registra nomes `.js`. No ambiente local, rodar sobre o compilado:
```
npx sequelize db:migrate --migrations-path dist/database/migrations --models-path dist/models
```
`npm test` tem `pretest` que migra e `posttest` que **desfaz todas as migrations**: nunca rodar contra banco com dados. Para testes unitários, chamar `npx jest src/__tests__/unit --coverage=false`.

## 5. Frontend

### 5.1 Inicialização e estado
- `index.js` → `App.js`: tema MUI v4, tokens, idioma, whitelabel (nome, cores, logos via `/public-settings`), React Query, `ActiveMenuProvider`.
- `routes/index.js`: `AuthProvider` → `TicketsContextProvider` → `WhatsAppsProvider` → `LoggedInLayout`. `routes/Route.js` protege rotas e redireciona empresa vencida para `/financeiro-aberto` (a empresa 1 nunca vence).
- Estado: Context (Auth, Tickets, WhatsApps, QueuesSelected, resposta/edição/encaminhamento), hooks por recurso, `useReducer` local, Zustand em `stores/`.
- API: `services/api.js` (axios, `withCredentials`) e `openApi`. Interceptadores registrados em `hooks/useAuth.js`; token em `localStorage`.
- Socket: `services/SocketWorker.js`, singleton exposto como `socket` no `AuthContext`.
- Configuração: `config.js` lê `window.ENV` (Docker) ou `process.env`.
- i18n: `translate/` com i18next; padrão `pt`. Muitos textos novos e antigos estão fixos em português.

### 5.2 Rotas
`/login`, `/signup`, `/` (Dashboard), `/tickets/:ticketId?`, `/funil`, `/Kanban`, `/TagsKanban`, `/chats/:id?`, `/contacts`, `/contacts/import`, `/tags`, `/quick-messages`, `/schedules`, `/campaigns`, `/campaign/:campaignId/report`, `/campaigns-config`, `/contact-lists[...]`, `/phrase-lists`, `/flowbuilders`, `/flowbuilder/:id?`, `/files`, `/reports`, `/moments`, `/wallets`, `/connections`, `/allConnections`, `/queues`, `/users`, `/queue-integration`, `/prompts`, `/n1-agent`, `/messages-api`, `/birthday-settings`, `/settings`, `/financeiro`, `/financeiro-aberto`, `/plan-checkout-providers`, `/companies[...]`, `/announcements`, `/helps`, `/call-historicals`, `/todolist`.

## 6. api_oficial
NestJS com Swagger em `/swagger`, `ValidationPipe` estrito, guard por `TOKEN_ADMIN`. Modelos Prisma: `company`, `whatsappOficial`, `sendMessageWhatsApp`. Recebe webhooks da Meta e fala com o backend por Socket.IO/HTTP (`URL_BACKEND_MULT100`). Redis; RabbitMQ opcional. **Não foi analisada em profundidade nem executada.**

## 7. Dependências e responsabilidades

Backend (principais):

| Pacote | Para quê |
|---|---|
| `baileys` (fork `github:renatoiub/WSocket`) | WhatsApp não oficial |
| `express`, `cors`, `body-parser`, `compression`, `cookie-parser`, `multer` | HTTP e upload |
| `sequelize`, `sequelize-typescript`, `pg` | banco |
| `bull`, `ioredis`, `cron`, `node-cron`, `async-mutex` | filas e agendamento |
| `socket.io` | tempo real |
| `jsonwebtoken`, `bcryptjs`, `basic-auth` | autenticação |
| `@anthropic-ai/sdk`, `openai`, `@google/generative-ai`, `@google-cloud/dialogflow` | IA |
| `microsoft-cognitiveservices-speech-sdk`, `fluent-ffmpeg` | voz e mídia |
| `stripe`, `mercadopago`, `gn-api-sdk-typescript` | pagamentos |
| `nodemailer` | e-mail |
| `puppeteer-core`, `pdf-parse`, `mammoth`, `xlsx`, `link-preview-js`, `jimp` | documentos e mídia |
| `pino`, `winston`, `@sentry/node` | log e erros |
| `yup`, `lodash`, `moment`, `date-fns` | utilitários |

Frontend (principais):

| Pacote | Para quê |
|---|---|
| `react` 16, `react-router-dom` 5, `react-scripts` 5 | base |
| `@material-ui/*` 4, `@mui/*` 5 | componentes |
| `axios`, `socket.io-client`, `react-query` | dados |
| `formik`, `yup` | formulários |
| `chart.js` 3, `react-chartjs-2`, `recharts` | gráficos |
| `react-beautiful-dnd`, `react-trello` | arrastar (Kanban) |
| `@xyflow/react`, `react-flow-renderer`, `reactflow` | FlowBuilder |
| `i18next` | idiomas |
| `react-toastify`, `react-hot-toast` | avisos |
| `emoji-mart`, `mic-recorder-to-mp3`, `compressorjs`, `html2pdf.js`, `xlsx` | chat, mídia, exportação |

## 8. Variáveis de ambiente (somente nomes)

Backend: `NODE_ENV PORT PROXY_PORT BACKEND_URL FRONTEND_URL DB_DIALECT DB_HOST DB_PORT DB_USER DB_PASS DB_NAME DB_POOL_* JWT_SECRET JWT_REFRESH_SECRET SECRETS_KEY SEED_ADMIN_EMAIL SEED_ADMIN_PASSWORD REDIS_URI REDIS_URI_ACK REDIS_SECRET_KEY REDIS_OPT_LIMITER_* SOCKET_ADMIN USER_LIMIT CONNECTIONS_LIMIT CLOSED_SEND_BY_ME VERIFY_TOKEN FACEBOOK_APP_ID FACEBOOK_APP_SECRET USE_WHATSAPP_OFICIAL URL_API_OFICIAL TOKEN_API_OFICIAL TRANSCRIBE_URL TRANSCRIBE_API_KEY STRIPE_* MP_* ASAAS_TOKEN GERENCIANET_* MAIL_* SENTRY_DSN BULL_BOARD BULL_USER BULL_PASS ENV_TOKEN COMPANY_TOKEN MASTER_KEY DEMO SGP_API_URL SALES_FEATURES TRUST_PROXY TIMEOUT_TO_IMPORT_MESSAGE WAVOIP_* ZAPFLOW_BRIDGE_URL ZAPFLOW_BRIDGE_SECRET ZAPFLOW_BRIDGE_COMPANY_ID`

Frontend: `REACT_APP_BACKEND_URL REACT_APP_NAME_SYSTEM REACT_APP_NUMBER_SUPPORT REACT_APP_FACEBOOK_APP_ID REACT_APP_REQUIRE_BUSINESS_MANAGEMENT REACT_APP_SALES_FEATURES REACT_APP_ZAPFLOW_URL`

api_oficial: `META_APP_SECRET NODE_ENV PORT API_URL DATABASE_LINK TOKEN_ADMIN URL_BACKEND_MULT100 REDIS_URI RABBITMQ_ENABLED_GLOBAL RABBITMQ_URL`

`.env` está no `.gitignore`. Nunca registrar valores em documento, log ou commit.

## 9. Scripts

| Pasta | Comando | Efeito |
|---|---|---|
| backend | `npm run build` | `tsc` |
| | `npm run dev:server` | ts-node-dev |
| | `npm start` | nodemon em `dist/` |
| | `npm run db:migrate` / `db:seed` | migrations e seeds (ver seção 4) |
| | `npm test` | **desfaz migrations ao final** |
| | `npm run lint` | ESLint |
| | `node scripts/e2e-n1.js` | ponta a ponta do N1 com simulações |
| frontend | `npm start`, `npm run build`, `npm run winBuild` | dev e build |
| api_oficial | `npm run start:dev`, `build`, `test`, `lint` | Nest |

## 10. Ambiente local (esta máquina)

| Container | Imagem | Observação |
|---|---|---|
| `salushchat-postgres`, `salushchat-redis` | postgres:15, redis:7 | `docker-compose.local.yml` |
| `atendechat-backend` | node:20 | roda `node dist/server.js`, pasta montada em `/app` |
| `atendechat-frontend` | node:20 | `react-scripts start`, recarrega sozinho |
| `zapflow` | node:24 | compose em `C:\Felipe\zapflow`, só `127.0.0.1:4180` |

Os containers do AtendeChat foram criados à mão (não há compose para eles no repositório). `node_modules` fica em volumes.

- Alterou o backend: `docker exec atendechat-backend npx tsc` e depois `docker restart atendechat-backend`.
- O `tsc` mostra **8 erros preexistentes** (cache, `mime.lookup`, `express-serve-static-core`) e mesmo assim gera `dist/`.
- Build de produção do frontend para conferência: dentro do container, `BUILD_PATH=/tmp/build-check CI=false npx react-scripts build`.
- Docker Desktop costuma estar desligado no início da sessão.
- Shell: PowerShell não enxerga `git`; o Git Bash enxerga.

## 11. Integrações

| Integração | Onde | Estado conhecido |
|---|---|---|
| WhatsApp Baileys | `libs/wbot.ts`, `services/WbotServices` | principal; não testado nesta fase (sem número conectado) |
| WhatsApp oficial | `api_oficial/`, `services/WhatsAppOficial` | não testado |
| Facebook / Instagram | `services/FacebookServices` | não testado |
| OpenAI / Gemini | prompts por conexão, fila e fluxo | não testado |
| Claude (Agente N1) | `services/N1AgentService` | testes unitários passam; sem chave real no ambiente |
| Portal da Equipe (base e chamados) | `portalClient.ts` | usado pelo N1 quando configurado |
| n8n, webhook, Typebot, Dialogflow, SGP | `QueueIntegrations` | não testado |
| Stripe, Mercado Pago, Asaas, Efí | `subScriptionRoutes` e serviços | não testado |
| Wavoip (chamadas) | `/call` | não testado |
| ZapFlow (ponte) | `helpers/ForwardToZapflow.ts` | testado localmente em 02/12/2026 |

### Ponte com o ZapFlow
- `CreateMessageService` chama `ForwardToZapflow` após emitir o evento. Só age com as três variáveis `ZAPFLOW_BRIDGE_*` e para a empresa configurada.
- Ignora notas internas, grupos, canais que não sejam WhatsApp, números LID e mensagens importadas. Mídia vira rótulo (`[Áudio]`). Roda em segundo plano, sem reenvio.
- Do lado ZapFlow: `POST /api/atendechat/webhook` com cabeçalho `x-webhook-secret`; só grava, não responde.

## 12. Testes existentes
- `backend/src/__tests__/unit`: `aiShared`, `n1Core`, `secretBox` (18 testes passando em 02/12/2026).
- `backend/scripts/e2e-n1.js`.
- Frontend sem testes próprios.

## 13. Responsabilidade por módulo

| Módulo | Backend (`src/`) | Frontend (`src/`) |
|---|---|---|
| Atendimento | `services/{TicketServices,MessageServices,TicketNoteService,AttendanceService}` | `pages/Tickets`, `components/Ticket*`, `Message*` |
| Contatos e CRM | `services/{ContactServices,TagServices,FunnelService,CompanyKanbanService}` | `pages/{Contacts,Tags,Kanban,TagsKanban,Funnel,Wallets}` |
| Canais | `libs/wbot.ts`, `services/{WbotServices,WhatsappService,WhatsAppOficial,FacebookServices,CallService}` | `pages/{Connections,AllConnections,CallHistoricals}` |
| Filas e chatbot | `services/{QueueService,QueueOptionService,ChatBotServices,UserQueueServices}` | `pages/Queues`, `components/ChatBots` |
| Automação e IA | `services/{FlowBuilderService,WebhookService,FlowCampaignService,FlowDefaultService,QueueIntegrationServices,TypebotServices,IntegrationsServices,N1AgentService,PromptServices}` | `pages/{FlowBuilder*,QueueIntegration,Prompts,N1Agent,CampaignsPhrase}` |
| Disparos | `services/{CampaignService,ContactListService,ScheduleServices,ScheduledMessagesService,BirthdayService}`, `queues.ts` | `pages/{Campaigns*,ContactList*,Schedules}` |
| Indicadores | `services/{ReportService,Statistics}` | `pages/{Dashboard,Reports,Moments,RelatorioVendas}` |
| Plataforma | `services/{CompanyService,PlanService,InvoicesService,SettingServices,UserServices,AuthServices,AnnouncementService,HelpServices,PartnerServices}` | `pages/{Companies,Users,Settings,Financeiro,Signup,Login}` |
| Chat interno | `services/{ChatService,ChatServices}` | `pages/Chat` |

## 14. Relacionamentos principais
- `Company` 1:N `User`, `Contact`, `Ticket`, `Message`, `Queue`, `Whatsapp`, `Setting`, `Invoices`; N:1 `Plan`.
- `User` N:N `Queue` (`UserQueue`); `Whatsapp` N:N `Queue` (`WhatsappQueue`).
- `Contact` 1:N `Ticket`, `ContactCustomField`, `Schedule`; N:N `Tag` (`ContactTag`); 1:1 `WhatsappLidMap`; N:N `User` (`ContactWallet`).
- `Ticket` N:1 `Contact`, `User`, `Queue`, `Whatsapp`; 1:N `Message`; N:N `Tag` (`TicketTag`).
- `Message` N:1 `Ticket`, `Contact`, `TicketTraking`; autorrelação `quotedMsg`.
- `Queue` 1:N `Chatbot` (árvore por `chatbotId`), `QueueOption`.
- `Campaign` N:1 `ContactList`, `Whatsapp`; 1:N `CampaignShipping`.
- `Chat` 1:N `ChatUser`, `ChatMessage`.
- `Contact` 1:N `Deal`; `FunnelStage` 1:N `Deal`; `Deal` 1:N `DealHistory`. `Contact` 1:N `Proposal`; `Proposal` N:1 `Deal` (opcional, `SET NULL`).

## 15. Estado no frontend

| Estado | Onde |
|---|---|
| Sessão, usuário, socket | `context/Auth` + `hooks/useAuth.js` |
| Ticket atual e aba | `context/Tickets` |
| Filas selecionadas | `context/QueuesSelected` |
| Responder, editar, encaminhar | `context/{ReplyingMessage,EditingMessage,ForwarMessage}` |
| Conexões WhatsApp | `context/WhatsApp` |
| Tema, logos, nome | `layout/themeContext.js` + `App.js` |
| Editor de fluxo | `stores/useNodeStorage.js` |
| Listas por tela | `useReducer`/`useState` + eventos de socket |
| Persistência no navegador | `localStorage`: token, tema, idioma, volume, cores, foto, tarefas |

Comunicação entre componentes distantes também usa eventos de `window` (`insertQuickMessage`).

## 16. Erros, logs e monitoramento
- Backend: `AppError` → `{ error }` com status; demais erros → 500 genérico.
- Log: `utils/logger.ts` (pino); também `console.log` em grande volume e `winston` entre as dependências. `helpers/addLogs.ts` existe.
- Sentry quando `SENTRY_DSN` definido. Bull Board opcional.
- Frontend: `errors/toastError.js`, `utils/logger.js`. Sem monitoramento no cliente encontrado.
- Não há métricas, health check dedicado nem alertas no repositório (`GET /version` responde sem login).

## 17. Estratégias de segurança presentes
JWT curto com refresh em cookie; `tokenVersion`; senhas com bcrypt; chaves de API cifradas (AES-256-GCM); CORS restrito no backend; namespace de socket validado por empresa; assinatura Meta no webhook Facebook quando configurada; rate limit nas filas de envio (não foi encontrado rate limit HTTP). Riscos conhecidos em [memoria.md](memoria.md), seção 8.

## 18. Limitações arquiteturais
- Sessões do WhatsApp vivem no processo do backend: escalar horizontalmente exige cuidado (há `server-cluster.ts`, **não analisado**).
- Lógica de entrada concentrada em um arquivo muito grande e duplicada em caminhos separados (Baileys, oficial, Meta).
- Muitas consultas por empresa em cron, em laço.
- Mídias em disco local (`public/`), sem armazenamento externo observado.
- Duas bibliotecas MUI e três de fluxo no frontend.
