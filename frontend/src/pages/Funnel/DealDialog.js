import React, { useEffect, useState } from "react";
import moment from "moment";
import { useHistory } from "react-router-dom";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from "@material-ui/core";
import Autocomplete from "@material-ui/lab/Autocomplete";

import api from "../../services/api";
import toastError from "../../errors/toastError";

const DealDialog = ({ classes, deal, stages, canDelete, onClose, onSaved }) => {
  const router = useHistory();
  const isNew = !deal.id;
  const [title, setTitle] = useState(deal.title || "");
  const [value, setValue] = useState(deal.value ?? "");
  const [notes, setNotes] = useState(deal.notes || "");
  const [stageId, setStageId] = useState(deal.stageId || stages[0]?.id);
  const [contact, setContact] = useState(deal.contact || null);
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [history, setHistory] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew) return undefined;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/contacts", { params: { searchParam: search, pageNumber: 1 } });
        setOptions(data.contacts || []);
      } catch (err) {
        toastError(err);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [search, isNew]);

  useEffect(() => {
    if (isNew) return;
    api.get(`/funnel/deals/${deal.id}/history`).then(({ data }) => setHistory(data)).catch(toastError);
  }, [deal.id, isNew]);

  const run = async (action) => {
    setSaving(true);
    try {
      await action();
      onSaved();
    } catch (err) {
      toastError(err);
      setSaving(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const body = { title: title.trim(), value: Number(value) || 0, notes, contactId: contact.id, stageId };
    run(async () => {
      if (isNew) {
        await api.post("/funnel/deals", body);
        return;
      }
      await api.put(`/funnel/deals/${deal.id}`, body);
      if (stageId !== deal.stageId) await api.put(`/funnel/deals/${deal.id}/move`, { stageId });
    });
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={submit}>
        <DialogTitle>{isNew ? "Novo negócio" : "Editar negócio"}</DialogTitle>
        <DialogContent className={classes.form}>
          {isNew ? (
            <Autocomplete
              options={options}
              value={contact}
              filterOptions={(x) => x}
              getOptionLabel={(o) => o.name || ""}
              getOptionSelected={(o, v) => o.id === v.id}
              onChange={(e, v) => {
                setContact(v);
                if (v && !title) setTitle(v.name);
              }}
              onInputChange={(e, v, reason) => reason === "input" && setSearch(v)}
              noOptionsText="Nenhum contato encontrado"
              renderInput={(params) => <TextField {...params} label="Contato" variant="outlined" size="small" />}
            />
          ) : (
            <TextField label="Contato" value={contact?.name || ""} variant="outlined" size="small" disabled />
          )}
          <TextField label="Título do negócio" value={title} onChange={(e) => setTitle(e.target.value)} variant="outlined" size="small" inputProps={{ maxLength: 120 }} />
          <TextField label="Valor (R$)" type="number" value={value} onChange={(e) => setValue(e.target.value)} variant="outlined" size="small" inputProps={{ min: 0, step: "0.01" }} />
          <TextField select label="Etapa" value={stageId} onChange={(e) => setStageId(e.target.value)} variant="outlined" size="small">
            {stages.map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
          </TextField>
          <TextField label="Observações" value={notes} onChange={(e) => setNotes(e.target.value)} variant="outlined" multiline rows={3} inputProps={{ maxLength: 2000 }} />
          {history.length > 0 && (
            <ul className={classes.timeline} aria-label="Histórico">
              {history.map((h) => (
                <li key={h.id}>
                  {h.fromStage ? `${h.fromStage} → ${h.toStage}` : `Criado em ${h.toStage}`}
                  <small>{[h.userName, moment(h.createdAt).format("DD/MM/YYYY HH:mm")].filter(Boolean).join(" · ")}</small>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
        <DialogActions>
          {!isNew && canDelete && (
            <Button
              style={{ marginRight: "auto", color: "var(--danger)" }}
              disabled={saving}
              onClick={() => (confirming ? run(() => api.delete(`/funnel/deals/${deal.id}`)) : setConfirming(true))}
            >
              {confirming ? "Confirmar exclusão" : "Excluir"}
            </Button>
          )}
          {!isNew && (
            <Button color="primary" onClick={() => router.push("/propostas", { deal })}>Criar proposta</Button>
          )}
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" color="primary" disabled={saving || !contact || title.trim().length < 2}>
            Salvar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default DealDialog;
