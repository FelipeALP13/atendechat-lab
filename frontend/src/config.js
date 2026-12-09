function getConfig(name, defaultValue = null) {
    // If inside a docker container, use window.ENV
    if (window.ENV !== undefined) {
        return window.ENV[name] || defaultValue;
    }

    return process.env[name] || defaultValue;
}

export function getBackendUrl() {
    return getConfig('REACT_APP_BACKEND_URL');
}

export function getHoursCloseTicketsAuto() {
    return getConfig('REACT_APP_HOURS_CLOSE_TICKETS_AUTO');
}

export function getFrontendPort() {
    return getConfig('SERVER_PORT');
}

export function getPrimaryColor() {
    return getConfig("REACT_APP_PRIMARY_COLOR");
}

export function getPrimaryDark() {
    return getConfig("REACT_APP_PRIMARY_DARK");
}

// Funil, propostas, venda na finalização, relatório de vendas e financeiro.
// Desligados por padrão: o AtendeChat é de suporte.
export function salesEnabled() {
    return getConfig("REACT_APP_SALES_FEATURES") === "true";
}

export function getNumberSupport() {
    return getConfig("REACT_APP_NUMBER_SUPPORT");
}