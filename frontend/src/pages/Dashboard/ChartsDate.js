// Destaque do painel: atendimentos abertos no período, em número grande e curva.
// Mesma fonte de antes (/dashboard/ticketsDay); só mudou o desenho.
import React, { useEffect, useState, useContext } from "react";
import { makeStyles } from "@material-ui/core/styles";
import moment from "moment";
import { toast } from "react-toastify";

import api from "../../services/api";
import { AuthContext } from "../../context/Auth/AuthContext";
import useCountUp from "../../hooks/useCountUp";

const WIDTH = 600;
const HEIGHT = 200;

const useStyles = makeStyles((theme) => ({
  title: { margin: 0, fontSize: 16, fontWeight: 700, color: theme.palette.text.primary },
  number: {
    marginTop: 6,
    fontFamily: "var(--font-display)",
    fontSize: "clamp(64px, 9vw, 128px)",
    fontWeight: 800,
    lineHeight: 0.9,
    letterSpacing: "-0.04em",
    fontVariantNumeric: "tabular-nums",
    color: theme.palette.text.primary,
  },
  hint: { marginTop: 8, fontSize: 13, color: theme.palette.text.secondary },
  chartWrap: { position: "relative", marginTop: "auto", paddingTop: 16 },
  chart: { display: "block", width: "100%", height: 200, overflow: "visible" },
  line: {
    fill: "none",
    stroke: theme.palette.primary.main,
    strokeWidth: 3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    vectorEffect: "non-scaling-stroke",
    animation: "$reveal 1.4s var(--ease-out) both",
  },
  area: { fill: theme.palette.primary.main, opacity: 0.12, animation: "$reveal 1.4s var(--ease-out) both" },
  hit: { fill: "transparent", "&:hover": { fill: theme.palette.primary.main, opacity: 0.14 } },
  axis: { display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: theme.palette.text.secondary },
  empty: {
    marginTop: "auto",
    height: 200,
    display: "grid",
    placeItems: "center",
    borderRadius: 16,
    background: "var(--surface-2)",
    fontSize: 13,
    color: theme.palette.text.secondary,
  },
  "@keyframes reveal": {
    from: { clipPath: "inset(0 100% 0 0)" },
    to: { clipPath: "inset(0 0 0 0)" },
  },
}));

// A API só devolve horas/dias com tickets: completa os vazios para o eixo do tempo ser real.
export const buildSeries = (records, start, end) => {
  if (start === end) {
    const byHour = {};
    records.forEach((r) => {
      byHour[Number(r.horario)] = Number(r.total) || 0;
    });
    return Array.from({ length: 24 }, (_, hour) => ({
      label: `${String(hour).padStart(2, "0")}h`,
      title: `Das ${hour}:00 às ${hour}:59`,
      value: byHour[hour] || 0,
    }));
  }

  const byDay = {};
  records.forEach((r) => {
    byDay[r.data] = Number(r.total) || 0;
  });
  const series = [];
  const last = moment(end, "YYYY-MM-DD");
  for (let day = moment(start, "YYYY-MM-DD"); day.isSameOrBefore(last, "day"); day.add(1, "day")) {
    const key = day.format("DD/MM/YYYY");
    series.push({ label: day.format("DD/MM"), title: key, value: byDay[key] || 0 });
  }
  return series;
};

const plural = (n) => `${n} atendimento${n === 1 ? "" : "s"}`;

export const ChartsDate = ({ dateStart, dateEnd }) => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const [result, setResult] = useState({ data: [], count: 0, start: null, end: null });
  const companyId = user.companyId;
  const start = dateStart || moment().format("YYYY-MM-DD");
  const end = dateEnd || moment().format("YYYY-MM-DD");

  useEffect(() => {
    if (!companyId) return undefined;
    let alive = true;
    (async () => {
      try {
        const { data } = await api.get(
          `/dashboard/ticketsDay?initialDate=${start}&finalDate=${end}&companyId=${companyId}`
        );
        if (alive) setResult({ data: data?.data || [], count: data?.count || 0, start, end });
      } catch (error) {
        toast.error("Erro ao buscar informações dos tickets");
      }
    })();
    return () => {
      alive = false;
    };
  }, [companyId, start, end]);

  const total = useCountUp(result.count);
  const series = result.start ? buildSeries(result.data, result.start, result.end) : [];
  const max = Math.max(1, ...series.map((s) => s.value));
  const step = series.length > 1 ? WIDTH / (series.length - 1) : WIDTH;
  const points = series.map((s, i) => [i * step, HEIGHT - 6 - (s.value / max) * (HEIGHT - 20)]);
  const path = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const summary = series.filter((s) => s.value).map((s) => `${s.title}: ${plural(s.value)}`).join("; ");

  return (
    <>
      <h3 className={classes.title}>Atendimentos abertos no período</h3>
      <div className={classes.number}>{total}</div>
      <div className={classes.hint}>
        {result.start === result.end ? "Por hora do dia" : "Por dia"}
        {result.count > 0 ? ` · pico de ${plural(max)}` : ""}
      </div>

      {result.count > 0 && series.length > 1 ? (
        <div className={classes.chartWrap}>
          <svg
            key={`${result.start}-${result.end}`}
            className={classes.chart}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={summary}
          >
            <path className={classes.area} d={`${path} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z`} />
            <path className={classes.line} d={path} />
            {series.map((s, i) => (
              <rect key={s.title} className={classes.hit} x={i * step - step / 2} y={0} width={step} height={HEIGHT}>
                <title>{`${s.title}: ${plural(s.value)}`}</title>
              </rect>
            ))}
          </svg>
          <div className={classes.axis} aria-hidden="true">
            <span>{series[0].label}</span>
            <span>{series[Math.floor(series.length / 2)].label}</span>
            <span>{series[series.length - 1].label}</span>
          </div>
        </div>
      ) : (
        <div className={classes.empty}>Nenhum atendimento no período</div>
      )}
    </>
  );
};
