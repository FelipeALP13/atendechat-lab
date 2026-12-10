import React, { useContext, useEffect, useReducer, useState } from "react";
import { isArray } from "lodash";

import ForumOutlinedIcon from "@material-ui/icons/ForumOutlined";
import ViewColumnOutlinedIcon from "@material-ui/icons/ViewColumnOutlined";
import QuestionAnswerOutlinedIcon from "@material-ui/icons/QuestionAnswerOutlined";
import ContactsOutlinedIcon from "@material-ui/icons/ContactsOutlined";
import ContactPhoneOutlinedIcon from "@material-ui/icons/ContactPhoneOutlined";
import LocalOfferOutlinedIcon from "@material-ui/icons/LocalOfferOutlined";
import ScheduleIcon from "@material-ui/icons/Schedule";
import FlashOnIcon from "@material-ui/icons/FlashOn";
import CampaignOutlined from "@mui/icons-material/CampaignOutlined";
import ListAltIcon from "@material-ui/icons/ListAlt";
import PeopleIcon from "@material-ui/icons/People";
import SettingsOutlinedIcon from "@material-ui/icons/SettingsOutlined";
import AttachFileIcon from "@material-ui/icons/AttachFile";
import AccountTreeOutlined from "@mui/icons-material/AccountTreeOutlined";
import ShapeLine from "@mui/icons-material/ShapeLine";
import TextSnippetOutlined from "@mui/icons-material/TextSnippetOutlined";
import InsightsOutlined from "@mui/icons-material/InsightsOutlined";
import DashboardOutlinedIcon from "@material-ui/icons/DashboardOutlined";
import DescriptionOutlinedIcon from "@material-ui/icons/DescriptionOutlined";
import GridOnIcon from "@material-ui/icons/GridOn";
import AccountBalanceWalletOutlinedIcon from "@material-ui/icons/AccountBalanceWalletOutlined";
import HelpOutlineIcon from "@material-ui/icons/HelpOutline";
import TuneIcon from "@material-ui/icons/Tune";
import FilterListIcon from "@material-ui/icons/FilterList";
import AnnouncementOutlinedIcon from "@material-ui/icons/AnnouncementOutlined";
import CodeRoundedIcon from "@material-ui/icons/CodeRounded";
import PeopleAltOutlinedIcon from "@material-ui/icons/PeopleAltOutlined";
import CakeOutlinedIcon from "@material-ui/icons/CakeOutlined";
import AccountTreeOutlinedIcon from "@material-ui/icons/AccountTreeOutlined";
import AllInclusiveIcon from "@material-ui/icons/AllInclusive";
import SmartToyOutlined from "@mui/icons-material/SmartToyOutlined";
import DeviceHubOutlinedIcon from "@material-ui/icons/DeviceHubOutlined";
import SyncAltIcon from "@material-ui/icons/SyncAlt";
import PhonelinkSetupIcon from "@material-ui/icons/PhonelinkSetup";
import LocalAtmOutlinedIcon from "@material-ui/icons/LocalAtmOutlined";
import BusinessOutlinedIcon from "@material-ui/icons/BusinessOutlined";

import { AuthContext } from "../context/Auth/AuthContext";
import { WhatsAppsContext } from "../context/WhatsApp/WhatsAppsContext";
import rules from "../rules";
import api from "../services/api";
import toastError from "../errors/toastError";
import usePlans from "../hooks/usePlans";
import useVersion from "../hooks/useVersion";
import useHelps from "../hooks/useHelps";
import useCompanySettings from "../hooks/useSettings/companySettings";
import { i18n } from "../translate/i18n";
import { salesEnabled } from "../config";

/*
 * Fonte única da navegação da nova UX.
 * Mantém exatamente as mesmas regras de visibilidade do menu antigo
 * (MainListItems.js): permissões por perfil, recursos do plano e flags do usuário.
 *
 * Retorna seções no formato:
 *   { key, label, icon, to?, children?: [{ to, label, icon, badge? }], badge?, position: "top"|"bottom" }
 */

const can = (role, action) => {
  const permissions = rules[role];
  return !!(permissions && permissions.static && permissions.static.includes(action));
};

const OFFLINE_STATUSES = ["qrcode", "PAIRING", "DISCONNECTED", "TIMEOUT", "OPENING"];

const chatsReducer = (state, action) => {
  switch (action.type) {
    case "LOAD_CHATS": {
      const next = [...state];
      if (isArray(action.payload)) {
        action.payload.forEach((chat) => {
          const idx = next.findIndex((c) => c.id === chat.id);
          if (idx !== -1) next[idx] = chat;
          else next.push(chat);
        });
      }
      return next;
    }
    case "CHANGE_CHAT":
      return state.map((chat) =>
        chat.id === action.payload.chat.id ? action.payload.chat : chat
      );
    default:
      return state;
  }
};

export const isPathActive = (rawPath, rawTo) => {
  if (!rawTo) return false;
  // As rotas ignoram maiúsculas (/Kanban); o menu também precisa ignorar.
  const pathname = rawPath.toLowerCase();
  const to = rawTo.toLowerCase();
  if (to === "/") return pathname === "/";
  // O editor fica em /flowbuilder/:id, no singular.
  if (to === "/flowbuilders" && pathname.startsWith("/flowbuilder/")) return true;
  return pathname === to || pathname.startsWith(`${to}/`);
};

export const isSectionActive = (pathname, section) => {
  if (section.to && isPathActive(pathname, section.to)) return true;
  return (section.children || []).some((c) => isPathActive(pathname, c.to));
};

/** Procura o rótulo da página atual para o título da barra superior. */
export const findCurrentLabel = (pathname, sections) => {
  for (const section of sections) {
    for (const child of section.children || []) {
      if (isPathActive(pathname, child.to)) return { page: child.label, section: section.label };
    }
    if (section.to && isPathActive(pathname, section.to)) return { page: section.label, section: null };
  }
  return { page: "", section: null };
};

const useNavSections = () => {
  const { user, socket } = useContext(AuthContext);
  const { whatsApps } = useContext(WhatsAppsContext);

  const [plan, setPlan] = useState({});
  const [hasHelps, setHasHelps] = useState(false);
  const [showWallets, setShowWallets] = useState(false);
  const [version, setVersion] = useState("");
  const [connectionWarning, setConnectionWarning] = useState(false);
  const [chats, dispatch] = useReducer(chatsReducer, []);

  const { getPlanCompany } = usePlans();
  const { getVersion } = useVersion();
  const { list: listHelps } = useHelps();
  const { get: getCompanySetting } = useCompanySettings();

  useEffect(() => {
    if (!user.companyId) return undefined;
    let alive = true;
    (async () => {
      try {
        const planConfigs = await getPlanCompany(undefined, user.companyId);
        if (alive) setPlan(planConfigs?.plan || {});
      } catch (err) {
        toastError(err);
      }
      try {
        const helps = await listHelps();
        if (alive) setHasHelps(helps.length > 0);
      } catch (err) {
        /* ajuda é opcional */
      }
      try {
        const setting = await getCompanySetting({ column: "DirectTicketsToWallets" });
        if (alive) setShowWallets(setting.DirectTicketsToWallets);
      } catch (err) {
        toastError(err);
      }
      try {
        const v = await getVersion();
        if (alive) setVersion(v?.version || "");
      } catch (err) {
        /* versão é opcional */
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.companyId]);

  // Chats internos: carrega e escuta para o indicador de não lidas
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/chats/", { params: { searchParam: "", pageNumber: 1 } });
        dispatch({ type: "LOAD_CHATS", payload: data.records });
      } catch (err) {
        toastError(err);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!user.id || !socket || typeof socket.on !== "function") return undefined;
    const eventName = `company-${user.companyId}-chat`;
    const onChat = (data) => {
      if (data.action === "new-message" || data.action === "update") {
        dispatch({ type: "CHANGE_CHAT", payload: data });
      }
    };
    socket.on(eventName, onChat);
    return () => {
      if (typeof socket.off === "function") socket.off(eventName, onChat);
    };
  }, [socket, user.id, user.companyId]);

  const hasUnreadChats = chats.some((chat) =>
    (chat.users || []).some((cu) => cu.userId === user.id && cu.unreads > 0)
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (whatsApps.length > 0) {
        setConnectionWarning(whatsApps.some((w) => OFFLINE_STATUSES.includes(w.status)));
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [whatsApps]);

  // ---------- Regras de visibilidade (iguais ao menu antigo) ----------
  const profile = user.profile;
  const canAdminView = can(profile, "dashboard:view");

  const dashboardRole =
    profile === "user" && user.showDashboard === "enabled" ? "admin" : profile;
  const realtimeRole =
    profile === "user" && user.allowRealTime === "enabled" ? "admin" : profile;
  const managementRole =
    (profile === "user" && user.showDashboard === "enabled") || user.allowRealTime === "enabled"
      ? "admin"
      : profile;
  const connectionsRole =
    profile === "user" && user.allowConnections === "enabled" ? "admin" : profile;

  const t = (key) => i18n.t(key);

  const sections = [];

  sections.push({
    key: "tickets",
    label: t("mainDrawer.listItems.tickets"),
    short: "Inbox",
    icon: <ForumOutlinedIcon />,
    to: "/tickets",
    position: "top",
  });

  if (salesEnabled() && (profile === "admin" || user.showContacts === "enabled")) {
    sections.push({
      key: "funnel",
      label: "Funil de vendas",
      short: "Funil",
      icon: <FilterListIcon />,
      to: "/funil",
      position: "top",
    });
    sections.push({
      key: "proposals",
      label: "Propostas",
      short: "Propostas",
      icon: <DescriptionOutlinedIcon />,
      to: "/propostas",
      position: "top",
    });
  }

  if (plan.useKanban) {
    sections.push({
      key: "kanban",
      label: t("mainDrawer.listItems.kanban"),
      short: "Kanban",
      icon: <ViewColumnOutlinedIcon />,
      to: "/kanban",
      position: "top",
    });
  }

  if (plan.useInternalChat) {
    sections.push({
      key: "chats",
      label: t("mainDrawer.listItems.chats"),
      short: "Equipe",
      icon: <QuestionAnswerOutlinedIcon />,
      to: "/chats",
      dot: hasUnreadChats,
      position: "top",
    });
  }

  const crm = [];
  if (user.showContacts === "enabled") {
    crm.push({ to: "/contacts", label: t("mainDrawer.listItems.contacts"), icon: <ContactPhoneOutlinedIcon /> });
  }
  crm.push({ to: "/tags", label: t("mainDrawer.listItems.tags"), icon: <LocalOfferOutlinedIcon /> });
  crm.push({ to: "/quick-messages", label: t("mainDrawer.listItems.quickMessages"), icon: <FlashOnIcon /> });
  if (plan.useSchedules) {
    crm.push({ to: "/schedules", label: t("mainDrawer.listItems.schedules"), icon: <ScheduleIcon /> });
  }
  const zapflowUrl = process.env.REACT_APP_ZAPFLOW_URL;
  if (salesEnabled() && zapflowUrl && profile === "admin") {
    crm.push({ to: zapflowUrl, external: true, label: "Funil e propostas (ZapFlow)", icon: <InsightsOutlined /> });
  }
  sections.push({
    key: "crm",
    label: "Clientes",
    short: "Clientes",
    icon: <ContactsOutlinedIcon />,
    children: crm,
    position: "top",
  });

  if (user.showCampaign === "enabled" && plan.useCampaigns) {
    const campaigns = [
      { to: "/campaigns", label: t("campaigns.subMenus.list"), icon: <ListAltIcon /> },
      { to: "/contact-lists", label: t("campaigns.subMenus.listContacts"), icon: <PeopleIcon /> },
      { to: "/campaigns-config", label: t("campaigns.subMenus.settings"), icon: <SettingsOutlinedIcon /> },
    ];
    if (canAdminView) {
      campaigns.push({ to: "/files", label: t("mainDrawer.listItems.files"), icon: <AttachFileIcon /> });
    }
    sections.push({
      key: "campaigns",
      label: t("mainDrawer.listItems.campaigns"),
      short: "Campanhas",
      icon: <CampaignOutlined />,
      children: campaigns,
      position: "top",
    });
  }

  if (user.showFlow === "enabled") {
    sections.push({
      key: "flows",
      label: "Fluxos",
      short: "Fluxos",
      icon: <AccountTreeOutlined />,
      children: [
        { to: "/flowbuilders", label: "Fluxo de conversa", icon: <ShapeLine /> },
        { to: "/phrase-lists", label: "Fluxo de frase", icon: <TextSnippetOutlined /> },
      ],
      position: "top",
    });
  }

  if (can(managementRole, "drawer-admin-items:view")) {
    const data = [];
    if (can(dashboardRole, "drawer-admin-items:view")) {
      data.push({ to: "/", label: "Dashboard", icon: <DashboardOutlinedIcon /> });
      data.push({ to: "/reports", label: t("mainDrawer.listItems.reports"), icon: <DescriptionOutlinedIcon /> });
    }
    if (can(realtimeRole, "drawer-admin-items:view")) {
      data.push({ to: "/moments", label: t("mainDrawer.listItems.chatsTempoReal"), icon: <GridOnIcon /> });
    }
    if (profile === "admin" && showWallets) {
      data.push({ to: "/wallets", label: t("mainDrawer.listItems.wallets"), icon: <AccountBalanceWalletOutlinedIcon /> });
    }
    if (data.length) {
      sections.push({
        key: "data",
        label: t("mainDrawer.listItems.management"),
        short: "Dados",
        icon: <InsightsOutlined />,
        children: data,
        position: "top",
      });
    }
  }

  if (hasHelps) {
    sections.push({
      key: "helps",
      label: t("mainDrawer.listItems.helps"),
      short: "Ajuda",
      icon: <HelpOutlineIcon />,
      to: "/helps",
      position: "bottom",
    });
  }

  if (can(connectionsRole, "dashboard:view")) {
    const admin = [];
    if (can(connectionsRole, "drawer-admin-items:view")) {
      admin.push({ to: "/connections", label: t("mainDrawer.listItems.connections"), icon: <SyncAltIcon />, warn: connectionWarning });
    }
    if (canAdminView) {
      admin.push({ to: "/queues", label: t("mainDrawer.listItems.queues"), icon: <AccountTreeOutlinedIcon /> });
      admin.push({ to: "/users", label: t("mainDrawer.listItems.users"), icon: <PeopleAltOutlinedIcon /> });
    }
    if (profile === "admin") {
      admin.push({ to: "/automacoes", label: "Automações", icon: <FlashOnIcon /> });
      admin.push({ to: "/n1-agent", label: "Agente N1", icon: <SmartToyOutlined /> });
    }
    if (plan.useOpenAi && canAdminView) {
      admin.push({ to: "/prompts", label: t("mainDrawer.listItems.prompts"), icon: <AllInclusiveIcon /> });
    }
    if (plan.useIntegrations && canAdminView) {
      admin.push({ to: "/queue-integration", label: t("mainDrawer.listItems.queueIntegration"), icon: <DeviceHubOutlinedIcon /> });
    }
    if (plan.useExternalApi && canAdminView) {
      admin.push({ to: "/messages-api", label: t("mainDrawer.listItems.messagesAPI"), icon: <CodeRoundedIcon /> });
    }
    if (canAdminView) {
      admin.push({ to: "/birthday-settings", label: t("mainDrawer.listItems.birthdaySettings"), icon: <CakeOutlinedIcon /> });
      if (salesEnabled()) admin.push({ to: "/financeiro", label: t("mainDrawer.listItems.financeiro"), icon: <LocalAtmOutlinedIcon /> });
      admin.push({ to: "/settings", label: t("mainDrawer.listItems.settings"), icon: <SettingsOutlinedIcon /> });
    }
    if (user.super) {
      admin.push({ to: "/announcements", label: t("mainDrawer.listItems.annoucements"), icon: <AnnouncementOutlinedIcon />, group: "Super admin" });
      admin.push({ to: "/allConnections", label: t("mainDrawer.listItems.allConnections"), icon: <PhonelinkSetupIcon />, group: "Super admin" });
      admin.push({ to: "/companies", label: t("mainDrawer.listItems.companies"), icon: <BusinessOutlinedIcon />, group: "Super admin" });
    }
    if (admin.length) {
      sections.push({
        key: "admin",
        label: t("mainDrawer.listItems.administration"),
        short: "Admin",
        icon: <TuneIcon />,
        children: admin,
        warn: connectionWarning,
        position: "bottom",
      });
    }
  }

  return { sections, version };
};

export default useNavSections;
