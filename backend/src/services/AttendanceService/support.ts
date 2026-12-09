import AppError from "../../errors/AppError";
import { PRIORITIES, SUPPORT_STATUSES } from "../../helpers/support";
import Ticket from "../../models/Ticket";
import TicketFinalizationReason from "../../models/TicketFinalizationReason";
import CreateLogTicketService from "../TicketServices/CreateLogTicketService";
import EmitTicketUpdate from "../TicketServices/EmitTicketUpdate";
import { canSee, Viewer } from "./index";

export interface SupportChange {
  priority?: unknown;
  supportStatus?: unknown;
  categoryId?: unknown;
}

/** Muda prioridade e situação de uma conversa que a pessoa pode ver. */
export const setSupport = async (
  viewer: Viewer,
  ticketId: number,
  change: SupportChange
) => {
  const ticket = await Ticket.findOne({
    where: { id: ticketId, companyId: viewer.companyId }
  });
  if (!ticket || !canSee(viewer, ticket.userId, ticket.queueId)) {
    throw new AppError("ERR_NOT_FOUND", 404);
  }

  const data: {
    priority?: string;
    supportStatus?: string | null;
    categoryId?: number | null;
  } = {};
  const { priority, supportStatus, categoryId } = change;
  let categoryName = "";

  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority as string)) {
      throw new AppError("Prioridade inválida", 400);
    }
    if (priority !== ticket.priority) data.priority = priority as string;
  }

  if (supportStatus !== undefined) {
    const next = (supportStatus || null) as string | null;
    if (next && !SUPPORT_STATUSES.includes(next)) {
      throw new AppError("Situação inválida", 400);
    }
    if (next && ticket.status === "closed") {
      throw new AppError("Atendimento encerrado não recebe situação", 400);
    }
    if (next !== (ticket.supportStatus || null)) data.supportStatus = next;
  }

  if (categoryId !== undefined) {
    const next = Number(categoryId) || null;
    if (next) {
      const category = await TicketFinalizationReason.findOne({
        where: { id: next, companyId: viewer.companyId }
      });
      if (!category) throw new AppError("Categoria inválida", 400);
      categoryName = category.name;
    }
    if (next !== (ticket.categoryId || null)) data.categoryId = next;
  }

  if (!Object.keys(data).length) return EmitTicketUpdate(ticket.id, viewer.companyId);

  // Classificar não é atividade: sem silent a conversa subiria na lista e o
  // fechamento automático por inatividade seria adiado.
  await ticket.update(data, { silent: true });

  // Histórico da conversa: quem mudou, para quê e quando.
  const log = (type: string) =>
    CreateLogTicketService({
      type: type as any,
      ticketId: ticket.id,
      userId: viewer.id,
      queueId: ticket.queueId
    });
  if (data.priority) await log(`priority:${data.priority}`);
  if (data.supportStatus !== undefined) {
    await log(`support:${data.supportStatus || "none"}`);
  }
  if (data.categoryId !== undefined) {
    await log(`category:${categoryName || "none"}`);
  }

  return EmitTicketUpdate(ticket.id, viewer.companyId);
};
