import React, { useState, useEffect, useContext, useRef } from "react";
import clsx from "clsx";
import { useHistory } from "react-router-dom";
import {
  makeStyles,
  InputBase,
  IconButton,
  Tooltip,
  Switch,
  Button,
  Snackbar,
} from "@material-ui/core";
import {
  Search as SearchIcon,
  Add as AddIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  ArrowDownward,
  ArrowUpward,
} from "@material-ui/icons";
import { FilterAltOutlined, FilterAltOff, PlaylistAddCheckOutlined } from "@mui/icons-material";

import NewTicketModal from "../NewTicketModal";
import TicketsList from "../TicketsListCustom";
import TabPanel from "../TabPanel";
import { Can } from "../Can";
import TicketsQueueSelect from "../TicketsQueueSelect";
import { TagsFilter } from "../TagsFilter";
import { UsersFilter } from "../UsersFilter";
import { StatusFilter } from "../StatusFilter";
import { SupportFilter } from "../SupportFilter";
import { WhatsappsFilter } from "../WhatsappsFilter";

import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { QueueSelectedContext } from "../../context/QueuesSelected/QueuesSelectedContext";

import api from "../../services/api";
import { TicketsContext } from "../../context/Tickets/TicketsContext";

const useStyles = makeStyles((theme) => {
  const primary = theme.palette.primary.main;
  const dark = theme.mode === "dark";
  return {
    root: {
      position: "relative",
      display: "flex",
      height: "100%",
      flexDirection: "column",
      overflow: "hidden",
      background: theme.palette.background.paper,
    },

    head: {
      padding: "18px 16px 12px",
      borderBottom: `1px solid ${theme.palette.divider}`,
      flexShrink: 0,
      "@media (max-height: 760px)": { padding: "10px 12px 8px" },
    },
    titleRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      flexWrap: "wrap",
    },
    title: {
      margin: 0,
      fontFamily: "var(--font-display)",
      fontSize: 22,
      lineHeight: 1,
      fontWeight: 800,
      letterSpacing: "-0.035em",
      color: theme.palette.text.primary,
    },
    miniActions: {
      display: "flex",
      gap: 4,
      marginLeft: "auto",
    },
    iconBtn: {
      width: 30,
      height: 30,
      padding: 0,
      borderRadius: 10,
      border: `1px solid ${theme.palette.divider}`,
      color: theme.palette.text.secondary,
      background: theme.palette.background.paper,
      "& .MuiSvgIcon-root": { fontSize: 18 },
      "&:hover": {
        borderColor: `${primary}66`,
        color: primary,
        background: dark ? "rgba(255,255,255,.04)" : "var(--surface-2)",
      },
    },
    iconBtnActive: {
      borderColor: `${primary}88`,
      color: primary,
      background: `${primary}14`,
    },
    iconBtnPrimary: {
      borderColor: primary,
      background: primary,
      color: "#fff",
      "&:hover": {
        background: primary,
        color: "#fff",
        filter: "brightness(1.08)",
      },
    },

    search: {
      height: 40,
      marginTop: 14,
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "0 6px 0 12px",
      borderRadius: 12,
      border: "1px solid transparent",
      background: dark ? "rgba(255,255,255,.05)" : "#f4f5f8",
      color: theme.palette.text.secondary,
      transition: "background-color .15s ease, border-color .15s ease, box-shadow .15s ease",
      "&:focus-within": {
        background: theme.palette.background.paper,
        borderColor: `${primary}88`,
        boxShadow: `0 0 0 3px ${primary}1f`,
      },
      "& .MuiSvgIcon-root": { fontSize: 20 },
      "@media (max-height: 760px)": { height: 34, marginTop: 8 },
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: theme.palette.text.primary,
    },
    searchSwitch: {
      display: "flex",
      alignItems: "center",
      fontSize: 10,
      fontWeight: 700,
      color: theme.palette.text.secondary,
      whiteSpace: "nowrap",
      cursor: "pointer",
      userSelect: "none",
    },

    views: {
      display: "flex",
      gap: 3,
      marginTop: 12,
      padding: 4,
      borderRadius: 14,
      background: "var(--surface-2)",
      "@media (max-height: 760px)": { marginTop: 6, padding: 3 },
    },
    view: {
      flex: "1 1 0",
      minWidth: 0,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      height: 32,
      padding: "0 4px",
      border: 0,
      borderRadius: 11,
      cursor: "pointer",
      fontFamily: "inherit",
      fontSize: 11.5,
      fontWeight: 700,
      whiteSpace: "nowrap",
      color: theme.palette.text.secondary,
      background: "transparent",
      transition: "background-color .15s ease, color .15s ease",
      "&:hover": { color: theme.palette.text.primary },
      "@media (max-height: 760px)": { height: 27 },
    },
    viewActive: {
      color: "#fff",
      background: `linear-gradient(100deg, ${primary}, color-mix(in srgb, ${primary} 62%, var(--accent)))`,
      boxShadow: `0 8px 16px -8px ${primary}`,
      "&:hover": { color: "#fff" },
    },
    viewCount: {
      minWidth: 18,
      height: 18,
      padding: "0 5px",
      borderRadius: 9,
      display: "grid",
      placeItems: "center",
      fontSize: 10,
      fontWeight: 800,
      background: dark ? "rgba(255,255,255,.08)" : "#e6e8ee",
      color: theme.palette.text.secondary,
    },
    viewCountActive: {
      background: "rgba(255,255,255,.25)",
      color: "#fff",
    },

    queueRow: {
      marginTop: 10,
      display: "flex",
      alignItems: "center",
      gap: 8,
      "& .MuiFormControl-root": { margin: 0 },
      "& .MuiOutlinedInput-root": { height: 34, fontSize: 13 },
      "@media (max-height: 760px)": { marginTop: 6, "& .MuiOutlinedInput-root": { height: 30 } },
    },

    filters: {
      padding: "8px 8px 0",
      // Sete campos: rola dentro do painel para a lista continuar visível.
      maxHeight: "40vh",
      overflowY: "auto",
      flexShrink: 0,
      borderBottom: `1px solid ${theme.palette.divider}`,
      background: dark ? "rgba(255,255,255,.02)" : "var(--surface-2)",
    },

    listArea: {
      position: "relative",
      display: "flex",
      flex: 1,
      minHeight: 0,
      flexDirection: "column",
      overflow: "hidden",
    },

    snackbar: {
      display: "flex",
      justifyContent: "space-between",
      backgroundColor: "#1c1d2f",
      color: "white",
      borderRadius: 12,
    },
    yesButton: {
      color: "#fff",
      background: "var(--danger)",
      marginRight: theme.spacing(1),
      "&:hover": { background: "var(--danger)", filter: "brightness(1.1)" },
    },
    noButton: {
      color: "#fff",
      border: "1px solid rgba(255,255,255,.3)",
    },
  };
});

const TicketsManagerTabs = () => {
  const classes = useStyles();
  const history = useHistory();

  const [searchParam, setSearchParam] = useState("");
  const [tab, setTab] = useState("open");
  const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);
  const [showAllTickets, setShowAllTickets] = useState(false);
  const [sortTickets, setSortTickets] = useState(false);

  const searchInputRef = useRef();
  const [searchOnMessages, setSearchOnMessages] = useState(false);

  const { user } = useContext(AuthContext);
  const { profile } = user;
  const { setSelectedQueuesMessage } = useContext(QueueSelectedContext);
  const { tabOpen, setTabOpen } = useContext(TicketsContext);

  const [openCount, setOpenCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [groupingCount, setGroupingCount] = useState(0);

  const userQueueIds = user.queues.map((q) => q.id);
  const [selectedQueueIds, setSelectedQueueIds] = useState(userQueueIds || []);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedSupport, setSelectedSupport] = useState(undefined);
  const [selectedWhatsapp, setSelectedWhatsapp] = useState([]);
  const [forceSearch, setForceSearch] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [filter, setFilter] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    setSelectedQueuesMessage(selectedQueueIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedQueueIds]);

  useEffect(() => {
    if (user.profile.toUpperCase() === "ADMIN" || user.allUserChat.toUpperCase() === "ENABLED") {
      setShowAllTickets(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === "search" && searchInputRef.current) {
      searchInputRef.current.focus();
    }
    setForceSearch(!forceSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  let searchTimeout;

  const handleSearch = (e) => {
    const searchedTerm = e.target.value.toLowerCase();

    clearTimeout(searchTimeout);

    if (searchedTerm === "") {
      setSearchParam(searchedTerm);
      setForceSearch(!forceSearch);
      setTab("open");
      return;
    } else if (tab !== "search") {
      handleFilter();
      setTab("search");
    }

    searchTimeout = setTimeout(() => {
      setSearchParam(searchedTerm);
      setForceSearch(!forceSearch);
    }, 500);
  };

  const handleBack = () => {
    history.push("/tickets");
  };

  const handleChangeTabOpen = (newValue) => {
    handleBack();
    setTabOpen(newValue);
  };

  const applyPanelStyle = (status) => {
    if (tabOpen !== status) {
      return { width: 0, height: 0 };
    }
  };

  const CloseAllTicket = async () => {
    try {
      await api.post("/tickets/closeAll", {
        status: tabOpen,
        selectedQueueIds,
      });
      setSnackbarOpen(false);
    } catch (err) {
      console.log("Error: ", err);
    }
  };

  const handleCloseOrOpenTicket = (ticket) => {
    setNewTicketModalOpen(false);
    if (ticket !== undefined && ticket.uuid !== undefined) {
      history.push(`/tickets/${ticket.uuid}`);
    }
  };

  const debounceFilter = (apply, isEmpty) => {
    clearTimeout(searchTimeout);
    if (isEmpty) {
      setForceSearch(!forceSearch);
    } else if (tab !== "search") {
      setTab("search");
    }
    searchTimeout = setTimeout(() => {
      apply();
      setForceSearch(!forceSearch);
    }, 500);
  };

  const handleSelectedTags = (selecteds) => {
    const tags = selecteds.map((t) => t.id);
    debounceFilter(() => setSelectedTags(tags), tags.length === 0);
  };

  const handleSelectedUsers = (selecteds) => {
    const users = selecteds.map((t) => t.id);
    debounceFilter(() => setSelectedUsers(users), users.length === 0);
  };

  const handleSelectedWhatsapps = (selecteds) => {
    const whatsapp = selecteds.map((t) => t.id);
    debounceFilter(() => setSelectedWhatsapp(whatsapp), whatsapp.length === 0);
  };

  const handleSelectedStatus = (selecteds) => {
    const statusFilter = selecteds.map((t) => t.status);
    debounceFilter(() => setSelectedStatus(statusFilter), statusFilter.length === 0);
  };

  const handleSelectedSupport = (support) => {
    const isEmpty = Object.values(support).every((v) => v.length === 0);
    debounceFilter(() => setSelectedSupport(support), isEmpty);
  };

  const handleFilter = () => {
    if (filter) {
      setFilter(false);
      setTab("open");
      setSearchParam("");
      setSelectedTags([]);
      setSelectedUsers([]);
      setSelectedWhatsapp([]);
      setSelectedStatus([]);
      setSelectedSupport(undefined);
      setForceSearch(!forceSearch);
      if (searchInputRef.current) {
        searchInputRef.current.value = "";
      }
    } else {
      setFilter(true);
      setTab("search");
    }
  };

  // ---------- Visões (pílulas) ----------
  const views = [
    { key: "open", label: i18n.t("ticketsList.assignedHeader"), count: openCount },
    { key: "pending", label: i18n.t("ticketsList.pendingHeader"), count: pendingCount },
  ];
  if (user.allowGroup) {
    views.push({ key: "group", label: i18n.t("ticketsList.groupingHeader"), count: groupingCount });
  }

  const selectView = (key) => {
    if (key === "closed") {
      setTab("closed");
      return;
    }
    if (tab !== "open") setTab("open");
    handleChangeTabOpen(key);
  };

  const isViewActive = (key) =>
    key === "closed" ? tab === "closed" : tab === "open" && tabOpen === key;

  const canShowAll =
    user.allUserChat === "enabled" && user.profile === "user" ? "admin" : user.profile;

  return (
    <div className={classes.root}>
      <NewTicketModal
        modalOpen={newTicketModalOpen}
        onClose={(ticket) => {
          handleCloseOrOpenTicket(ticket);
        }}
      />

      <header className={classes.head}>
        <div className={classes.titleRow}>
          <h2 className={classes.title}>Conversas</h2>
          <div className={classes.miniActions}>
            <Can
              role={canShowAll}
              perform="tickets-manager:showall"
              yes={() => (
                <Tooltip title={showAllTickets ? "Mostrando todos os atendimentos" : "Mostrar todos os atendimentos"}>
                  <IconButton
                    className={clsx(classes.iconBtn, showAllTickets && classes.iconBtnActive)}
                    onClick={() => setShowAllTickets((prev) => !prev)}
                    aria-pressed={showAllTickets}
                  >
                    {showAllTickets ? <VisibilityIcon /> : <VisibilityOffIcon />}
                  </IconButton>
                </Tooltip>
              )}
            />

            {tab !== "closed" && tab !== "search" && (
              <Tooltip title={!sortTickets ? "Mais recentes primeiro" : "Mais antigos primeiro"}>
                <IconButton
                  className={clsx(classes.iconBtn, sortTickets && classes.iconBtnActive)}
                  onClick={() => setSortTickets((prev) => !prev)}
                  aria-pressed={sortTickets}
                >
                  {!sortTickets ? <ArrowDownward /> : <ArrowUpward />}
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title={filter ? "Limpar filtros" : "Filtros"}>
              <IconButton
                className={clsx(classes.iconBtn, filter && classes.iconBtnActive)}
                onClick={handleFilter}
                aria-pressed={filter}
              >
                {filter ? <FilterAltOff /> : <FilterAltOutlined />}
              </IconButton>
            </Tooltip>

            {user.profile === "admin" && (
              <Tooltip title={i18n.t("tickets.inbox.closedAll")}>
                <IconButton className={classes.iconBtn} onClick={() => setSnackbarOpen(true)}>
                  <PlaylistAddCheckOutlined />
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title={i18n.t("tickets.inbox.newTicket")}>
              <IconButton
                className={clsx(classes.iconBtn, classes.iconBtnPrimary)}
                onClick={() => setNewTicketModalOpen(true)}
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
          </div>
        </div>

        <label className={classes.search}>
          <SearchIcon />
          <InputBase
            className={classes.searchInput}
            inputRef={searchInputRef}
            placeholder={i18n.t("tickets.search.placeholder")}
            type="search"
            onChange={handleSearch}
          />
          <Tooltip title="Pesquisar também no conteúdo das mensagens (mais lento)">
            <span className={classes.searchSwitch}>
              <Switch
                size="small"
                color="primary"
                checked={searchOnMessages}
                onChange={(e) => setSearchOnMessages(e.target.checked)}
              />
              msgs
            </span>
          </Tooltip>
        </label>

        <div className={classes.views} role="tablist">
          {views.map((v) => {
            const active = isViewActive(v.key);
            return (
              <button
                key={v.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={clsx(classes.view, active && classes.viewActive)}
                onClick={() => selectView(v.key)}
              >
                {v.label}
                <span className={clsx(classes.viewCount, active && classes.viewCountActive)}>
                  {v.count > 999 ? "999+" : v.count}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={isViewActive("closed")}
            className={clsx(classes.view, isViewActive("closed") && classes.viewActive)}
            onClick={() => selectView("closed")}
          >
            {i18n.t("tickets.inbox.resolverd")}
          </button>
        </div>

        <div className={classes.queueRow}>
          <TicketsQueueSelect
            selectedQueueIds={selectedQueueIds}
            userQueues={user?.queues}
            onChange={(values) => setSelectedQueueIds(values)}
          />
        </div>
      </header>

      {filter === true && (
        <div className={classes.filters}>
          <TagsFilter onFiltered={handleSelectedTags} />
          <WhatsappsFilter onFiltered={handleSelectedWhatsapps} />
          <StatusFilter onFiltered={handleSelectedStatus} />
          <SupportFilter onFiltered={handleSelectedSupport} />
          {profile === "admin" && <UsersFilter onFiltered={handleSelectedUsers} />}
        </div>
      )}

      <Snackbar
        open={snackbarOpen}
        onClose={() => setSnackbarOpen(false)}
        message={i18n.t("tickets.inbox.closedAllTickets")}
        ContentProps={{ className: classes.snackbar }}
        action={
          <>
            <Button className={classes.yesButton} size="small" onClick={CloseAllTicket}>
              {i18n.t("tickets.inbox.yes")}
            </Button>
            <Button className={classes.noButton} size="small" onClick={() => setSnackbarOpen(false)}>
              {i18n.t("tickets.inbox.no")}
            </Button>
          </>
        }
      />

      <TabPanel value={tab} name="open" className={classes.listArea}>
        <div className={classes.listArea}>
          <TicketsList
            status="open"
            showAll={showAllTickets}
            sortTickets={sortTickets ? "ASC" : "DESC"}
            selectedQueueIds={selectedQueueIds}
            updateCount={(val) => setOpenCount(val)}
            style={applyPanelStyle("open")}
            setTabOpen={setTabOpen}
          />
          <TicketsList
            status="pending"
            selectedQueueIds={selectedQueueIds}
            sortTickets={sortTickets ? "ASC" : "DESC"}
            showAll={user.profile === "admin" || user.allUserChat === "enabled" ? showAllTickets : false}
            updateCount={(val) => setPendingCount(val)}
            style={applyPanelStyle("pending")}
            setTabOpen={setTabOpen}
          />
          {user.allowGroup && (
            <TicketsList
              status="group"
              showAll={showAllTickets}
              sortTickets={sortTickets ? "ASC" : "DESC"}
              selectedQueueIds={selectedQueueIds}
              updateCount={(val) => setGroupingCount(val)}
              style={applyPanelStyle("group")}
              setTabOpen={setTabOpen}
            />
          )}
        </div>
      </TabPanel>

      <TabPanel value={tab} name="closed" className={classes.listArea}>
        <TicketsList
          status="closed"
          showAll={showAllTickets}
          selectedQueueIds={selectedQueueIds}
          setTabOpen={setTabOpen}
        />
      </TabPanel>

      <TabPanel value={tab} name="search" className={classes.listArea}>
        {profile === "admin" && (
          <TicketsList
            statusFilter={selectedStatus}
            support={selectedSupport}
            searchParam={searchParam}
            showAll={showAllTickets}
            tags={selectedTags}
            users={selectedUsers}
            selectedQueueIds={selectedQueueIds}
            whatsappIds={selectedWhatsapp}
            forceSearch={forceSearch}
            searchOnMessages={searchOnMessages}
            status="search"
          />
        )}

        {profile === "user" && (
          <TicketsList
            statusFilter={selectedStatus}
            support={selectedSupport}
            searchParam={searchParam}
            showAll={false}
            tags={selectedTags}
            selectedQueueIds={selectedQueueIds}
            whatsappIds={selectedWhatsapp}
            forceSearch={forceSearch}
            searchOnMessages={searchOnMessages}
            status="search"
          />
        )}
      </TabPanel>
    </div>
  );
};

export default TicketsManagerTabs;
