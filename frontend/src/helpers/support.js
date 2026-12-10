// Valores aceitos pelo backend (backend/src/helpers/support.ts).
export const PRIORITIES = [
  { value: "low", label: "Baixa", color: "#6b7280" },
  { value: "normal", label: "Normal", color: "#3b82f6" },
  { value: "high", label: "Alta", color: "#d97706" },
  { value: "critical", label: "Crítica", color: "#dc2626" }
];

export const SUPPORT_STATUSES = [
  { value: "waiting_customer", label: "Aguardando cliente", color: "#0e7490" },
  { value: "waiting_team", label: "Aguardando equipe técnica", color: "#9333ea" },
  { value: "resolved", label: "Resolvido", color: "#15803d" }
];

export const priorityOf = (value) => PRIORITIES.find((p) => p.value === value);
export const supportStatusOf = (value) =>
  SUPPORT_STATUSES.find((s) => s.value === value);

/** Texto do histórico para "priority:x", "support:x" e "category:nome". */
export const describeSupportLog = (type = "") => {
  const [kind, ...rest] = type.split(":");
  const value = rest.join(":");
  if (kind === "category") {
    return value === "none" ? "retirou a categoria" : `classificou como ${value}`;
  }
  if (kind === "priority") {
    return `mudou a prioridade para ${priorityOf(value)?.label || value}`;
  }
  if (kind === "support") {
    return value === "none"
      ? "retirou a situação"
      : `marcou como ${supportStatusOf(value)?.label || value}`;
  }
  return null;
};
