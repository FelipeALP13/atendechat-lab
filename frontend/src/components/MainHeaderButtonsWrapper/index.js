import React from "react";

import { makeStyles } from "@material-ui/core/styles";

const useStyles = makeStyles(theme => ({
	MainHeaderButtonsWrapper: {
		display: "flex",
		flexWrap: "wrap",
		alignItems: "center",
		justifyContent: "flex-end",
		gap: 8,
		marginLeft: "auto",
		"& .MuiFormControl-root": { margin: 0 },
		"& .MuiButton-root": { minHeight: 38 },
		[theme.breakpoints.down("xs")]: {
			width: "100%",
			justifyContent: "flex-start",
		},
	},
}));

const MainHeaderButtonsWrapper = ({ children }) => {
	const classes = useStyles();

	return <div className={classes.MainHeaderButtonsWrapper}>{children}</div>;
};

export default MainHeaderButtonsWrapper;
