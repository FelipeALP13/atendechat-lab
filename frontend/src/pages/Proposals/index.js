// Propostas ligadas ao funil. Fluxo adaptado do ZapFlow OS (MIT), ver THIRD_PARTY_NOTICES.md.
import React, { useCallback, useContext, useEffect, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
  Menu, MenuItem, Paper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@material-ui/core";
import MoreVertIcon from "@material-ui/icons/MoreVert";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableEmptyRow from "../../components/TableEmptyRow";
import ProposalDialog from "./ProposalDialog";
import printProposal from "./printProposal";

const STATUS = {
  draft: { label: "Rascunho", color: "#8b8b9a" },
  sent: { label: "Enviada", color: "#3b82f6" },
  accepted: { label: "Aceita", color: "#10b981" },
  rejected: { label: "Recusada", color: "#e0545f" },
};

const money = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const useStyles = makeStyles((theme) => ({
  paper: { flex: 1, overflow: "auto", ...theme.scrollbarStyles },
  status: { display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" },
  dot: { width: 8, height: 8, borderRadius: "50%" },
  link: { cursor: "pointer", fontWeight: 700, background: "none", border: 0, padding: 0, font: "inherit", color: "inherit", textAlign: "left" },
}));

const Proposals = () => {
  const classes = useStyles();
  const history = useHistory();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const isAdmin = user.profile === "admin";

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [menu, setMenu] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [moveDeal, setMoveDeal] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/proposals");
      setRows(data);
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Vindo do funil: abre a proposta já preenchida com o negócio.
  useEffect(() => {
    const deal = location.state?.deal;
    if (!deal) return;
    setEditing({ contact: deal.contact, deal: { id: deal.id }, title: deal.title, amount: deal.value });
    history.replace(location.pathname);
  }, [location, history]);

  const run = async (action, success) => {
    setBusy(true);
    try {
      await action();
      if (success) toast.success(success);
      setConfirm(null);
      await load();
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(false);
    }
  };

  const setStatus = (p, status, extra) => api.put(`/proposals/${p.id}/status`, { status, ...extra });

  const askSend = (p) => setConfirm({
    title: "Enviar pelo WhatsApp?",
    text: `O texto de "${p.title}" será enviado agora para ${p.contact?.name}, na conversa aberta.`,
    action: "Enviar",
    run: () => run(() => api.post(`/proposals/${p.id}/send`), "Proposta enviada"),
  });

  const askAccept = (p) => {
    setMoveDeal(true);
    setConfirm({
      title: "Marcar como aceita?",
      text: `"${p.title}" · ${money(p.amount)}`,
      action: "Marcar como aceita",
      deal: p.deal,
      run: (move) => run(() => setStatus(p, "accepted", { moveDealToWon: Boolean(p.deal) && move }), "Proposta aceita"),
    });
  };

  const askDelete = (p) => setConfirm({
    title: "Excluir proposta?",
    text: `"${p.title}" será excluída. Não é possível desfazer.`,
    action: "Excluir",
    run: () => run(() => api.delete(`/proposals/${p.id}`)),
  });

  const actionsOf = (p) => {
    const own = isAdmin || p.owner?.id === +user.id;
    return [
      { label: own && p.status === "draft" ? "Editar" : "Ver", run: () => setEditing(p) },
      { label: "Imprimir ou salvar PDF", run: () => !printProposal(p, user.company?.name) && toast.warn("Permita janelas pop-up para imprimir.") },
      own && p.status === "draft" && { label: "Enviar pelo WhatsApp", run: () => askSend(p) },
      own && p.status === "draft" && { label: "Registrar envio feito por fora", run: () => run(() => setStatus(p, "sent")) },
      own && p.status === "sent" && { label: "Marcar como aceita", run: () => askAccept(p) },
      own && p.status === "sent" && { label: "Marcar como recusada", run: () => run(() => setStatus(p, "rejected")) },
      own && p.status === "rejected" && { label: "Voltar para rascunho", run: () => run(() => setStatus(p, "draft")) },
      { label: "Duplicar", run: () => run(() => api.post(`/proposals/${p.id}/duplicate`), "Cópia criada") },
      own && ["draft", "rejected"].includes(p.status) && { label: "Excluir", run: () => askDelete(p) },
    ].filter(Boolean);
  };

  const term = search.trim().toLowerCase();
  const visible = rows.filter(
    (p) => (filter === "all" || p.status === filter) && (!term || `${p.title} ${p.contact?.name}`.toLowerCase().includes(term))
  );

  return (
    <MainContainer>
      <MainHeader>
        <Title>Propostas</Title>
        <MainHeaderButtonsWrapper>
          <TextField type="search" placeholder="Buscar proposta ou contato" variant="outlined" size="small" value={search}
            onChange={(e) => setSearch(e.target.value)} inputProps={{ "aria-label": "Buscar proposta ou contato" }} />
          <TextField select variant="outlined" size="small" value={filter} onChange={(e) => setFilter(e.target.value)}
            SelectProps={{ SelectDisplayProps: { "aria-label": "Filtrar por situação" } }}>
            <MenuItem value="all">Todas</MenuItem>
            {Object.entries(STATUS).map(([key, s]) => <MenuItem key={key} value={key}>{s.label}</MenuItem>)}
          </TextField>
          <Button variant="contained" color="primary" onClick={() => setEditing({})}>Nova proposta</Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>

      <Paper className={classes.paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Proposta</TableCell>
              <TableCell>Contato</TableCell>
              <TableCell align="right">Valor</TableCell>
              <TableCell>Situação</TableCell>
              <TableCell>Responsável</TableCell>
              <TableCell align="center">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>
                  <button type="button" className={classes.link} onClick={() => setEditing(p)}>{p.title}</button>
                  <Typography variant="caption" display="block" color="textSecondary">
                    {new Date(p.createdAt).toLocaleDateString("pt-BR")}{p.deal ? ` · negócio: ${p.deal.title}` : ""}
                  </Typography>
                </TableCell>
                <TableCell>{p.contact?.name}</TableCell>
                <TableCell align="right" style={{ whiteSpace: "nowrap" }}>{money(p.amount)}</TableCell>
                <TableCell>
                  <span className={classes.status}>
                    <span className={classes.dot} style={{ background: STATUS[p.status]?.color }} />
                    {STATUS[p.status]?.label || p.status}
                    {p.sentVia === "manual" && p.status === "sent" ? " (por fora)" : ""}
                  </span>
                </TableCell>
                <TableCell>{p.owner?.name || "—"}</TableCell>
                <TableCell align="center">
                  <IconButton size="small" aria-label={`Ações de ${p.title}`} onClick={(e) => setMenu({ anchor: e.currentTarget, proposal: p })}>
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!loading && !visible.length && (
              <TableEmptyRow columns={6} title={rows.length ? "Nada com esse filtro" : "Nenhuma proposta ainda"}
                hint={rows.length ? undefined : "Crie uma aqui ou a partir de um negócio no funil."} />
            )}
          </TableBody>
        </Table>
      </Paper>

      <Menu anchorEl={menu?.anchor} open={Boolean(menu)} onClose={() => setMenu(null)}>
        {menu && actionsOf(menu.proposal).map((a) => (
          <MenuItem key={a.label} disabled={busy} onClick={() => { setMenu(null); a.run(); }}>{a.label}</MenuItem>
        ))}
      </Menu>

      {confirm && (
        <Dialog open onClose={() => setConfirm(null)} maxWidth="xs" fullWidth>
          <DialogTitle>{confirm.title}</DialogTitle>
          <DialogContent>
            <Typography variant="body2">{confirm.text}</Typography>
            {confirm.deal && (
              <FormControlLabel
                control={<Checkbox color="primary" checked={moveDeal} onChange={(e) => setMoveDeal(e.target.checked)} />}
                label={`Mover o negócio "${confirm.deal.title}" para ganho no funil`}
              />
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirm(null)}>Cancelar</Button>
            <Button variant="contained" color="primary" disabled={busy} onClick={() => confirm.run(moveDeal)}>{confirm.action}</Button>
          </DialogActions>
        </Dialog>
      )}

      {editing && (
        <ProposalDialog
          proposal={editing.id && !isAdmin && editing.owner?.id !== +user.id ? { ...editing, status: "locked" } : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </MainContainer>
  );
};

export default Proposals;
