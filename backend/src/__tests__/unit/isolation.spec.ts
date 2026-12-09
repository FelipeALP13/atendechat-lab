const records: Record<string, any> = {};
const users: Record<number, any> = {
  1: { id: 1, profile: "admin" },
  2: { id: 2, profile: "user", showCampaign: "enabled" },
  3: { id: 3, profile: "admin", super: true }
};

const fake = (name: string) => ({
  findOne: async ({ where }: any) =>
    records[`${name}:${where.id ?? where.uuid}`] || null,
  findByPk: async (id: number) =>
    name === "User" ? users[id] : records[`${name}:${id}`] || null
});

jest.mock("../../models/Campaign", () => fake("Campaign"));
jest.mock("../../models/Chat", () => fake("Chat"));
jest.mock("../../models/ChatMessage", () => fake("ChatMessage"));
jest.mock("../../models/Chatbot", () => fake("Chatbot"));
jest.mock("../../models/Contact", () => fake("Contact"));
jest.mock("../../models/ContactList", () => fake("ContactList"));
jest.mock("../../models/ContactListItem", () => fake("ContactListItem"));
jest.mock("../../models/Files", () => fake("Files"));
jest.mock("../../models/FlowBuilder", () => ({
  FlowBuilderModel: fake("Flow")
}));
jest.mock("../../models/FlowCampaign", () => ({
  FlowCampaignModel: fake("FlowCampaign")
}));
jest.mock("../../models/Message", () => fake("Message"));
jest.mock("../../models/Queue", () => fake("Queue"));
jest.mock("../../models/QueueIntegrations", () => fake("QueueIntegrations"));
jest.mock("../../models/QueueOption", () => fake("QueueOption"));
jest.mock("../../models/QuickMessage", () => fake("QuickMessage"));
jest.mock("../../models/Schedule", () => fake("Schedule"));
jest.mock("../../models/ScheduledMessages", () => fake("ScheduledMessages"));
jest.mock("../../models/Tag", () => fake("Tag"));
jest.mock("../../models/Ticket", () => fake("Ticket"));
jest.mock("../../models/TicketNote", () => fake("TicketNote"));
jest.mock("../../models/User", () => fake("User"));
jest.mock("../../models/Whatsapp", () => fake("Whatsapp"));

import { ownCompany, owns, requireAny } from "../../middleware/sameCompany";
import requirePermission from "../../middleware/requirePermission";

records["Campaign:10"] = { companyId: 1 };
records["Campaign:20"] = { companyId: 2 };
records["Queue:5"] = { companyId: 2 };
records["Chatbot:7"] = { queueId: null, chatbotId: 8 };
records["Chatbot:8"] = { queueId: 5 };

const run = async (guard: any, req: any, userId = 1, companyId = 1) => {
  const next = jest.fn();
  await guard(
    { params: {}, query: {}, body: {}, ...req, user: { id: userId, companyId } },
    {},
    next
  );
  return next.mock.calls.length === 1;
};

describe("isolamento entre empresas", () => {
  it("libera o registro da própria empresa", async () => {
    await expect(
      run(owns("campaign"), { params: { id: "10" } })
    ).resolves.toBe(true);
  });

  it("recusa registro de outra empresa, inexistente ou malformado", async () => {
    for (const id of ["20", "99", "10 or 1=1"]) {
      await expect(
        run(owns("campaign"), { params: { id } })
      ).rejects.toMatchObject({ statusCode: 404 });
    }
  });

  it("sobe a árvore do chatbot até achar a fila", async () => {
    const req = { params: { id: "7" } };
    await expect(run(owns("chatbot"), req)).rejects.toBeTruthy();
    await expect(run(owns("chatbot"), req, 1, 2)).resolves.toBe(true);
  });

  it("super passa só onde a rota permite", async () => {
    const req = { params: { id: "20" } };
    await expect(run(owns("campaign"), req, 3)).rejects.toBeTruthy();
    await expect(
      run(owns("campaign", "params.id", true), req, 3)
    ).resolves.toBe(true);
  });

  it("não aceita lista sem filtro", () => {
    expect(() =>
      requireAny("queueId")({ query: {} } as any, {} as any, jest.fn())
    ).toThrow();
  });

  it("troca o companyId enviado pelo da sessão", async () => {
    const req: any = {
      query: { companyId: "2" },
      body: { companyId: 2 },
      user: { id: 1, companyId: 1 }
    };
    await ownCompany(req, {} as any, jest.fn());
    expect(req.query.companyId).toBe("1");
    expect(req.body.companyId).toBe(1);
  });
});

describe("permissão por perfil", () => {
  it("atendente só entra com a permissão marcada", async () => {
    await expect(
      run(requirePermission("showCampaign"), {}, 2)
    ).resolves.toBe(true);
    await expect(
      run(requirePermission("showFlow"), {}, 2)
    ).rejects.toMatchObject({ statusCode: 403 });
    await expect(run(requirePermission(), {}, 2)).rejects.toBeTruthy();
    await expect(run(requirePermission(), {}, 1)).resolves.toBe(true);
  });
});
