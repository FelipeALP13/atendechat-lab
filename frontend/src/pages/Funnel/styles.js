// Visual do quadro adaptado do ZapFlow OS (MIT), ver THIRD_PARTY_NOTICES.md.
import { makeStyles } from "@material-ui/core/styles";

export const TONES = ["#94a3b8", "#60a5fa", "#a78bfa", "#f59e0b", "#34d399"];
export const toneOf = (stage, index) =>
  stage.kind === "won" ? "#10b981" : stage.kind === "lost" ? "#e0545f" : TONES[index % 4];

export default makeStyles((theme) => {
  const dark = theme.mode === "dark";
  const line = theme.palette.divider;
  const well = dark ? "rgba(255,255,255,.035)" : "#eef0f4";
  const paper = theme.palette.background.paper;
  const muted = theme.palette.text.secondary;
  return {
    page: { display: "flex", flexDirection: "column", gap: 16, height: "100%", minHeight: 0, padding: 20,
      [theme.breakpoints.down("xs")]: { padding: 12, height: "auto", minHeight: "100%" } },
    head: { display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 12 },
    overline: { fontSize: 11, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: theme.palette.primary.main },
    title: { margin: 0, fontFamily: "var(--font-display)", fontSize: 34, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em", color: theme.palette.text.primary },
    dot: { color: theme.palette.primary.main },
    subtitle: { margin: "2px 0 0", fontSize: 13, color: muted },
    tools: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8,
      "& input, & select": { height: 36, padding: "0 10px", borderRadius: 10, border: `1px solid ${line}`, background: paper,
        color: theme.palette.text.primary, fontFamily: "inherit", fontSize: 13, colorScheme: theme.palette.type } },
    kpis: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12,
      [theme.breakpoints.down("xs")]: { gridTemplateColumns: "minmax(0, 1fr)" } },
    kpi: { background: paper, border: `1px solid ${line}`, borderRadius: 18, boxShadow: "var(--shadow-float)", padding: "12px 16px",
      "& small": { display: "block", fontSize: 12, fontWeight: 600, color: muted },
      "& strong": { fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: theme.palette.text.primary },
      "& span": { marginLeft: 8, fontSize: 12, color: muted } },
    board: { flex: 1, minHeight: 0, display: "grid", gridAutoFlow: "column", gridAutoColumns: "minmax(250px, 1fr)", gap: 14,
      overflow: "auto", paddingBottom: 8, ...theme.scrollbarStylesSoft,
      [theme.breakpoints.down("xs")]: { flex: "none", height: 460, gridAutoColumns: "82%" } },
    column: { display: "flex", flexDirection: "column", gap: 10, minHeight: 0, background: well, border: `1px solid ${line}`,
      borderRadius: 22, padding: 12, transition: "border-color .16s ease, background-color .16s ease" },
    columnHead: { padding: "4px 6px 6px", display: "flex", flexDirection: "column", gap: 8 },
    row: { display: "flex", alignItems: "center", gap: 8, minWidth: 0 },
    stageIcon: { width: 26, height: 26, borderRadius: 9, display: "grid", placeItems: "center", flexShrink: 0, "& svg": { fontSize: 15 } },
    stageName: { fontSize: 13.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: theme.palette.text.primary },
    count: { fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 999, background: paper, border: `1px solid ${line}`, color: muted },
    share: { marginLeft: "auto", fontSize: 11.5, fontWeight: 600, color: muted },
    total: { fontSize: 21, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, fontVariantNumeric: "tabular-nums", color: theme.palette.text.primary },
    track: { height: 3, borderRadius: 999, background: line, overflow: "hidden",
      "& span": { display: "block", height: "100%", borderRadius: "inherit", transition: "width .26s ease" } },
    items: { flex: 1, minHeight: 60, display: "flex", flexDirection: "column", gap: 10, overflowY: "auto", overflowX: "hidden", ...theme.scrollbarStylesSoft },
    empty: { padding: "26px 12px", borderRadius: 12, border: `1.5px dashed ${line}`, textAlign: "center", fontSize: 12, fontWeight: 600, color: muted },
    dropLine: { height: 3, flexShrink: 0, borderRadius: 999, background: theme.palette.primary.main },
    card: { flexShrink: 0, background: paper, border: `1px solid ${line}`, borderRadius: 16, padding: 14, display: "flex",
      flexDirection: "column", gap: 10, cursor: "grab", boxShadow: "var(--shadow-sm)",
      transition: "transform .16s ease, box-shadow .16s ease, opacity .16s ease",
      "&:hover": { transform: "translateY(-2px)", boxShadow: "var(--shadow)" } },
    dragging: { opacity: 0.42, borderStyle: "dashed" },
    avatar: { width: 34, height: 34, borderRadius: 11, fontSize: 12, fontWeight: 800, color: "#fff" },
    ident: { flex: 1, minWidth: 0,
      "& strong, & span": { display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "& strong": { fontSize: 13.5, color: theme.palette.text.primary },
      "& span": { fontSize: 11.5, color: muted } },
    notes: { margin: 0, fontSize: 12.5, lineHeight: 1.48, color: muted, display: "-webkit-box", WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical", overflow: "hidden" },
    foot: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6, paddingTop: 8, borderTop: `1px solid ${line}` },
    value: { fontSize: 14, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: theme.palette.text.primary },
    actions: { display: "flex", gap: 0, marginLeft: "auto", "& button": { padding: 4, borderRadius: 9 }, "& svg": { fontSize: 17 } },
    form: { display: "flex", flexDirection: "column", gap: 14, minWidth: 0 },
    stageRow: { display: "grid", gridTemplateColumns: "1fr 130px auto", gap: 8, alignItems: "center", marginBottom: 8 },
    timeline: { margin: 0, padding: 0, listStyle: "none", fontSize: 13, color: theme.palette.text.primary,
      "& li": { padding: "6px 0", borderBottom: `1px solid ${line}` }, "& small": { display: "block", color: muted } },
  };
});
