import React, { useEffect, useState } from "react";
import moment from "moment";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import api from "../../services/api";
import toastError from "../../errors/toastError";

const STATUS = { open: "Em atendimento", pending: "Aguardando", closed: "Finalizado", group: "Grupo", chatbot: "Chatbot", nps: "Avaliação", lgpd: "LGPD" };

const useStyles = makeStyles((theme) => ({
  root: { padding: "12px 16px", borderTop: `1px solid ${theme.palette.divider}` },
  heading: { margin: "0 0 6px", fontSize: 11, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: theme.palette.text.secondary },
  item: {
    display: "block", width: "100%", padding: "7px 0", border: 0, borderBottom: `1px solid ${theme.palette.divider}`,
    background: "transparent", textAlign: "left", fontFamily: "inherit", fontSize: 13, color: theme.palette.text.primary,
    "& small": { display: "block", fontSize: 11.5, color: theme.palette.text.secondary },
  },
  link: { cursor: "pointer", "&:hover": { color: theme.palette.primary.main } },
}));

const money = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const ContactTimeline = ({ contactId, currentTicketId }) => {
  const classes = useStyles();
  const history = useHistory();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!contactId) return;
    setData(null);
    api.get(`/attendance/contacts/${contactId}/timeline`).then((r) => setData(r.data)).catch(toastError);
  }, [contactId]);

  if (!data) return null;
  const previous = data.tickets.filter((t) => t.id !== currentTicketId);

  return (
    <div className={classes.root}>
      {data.deals.length > 0 && (
        <>
          <h4 className={classes.heading}>Negócios no funil</h4>
          {data.deals.map((d) => (
            <button key={d.id} type="button" className={`${classes.item} ${classes.link}`} onClick={() => history.push("/funil")}>
              {d.title}
              <small>{d.stage} · {money(d.value)}</small>
            </button>
          ))}
        </>
      )}
      <h4 className={classes.heading} style={{ marginTop: data.deals.length ? 14 : 0 }}>Outros atendimentos</h4>
      {!previous.length && <div className={classes.item}><small>Primeiro atendimento deste contato.</small></div>}
      {previous.map((t) => (
        <button key={t.id} type="button" className={`${classes.item} ${classes.link}`} onClick={() => history.push(`/tickets/${t.uuid}`)}>
          #{t.id} · {STATUS[t.status] || t.status}
          <small>{[moment(t.createdAt).format("DD/MM/YYYY"), t.queueName, t.userName].filter(Boolean).join(" · ")}</small>
        </button>
      ))}
    </div>
  );
};

export default ContactTimeline;
