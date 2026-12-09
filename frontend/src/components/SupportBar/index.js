import React, { useEffect, useState } from "react";
import { MenuItem, TextField } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { PRIORITIES, SUPPORT_STATUSES } from "../../helpers/support";

const useStyles = makeStyles((theme) => ({
  bar: {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(1),
    padding: theme.spacing(1, 1.5, 0.5),
    background: theme.palette.background.paper
  },
  priority: { width: 150 },
  status: { width: 240, maxWidth: "100%" },
  category: { width: 220, maxWidth: "100%" }
}));

/** Categoria, prioridade e situação da conversa aberta. */
const SupportBar = ({ ticket }) => {
  const classes = useStyles();
  const [value, setValue] = useState({
    priority: "normal",
    supportStatus: "",
    categoryId: ""
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api
      .get("/ticketFinalizationReasons")
      .then(({ data }) => setCategories(data))
      .catch(toastError);
  }, []);

  useEffect(() => {
    setValue({
      priority: ticket?.priority || "normal",
      supportStatus: ticket?.supportStatus || "",
      categoryId: ticket?.categoryId || ""
    });
  }, [ticket?.id, ticket?.priority, ticket?.supportStatus, ticket?.categoryId]);

  if (!ticket?.id) return null;

  const change = async (field, next) => {
    const previous = value;
    setValue({ ...value, [field]: next });
    try {
      await api.put(`/attendance/tickets/${ticket.id}/support`, { [field]: next });
    } catch (err) {
      setValue(previous);
      toastError(err);
    }
  };

  return (
    <div className={classes.bar}>
      <TextField
        select
        size="small"
        variant="outlined"
        label="Categoria"
        className={classes.category}
        value={categories.some((c) => c.id === value.categoryId) ? value.categoryId : ""}
        onChange={(e) => change("categoryId", e.target.value)}
        SelectProps={{ displayEmpty: true }}
        InputLabelProps={{ shrink: true }}
      >
        <MenuItem value="">
          {categories.length ? "Sem categoria" : "Nenhuma cadastrada"}
        </MenuItem>
        {categories.map((c) => (
          <MenuItem key={c.id} value={c.id}>
            {c.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        variant="outlined"
        label="Prioridade"
        className={classes.priority}
        value={value.priority}
        onChange={(e) => change("priority", e.target.value)}
      >
        {PRIORITIES.map((p) => (
          <MenuItem key={p.value} value={p.value}>
            {p.label}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        variant="outlined"
        label="Situação"
        className={classes.status}
        value={value.supportStatus}
        disabled={ticket.status === "closed"}
        onChange={(e) => change("supportStatus", e.target.value)}
        SelectProps={{ displayEmpty: true }}
        InputLabelProps={{ shrink: true }}
      >
        <MenuItem value="">Em andamento</MenuItem>
        {SUPPORT_STATUSES.map((s) => (
          <MenuItem key={s.value} value={s.value}>
            {s.label}
          </MenuItem>
        ))}
      </TextField>
    </div>
  );
};

export default SupportBar;
