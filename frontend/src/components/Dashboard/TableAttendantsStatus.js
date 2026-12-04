import React from "react";

import Avatar from "@material-ui/core/Avatar";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableContainer from "@material-ui/core/TableContainer";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import Skeleton from "@material-ui/lab/Skeleton";
import Rating from "@material-ui/lab/Rating";
import { makeStyles } from "@material-ui/core/styles";

import CheckCircleIcon from "@material-ui/icons/CheckCircle";
import RemoveCircleOutlineIcon from "@material-ui/icons/RemoveCircleOutline";

import { i18n } from "../../translate/i18n";
import { avatarGradient, initialsOf } from "../../utils/avatar";
import { formatDuration } from "../../utils/formatDuration";

const useStyles = makeStyles((theme) => ({
    table: {
        minWidth: 720,
        "& td, & th": { whiteSpace: "nowrap" },
        "& tbody tr:hover": {
            backgroundColor: theme.mode === "dark" ? "rgba(255,255,255,.03)" : "#faf9fd",
        },
        "& tbody tr:last-child td": { borderBottom: 0 },
    },
    person: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontWeight: 650,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 10,
        fontSize: 12,
        fontWeight: 800,
        color: "#fff",
    },
    status: {
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        height: 24,
        padding: "0 8px",
        borderRadius: 7,
        fontSize: 12,
        fontWeight: 700,
        "& .MuiSvgIcon-root": { fontSize: 14 },
    },
    on: {
        color: theme.mode === "dark" ? "#5bd4bb" : "#12755a",
        backgroundColor: theme.mode === "dark" ? "rgba(26,169,129,.16)" : "#e5f7f1",
    },
    off: {
        color: theme.palette.text.secondary,
        backgroundColor: theme.palette.tabHeaderBackground,
    },
    empty: {
        padding: "32px 16px",
        textAlign: "center",
        fontSize: 13,
        color: theme.palette.text.secondary,
    },
}));

export function RatingBox({ rating }) {
    const ratingTrunc = rating === null ? 0 : Math.trunc(rating);
    return <Rating defaultValue={ratingTrunc} max={3} readOnly />;
}

export default function TableAttendantsStatus({ loading, attendants }) {
    const classes = useStyles();

    if (loading) {
        return <Skeleton variant="rect" height={150} style={{ borderRadius: 10 }} />;
    }

    if (!attendants.length) {
        return <div className={classes.empty}>Nenhum atendente encontrado</div>;
    }

    return (
        <TableContainer>
            <Table size="small" className={classes.table}>
                <TableHead>
                    <TableRow>
                        <TableCell>{i18n.t("dashboard.users.name")}</TableCell>
                        <TableCell align="right">{i18n.t("dashboard.assessments.score")}</TableCell>
                        <TableCell align="right">{i18n.t("dashboard.assessments.ratedCalls")}</TableCell>
                        <TableCell align="right">{i18n.t("dashboard.assessments.totalCalls")}</TableCell>
                        <TableCell align="right">{i18n.t("dashboard.cards.averageWaitingTime")}</TableCell>
                        <TableCell align="right">{i18n.t("dashboard.cards.averageServiceTime")}</TableCell>
                        <TableCell>{i18n.t("dashboard.cards.status")}</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {attendants.map((a, k) => (
                        <TableRow key={a.id || k}>
                            <TableCell>
                                <span className={classes.person}>
                                    <Avatar className={classes.avatar} style={{ background: avatarGradient(a.name) }}>
                                        {initialsOf(a.name)}
                                    </Avatar>
                                    {a.name}
                                </span>
                            </TableCell>
                            <TableCell align="right">{a.rating}</TableCell>
                            <TableCell align="right">{a.countRating}</TableCell>
                            <TableCell align="right">{a.tickets}</TableCell>
                            <TableCell align="right">{formatDuration(a.avgWaitTime)}</TableCell>
                            <TableCell align="right">{formatDuration(a.avgSupportTime)}</TableCell>
                            <TableCell>
                                {a.online ? (
                                    <span className={`${classes.status} ${classes.on}`}>
                                        <CheckCircleIcon /> Online
                                    </span>
                                ) : (
                                    <span className={`${classes.status} ${classes.off}`}>
                                        <RemoveCircleOutlineIcon /> Offline
                                    </span>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
