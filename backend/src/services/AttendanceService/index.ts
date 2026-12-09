// Apoio ao atendimento: conversas sem resposta, sugestão por IA e histórico do contato.
import { QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import Deal from "../../models/Deal";
import FunnelStage from "../../models/FunnelStage";
import N1Agent from "../../models/N1Agent";
import Queue from "../../models/Queue";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import logger from "../../utils/logger";
import { recentTextMessages } from "../IntegrationsServices/aiShared";
import { claudeFor, configOf } from "../N1AgentService/n1Service";
import { runN1Turn } from "../N1AgentService/n1Core";
import { salesEnabled } from "../../helpers/salesEnabled";

export interface Viewer {
  id: number;
  isAdmin: boolean;
  showContacts: boolean;
  queueIds: number[];
  companyId: number;
}

export const viewerOf = async (userId: number | string, companyId: number): Promise<Viewer> => {
  const user = await User.findOne({
    where: { id: userId, companyId },
    include: [{ model: Queue, as: "queues", attributes: ["id"] }]
  });
  if (!user) throw new AppError("ERR_NO_PERMISSION", 403);
  return {
    id: user.id,
    companyId,
    isAdmin: user.profile === "admin",
    showContacts: user.showContacts === "enabled",
    queueIds: (user.queues || []).map(q => q.id)
  };
};

/** Administrador vê tudo; atendente vê as próprias conversas e as sem responsável das suas filas. */
export const canSee = (viewer: Viewer, userId: number | null, queueId: number | null): boolean =>
  viewer.isAdmin ||
  userId === viewer.id ||
  (!userId && (!queueId || viewer.queueIds.includes(queueId)));

/** Atendimentos ativos cuja última mensagem visível ao cliente foi dele. */
export const listAwaiting = async (viewer: Viewer) => {
  const rows: any[] = await sequelize.query(
    `SELECT t.id, t.uuid, t.status, t."userId", t."queueId", c.name AS "contactName", m."createdAt" AS since
       FROM "Tickets" t
       JOIN "Contacts" c ON c.id = t."contactId"
       JOIN LATERAL (
         SELECT "fromMe", "createdAt" FROM "Messages"
          WHERE "ticketId" = t.id AND "isPrivate" IS NOT TRUE
          ORDER BY "createdAt" DESC, id DESC LIMIT 1
       ) m ON TRUE
      WHERE t."companyId" = :companyId
        AND t.status IN ('open', 'pending')
        AND t."isGroup" IS NOT TRUE
        AND m."fromMe" IS FALSE
      ORDER BY m."createdAt" ASC
      LIMIT 500`,
    { replacements: { companyId: viewer.companyId }, type: QueryTypes.SELECT }
  );
  return rows
    .filter(r => canSee(viewer, r.userId, r.queueId))
    .map(({ id, uuid, status, contactName, since }) => ({ id, uuid, status, contactName, since }));
};

/** Rascunho de resposta com o mesmo Claude do agente N1. Nada é enviado ao cliente. */
export const suggestReply = async (viewer: Viewer, ticketId: number) => {
  const ticket = await Ticket.findOne({
    where: { id: ticketId, companyId: viewer.companyId },
    include: [{ model: Contact, attributes: ["id", "name"] }]
  });
  if (!ticket || !canSee(viewer, ticket.userId, ticket.queueId)) {
    throw new AppError("Atendimento não encontrado", 404);
  }
  const agent = await N1Agent.findOne({ where: { companyId: viewer.companyId } });
  if (!agent?.apiKey) {
    throw new AppError("Sugestão por IA pendente: um administrador precisa salvar a chave em Agente N1.", 400);
  }

  const history = await recentTextMessages(ticket.id, 30);
  const conversation = history
    .map(m => ({ fromCustomer: !m.fromMe, text: String(m.body || "").replace(/^‎\s*/, "") }))
    .filter(line => line.text.trim());
  if (!conversation.length || !conversation[conversation.length - 1].fromCustomer) {
    throw new AppError("Só há sugestão quando a última mensagem de texto é do cliente.", 400);
  }

  try {
    const result = await runN1Turn({
      config: { ...configOf(agent), portalEnabled: false },
      conversation,
      customer: { name: ticket.contact?.name || "Cliente" },
      tools: {
        searchKnowledge: async () => [],
        openTicket: async () => {
          throw new Error("Sugestão não abre chamado");
        }
      },
      createMessage: claudeFor(agent)
    });
    return { reply: result.reply.trim(), handoffReason: result.handoff?.reason || null };
  } catch (error) {
    const status = (error as { status?: number })?.status;
    logger.warn(`[Sugestão] falha no ticket ${ticket.id}: ${status || "erro"}`);
    throw new AppError(
      status === 401 ? "A chave da Anthropic foi recusada." : status === 429 ? "Limite da Anthropic atingido. Tente em instantes." : "Não foi possível gerar a sugestão agora.",
      502
    );
  }
};

/** Linha do tempo do contato: atendimentos e negócios do funil. */
export const contactTimeline = async (viewer: Viewer, contactId: number) => {
  const contact = await Contact.findOne({ where: { id: contactId, companyId: viewer.companyId }, attributes: ["id"] });
  if (!contact) throw new AppError("Contato não encontrado", 404);

  const tickets = await Ticket.findAll({
    where: { companyId: viewer.companyId, contactId },
    include: [
      { model: User, attributes: ["id", "name"] },
      { model: Queue, attributes: ["id", "name"] }
    ],
    order: [["updatedAt", "DESC"]],
    limit: 30
  });
  const deals =
    salesEnabled() && (viewer.isAdmin || viewer.showContacts)
      ? await Deal.findAll({ where: { companyId: viewer.companyId, contactId }, order: [["updatedAt", "DESC"]] })
      : [];
  const stages = deals.length ? await FunnelStage.findAll({ where: { companyId: viewer.companyId } }) : [];
  const stageName = new Map(stages.map(s => [s.id, s.name]));

  return {
    tickets: tickets
      .filter(t => canSee(viewer, t.userId, t.queueId))
      .map(t => ({ id: t.id, uuid: t.uuid, status: t.status, createdAt: t.createdAt, userName: t.user?.name || null, queueName: t.queue?.name || null })),
    deals: deals.map(d => ({ id: d.id, title: d.title, value: Number(d.value), stage: stageName.get(d.stageId) || "" }))
  };
};
