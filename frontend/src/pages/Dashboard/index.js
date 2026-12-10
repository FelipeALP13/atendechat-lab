import React, { useContext, useState, useEffect } from "react";
import clsx from "clsx";
import moment from "moment";
import { isArray, isEmpty } from "lodash";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

import { makeStyles, useTheme } from "@material-ui/core/styles";
import Skeleton from "@material-ui/lab/Skeleton";

import GroupOutlinedIcon from "@material-ui/icons/GroupOutlined";
import PersonAddOutlinedIcon from "@material-ui/icons/PersonAddOutlined";
import CallReceivedIcon from "@material-ui/icons/CallReceived";
import CallMadeIcon from "@material-ui/icons/CallMade";
import AccessTimeIcon from "@material-ui/icons/AccessTime";
import TimerOutlinedIcon from "@material-ui/icons/TimerOutlined";
import ArrowUpwardIcon from "@material-ui/icons/ArrowUpward";
import ArrowDownwardIcon from "@material-ui/icons/ArrowDownward";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import MainContainer from "../../components/MainContainer";
import TableAttendantsStatus from "../../components/Dashboard/TableAttendantsStatus";
import ForbiddenPage from "../../components/ForbiddenPage";
import { AuthContext } from "../../context/Auth/AuthContext";
import useDashboard from "../../hooks/useDashboard";
import useMessages from "../../hooks/useMessages";
import { formatDuration } from "../../utils/formatDuration";
import useAwaiting, { waitingFor } from "../../hooks/useAwaiting";
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext";

import { ChatsUser } from "./ChartsUser";
import { ChartsDate } from "./ChartsDate";
import PeriodFilter from "./PeriodFilter";

const useStyles = makeStyles((theme) => {
  const primary = theme.palette.primary.main;
  const dark = theme.mode === "dark";
  const card = {
    background: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 22,
    boxShadow: "var(--shadow-float)",
    minWidth: 0,
  };
  return {
    page: {
      flex: 1,
      minHeight: 0,
      overflowY: "auto",
      overflowX: "hidden",
      display: "flex",
      flexDirection: "column",
      gap: 16,
      paddingBottom: 8,
      ...theme.scrollbarStylesSoft,
      // Sem isto o flex encolhe os blocos com overflow oculto (a faixa de métricas sumia).
      "& > *": { flexShrink: 0 },
    },
    title: {
      margin: 0,
      fontFamily: "var(--font-display)",
      fontSize: 34,
      fontWeight: 800,
      lineHeight: 1,
      letterSpacing: "-0.035em",
      color: theme.palette.text.primary,
      [theme.breakpoints.down("xs")]: { fontSize: 26 },
    },
    top: { display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 12 },
    board: {
      display: "grid",
      gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1fr)",
      gap: 14,
      [theme.breakpoints.down("sm")]: { gridTemplateColumns: "minmax(0, 1fr)" },
    },
    heroCard: {
      ...card,
      gridRow: "span 2",
      display: "flex",
      flexDirection: "column",
      padding: 28,
      [theme.breakpoints.down("sm")]: { gridRow: "auto", padding: 20 },
    },
    duo: {
      ...card,
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: 18,
      padding: 22,
    },
    big: {
      fontFamily: "var(--font-display)",
      fontSize: 46,
      fontWeight: 800,
      lineHeight: 1,
      letterSpacing: "-0.035em",
      fontVariantNumeric: "tabular-nums",
      whiteSpace: "nowrap",
      color: theme.palette.text.primary,
      [theme.breakpoints.down("md")]: { fontSize: 36 },
    },
    bigLabel: { marginTop: 4, fontSize: 12.5, color: theme.palette.text.secondary },
    grid4: {
      ...card,
      overflow: "hidden",
      display: "grid",
      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      [theme.breakpoints.down("sm")]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
    },
    grid2: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: 12,
      [theme.breakpoints.down("sm")]: { gridTemplateColumns: "minmax(0, 1fr)" },
    },
    kpi: {
      minWidth: 0,
      padding: "18px 20px",
      boxShadow: `inset -1px -1px 0 ${theme.palette.divider}`,
      display: "flex",
      flexDirection: "column",
      gap: 8,
    },
    kpiTop: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      fontSize: 13,
      fontWeight: 600,
      color: theme.palette.text.secondary,
    },
    kpiIcon: {
      width: 30,
      height: 30,
      flexShrink: 0,
      display: "grid",
      placeItems: "center",
      color: theme.palette.text.secondary,
      "& .MuiSvgIcon-root": { fontSize: 17 },
    },
    kpiValue: {
      fontFamily: "var(--font-display)",
      fontSize: 36,
      fontWeight: 700,
      lineHeight: 1.1,
      letterSpacing: "-0.02em",
      color: theme.palette.text.primary,
      fontVariantNumeric: "tabular-nums",
      [theme.breakpoints.down("xs")]: { fontSize: 24 },
    },
    stats: {
      ...card,
      display: "grid",
      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      overflow: "hidden",
      [theme.breakpoints.down("sm")]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
    },
    stat: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      minWidth: 0,
      padding: "12px 14px",
      boxShadow: `inset -1px -1px 0 ${theme.palette.divider}`,
      color: theme.palette.text.secondary,
      "& > .MuiSvgIcon-root": { fontSize: 18, flexShrink: 0 },
    },
    statText: { minWidth: 0 },
    statValue: {
      fontSize: 16,
      fontWeight: 700,
      color: theme.palette.text.primary,
      fontVariantNumeric: "tabular-nums",
      whiteSpace: "nowrap",
    },
    statHint: { fontSize: 11, fontWeight: 500, color: theme.palette.text.secondary, marginLeft: 5 },
    statLabel: {
      fontSize: 12,
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    card: { ...card, padding: 18 },
    cardHead: {
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 14,
    },
    cardTitle: {
      margin: 0,
      fontSize: 15,
      fontWeight: 750,
      color: theme.palette.text.primary,
    },
    cardValue: {
      fontSize: 20,
      fontWeight: 750,
      color: theme.palette.text.primary,
      fontVariantNumeric: "tabular-nums",
    },
    chartBox: { height: 240 },
    chartScroll: { maxHeight: 240, overflowY: "auto", overflowX: "hidden", ...theme.scrollbarStylesSoft },
    emptyChart: {
      height: 240,
      display: "grid",
      placeItems: "center",
      borderRadius: 10,
      fontSize: 13,
      color: theme.palette.text.secondary,
      background: dark ? "rgba(255,255,255,.025)" : "var(--surface-2)",
    },
    hero: {
      fontSize: 34,
      fontWeight: 750,
      lineHeight: 1,
      letterSpacing: "-0.02em",
      color: theme.palette.text.primary,
      fontVariantNumeric: "tabular-nums",
    },
    heroHint: { marginLeft: 8, fontSize: 12, color: theme.palette.text.secondary },
    segments: {
      display: "flex",
      gap: 2,
      height: 8,
      margin: "16px 0 12px",
      borderRadius: 8,
      overflow: "hidden",
      background: theme.palette.tabHeaderBackground,
    },
    legend: { display: "flex", flexDirection: "column", gap: 7 },
    legendRow: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      fontSize: 13,
      color: theme.palette.text.secondary,
    },
    legendDot: { width: 9, height: 9, borderRadius: "50%", flexShrink: 0 },
    legendValue: {
      marginLeft: "auto",
      fontWeight: 700,
      color: theme.palette.text.primary,
      fontVariantNumeric: "tabular-nums",
    },
    meter: {
      height: 8,
      margin: "16px 0 12px",
      borderRadius: 8,
      overflow: "hidden",
      background: `${primary}1f`,
    },
    meterFill: { height: "100%", borderRadius: 8, background: primary },
    dimmed: { opacity: 0.55, transition: "opacity .15s ease" },
  };
});

const Big = ({ classes, label, value, ready, color }) => (
  <div style={{ minWidth: 0 }}>
    <div className={classes.big} style={color ? { color } : undefined}>
      {ready ? value : <Skeleton width={70} />}
    </div>
    <div className={classes.bigLabel}>{label}</div>
  </div>
);

const Stat = ({ classes, label, value, hint, icon, ready }) => (
  <div className={classes.stat}>
    {icon}
    <div className={classes.statText}>
      <div className={classes.statValue}>
        {ready ? value : <Skeleton width={48} />}
        {ready && hint ? <span className={classes.statHint}>{hint}</span> : null}
      </div>
      <div className={classes.statLabel}>{label}</div>
    </div>
  </div>
);

const percent = (value) => Math.round(Number(value) || 0);

const DashboardContent = () => {
  const classes = useStyles();
  const theme = useTheme();
  const { find } = useDashboard();
  const [counters, setCounters] = useState({});
  const [attendants, setAttendants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [dateStartTicket, setDateStartTicket] = useState(moment().startOf("month").format("YYYY-MM-DD"));
  const [dateEndTicket, setDateEndTicket] = useState(moment().format("YYYY-MM-DD"));

  const period = { dateStart: dateStartTicket, dateEnd: dateEndTicket };
  const { count: receivedInPeriod } = useMessages({ fromMe: false, ...period });
  const { count: receivedTotal } = useMessages({ fromMe: false });
  const { count: sentInPeriod } = useMessages({ fromMe: true, ...period });
  const { count: sentTotal } = useMessages({ fromMe: true });

  useEffect(() => {
    let current = true;

    const fetchData = async () => {
      setLoading(true);
      const params = {};
      if (!isEmpty(dateStartTicket) && moment(dateStartTicket).isValid()) {
        params.date_from = moment(dateStartTicket).format("YYYY-MM-DD");
      }
      if (!isEmpty(dateEndTicket) && moment(dateEndTicket).isValid()) {
        params.date_to = moment(dateEndTicket).format("YYYY-MM-DD");
      }
      if (Object.keys(params).length === 0) params.days = 30;

      try {
        const data = await find(params);
        if (!current) return;
        setCounters(data.counters || {});
        setAttendants(isArray(data.attendants) ? data.attendants : []);
      } catch (error) {
        if (!current) return;
        toast.error("Erro ao carregar dados do dashboard");
        setCounters({});
        setAttendants([]);
      } finally {
        if (current) {
          setLoading(false);
          setReady(true);
        }
      }
    };

    const timeoutId = setTimeout(fetchData, 300);
    return () => {
      current = false;
      clearTimeout(timeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateStartTicket, dateEndTicket]);

  const handlePeriod = (start, end) => {
    setDateStartTicket(start);
    setDateEndTicket(end);
  };

  const awaiting = useAwaiting();
  const { whatsApps } = useContext(WhatsAppsContext);

  const online = attendants.filter((a) => a.online === true).length;
  const rated = Number(counters.withRating) || 0;
  const ratingIndex = Math.min(100, Math.max(0, percent(counters.percRating)));
  const isDark = theme.mode === "dark";
  const nps = [
    { label: "Promotores", value: percent(counters.npsPromotersPerc), color: "#1aa981" },
    { label: "Neutros", value: percent(counters.npsPassivePerc), color: isDark ? "#c48716" : "#e5a21a" },
    { label: "Detratores", value: percent(counters.npsDetractorsPerc), color: isDark ? "#d8436a" : "#e0545f" },
  ];

  return (
    <MainContainer>
      <div className={classes.page}>
        <div className={classes.top}>
          <h2 className={classes.title}>
            {dateStartTicket === dateEndTicket && dateEndTicket === moment().format("YYYY-MM-DD")
              ? "Hoje na operação"
              : "Sua operação"}
          </h2>
          <PeriodFilter dateStart={dateStartTicket} dateEnd={dateEndTicket} onChange={handlePeriod} />
        </div>

        <div className={clsx(classes.board, loading && ready && classes.dimmed)}>
          <section className={classes.heroCard}>
            <ChartsDate {...period} />
          </section>
          <div className={classes.duo}>
            <Big classes={classes} ready={ready} label="Em atendimento" value={counters.supportHappening || 0} />
            <Big
              classes={classes}
              ready={ready}
              label="Sem resposta agora"
              value={awaiting.length}
              color={awaiting.length ? "var(--hot)" : undefined}
            />
            <Big classes={classes} ready={ready} label="Aguardando na fila" value={counters.supportPending || 0} />
            <Big classes={classes} ready={ready} label="Finalizados no período" value={counters.supportFinished || 0} color="var(--success)" />
          </div>
          <section className={classes.card}>
            <ChatsUser {...period} online={ready ? `${online}/${attendants.length}` : null} />
          </section>
        </div>

        <div className={classes.grid2}>
          <section className={classes.card}>
            <div className={classes.cardHead}>
              <h3 className={classes.cardTitle}>Aguardando resposta agora</h3>
              <span className={classes.cardValue}>{awaiting.length}</span>
            </div>
            <div className={classes.legend}>
              {!awaiting.length && <div className={classes.legendRow}>Nenhum cliente esperando.</div>}
              {awaiting.slice(0, 5).map((item) => (
                <div key={item.id} className={classes.legendRow}>
                  <Link to={`/tickets/${item.uuid}`} style={{ color: "inherit" }}>{item.contactName}</Link>
                  <span className={classes.legendValue}>{waitingFor(item.since)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={classes.card}>
            <div className={classes.cardHead}>
              <h3 className={classes.cardTitle}>Conexões</h3>
              <span className={classes.cardValue}>
                {whatsApps.filter((w) => w.status === "CONNECTED").length}/{whatsApps.length}
              </span>
            </div>
            <div className={classes.legend}>
              {!whatsApps.length && (
                <div className={classes.legendRow}>
                  <Link to="/connections" style={{ color: "inherit" }}>Nenhuma conexão cadastrada. Cadastrar</Link>
                </div>
              )}
              {whatsApps.map((w) => (
                <div key={w.id} className={classes.legendRow}>
                  <span className={classes.legendDot} style={{ background: w.status === "CONNECTED" ? "#1aa981" : "#e0545f" }} />
                  {w.name}
                  <span className={classes.legendValue}>{w.status === "CONNECTED" ? "Conectada" : "Desconectada"}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className={clsx(classes.stats, loading && ready && classes.dimmed)}>
          <Stat classes={classes} ready={ready} label="Tempo médio de atendimento" value={formatDuration(counters.avgSupportTime)} icon={<AccessTimeIcon />} />
          <Stat classes={classes} ready={ready} label="Tempo médio de espera" value={formatDuration(counters.avgWaitTime)} icon={<TimerOutlinedIcon />} />
          <Stat classes={classes} ready={ready} label="Mensagens recebidas" value={receivedInPeriod || 0} hint={`de ${receivedTotal || 0}`} icon={<CallReceivedIcon />} />
          <Stat classes={classes} ready={ready} label="Mensagens enviadas" value={sentInPeriod || 0} hint={`de ${sentTotal || 0}`} icon={<CallMadeIcon />} />
          <Stat classes={classes} ready={ready} label="Novos contatos" value={counters.leads || 0} icon={<PersonAddOutlinedIcon />} />
          <Stat classes={classes} ready={ready} label="Grupos" value={counters.supportGroups || 0} icon={<GroupOutlinedIcon />} />
          <Stat classes={classes} ready={ready} label="Tickets ativos" value={counters.activeTickets || 0} icon={<ArrowUpwardIcon />} />
          <Stat classes={classes} ready={ready} label="Tickets passivos" value={counters.passiveTickets || 0} icon={<ArrowDownwardIcon />} />
        </div>

        <div className={classes.grid2}>
          <section className={classes.card}>
            <div className={classes.cardHead}>
              <h3 className={classes.cardTitle}>Pesquisa de satisfação</h3>
            </div>
            <div>
              <span className={classes.hero}>{rated > 0 ? Math.round(Number(counters.npsScore) || 0) : "—"}</span>
              <span className={classes.heroHint}>{rated > 0 ? "NPS" : "Sem avaliações no período"}</span>
            </div>
            <div
              className={classes.segments}
              role="img"
              aria-label={nps.map((n) => `${n.label} ${n.value}%`).join(", ")}
            >
              {nps.filter((n) => n.value > 0).map((n) => (
                <div key={n.label} title={`${n.label}: ${n.value}%`} style={{ width: `${n.value}%`, background: n.color }} />
              ))}
            </div>
            <div className={classes.legend}>
              {nps.map((n) => (
                <div key={n.label} className={classes.legendRow}>
                  <span className={classes.legendDot} style={{ background: n.color }} />
                  {n.label}
                  <span className={classes.legendValue}>{n.value}%</span>
                </div>
              ))}
            </div>
          </section>

          <section className={classes.card}>
            <div className={classes.cardHead}>
              <h3 className={classes.cardTitle}>Índice de avaliação</h3>
            </div>
            <div>
              <span className={classes.hero}>{ratingIndex}%</span>
              <span className={classes.heroHint}>dos atendimentos avaliados</span>
            </div>
            <div
              className={classes.meter}
              role="progressbar"
              aria-valuenow={ratingIndex}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Índice de avaliação"
            >
              <div className={classes.meterFill} style={{ width: `${ratingIndex}%` }} />
            </div>
            <div className={classes.legend}>
              {[
                ["Total de atendimentos", counters.tickets],
                ["Aguardando avaliação", counters.waitRating],
                ["Sem avaliação", counters.withoutRating],
                ["Avaliados", counters.withRating],
              ].map(([label, value]) => (
                <div key={label} className={classes.legendRow}>
                  {label}
                  <span className={classes.legendValue}>{value || 0}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <ActivityAndAi classes={classes} />

        <section className={classes.card}>
          <div className={classes.cardHead}>
            <h3 className={classes.cardTitle}>Atendentes</h3>
          </div>
          <TableAttendantsStatus attendants={attendants} loading={!ready} />
        </section>
      </div>
    </MainContainer>
  );
};

const STATUS_LABEL = { open: "Em atendimento", pending: "Aguardando", closed: "Finalizado", group: "Grupo", chatbot: "No robô", lgpd: "LGPD", nps: "Avaliação" };

/** Desempenho da IA e atividade recente, direto dos atendimentos gravados. */
const ActivityAndAi = ({ classes }) => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    api
      .get("/attendance/overview")
      .then(({ data }) => current && setData(data))
      .catch((err) => {
        if (!current) return;
        setFailed(true);
        toastError(err);
      });
    return () => {
      current = false;
    };
  }, []);

  const note = failed ? "Não foi possível carregar." : !data ? "Carregando…" : null;

  return (
    <div className={classes.grid2}>
      <section className={classes.card}>
        <div className={classes.cardHead}>
          <h3 className={classes.cardTitle}>Atividade recente</h3>
        </div>
        <div className={classes.legend}>
          {note && <div className={classes.legendRow}>{note}</div>}
          {data && !data.recent.length && <div className={classes.legendRow}>Nenhum atendimento ainda.</div>}
          {data?.recent.map((item) => (
            <div key={item.id} className={classes.legendRow}>
              <Link to={`/tickets/${item.uuid}`} style={{ color: "inherit" }}>{item.contactName}</Link>
              <span>· {STATUS_LABEL[item.status] || item.status}{item.userName ? ` · ${item.userName}` : ""}</span>
              <span className={classes.legendValue}>há {waitingFor(item.at)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={classes.card}>
        <div className={classes.cardHead}>
          <h3 className={classes.cardTitle}>Inteligência artificial (agente N1)</h3>
        </div>
        {note && <div className={classes.legendRow}>{note}</div>}
        {data && (
          <div className={classes.legend}>
            {!data.ai.configured && (
              <div className={classes.legendRow}>
                <Link to="/n1-agent" style={{ color: "inherit" }}>Pendente de integração: falta a chave da Anthropic.</Link>
              </div>
            )}
            <div className={classes.legendRow}>Situação<span className={classes.legendValue}>{data.ai.enabled ? "Ligado" : "Desligado"}</span></div>
            <div className={classes.legendRow}>Conversas com o N1 agora<span className={classes.legendValue}>{data.ai.active}</span></div>
            <div className={classes.legendRow}>Transferidas por ele para a equipe<span className={classes.legendValue}>{data.ai.handedOff}</span></div>
          </div>
        )}
      </section>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  if (user.profile === "user" && user.showDashboard === "disabled") {
    return <ForbiddenPage />;
  }
  return <DashboardContent />;
};

export default Dashboard;
