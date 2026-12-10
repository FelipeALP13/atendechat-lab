/** Mesmos quatro níveis de urgência dos chamados do Portal da Equipe. */
export const PRIORITIES = ["low", "normal", "high", "critical"];

/** Complementa Ticket.status, que continua mandando no recebimento de mensagens. */
export const SUPPORT_STATUSES = ["waiting_customer", "waiting_team", "resolved"];

/** Situações que uma nova mensagem do cliente desfaz. */
export const ENDED_BY_CUSTOMER = ["waiting_customer", "resolved"];

const list = (value?: string): unknown[] => {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/**
 * Filtros da lista de conversas (listas em JSON na URL). Só entram valores
 * conhecidos; a empresa continua sendo imposta por quem monta a consulta.
 */
export const supportFilters = (query: {
  priorities?: string;
  supportStatuses?: string;
  categoryIds?: string;
}) => {
  const where: {
    priority?: string[];
    supportStatus?: string[];
    categoryId?: number[];
  } = {};

  const priority = list(query.priorities).filter(v =>
    PRIORITIES.includes(v as string)
  ) as string[];
  const supportStatus = list(query.supportStatuses).filter(v =>
    SUPPORT_STATUSES.includes(v as string)
  ) as string[];
  const categoryId = list(query.categoryIds).map(Number).filter(Boolean);

  if (priority.length) where.priority = priority;
  if (supportStatus.length) where.supportStatus = supportStatus;
  if (categoryId.length) where.categoryId = categoryId;

  return where;
};
