# AtendeChat Lab

## O que é
Laboratório do AtendeChat: SaaS multiempresa de atendimento ao cliente por WhatsApp (Baileys e API oficial), Facebook, Instagram e chat interno, com filas, chatbot, fluxos, campanhas, IA e cobrança por plano.

**Objetivo:** pelo README, operar atendimento multiempresa. Pela missão do dono (02/12/2026), evoluir para uma plataforma profissional de atendimento, conversas e automação, usando o ZapFlow como referência e mantendo identidade própria.

## Instrução obrigatória
Antes de realizar qualquer alteração no AtendeChat, consulte a documentação disponível em `@specs/arquitetura.md`, `@specs/funcionalidades.md`, `@specs/interface.md` e `@specs/memoria.md`.

Se algum pedido meu contradisser uma decisão registrada nesses documentos, pare e me avise antes de realizar qualquer alteração. Explique qual decisão seria afetada e pergunte se desejo substituí-la.

Nunca presuma que uma funcionalidade, estrutura, dependência ou integração pode ser modificada sem analisar suas consequências para o restante do sistema.

## Documentos
- @specs/memoria.md: decisões aprovadas, estado, riscos, pendências, histórico.
- @specs/arquitetura.md: stack, estrutura, banco, API, autenticação, ambiente.
- @specs/funcionalidades.md: inventário com classificação e arquivos.
- @specs/interface.md: identidade, componentes, telas.
- `docs/AUDITORIA.md`: comparação com o ZapFlow e plano por fases.

## Tecnologias e arquitetura
- `backend/`: Node 20, TypeScript 4, Express 4, Sequelize 5, PostgreSQL, Redis/Bull, Socket.IO, Baileys. Camadas: `routes → controllers → services → models`.
- `frontend/`: React 16 (CRA), Material-UI 4 e MUI 5, axios, socket.io-client, i18next.
- `api_oficial/`: NestJS 10 e Prisma 5, intermediário da Cloud API da Meta.
- Navegador ↔ backend por REST com JWT e Socket.IO por empresa.

```
backend/src/{routes,controllers,services,models,database,middleware,libs,jobs,helpers}
frontend/src/{pages,components,layout,context,hooks,services,translate,styles,utils}
api_oficial/src/{@core,resources/v1}
specs/  docs/
```

## Regras obrigatórias
1. Não reconstruir o projeto nem trocar a stack sem pedido.
2. Preservar funcionalidades, integrações e dados.
3. Conferir se já existe antes de criar (mensagens automáticas, fluxos, campanhas e agente de IA já existem).
4. Nada de recurso só visual nem dado fictício; sem configuração externa, é "pendente de integração".
5. Nunca expor segredos; credenciais só em `.env`.
6. Commit, push e deploy somente quando pedidos.
7. Não digitar a senha do dono.
8. Responder em português.
9. Código adaptado do ZapFlow mantém `THIRD_PARTY_NOTICES.md`.

## Cuidados com alterações
- Há muito trabalho **não commitado**: nada de `git checkout`, `restore`, `reset` ou `clean` sem pedido explícito.
- `wbotMessageListener.ts` concentra o recebimento de mensagens: mudar o mínimo e revisar a ordem das decisões.
- `CreateMessageService` é usado por todos os canais.
- Migrations: aditivas, com cópia do banco antes.
- **Não rodar `npm test` no backend** contra banco com dados (o `posttest` desfaz as migrations).
- Não chamar webhooks de pagamento para testar: uma confirmação altera faturas. Usar os testes simulados (`billing.spec.ts`). Baixa de fatura só por `services/BillingService/settleInvoice`, com dados confirmados no provedor.

## Padrões de desenvolvimento
- Backend: serviço por operação em pasta do domínio; `AppError(mensagem, status)`; validação `yup`; empresa sempre de `req.user.companyId`; SQL com `replacements`.
- Frontend: componentes de função, `makeStyles`, contextos e hooks existentes; chamadas por `services/api.js`; erros por `toastError`.
- Textos em português; usar i18n quando a tela já usa.
- O código antigo nem sempre segue esses padrões; código novo deve seguir.

## Novas funcionalidades
1. Ver o inventário e as decisões. 2. Reaproveitar serviço, componente e tabela existentes. 3. Rota protegida e permissão no backend. 4. Respeitar plano e flags do usuário. 5. Eventos de socket quando a tela precisar atualizar. 6. Item de menu só em `layout/useNavSections.js`. 7. Testar e atualizar os documentos.

## Manutenção e correção
Reproduzir, achar a causa antes de mudar, corrigir no menor ponto, verificar o que mais usa o trecho, testar e registrar em `memoria.md`. Problema fora do escopo: anotar e avisar, não corrigir junto.

## Identidade visual
- Usar tema (`App.js`) e `styles/tokens.css`, mantendo os dois iguais.
- Cor primária é configurável por empresa: não fixar.
- Claro e escuro, desktop e celular.
- Reaproveitar os componentes listados em `specs/interface.md`; não adicionar biblioteca de UI.

## Integrações e contratos
Não alterar sem analisar quem consome: `/api/messages/*` e `/api/*` (integradores), webhooks da Meta e de pagamento, eventos `company-<id>-*`, formato da ponte ZapFlow, `api_oficial` ↔ backend, nomes de configurações e colunas de permissão.

## Ambiente local
```bash
docker exec atendechat-backend npx tsc
```
```bash
docker restart atendechat-backend
```
```bash
docker exec atendechat-backend npx jest src/__tests__/unit --coverage=false
```
```bash
docker exec atendechat-backend npx sequelize db:migrate --migrations-path dist/database/migrations --models-path dist/models
```
O backend roda `dist/`: sem recompilar, a mudança não vale. O `tsc` tem 8 erros antigos e ainda gera a saída. No Git Bash, prefixar `MSYS_NO_PATHCONV=1` ao usar `-w /app`.

## Ao terminar
Atualizar o documento do assunto, o "Registro de decisões" e o "Histórico de alterações" em `specs/memoria.md`. Dizer o que foi e o que não foi verificado.
