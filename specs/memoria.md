# Memória do projeto

Atualizada em 02/12/2026. Complementa [arquitetura.md](arquitetura.md), [funcionalidades.md](funcionalidades.md) e [interface.md](interface.md).

## 1. Contexto e objetivo
- AtendeChat: SaaS multiempresa de atendimento por WhatsApp, Facebook, Instagram e chat interno (README; "software proprietário").
- Este repositório é o **laboratório** (`atendechat-lab`).
- Objetivo declarado pelo dono em 02/12: transformá-lo em plataforma profissional de atendimento, gestão de conversas e automação, usando o ZapFlow como referência, com identidade própria.
- Confirmado pelo dono em 02/12/2026: este código **não está em produção**, é só laboratório.
- A confirmar: quando e como será publicado, e para quantos usuários.

## 2. Estado atual
- App rodando localmente em containers; banco com dados de teste.
- Grande volume de trabalho **local e não commitado** (seção 9).
- Build de produção do frontend e 18 testes unitários passando em 02/12.
- A missão de transformação foi **retomada** em 02/12 (pedido "continue"), após a documentação.

## 3. Principais módulos
Atendimento, canais, contatos e funil, filas e chatbot, automação e IA, disparos, indicadores, chat interno, plataforma SaaS, API externa. Inventário em [funcionalidades.md](funcionalidades.md).

## 4. Decisões identificadas

### Técnicas (vistas no código ou no histórico)
- Camadas rota → controller → serviço → modelo; `AppError`; `yup`.
- Chaves de API cifradas no banco (commit `e047ce2`).
- Agente N1 separado em núcleo testável (`n1Core`) e integração (`n1Service`).
- Helmet desativado por CSP customizada (comentário em `app.ts`).
- Redesign sem trocar de biblioteca de UI nem migrar React.
- Funil em tabelas próprias, separado das tags do Kanban, porque negócio sobrevive ao atendimento.
- "Sem resposta" calculado pelas mensagens, não por `Ticket.fromMe`.

### Funcionais
- Filas fazem o papel de departamentos.
- N1 tem prioridade sobre menus e robôs; fluxos em andamento têm prioridade sobre o N1.
- Sugestão de IA nunca envia sozinha.
- Ponte com ZapFlow só grava; quem conversa é o AtendeChat.

### De interface
- Protótipo N1 como base; cor primária por empresa; navegação em rail; fonte única de navegação.

## 5. Registro de decisões
Decisões aprovadas pelo dono. **Não substituir sem perguntar.** Acrescentar no fim; nunca apagar.

| # | Data | Decisão | Origem |
|---|---|---|---|
| D1 | 11/2026 | Mudar totalmente a UX, seguindo o protótipo N1, começando por casca e Atendimentos | resposta do dono |
| D2 | 11/2026 | Redesenhar o Dashboard em seguida | pedido |
| D3 | 02/12/2026 | Ligar ao ZapFlow por ponte, com o AtendeChat como chat | "Sim, fazer a ponte" |
| D4 | 02/12/2026 | Trazer do ZapFlow o necessário, inclusive a UX; começar pelo Funil | pedido |
| D5 | 02/12/2026 | Missão de transformação: auditar, planejar e implementar de verdade | missão |
| D6 | 02/12/2026 | Preservar funcionalidades, integrações e dados; não recriar nem trocar stack sem necessidade | missão |
| D7 | 02/12/2026 | Sem dados fictícios nem recursos só visuais; pendências identificadas como tal | missão |
| D8 | 02/12/2026 | Respeitar a licença MIT do ZapFlow | missão |
| D9 | 02/12/2026 | Criar a documentação antes de continuar, sem alterar arquivos existentes | pedido |
| D10 | 02/12/2026 | Fazer o módulo de Propostas ligado ao funil | "continue" após a pergunta "Começo o módulo de Propostas, ligado ao funil?" |
| D11 | 02/12/2026 | Fazer o painel de automações, organizando o que já existe | "Sim, automações" |
| D12 | 02/12/2026 | Corrigir as falhas de segurança | "Corrigir segurança" |
| D13 | 03/12/2026 | Revisar permissões de usuários e configurações | "Sim, revisar" |
| D14 | 03/12/2026 | Nova direção visual "senha de balcão", **substituindo o protótipo N1 (D1) como base**; aplicar primeiro em Atendimentos e só levar às demais telas depois de aprovada | "A, senha de balcão" |
| D15 | 03/12/2026 | **Hybrid Premium** é a identidade global (claro e escuro). Substitui o visual de D14, preservando o fluxo e as funções da senha de balcão em Atendimentos. Evoluir sobre a arquitetura atual, sem reconstruir | pedido e resposta do dono |
| D16 | 03/12/2026 | 21st.dev só como referência; código escrito no Material-UI atual, sem Tailwind/shadcn | resposta do dono |
| D17 | 03/12/2026 | Redesenhar só o que existe. Recuperar senha, OTP, onboarding e prioridade de atendimento ficam pendentes | resposta do dono |
| D18 | 03/12/2026 | `#7167F8` é a cor primária padrão; cada empresa continua podendo trocar | resposta do dono |
| D19 | 03/12/2026 | Aplicar o protótipo `PROTOTIPO_HYBRID_V2.html` ("Pista ao vivo"): barra flutuante, fundo com halo, `Ctrl K`, Pista ao vivo e painéis arredondados. Em etapas: Atendimentos, depois Dashboard, depois demais telas | "Sim, aplicar" |
| D20 | 03/12/2026 | Criar usuário de teste no laboratório para conferir as telas | "Sim, pode criar" |
| D21 | 03/12/2026 | Topo de Atendimentos compacto; o bloco numérico "15 d" sai e dá lugar a foto e frase. Substitui a forma da senha (D14/D15), mantendo a informação de espera | pedido do dono, com print |
| D22 | 07/12/2026 | Fechar as falhas de segurança abertas | "Sim, fechar falhas" |
| D23 | 08/12/2026 | O AtendeChat é de **suporte**, não de vendas. Funil, propostas, ponte ZapFlow, venda na finalização, relatório de vendas e financeiro ficam desligados (`SALES_FEATURES`), com código e dados preservados. **Substitui D3, D4 e D10** e a parte de CRM de D5 | "Aprovo, comece" |
| D24 | 08/12/2026 | Integrar ao Portal da Equipe por moldura em modo embutido, com SSO real e API; projetos continuam separados (`docs/PROPOSTA_INTEGRACAO_PORTAL.md`) | "Aprovo, comece" |
| D25 | 08/12/2026 | Portal é dono de segmentos, clientes, sistemas, módulos, categorias e do chamado técnico; AtendeChat mantém cópia e abre e acompanha o chamado | "Aprovo, comece" |
| D26 | 08/12/2026 | Implementar prioridade de atendimento (substitui a pendência de D17); no modo embutido vale o visual do Portal (muda D15, D18 e D19 só nesse modo) | "Aprovo, comece" |
| D27 | 08/12/2026 | Não duplicar o que é do Portal: o AtendeChat consome por integração. Não remover o que existe sem validação; independência preservada | texto do dono |
| D28 | 08/12/2026 | Categorias e motivos de contato **ficam no AtendeChat** (muda a D25 nesse ponto; o resto da D25 vale) | "Ficam no AtendeChat" |

Convenções de trabalho: commit, push e deploy só quando pedidos; o dono faz o próprio login; português; modo "caveman" ativo na sessão de 02/12 até o dono desligar.

## 6. Integrações existentes
WhatsApp (Baileys e oficial), Facebook, Instagram, Anthropic, OpenAI, Gemini, Dialogflow, Azure Speech, n8n/webhook, Typebot, SGP, Portal da Equipe, Efí, Stripe, Mercado Pago, Asaas, Wavoip, transcrição externa, SMTP, Sentry, ZapFlow. Só a ponte ZapFlow foi executada de ponta a ponta.

## 7. Dependências importantes
`baileys` (fork `github:renatoiub/WSocket`), Sequelize 5, Express 4, Bull/Redis, Socket.IO 4, React 16, CRA 5, MUI 4/5. Vulnerabilidades de dependências: **não avaliadas** (`npm audit` não foi executado).

## 8. Problemas encontrados, riscos e atenção
Registrados, **não corrigidos** durante a documentação.

### Segurança
- **S1. Corrigido em 02/12.** Os avisos de pagamento agora consultam o provedor, conferem o valor e baixam cada fatura uma vez só (`services/BillingService`).
- **S2. Corrigido em 02/12.** `POST /subscription/create/webhook` exige super administrador.
- **S3. Corrigido para produção.** Sem `JWT_SECRET`/`JWT_REFRESH_SECRET` o backend não sobe com `NODE_ENV=production`; fora dela os segredos de exemplo continuam.
- **S4.** `envTokenAuth`: sem `ENV_TOKEN`, requisição sem token passa. Hoje só `/public-settings`, com lista fechada de chaves.
- **S5. Corrigido em 07/12.** Relatório de atendimentos, busca de mensagem, intervalo de mensagens e carteiras de contatos usam parâmetros ou números convertidos. Resta `queues.ts`, que só interpola valores internos.
- **S6. Corrigido em 07/12.** Socket recusa token vencido; a tela renova o token e reconecta (`SocketWorker.js`).
- **S7. Parcial (07/12).** `/public` continua sem login, mas arquivo enviado não roda como página (`nosniff` e CSP `sandbox`, exceto PDF). Exigir login depende de decisão: `<img>` da tela e a Meta buscam essas URLs sem token.
- **S8. Corrigido em 08/12.** `POST /version` só super administrador; o aviso de nova versão só grava para ele.
- **S9. Corrigido em 07/12, não testado em execução.** `api_oficial` só libera CORS para origens em `CORS_ORIGIN`.
- **S10. Corrigido em 07/12** no README. As credenciais do seed continuam no código e em `.env.example` (repositório público): trocar antes de publicar.
- **S11. Corrigido em 02/12.** Sem `BULL_USER`/`BULL_PASS`, o painel de filas recusa acesso.
- **S12. Parcial.** Os avisos de pagamento deixaram de registrar o corpo; outros registros continuam.
- **Também corrigidos em 02/12 (não estavam na lista):** cadastro público aceitava `companyId` e criava usuário admin em empresa existente; qualquer usuário logado marcava fatura como paga (`PUT /invoices/:id`), criava empresa ou mudava o vencimento da própria; o checkout cobrava o valor enviado pelo navegador; `GET /invoices/:id` sempre falhava.
- **Revisão de permissões (03/12), corrigido:** injeção de SQL em `companySettings` (leitura e escrita, qualquer usuário logado); qualquer usuário editava os outros e podia se tornar admin; `GET|PUT /setting/:key` lia e gravava chaves de qualquer empresa; chaves de cobrança visíveis a atendentes; `/users/list` de outra empresa; presença, largura e foto de outros; upload gravava fora de `public`; admin comum podia excluir o super. Regras em `backend/src/helpers/access.ts`. Não verificado com usuário comum logado. Em 03/12 o dono informou ter conferido em outro navegador, sem detalhar quais telas.
- **Permissões e isolamento (07/12), corrigido:** `GET /whatsapp/all` e `/whatsapp-admin/:id` entregavam conexões de todas as empresas a qualquer usuário; planos, ajuda e avisos podiam ser gravados por qualquer um; registros de outra empresa abriam pelo id (campanhas, listas, respostas rápidas, chats, filas, chatbot, etiquetas, notas, mensagens, arquivos). Regras em `middleware/requirePermission.ts` (super, admin, `allowConnections`, `showCampaign`, `showFlow`) e `middleware/sameCompany.ts`. Rota nova com id deve usar `owns`.
- **Testado:** unidade (50) e, com o admin de teste, login, listas, relatório com filtros, socket e abertura de conversa. **Não testado:** atendente comum no navegador, segunda empresa real (o laboratório tem uma só), envio de mensagem, upload e telas de conexões, campanhas e fluxos gravando.
- **Corrigido em 08/12, crítico:** sem `MASTER_KEY` configurada, login sem o campo senha era aceito para qualquer e-mail. `AuthUserService` agora exige senha; teste em `login.spec.ts`. A falha está no código publicado no GitHub.
- **Corrigido em 08/12:** cabeçalho `frame-ancestors 'self'` no frontend (`setupProxy.js`, `server.js`); cookie `jrt` com `SameSite=Lax` e `Secure` quando `BACKEND_URL` é HTTPS; removido o evento `company-<id>-auth`, que levava um token à empresa inteira.
- **Corrigido em 08/12 (achados na comparação com o ZapFlow):** texto de mensagem do cliente rodava como HTML na busca da conversa (`components/HighlightedText`; também a pré-visualização de aniversário e a localização); webhooks da Meta aceitavam chamada sem assinatura (`helpers/metaSignature.ts` e, na `api_oficial`, `meta-signature.guard.ts`; sem segredo só passa fora de produção); login sem limite de tentativas (`helpers/loginLimiter.ts`).
- **Ainda aberto:** S4, S7 (login nas mídias), S8, S12. Visto de passagem e não alterado: o roteador de motivos de finalização aplica `isAuth` a tudo que vem depois dele; as rotas de contatos, tickets e da API externa não foram revisadas uma a uma.
- **Teste geral (07/12):** admin e atendente por API (leituras e gravações), atendente barrado no que é de admin, segunda empresa tentando ler e alterar a primeira (104 tentativas), socket com token válido, vencido e de outra empresa, e telas no navegador. A prova de invasão achou e foram corrigidos: bloquear contato, histórico de conversa, carteira de contato, abrir conversa e agendar para contato de outra empresa. Isso substitui o "Não testado" acima para atendente e segunda empresa.
- **Falhas antigas achadas e não corrigidas:** `POST /chatbot` descarta `queueId` e cria opção solta; histórico de chamadas responde 403 sem o serviço Wavoip configurado.
- **Dados de teste que ficaram no laboratório:** empresa 2 "Empresa de Teste 2", usuários `teste.atendente@atendechat.test` e `teste.empresa2@atendechat.test` (senhas só no `backend/.env`) e registros "Teste" na empresa 1 (filas, etiquetas, campanha cancelada, fluxos, propostas, chat, agendamento de 2030). Cópia do banco anterior aos testes só na pasta temporária da sessão. Excluir depende do dono.

### Técnicos
- `wbotMessageListener.ts` com cerca de 5.500 linhas: mudança ali tem alto risco de efeito colateral.
- Muito log de depuração, inclusive de dados de requisição.
- 8 erros de tipo preexistentes no backend.
- Cobertura de testes mínima.
- `frontend/Dockerfile` usa Node 14 e `nginx/nginx.conf`, ausente no repositório.
- `frontend/server.js` usa a porta 3005.
- Arquivos sem uso: `Dashboard/index_old.js`, `Financeiro/index_.js`, `layout/MainListItems.js`.
- README parcialmente desatualizado.
- `Ticket.handleQuickMessageSelect` usa formato de evento diferente do ouvinte.
- `useAuth` registra interceptadores a cada render.
- `uncaughtException`/`unhandledRejection` derrubam o processo.

### Limitações de produto
Sem recuperação de senha; sem base de conhecimento própria; tarefas só no navegador; textos fora do i18n.

Corrigido em 02/12: perda de campos personalizados pelo Kanban. O serviço `UpdateContactService` continua apagando todo campo ausente da lista: **quem enviar `extraInfo` deve enviar todos**.

## 9. Trabalho commitado localmente
Em 04/12/2026 o trabalho abaixo foi salvo em commit no ramo `redesign-e-seguranca` e **enviado ao GitHub** (até `bfda1d1`). O `main` não mudou. O repositório é **público**: o dono foi avisado e decidiu enviar. No remoto também existem os ramos `feat/agente-n1-v5` e `feature/atendechat-v2-foundation`, não analisados.
- Casca, tema e tokens; Atendimentos, Dashboard e Login redesenhados; cabeçalhos compartilhados.
- Ponte ZapFlow (backend e menu).
- Funil (migration `20261202000000-create-funnel`, API, tela).
- Sem resposta, sugestão por IA, linha do tempo.
- Rotas fechadas: relatórios do dashboard, `/invoices/list`, `POST /version`; SQL dos relatórios parametrizado.
- `docs/AUDITORIA.md`, `THIRD_PARTY_NOTICES.md`, `CLAUDE.md`, `specs/`.

No `C:\Felipe\zapflow` (sem commit e sem permissão de escrita na origem): endpoint da ponte, segredo no webhook genérico, assinatura obrigatória no da Meta, `HOST` padrão local, compose.

Ambiente: migration aplicada; `dist` recompilado; dados fictícios de teste (filas, conexão "Loja Aurora", 5 contatos, 2 tags, negócios "Teste A" e "Teste B"; propostas "Teste A", "Proposta de teste" (aceita; o canal de envio foi acertado direto no banco) e sua cópia); conta admin do ZapFlow não criada na última verificação. Cópias de segurança temporárias na pasta de rascunho da sessão podem desaparecer.

## 10. Funcionalidades pendentes (comprovadas)
- Sugestão por IA e N1: faltam chave Anthropic.
- Funil: validar exclusão e edição de etapas.
- Redesign das telas (missão D5): lotes 1 a 4 feitos. Não revisados um a um: nós do editor de fluxo, todos os modais, abas de Configurações, balões do chat interno, modais de pagamento.
- Histórico de ligações mostra `ECONNREFUSED 127.0.0.1:80` (central telefônica não configurada).
- Planejadas em `docs/AUDITORIA.md`: agenda.
- Propostas: envio real por WhatsApp não verificado (conexão de teste desconectada); exclusão não verificada.
- Ainda não verificado: tela de Filas, envio e recebimento reais, resolver atendimento, sugestão com chave real, `api_oficial`, pagamentos.

## 11. Melhorias potenciais (sugestões, **não aprovadas**)
Atualizar React e Sequelize; dividir `wbotMessageListener`; testes de integração; matriz única de permissões; autenticação nas mídias; unificar bibliotecas de UI; `npm audit`.

## 12. Próximos passos sugeridos (**não aprovados**)
1. Antes de cobrar de verdade, testar cada provedor em modo de teste (nenhum foi testado com chave).
2. Fazer commit do trabalho local.
3. Validar a tela de Filas e o que depende de WhatsApp conectado.
4. Retomar a missão: telas antigas, depois painel de automações.

## 13. Perguntas em aberto
- O Kanban guarda "valor" como campo do contato e o Funil guarda valor por negócio. Manter os dois, ou o Funil substitui?
- Quais provedores de pagamento serão usados de fato?
- A ponte continua depois que os módulos forem trazidos?
- Catálogo, financeiro e rastreamento fazem parte do produto?
- Como a equipe vai acessar (servidor, HTTPS)?

## 14. Histórico de alterações
Acrescentar no fim, com data.

| Data | Alteração |
|---|---|
| 06/11/2026 | `6a6e7c8`: laboratório inicial |
| 17/11/2026 | `e047ce2`: chaves cifradas, correções, agente N1 |
| 17/11–02/12/2026 | Redesign parcial (não commitado) |
| 02/12/2026 | Ponte ZapFlow, funil, apoio ao atendimento, rotas fechadas (não commitado) |
| 02/12/2026 | Documentação criada |
| 02/12/2026 | Redesign lote 1: `TableEmptyRow` em Contatos, Tags, Filas, Usuários e Respostas rápidas; ações de tabela; chips de tag; cores fixas de Configurações (não commitado) |
| 02/12/2026 | Validação logada e correções: relatórios do dashboard respondiam 400 (regex de data sem barras invertidas), faixa de métricas esmagada, ações cortadas no funil, margem lateral das páginas, cor dos ícones de ação, título e quadro no celular, botões da lista no celular |
| 02/12/2026 | Senha do admin local igualada a `SEED_ADMIN_PASSWORD`, a pedido do dono |
| 02/12/2026 | Redesign lote 2: Kanban, Agendamentos (calendário), Campanhas (estado vazio), Conexões (hierarquia de botões); aviso de nova versão no canto inferior; menu reconhece rota sem diferenciar maiúsculas (não commitado) |
| 02/12/2026 | Corrigida perda de dados: gravar ou remover o "valor" no Kanban apagava os demais campos personalizados do contato (verificado) |
| 02/12/2026 | Propostas: migration `20261202010000-create-proposals`, API `/proposals`, tela `/propostas`, atalho no funil (não commitado) |
| 02/12/2026 | Segurança: pagamentos, cadastro público, faturas e empresas; 13 testes novos (não commitado) |
| 03/12/2026 | Segurança: permissões de usuários, configurações e destino de upload (não commitado) |
| 03/12/2026 | Direção "senha de balcão" em Atendimentos (não commitado) |
| 03/12/2026 | Hybrid Premium: tokens, tema, barra lateral expansível, Atendimentos, Dashboard (atividade recente e IA, rota `GET /attendance/overview`), raios das demais telas; logo do login ao alternar tema. Build e 38 testes passaram; **telas logadas não vistas** (não commitado) |
| 03/12/2026 | Pista ao vivo, etapa 1: barra flutuante, `Ctrl K`, pista e painéis em Atendimentos; build e lint sem erros, **não vista logada** (não commitado) |
| 03/12/2026 | Pista ao vivo, etapa 2: Dashboard no desenho do protótipo, só com dados reais; build e lint sem erros, não visto logado (não commitado) |
| 03/12/2026 | Pista ao vivo, etapa 3: demais telas pelas peças compartilhadas; build passou; só o login visto (não commitado) |
| 03/12/2026 | Atendimentos refeito após o dono achar feio (print): palco escuro com cartões, menu escuro, lista em cartões, tela vazia com ação; build passou, não visto logado (não commitado) |
| 03/12/2026 | Usuário de teste do laboratório criado com autorização do dono: `teste.visual@atendechat.test` (admin, empresa 1); senha em `backend/.env` (`TEST_UI_PASSWORD`). Excluir antes de qualquer publicação |
| 03/12/2026 | Visto logado: Atendimentos (claro, escuro, celular, conversa aberta), Dashboard (claro, escuro, celular), Contatos, Funil, Conexões, Configurações. Corrigidos cabeçalhos cortados e palco alto no celular; build passou (não commitado) |
| 03/12/2026 | Pendentes por decisão (D17): recuperar senha, OTP, onboarding, prioridade de atendimento |
| 02/12/2026 | Painel de automações: API `GET /automations/overview` (admin, só leitura) e tela `/automacoes` (não commitado) |
| 02/12/2026 | Redesign lote 4: super admin, ligações, tarefas (data aparecia em formato ISO), vendas, cadastro, editor de fluxo, "Cancelar" neutro; criado o "Fluxo de teste" no laboratório (não commitado) |
| 02/12/2026 | Redesign lote 3: estados vazios, Fluxo de frase e Painel no tema, Chat interno, botões de Fluxos, Aniversário, Financeiro, Ajuda, rótulo "Título" em Informativos (não commitado) |
| 04/12/2026 | Commit do redesign, módulos novos e correções de segurança no ramo `redesign-e-seguranca` (sem push) |
| 04/12/2026 | Observado: `SEED_ADMIN_PASSWORD` e `VERIFY_TOKEN` do ambiente local são iguais aos de `backend/.env.example`, já versionado antes; trocar antes de publicar |
| 04/12/2026 | Corrigido: os botões que aparecem ao passar o mouse cobriam o "Aceitar" (defeito do redesign). Agora ficam no topo do cartão; no celular, em coluna. Conferido por posição, sem aceitar o chamado; o dono confirmou que conseguiu aceitar. Commitado no ramo `redesign-e-seguranca` |
| 04/12/2026 | Ramo `redesign-e-seguranca` enviado ao GitHub (repositório público, decisão do dono) |
| 07/12/2026 | Segurança: permissões por perfil, isolamento entre empresas, SQL parametrizado, socket, cabeçalhos das mídias, CORS da API oficial e README (não commitado) |
| 07/12/2026 | Corrigido: editar campanha falhava (a rota entrega `id`, o controller lia `campaignId`). Passa a valer a regra de editar só Inativa, Programada ou Cancelada, e editar cancelada não a reativa. Testado por unidade; não testado pela tela (não há campanha no laboratório) |
| 07/12/2026 | Teste geral do laboratório a pedido do dono; cinco acessos entre empresas corrigidos (não commitado) |
| 07/12/2026 | Corrigido: editor de fluxo caía em janela menor que 1280 px (zoom fora do contexto do ReactFlow); botões presos à área do desenho e editor na altura abaixo do topo. `GET /files/list` deixou de responder 500. Conferido no navegador em 1024 e 1440 px; não testado arrastar e salvar blocos (não commitado) |
| 08/12/2026 | Diagnóstico e proposta de integração ao Portal da Equipe em `docs/PROPOSTA_INTEGRACAO_PORTAL.md` (**não aprovada**). Corrigido o login sem senha; 54 testes passaram (não commitado) |
| 08/12/2026 | Entrega 1 da integração: vendas desligadas por padrão, menu "CRM" virou "Clientes", pendências de segurança. Carteiras **mantidas** (fazem atribuição automática). 56 testes e build passaram; telas logadas não vistas (não commitado) |
| 08/12/2026 | Prioridade e situação na conversa (migration `20261208000000`, `PUT /attendance/tickets/:ticketId/support`, histórico, etiquetas na lista); inventário sem duplicação. 64 testes, build e rota conferidos; tela não vista logada (não commitado) |
| 08/12/2026 | Categoria na conversa, reaproveitando os motivos de finalização (migration `20261208010000`); aba "Categorias" nas Configurações, que a entrega 1 tinha escondido junto com a venda; gravar categoria passou a exigir admin. 65 testes e build passaram; tela não vista logada. Ficou no laboratório a categoria "Teste: duvida de uso" (não commitado) |
| 08/12/2026 | Filtros por categoria, prioridade e situação na busca de conversas. 68 testes, build e API conferidos; tela não vista logada (não commitado) |
| 08/12/2026 | Visto logado pelo painel: menu sem vendas, campos na conversa, troca de prioridade (feita e desfeita na conversa de teste 16), etiqueta, filtro e aba Categorias. Corrigidos: caixa de mensagem passando da borda entre 600 e 960 px, e conversa subindo na lista ao classificar (não commitado) |
| 08/12/2026 | Correções de segurança autorizadas ("Sim, corrigir"): HTML na busca, assinatura dos webhooks, limite de login. 73 testes do backend, 3 do frontend e build passaram; `api_oficial` **não compilada** (sem dependências instaladas) (não commitado) |
| 09/12/2026 | Agente N1: mensagem que chega durante uma resposta passa a ser respondida (antes era descartada) e a resposta atrasada é descartada em favor de uma nova com tudo no contexto (`helpers/rerunner.ts`); resposta pelo celular pausa o N1 na conversa (`pauseN1ForHumanReply`, chamado em `wbotMessageListener`). 77 testes e a pausa em conversa de teste conferidos; **não testado com WhatsApp conectado nem com chave do Claude** (não commitado) |

## 15. Histórico da documentação
- 02/12/2026, 1ª versão: o pedido chegou cortado em "Rotas e navegação". Os cinco arquivos não existiam; foram criados com estrutura inferida.
- 02/12/2026, 2ª versão: com o pedido completo, **os arquivos criados na 1ª versão foram reescritos** pelo mesmo autor, na mesma sessão. Nenhum documento anterior do projeto foi sobrescrito.
- Profundidade: configuração, rotas, modelos e fluxos centrais lidos; parte dos módulos apenas mapeada (marcados [M]).
