import React, { useContext, useState } from "react";
import { useHistory } from "react-router-dom";
import { Popover } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import { AwaitingContext, waitingFor } from "../../hooks/useAwaiting";

const useStyles = makeStyles((theme) => ({
  trigger: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 10,
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid color-mix(in srgb, var(--senha-signal) 40%, transparent)",
    background: "color-mix(in srgb, var(--senha-signal) 12%, transparent)",
    color: theme.mode === "dark" ? "#ffb4a0" : "var(--senha-signal)",
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 650,
    cursor: "pointer",
  },
  paper: { width: "300px !important", maxHeight: 380, padding: 6 },
  item: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    width: "100%",
    padding: "9px 10px",
    border: 0,
    borderRadius: 9,
    background: "transparent",
    color: theme.palette.text.primary,
    fontFamily: "inherit",
    fontSize: 13,
    textAlign: "left",
    cursor: "pointer",
    "&:hover": { background: theme.palette.tabHeaderBackground },
    "& small": { color: theme.palette.text.secondary, whiteSpace: "nowrap" },
  },
}));

const AwaitingReply = () => {
  const classes = useStyles();
  const history = useHistory();
  const items = useContext(AwaitingContext);
  const [anchor, setAnchor] = useState(null);

  if (!items.length) return null;

  return (
    <>
      <button type="button" className={classes.trigger} onClick={(e) => setAnchor(e.currentTarget)} aria-haspopup="true">
        <span>{items.length} aguardando resposta</span>
        <span>mais antiga: {waitingFor(items[0].since)}</span>
      </button>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        PaperProps={{ className: classes.paper }}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={classes.item}
            onClick={() => {
              setAnchor(null);
              history.push(`/tickets/${item.uuid}`);
            }}
          >
            <span>{item.contactName}</span>
            <small>{item.status === "pending" ? "na fila · " : ""}{waitingFor(item.since)}</small>
          </button>
        ))}
      </Popover>
    </>
  );
};

export default AwaitingReply;
