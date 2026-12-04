import React, { useEffect, useState } from "react";
import clsx from "clsx";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import { Collapse, Drawer, Popover, Tooltip } from "@material-ui/core";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";

import { isPathActive, isSectionActive } from "./useNavSections";

const STORAGE_KEY = "navExpanded";

const readStored = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    return null;
  }
};

const useStyles = makeStyles((theme) => {
  const primary = theme.palette.primary.main;
  return {
    rail: {
      width: "var(--rail-w)",
      flexShrink: 0,
      height: "calc(100vh - 28px)",
      margin: "14px 0 14px 14px",
      position: "sticky",
      top: 14,
      borderRadius: 22,
      boxShadow: "var(--shadow-float)",
      display: "flex",
      flexDirection: "column",
      gap: 2,
      padding: "12px 10px",
      background: "var(--side-bg)",
      color: "var(--side-ink)",
      border: "1px solid var(--side-line)",
      overflowY: "auto",
      overflowX: "hidden",
      zIndex: theme.zIndex.drawer,
      scrollbarWidth: "none",
      transition: "width .2s cubic-bezier(.2,.8,.2,1)",
      "&::-webkit-scrollbar": { display: "none" },
    },
    expanded: { width: "var(--side-w)" },
    brand: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      minHeight: 40,
      marginBottom: 12,
      padding: "0 2px",
      color: "var(--side-strong)",
      fontWeight: 700,
      fontSize: 15,
      letterSpacing: "-0.015em",
      textDecoration: "none",
      whiteSpace: "nowrap",
    },
    logo: {
      width: 36,
      height: 36,
      flexShrink: 0,
      borderRadius: 13,
      display: "grid",
      placeItems: "center",
      color: "#fff",
      fontWeight: 800,
      fontSize: 17,
      fontFamily: "var(--font-display)",
      textTransform: "lowercase",
      background: `linear-gradient(140deg, ${primary}, color-mix(in srgb, ${primary} 55%, var(--accent)))`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,.25), 0 4px 12px ${primary}40`,
    },
    spacer: { flex: 1, minHeight: 12 },
    item: {
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      width: "100%",
      height: 44,
      flexShrink: 0,
      border: 0,
      borderRadius: 14,
      padding: 0,
      background: "transparent",
      color: "inherit",
      cursor: "pointer",
      textDecoration: "none",
      fontFamily: "inherit",
      fontSize: 13.5,
      fontWeight: 500,
      whiteSpace: "nowrap",
      transition: "background-color .15s ease, color .15s ease, transform .15s ease",
      "& .MuiSvgIcon-root": { fontSize: 20, flexShrink: 0 },
      "&:hover": { background: "var(--side-hover)", color: "var(--side-strong)" },
      "@media (max-height: 760px)": { height: 36 },
    },
    // Recolhida: o item ativo vira um botão cheio, e os demais se inclinam ao ponteiro.
    itemIcon: {
      "&:hover": { transform: "translateX(3px)" },
    },
    itemIconActive: {
      background: `linear-gradient(135deg, ${primary}, color-mix(in srgb, ${primary} 55%, var(--accent)))`,
      color: "#fff",
      boxShadow: `0 10px 22px -8px ${primary}`,
      "&:hover": { color: "#fff", background: `linear-gradient(135deg, ${primary}, color-mix(in srgb, ${primary} 55%, var(--accent)))` },
    },
    itemWide: { justifyContent: "flex-start", padding: "0 10px", textAlign: "left" },
    itemActive: {
      background: `linear-gradient(100deg, ${primary}, color-mix(in srgb, ${primary} 62%, var(--accent)))`,
      color: "#fff",
      fontWeight: 650,
      boxShadow: `0 10px 22px -10px ${primary}`,
      "&:hover": { color: "#fff", background: `linear-gradient(100deg, ${primary}, color-mix(in srgb, ${primary} 62%, var(--accent)))` },
    },
    // Seção com filhos aberta: o destaque fica no filho, não no pai.
    parentActive: { color: "var(--side-strong)", fontWeight: 650 },
    label: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" },
    chevron: { transition: "transform .2s ease", opacity: 0.6 },
    chevronOpen: { transform: "rotate(180deg)" },
    child: {
      height: 34,
      paddingLeft: 40,
      fontSize: 13,
      "& .MuiSvgIcon-root": { display: "none" },
      "@media (max-height: 760px)": { height: 30 },
    },
    dot: {
      position: "absolute",
      top: 7,
      right: 9,
      width: 7,
      height: 7,
      borderRadius: "50%",
      background: "var(--accent)",
    },
    dotWide: { position: "static", flexShrink: 0 },
    warnDot: { background: "var(--danger)" },
    toggle: { marginTop: 6, opacity: 0.8 },

    // ---------- Flyout (rail recolhido) ----------
    flyout: {
      minWidth: "240px !important",
      padding: "8px 6px",
      borderRadius: 12,
      marginLeft: 8,
      border: `1px solid ${theme.palette.divider}`,
      boxShadow: "var(--shadow-lg)",
    },
    groupTitle: {
      padding: "6px 10px 6px",
      fontSize: 12,
      fontWeight: 600,
      color: theme.palette.text.secondary,
    },
    groupDivider: { marginTop: 6, borderTop: `1px solid ${theme.palette.divider}`, paddingTop: 10 },
    flyoutItem: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "8px 10px",
      borderRadius: 8,
      color: theme.palette.text.primary,
      textDecoration: "none",
      fontSize: 13.5,
      fontWeight: 500,
      transition: "background-color .12s ease",
      "& .MuiSvgIcon-root": { fontSize: 19, color: theme.palette.text.secondary },
      "&:hover": { background: "var(--side-hover)" },
    },
    flyoutItemActive: {
      background: `${primary}1a`,
      fontWeight: 650,
      "& .MuiSvgIcon-root": { color: primary },
      "&:hover": { background: `${primary}24` },
    },
    warnTag: {
      marginLeft: "auto",
      fontSize: 11,
      fontWeight: 700,
      color: "var(--danger)",
      background: "var(--danger-soft)",
      padding: "2px 6px",
      borderRadius: 6,
    },
    footer: {
      padding: "8px 10px 2px",
      marginTop: 6,
      borderTop: `1px solid ${theme.palette.divider}`,
      fontSize: 11.5,
      color: theme.palette.text.secondary,
    },

    mobilePaper: {
      width: 288,
      background: "var(--side-bg)",
      color: "var(--side-ink)",
      padding: "14px 10px",
      gap: 2,
    },
  };
});

// Itens externos abrem em nova aba; os demais usam o roteador do app.
const NavLink = React.forwardRef(({ item, children, ...rest }, ref) =>
  item.external ? (
    <a ref={ref} href={item.to} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  ) : (
    <RouterLink ref={ref} to={item.to} {...rest}>
      {children}
    </RouterLink>
  )
);

const appInitial = (name) => (name || "a").trim().charAt(0) || "a";

const Flyout = ({ section, anchorEl, onClose, pathname, version, classes }) => {
  let lastGroup;
  return (
    <Popover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "left" }}
      PaperProps={{ className: classes.flyout }}
    >
      <div className={classes.groupTitle}>{section.label}</div>
      {section.children.map((child) => {
        const header =
          child.group && child.group !== lastGroup ? (
            <div className={clsx(classes.groupTitle, classes.groupDivider)}>{child.group}</div>
          ) : null;
        lastGroup = child.group;
        return (
          <React.Fragment key={child.to}>
            {header}
            <NavLink
              item={child}
              onClick={onClose}
              className={clsx(classes.flyoutItem, isPathActive(pathname, child.to) && classes.flyoutItemActive)}
            >
              {child.icon}
              <span>{child.label}</span>
              {child.warn && <span className={classes.warnTag}>offline</span>}
            </NavLink>
          </React.Fragment>
        );
      })}
      {section.key === "admin" && version ? <div className={classes.footer}>Versão {version}</div> : null}
    </Popover>
  );
};

/** Item de menu com a barra aberta: grupos expandem no próprio lugar. */
const WideSection = ({ section, pathname, onNavigate, classes }) => {
  const active = isSectionActive(pathname, section);
  const [open, setOpen] = useState(active);

  useEffect(() => {
    if (active) setOpen(true);
  }, [active]);

  const marker = (section.dot || section.warn) && (
    <span className={clsx(classes.dot, classes.dotWide, section.warn && classes.warnDot)} />
  );

  if (!section.children) {
    return (
      <RouterLink
        to={section.to}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={clsx(classes.item, classes.itemWide, active && classes.itemActive)}
      >
        {section.icon}
        <span className={classes.label}>{section.label}</span>
        {marker}
      </RouterLink>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={clsx(classes.item, classes.itemWide, active && classes.parentActive)}
      >
        {section.icon}
        <span className={classes.label}>{section.label}</span>
        {!open && marker}
        <ExpandMoreIcon className={clsx(classes.chevron, open && classes.chevronOpen)} />
      </button>
      <Collapse in={open} timeout={180} style={{ flexShrink: 0 }}>
        {section.children.map((child) => {
          const current = isPathActive(pathname, child.to);
          return (
            <NavLink
              key={child.to}
              item={child}
              onClick={onNavigate}
              aria-current={current ? "page" : undefined}
              className={clsx(classes.item, classes.itemWide, classes.child, current && classes.itemActive)}
            >
              <span className={classes.label}>{child.label}</span>
              {child.warn && <span className={classes.warnTag}>offline</span>}
            </NavLink>
          );
        })}
      </Collapse>
    </>
  );
};

const RailItem = ({ section, pathname, onOpen, classes }) => {
  const active = isSectionActive(pathname, section);
  const content = (
    <>
      {section.icon}
      {(section.dot || section.warn) && (
        <span className={clsx(classes.dot, section.warn && classes.warnDot)} />
      )}
    </>
  );
  const className = clsx(classes.item, classes.itemIcon, active && classes.itemIconActive);

  // Seção com apenas um destino vira link direto
  const singleTarget =
    section.to || (section.children && section.children.length === 1 && section.children[0].to);

  return (
    <Tooltip title={section.label} placement="right" arrow>
      {singleTarget ? (
        <RouterLink to={singleTarget} className={className} aria-label={section.label}>
          {content}
        </RouterLink>
      ) : (
        <button
          type="button"
          className={className}
          aria-label={section.label}
          aria-haspopup="true"
          onClick={(e) => onOpen(e.currentTarget, section)}
        >
          {content}
        </button>
      )}
    </Tooltip>
  );
};

const NavRail = ({ sections, version, isMobile, mobileOpen, onMobileClose }) => {
  const classes = useStyles();
  const theme = useTheme();
  const { pathname } = useLocation();
  const [stored, setStored] = useState(readStored);
  const [flyout, setFlyout] = useState({ anchorEl: null, section: null });

  // Começa como barra flutuante; quem preferir os nomes abre e a escolha fica salva.
  const expanded = stored === "1";

  const toggle = () => {
    const next = expanded ? "0" : "1";
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      /* sem armazenamento: vale só nesta sessão */
    }
    setStored(next);
  };

  const openFlyout = (anchorEl, section) => setFlyout({ anchorEl, section });
  const closeFlyout = () => setFlyout({ anchorEl: null, section: null });

  const appName = theme.appName || "AtendeChat";
  const brand = (wide, onClick) => (
    <RouterLink to="/tickets" className={classes.brand} aria-label={appName} onClick={onClick}>
      <span className={classes.logo}>{appInitial(theme.appName)}</span>
      {wide && <span>{appName}</span>}
    </RouterLink>
  );

  const wideList = (list, onNavigate) =>
    list.map((section) => (
      <WideSection
        key={section.key}
        section={section}
        pathname={pathname}
        onNavigate={onNavigate}
        classes={classes}
      />
    ));

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        classes={{ paper: classes.mobilePaper }}
        ModalProps={{ keepMounted: true }}
      >
        {brand(true, onMobileClose)}
        {wideList(sections, onMobileClose)}
        {version ? <div className={classes.footer} style={{ marginTop: "auto" }}>Versão {version}</div> : null}
      </Drawer>
    );
  }

  const top = sections.filter((s) => s.position !== "bottom");
  const bottom = sections.filter((s) => s.position === "bottom");
  const railList = (list) =>
    list.map((section) => (
      <RailItem key={section.key} section={section} pathname={pathname} onOpen={openFlyout} classes={classes} />
    ));

  return (
    <nav className={clsx(classes.rail, expanded && classes.expanded)} aria-label="Navegação principal">
      {brand(expanded)}
      {expanded ? wideList(top) : railList(top)}
      <div className={classes.spacer} />
      {expanded ? wideList(bottom) : railList(bottom)}

      <button
        type="button"
        onClick={toggle}
        aria-label={expanded ? "Recolher menu" : "Expandir menu"}
        aria-expanded={expanded}
        className={clsx(classes.item, classes.toggle, expanded && classes.itemWide)}
      >
        {expanded ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        {expanded && (
          <span className={classes.label}>
            Recolher{version ? ` · v${version}` : ""}
          </span>
        )}
      </button>

      {flyout.section && !expanded && (
        <Flyout
          section={flyout.section}
          anchorEl={flyout.anchorEl}
          onClose={closeFlyout}
          pathname={pathname}
          version={version}
          classes={classes}
        />
      )}
    </nav>
  );
};

export default NavRail;
