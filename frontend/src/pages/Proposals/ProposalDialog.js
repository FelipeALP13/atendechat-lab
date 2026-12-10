import React, { useEffect, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from "@material-ui/core";
import Autocomplete from "@material-ui/lab/Autocomplete";

import api from "../../services/api";
import toastError from "../../errors/toastError";

const fieldGap = { display: "flex", flexDirection: "column", gap: 14, minWidth: 0 };

const ProposalDialog = ({ proposal, onClose, onSaved }) => {
  const isNew = !proposal.id;
  const readOnly = !isNew && proposal.status !== "draft";
  const [contact, setContact] = useState(proposal.contact || null);
  const [title, setTitle] = useState(proposal.title || "");
  const [content, setContent] = useState(proposal.content || "");
  const [amount, setAmount] = useState(proposal.amount ?? "");
  const [dealId, setDealId] = useState(proposal.deal?.id || "");
  const [deals, setDeals] = useState([]);
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (readOnly) return undefined;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/contacts", { params: { searchParam: search, pageNumber: 1 } });
        setOptions(data.contacts || []);
      } catch (err) {
        toastError(err);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [search, readOnly]);

  useEffect(() => {
    api.get("/funnel").then(({ data }) => setDeals(data.deals)).catch(toastError);
  }, []);

  const contactDeals = deals.filter((d) => d.contact?.id === contact?.id);

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      title: title.trim(),
      content: content.trim(),
      amount: Number(amount) || 0,
      contactId: contact.id,
      dealId: dealId || null,
    };
    setSaving(true);
    try {
      if (isNew) await api.post("/proposals", body);
      else await api.put(`/proposals/${proposal.id}`, body);
      onSaved();
    } catch (err) {
      toastError(err);
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={submit}>
        <DialogTitle>{isNew ? "Nova proposta" : readOnly ? "Proposta" : "Editar proposta"}</DialogTitle>
        <DialogContent style={fieldGap}>
          <Autocomplete
            options={options}
            value={contact}
            disabled={readOnly}
            filterOptions={(x) => x}
            getOptionLabel={(o) => o.name || ""}
            getOptionSelected={(o, v) => o.id === v.id}
            onChange={(e, v) => {
              setContact(v);
              setDealId("");
            }}
            onInputChange={(e, v, reason) => reason === "input" && setSearch(v)}
            noOptionsText="Nenhum contato encontrado"
            renderInput={(params) => <TextField {...params} label="Contato" variant="outlined" size="small" />}
          />
          <TextField select label="Negócio do funil (opcional)" value={contactDeals.some((d) => d.id === dealId) ? dealId : ""} disabled={readOnly || !contact}
            onChange={(e) => {
              const deal = contactDeals.find((d) => d.id === e.target.value);
              setDealId(e.target.value);
              if (deal && amount === "") setAmount(deal.value);
            }}
            variant="outlined" size="small" helperText={contact && !contactDeals.length ? "Este contato não tem negócio no funil." : undefined}>
            <MenuItem value="">Nenhum</MenuItem>
            {contactDeals.map((d) => <MenuItem key={d.id} value={d.id}>{d.title}</MenuItem>)}
          </TextField>
          <TextField label="Título" value={title} disabled={readOnly} onChange={(e) => setTitle(e.target.value)} variant="outlined" size="small" inputProps={{ maxLength: 120 }} />
          <TextField label="Texto da proposta" value={content} disabled={readOnly} onChange={(e) => setContent(e.target.value)} variant="outlined" multiline minRows={8}
            inputProps={{ maxLength: 3500 }} helperText={`${content.length}/3500 · este texto é o que o cliente recebe`} />
          <TextField label="Valor (R$)" type="number" value={amount} disabled={readOnly} onChange={(e) => setAmount(e.target.value)} variant="outlined" size="small" inputProps={{ min: 0, step: "0.01" }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{readOnly ? "Fechar" : "Cancelar"}</Button>
          {!readOnly && (
            <Button type="submit" variant="contained" color="primary" disabled={saving || !contact || title.trim().length < 2 || content.trim().length < 2}>
              Salvar
            </Button>
          )}
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ProposalDialog;
