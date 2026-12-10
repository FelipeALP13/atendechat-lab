import React, { useState } from "react";
import { i18n } from "../../translate/i18n";
import { Avatar, Dialog, DialogContent } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import { avatarGradient, initialsOf } from "../../utils/avatar";

const CHANNEL_LABELS = {
    whatsapp: "WhatsApp",
    whatsapp_oficial: "WhatsApp Oficial",
    facebook: "Facebook",
    instagram: "Instagram",
};

const useStyles = makeStyles((theme) => ({
    identity: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        minWidth: 0,
        flex: "1 1 220px",
        cursor: "pointer",
        borderRadius: 12,
        padding: "4px 8px 4px 4px",
        margin: "-4px 0 -4px -4px",
        transition: "background-color .15s ease",
        "&:hover": {
            backgroundColor: theme.mode === "dark" ? "rgba(255,255,255,.04)" : "var(--surface-2)",
        },
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 12,
        fontSize: 14,
        fontWeight: 800,
        color: "#fff",
        flexShrink: 0,
    },
    text: {
        minWidth: 0,
    },
    name: {
        margin: 0,
        fontSize: 15,
        fontWeight: 750,
        color: theme.palette.text.primary,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        display: "flex",
        alignItems: "baseline",
        gap: 6,
    },
    ticketId: {
        fontSize: 12,
        fontWeight: 600,
        color: theme.palette.text.secondary,
    },
    meta: {
        marginTop: 3,
        display: "flex",
        alignItems: "center",
        gap: 7,
        fontSize: 12,
        color: theme.palette.text.secondary,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: "50%",
        background: theme.palette.text.secondary,
        opacity: 0.5,
        flexShrink: 0,
    },
    queue: {
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
    },
    queueDot: {
        width: 8,
        height: 8,
        borderRadius: "50%",
        flexShrink: 0,
    },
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
}));

const TicketInfo = ({ contact, ticket, onClick }) => {
    const classes = useStyles();
    const [imageModalOpen, setImageModalOpen] = useState(false);

    const handleImageClick = (e) => {
        e.stopPropagation(); // não abre o painel do contato ao ampliar a foto
        if (contact?.urlPicture) {
            setImageModalOpen(true);
        }
    };

    const meta = [];
    meta.push(<span key="ch">{CHANNEL_LABELS[ticket?.channel] || ticket?.channel || "—"}</span>);
    if (ticket?.queue) {
        meta.push(
            <span key="q" className={classes.queue}>
                <span className={classes.queueDot} style={{ background: ticket.queue.color || "#7c7c7c" }} />
                {ticket.queue.name}
            </span>
        );
    }
    if (ticket?.user) {
        meta.push(
            <span key="u">
                {i18n.t("messagesList.header.assignedTo")} {ticket.user.name}
            </span>
        );
    }
    if (contact?.contactWallets?.length > 0) {
        meta.push(
            <span key="w">
                {i18n.t("wallets.wallet")}: {contact.contactWallets[0].wallet?.name || "N/A"}
            </span>
        );
    }

    return (
        <>
            <div
                className={classes.identity}
                onClick={onClick}
                role="button"
                tabIndex={0}
                title="Ver dados do contato"
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick && onClick()}
            >
                <Avatar
                    src={contact?.urlPicture || undefined}
                    alt={contact?.name}
                    className={classes.avatar}
                    style={{ background: avatarGradient(contact?.name) }}
                    onClick={handleImageClick}
                >
                    {initialsOf(contact?.name)}
                </Avatar>
                <div className={classes.text}>
                    <h2 className={classes.name}>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                            {contact?.name || "(sem contato)"}
                        </span>
                        <span className={classes.ticketId}>#{ticket?.id}</span>
                    </h2>
                    <div className={classes.meta}>
                        {meta.map((item, i) => (
                            <React.Fragment key={i}>
                                {i > 0 && <span className={classes.dot} />}
                                {item}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>

            <Dialog
                open={imageModalOpen}
                onClose={() => setImageModalOpen(false)}
                className={classes.imageModal}
                maxWidth="md"
                fullWidth
            >
                <DialogContent className={classes.imageModalContent}>
                    <img
                        src={contact?.urlPicture}
                        alt={contact?.name || "Foto do contato"}
                        className={classes.expandedImage}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
};

export default TicketInfo;
