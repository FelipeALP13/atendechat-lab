# Auditoria: AtendeChat x ZapFlow

Data: 02/12/2026. Base: leitura de código e testes locais. Não é uma auditoria de segurança completa, e nem todo arquivo foi lido linha a linha.

## 1. Retrato dos dois

| | AtendeChat | ZapFlow |
|---|---|---|
| Frontend | React 16, CRA, MUI 4 e 5 misturados | React 19, Vite, CSS próprio (18 mil linhas) |
| Backend | Express 4, Sequelize 5, TypeScript 4 | Express 5, JavaScript, SQLite síncrono |
| Banco | PostgreSQL, multiempresa | SQLite, uma empresa, um login |
| WhatsApp | Baileys (fork no GitHub) e API oficial | Baileys, Meta, Evolution, Z-API, UAZAPI, WAHA |
| Tempo real | Socket.IO | Atualização por recarga de dados |
| IA | Agente N1 (Claude), prompts OpenAI/Gemini, FlowBuilder | Vários provedores com chave própria, "Consulta" sobre o CRM |
| Testes | 3 testes unitários | Scripts de regressão avulsos |

## 2. Existe no ZapFlow e não no AtendeChat

- Propostas com editor A4 e envio.
- Catálogo, estoque, compras e fornecedores.
- Financeiro operacional (contas a pagar e receber, Pix, conciliação). O "Financeiro" do AtendeChat é a assinatura do SaaS.
- Ficha 360 do cliente.
- Agenda com Google Calendar e Meet.
- Rastreamento de anúncios, UTM e atribuição.
- Consumo e orçamento de IA.
- Consulta: perguntas em linguagem natural sobre os dados do CRM.
- Servidor MCP.
- Funil com valor por negócio (**já trazido**).

## 3. Existe nos dois, melhor no ZapFlow

- Funil: valor, soma por etapa, histórico (**já trazido**).
- Visão do cliente: tudo num lugar. No AtendeChat está espalhado entre painel do contato, tickets, notas e relatórios.
- Cadeia de respostas automáticas: um painel só, com ordem clara (palavra-chave, fora do horário, boas-vindas, IA). No AtendeChat as peças existem, mas ficam em Conexões, Filas, Fluxos e Campanhas.
- Onboarding guiado.

## 4. Preservar no AtendeChat

- Multiempresa, planos, usuários, filas e permissões.
- Atendimento em tempo real, tickets, transferência, notas internas, NPS.
- WhatsApp (Baileys e oficial), Facebook, Instagram, chat interno.
- FlowBuilder, campanhas, agendamentos, mensagens rápidas.
- Saudação, fora do horário, despedida, avaliação, inatividade e férias coletivas. Já existem: **não duplicar**.
- Agente N1 e integrações (n8n, webhook, Typebot, Dialogflow, SGP).
- Cobranças (Stripe, Mercado Pago, Asaas, Efí).

## 5. Reaproveitamento técnico

Código do ZapFlow não roda direto aqui: banco, versão do React e modelo de empresa são diferentes. Reaproveita-se regra de negócio, estrutura de telas e estilos, reescritos. Licença MIT: aviso mantido em `THIRD_PARTY_NOTICES.md`.

## 6. Reconstruir

- Telas antigas fora de Atendimentos, Dashboard e Funil.
- Login e cadastro.
- Cabeçalhos e botões de página (cada tela monta o seu).
- Consultas SQL montadas por texto.

## 7. Segurança (prioridade)

| Problema | Onde | Situação |
|---|---|---|
| Relatórios sem login, empresa vinda da URL, SQL por texto | `GET /dashboard/ticketsUsers`, `/ticketsDay` | **corrigido** |
| Lista de faturas sem login | `GET /invoices/list` | **corrigido** |
| Qualquer pessoa grava a versão do sistema | `POST /version` | **corrigido** (exige login; falta limitar a super admin) |
| SQL com interpolação | `queues.ts`, `ListTicketsServiceReport.ts`, `ListMessagesServiceAll.ts`, `GetMessageRangeService.ts`, serviços de `CompaniesSettings` | revisar um a um |
| Webhooks de pagamento públicos | `subScriptionRoutes.ts` | **não verificado** se conferem assinatura |

## 8. Dívidas e usabilidade

- React 16 e CRA sem manutenção. Atualizar é projeto próprio: não misturar com o redesign.
- `baileys` vem de fork no GitHub, fora do npm: risco de cadeia de suprimentos.
- Sequelize 5, TypeScript 4 e Socket antigos. O `tsc` do backend já mostra erros de tipo preexistentes.
- Sem indicação de conversa aguardando resposta.
- Muitas telas com tabela sem estado vazio e sem versão para celular.

## 9. Além da referência

- Sugestão de resposta por IA dentro da conversa.
- Fila de "sem resposta" com tempo de espera.
- Linha do tempo do contato juntando atendimentos e negócios.
- Saúde das conexões no dashboard.

## 10. Plano por fases

1. Segurança das rotas abertas.
2. Base visual do sistema inteiro e login.
3. Conversas: sem resposta e sugestão por IA.
4. Contato 360 e dashboard operacional.
5. Propostas ligadas ao funil.
6. Painel único de automações (organiza o que já existe).
7. Agenda com Google Calendar.
8. Catálogo, financeiro e rastreamento (decidir se fazem sentido para o produto).
9. Atualização de stack (React 18, Sequelize 6), separada.

## 11. Andamento (02/12/2026)

Feito:
- Fase 1: rotas abertas fechadas.
- Fase 2: tema, navegação, cabeçalhos compartilhados e login.
- Fase 3: lista de conversas sem resposta e sugestão de resposta por IA (**pendente de integração**: precisa da chave Anthropic em Agente N1).
- Fase 4: linha do tempo no painel do contato; dashboard com sem resposta e conexões.
- Funil de vendas (adiantado da fase 5).

Falta:
- Conferir no navegador, logado, claro/escuro/celular.
- Redesenhar o miolo das telas antigas (Contatos, Usuários, Filas, Conexões, Campanhas, Configurações, FlowBuilder, Relatórios, Cadastro). Hoje elas herdam só tema e cabeçalho.
- Fases 5 (Propostas), 6, 7, 8 e 9.
- Revisar o restante do SQL por interpolação e os webhooks de pagamento.
- Teste com WhatsApp real conectado.
