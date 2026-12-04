// Funil de vendas. UX adaptada do ZapFlow OS (MIT), ver THIRD_PARTY_NOTICES.md.
import React, { useCallback, useContext, useEffect, useState } from "react";
import clsx from "clsx";
import { useHistory } from "react-router-dom";
import { Avatar, Button, IconButton, Tooltip } from "@material-ui/core";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import FiberManualRecordIcon from "@material-ui/icons/FiberManualRecord";
import CheckCircleOutlineIcon from "@material-ui/icons/CheckCircleOutline";
import HighlightOffIcon from "@material-ui/icons/HighlightOff";
import EditOutlinedIcon from "@material-ui/icons/EditOutlined";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { avatarGradient, initialsOf } from "../../utils/avatar";
import useStyles, { toneOf } from "./styles";
import DealDialog from "./DealDialog";
import StagesDialog from "./StagesDialog";

const money = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const sum = (list) => list.reduce((total, d) => total + d.value, 0);

const SORTS = {
  manual: (a, b) => a.position - b.position,
  value: (a, b) => b.value - a.value,
  recent: (a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)),
};

const Funnel = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const isAdmin = user.profile === "admin";

  const [board, setBoard] = useState({ stages: [], deals: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("manual");
  const [editing, setEditing] = useState(null);
  const [editingStages, setEditingStages] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [drop, setDrop] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/funnel");
      setBoard(data);
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const move = async (id, stageId, position) => {
    const before = board;
    // Atualização otimista; volta ao estado anterior se o servidor recusar.
    setBoard({ ...board, deals: board.deals.map((d) => (d.id === id ? { ...d, stageId, position: (position ?? 9999) - 0.5 } : d)) });
    try {
      await api.put(`/funnel/deals/${id}/move`, position === undefined ? { stageId } : { stageId, position });
      await load();
    } catch (err) {
      setBoard(before);
      toastError(err);
    }
  };

  const endDrag = () => {
    setDragId(null);
    setDrop(null);
  };

  const { stages, deals } = board;
  const term = search.trim().toLowerCase();
  const visible = term
    ? deals.filter((d) => `${d.title} ${d.contact?.name}`.toLowerCase().includes(term))
    : deals;
  // Arrastar para uma posição só faz sentido na ordem manual e sem filtro.
  const canPosition = sort === "manual" && !term;

  const kindOf = Object.fromEntries(stages.map((s) => [s.id, s.kind]));
  const open = deals.filter((d) => kindOf[d.stageId] === "open");
  const won = deals.filter((d) => kindOf[d.stageId] === "won");
  const closed = deals.filter((d) => kindOf[d.stageId] !== "open").length;
  const boardTotal = sum(deals);

  return (
    <div className={classes.page}>
      <div className={classes.head}>
        <div>
          <h2 className={classes.title}>Funil de vendas</h2>
          <p className={classes.subtitle}>Arraste os negócios entre as etapas.</p>
        </div>
        <div className={classes.tools}>
          <input type="search" placeholder="Buscar negócio ou contato" aria-label="Buscar" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select aria-label="Ordenar" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="manual">Ordem manual</option>
            <option value="value">Maior valor</option>
            <option value="recent">Mais recentes</option>
          </select>
          {isAdmin && <Button variant="outlined" onClick={() => setEditingStages(true)}>Etapas</Button>}
          <Button variant="contained" color="primary" disabled={!stages.length} onClick={() => setEditing({})}>Novo negócio</Button>
        </div>
      </div>

      <div className={classes.kpis}>
        <div className={classes.kpi}><small>Em negociação</small><strong>{money(sum(open))}</strong><span>{open.length} negócio(s)</span></div>
        <div className={classes.kpi}><small>Ganhos</small><strong>{money(sum(won))}</strong><span>{won.length} negócio(s)</span></div>
        <div className={classes.kpi}><small>Conversão dos encerrados</small><strong>{closed ? `${Math.round((won.length / closed) * 100)}%` : "—"}</strong><span>{closed} encerrado(s)</span></div>
      </div>

      <div className={classes.board} aria-busy={loading}>
        {stages.map((stage, stageIndex) => {
          const list = visible.filter((d) => d.stageId === stage.id).sort(SORTS[sort]);
          const total = sum(list);
          const share = boardTotal > 0 ? Math.round((total / boardTotal) * 100) : 0;
          const tone = toneOf(stage, stageIndex);
          const isTarget = dragId !== null && drop?.stageId === stage.id;
          const Icon = stage.kind === "won" ? CheckCircleOutlineIcon : stage.kind === "lost" ? HighlightOffIcon : FiberManualRecordIcon;
          const previous = stages[stageIndex - 1];
          const next = stages[stageIndex + 1];

          return (
            <section
              key={stage.id}
              className={classes.column}
              style={isTarget ? { borderColor: tone, borderStyle: "dashed" } : undefined}
              onDragOver={(e) => {
                if (dragId === null) return;
                e.preventDefault();
                if (drop?.stageId !== stage.id) setDrop({ stageId: stage.id, index: list.length });
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId !== null) {
                  // O índice enviado ao servidor não conta o próprio cartão arrastado.
                  const from = list.findIndex((d) => d.id === dragId);
                  let index = drop?.stageId === stage.id ? drop.index : list.length;
                  if (from !== -1 && from < index) index -= 1;
                  move(dragId, stage.id, canPosition ? index : undefined);
                }
                endDrag();
              }}
            >
              <header className={classes.columnHead}>
                <div className={classes.row}>
                  <span className={classes.stageIcon} style={{ color: tone, background: `${tone}1f` }}><Icon /></span>
                  <span className={classes.stageName}>{stage.name}</span>
                  <span className={classes.count}>{list.length}</span>
                  <span className={classes.share}>{share}%</span>
                </div>
                <div className={classes.total}>{money(total)}</div>
                <div className={classes.track}><span style={{ width: `${list.length ? Math.max(share, 4) : 0}%`, background: tone }} /></div>
              </header>

              <div className={classes.items}>
                {!list.length && <div className={classes.empty}>{loading ? "Carregando…" : "Solte um negócio aqui"}</div>}
                {list.map((deal, i) => (
                  <React.Fragment key={deal.id}>
                    {isTarget && canPosition && drop.index === i && <div className={classes.dropLine} />}
                    <article
                      draggable
                      className={clsx(classes.card, dragId === deal.id && classes.dragging)}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", String(deal.id));
                        e.dataTransfer.effectAllowed = "move";
                        setDragId(deal.id);
                      }}
                      onDragEnd={endDrag}
                      onDragOver={(e) => {
                        if (dragId === null) return;
                        e.preventDefault();
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        const index = e.clientY < rect.top + rect.height / 2 ? i : i + 1;
                        if (drop?.stageId !== stage.id || drop.index !== index) setDrop({ stageId: stage.id, index });
                      }}
                      onClick={() => setEditing(deal)}
                    >
                      <div className={classes.row}>
                        <Avatar className={classes.avatar} src={deal.contact?.urlPicture || undefined} style={{ background: avatarGradient(deal.contact?.name) }}>
                          {initialsOf(deal.contact?.name)}
                        </Avatar>
                        <div className={classes.ident}>
                          <strong title={deal.title}>{deal.title}</strong>
                          <span>{deal.contact?.name}{deal.owner ? ` · ${deal.owner.name}` : ""}</span>
                        </div>
                      </div>
                      {deal.notes && <p className={classes.notes}>{deal.notes}</p>}
                      <div className={classes.foot}>
                        <span className={classes.value}>{money(deal.value)}</span>
                        <div className={classes.actions} onClick={(e) => e.stopPropagation()}>
                          {previous && (
                            <Tooltip title={`Voltar para ${previous.name}`}>
                              <IconButton aria-label={`Voltar ${deal.title} para ${previous.name}`} onClick={() => move(deal.id, previous.id)}><ChevronLeftIcon /></IconButton>
                            </Tooltip>
                          )}
                          {deal.ticketUuid && (
                            <Tooltip title="Abrir conversa">
                              <IconButton aria-label={`Abrir conversa de ${deal.contact?.name}`} onClick={() => history.push(`/tickets/${deal.ticketUuid}`)}><ChatBubbleOutlineIcon /></IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Editar e ver histórico">
                            <IconButton aria-label={`Editar ${deal.title}`} onClick={() => setEditing(deal)}><EditOutlinedIcon /></IconButton>
                          </Tooltip>
                          {next && (
                            <Tooltip title={`Avançar para ${next.name}`}>
                              <IconButton aria-label={`Avançar ${deal.title} para ${next.name}`} onClick={() => move(deal.id, next.id)}><ChevronRightIcon /></IconButton>
                            </Tooltip>
                          )}
                        </div>
                      </div>
                    </article>
                  </React.Fragment>
                ))}
                {isTarget && canPosition && drop.index >= list.length && <div className={classes.dropLine} />}
              </div>
            </section>
          );
        })}
      </div>

      {editing && (
        <DealDialog
          classes={classes}
          deal={editing}
          stages={stages}
          canDelete={isAdmin || editing.owner?.id === +user.id}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
      {editingStages && (
        <StagesDialog
          classes={classes}
          stages={stages}
          onClose={() => setEditingStages(false)}
          onSaved={() => {
            setEditingStages(false);
            load();
          }}
        />
      )}
    </div>
  );
};

export default Funnel;
