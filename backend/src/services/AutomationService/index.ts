// Resumo das automações que já existem. Só leitura: nada aqui liga, desliga ou executa.
// Devolve apenas se algo está configurado, nunca textos de mensagem nem chaves.
import { Op } from "sequelize";
import BirthdaySettings from "../../models/BirthdaySettings";
import Campaign from "../../models/Campaign";
import Chatbot from "../../models/Chatbot";
import CompaniesSettings from "../../models/CompaniesSettings";
import { FlowBuilderModel } from "../../models/FlowBuilder";
import { FlowCampaignModel as FlowCampaign } from "../../models/FlowCampaign";
import N1Agent from "../../models/N1Agent";
import Prompt from "../../models/Prompt";
import Queue from "../../models/Queue";
import QueueIntegrations from "../../models/QueueIntegrations";
import Schedule from "../../models/Schedule";
import Whatsapp from "../../models/Whatsapp";

const filled = (value: unknown): boolean =>
  typeof value === "string" ? value.trim().length > 0 : Boolean(value);

export const overview = async (companyId: number) => {
  const [settings, connections, queues, agent, birthday] = await Promise.all([
    CompaniesSettings.findOne({ where: { companyId } }),
    Whatsapp.findAll({ where: { companyId }, order: [["name", "ASC"]] }),
    Queue.findAll({ where: { companyId }, order: [["name", "ASC"]] }),
    N1Agent.findOne({ where: { companyId } }),
    BirthdaySettings.findOne({ where: { companyId } })
  ]);

  const menuOptions = await Promise.all(
    queues.map(queue => Chatbot.count({ where: { queueId: queue.id, chatbotId: null } }))
  );

  const [flows, activeFlows, phrases, activePhrases, campaigns, schedules, prompts, integrations] =
    await Promise.all([
      FlowBuilderModel.count({ where: { company_id: companyId } }),
      FlowBuilderModel.count({ where: { company_id: companyId, active: true } }),
      FlowCampaign.count({ where: { companyId } }),
      FlowCampaign.count({ where: { companyId, status: true } }),
      Campaign.count({ where: { companyId, status: { [Op.in]: ["PROGRAMADA", "EM_ANDAMENTO"] } } }),
      Schedule.count({ where: { companyId, sentAt: null, status: { [Op.in]: ["PENDENTE", "AGENDADA"] } } }),
      Prompt.count({ where: { companyId } }),
      QueueIntegrations.count({ where: { companyId } })
    ]);

  const agentOn = Boolean(agent?.enabled);
  const agentConnections: number[] = (agentOn && agent.whatsappIds) || [];

  return {
    scheduleType: settings?.scheduleType || "disabled",
    connections: connections.map(c => ({
      id: c.id,
      name: c.name,
      status: c.status,
      n1: agentConnections.includes(c.id),
      welcomeFlow: filled(c.flowIdWelcome),
      noPhraseFlow: filled(c.flowIdNotPhrase),
      greeting: filled(c.greetingMessage),
      outOfHours: filled(c.outOfHoursMessage),
      farewell: filled(c.farewellMessage),
      rating: filled(c.ratingMessage),
      inactivity: filled(c.inactiveMessage),
      vacation: filled(c.collectiveVacationMessage),
      integration: filled(c.integrationId),
      prompt: filled(c.promptId)
    })),
    queues: queues.map((q, i) => ({
      id: q.id,
      name: q.name,
      color: q.color,
      greeting: filled(q.greetingMessage),
      outOfHours: filled(q.outOfHoursMessage),
      menuOptions: menuOptions[i],
      integration: filled(q.integrationId)
    })),
    flows: { total: flows, active: activeFlows },
    phrases: { total: phrases, active: activePhrases },
    campaigns,
    schedules,
    birthday: birthday && {
      contacts: Boolean(birthday.contactBirthdayEnabled),
      users: Boolean(birthday.userBirthdayEnabled)
    },
    agent: { enabled: agentOn, hasKey: filled(agent?.apiKey), connections: agentConnections.length },
    prompts,
    integrations
  };
};
