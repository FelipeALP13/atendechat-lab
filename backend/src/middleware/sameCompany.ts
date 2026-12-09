// Isolamento entre empresas: confere na rota que o registro pedido pelo id é da
// empresa de quem está logado, antes de o serviço ler ou alterar.
import { Request, Response, NextFunction } from "express";
import AppError from "../errors/AppError";
import Campaign from "../models/Campaign";
import Chat from "../models/Chat";
import ChatMessage from "../models/ChatMessage";
import Chatbot from "../models/Chatbot";
import Contact from "../models/Contact";
import ContactList from "../models/ContactList";
import ContactListItem from "../models/ContactListItem";
import Files from "../models/Files";
import { FlowBuilderModel } from "../models/FlowBuilder";
import { FlowCampaignModel } from "../models/FlowCampaign";
import Message from "../models/Message";
import Queue from "../models/Queue";
import QueueIntegrations from "../models/QueueIntegrations";
import QueueOption from "../models/QueueOption";
import QuickMessage from "../models/QuickMessage";
import Schedule from "../models/Schedule";
import ScheduledMessages from "../models/ScheduledMessages";
import Tag from "../models/Tag";
import Ticket from "../models/Ticket";
import TicketNote from "../models/TicketNote";
import User from "../models/User";
import Whatsapp from "../models/Whatsapp";

type Owner = (record: any) => Promise<number | undefined>;

interface Rule {
  model: any;
  /** Coluna usada na busca; por padrão, o id. */
  key?: string;
  /** Como descobrir a empresa quando a tabela não tem companyId. */
  owner?: Owner;
}

const column =
  (name: string): Owner =>
  async record =>
    record[name];

const through =
  (model: any, foreignKey: string): Owner =>
  async record =>
    record[foreignKey]
      ? ((await model.findByPk(record[foreignKey])) as any)?.companyId
      : undefined;

/** Opções do chatbot formam uma árvore; a fila pode estar só em um ancestral. */
const chatbotOwner: Owner = async record => {
  let current = record;
  for (let depth = 0; current && depth < 30; depth += 1) {
    if (current.queueId) return through(Queue, "queueId")(current);
    current = current.chatbotId
      ? await Chatbot.findByPk(current.chatbotId)
      : null;
  }
  return undefined;
};

const RULES = {
  campaign: { model: Campaign },
  chat: { model: Chat },
  chatUuid: { model: Chat, key: "uuid" },
  chatMessage: { model: ChatMessage },
  chatbot: { model: Chatbot, owner: chatbotOwner },
  contact: { model: Contact },
  contactList: { model: ContactList },
  contactListItem: { model: ContactListItem },
  files: { model: Files },
  flow: { model: FlowBuilderModel, owner: column("company_id") },
  flowCampaign: { model: FlowCampaignModel },
  message: { model: Message },
  queue: { model: Queue },
  queueIntegration: { model: QueueIntegrations },
  queueOption: { model: QueueOption, owner: through(Queue, "queueId") },
  quickMessage: { model: QuickMessage },
  schedule: { model: Schedule },
  scheduledMessage: { model: ScheduledMessages },
  tag: { model: Tag },
  ticket: { model: Ticket },
  ticketNote: { model: TicketNote, owner: through(Ticket, "ticketId") },
  whatsapp: { model: Whatsapp }
};

export type Resource = keyof typeof RULES;

const empty = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === "" ||
  value === "null" ||
  value === "undefined" ||
  value === 0 ||
  value === "0";

/**
 * `source` é "params.id", "body.queueId" ou "query.ticketId". Vazio no corpo ou na busca passa:
 * a obrigatoriedade continua sendo regra do controller. `superPasses` é para as
 * telas em que o super administra conexões de outras empresas.
 */
export const owns =
  (resource: Resource, source = "params.id", superPasses = false) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const [place, field] = source.split(".");
    const value = (req as any)[place]?.[field];
    if (place !== "params" && empty(value)) {
      next();
      return;
    }

    const rule: Rule = RULES[resource];
    const key = rule.key || "id";
    const valid =
      !Array.isArray(value) &&
      typeof value !== "object" &&
      (key !== "id" || resource === "message" || /^\d+$/.test(String(value)));

    const record = valid
      ? await rule.model.findOne({ where: { [key]: value } })
      : null;
    const companyId = record
      ? await (rule.owner || column("companyId"))(record)
      : undefined;

    const passes =
      superPasses && Boolean((await User.findByPk(req.user.id))?.super);

    if (!passes && Number(companyId) !== Number(req.user.companyId)) {
      throw new AppError("ERR_NOT_FOUND", 404);
    }

    next();
  };

/** Pelo menos um dos filtros precisa vir; sem isso a lista traria tudo. */
export const requireAny =
  (...fields: string[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (fields.every(field => empty(req.query[field]))) {
      throw new AppError("ERR_NO_PERMISSION", 403);
    }
    next();
  };

/** Troca o companyId enviado pelo cliente pelo da sessão. Só o super escolhe outra. */
export const ownCompany = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const user = await User.findByPk(req.user.id);

  if (!user?.super) {
    if (req.query?.companyId !== undefined) {
      req.query.companyId = String(req.user.companyId);
    }
    if (req.body?.companyId !== undefined) {
      req.body.companyId = req.user.companyId;
    }
  }

  next();
};
