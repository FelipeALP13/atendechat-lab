import React from "react";

import { makeStyles } from "@material-ui/core/styles";
import Container from "@material-ui/core/Container";

const useStyles = makeStyles(theme => ({
	mainContainer: {
		flex: 1,
		paddingTop: theme.spacing(2.5),
		paddingBottom: theme.spacing(2.5),
		height: "100%",
		// O tema zera o padding lateral de todo Container com !important; aqui precisa vencer.
		"&.MuiContainer-root": {
			paddingLeft: `${theme.spacing(3)}px !important`,
			paddingRight: `${theme.spacing(3)}px !important`,
		},
		[theme.breakpoints.down("sm")]: {
			paddingTop: theme.spacing(1.5),
			paddingBottom: theme.spacing(1.5),
			"&.MuiContainer-root": {
				paddingLeft: `${theme.spacing(1.5)}px !important`,
				paddingRight: `${theme.spacing(1.5)}px !important`,
			},
		},
	},

	contentWrapper: {
		height: "100%",
		overflowY: "hidden",
		display: "flex",
		flexDirection: "column",
	},
}));

const MainContainer = ({ children }) => {
	const classes = useStyles();

	return (
		<Container className={classes.mainContainer}>
			<div className={`${classes.contentWrapper} ac-page`}>{children}</div>
		</Container>
	);
};

export default MainContainer;
