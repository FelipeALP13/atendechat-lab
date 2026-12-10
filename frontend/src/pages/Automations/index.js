// Painel de automações: mostra o que já existe e leva à tela onde se edita.
import React, { useContext, useEffect, useState } from "react";
import { Link, Redirect } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";

const SCHEDULE = {
  disabled: "desligado (mensagens de fora do horário não são enviadas)",
  company: "um horário para a empresa toda",
  queue: "um horário por fila",
  connection: "um horário por conexão",
};

const useStyles = makeStyles((theme) => ({
  page: { height: "100%", overflowY: "auto", padding: 20, ...theme.scrollbarStylesSoft,
    [theme.breakpoints.down("xs")]: { padding: 12 },
    "& h2": { margin: 0, fontFamily: "var(--font-display)", fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em", color: "var(--ink)" },
    "& h3": { margin: "28px 0 10px", fontSize: 15, fontWeight: 800, color: "var(--ink)" },
    "& p": { margin: "4px 0 0", fontSize: 13, color: "var(--muted)" },
    "& a": { color: theme.palette.primary.main, fontWeight: 700, textDecoration: "none", fontSize: 13 } },
  order: { margin: "16px 0 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", gap: 8,
    "& li": { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 999, padding: "6px 14px", fontSize: 13, color: "var(--ink)" } },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 },
  card: { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 18, boxShadow: "var(--shadow-float)", padding: 16, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 },
  head: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8,
    "& strong": { fontSize: 14, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } },
  chips: { display: "flex", flexWrap: "wrap", gap: 6 },
  on: { fontSize: 12, fontWeight: 700, borderRadius: 999, padding: "3px 10px", border: `1px solid ${theme.palette.primary.main}`, color: theme.palette.primary.main },
}));

const Automations = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.get("/automations/overview")
      .then(({ data }) => setData(data))
      .catch((err) => {
        setFailed(true);
        toastError(err);
      });
  }, []);

  if (user.profile && user.profile !== "admin") return <Redirect to="/tickets" />;

  // O que está configurado vira etiqueta; o resto fica numa linha só, sem poluir o cartão.
  const chips = (items) => {
    const on = items.filter(([, active]) => active);
    const off = items.filter(([, active]) => !active);
    return (
      <>
        {on.length > 0 && (
          <div className={classes.chips}>
            {on.map(([label]) => <span key={label} className={classes.on}>{label}</span>)}
          </div>
        )}
        {off.length > 0 && <p>Não configurado: {off.map(([label]) => label).join(", ")}.</p>}
      </>
    );
  };

  const card = (title, to, linkLabel, children) => (
    <div className={classes.card} key={title}>
      <div className={classes.head}>
        <strong title={title}>{title}</strong>
        <Link to={to}>{linkLabel}</Link>
      </div>
      {children}
    </div>
  );

  return (
    <div className={classes.page}>
      <h2>Automações</h2>
      <p>O que responde sozinho hoje e onde ajustar. Esta tela só mostra; nada é ligado ou desligado aqui.</p>

      {!data && <p style={{ marginTop: 24 }}>{failed ? "Não foi possível carregar." : "Carregando…"}</p>}

      {data && (
        <>
          <h3>Quem responde primeiro</h3>
          <ol className={classes.order}>
            <li>1. Fluxo já em andamento</li>
            <li>2. Agente N1, onde estiver ligado</li>
            <li>3. Menus de fila e demais robôs</li>
          </ol>

          <h3>Por conexão</h3>
          {!data.connections.length && <p>Nenhuma conexão cadastrada.</p>}
          <div className={classes.grid}>
            {data.connections.map((c) => card(c.name, "/connections", "Ajustar", (
              <>
                <p>{c.status === "CONNECTED" ? "Conectada" : "Desconectada: nada é enviado por ela agora"}</p>
                {chips([
                  ["Agente N1", c.n1], ["Saudação", c.greeting], ["Fora do horário", c.outOfHours],
                  ["Despedida", c.farewell], ["Avaliação", c.rating], ["Inatividade", c.inactivity],
                  ["Férias coletivas", c.vacation], ["Fluxo de boas-vindas", c.welcomeFlow],
                  ["Fluxo sem frase", c.noPhraseFlow], ["Integração", c.integration], ["Prompt de IA", c.prompt],
                ])}
              </>
            )))}
          </div>

          <h3>Por fila</h3>
          <p>Expediente: {SCHEDULE[data.scheduleType] || data.scheduleType}.</p>
          {!data.queues.length && <p>Nenhuma fila cadastrada.</p>}
          <div className={classes.grid} style={{ marginTop: 10 }}>
            {data.queues.map((q) => card(q.name, "/queues", "Ajustar", (
              <>
                <p>{q.menuOptions ? `Menu com ${q.menuOptions} opção(ões)` : "Sem menu de opções"}</p>
                {chips([["Saudação", q.greeting], ["Fora do horário", q.outOfHours], ["Integração", q.integration]])}
              </>
            )))}
          </div>

          <h3>Fluxos</h3>
          <div className={classes.grid}>
            {card("Fluxos de conversa", "/flowbuilders", "Abrir", <p>{data.flows.active} ativo(s) de {data.flows.total}</p>)}
            {card("Disparo por frase", "/phrase-lists", "Abrir", <p>{data.phrases.active} ativo(s) de {data.phrases.total}</p>)}
          </div>

          <h3>Envios programados</h3>
          <div className={classes.grid}>
            {card("Campanhas", "/campaigns", "Abrir", <p>{data.campaigns} programada(s) ou em andamento</p>)}
            {card("Agendamentos", "/schedules", "Abrir", <p>{data.schedules} aguardando envio</p>)}
            {card("Aniversários", "/birthday-settings", "Ajustar", data.birthday
              ? chips([["Aviso a contatos", data.birthday.contacts], ["Aviso à equipe", data.birthday.users]])
              : <p>Ainda não configurado.</p>)}
          </div>

          <h3>Inteligência artificial e integrações</h3>
          <div className={classes.grid}>
            {card("Agente N1", "/n1-agent", "Ajustar", (
              <p>
                {data.agent.enabled
                  ? `Ligado em ${data.agent.connections} conexão(ões)`
                  : "Desligado"}
                {data.agent.hasKey ? "" : " · pendente de integração: falta a chave da Anthropic"}
              </p>
            ))}
            {card("Prompts", "/prompts", "Abrir", <p>{data.prompts} cadastrado(s)</p>)}
            {card("Integrações", "/queue-integration", "Abrir", <p>{data.integrations} cadastrada(s)</p>)}
          </div>
        </>
      )}
    </div>
  );
};

export default Automations;
