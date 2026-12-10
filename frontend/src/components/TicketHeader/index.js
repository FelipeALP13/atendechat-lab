import React from "react";

import { IconButton } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import ArrowBackIcon from "@material-ui/icons/ArrowBack";
import { useHistory } from "react-router-dom";
import TicketHeaderSkeleton from "../TicketHeaderSkeleton";

const useStyles = makeStyles((theme) => ({
	ticketHeader: {
		display: "flex",
		flexWrap: "wrap",
		rowGap: 6,
		alignItems: "center",
		gap: 12,
		flex: "none",
		minHeight: 68,
		padding: "8px 16px 8px 20px",
		background: theme.palette.background.paper,
		borderBottom: `1px solid ${theme.palette.divider}`,
		[theme.breakpoints.down("sm")]: {
			flexWrap: "wrap",
			padding: "8px 10px",
			gap: 6,
		},
	},
	back: {
		display: "none",
		[theme.breakpoints.down("sm")]: {
			display: "inline-flex",
		},
	},
}));

const TicketHeader = ({ loading, children }) => {
	const classes = useStyles();
	const history = useHistory();

	if (loading) {
		return <TicketHeaderSkeleton />;
	}

	return (
		<header className={classes.ticketHeader}>
			<IconButton
				className={classes.back}
				aria-label="Voltar para a lista"
				onClick={() => history.push("/tickets")}
			>
				<ArrowBackIcon />
			</IconButton>
			{children}
		</header>
	);
};

export default TicketHeader;
