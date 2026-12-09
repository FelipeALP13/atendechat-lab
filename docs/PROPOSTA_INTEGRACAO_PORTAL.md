# AtendeChat de suporte, integrado ao Portal da Equipe

Diagnóstico e proposta, 08/12/2026. **Aprovada pelo dono no mesmo dia.** Entrega 1 e, da entrega 2, prioridade e situação implementadas; o resto, não.

> O documento cita fraquezas de segurança e o repositório é público. Não envie ao GitHub sem revisar.

## 1. Os dois projetos hoje

| | AtendeChat (`C:\Felipe\atendechat-lab`) | Portal da Equipe (`C:\Felipe\controle-estoque-copa`) |
|---|---|---|
| Tela | React 16, CRA, Material-UI 4 | React 19, Next 16 (vinext), CSS próprio |
| Servidor | Node 20, Express, Socket.IO, filas Bull | Cloudflare Worker (plano gratuito) |
| Banco | PostgreSQL e Redis | D1 (SQLite) e KV |
| Login | JWT de 8 h no `localStorage` e cookie de renovação `jrt` | Sessão no banco, cookie `HttpOnly`, 2 etapas opcional |
| Usuários | `User` por empresa, perfil `admin` ou `user`, flags por pessoa | `members` (`admin`, `member`, `viewer`), times e líderes |
| Empresas | Várias (`Company` é quem usa o sistema) | Uma instalação, uma empresa |
| Situação | Laboratório, não publicado | Em uso pela equipe |

**Já existe uma ponte entre os dois:** o agente N1 do AtendeChat busca artigos na base do Portal e abre chamados nele (`portalClient.ts` e `app/api/integrations/atendechat`), com chave guardada como hash e limite por hora.

**O Portal já tem, e não deve ser refeito no AtendeChat:** chamados técnicos com tipo, urgência, status e prazos (primeira resposta 2/8/24/72 h; solução 8/48/120/240 h), times, base de conhecimento, ficha de clientes com sistemas e acessos, incidentes, Jira e histórico de ações.

**Lacunas dos dois:** não há segmento, catálogo de sistemas e módulos, nem categoria de solicitação. `client_systems` do Portal é registro de acessos (URL, usuário, senha), não catálogo. O AtendeChat não tem prioridade, prazo, status intermediários nem o cliente (organização) por trás do contato.

## 2. Conflitos com decisões já registradas

| Pedido novo | Contraria | Recomendação |
|---|---|---|
| Sem funil, propostas e vendas | D3 (ponte ZapFlow), D4 (trazer o ZapFlow, funil), D10 (propostas) | Desligar por configuração: sai do menu e a rota recusa; código e dados ficam |
| Sem nomenclatura de CRM | D5 (missão com o ZapFlow como referência) | Menu "CRM" vira "Clientes"; ZapFlow sai do menu |
| Sem negociação e pagamentos | Recursos antigos: valor de venda ao finalizar, relatório de vendas, "valor" no Kanban, Financeiro e planos do SaaS (carteiras ficam: fazem atribuição automática) | Desligar junto; a finalização passa a pedir categoria e solução |
| Prioridade de atendimento | D17 (estava pendente) | Substituir |
| Visual do Portal quando integrado | D15, D18, D19 (identidade própria) | Só no modo embutido: cor, tema e fonte do Portal. Sozinho, continua como está |

Campanhas continuam úteis para avisos de manutenção: sugiro renomear para "Comunicados" e manter.

No Portal: a aprovação do Painel deixou "filtro por Sistema fora"; levar sistema aos indicadores de lá mudaria isso. Há 48 arquivos sem commit no Portal; convém salvá-los antes de mexer nele.

## 3. Segurança

### Corrigido nesta análise
**Login sem senha (crítico).** Sem `MASTER_KEY` configurada, um pedido de login sem o campo senha era aceito para qualquer e-mail (`undefined === undefined`). Confirmado no laboratório (resposta 200) e corrigido em `AuthUserService.ts`, com teste. A falha existe no código que está no GitHub.

### Resolvido na entrega 1
`frame-ancestors`, cookie `jrt`, evento `company-<id>-auth` e `POST /version`.

### Ainda aberto
- Mídias sem login (S7), `envTokenAuth` (S4), registros com dados (S12).
- Repositório público com `main` vulnerável. Recomendo torná-lo privado.

## 4. Como integrar

| Opção | Avaliação |
|---|---|
| Juntar telas em rotas e módulos | Exige reescrever o AtendeChat em React 19 ou o Portal em React 16. É fusão. Descartada |
| Refazer a caixa de entrada no Portal consumindo a API | Duplica a parte mais complexa (mensagens, mídia, tempo real) e cria dois lugares para manter. Descartada |
| Mesmo endereço por proxy | Uma falha de script no AtendeChat alcançaria o Portal, que guarda senhas de sistemas de clientes. Descartada |
| **Moldura em modo embutido, com SSO e API** | Mantém os projetos independentes, aproveita tudo o que existe e isola as origens. **Recomendada** |

A moldura só parece nativa com estas condições:

1. **Mesmo domínio registrável**, por exemplo `portal.empresa.com.br` e `atendimento.empresa.com.br`. Em domínios diferentes o navegador bloqueia o cookie de renovação. Endereços `*.workers.dev` não servem para isso.
2. **Modo embutido** no AtendeChat: sem menu e topo próprios; as seções dele aparecem no menu lateral do Portal.
3. **Mensagens entre as janelas** (`postMessage`) com origem conferida dos dois lados: navegar, abrir uma conversa por link, contador de não lidas, avisos, tema e cor.
4. **Permissões**: o Portal libera `frame-src` para o AtendeChat; o AtendeChat libera `frame-ancestors` só para o Portal; microfone, câmera e área de transferência declarados na moldura. Notificações do sistema não funcionam dentro da moldura: quem avisa é o Portal.

### SSO (real, sem login simulado)
1. A pessoa abre "Atendimento". O servidor do Portal confere sessão e permissão e cria um código de uso único, válido por 60 segundos, guardado como hash.
2. O código vai para a moldura por `postMessage`, nunca na URL.
3. O servidor do AtendeChat troca o código direto com o servidor do Portal, autenticado por segredo, e recebe pessoa, papel e times.
4. O AtendeChat abre a sessão do usuário **vinculado** (`portalMemberId`). Vínculo é feito por um administrador, nunca presumido só pelo e-mail.
5. Desativar a pessoa ou tirar o acesso no Portal encerra a sessão no AtendeChat (`tokenVersion`).

O login próprio do AtendeChat continua para uso independente.

## 5. Quem é dono de cada dado

| Dado | Dono | No outro |
|---|---|---|
| Pessoas, times, quem tem acesso | Portal | AtendeChat guarda o usuário vinculado e as filas |
| Segmentos, clientes, sistemas, módulos, categorias | Portal | AtendeChat mantém cópia sincronizada; sem Portal, edita a própria |
| Contatos, conversas, anexos, notas | AtendeChat | Portal vê só números e links |
| Chamado técnico (2º nível) | Portal | AtendeChat guarda o código e mostra a situação |
| Base de conhecimento | Portal | AtendeChat consulta |

No AtendeChat, o cliente atendido é um **cadastro novo ligado ao contato**, não uma `Company` (que é quem usa o sistema).

Na conversa entram: cliente, sistema, módulo, categoria, prioridade (mesmos quatro níveis do Portal) e situação. `Ticket.status` não muda, porque o recebimento de mensagens depende dele; "aguardando cliente", "aguardando equipe técnica" e "resolvido" entram em um campo novo. Migrations só aditivas.

## 6. Entregas

| # | Entrega | Onde |
|---|---|---|
| 1 | Pendências de segurança da seção 3 e remoção do que é de vendas | AtendeChat |
| 2 | Cadastros de suporte, campos na conversa, filtros e painel do cliente | AtendeChat |
| 3 | Prazos (SLA), escalonamento para chamado do Portal e auditoria | Ambos |
| 4 | SSO, modo embutido e item no menu | Ambos |
| 5 | Administração no Portal: acessos, filas, status, registros e indicadores | Ambos |
| 6 | Base de conhecimento para o atendente e sugestão por IA citando as fontes | Ambos |

Cada entrega é validada antes da próxima. Para produção ainda faltam servidor com HTTPS para o AtendeChat e domínio próprio para os dois. A sugestão por IA depende de uma chave da Anthropic.

**Limite a observar:** o Portal usa o plano gratuito da Cloudflare e já parou por limite diário. Status e indicadores precisam de cache, sem consulta repetida.

## 7. O que esta análise não cobriu
Rotas de contatos, tickets e API externa do AtendeChat uma a uma; dependências vulneráveis dos dois; `api_oficial` em execução; o Portal em execução (só leitura de código e documentos).

## 8. Inventário sem duplicação (08/12/2026)

Levantado pelos menus, rotas e documentos dos dois projetos. Princípio do dono (D27): integrar e reutilizar; nunca uma segunda versão do que é do Portal.

### Fica no AtendeChat
Caixa de entrada, mensagens, anexos, notas, transferência, atribuição, encerramento e reabertura; canais (WhatsApp, Facebook, Instagram); contatos externos, etiquetas, Kanban de conversas e carteiras; filas como distribuição de conversas; chatbot, fluxos, agente N1 e sugestão por IA; respostas rápidas, agendamento e campanhas (mensagens ao cliente); avaliação da conversa, indicadores e relatórios de atendimento.

Parecidos com o Portal, mas sobre outro objeto, então ficam: respostas rápidas (chat) e respostas prontas (chamado); agendamento de mensagem e agenda da equipe; avaliação da conversa e avaliação do chamado.

### Vem do Portal por integração
Pessoas, equipes, permissões e acesso; clientes (o Portal já tem a ficha); base de conhecimento; chamado técnico e incidentes; registros gerais de acesso e permissão.

### Duplicado hoje no AtendeChat
Em modo integrado (ligado por configuração, desligado por padrão) a tela some e nada é apagado; sozinho, o AtendeChat continua completo.

| Tela do AtendeChat | Equivalente no Portal |
|---|---|
| Usuários e permissões | Pessoas e Acessos |
| Filas, na parte de quem participa | Times |
| Chat interno | Chat da equipe |
| Informativos | Mural |
| Ajuda | Ajuda |
| Aniversário de colaborador (o de cliente fica) | Aniversários e tempo de casa |
| Empresas, planos e configurações gerais | Administração |
| Lista de tarefas (`/todolist`, fora do menu) | Demandas |

### Ainda não existe em nenhum dos dois
Segmento, catálogo de sistemas e módulos. Pela D25 nascem no Portal. Categoria e motivo de contato **ficam no AtendeChat** (D28), reaproveitando os "motivos de finalização"; já implementados na conversa.
