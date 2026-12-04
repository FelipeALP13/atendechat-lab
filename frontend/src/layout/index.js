import React, { useState, useContext, useEffect, useCallback } from "react";
import clsx from "clsx";
import { useLocation } from "react-router-dom";
import {
  makeStyles,
  Typography,
  Button,
  MenuItem,
  IconButton,
  Menu,
  useTheme,
  useMediaQuery,
  Avatar,
  Badge,
  withStyles,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemIcon,
  FormControlLabel,
  Checkbox,
  Divider,
  Tooltip,
} from "@material-ui/core";
import MenuIcon from "@material-ui/icons/Menu";
import NotificationsIcon from "@material-ui/icons/Notifications";
import CachedIcon from "@material-ui/icons/Cached";
import PersonOutlineIcon from "@material-ui/icons/PersonOutline";
import ExitToAppIcon from "@material-ui/icons/ExitToApp";
import TranslateIcon from "@material-ui/icons/Translate";
import CheckIcon from "@material-ui/icons/Check";
import Brightness4Icon from "@material-ui/icons/Brightness4";
import Brightness7Icon from "@material-ui/icons/Brightness7";

import api from "../services/api";
import NavRail from "./NavRail";
import useNavSections, { findCurrentLabel } from "./useNavSections";
import NotificationsPopOver from "../components/NotificationsPopOver";
import NotificationsVolume from "../components/NotificationsVolume";
import UserModal from "../components/UserModal";
import { AuthContext } from "../context/Auth/AuthContext";
import BackdropLoading from "../components/BackdropLoading";
import { i18n } from "../translate/i18n";
import toastError from "../errors/toastError";
import AnnouncementsPopover from "../components/AnnouncementsPopover";
import BirthdayModal from "../components/BirthdayModal";
import ChatPopover from "../pages/Chat/ChatPopover";
import { useDate } from "../hooks/useDate";
import ColorModeContext from "../layout/themeContext";
import { getBackendUrl } from "../config";
import useSettings from "../hooks/useSettings";
import VersionControl from "../components/VersionControl";
import CommandPalette from "../components/CommandPalette";
import useSocketListener from "../hooks/useSocketListener";
import { logInfo, logError } from "../utils/logger";

const backendUrl = getBackendUrl();

const LANGUAGE_OPTIONS = [
  { code: "pt-BR", label: "Português" },
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "ar", label: "عربي" },
];

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
    height: "100vh",
    backgroundColor: theme.palette.background.default,
    backgroundImage:
      "radial-gradient(900px 520px at 12% -12%, color-mix(in srgb, var(--primaryColor) 22%, transparent), transparent 70%), radial-gradient(720px 480px at 100% 112%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%)",
    color: theme.palette.text.primary,
  },

  shell: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    height: "100vh",
  },

  topbar: {
    height: "var(--topbar-h)",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "0 16px 0 20px",
    background: "transparent",
    position: "relative",
    zIndex: theme.zIndex.appBar,
    [theme.breakpoints.down("xs")]: {
      padding: "0 8px 0 4px",
      gap: 4,
    },
    // Os popovers legados (notificações, chat, volume…) usam ícones brancos fixos,
    // pensados para a barra colorida antiga. Aqui forçamos a cor do texto.
    "& $actions .MuiIconButton-root": {
      color: `${theme.palette.text.secondary} !important`,
      borderRadius: 10,
      padding: 8,
      "&:hover": {
        color: `${theme.palette.primary.main} !important`,
        backgroundColor: theme.mode === "dark" ? "rgba(255,255,255,.06)" : "var(--surface-2)",
      },
    },
    "& $actions .MuiSvgIcon-root": {
      color: "inherit !important",
      fontSize: 22,
    },
    "& $actions .MuiCircularProgress-root": {
      color: `${theme.palette.primary.main} !important`,
    },
  },

  titleBlock: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    alignItems: "center",
  },
  crumb: {
    fontSize: 13,
    fontWeight: 500,
    color: theme.palette.text.secondary,
    whiteSpace: "nowrap",
    "&::after": { content: '"/"', margin: "0 8px", opacity: 0.5 },
  },
  pageTitle: {
    fontSize: 14,
    fontWeight: 650,
    letterSpacing: "-0.01em",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  actions: {
    display: "flex",
    alignItems: "center",
    gap: 2,
    "& > *": { flexShrink: 0 },
    // No celular o título precisa de espaço: os ícones rolam, nenhum some.
    [theme.breakpoints.down("xs")]: {
      maxWidth: "52vw",
      overflowX: "auto",
      scrollbarWidth: "none",
      "&::-webkit-scrollbar": { display: "none" },
    },
  },

  dueChip: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    height: 32,
    padding: "0 10px",
    marginRight: 6,
    borderRadius: 10,
    fontSize: 12,
    fontWeight: 650,
    color: theme.palette.text.secondary,
    background: theme.palette.type === "dark" ? "rgba(255,255,255,.05)" : "#f4f5f8",
    whiteSpace: "nowrap",
    [theme.breakpoints.down("sm")]: { display: "none" },
  },

  command: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minWidth: 230,
    height: 36,
    marginRight: 6,
    padding: "0 8px 0 12px",
    borderRadius: 12,
    border: `1px solid ${theme.palette.divider}`,
    background: theme.palette.background.paper,
    color: theme.palette.text.secondary,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: 13,
    "& kbd": { marginLeft: "auto", padding: "1px 6px", borderRadius: 6, border: `1px solid ${theme.palette.divider}`, fontFamily: "inherit", fontSize: 11, fontWeight: 600 },
    [theme.breakpoints.down("sm")]: { display: "none" },
  },
  userButton: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginLeft: 6,
    padding: "4px 6px 4px 4px",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 8,
    background: "transparent",
    color: "inherit",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "border-color .15s ease, background-color .15s ease",
    "&:hover": {
      borderColor: `${theme.palette.primary.main}66`,
      background: theme.mode === "dark" ? "rgba(255,255,255,.04)" : "var(--surface-2)",
    },
  },
  userAvatar: {
    width: 32,
    height: 32,
  },
  userText: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    lineHeight: 1.2,
    paddingRight: 6,
    maxWidth: 160,
    [theme.breakpoints.down("sm")]: { display: "none" },
  },
  userName: {
    fontSize: 13,
    fontWeight: 700,
    maxWidth: 150,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  userCompany: {
    fontSize: 11,
    color: theme.palette.text.secondary,
    maxWidth: 150,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  menuHeader: {
    padding: "10px 16px 12px",
    outline: "none",
  },
  menuHeaderName: { fontWeight: 750, fontSize: 14 },
  menuHeaderSub: { fontSize: 12, color: theme.palette.text.secondary },
  menuIcon: {
    minWidth: 32,
    color: theme.palette.text.secondary,
    "& .MuiSvgIcon-root": { fontSize: 20 },
  },
  menuSubheader: {
    padding: "8px 16px 4px",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: ".08em",
    textTransform: "uppercase",
    color: theme.palette.text.secondary,
  },

  content: {
    flex: 1,
    minHeight: 0,
    overflow: "auto",
    padding: 0,
    margin: 0,
    position: "relative",
  },
}));

const OnlineBadge = withStyles((theme) => ({
  badge: {
    backgroundColor: "#35d6a4",
    color: "#35d6a4",
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
  },
}))(Badge);

const LoggedInLayout = ({ children, hideMenu = false }) => {
  const classes = useStyles();
  const theme = useTheme();
  const { pathname } = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down("xs"));

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { handleLogout, loading, user, socket } = useContext(AuthContext);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [showAnnouncementsModal, setShowAnnouncementsModal] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [ackChecked, setAckChecked] = useState(false);
  const [showBirthdayModal, setShowBirthdayModal] = useState(false);

  const { colorMode } = useContext(ColorModeContext);
  const [volume, setVolume] = useState(localStorage.getItem("volume") || 1);
  const { dateToClient } = useDate();
  const [profileUrl, setProfileUrl] = useState(null);
  const [updateInProgress, setUpdateInProgress] = useState(false);
  const [enabledLanguages, setEnabledLanguages] = useState(["pt-BR", "en"]);

  const { sections, version } = useNavSections();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const current = findCurrentLabel(pathname, sections);
  const { getAll } = useSettings();

  const fetchAnnouncements = useCallback(async () => {
    try {
      const { data } = await api.get("/announcements/for-company", {
        params: { status: true, pageNumber: "1" },
      });
      // Apenas informativos ativos e não expirados (backend já exclui os reconhecidos)
      const active = data.records.filter((a) => {
        const isActive = a.status === true || a.status === "true";
        const isNotExpired = !a.expiresAt || new Date(a.expiresAt) > new Date();
        return isActive && isNotExpired;
      });
      setAnnouncements(active);
      setShowAnnouncementsModal(active.length > 0);
    } catch (err) {
      toastError(err);
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (user?.id) fetchAnnouncements();
  }, [user?.id, fetchAnnouncements]);

  useEffect(() => {
    setAckChecked(false);
  }, [selectedAnnouncement, user?.companyId]);

  const handleToggleAcknowledge = async (announcementId, checked) => {
    try {
      if (checked) {
        await api.post(`/announcements/${announcementId}/ack`);
        setAnnouncements((prev) => prev.filter((a) => a.id !== announcementId));
        setSelectedAnnouncement(null);
      } else {
        await api.delete(`/announcements/${announcementId}/ack`);
        await fetchAnnouncements();
      }
      setShowAnnouncementsModal(() => announcements.length - 1 > 0);
    } catch (err) {
      toastError(err);
    }
  };

  useEffect(() => {
    if (user.defaultTheme === "dark" && theme.mode === "light") {
      colorMode.toggleColorMode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.defaultTheme]);

  useEffect(() => {
    const companyId = user?.companyId;
    if (companyId) {
      const savedProfileImage = localStorage.getItem("profileImage");
      const currentProfileImage = savedProfileImage || user.profileImage;
      setProfileUrl(
        currentProfileImage
          ? `${backendUrl}/public/company${companyId}/user/${currentProfileImage}`
          : `${backendUrl}/public/app/noimage.png`
      );
    }
  }, [user?.companyId, user?.profileImage]);

  // ---------- Eventos de socket ----------
  const handleAuthEvent = useCallback(
    (data) => {
      if (data.user.id === +user?.id) {
        toastError("Sua conta foi acessada em outro computador.");
        setTimeout(() => {
          localStorage.clear();
          window.location.reload();
        }, 1000);
      }
    },
    [user?.id]
  );

  const handleUserUpdate = useCallback(
    (data) => {
      if (data.action === "update" && data.user.id === +user?.id) {
        if (data.user.profileImage) {
          setProfileUrl(
            `${backendUrl}/public/company${user?.companyId}/user/${data.user.profileImage}`
          );
          localStorage.setItem("profileImage", data.user.profileImage);
        }
      }
    },
    [user?.companyId, user?.id]
  );

  const handleUserBirthday = useCallback(
    (data) => {
      logInfo("Evento de aniversário de usuário recebido", { data });
      if (data.userId === +user?.id) setShowBirthdayModal(true);
    },
    [user?.id]
  );

  const handleContactBirthday = useCallback((data) => {
    logInfo("Evento de aniversário de contato recebido", { data });
  }, []);

  const checkBirthdaysOnLogin = useCallback(async () => {
    if (user?.id && user?.companyId) {
      try {
        const { data } = await api.get("/birthdays/today");
        const birthdayData = data.data;
        if (birthdayData.users.find((u) => u.id === +user.id)) {
          logInfo("Usuário faz aniversário hoje; exibindo modal");
          setShowBirthdayModal(true);
        }
        if (birthdayData.users.length > 0 || birthdayData.contacts.length > 0) {
          logInfo("Há aniversariantes hoje", { birthdayData });
        }
      } catch (error) {
        logError("Erro ao verificar aniversários", error);
      }
    }
  }, [user?.id, user?.companyId]);

  useSocketListener(socket, user, "auth", handleAuthEvent);
  useSocketListener(socket, user, "user", handleUserUpdate);
  useSocketListener(socket, user, "user-birthday", handleUserBirthday);
  useSocketListener(socket, user, "contact-birthday", handleContactBirthday);

  useEffect(() => {
    if (user?.id && user?.companyId) {
      // Pequeno delay para garantir que o socket esteja conectado
      const timer = setTimeout(checkBirthdaysOnLogin, 1000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [user?.id, user?.companyId, checkBirthdaysOnLogin]);

  useEffect(() => {
    if (socket?.emit && user?.companyId) {
      socket.emit("userStatus");
      const interval = setInterval(() => {
        socket?.emit && socket.emit("userStatus");
      }, 1000 * 60 * 5);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [socket, user?.companyId]);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const settings = await getAll();
        const value = settings.find((s) => s.key === "enabledLanguages")?.value;
        let langs = ["pt-BR", "en"];
        try {
          if (value) langs = JSON.parse(value);
        } catch {
          /* mantém padrão */
        }
        setEnabledLanguages(langs);
      } catch (error) {
        logError("Layout - erro ao carregar enabledLanguages", error);
      }
    }
    fetchSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.companyId]);

  const languages = LANGUAGE_OPTIONS.filter((l) => enabledLanguages.includes(l.code));
  const currentLanguage = i18n.language || localStorage.getItem("language");

  // ---------- Ações ----------
  const handleCloseMenu = () => setAnchorEl(null);

  const handleOpenUserModal = () => {
    setUserModalOpen(true);
    handleCloseMenu();
  };

  const handleClickLogout = () => {
    handleCloseMenu();
    handleLogout();
  };

  const handleLanguageChange = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("language", lng);
    window.location.reload();
  };

  if (loading || updateInProgress) {
    return <BackdropLoading />;
  }

  const firstName = (user?.name || "").split(" ")[0];

  return (
    <div className={clsx(classes.root, "logged-in-layout")}>
      {!hideMenu && (
        <NavRail
          sections={sections}
          version={version}
          isMobile={isMobile}
          mobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
        />
      )}

      <div className={classes.shell}>
        <header className={classes.topbar}>
          {!hideMenu && isMobile && (
            <IconButton aria-label="Abrir menu" onClick={() => setMobileNavOpen(true)}>
              <MenuIcon />
            </IconButton>
          )}

          <div className={classes.titleBlock}>
            {current.section && !isMobile && (
              <span className={classes.crumb}>{current.section}</span>
            )}
            <Typography component="h1" className={classes.pageTitle}>
              {current.page ||
                (firstName ? `${i18n.t("mainDrawer.appBar.user.message")} ${firstName}` : "")}
            </Typography>
          </div>

          {!hideMenu && (
            <div className={classes.actions}>
              <button type="button" className={classes.command} onClick={() => setPaletteOpen(true)}>
                Buscar ou ir para…<kbd>Ctrl K</kbd>
              </button>
              {user?.profile === "admin" && user?.company?.dueDate && (
                <span className={classes.dueChip}>
                  {i18n.t("mainDrawer.appBar.user.active")} {dateToClient(user.company.dueDate)}
                </span>
              )}

              <VersionControl
                onUpdateStart={() => setUpdateInProgress(true)}
                onUpdateComplete={() => setUpdateInProgress(false)}
              />

              <NotificationsVolume setVolume={setVolume} volume={volume} />

              <Tooltip title={theme.mode === "dark" ? "Modo claro" : "Modo escuro"}>
                <IconButton onClick={colorMode.toggleColorMode} aria-label="Alternar tema">
                  {theme.mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
                </IconButton>
              </Tooltip>

              <AnnouncementsPopover />
              <ChatPopover />
              {user.id && <NotificationsPopOver volume={volume} />}

              <button
                type="button"
                className={classes.userButton}
                onClick={(e) => setAnchorEl(e.currentTarget)}
                aria-haspopup="true"
                aria-controls="user-menu"
              >
                <OnlineBadge
                  overlap="circular"
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  variant="dot"
                >
                  <Avatar alt={user?.name} className={classes.userAvatar} src={profileUrl} />
                </OnlineBadge>
                <span className={classes.userText}>
                  <span className={classes.userName}>{user?.name}</span>
                  <span className={classes.userCompany}>{user?.company?.name}</span>
                </span>
              </button>

              <UserModal
                open={userModalOpen}
                onClose={() => setUserModalOpen(false)}
                onImageUpdate={(newProfileUrl) => setProfileUrl(newProfileUrl)}
                userId={user?.id}
              />

              <Menu
                id="user-menu"
                anchorEl={anchorEl}
                getContentAnchorEl={null}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                open={Boolean(anchorEl)}
                onClose={handleCloseMenu}
                PaperProps={{ style: { minWidth: 230, marginTop: 6 } }}
              >
                <div className={classes.menuHeader}>
                  <div className={classes.menuHeaderName}>{user?.name}</div>
                  <div className={classes.menuHeaderSub}>
                    {user?.email || user?.company?.name}
                  </div>
                </div>
                <Divider style={{ margin: "0 0 6px" }} />
                <MenuItem onClick={handleOpenUserModal}>
                  <ListItemIcon className={classes.menuIcon}>
                    <PersonOutlineIcon />
                  </ListItemIcon>
                  {i18n.t("mainDrawer.appBar.user.profile")}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    handleCloseMenu();
                    window.location.reload(false);
                  }}
                >
                  <ListItemIcon className={classes.menuIcon}>
                    <CachedIcon />
                  </ListItemIcon>
                  {i18n.t("mainDrawer.appBar.refresh")}
                </MenuItem>
                {languages.length > 1 && [
                  <Divider key="lang-div" style={{ margin: "6px 0" }} />,
                  <div key="lang-head" className={classes.menuSubheader}>
                    <TranslateIcon style={{ fontSize: 12, verticalAlign: -2, marginRight: 4 }} />
                    Idioma
                  </div>,
                  ...languages.map((lang) => (
                    <MenuItem key={lang.code} onClick={() => handleLanguageChange(lang.code)}>
                      <ListItemIcon className={classes.menuIcon}>
                        {currentLanguage === lang.code ? <CheckIcon /> : <span />}
                      </ListItemIcon>
                      {lang.label}
                    </MenuItem>
                  )),
                ]}
                <Divider style={{ margin: "6px 0" }} />
                <MenuItem onClick={handleClickLogout}>
                  <ListItemIcon className={classes.menuIcon}>
                    <ExitToAppIcon />
                  </ListItemIcon>
                  {i18n.t("mainDrawer.appBar.user.logout")}
                </MenuItem>
              </Menu>
            </div>
          )}
        </header>

        <main className={classes.content}>{children ? children : null}</main>
      </div>

      {!hideMenu && (
        <CommandPalette
          open={paletteOpen}
          onOpen={openPalette}
          onClose={() => setPaletteOpen(false)}
          sections={sections}
          actions={[{ label: "Alternar claro e escuro", run: colorMode.toggleColorMode }]}
        />
      )}

      {/* Modal de Informativos */}
      <Dialog
        open={showAnnouncementsModal}
        onClose={() => setShowAnnouncementsModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Informativos</DialogTitle>
        <DialogContent dividers>
          {selectedAnnouncement ? (
            <div>
              <Typography variant="h6" gutterBottom>
                {selectedAnnouncement.title}
              </Typography>
              <Typography variant="body1" style={{ whiteSpace: "pre-line" }}>
                {selectedAnnouncement.text}
              </Typography>
              <FormControlLabel
                style={{ marginTop: 12 }}
                control={
                  <Checkbox
                    color="primary"
                    checked={ackChecked}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setAckChecked(checked);
                      handleToggleAcknowledge(selectedAnnouncement.id, checked);
                    }}
                  />
                }
                label="Estou ciente e não mostrar novamente"
              />
              {selectedAnnouncement.mediaPath && (
                <div style={{ marginTop: 16 }}>
                  <img
                    src={`${backendUrl}/public/company${user.companyId}${selectedAnnouncement.mediaPath}`}
                    alt="Anexo"
                    style={{ maxWidth: "100%", borderRadius: 12 }}
                  />
                </div>
              )}
              <Button
                onClick={() => setSelectedAnnouncement(null)}
                style={{ marginTop: 16 }}
                variant="outlined"
              >
                Voltar para lista
              </Button>
            </div>
          ) : (
            <List>
              {announcements.map((announcement) => (
                <ListItem
                  button
                  key={announcement.id}
                  onClick={() => setSelectedAnnouncement(announcement)}
                  style={{ borderRadius: 10 }}
                >
                  <ListItemAvatar>
                    <Avatar>
                      <NotificationsIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={announcement.title}
                    secondary={
                      <>
                        <Typography component="span" variant="body2" color="textPrimary">
                          Prioridade:{" "}
                          {announcement.priority === 1
                            ? "Alta"
                            : announcement.priority === 2
                            ? "Média"
                            : "Baixa"}
                        </Typography>
                        {` — ${new Date(announcement.createdAt).toLocaleDateString()}`}
                      </>
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAnnouncementsModal(false)} color="primary">
            Fechar
          </Button>
        </DialogActions>
      </Dialog>

      <BirthdayModal
        open={showBirthdayModal}
        onClose={() => setShowBirthdayModal(false)}
        user={user}
      />
    </div>
  );
};

export default LoggedInLayout;
