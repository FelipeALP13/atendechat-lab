// Faixa de quem está sem resposta: uma linha só, da espera mais longa para a mais curta.
// Os dados são os mesmos de /attendance/awaiting; nada aqui é estimado.
import React, { useContext, useEffect, useState } from "react";
import clsx from "clsx";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";

import { AwaitingContext, waitingFor } from "../../hooks/useAwaiting";
import { avatarGradient, initialsOf } from "../../utils/avatar";

const LATE_MINUTES = 15;

const useStyles = makeStyles((theme) => ({
  bar: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
    height: 48,
    padding: "0 6px 0 8px",
    borderRadius: 14,
    border: `1px solid ${theme.palette.divider}`,
    background: theme.palette.background.paper,
    boxShadow: "var(--shadow-sm)",
    color: theme.palette.text.primary,
    [theme.breakpoints.down("xs")]: { borderRadius: 0, borderWidth: "0 0 1px" },
  },
  count: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: 8,
    margin: 0,
    fontSize: 13,
    fontWeight: 700,
    whiteSpace: "nowrap",
    "& b": {
      minWidth: 30,
      height: 30,
      padding: "0 8px",
      display: "grid",
      placeItems: "center",
      borderRadius: 10,
      color: "#fff",
      fontFamily: "var(--font-display)",
      fontSize: 17,
      fontVariantNumeric: "tabular-nums",
      background: `linear-gradient(120deg, ${theme.palette.primary.main}, color-mix(in srgb, ${theme.palette.primary.main} 55%, var(--accent)))`,
    },
    [theme.breakpoints.down("xs")]: { "& span": { display: "none" } },
  },
  list: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    gap: 8,
    overflowX: "auto",
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
  },
  person: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: 8,
    height: 34,
    padding: "0 12px 0 4px",
    borderRadius: 99,
    border: `1px solid ${theme.palette.divider}`,
    background: "transparent",
    color: "inherit",
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: 12.5,
    fontWeight: 600,
    whiteSpace: "nowrap",
    transition: "background-color .15s ease, border-color .15s ease",
    "&:hover": { background: "var(--surface-2)", borderColor: theme.palette.primary.main },
    "& i": {
      width: 26,
      height: 26,
      display: "grid",
      placeItems: "center",
      borderRadius: "50%",
      color: "#fff",
      fontStyle: "normal",
      fontSize: 10,
      fontWeight: 700,
    },
    "& small": { fontSize: 12, fontWeight: 500, color: theme.palette.text.secondary },
  },
  late: { "& small": { color: "var(--danger)", fontWeight: 700 } },
  free: { fontSize: 13, color: theme.palette.text.secondary },
}));

const LiveLane = ({ className }) => {
  const classes = useStyles();
  const history = useHistory();
  const awaiting = useContext(AwaitingContext);
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  const queue = [...awaiting].sort((a, b) => new Date(a.since) - new Date(b.since));

  return (
    <section className={clsx(classes.bar, className)} aria-label="Quem está esperando">
      <h2 className={classes.count}>
        <b>{queue.length}</b>
        <span>sem resposta</span>
      </h2>

      {queue.length ? (
        <div className={classes.list}>
          {queue.map((item) => {
            const late = Date.now() - new Date(item.since).getTime() >= LATE_MINUTES * 60000;
            return (
              <button
                key={item.id}
                type="button"
                className={clsx(classes.person, late && classes.late)}
                title={`${item.contactName} está sem resposta há ${waitingFor(item.since)}`}
                onClick={() => history.push(`/tickets/${item.uuid}`)}
              >
                <i style={{ background: avatarGradient(item.contactName) }}>{initialsOf(item.contactName)}</i>
                {item.contactName}
                <small>há {waitingFor(item.since)}</small>
              </button>
            );
          })}
        </div>
      ) : (
        <span className={classes.free}>Tudo respondido.</span>
      )}
    </section>
  );
};

export default LiveLane;
