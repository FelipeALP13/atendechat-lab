// Propostas comerciais. Fluxo de estados adaptado do ZapFlow OS (MIT), ver THIRD_PARTY_NOTICES.md.
// Toda consulta é filtrada pela empresa da sessão.
import { Op } from "sequelize";
import * as Yup from "yup";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import Deal from "../../models/Deal";
import FunnelStage from "../../models/FunnelStage";
import Proposal from "../../models/Proposal";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import { Actor, moveDeal } from "../FunnelService";
import ShowTicketService from "../TicketServices/ShowTicketService";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";

const schema = Yup.object().shape({
  title: Yup.string().trim().min(2).max(120).required(),
  content: Yup.string().trim().min(2).max(3500).required(),
  amount: Yup.number().min(0).max(999999999).required(),
  contactId: Yup.number().integer().positive().required(),
  dealId: Yup.number().integer().positive().nullable()
});

const validate = async (rules: any, data: unknown): Promise<any> => {
  try {
    return await rules.validate(data, { stripUnknown: true });
  } catch (err: any) {
    throw new AppError(err.message, 400);
  }
};

const find = async (actor: Actor, id: number) => {
  const proposal = await Proposal.findOne({ where: { id, companyId: actor.companyId } });
  if (!proposal) throw new AppError("Proposta não encontrada", 404);
  return proposal;
};

const findOwned = async (actor: Actor, id: number) => {
  const proposal = await find(actor, id);
  if (!actor.isAdmin && proposal.userId !== actor.id) {
    throw new AppError("Só o responsável ou um administrador pode alterar esta proposta", 403);
  }
  return proposal;
};

const checkLinks = async (companyId: number, contactId: number, dealId?: number | null) => {
  const contact = await Contact.findOne({ where: { id: contactId, companyId } });
  if (!contact) throw new AppError("Contato não encontrado", 404);
  if (!dealId) return;
  const deal = await Deal.findOne({ where: { id: dealId, companyId, contactId } });
  if (!deal) throw new AppError("Este negócio não pertence ao contato escolhido", 400);
};

// Troca de estado condicionada ao estado atual: dois cliques não aplicam a mesma ação duas vezes.
const transition = async (proposal: Proposal, from: string, values: Record<string, unknown>) => {
  const [count] = await Proposal.update(values as any, {
    where: { id: proposal.id, companyId: proposal.companyId, status: from }
  });
  if (!count) throw new AppError("A proposta mudou de estado. Atualize a página.", 409);
};

export const list = async (actor: Actor) => {
  const rows = await Proposal.findAll({
    where: { companyId: actor.companyId },
    include: [
      { model: Contact, attributes: ["id", "name", "number", "urlPicture", "companyId"] },
      { model: User, attributes: ["id", "name"] },
      { model: Deal, attributes: ["id", "title"] }
    ],
    order: [["updatedAt", "DESC"]],
    limit: 500
  });
  return rows.map(p => ({
    id: p.id,
    title: p.title,
    content: p.content,
    amount: Number(p.amount),
    status: p.status,
    sentVia: p.sentVia,
    sentAt: p.sentAt,
    decidedAt: p.decidedAt,
    createdAt: p.createdAt,
    contact: p.contact && { id: p.contact.id, name: p.contact.name, number: p.contact.number },
    deal: p.deal && { id: p.deal.id, title: p.deal.title },
    owner: p.user && { id: p.user.id, name: p.user.name }
  }));
};

export const create = async (actor: Actor, body: unknown) => {
  const data = await validate(schema, body);
  await checkLinks(actor.companyId, data.contactId, data.dealId);
  const proposal = await Proposal.create({
    ...data,
    companyId: actor.companyId,
    userId: actor.id,
    status: "draft"
  } as any);
  return { id: proposal.id };
};

export const update = async (actor: Actor, id: number, body: unknown) => {
  const data = await validate(schema, body);
  const proposal = await findOwned(actor, id);
  if (proposal.status !== "draft") throw new AppError("Só rascunhos podem ser editados", 409);
  await checkLinks(actor.companyId, data.contactId, data.dealId);
  await transition(proposal, "draft", { ...data, dealId: data.dealId || null });
  return { id: proposal.id };
};

export const duplicate = async (actor: Actor, id: number) => {
  const source = await find(actor, id);
  const copy = await Proposal.create({
    companyId: actor.companyId,
    contactId: source.contactId,
    dealId: source.dealId,
    userId: actor.id,
    title: `${source.title} (cópia)`.slice(0, 120),
    content: source.content,
    amount: source.amount,
    status: "draft"
  } as any);
  return { id: copy.id };
};

export const remove = async (actor: Actor, id: number) => {
  const proposal = await findOwned(actor, id);
  if (!["draft", "rejected"].includes(proposal.status)) {
    throw new AppError("Propostas enviadas ou aceitas não podem ser apagadas", 409);
  }
  await proposal.destroy();
};

const money = (value: number) =>
  Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Envia o texto na conversa já aberta do contato. Nunca cria atendimento por conta própria. */
export const send = async (actor: Actor, id: number) => {
  const proposal = await findOwned(actor, id);
  if (proposal.status !== "draft") throw new AppError("Esta proposta já saiu do rascunho", 409);

  const found = await Ticket.findOne({
    where: {
      companyId: actor.companyId,
      contactId: proposal.contactId,
      status: { [Op.in]: ["open", "pending"] },
      isGroup: false,
      channel: "whatsapp",
      ...(actor.isAdmin ? {} : { [Op.or]: [{ userId: actor.id }, { userId: null }] })
    },
    order: [["updatedAt", "DESC"]]
  });
  if (!found) {
    throw new AppError(
      "Não há conversa de WhatsApp aberta com este contato. Abra o atendimento e tente de novo.",
      400
    );
  }
  const ticket = await ShowTicketService(found.id, actor.companyId);
  if (!ticket.whatsappId) throw new AppError("A conversa não tem conexão de WhatsApp", 400);

  await transition(proposal, "draft", { status: "sent", sentVia: "whatsapp", sentAt: new Date() });
  try {
    const total = Number(proposal.amount) > 0 ? `\n\n*Valor:* ${money(proposal.amount)}` : "";
    await SendWhatsAppMessage({ body: `*${proposal.title}*\n\n${proposal.content}${total}`, ticket });
  } catch (err) {
    // O objeto em memória ainda está como rascunho e ignoraria o save: desfazer direto no banco.
    await transition(proposal, "sent", { status: "draft", sentVia: null, sentAt: null });
    throw new AppError("Não foi possível enviar. Verifique a conexão do WhatsApp.", 502);
  }
  return { id: proposal.id };
};

export const setStatus = async (actor: Actor, id: number, body: unknown) => {
  const { status, moveDealToWon } = await validate(
    Yup.object().shape({
      status: Yup.string().oneOf(["sent", "accepted", "rejected", "draft"]).required(),
      moveDealToWon: Yup.boolean()
    }),
    body
  );
  const proposal = await findOwned(actor, id);
  const allowed: Record<string, string[]> = {
    draft: ["sent"],
    sent: ["accepted", "rejected"],
    rejected: ["draft"]
  };
  if (!allowed[proposal.status]?.includes(status)) {
    throw new AppError("Mudança de estado não permitida", 409);
  }

  const values: Record<string, unknown> = { status };
  // "sent" por aqui registra um envio feito fora do chat (PDF, e-mail, em mãos).
  if (status === "sent") Object.assign(values, { sentVia: "manual", sentAt: new Date() });
  if (status === "draft") Object.assign(values, { sentVia: null, sentAt: null, decidedAt: null });
  if (["accepted", "rejected"].includes(status)) values.decidedAt = new Date();
  await transition(proposal, proposal.status, values);

  if (status === "accepted" && moveDealToWon && proposal.dealId) {
    const won = await FunnelStage.findOne({
      where: { companyId: actor.companyId, kind: "won" },
      order: [["position", "ASC"]]
    });
    if (won) await moveDeal(actor, proposal.dealId, { stageId: won.id });
  }
  return { id: proposal.id };
};
