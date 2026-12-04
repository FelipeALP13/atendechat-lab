import React from "react";
import clsx from "clsx";
import { useParams, useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";

import TicketsManagerTabs from "../../components/TicketsManagerTabs";
import Ticket from "../../components/Ticket";
import { QueueSelectedProvider } from "../../context/QueuesSelected/QueuesSelectedContext";

import { i18n } from "../../translate/i18n";
import useAwaiting, { AwaitingContext, waitingFor } from "../../hooks/useAwaiting";
import LiveLane from "../../components/LiveLane";

const useStyles = makeStyles((theme) => ({
	chatContainer: {
	  display: "flex",
	  flexDirection: "column",
	  gap: 14,
	  height: "100%",
	  overflow: "hidden",
	  padding: "0 14px 14px",
	  [theme.breakpoints.down("sm")]: { padding: 0, gap: 0 },
		"@media (max-height: 760px)": { gap: 10, paddingBottom: 10 },
	},

	contactsWrapper: {
	  width: 350,
	  flexShrink: 0,
	  display: "flex",
	  height: "100%",
	  flexDirection: "column",
	  overflow: "hidden",
	  borderRadius: 22,
	  border: `1px solid ${theme.palette.divider}`,
	  background: theme.palette.background.paper,
	  boxShadow: "var(--shadow-float)",
	  "@media (max-width: 1280px)": { width: 310 },
	  [theme.breakpoints.down("sm")]: { width: "100%", borderRadius: 0, border: 0 },
	},

	columns: {
		display: "flex",
		flex: 1,
		minHeight: 0,
		gap: 14,
	},
	// No celular a conversa aberta ocupa a tela toda.
	laneHidden: {
		[theme.breakpoints.down("sm")]: { display: "none" },
	},
	lane: {
		[theme.breakpoints.down("sm")]: { borderRadius: 0 },
	},

	messagesWrapper: {
		flex: 1,
		minWidth: 0,
		display: "flex",
		height: "100%",
		flexDirection: "column",
		[theme.breakpoints.down("sm")]: {
			display: "none",
		},
	},

	// No celular, mostra uma coluna por vez: lista OU conversa
	hideOnMobile: {
		[theme.breakpoints.down("sm")]: {
			display: "none",
		},
	},
	showOnMobile: {
		[theme.breakpoints.down("sm")]: {
			display: "flex",
		},
	},

	welcome: {
	  flex: 1,
	  display: "flex",
	  flexDirection: "column",
	  alignItems: "center",
	  justifyContent: "center",
	  gap: 12,
	  padding: 24,
	  textAlign: "center",
	  borderRadius: 24,
	  border: `1px solid ${theme.palette.divider}`,
	  boxShadow: "var(--shadow-float)",
	  color: theme.palette.text.secondary,
	  backgroundColor: theme.palette.background.paper,
	  backgroundImage:
	  "radial-gradient(60% 55% at 50% 38%, color-mix(in srgb, var(--primaryColor) 16%, transparent), transparent 70%), radial-gradient(rgba(120,126,160,.18) 1px, transparent 1px)",
	  backgroundSize: "auto, 22px 22px",
	},
	welcomeTitle: {
		margin: 0,
		maxWidth: "12ch",
		fontFamily: "var(--font-display)",
		fontSize: "clamp(34px, 4.2vw, 62px)",
		lineHeight: 1,
		fontWeight: 800,
		letterSpacing: "-0.045em",
		color: theme.palette.text.primary,
		[theme.breakpoints.down("md")]: { fontSize: 32 },
		"@media (max-height: 760px)": { fontSize: 32 },
	},
	welcomeButton: {
		marginTop: 8,
		padding: "15px 30px",
		border: 0,
		borderRadius: 16,
		cursor: "pointer",
		fontFamily: "inherit",
		fontSize: 15,
		fontWeight: 700,
		color: "#fff",
		background: `linear-gradient(100deg, ${theme.palette.primary.main}, color-mix(in srgb, ${theme.palette.primary.main} 55%, var(--accent)))`,
		boxShadow: `0 18px 34px -14px ${theme.palette.primary.main}`,
		transition: "transform .18s var(--ease-out)",
		"&:hover": { transform: "translateY(-3px)" },
	},
	welcomeHint: { marginTop: 6, fontSize: 12 },
	welcomeText: {
		margin: 0,
		maxWidth: 320,
		fontSize: 13,
		lineHeight: 1.5,
	},
}));

const Chat = () => {
	const classes = useStyles();
	const { ticketId } = useParams();
	const awaiting = useAwaiting();
	const history = useHistory();
	const oldest = awaiting.reduce((first, item) => (!first || new Date(item.since) < new Date(first.since) ? item : first), null);

	return (
		<QueueSelectedProvider>
		<AwaitingContext.Provider value={awaiting}>
			<div className={classes.chatContainer}>
				<LiveLane className={clsx(classes.lane, ticketId && classes.laneHidden)} />
				<div className={classes.columns}>
				<div className={clsx(classes.contactsWrapper, ticketId && classes.hideOnMobile)}>
					<TicketsManagerTabs />
				</div>
				<div className={clsx(classes.messagesWrapper, ticketId && classes.showOnMobile)}>
					{ticketId ? (
						<Ticket />
					) : (
						<div className={classes.welcome}>
							<h3 className={classes.welcomeTitle}>
								{oldest ? "Alguém está esperando você" : "Tudo respondido"}
							</h3>
							<p className={classes.welcomeText}>
								{oldest
									? `${oldest.contactName} aguarda há ${waitingFor(oldest.since)}.`
									: i18n.t("chat.noTicketMessage")}
							</p>
							{oldest && (
								<button type="button" className={classes.welcomeButton} onClick={() => history.push(`/tickets/${oldest.uuid}`)}>
									Atender agora
								</button>
							)}
							<span className={classes.welcomeHint}>Ctrl K abre qualquer tela</span>
						</div>
					)}
				</div>
				</div>
			</div>
		</AwaitingContext.Provider>
		</QueueSelectedProvider>
	);
};

export default Chat;
