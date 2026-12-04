import React, { useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, TextField } from "@material-ui/core";
import ArrowUpwardIcon from "@material-ui/icons/ArrowUpward";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";

import api from "../../services/api";
import toastError from "../../errors/toastError";

const StagesDialog = ({ classes, stages, onClose, onSaved }) => {
  const [rows, setRows] = useState(stages.map((s) => ({ ...s, key: s.id })));
  const patch = (key, change) => setRows(rows.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const moveUp = (i) => setRows(rows.map((r, n) => (n === i - 1 ? rows[i] : n === i ? rows[i - 1] : r)));

  const save = async () => {
    try {
      await api.put("/funnel/stages", {
        stages: rows.map(({ id, name, kind }) => ({ ...(id ? { id } : {}), name: name.trim(), kind })),
      });
      onSaved();
    } catch (err) {
      toastError(err);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Etapas do funil</DialogTitle>
      <DialogContent>
        {rows.map((row, i) => (
          <div key={row.key} className={classes.stageRow}>
            <TextField value={row.name} onChange={(e) => patch(row.key, { name: e.target.value })} variant="outlined" size="small" inputProps={{ maxLength: 40, "aria-label": "Nome da etapa" }} />
            <TextField select value={row.kind} onChange={(e) => patch(row.key, { kind: e.target.value })} variant="outlined" size="small">
              <MenuItem value="open">Em aberto</MenuItem>
              <MenuItem value="won">Ganho</MenuItem>
              <MenuItem value="lost">Perdido</MenuItem>
            </TextField>
            <span>
              <IconButton size="small" aria-label="Subir etapa" disabled={i === 0} onClick={() => moveUp(i)}><ArrowUpwardIcon fontSize="small" /></IconButton>
              <IconButton size="small" aria-label="Remover etapa" disabled={rows.length <= 2} onClick={() => setRows(rows.filter((r) => r.key !== row.key))}><DeleteOutlineIcon fontSize="small" /></IconButton>
            </span>
          </div>
        ))}
        <Button disabled={rows.length >= 10} onClick={() => setRows([...rows, { key: `new-${Date.now()}`, name: "", kind: "open" }])}>
          + Adicionar etapa
        </Button>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" color="primary" onClick={save} disabled={rows.some((r) => r.name.trim().length < 2)}>Salvar etapas</Button>
      </DialogActions>
    </Dialog>
  );
};

export default StagesDialog;
