import React, {
  useState,
  useEffect,
  useRef,
  useContext,
  useCallback,
} from "react";

import { useHistory, useParams } from "react-router-dom";
import { parseISO, format, isSameDay } from "date-fns";
import clsx from "clsx";

import { makeStyles, useTheme } from "@material-ui/core/styles";
import { green, grey } from "@material-ui/core/colors";
import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import MarkdownWrapper from "../MarkdownWrapper";
import { IconButton, Tooltip } from "@material-ui/core";
import { AuthContext } from "../../context/Auth/AuthContext";
import { TicketsContext } from "../../context/Tickets/TicketsContext";
import toastError from "../../errors/toastError";
import { v4 as uuidv4 } from "uuid";

import GroupIcon from "@material-ui/icons/Group";
import ContactTag from "../ContactTag";
import ConnectionIcon from "../ConnectionIcon";
import AcceptTicketWithouSelectQueue from "../AcceptTicketWithoutQueueModal";
import TransferTicketModalCustom from "../TransferTicketModalCustom";
import ShowTicketOpen from "../ShowTicketOpenModal";
import FinalizacaoVendaModal from "../FinalizacaoVendaModal";
import { isNil } from "lodash";
import { toast } from "react-toastify";
import { Done, HighlightOff, SwapHoriz, Add } from "@material-ui/icons";
import VisibilityIcon from "@material-ui/icons/Visibility"; // Ícone de spy
import useCompanySettings from "../../hooks/useSettings/companySettings";
import NewTicketModal from "../NewTicketModal";
import {
  Avatar,
  ListItem,
  Dialog,
  DialogTitle,
  DialogActions,
  Button,
  DialogContent,
} from "@material-ui/core";

import { avatarGradient, initialsOf, softChip } from "../../utils/avatar";
import { priorityOf, supportStatusOf } from "../../helpers/support";
import { AwaitingContext, waitingFor } from "../../hooks/useAwaiting";
import { saleClosing } from "../../helpers/saleClosing";

// A partir daqui o aviso de espera fica vermelho.
const URGENT_AFTER_MS = 15 * 60 * 1000;

const useStyles = makeStyles((theme) => ({
  ticket: {
    position: "relative",
    alignItems: "flex-start",
    margin: "8px 10px",
    width: "auto",
    padding: "10px 12px",
    gap: 12,
    borderRadius: 18,
    border: `1px solid ${theme.palette.divider}`,
    background: theme.palette.background.paper,
    transition: "transform .18s var(--ease-out), box-shadow .18s ease, border-color .18s ease",
    "&:hover": {
    backgroundColor: theme.palette.background.paper,
    borderColor: `${theme.palette.primary.main}80`,
    transform: "translateY(-2px)",
    boxShadow: "0 16px 30px -18px rgba(30,32,70,.55)",
    },
    "&:hover $actions, &.Mui-selected $actions, &:focus-within $actions": {
    opacity: 1,
    pointerEvents: "auto",
    },
    "&.Mui-selected, &.Mui-selected:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: `${theme.palette.primary.main}1c`,
    boxShadow: `0 16px 30px -16px ${theme.palette.primary.main}`,
    },
    "@media (max-height: 760px)": { margin: "5px 8px", padding: "7px 10px", gap: 10 },
  },

  pendingTicket: {
    cursor: "unset",
  },

  waitChip: {
    backgroundColor: "var(--surface-2)",
    color: theme.palette.text.secondary,
  },
  waitLate: {
    backgroundColor: "var(--danger-soft)",
    color: "var(--danger)",
  },
  avatarWrap: {
    position: "relative",
    flexShrink: 0,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 800,
    color: "#fff",
    cursor: "pointer",
    "@media (max-height: 760px)": { width: 36, height: 36, fontSize: 12 },
  },
  channelBadge: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 20,
    height: 20,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    background: theme.palette.background.paper,
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    "& svg": { width: 16, height: 16 },
  },

  main: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: 3,
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
  },
  name: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    fontWeight: 650,
    color: theme.palette.text.primary,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    display: "flex",
    alignItems: "center",
    gap: 4,
  },
  time: {
    flexShrink: 0,
    fontSize: 11,
    color: theme.palette.text.secondary,
  },
  timeUnread: {
    color: theme.palette.primary.main,
    fontWeight: 700,
  },
  preview: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    color: theme.palette.text.secondary,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    "& p, & span": { margin: 0, display: "inline" },
  },
  previewUnread: {
    color: theme.palette.text.primary,
    fontWeight: 600,
  },
  unread: {
    flexShrink: 0,
    minWidth: 20,
    height: 20,
    padding: "0 6px",
    borderRadius: 10,
    display: "grid",
    placeItems: "center",
    fontSize: 11,
    fontWeight: 800,
    color: "#fff",
    background: theme.palette.primary.main,
  },
  chips: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
    minHeight: 20,
  },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    height: 19,
    padding: "0 7px",
    borderRadius: 6,
    border: "1px solid transparent",
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: ".01em",
    whiteSpace: "nowrap",
    maxWidth: 140,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  chipUser: {
    backgroundColor: theme.mode === "dark" ? "rgba(255,255,255,.08)" : "#eef0f4",
    color: theme.palette.text.secondary,
  },
  tagsRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 4,
    "& > *": { margin: "0 !important" },
  },

  actions: {
    position: "absolute",
    // Em cima: embaixo ficava sobre o botão "Aceitar" e impedia o clique.
    right: 8,
    top: 6,
    display: "flex",
    gap: 2,
    padding: 2,
    borderRadius: 8,
    background: theme.palette.background.paper,
    border: "1px solid var(--line)",
    opacity: 0,
    pointerEvents: "none",
    transition: "opacity .15s ease",
    "&:empty": { display: "none" },
    // No celular ficam sempre visíveis: viram uma coluna ao lado, sem cobrir nada.
    [theme.breakpoints.down("sm")]: {
      position: "static",
      flexDirection: "column",
      alignSelf: "center",
      flexShrink: 0,
      border: 0,
      background: "transparent",
      opacity: 1,
      pointerEvents: "auto",
    },
  },
  actionBtn: {
    padding: 5,
    borderRadius: 6,
    color: theme.palette.text.secondary,
    "& .MuiSvgIcon-root": { fontSize: 18 },
  },
  actionAccept: { "&:hover": { color: "var(--success)" } },
  actionTransfer: { "&:hover": { color: theme.palette.primary.main } },
  actionClose: { "&:hover": { color: "var(--danger)" } },
  acceptPill: {
    marginLeft: "auto",
    flexShrink: 0,
    height: 24,
    padding: "0 10px",
    borderRadius: 6,
    border: 0,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: 11,
    fontWeight: 800,
    color: "#fff",
    background: "var(--success)",
    "&:hover": { filter: "brightness(1.06)" },
    "&:disabled": { opacity: 0.6, cursor: "default" },
  },
  queueTag: {
    background: "#FCFCFC",
    color: "#000",
    marginRight: 1,
    padding: 1,
    fontWeight: "bold",
    borderRadius: 3,
    fontSize: "0.5em",
    whiteSpace: "nowrap",
  },
  noTicketsDiv: {
    display: "flex",
    height: "100px",
    margin: 40,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  newMessagesCount: {
    justifySelf: "flex-end",
    textAlign: "right",
    position: "relative",
    top: 0,
    color: "green",
    fontWeight: "bold",
    marginRight: "10px",
    borderRadius: 0,
  },
  noTicketsText: {
    textAlign: "center",
    color: "rgb(104, 121, 146)",
    fontSize: "14px",
    lineHeight: "1.4",
  },
  connectionTag: {
    background: "green",
    color: "#FFF",
    marginRight: 1,
    padding: 1,
    fontWeight: "bold",
    borderRadius: 3,
    fontSize: "0.6em",
  },
  noTicketsTitle: {
    textAlign: "center",
    fontSize: "16px",
    fontWeight: "600",
    margin: "0px",
  },

  contactNameWrapper: {
    display: "flex",
    justifyContent: "space-between",
    marginLeft: "5px",
    fontWeight: "bold",
    color: theme.mode === "light" ? "black" : "white",
  },

  lastMessageTime: {
    justifySelf: "flex-end",
    textAlign: "right",
    position: "relative",
    top: -30,
    marginRight: "1px",
    color: theme.mode === "light" ? "black" : grey[400],
  },

  lastMessageTimeUnread: {
    justifySelf: "flex-end",
    textAlign: "right",
    position: "relative",
    top: -30,
    color: "green",
    fontWeight: "bold",
    marginRight: "1px",
  },

  closedBadge: {
    alignSelf: "center",
    justifySelf: "flex-end",
    marginRight: 32,
    marginLeft: "auto",
  },

  contactLastMessage: {
    paddingRight: "0%",
    marginLeft: "5px",
    color: theme.mode === "light" ? "black" : grey[400],
  },

  contactLastMessageUnread: {
    paddingRight: 20,
    fontWeight: "bold",
    color: theme.mode === "light" ? "black" : grey[400],
    // width: "50%",
  },

  badgeStyle: {
    color: "white",
    backgroundColor: green[500],
  },

  acceptButton: {
    position: "absolute",
    right: "1px",
  },

  ticketQueueColor: {
    flex: "none",
    height: "100%",
    position: "absolute",
    top: "0%",
    left: "0%",
  },

  ticketInfo: {
    position: "relative",
    top: -13,
  },
  secondaryContentSecond: {
    display: "flex",
    alignItems: "flex-start",
    flexWrap: "nowrap",
    flexDirection: "row",
    alignContent: "flex-start",
  },
  ticketInfo1: {
    position: "relative",
    top: 13,
    right: 0,
  },
  Radiusdot: {
    "& .MuiBadge-badge": {
      borderRadius: 2,
      position: "inherit",
      height: 16,
      margin: 2,
      padding: 3,
    },
    "& .MuiBadge-anchorOriginTopRightRectangle": {
      transform: "scale(1) translate(0%, -40%)",
    },
  },
  connectionIcon: {
    marginRight: theme.spacing(1),
  },

  // Estilos para o modal da imagem
  imageModal: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  imageModalContent: {
    outline: "none",
    maxWidth: "90vw",
    maxHeight: "90vh",
  },
  expandedImage: {
    width: "100%",
    height: "auto",
    maxWidth: "500px",
    borderRadius: theme.spacing(1),
  },
  clickableAvatar: {
    cursor: "pointer",
    "&:hover": {
      opacity: 0.8,
    },
  }
}));

const TicketListItemCustom = ({ setTabOpen, ticket }) => {
  const classes = useStyles();
  const waiting = useContext(AwaitingContext).find((item) => item.id === ticket.id);
  const theme = useTheme();
  const history = useHistory();
  const [loading, setLoading] = useState(false);
  const [
    acceptTicketWithouSelectQueueOpen,
    setAcceptTicketWithouSelectQueueOpen,
  ] = useState(false);
  const [transferTicketModalOpen, setTransferTicketModalOpen] = useState(false);
  const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);

  const [openAlert, setOpenAlert] = useState(false);
  const [userTicketOpen, setUserTicketOpen] = useState("");
  const [queueTicketOpen, setQueueTicketOpen] = useState("");

  // Estados para o modal de finalização de venda
  const [openFinalizacaoVenda, setOpenFinalizacaoVenda] = useState(false);
  const [finalizacaoTipo, setFinalizacaoTipo] = useState(null);
  const [ticketDataToFinalize, setTicketDataToFinalize] = useState(null);
  const [showFinalizacaoOptions, setShowFinalizacaoOptions] = useState(false);

  const [imageModalOpen, setImageModalOpen] = useState(false); // Estado para o modal da imagem

  const { ticketId } = useParams();
  const isMounted = useRef(true);
  const { setCurrentTicket } = useContext(TicketsContext);
  const { user } = useContext(AuthContext);

  const { get: getSetting } = useCompanySettings();

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Função para abrir modal da imagem
  const handleImageClick = (e) => {
    e.stopPropagation(); // Prevenir que o clique no avatar selecione o ticket
    if (ticket?.contact?.urlPicture) {
      setImageModalOpen(true);
    }
  };

  // Função para fechar modal da imagem
  const handleImageModalClose = () => {
    setImageModalOpen(false);
  };

  const handleOpenAcceptTicketWithouSelectQueue = useCallback(() => {
    setAcceptTicketWithouSelectQueueOpen(true);
  }, []);

  const handleCloseTicket = async (id) => {
    // Verificar se a finalização com valor de venda está ativa
    if (
      saleClosing(user)
    ) {
      // Se estiver ativa, abrir o modal de finalização de venda
      setFinalizacaoTipo("comDespedida");
      setOpenFinalizacaoVenda(true);
      handleSelectTicket(ticket);
      history.push(`/tickets/${ticket.uuid}`);
    } else {
      // Comportamento original
      const setting = await getSetting({
        column: "requiredTag",
      });

      if (setting.requiredTag === "enabled") {
        //verificar se tem uma tag
        try {
          const contactTags = await api.get(
            `/contactTags/${ticket.contact.id}`
          );
          if (!contactTags.data.tags) {
            toast.warning(i18n.t("messagesList.header.buttons.requiredTag"));
          } else {
            await api.put(`/tickets/${id}`, {
              status: "closed",
              userId: user?.id || null,
            });

            if (isMounted.current) {
              setLoading(false);
            }

            history.push(`/tickets/`);
          }
        } catch (err) {
          setLoading(false);
          toastError(err);
        }
      } else {
        setLoading(true);
        try {
          await api.put(`/tickets/${id}`, {
            status: "closed",
            userId: user?.id || null,
          });
        } catch (err) {
          setLoading(false);
          toastError(err);
        }
        if (isMounted.current) {
          setLoading(false);
        }

        history.push(`/tickets/`);
      }
    }
  };

  const handleCloseIgnoreTicket = async (id) => {
    setLoading(true);
    try {
      await api.put(`/tickets/${id}`, {
        status: "closed",
        userId: user?.id || null,
        sendFarewellMessage: false,
        amountUsedBotQueues: 0,
      });
    } catch (err) {
      setLoading(false);
      toastError(err);
    }
    if (isMounted.current) {
      setLoading(false);
    }

    history.push(`/tickets/`);
  };

  const truncate = (str, len) => {
    if (!isNil(str)) {
      if (str.length > len) {
        return str.substring(0, len) + "...";
      }
      return str;
    }
  };

  const handleCloseTransferTicketModal = useCallback(() => {
    if (isMounted.current) {
      setTransferTicketModalOpen(false);
    }
  }, []);

  const handleOpenTransferModal = () => {
    setLoading(true);
    setTransferTicketModalOpen(true);
    if (isMounted.current) {
      setLoading(false);
    }
    handleSelectTicket(ticket);
    history.push(`/tickets/${ticket.uuid}`);
  };

  const handleOpenNewTicketModal = () => {
    setNewTicketModalOpen(true);
  };

  const handleCloseNewTicketModal = (newTicket) => {
    setNewTicketModalOpen(false);
    if (newTicket) {
      // Se um novo ticket foi criado, redirecionar para ele
      handleSelectTicket(newTicket);
      history.push(`/tickets/${newTicket.uuid}`);
    }
  };

  const handleAcepptTicket = async (id) => {
    setLoading(true);
    try {
      const otherTicket = await api.put(`/tickets/${id}`, {
        status:
          ticket.isGroup && ticket.channel === "whatsapp" ? "group" : "open",
        userId: user?.id,
      });

      if (otherTicket.data.id !== ticket.id) {
        if (otherTicket.data.userId !== user?.id) {
          setOpenAlert(true);
          setUserTicketOpen(otherTicket.data.user.name);
          setQueueTicketOpen(otherTicket.data.queue.name);
        } else {
          setLoading(false);
          setTabOpen(ticket.isGroup ? "group" : "open");
          handleSelectTicket(otherTicket.data);
          history.push(`/tickets/${otherTicket.uuid}`);
        }
      } else {
        let setting;

        try {
          setting = await getSetting({
            column: "sendGreetingAccepted",
          });
        } catch (err) {
          toastError(err);
        }

        if (
          setting.sendGreetingAccepted === "enabled" &&
          (!ticket.isGroup || ticket.whatsapp?.groupAsTicket === "enabled")
        ) {
          handleSendMessage(ticket.id);
        }
        if (isMounted.current) {
          setLoading(false);
        }

        setTabOpen(ticket.isGroup ? "group" : "open");
        handleSelectTicket(ticket);
        history.push(`/tickets/${ticket.uuid}`);
      }
    } catch (err) {
      setLoading(false);
      toastError(err);
    }
  };

  const handleSendMessage = async (id) => {
    let setting;

    try {
      setting = await getSetting({
        column: "greetingAcceptedMessage",
      });
    } catch (err) {
      toastError(err);
    }
    if (!setting.greetingAcceptedMessage) {
      toast.warning(
        i18n.t("messagesList.header.buttons.greetingAcceptedMessage")
      );
      return;
    }
    const msg = `${setting.greetingAcceptedMessage}`;
    const message = {
      read: 1,
      fromMe: true,
      mediaUrl: "",
      body: `${msg.trim()}`,
    };
    try {
      await api.post(`/messages/${id}`, message);
    } catch (err) {
      toastError(err);
    }
  };

  const handleCloseAlert = useCallback(() => {
    setOpenAlert(false);
    setLoading(false);
  }, []);

  const handleSelectTicket = (ticket) => {
    const code = uuidv4();
    const { id, uuid } = ticket;
    setCurrentTicket({ id, uuid, code });
  };

  const handleUpdateTicketStatusWithData = async (
    ticketData,
    sendFarewellMessage,
    finalizacaoMessage
  ) => {
    try {
      await api.put(`/tickets/${ticket.id}`, {
        ...ticketData,
        sendFarewellMessage,
        finalizacaoMessage,
      });
      toast.success("Ticket finalizado com sucesso!");
      history.push(`/tickets/`);
    } catch (err) {
      toastError(err);
    }
  };

  // Função para espionar ticket chatbot
  const handleSpyTicket = () => {
    handleSelectTicket(ticket);
    history.push(`/tickets/${ticket.uuid}`);
  };

  // Lógica de permissão para mensagens pending - MOVIDA PARA DEPOIS DE TODAS AS FUNÇÕES
  const shouldBlurMessages = ticket.status === "pending" && user?.allowSeeMessagesInPendingTickets === "disabled";

  // Função para renderizar a mensagem com base na permissão - MOVIDA PARA DEPOIS DE TODAS AS FUNÇÕES
  const renderLastMessage = () => {
    if (shouldBlurMessages) {
      return (
        <MarkdownWrapper>
          {i18n.t("tickets.messageHidden") || "Mensagem oculta"}
        </MarkdownWrapper>
      );
    }

    if (!ticket.lastMessage) {
      return <br />;
    }

    if (ticket.lastMessage.includes("data:image/png;base64")) {
      return <MarkdownWrapper>Localização</MarkdownWrapper>;
    }

    if (ticket.lastMessage.includes("BEGIN:VCARD")) {
      return <MarkdownWrapper>Contato</MarkdownWrapper>;
    }

    return (
      <MarkdownWrapper>
        {truncate(ticket.lastMessage, 40)}
      </MarkdownWrapper>
    );
  };

  const waitingLabel = waiting ? waitingFor(waiting.since) : "";
  const urgent = waiting && Date.now() - new Date(waiting.since).getTime() >= URGENT_AFTER_MS;

  return (
    <React.Fragment key={ticket.id}>
      {openAlert && (
        <ShowTicketOpen
          isOpen={openAlert}
          handleClose={handleCloseAlert}
          user={userTicketOpen}
          queue={queueTicketOpen}
        />
      )}
      {acceptTicketWithouSelectQueueOpen && (
        <AcceptTicketWithouSelectQueue
          modalOpen={acceptTicketWithouSelectQueueOpen}
          onClose={(e) => setAcceptTicketWithouSelectQueueOpen(false)}
          ticketId={ticket.id}
          ticket={ticket}
        />
      )}
      {transferTicketModalOpen && (
        <TransferTicketModalCustom
          modalOpen={transferTicketModalOpen}
          onClose={handleCloseTransferTicketModal}
          ticketid={ticket.id}
          ticket={ticket}
        />
      )}
      {newTicketModalOpen && (
        <NewTicketModal
          modalOpen={newTicketModalOpen}
          onClose={handleCloseNewTicketModal}
          initialContact={ticket.contact}
        />
      )}
      <ListItem
        button
        dense
        onClick={(e) => {
          const isCheckboxClicked =
            (e.target.tagName.toLowerCase() === "input" &&
              e.target.type === "checkbox") ||
            (e.target.tagName.toLowerCase() === "svg" &&
              e.target.type === undefined) ||
            (e.target.tagName.toLowerCase() === "path" &&
              e.target.type === undefined);

          if (isCheckboxClicked) return;

          handleSelectTicket(ticket);
        }}
        selected={ticketId && ticketId === ticket.uuid}
        className={clsx(classes.ticket, {
          [classes.pendingTicket]: ticket.status === "pending",
        })}
      >
        <div className={classes.avatarWrap}>
          <Avatar
            src={ticket?.contact?.urlPicture || undefined}
            alt={ticket?.contact?.name}
            className={classes.avatar}
            style={{ background: avatarGradient(ticket?.contact?.name) }}
            onClick={handleImageClick}
          >
            {ticket.isGroup ? <GroupIcon /> : initialsOf(ticket?.contact?.name)}
          </Avatar>
          {ticket.channel && (
            <span className={classes.channelBadge}>
              <ConnectionIcon width="16" height="16" connectionType={ticket.channel} />
            </span>
          )}
        </div>

        <div className={classes.main}>
          <div className={classes.row}>
            <span className={classes.name} title={ticket.contact?.name}>
              {ticket.contact?.name || "(sem contato)"}
            </span>
            {ticket.lastMessage && ticket.updatedAt && (
              <span
                className={clsx(classes.time, {
                  [classes.timeUnread]: Number(ticket.unreadMessages) > 0,
                })}
              >
                {isSameDay(parseISO(ticket.updatedAt), new Date())
                  ? format(parseISO(ticket.updatedAt), "HH:mm")
                  : format(parseISO(ticket.updatedAt), "dd/MM/yy")}
              </span>
            )}
          </div>

          <div className={classes.row}>
            <span
              className={clsx(classes.preview, {
                [classes.previewUnread]: Number(ticket.unreadMessages) > 0,
              })}
            >
              {renderLastMessage()}
            </span>
            {(Number(ticket.unreadMessages) > 0 || shouldBlurMessages) && (
              <span className={classes.unread}>
                {shouldBlurMessages ? "?" : ticket.unreadMessages}
              </span>
            )}
          </div>

          <div className={classes.chips}>
            {waiting && (
              <span className={clsx(classes.chip, classes.waitChip, urgent && classes.waitLate)}>
                Sem resposta há {waitingLabel}
              </span>
            )}
            {ticket?.whatsapp && (
              <span
                className={classes.chip}
                style={softChip(
                  ticket.channel === "whatsapp"
                    ? ticket.whatsapp?.color || "#25D366"
                    : ticket.channel === "facebook"
                    ? "#4267B2"
                    : "#E1306C"
                )}
                title={ticket.whatsapp?.name}
              >
                {ticket.whatsapp?.name}
              </span>
            )}
            <span
              className={classes.chip}
              style={softChip(ticket.queue?.color || "#7c7c7c")}
            >
              {ticket.queueId
                ? ticket.queue?.name
                : ticket.status === "lgpd"
                ? "LGPD"
                : `${i18n.t("momentsUser.noqueue")}`}
            </span>
            {ticket?.user && (
              <span className={clsx(classes.chip, classes.chipUser)} title={ticket.user?.name}>
                {ticket.user?.name}
              </span>
            )}
            {["high", "critical"].includes(ticket?.priority) && (
              <span
                className={classes.chip}
                style={softChip(priorityOf(ticket.priority).color)}
              >
                Prioridade {priorityOf(ticket.priority).label.toLowerCase()}
              </span>
            )}
            {supportStatusOf(ticket?.supportStatus) && (
              <span
                className={classes.chip}
                style={softChip(supportStatusOf(ticket.supportStatus).color)}
              >
                {supportStatusOf(ticket.supportStatus).label}
              </span>
            )}
            {/* Agente N1: atendendo agora, ou a conversa chegou dele (com resumo na nota privada). */}
            {ticket?.n1Status === "active" && !ticket?.user && (
              <span
                className={classes.chip}
                style={softChip("#7167f8")}
                title="O agente N1 está respondendo esta conversa"
              >
                N1 atendendo
              </span>
            )}
            {ticket?.n1Status === "handed_off" && (
              <span
                className={classes.chip}
                style={softChip("#8a6fd6")}
                title="Transferida pelo agente N1; o resumo está na nota privada da conversa"
              >
                Veio do N1
              </span>
            )}

            {ticket.status === "pending" && ticket.status !== "chatbot" && (
              <button
                type="button"
                className={classes.acceptPill}
                disabled={loading}
                onClick={() =>
                  ticket.queueId === null || ticket.queueId === undefined
                    ? handleOpenAcceptTicketWithouSelectQueue()
                    : handleAcepptTicket(ticket.id)
                }
              >
                {i18n.t("ticketsList.buttons.accept")}
              </button>
            )}
          </div>

          {(ticket?.contact?.tags?.length > 0 || ticket.tags?.length > 0) && (
            <div className={classes.tagsRow}>
              {ticket?.contact?.tags?.map((tag) => (
                <ContactTag tag={tag} key={`ticket-contact-tag-${ticket.id}-${tag.id}`} />
              ))}
              {ticket.tags?.map((tag) => (
                <ContactTag tag={tag} key={`ticket-tag-${ticket.id}-${tag.id}`} />
              ))}
            </div>
          )}
        </div>

        <div className={classes.actions}>
          {ticket.status === "chatbot" && (
            <Tooltip title="Espiar conversa do chatbot">
              <IconButton
                size="small"
                className={clsx(classes.actionBtn, classes.actionTransfer)}
                disabled={loading}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSpyTicket();
                }}
              >
                <VisibilityIcon />
              </IconButton>
            </Tooltip>
          )}

          {ticket.status !== "chatbot" && (
            <>
              {(ticket.status === "pending" ||
                ticket.status === "open" ||
                ticket.status === "group") && (
                <Tooltip title={`${i18n.t("ticketsList.buttons.transfer")}`}>
                  <IconButton
                    size="small"
                    className={clsx(classes.actionBtn, classes.actionTransfer)}
                    disabled={loading}
                    onClick={handleOpenTransferModal}
                  >
                    <SwapHoriz />
                  </IconButton>
                </Tooltip>
              )}
              {(ticket.status === "open" || ticket.status === "group") && (
                <Tooltip title={`${i18n.t("ticketsList.buttons.closed")}`}>
                  <IconButton
                    size="small"
                    className={clsx(classes.actionBtn, classes.actionClose)}
                    disabled={loading}
                    onClick={() => handleCloseTicket(ticket.id)}
                  >
                    <Done />
                  </IconButton>
                </Tooltip>
              )}
              {(ticket.status === "pending" || ticket.status === "lgpd") &&
                (user.userClosePendingTicket === "enabled" ||
                  user.profile === "admin") && (
                  <Tooltip title={`${i18n.t("ticketsList.buttons.ignore")}`}>
                    <IconButton
                      size="small"
                      className={clsx(classes.actionBtn, classes.actionClose)}
                      disabled={loading}
                      onClick={() => handleCloseIgnoreTicket(ticket.id)}
                    >
                      <HighlightOff />
                    </IconButton>
                  </Tooltip>
                )}
              {ticket.status === "closed" && (
                <Tooltip title="Criar novo ticket">
                  <IconButton
                    size="small"
                    className={clsx(classes.actionBtn, classes.actionAccept)}
                    disabled={loading}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenNewTicketModal();
                    }}
                  >
                    <Add />
                  </IconButton>
                </Tooltip>
              )}
            </>
          )}
        </div>
      </ListItem>

      {/* Modal de Finalização de Venda */}
      {openFinalizacaoVenda && (
        <FinalizacaoVendaModal
          open={openFinalizacaoVenda}
          onClose={() => setOpenFinalizacaoVenda(false)}
          ticket={ticket}
          onFinalizar={(ticketData) => {
            setOpenFinalizacaoVenda(false);
            setTicketDataToFinalize(ticketData);
            setShowFinalizacaoOptions(true);
          }}
        />
      )}

      {/* Modal de Opções de Finalização */}
      {showFinalizacaoOptions && (
        <Dialog
          open={showFinalizacaoOptions}
          onClose={() => setShowFinalizacaoOptions(false)}
          aria-labelledby="finalizacao-options-title"
        >
          <DialogTitle id="finalizacao-options-title">
            Como deseja finalizar?
          </DialogTitle>
          <DialogActions>
            <Button
              onClick={async () => {
                setShowFinalizacaoOptions(false);
                await handleUpdateTicketStatusWithData(
                  ticketDataToFinalize,
                  false,
                  null
                );
              }}
              style={{ background: theme.palette.primary.main, color: "white" }}
            >
              {i18n.t("messagesList.header.dialogRatingWithoutFarewellMsg")}
            </Button>
            <Button
              onClick={async () => {
                setShowFinalizacaoOptions(false);
                await handleUpdateTicketStatusWithData(
                  ticketDataToFinalize,
                  true,
                  null
                );
              }}
              style={{ background: theme.palette.primary.main, color: "white" }}
            >
              {i18n.t("messagesList.header.dialogRatingCancel")}
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* Modal da Imagem */}
      <Dialog
        open={imageModalOpen}
        onClose={handleImageModalClose}
        className={classes.imageModal}
        maxWidth="md"
        fullWidth
      >
        <DialogContent className={classes.imageModalContent}>
          <img 
            src={ticket?.contact?.urlPicture} 
            alt={ticket?.contact?.name || "Foto do contato"}
            className={classes.expandedImage}
          />
        </DialogContent>
      </Dialog>
    </React.Fragment>
  );
};

export default TicketListItemCustom;
