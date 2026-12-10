import { makeStyles } from "@material-ui/styles";
import React from "react";

const useStyles = makeStyles(() => ({
    tag: {
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        height: 18,
        padding: "0 6px",
        borderRadius: 6,
        fontSize: 10,
        fontWeight: 700,
        whiteSpace: "nowrap",
        marginRight: 4,
        marginTop: 2,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: "50%",
        flexShrink: 0,
    },
}));

const isHex = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

const ContactTag = ({ tag }) => {
    const classes = useStyles();
    const color = tag.color || "#7c7c7c";
    const style = isHex(color)
        ? { backgroundColor: `${color}1a`, color }
        : { backgroundColor: color, color: "#fff" };

    return (
        <span className={classes.tag} style={style} title={tag.name}>
            <span className={classes.dot} style={{ background: color }} />
            {tag.name}
        </span>
    );
};

export default ContactTag;
