import React, { useEffect, useState } from "react";
import { Box, TextField } from "@material-ui/core";
import Autocomplete from "@material-ui/lab/Autocomplete";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { PRIORITIES, SUPPORT_STATUSES } from "../../helpers/support";

const Field = ({ label, options, selected, onChange }) => (
  <Box style={{ padding: "0px 10px 10px" }}>
    <Autocomplete
      multiple
      size="small"
      options={options}
      value={selected}
      onChange={(e, value) => onChange(value)}
      getOptionLabel={(option) => option.label}
      renderInput={(params) => (
        <TextField {...params} variant="outlined" placeholder={label} />
      )}
    />
  </Box>
);

/** Categoria, prioridade e situação na busca de conversas. */
export function SupportFilter({ onFiltered }) {
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState({
    categoryIds: [],
    priorities: [],
    supportStatuses: []
  });

  useEffect(() => {
    api
      .get("/ticketFinalizationReasons")
      .then(({ data }) =>
        setCategories(data.map((c) => ({ value: c.id, label: c.name })))
      )
      .catch(toastError);
  }, []);

  const change = (key) => (value) => {
    const next = { ...selected, [key]: value };
    setSelected(next);
    onFiltered({
      categoryIds: next.categoryIds.map((o) => o.value),
      priorities: next.priorities.map((o) => o.value),
      supportStatuses: next.supportStatuses.map((o) => o.value)
    });
  };

  return (
    <>
      {categories.length > 0 && (
        <Field
          label="Categoria"
          options={categories}
          selected={selected.categoryIds}
          onChange={change("categoryIds")}
        />
      )}
      <Field
        label="Prioridade"
        options={PRIORITIES}
        selected={selected.priorities}
        onChange={change("priorities")}
      />
      <Field
        label="Situação do suporte"
        options={SUPPORT_STATUSES}
        selected={selected.supportStatuses}
        onChange={change("supportStatuses")}
      />
    </>
  );
}
