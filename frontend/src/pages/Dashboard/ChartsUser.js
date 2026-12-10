// Equipe no período: uma barra por atendente. Mesma fonte de antes (/dashboard/ticketsUsers).
import React, { useEffect, useState, useContext } from "react";
import { makeStyles } from "@material-ui/core/styles";
import moment from "moment";
import { toast } from "react-toastify";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";

const useStyles = makeStyles((theme) => ({
  head: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 10,
    "& h3": { margin: 0, fontSize: 16, fontWeight: 700, color: theme.palette.text.primary },
    "& span": { fontSize: 12.5, color: theme.palette.text.secondary },
  },
  list: { maxHeight: 220, overflowY: "auto", margin: "6px 0 0", padding: 0, listStyle: "none", ...theme.scrollbarStylesSoft },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 110px) 1fr 40px",
    gap: 12,
    alignItems: "center",
    marginTop: 12,
    fontSize: 13,
    color: theme.palette.text.primary,
    "& > span:first-child": { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    "& > b": { textAlign: "right", fontVariantNumeric: "tabular-nums" },
  },
  track: { height: 10, borderRadius: 99, overflow: "hidden", background: "var(--surface-2)" },
  fill: {
    display: "block",
    height: "100%",
    borderRadius: 99,
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, var(--accent))`,
    transformOrigin: "left",
    animation: "$grow .9s var(--ease-out) both",
  },
  empty: { padding: "24px 0", fontSize: 13, color: theme.palette.text.secondary },
  "@keyframes grow": { from: { transform: "scaleX(0)" } },
}));

export const ChatsUser = ({ dateStart, dateEnd, online }) => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const [rows, setRows] = useState([]);
  const companyId = user.companyId;
  const start = dateStart || moment().format("YYYY-MM-DD");
  const end = dateEnd || moment().format("YYYY-MM-DD");

  useEffect(() => {
    if (!companyId) return undefined;
    let alive = true;
    (async () => {
      try {
        const { data } = await api.get(
          `/dashboard/ticketsUsers?initialDate=${start}&finalDate=${end}&companyId=${companyId}`
        );
        if (!alive) return;
        const sorted = (data?.data || [])
          .map((item) => ({ name: item.nome, value: Number(item.quantidade) || 0 }))
          .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
        setRows(sorted);
      } catch (error) {
        toast.error("Erro ao buscar informações dos tickets");
      }
    })();
    return () => {
      alive = false;
    };
  }, [companyId, start, end]);

  const max = Math.max(1, ...rows.map((r) => r.value));

  return (
    <>
      <div className={classes.head}>
        <h3>{i18n.t("dashboard.users.totalCallsUser")}</h3>
        {online && <span>{online} online</span>}
      </div>
      {rows.some((r) => r.value > 0) ? (
        <ul className={classes.list}>
          {rows.map((r) => (
            <li key={r.name} className={classes.row}>
              <span title={r.name}>{r.name}</span>
              <span className={classes.track}>
                <span className={classes.fill} style={{ width: `${(r.value / max) * 100}%` }} />
              </span>
              <b>{r.value}</b>
            </li>
          ))}
        </ul>
      ) : (
        <div className={classes.empty}>Nenhum atendimento no período</div>
      )}
    </>
  );
};
