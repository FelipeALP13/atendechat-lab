// Ctrl K: ir a qualquer tela que o menu do usuário já mostra (mesmas permissões).
import React, { useEffect, useState } from "react";
import clsx from "clsx";
import { useHistory } from "react-router-dom";
import { Dialog } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";

const useStyles = makeStyles((theme) => ({
  container: { alignItems: "flex-start" },
  paper: { marginTop: "14vh", borderRadius: 20, overflow: "hidden" },
  input: {
    width: "100%",
    padding: "18px 20px",
    border: 0,
    borderBottom: `1px solid ${theme.palette.divider}`,
    outline: "none",
    background: "transparent",
    color: theme.palette.text.primary,
    fontFamily: "inherit",
    fontSize: 17,
  },
  list: { maxHeight: 360, overflowY: "auto", padding: 6, ...theme.scrollbarStylesSoft },
  option: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: "11px 14px",
    border: 0,
    borderRadius: 10,
    background: "transparent",
    color: theme.palette.text.primary,
    fontFamily: "inherit",
    fontSize: 14,
    textAlign: "left",
    cursor: "pointer",
    "& .MuiSvgIcon-root": { fontSize: 19, color: theme.palette.text.secondary },
    "& small": { marginLeft: "auto", color: theme.palette.text.secondary },
  },
  active: { background: "var(--surface-2)" },
  empty: { padding: 20, fontSize: 14, color: theme.palette.text.secondary },
}));

const normalize = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const destinations = (sections) =>
  sections.flatMap((section) =>
    section.children
      ? section.children.map((child) => ({ ...child, group: section.label }))
      : [{ to: section.to, label: section.label, icon: section.icon }]
  );

const CommandPalette = ({ open, onOpen, onClose, sections, actions = [] }) => {
  const classes = useStyles();
  const history = useHistory();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpen();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpen]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
    }
  }, [open]);

  const all = [...destinations(sections), ...actions];
  const term = normalize(query.trim());
  const results = term ? all.filter((item) => normalize(`${item.label} ${item.group || ""}`).includes(term)) : all;

  const choose = (item) => {
    if (!item) return;
    onClose();
    if (item.run) item.run();
    else if (item.external) window.open(item.to, "_blank", "noopener,noreferrer");
    else history.push(item.to);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setIndex((i) => (results.length ? (i + step + results.length) % results.length : 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      choose(results[index]);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-label="Ir para"
      classes={{ scrollPaper: classes.container, paper: classes.paper }}
    >
      <input
        autoFocus
        className={classes.input}
        placeholder="Para onde vamos?"
        aria-label="Buscar tela ou ação"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIndex(0);
        }}
        onKeyDown={onKeyDown}
      />
      <div className={classes.list} role="listbox">
        {!results.length && <div className={classes.empty}>Nada encontrado.</div>}
        {results.map((item, i) => (
          <button
            key={item.to || item.label}
            type="button"
            role="option"
            aria-selected={i === index}
            ref={(node) => i === index && node?.scrollIntoView({ block: "nearest" })}
            className={clsx(classes.option, i === index && classes.active)}
            onMouseMove={() => setIndex(i)}
            onClick={() => choose(item)}
          >
            {item.icon}
            {item.label}
            {item.group && <small>{item.group}</small>}
          </button>
        ))}
      </div>
    </Dialog>
  );
};

export default CommandPalette;
