# Interface e experiência visual

> 08/12/2026: o grupo de menu "CRM" chama-se "Clientes"; Funil, Propostas e Financeiro não aparecem com os recursos comerciais desligados (D23).

Estado em 02/12/2026. Descreve como a interface **é hoje**. Não é proposta de redesign. Há duas camadas convivendo: telas já redesenhadas e telas antigas. `FE` = `frontend/src`.

## 1. Identidade visual

**Hybrid Premium (D15 a D18, 03/12/2026).** Vale para o sistema inteiro, claro e escuro.
- Claro: fundo `#f7f8fa`, superfície branca, linha `#e4e7ec`, texto `#111318`. Escuro: fundo `#111318`, superfície `#1b1e26`. Destaque secundário `#35bfa0`.
- Primária padrão `#7167f8`, trocável por empresa. Contraste com texto branco: 4,2:1.
- Inter para texto; Bricolage Grotesque (`--font-display`) para números grandes.
- Raios 6, 8 e 12; sombras em duas camadas.
- Barra lateral expansível (240 px) ou recolhida (60 px), escolha salva em `navExpanded`; aberta por padrão a partir de 1280 px.
- Atendimentos mantém a senha de balcão: espera em número grande, vermelha a partir de 15 minutos, linha picotada. Painel do contato é a terceira coluna a partir de 1440 px (`contactPanel`).
- Referências do 21st.dev usadas só como inspiração; nenhum código copiado.

**Pista ao vivo (D19), etapa 1 aplicada.** Referência: `PROTOTIPO_HYBRID_V2.html`.
- Menu em barra flutuante; começa recolhido e pode abrir com os nomes.
- Fundo com halo da cor primária; painéis com raio 22 e `--shadow-float`.
- `Ctrl K` (`components/CommandPalette`) lista só o que o menu do usuário já mostra.
- Atendimentos: `components/LiveLane` é uma faixa de 48 px com o total sem resposta e uma pílula por conversa ("há 15 dias", vermelho a partir de 15 min). Na lista, foto e etiqueta "Sem resposta há …" no lugar do bloco numérico (D21). Tempos por extenso em dias.
- Telas baixas (altura até 760 px): lista, cabeçalho e menu compactados; conferido em 1355 × 630.
- Menu escuro nos dois temas, item ativo em degradê; conversas em cartões com senha em degradê; tela sem conversa leva a quem espera há mais tempo.
- **Etapa 2, Dashboard:** título e filtro no topo; atendimentos abertos no período em número grande com curva (`/dashboard/ticketsDay`); quatro números (em atendimento, sem resposta, na fila, finalizados); barras da equipe (`/dashboard/ticketsUsers`). O restante do painel foi mantido abaixo.
- **Etapa 3, demais telas:** pelas peças compartilhadas (`MainContainer` com classe `ac-page`, `Title`, tema e `tokens.css`): título grande, painéis com raio 22 e sombra, botões e campos arredondados, etiquetas em pílula, menus e modais. Funil, Automações, Kanban, Chat interno e Login ajustados à parte. A disposição dos elementos dentro dessas telas não mudou. Sem ajuste próprio: nós do editor de fluxo, painel em tempo real, API, Tarefas, detalhe de empresa.

As seções seguintes descrevem o desenho anterior onde divergirem desta.
- SaaS claro com rail de navegação quase preto-azulado, superfícies brancas, bordas finas, sombras suaves e uma cor de marca configurável.
- Origem: `PROTOTIPO_ATENDECHAT_N1.html` na raiz. Estilos do funil e partes de UX vêm do ZapFlow (licença em `THIRD_PARTY_NOTICES.md`).
- Marca: logo em `FE/assets/logo.png` e `logo-black.png`, substituíveis por empresa. No rail aparece a inicial do nome do sistema.
- Diretrizes do dono para evoluções: premium, minimalista, consistente; sem exagero de gradiente, vidro ou animação; sem card desnecessário.

## 2. Cores
Arquivos: `FE/styles/tokens.css` (variáveis CSS) e `TOKENS` em `FE/App.js` (tema). **Os dois precisam ficar iguais.**

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--canvas` | `#f6f7fb` | `#0f1020` | fundo |
| `--surface` | `#ffffff` | `#181a2e` | cartões e painéis |
| `--surface-2` | `#f4f5f8` | `#20223a` | cabeçalho de tabela, hover |
| `--ink` | `#1e2330` | `#e7e8f0` | texto |
| `--muted` | `#687083` | `#9aa0b4` | texto secundário |
| `--line` | `#e8eaf0` | `rgba(255,255,255,.08)` | bordas |
| `--nav-bg` / `--nav-bg-2` | `#141529` / `#111223` | `#0d0e1c` / `#0a0b16` | rail |
| `--nav-hover` / `--nav-ink` | `#20223d` / `#aeb2cd` | `#1c1e36` / `#aeb2cd` | rail |

Estados: sucesso `#1aa981`, alerta `#e5a21a`, erro `#e0545f`. Nota interna: tons de amarelo (`#fff6d9`, borda tracejada `#e9cb66`).
Primária padrão `#6d39e8`; **cada empresa define a sua** (`theme.palette.primary.main`, `--primaryColor`).
Avatares: 6 gradientes estáveis por nome (`FE/utils/avatar.js`).
Satisfação: claro `#1aa981/#e5a21a/#e0545f`; escuro `#1aa981/#c48716/#d8436a` (validadas para daltonismo).

## 3. Tipografia
- Inter via Google Fonts (`frontend/public/index.html`), definida no tema.
- Títulos 700–800, espaçamento negativo; `h6` 1.05rem.
- Corpo 13–15 px; rótulos 11–12 px; cabeçalho de tabela 11 px em maiúsculas.
- Números em destaque com `tabular-nums`. Botões sem caixa alta.

## 4. Espaçamento, raios e sombras
- Base do MUI: 8 px. Respiro de página 24 px (12 px em telas pequenas) em `MainContainer`.
- Raios: 8, 10 (tema), 12, 14 (Paper), 16 (diálogo), 18–24 (cartões e colunas do funil).
- Sombras `--shadow-sm`, `--shadow`, `--shadow-lg`.
- Scrollbars finas e foco visível de 2 px na cor primária (`tokens.css`).

## 5. Layout geral
```
┌ rail 76px ┬ barra superior 56px ───────────────┐
│           ├ conteúdo (rola) ───────────────────┤
└───────────┴────────────────────────────────────┘
```
Arquivo: `FE/layout/index.js`.

### Sidebar (rail) — `FE/layout/NavRail.js`
Ícone e rótulo curto; indicador lateral na seção ativa; ponto verde para chat não lido e vermelho para conexão caída; seções com subitens abrem popover lateral; abaixo de 600 px vira gaveta.

### Navegação — `FE/layout/useNavSections.js` (fonte única)
Topo: Inbox, Funil, Propostas, Kanban, Equipe, CRM, Campanhas, Fluxos, Dados. Base: Ajuda, Admin (com grupo "Super admin" e versão). Visibilidade por plano, perfil e flags. Item "Funil e propostas (ZapFlow)" no CRM só para admin com `REACT_APP_ZAPFLOW_URL`.
`MainListItems.js` é o menu antigo, sem uso.

### Cabeçalho — `FE/layout/index.js`
Seção e página à esquerda; à direita: vencimento (admin), atualização, volume, tema, informativos, chat interno, notificações e menu do usuário (perfil, atualizar, idioma, sair).

## 6. Componentes
Tema global em `FE/App.js` (`overrides`).

| Elemento | Padrão atual | Arquivo |
|---|---|---|
| Botão | raio 10, peso 650, sem elevação; primário ganha brilho no hover | tema |
| Botão de ícone | raio 10 | tema |
| Input/select | contorno fino, foco com anel da primária | tema (`MuiOutlinedInput`) |
| Formulários | `formik` + `yup` em modais | modais em `FE/components/*Modal` |
| Cards | `Paper` raio 14, borda e sombra leve | tema |
| Tabela | cabeçalho cinza em maiúsculas, hover de linha | tema e `tokens.css` |
| Modal | raio 16, título 750 | tema; cerca de 60 componentes de modal/diálogo |
| Menu/popover | largura 180–300, itens arredondados | tema |
| Abas | indicador de 3 px | tema |
| Chip | raio 8; "suave" via `softChip` | tema, `utils/avatar.js` |
| Tooltip | escuro `#1c1d2f` | tema |

Reutilizáveis: `MainContainer`, `MainHeader`, `MainHeaderButtonsWrapper`, `Title`, `ConfirmationModal`, `Dialog`, `TabPanel`, `Can`, `ForbiddenPage`, `BackdropLoading`, `TableRowSkeleton`, `TicketsListSkeleton`, `ContactTag`, `TagsContainer`, `ConnectionIcon`, `TableEmptyRow` (estado vazio de tabela).
Padrão de listagem: `MainContainer > MainHeader(Title + MainHeaderButtonsWrapper) > Paper > Table`.

## 7. Tela de atendimento
Arquivos: `FE/pages/Tickets`, `FE/components/{TicketsManagerTabs,TicketsListCustom,TicketListItemCustom,Ticket,TicketHeader,TicketInfo,TicketActionButtonsCustom,TagsContainer,MessagesList,MessageInput,ContactDrawer,ContactTimeline,AwaitingReply,SuggestReply}`.

- **Lista** (360 px; 320 px até 1280): título "Conversas", ações em ícones (mostrar todos, ordenar, filtros, fechar todos, novo), busca com opção "msgs", pílulas com contador, seletor de filas, aviso "aguardando resposta".
- **Item:** avatar, selo do canal, nome, hora, prévia, não lidas, etiquetas (conexão, fila, atendente, N1), botão Aceitar; ações no hover.
- **Cabeçalho da conversa:** identidade clicável, canal, fila, responsável; copiar telefone, respostas rápidas, devolver, transferir, carteira, "Sem bot", Resolver, mais.
- **Mensagens:** recebidas em branco, enviadas em tom da primária, notas tracejadas, datas em pílula.
- **Composer:** abas Responder/Nota interna, "Sugerir resposta", emoji, anexos, assinatura, fluxo, áudio, agendar.
- **Painel do contato:** 320 px à direita: dados, mídias, busca, Kanban, observações, extras, linha do tempo.
- **Vazio:** "Nenhuma conversa aberta" / "Nada aqui!".

## 8. Demais telas

| Tela (rota) | Pasta em `FE/pages` | Desenho |
|---|---|---|
| Login | Login | novo (duas colunas) |
| Dashboard `/` | Dashboard | novo |
| Funil `/funil` | Funnel | novo |
| Automações `/automacoes` | Automations | novo (visto: claro, escuro, celular) |
| Propostas `/propostas` | Proposals | novo (visto: claro, escuro, celular) |
| Cadastro | Signup | já no tema; lote 4 alinhou o campo Plano (visto sem a lista de planos) |
| Contatos, Tags | Contacts, Tags | lote 1: estado vazio, ações discretas (vistos) |
| Tags Kanban, Carteiras | TagsKanban, Wallets | lote 3: estado vazio (visto) |
| Kanban | Kanban | lote 2: colunas e cartões novos (visto) |
| Chat interno | Chat | lote 3: cores do tema e aviso sem conversa (visto vazio; balões não alterados) |
| Respostas rápidas | QuickMessages | lote 1: estado vazio (visto) |
| Agendamentos | Schedules | lote 2: calendário no tema (visto, modo mês) |
| Campanhas e listas | Campaigns*, ContactList*, CampaignReport, Files | Listas e Arquivos com estado vazio (lote 3, vistos); demais antigos |
| Fluxos | FlowBuilder, FlowBuilderConfig, FlowDefault, CampaignsPhrase | listas no tema (lote 3, vistas); lote 4: quadro do editor segue o tema (visto); nós antigos; `mobile-styles.css` próprio |
| Relatórios | Reports, RelatorioVendas, Moments, CallHistoricals | Reports (estado vazio) e Moments (cartões no tema) no lote 3, vistos; demais antigos |
| Administração | Connections, Queues, Users, QueueIntegration, Prompts, N1Agent, MessagesAPI, BirthdaySettings, Settings, Financeiro | antigo, exceto: Filas e Usuários com estado vazio e Configurações sem as barras cinzas (lote 1, não vistos) |
| Super admin | Companies, AllConnections, Annoucements | Informativos com estado vazio (lote 3, visto) |
| Outras | Helps, ToDoList, Subscription | Ajuda com estado vazio (lote 3, visto) |

Lote 4: Conexões do super admin (cabeçalho estava invisível), Histórico de ligações, Tarefas, Relatório de vendas e botão "Cancelar" neutro nos modais.

Lote 3 também: Prompts e Integrações com estado vazio; Aniversário sem título repetido; Financeiro sem "Data inválida"; aviso de nova versão compacto no celular.

Abas de Configurações: Opções, Horários, Finalização do Atendimento, Empresas, Planos, Ajuda, Whitelabel.

### Dashboard
Filtro de período único, 4 indicadores principais, "aguardando resposta" e "conexões", faixa compacta de 8 métricas, gráficos (barras por hora/dia e por atendente), satisfação (NPS e barra segmentada), índice de avaliação, tabela de atendentes. Gráficos em Chart.js (`chartOptions.js`).

### Funil
Três indicadores, busca, ordenação, colunas com ícone, contagem, participação, total e barra; cartões com avatar, observação, valor e setas; arrastar com linha de destino. Estilos em `pages/Funnel/styles.js`.

## 9. Estados visuais
- **Carregando:** `BackdropLoading` (tela), `TableRowSkeleton` (tabelas), `TicketsListSkeleton`, `Skeleton` no dashboard, `CircularProgress` em botões. Várias telas não têm indicador.
- **Vazio:** cuidado nas telas novas; a maioria das listagens antigas mostra tabela vazia.
- **Erro:** `react-toastify` por `FE/errors/toastError.js` (container em `FE/routes/index.js`); `react-hot-toast` também é dependência. Sem página de erro global encontrada.
- **Sem permissão:** `ForbiddenPage`.

## 10. Animações e transições
Curtas (0,12–0,26 s) em hover, abas e cartões; elevação de 2 px nos cartões do funil. Classes em `FE/styles/animations.css`; `@keyframes` também em `BirthdayModal`, `VersionControl`, `Signup` e nós do FlowBuilder. `prefers-reduced-motion` reduz tudo (`tokens.css`).

## 11. Responsividade e mobile
- Rail vira gaveta abaixo de 600 px (verificado).
- Atendimentos mostra uma coluna por vez, com voltar (verificado).
- Login esconde a coluna da marca em telas pequenas (não verificado).
- Dashboard e funil têm grades adaptativas (não verificados).
- Tabelas ganham rolagem própria abaixo de 700 px (não verificado tela a tela).
- `user-scalable=no` impede zoom (acessibilidade).

## 12. Bibliotecas visuais
`@material-ui/core|icons|lab|pickers|data-grid` 4 (principal), `@mui/material|icons-material|x-date-pickers` 5, `react-icons`, FontAwesome, `bootstrap`/`react-bootstrap`, `styled-components`, `chart.js`, `recharts`, `emoji-mart`, `react-beautiful-dnd`, `react-trello`, `@xyflow/react`/`reactflow`/`react-flow-renderer`.
Regra prática: em código novo usar `makeStyles` do MUI 4; não adicionar biblioteca de UI.

## 13. O que foi visto no navegador
| Item | Visto |
|---|---|
| Casca, menus, gaveta móvel, modo escuro | 17/11 |
| Atendimentos (lista, conversa, nota, painel) | 17/11, antes do aviso, da sugestão e da linha do tempo |
| Login | 02/12, claro e desktop |
| Dashboard, Funil, sem resposta, sugestão (sem chave), linha do tempo, Tags, Respostas rápidas, Usuários, Contatos, Configurações | 02/12, claro, desktop |
| Escuro (Contatos, Funil); celular (Dashboard, Funil, lista) | 02/12 |
| Filas, Conexões, Campanhas | 02/12 |
| Telas do lote 3 | 02/12, claro; escuro só Chat interno e Painel; celular só Chat interno e Ajuda |

## 14. Problemas visuais conhecidos
mistura de MUI 4 e 5; avisos no console (`Tabs` sem valor válido, `size="large"` em `ChatPopover`); textos fora do i18n.

## 15. Como preservar a identidade
Usar tema e tokens; nunca fixar a cor primária; manter claro e escuro; reaproveitar os componentes da seção 6; ícones outline do Material; conferir em desktop e celular.
