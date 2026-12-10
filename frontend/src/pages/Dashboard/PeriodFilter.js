import React, { useEffect, useState } from "react";
import clsx from "clsx";
import moment from "moment";
import { Button } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";

const FORMAT = "YYYY-MM-DD";

const presets = () => {
  const today = moment().format(FORMAT);
  return [
    { key: "today", label: "Hoje", start: today, end: today },
    { key: "7d", label: "7 dias", start: moment().subtract(6, "days").format(FORMAT), end: today },
    { key: "30d", label: "30 dias", start: moment().subtract(29, "days").format(FORMAT), end: today },
    { key: "month", label: "Este mês", start: moment().startOf("month").format(FORMAT), end: today },
  ];
};

const useStyles = makeStyles((theme) => ({
  bar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  segmented: {
    display: "inline-flex",
    gap: 2,
    padding: 3,
    borderRadius: 11,
    background: theme.palette.tabHeaderBackground,
    maxWidth: "100%",
    overflowX: "auto",
  },
  preset: {
    border: 0,
    height: 30,
    padding: "0 12px",
    borderRadius: 8,
    background: "transparent",
    cursor: "pointer",
    whiteSpace: "nowrap",
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 650,
    color: theme.palette.text.secondary,
    "&:hover": { color: theme.palette.text.primary },
  },
  presetActive: {
    background: theme.palette.background.paper,
    color: theme.palette.primary.main,
    boxShadow: "var(--shadow-sm)",
    "&:hover": { color: theme.palette.primary.main },
  },
  dates: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    color: theme.palette.text.secondary,
    fontSize: 13,
  },
  date: {
    height: 36,
    padding: "0 8px",
    borderRadius: 10,
    border: `1px solid ${theme.palette.divider}`,
    background: theme.palette.background.paper,
    color: theme.palette.text.primary,
    colorScheme: theme.palette.type,
    fontFamily: "inherit",
    fontSize: 13,
    "&:focus": {
      outline: "none",
      borderColor: theme.palette.primary.main,
      boxShadow: `0 0 0 3px ${theme.palette.primary.main}22`,
    },
  },
  apply: { height: 36 },
}));

const PeriodFilter = ({ dateStart, dateEnd, onChange }) => {
  const classes = useStyles();
  const [start, setStart] = useState(dateStart);
  const [end, setEnd] = useState(dateEnd);

  useEffect(() => {
    setStart(dateStart);
    setEnd(dateEnd);
  }, [dateStart, dateEnd]);

  const dirty = start !== dateStart || end !== dateEnd;
  const valid = Boolean(start && end) && start <= end;

  return (
    <div className={classes.bar}>
      <div className={classes.segmented} role="group" aria-label="Período">
        {presets().map((p) => {
          const active = p.start === dateStart && p.end === dateEnd;
          return (
            <button
              key={p.key}
              type="button"
              aria-pressed={active}
              className={clsx(classes.preset, active && classes.presetActive)}
              onClick={() => onChange(p.start, p.end)}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className={classes.dates}>
        <input
          type="date"
          aria-label="Data inicial"
          className={classes.date}
          value={start}
          max={end || undefined}
          onChange={(e) => setStart(e.target.value)}
        />
        até
        <input
          type="date"
          aria-label="Data final"
          className={classes.date}
          value={end}
          min={start || undefined}
          onChange={(e) => setEnd(e.target.value)}
        />
        {dirty && (
          <Button
            variant="contained"
            color="primary"
            className={classes.apply}
            disabled={!valid}
            onClick={() => onChange(start, end)}
          >
            Aplicar
          </Button>
        )}
      </div>
    </div>
  );
};

export default PeriodFilter;
