import React from "react";
import Typography from "@material-ui/core/Typography";

export default function Title(props) {
	return (
		<Typography
			variant="h5"
			component="h2"
			color="textPrimary"
			style={{ fontFamily: "var(--font-display)", fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.05, fontSize: "clamp(24px, 2.6vw, 34px)" }}
		>
			{props.children}
		</Typography>
	);
}
