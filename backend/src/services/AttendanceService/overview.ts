// Dados do painel que já existem no banco: atividade recente e marcas deixadas pelo agente N1.
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import N1Agent from "../../models/N1Agent";
import Queue from "../../models/Queue";
import Ticket from "../../models/Ticket";
import User from "../../models/User";

export const overview = async (userId: number | string, companyId: number) => {
  const user = await User.findOne({ where: { id: userId, companyId } });
  // Mesma regra da tela: admin ou atendente com o painel liberado.
  if (!user || (user.profile !== "admin" && user.showDashboard !== "enabled")) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const [agent, active, handedOff, tickets] = await Promise.all([
    N1Agent.findOne({ where: { companyId } }),
    Ticket.count({ where: { companyId, n1Status: "active" } }),
    Ticket.count({ where: { companyId, n1Status: "handed_off" } }),
    Ticket.findAll({
      where: { companyId },
      attributes: ["id", "uuid", "status", "updatedAt"],
      include: [
        { model: Contact, attributes: ["id", "name", "companyId"] },
        { model: User, attributes: ["id", "name"] },
        { model: Queue, attributes: ["id", "name"] }
      ],
      order: [["updatedAt", "DESC"]],
      limit: 8
    })
  ]);

  return {
    ai: {
      enabled: Boolean(agent?.enabled),
      configured: Boolean(agent?.apiKey),
      active,
      handedOff
    },
    recent: tickets.map(ticket => ({
      id: ticket.id,
      uuid: ticket.uuid,
      status: ticket.status,
      at: ticket.updatedAt,
      contactName: ticket.contact?.name || "Sem contato",
      userName: ticket.user?.name || null,
      queueName: ticket.queue?.name || null
    }))
  };
};
