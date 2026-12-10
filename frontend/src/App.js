import React, { useState, useEffect, useMemo } from "react";
import api from "./services/api";
import "react-toastify/dist/ReactToastify.css";
import { QueryClient, QueryClientProvider } from "react-query";
import { ptBR } from "@material-ui/core/locale";
import { createTheme, ThemeProvider } from "@material-ui/core/styles";
import { useMediaQuery } from "@material-ui/core";
import ColorModeContext from "./layout/themeContext";
import { ActiveMenuProvider } from "./context/ActiveMenuContext";
import Favicon from "react-favicon";
import { getBackendUrl } from "./config";
import Routes from "./routes";
import defaultLogoLight from "./assets/logo.png";
import defaultLogoDark from "./assets/logo-black.png";
import defaultLogoFavicon from "./assets/favicon.ico";
import useSettings from "./hooks/useSettings";

import "./styles/tokens.css";
import "./styles/animations.css";

const queryClient = new QueryClient();

// Cor da marca padrão da nova UX. Cada empresa pode sobrescrever nas Configurações.
const DEFAULT_PRIMARY = "#7167f8";

// Tokens de superfície/texto por modo (espelham styles/tokens.css)
const TOKENS = {
  light: {
    canvas: "#ecedf3",
    surface: "#ffffff",
    surface2: "#f4f5f9",
    ink: "#0e1017",
    muted: "#5b6275",
    line: "#e2e4ec",
    lineStrong: "#cdd2db",
    success: "#1c8a72",
    warning: "#a96a0c",
    error: "#c93a4a",
    shadowSm: "0 1px 2px rgba(17,19,24,.05), 0 1px 1px rgba(17,19,24,.03)",
    shadow: "0 4px 16px -4px rgba(17,19,24,.1), 0 2px 4px rgba(17,19,24,.04)",
    shadowLg: "0 20px 48px -12px rgba(17,19,24,.22), 0 4px 10px rgba(17,19,24,.06)",
  },
  dark: {
    canvas: "#0a0b10",
    surface: "#13151d",
    surface2: "#1a1d28",
    ink: "#f2f3f8",
    muted: "#949ab0",
    line: "#262a38",
    lineStrong: "rgba(255,255,255,.2)",
    success: "#4cd0b1",
    warning: "#e6ac4a",
    error: "#f0717f",
    shadowSm: "0 1px 2px rgba(0,0,0,.35)",
    shadow: "0 4px 16px -4px rgba(0,0,0,.45)",
    shadowLg: "0 20px 48px -12px rgba(0,0,0,.65)",
  },
};

const App = () => {
  const [locale, setLocale] = useState();
  const appColorLocalStorage =
    localStorage.getItem("primaryColorLight") ||
    localStorage.getItem("primaryColorDark") ||
    DEFAULT_PRIMARY;
  const appNameLocalStorage = localStorage.getItem("appName") || "";
  const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");
  const preferredTheme = window.localStorage.getItem("preferredTheme");
  const [mode, setMode] = useState(
    preferredTheme ? preferredTheme : prefersDarkMode ? "dark" : "light"
  );
  const [primaryColorLight, setPrimaryColorLight] =
    useState(appColorLocalStorage);
  const [primaryColorDark, setPrimaryColorDark] =
    useState(appColorLocalStorage);
  const [appLogoLight, setAppLogoLight] = useState(defaultLogoLight);
  const [appLogoDark, setAppLogoDark] = useState(defaultLogoDark);
  const [appLogoFavicon, setAppLogoFavicon] = useState(defaultLogoFavicon);
  const [appName, setAppName] = useState(appNameLocalStorage);
  const { getPublicSetting } = useSettings();

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => {
          const newMode = prevMode === "light" ? "dark" : "light";
          window.localStorage.setItem("preferredTheme", newMode); // Persistindo o tema no localStorage
          return newMode;
        });
      },
      setPrimaryColorLight,
      setPrimaryColorDark,
      setAppLogoLight,
      setAppLogoDark,
      setAppLogoFavicon,
      setAppName,
      appLogoLight,
      appLogoDark,
      appLogoFavicon,
      appName,
      mode,
    }),
    [appLogoLight, appLogoDark, appLogoFavicon, appName, mode]
  );

  const theme = useMemo(() => {
    const t = TOKENS[mode] || TOKENS.light;
    const primary = mode === "light" ? primaryColorLight : primaryColorDark;

    return createTheme(
      {
        tokens: t,

        scrollbarStyles: {
          "&::-webkit-scrollbar": {
            width: "8px",
            height: "8px",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(120,126,150,.35)",
            borderRadius: "8px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
          },
        },

        scrollbarStylesSoft: {
          "&::-webkit-scrollbar": {
            width: "8px",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(120,126,150,.3)",
            borderRadius: "8px",
            "&:hover": {
              backgroundColor: "rgba(120,126,150,.5)",
            },
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
          },
        },

        palette: {
          type: mode,
          primary: {
            main: primary,
            light: `${primary}80`,
            dark: `${primary}CC`,
            contrastText: "#ffffff",
          },
          success: { main: t.success },
          warning: { main: t.warning },
          error: { main: t.error },
          background: {
            default: t.canvas,
            paper: t.surface,
          },
          text: {
            primary: t.ink,
            secondary: t.muted,
          },
          divider: t.line,

          // Chaves customizadas usadas pelas telas existentes
          textPrimary: primary,
          borderPrimary: primary,
          dark: { main: t.ink },
          light: { main: t.surface2 },
          fontColor: primary,
          tabHeaderBackground: t.surface2,
          optionsBackground: t.canvas,
          fancyBackground: t.canvas,
          total: t.surface,
          messageIcons: t.muted,
          inputBackground: t.surface,
          barraSuperior: t.surface,
        },

        typography: {
          fontFamily: [
            "Inter",
            "-apple-system",
            "BlinkMacSystemFont",
            '"Segoe UI"',
            "Roboto",
            '"Helvetica Neue"',
            "Arial",
            "sans-serif",
          ].join(","),
          h1: { fontWeight: 700, letterSpacing: "-0.03em" },
          h2: { fontWeight: 700, letterSpacing: "-0.028em" },
          h3: { fontWeight: 700, letterSpacing: "-0.025em" },
          h4: { fontWeight: 650, letterSpacing: "-0.022em" },
          h5: { fontWeight: 650, letterSpacing: "-0.02em" },
          h6: { fontWeight: 650, letterSpacing: "-0.015em", fontSize: "1rem" },
          button: {
            fontWeight: 600,
            textTransform: "none",
            letterSpacing: "0",
          },
        },

        shape: {
          borderRadius: 8,
        },

        overrides: {
          MuiCssBaseline: {
            "@global": {
              body: { backgroundColor: t.canvas },
            },
          },

          MuiButton: {
            root: {
              borderRadius: 12,
              textTransform: "none",
              fontWeight: 600,
              fontSize: 13.5,
              padding: "7px 14px",
              transition: "background-color .15s ease, box-shadow .15s ease, border-color .15s ease, transform .1s ease",
              "&:active": { transform: "translateY(1px)" },
            },
            contained: {
              boxShadow: t.shadowSm,
              "&:hover": { boxShadow: t.shadow },
              "&:active": { boxShadow: t.shadowSm },
            },
            containedPrimary: {
              boxShadow: `inset 0 1px 0 rgba(255,255,255,.18), ${t.shadowSm}`,
              "&:hover": {
                backgroundColor: primary,
                filter: "brightness(1.07)",
                boxShadow: `inset 0 1px 0 rgba(255,255,255,.18), 0 6px 16px -4px ${primary}80`,
              },
            },
            outlined: {
              borderColor: t.lineStrong,
              backgroundColor: t.surface,
              padding: "6px 13px",
            },
            outlinedPrimary: {
              borderColor: `${primary}66`,
            },
            sizeSmall: {
              padding: "4px 10px",
              borderRadius: 9,
              fontSize: 13,
            },
          },

          MuiIconButton: {
            root: {
              borderRadius: 8,
            },
          },

          MuiContainer: {
            root: {
              paddingLeft: "0 !important",
              paddingRight: "0 !important",
              maxWidth: "none !important",
              width: "100% !important",
            },
            maxWidthLg: { maxWidth: "none !important" },
            maxWidthMd: { maxWidth: "none !important" },
            maxWidthSm: { maxWidth: "none !important" },
            maxWidthXl: { maxWidth: "none !important" },
            maxWidthXs: { maxWidth: "none !important" },
          },

          MuiPaper: {
            root: {
              backgroundImage: "none",
              marginLeft: 0,
              marginRight: 0,
              width: "100%",
            },
            rounded: { borderRadius: 16 },
            outlined: { borderColor: t.line },
            elevation1: {
              boxShadow: t.shadowSm,
              border: `1px solid ${t.line}`,
            },
            elevation2: {
              boxShadow: t.shadowSm,
              border: `1px solid ${t.line}`,
            },
            elevation3: { boxShadow: t.shadow },
            elevation8: { boxShadow: t.shadowLg },
            elevation24: { boxShadow: t.shadowLg },
          },

          MuiMenu: {
            paper: {
              width: "auto !important",
              maxWidth: "300px !important",
              minWidth: "180px !important",
              borderRadius: 14,
              border: `1px solid ${t.line}`,
            },
          },

          MuiPopover: {
            paper: {
              width: "auto !important",
              maxWidth: "300px !important",
              minWidth: "auto !important",
              borderRadius: 14,
            },
          },

          MuiMenuItem: {
            root: {
              fontSize: 13.5,
              borderRadius: 6,
              margin: "0 6px",
              minHeight: 38,
            },
          },

          MuiOutlinedInput: {
            root: {
              borderRadius: 12,
              backgroundColor: t.surface,
              "&:hover $notchedOutline": {
                borderColor: t.lineStrong,
              },
              "&$focused $notchedOutline": {
                borderColor: primary,
                borderWidth: 1,
                boxShadow: `0 0 0 3px ${primary}22`,
              },
            },
            notchedOutline: {
              borderColor: t.lineStrong,
              transition: "border-color .15s ease, box-shadow .15s ease",
            },
          },

          MuiInputLabel: {
            outlined: {
              color: t.muted,
            },
          },

          MuiTabs: {
            indicator: {
              height: 2,
              borderRadius: 2,
            },
          },

          MuiTab: {
            root: {
              textTransform: "none",
              fontWeight: 650,
              letterSpacing: 0,
              minHeight: 44,
              "&$selected": {
                color: primary,
              },
            },
          },

          MuiChip: {
            root: {
              borderRadius: 99,
              fontWeight: 550,
              fontSize: 12,
            },
          },

          MuiTooltip: {
            tooltip: {
              backgroundColor: mode === "dark" ? "#eceef3" : "#111318",
              color: mode === "dark" ? "#111318" : "#ffffff",
              fontSize: 12,
              fontWeight: 500,
              borderRadius: 6,
              padding: "5px 9px",
              boxShadow: t.shadow,
            },
            arrow: { color: mode === "dark" ? "#eceef3" : "#111318" },
          },

          MuiBackdrop: {
            root: { backgroundColor: "rgba(10,12,18,.5)" },
          },

          MuiDialog: {
            paper: {
              borderRadius: 20,
              border: `1px solid ${t.line}`,
              boxShadow: t.shadowLg,
            },
          },

          MuiDialogTitle: {
            root: {
              padding: "18px 24px 10px",
              "& h2": { fontWeight: 650, fontSize: "1.05rem", letterSpacing: "-0.015em" },
            },
          },

          MuiDialogActions: {
            root: {
              padding: "12px 24px 16px",
              borderTop: `1px solid ${t.line}`,
            },
          },

          MuiTableCell: {
            root: {
              borderBottom: `1px solid ${t.line}`,
              fontSize: 13,
              fontVariantNumeric: "tabular-nums",
            },
            head: {
              fontSize: 12,
              fontWeight: 600,
              color: t.muted,
              backgroundColor: t.surface2,
              whiteSpace: "nowrap",
            },
            stickyHeader: { backgroundColor: t.surface2 },
          },

          MuiSkeleton: {
            root: { backgroundColor: t.surface2 },
          },

          MuiDivider: {
            root: { backgroundColor: t.line },
          },

          MuiDrawer: {
            paper: { border: "none" },
          },

          MuiAppBar: {
            root: { boxShadow: "none" },
          },

          MuiBadge: {
            badge: {
              fontWeight: 700,
              fontSize: 10,
            },
          },
        },

        mode,
        appLogoLight,
        appLogoDark,
        appLogoFavicon,
        appName,
        calculatedLogoDark: () => {
          if (
            appLogoDark === defaultLogoDark &&
            appLogoLight !== defaultLogoLight
          ) {
            return appLogoLight;
          }
          return appLogoDark;
        },
        calculatedLogoLight: () => {
          if (
            appLogoDark !== defaultLogoDark &&
            appLogoLight === defaultLogoLight
          ) {
            return appLogoDark;
          }
          return appLogoLight;
        },
      },
      locale
    );
  }, [
    appLogoLight,
    appLogoDark,
    appLogoFavicon,
    appName,
    locale,
    mode,
    primaryColorDark,
    primaryColorLight, // Essas são as cores que vêm do tema dinâmico
  ]);

  useEffect(() => {
    window.localStorage.setItem("preferredTheme", mode);
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);

  useEffect(() => {
    getPublicSetting("primaryColorLight")
      .then((color) => {
        setPrimaryColorLight(color || DEFAULT_PRIMARY);
      })
      .catch((error) => {
        console.log("Error reading setting", error);
      });
    getPublicSetting("primaryColorDark")
      .then((color) => {
        setPrimaryColorDark(color || DEFAULT_PRIMARY);
      })
      .catch((error) => {
        console.log("Error reading setting", error);
      });
    getPublicSetting("appLogoLight")
      .then((file) => {
        setAppLogoLight(
          file ? getBackendUrl() + "/public/" + file : defaultLogoLight
        );
      })
      .catch((error) => {
        console.log("Error reading setting", error);
      });
    getPublicSetting("appLogoDark")
      .then((file) => {
        setAppLogoDark(
          file ? getBackendUrl() + "/public/" + file : defaultLogoDark
        );
      })
      .catch((error) => {
        console.log("Error reading setting", error);
      });
    getPublicSetting("appLogoFavicon")
      .then((file) => {
        setAppLogoFavicon(
          file ? getBackendUrl() + "/public/" + file : defaultLogoFavicon
        );
      })
      .catch((error) => {
        console.log("Error reading setting", error);
      });
    getPublicSetting("appName")
      .then((name) => {
        setAppName(name || "AtendeChat");
      })
      .catch((error) => {
        console.log("Error reading setting", error);
        setAppName("AtendeChat");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty(
      "--primaryColor",
      mode === "light" ? primaryColorLight : primaryColorDark
    );
  }, [primaryColorLight, primaryColorDark, mode]);

  useEffect(() => {
    async function fetchVersionData() {
      try {
        const response = await api.get("/version");
        const { data } = response;
        window.localStorage.setItem("frontendVersion", data.version);
      } catch (error) {
        console.log("Error fetching data", error);
      }
    }
    fetchVersionData();
  }, []);

  return (
    <>
      <Favicon
        url={
          appLogoFavicon
            ? appLogoFavicon
            : defaultLogoFavicon
        }
      />
      <ColorModeContext.Provider value={{ colorMode }}>
        <ThemeProvider theme={theme}>
          <QueryClientProvider client={queryClient}>
            <ActiveMenuProvider>
              <Routes />
            </ActiveMenuProvider>
          </QueryClientProvider>
        </ThemeProvider>
      </ColorModeContext.Provider>
    </>
  );
};

export default App;
