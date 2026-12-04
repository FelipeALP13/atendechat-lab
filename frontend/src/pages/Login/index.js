import React, { useState, useContext, useEffect, useRef } from "react";
import { Link as RouterLink } from "react-router-dom";
import Button from "@material-ui/core/Button";
import CssBaseline from "@material-ui/core/CssBaseline";
import TextField from "@material-ui/core/TextField";
import Link from "@material-ui/core/Link";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import ColorModeContext from "../../layout/themeContext";
import useSettings from "../../hooks/useSettings";
import IconButton from "@material-ui/core/IconButton";
import Brightness4Icon from "@material-ui/icons/Brightness4";
import Brightness7Icon from "@material-ui/icons/Brightness7";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";
import InputAdornment from "@material-ui/core/InputAdornment";
import { Helmet } from "react-helmet";
import BRFlag from "../../assets/brazil.png";
import USFlag from "../../assets/unitedstates.png";
import ESFlag from "../../assets/esspain.png";
import ARFlag from "../../assets/arabe.png";
import { getBackendUrl } from "../../config";
import packageJson from "../../../package.json";

const languageOptions = [
    { value: "pt-BR", label: "Português", icon: BRFlag },
    { value: "en", label: "English", icon: USFlag },
    { value: "es", label: "Spanish", icon: ESFlag },
    { value: "ar", label: "عربي", icon: ARFlag },
];

const useStyles = makeStyles((theme) => {
    const primary = theme.palette.primary.main;
    return {
        root: {
            minHeight: "100vh",
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.05fr) minmax(0, 1fr)",
            backgroundColor: theme.palette.background.default,
            backgroundSize: "cover",
            backgroundPosition: "center",
            [theme.breakpoints.down("sm")]: { gridTemplateColumns: "minmax(0, 1fr)" },
        },
        brand: {
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 32,
            padding: "48px clamp(32px, 5vw, 72px)",
            color: "#fff",
            background: `radial-gradient(90% 70% at 0% 0%, ${primary}80, transparent 62%), radial-gradient(70% 60% at 100% 100%, color-mix(in srgb, var(--accent) 38%, transparent), transparent 70%), #0a0b10`,
            [theme.breakpoints.down("sm")]: { display: "none" },
        },
        brandName: { fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em" },
        headline: { margin: 0, maxWidth: 520, fontFamily: "var(--font-display)", fontSize: "clamp(36px, 4.4vw, 68px)", lineHeight: 1, fontWeight: 800, letterSpacing: "-0.04em" },
        points: {
            margin: "20px 0 0",
            padding: 0,
            listStyle: "none",
            color: "#c3c6dd",
            fontSize: 15,
            lineHeight: 2,
        },
        version: { fontSize: 12, color: "#8e93b4" },
        side: { position: "relative", display: "flex", alignItems: "center", justifyContent: "center", padding: "72px 20px 32px" },
        topBar: { position: "absolute", top: 16, right: 16, left: 16, display: "flex", justifyContent: "space-between", alignItems: "center" },
        card: {
            width: "100%",
            maxWidth: 400,
            padding: "32px 28px",
            borderRadius: 22,
            background: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
            boxShadow: "var(--shadow-lg)",
            textAlign: "center",
        },
        logoImg: {
            maxWidth: "min(200px, 100%)",
            maxHeight: 64,
            marginBottom: 8,
        },
        form: { width: "100%", marginTop: 8 },
        submit: { marginTop: 16, height: 46, fontSize: 15 },
        registerLink: { display: "inline-block", marginTop: 16, fontWeight: 650 },
        language: { position: "relative" },
        languageButton: {
            display: "flex",
            alignItems: "center",
            gap: 8,
            height: 34,
            padding: "0 10px",
            borderRadius: 10,
            border: `1px solid ${theme.palette.divider}`,
            background: theme.palette.background.paper,
            color: theme.palette.text.primary,
            fontFamily: "inherit",
            fontSize: 13,
            cursor: "pointer",
        },
        languageList: {
            position: "absolute",
            top: 40,
            left: 0,
            zIndex: 20,
            minWidth: 150,
            padding: 6,
            borderRadius: 12,
            border: `1px solid ${theme.palette.divider}`,
            background: theme.palette.background.paper,
            boxShadow: "var(--shadow)",
            "& button": { width: "100%", border: 0, justifyContent: "flex-start" },
        },
        flagIcon: { width: 18, height: 13, objectFit: "cover", borderRadius: 2 },
    };
});

const Login = () => {
    const classes = useStyles();
    const theme = useTheme();
    const { colorMode } = useContext(ColorModeContext);
    const { appLogoFavicon, appName, mode } = colorMode;
    const [user, setUser] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [allowSignup, setAllowSignup] = useState(false);
    const { getPublicSetting } = useSettings();
    const { handleLogin } = useContext(AuthContext);

    const [open, setOpen] = useState(false);
    const ref = useRef();
    const [enabledLanguages, setEnabledLanguages] = useState(["pt-BR", "en"]);
    const [backgroundLight, setBackgroundLight] = useState("");
    const [backgroundDark, setBackgroundDark] = useState("");

    const getCompanyIdFromUrl = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const companyId = urlParams.get("companyId");
        return companyId ? parseInt(companyId) : null;
    };

    const handleChangeInput = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value });
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handlSubmit = (e) => {
        e.preventDefault();
        handleLogin(user);
    };

    useEffect(() => {
        const companyId = getCompanyIdFromUrl();

        getPublicSetting("userCreation", companyId)
            .then((data) => {
                setAllowSignup(data === "enabled");
            })
            .catch((error) => {
                console.log("Error reading setting", error);
            });

        getPublicSetting("enabledLanguages", companyId)
            .then((langs) => {
                let arr = ["pt-BR", "en"];
                try {
                    if (langs) arr = JSON.parse(langs);
                } catch {}
                setEnabledLanguages(arr);
            })
            .catch(() => {
                setEnabledLanguages(["pt-BR", "en"]);
            });

        getPublicSetting("appLogoBackgroundLight", companyId)
            .then((bgLight) => {
                if (bgLight) {
                    const backendUrl = getBackendUrl();
                    const fullUrl = backendUrl + "/public/" + bgLight;
                    setBackgroundLight(fullUrl);
                } else {
                    setBackgroundLight("");
                }
            })
            .catch((err) => {
                console.error("Erro ao carregar imagem de fundo clara:", err);
                setBackgroundLight("");
            });

        getPublicSetting("appLogoBackgroundDark", companyId)
            .then((bgDark) => {
                if (bgDark) {
                    const backendUrl = getBackendUrl();
                    const fullUrl = backendUrl + "/public/" + bgDark;
                    setBackgroundDark(fullUrl);
                } else {
                    setBackgroundDark("");
                }
            })
            .catch((err) => {
                console.error("Erro ao carregar imagem de fundo escura:", err);
                setBackgroundDark("");
            });
    }, []);

    const current =
        languageOptions.find((opt) => opt.value === i18n.language) ||
        languageOptions[0];

    const handleSelect = (opt) => {
        i18n.changeLanguage(opt.value);
        localStorage.setItem("language", opt.value);
        setOpen(false);
        window.location.reload();
    };

    // Imagem de fundo personalizada pela empresa, quando configurada.
    const background = mode === "light" ? backgroundLight.trim() : backgroundDark.trim();

    return (
        <>
            <Helmet>
                <title>{appName || "AtendeChat"}</title>
                <link rel="icon" href={appLogoFavicon || "/default-favicon.ico"} />
            </Helmet>
            <CssBaseline />

            <div className={classes.root}>
                <aside className={classes.brand} style={background ? { backgroundImage: `url(${background})`, backgroundSize: "cover" } : undefined}>
                    <span className={classes.brandName}>{appName || "AtendeChat"}</span>
                    {!background && (
                        <div>
                            <h1 className={classes.headline}>Todas as conversas da sua operação, em um só lugar.</h1>
                            <ul className={classes.points}>
                                <li>Atendimento em equipe, com filas e transferência</li>
                                <li>Funil de vendas ligado aos seus contatos</li>
                                <li>Automações, fluxos e assistente de IA</li>
                            </ul>
                        </div>
                    )}
                    <span className={classes.version}>v{packageJson.version}</span>
                </aside>

                <main className={classes.side}>
                    <div className={classes.topBar}>
                        <div ref={ref} className={classes.language}>
                            <button type="button" onClick={() => setOpen((o) => !o)} className={classes.languageButton}>
                                <img src={current.icon} alt="" className={classes.flagIcon} />
                                {current.label}
                                <span>▾</span>
                            </button>
                            {open && (
                                <div className={classes.languageList}>
                                    {languageOptions
                                        .filter((opt) => enabledLanguages.includes(opt.value))
                                        .map((opt) => (
                                            <button type="button" key={opt.value} onClick={() => handleSelect(opt)} className={classes.languageButton}>
                                                <img src={opt.icon} alt="" className={classes.flagIcon} />
                                                {opt.label}
                                            </button>
                                        ))}
                                </div>
                            )}
                        </div>
                        <IconButton onClick={colorMode.toggleColorMode} aria-label="Alternar tema">
                            {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
                        </IconButton>
                    </div>

                    <div className={classes.card}>
                        <img className={classes.logoImg} src={theme.mode === "light" ? theme.calculatedLogoLight() : theme.calculatedLogoDark()} alt={appName || "AtendeChat"} />
                        <form className={classes.form} noValidate onSubmit={handlSubmit}>
                            <TextField
                                variant="outlined"
                                margin="normal"
                                required
                                fullWidth
                                id="email"
                                label={i18n.t("login.form.email")}
                                name="email"
                                value={user.email}
                                onChange={handleChangeInput}
                                autoComplete="email"
                                autoFocus
                            />
                            <TextField
                                variant="outlined"
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label={i18n.t("login.form.password")}
                                type={showPassword ? "text" : "password"}
                                id="password"
                                value={user.password}
                                onChange={handleChangeInput}
                                autoComplete="current-password"
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton aria-label="Mostrar senha" onClick={togglePasswordVisibility} edge="end">
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <Button type="submit" fullWidth variant="contained" color="primary" className={classes.submit}>
                                {i18n.t("login.buttons.submit")}
                            </Button>
                            {allowSignup && (
                                <Link component={RouterLink} to="/signup" variant="body2" className={classes.registerLink}>
                                    {i18n.t("login.buttons.register")}
                                </Link>
                            )}
                        </form>
                    </div>
                </main>
            </div>
        </>
    );
};

export default Login;
