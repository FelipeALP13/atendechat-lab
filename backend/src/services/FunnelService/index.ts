// Funil de vendas. Conceito adaptado do ZapFlow OS (MIT), ver THIRD_PARTY_NOTICES.md.
// Toda consulta é filtrada pela empresa da sessão.
import { Op, Transaction } from "sequelize";
import * as Yup from "yup";
import AppError from "../../errors/AppError";
import Company from "../../models/Company";
import Contact from "../../models/Contact";
import Deal from "../../models/Deal";
import DealHistory from "../../models/DealHistory";
import FunnelStage from "../../models/FunnelStage";
import Ticket from "../../models/Ticket";
import User from "../../models/User";

export interface Actor {
  id: number;
  companyId: number;
  isAdmin: boolean;
}

const DEFAULT_STAGES = [
  ["Novo", "open"],
  ["Em análise", "open"],
  ["Proposta", "open"],
  ["Reunião", "open"],
  ["Fechado", "won"],
  ["Perdido", "lost"]
];

const dealSchema = Yup.object().shape({
  title: Yup.string().trim().min(2).max(120).required(),
  value: Yup.number().min(0).max(999999999).required(),
  notes: Yup.string().max(2000),
  contactId: Yup.number().integer().positive().required(),
  stageId: Yup.number().integer().positive().required()
});

const validate = async (schema: any, data: unknown): Promise<any> => {
  try {
    return await schema.validate(data, { stripUnknown: true });
  } catch (err: any) {
    throw new AppError(err.message, 400);
  }
};

const transaction = <T>(fn: (t: Transaction) => Promise<T>): Promise<T> =>
  Deal.sequelize.transaction(fn) as unknown as Promise<T>;

const findStage = async (id: number, companyId: number, t?: Transaction) => {
  const stage = await FunnelStage.findOne({ where: { id, companyId }, transaction: t });
  if (!stage) throw new AppError("Etapa não encontrada", 404);
  return stage;
};

const findDeal = async (id: number, companyId: number, t?: Transaction) => {
  const deal = await Deal.findOne({ where: { id, companyId }, transaction: t });
  if (!deal) throw new AppError("Negócio não encontrado", 404);
  return deal;
};

export const listStages = async (companyId: number): Promise<FunnelStage[]> =>
  transaction(async t => {
    // Trava a empresa para dois acessos simultâneos não criarem as etapas em dobro.
    await Company.findByPk(companyId, { transaction: t, lock: t.LOCK.UPDATE });
    const where = { companyId };
    const count = await FunnelStage.count({ where, transaction: t });
    if (!count) {
      await FunnelStage.bulkCreate(
        DEFAULT_STAGES.map(([name, kind], position) => ({ companyId, name, kind, position })) as any,
        { transaction: t }
      );
    }
    return FunnelStage.findAll({ where, order: [["position", "ASC"], ["id", "ASC"]], transaction: t });
  });

export const getBoard = async (actor: Actor) => {
  const { companyId } = actor;
  const stages = await listStages(companyId);
  const deals = await Deal.findAll({
    where: { companyId },
    include: [
      { model: Contact, attributes: ["id", "name", "urlPicture", "companyId"] },
      { model: User, attributes: ["id", "name"] }
    ],
    order: [["position", "ASC"], ["updatedAt", "DESC"]]
  });

  const tickets = deals.length
    ? await Ticket.findAll({
        where: {
          companyId,
          contactId: { [Op.in]: deals.map(d => d.contactId) },
          // Atendente só recebe link das próprias conversas ou das sem responsável.
          ...(actor.isAdmin ? {} : { [Op.or]: [{ userId: actor.id }, { userId: null }] })
        },
        attributes: ["uuid", "contactId"],
        order: [["updatedAt", "DESC"]]
      })
    : [];
  const ticketByContact = new Map<number, string>();
  tickets.forEach(ticket => {
    if (!ticketByContact.has(ticket.contactId)) ticketByContact.set(ticket.contactId, ticket.uuid);
  });

  return {
    stages: stages.map(({ id, name, kind }) => ({ id, name, kind })),
    deals: deals.map(deal => ({
      id: deal.id,
      title: deal.title,
      value: Number(deal.value),
      notes: deal.notes,
      stageId: deal.stageId,
      position: deal.position,
      updatedAt: deal.updatedAt,
      contact: deal.contact && {
        id: deal.contact.id,
        name: deal.contact.name,
        urlPicture: deal.contact.urlPicture
      },
      owner: deal.user && { id: deal.user.id, name: deal.user.name },
      ticketUuid: ticketByContact.get(deal.contactId) || null
    }))
  };
};

export const createDeal = async (actor: Actor, body: unknown) => {
  const data = await validate(dealSchema, body);
  const { companyId } = actor;
  const contact = await Contact.findOne({ where: { id: data.contactId, companyId } });
  if (!contact) throw new AppError("Contato não encontrado", 404);

  return transaction(async t => {
    const stage = await findStage(data.stageId, companyId, t);
    const position = await Deal.count({ where: { companyId, stageId: stage.id }, transaction: t });
    const deal = await Deal.create(
      {
        ...data,
        companyId,
        userId: actor.id,
        position,
        closedAt: stage.kind === "open" ? null : new Date()
      } as any,
      { transaction: t }
    );
    await DealHistory.create(
      { companyId, dealId: deal.id, userId: actor.id, toStage: stage.name } as any,
      { transaction: t }
    );
    return { id: deal.id };
  });
};

export const updateDeal = async (actor: Actor, id: number, body: unknown) => {
  const data = await validate(dealSchema.pick(["title", "value", "notes"]), body);
  const deal = await findDeal(id, actor.companyId);
  await deal.update(data);
  return { id: deal.id };
};

export const moveDeal = async (actor: Actor, id: number, body: unknown) => {
  const { stageId, position } = await validate(
    Yup.object().shape({
      stageId: Yup.number().integer().positive().required(),
      position: Yup.number().integer().min(0)
    }),
    body
  );
  const { companyId } = actor;

  return transaction(async t => {
    await Company.findByPk(companyId, { transaction: t, lock: t.LOCK.UPDATE });
    const deal = await findDeal(id, companyId, t);
    const target = await findStage(stageId, companyId, t);
    const origin = await findStage(deal.stageId, companyId, t);

    const siblings = await Deal.findAll({
      where: { companyId, stageId: target.id, id: { [Op.ne]: deal.id } },
      order: [["position", "ASC"], ["updatedAt", "DESC"]],
      transaction: t
    });
    const index = Math.min(position ?? siblings.length, siblings.length);
    siblings.splice(index, 0, deal);

    const changed = origin.id !== target.id;
    if (changed) {
      await deal.update(
        { stageId: target.id, closedAt: target.kind === "open" ? null : new Date() },
        { transaction: t }
      );
      await DealHistory.create(
        { companyId, dealId: deal.id, userId: actor.id, fromStage: origin.name, toStage: target.name } as any,
        { transaction: t }
      );
    }
    for (let i = 0; i < siblings.length; i += 1) {
      if (siblings[i].position !== i) {
        await siblings[i].update({ position: i }, { transaction: t, silent: true });
      }
    }
    return { id: deal.id };
  });
};

export const deleteDeal = async (actor: Actor, id: number) => {
  const deal = await findDeal(id, actor.companyId);
  if (!actor.isAdmin && deal.userId !== actor.id) {
    throw new AppError("Só o responsável ou um administrador pode excluir", 403);
  }
  await deal.destroy();
};

export const dealHistory = async (actor: Actor, id: number) => {
  await findDeal(id, actor.companyId);
  const rows = await DealHistory.findAll({
    where: { dealId: id, companyId: actor.companyId },
    include: [{ model: User, attributes: ["id", "name"] }],
    order: [["createdAt", "DESC"], ["id", "DESC"]],
    limit: 50
  });
  return rows.map(r => ({
    id: r.id,
    fromStage: r.fromStage,
    toStage: r.toStage,
    userName: r.user?.name || null,
    createdAt: r.createdAt
  }));
};

export const saveStages = async (actor: Actor, body: unknown) => {
  if (!actor.isAdmin) throw new AppError("Apenas administradores", 403);
  const { stages } = await validate(
    Yup.object().shape({
      stages: Yup.array()
        .min(2)
        .max(10)
        .required()
        .of(
          Yup.object().shape({
            id: Yup.number().integer().positive(),
            name: Yup.string().trim().min(2).max(40).required(),
            kind: Yup.string().oneOf(["open", "won", "lost"]).required()
          })
        )
    }),
    body
  );
  const names = stages.map((s: any) => s.name.toLowerCase());
  if (new Set(names).size !== names.length) throw new AppError("Há etapas com o mesmo nome", 400);
  const { companyId } = actor;

  await transaction(async t => {
    await Company.findByPk(companyId, { transaction: t, lock: t.LOCK.UPDATE });
    const current = await FunnelStage.findAll({ where: { companyId }, transaction: t });
    const kept = new Set(stages.map((s: any) => s.id).filter(Boolean));

    for (const stage of current) {
      if (!kept.has(stage.id)) {
        const used = await Deal.count({ where: { companyId, stageId: stage.id }, transaction: t });
        if (used) throw new AppError(`Mova os negócios de "${stage.name}" antes de removê-la`, 400);
        await stage.destroy({ transaction: t });
      }
    }
    for (let position = 0; position < stages.length; position += 1) {
      const { id, name, kind } = stages[position];
      if (id) {
        const stage = await findStage(id, companyId, t);
        await stage.update({ name, kind, position }, { transaction: t });
      } else {
        await FunnelStage.create({ companyId, name, kind, position } as any, { transaction: t });
      }
    }
  });
};
