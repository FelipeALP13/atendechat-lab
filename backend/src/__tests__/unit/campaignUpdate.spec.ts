const found: any = {};
const scheduled = jest.fn();

jest.mock("../../models/Campaign", () => ({
  findOne: async ({ where }: any) =>
    where.id === "7" && where.companyId === 1 ? found.record : null
}));
jest.mock("../../libs/socket", () => ({
  getIO: () => ({ of: () => ({ emit: () => {} }) })
}));
jest.mock("../../services/CampaignService/RecurrenceService", () => ({
  scheduleNextExecution: (id: number) => scheduled(id)
}));
[
  "ListService",
  "CreateService",
  "ShowService",
  "UpdateService",
  "DeleteService",
  "FindService",
  "ShippingService",
  "CampaignStatsService",
  "CancelService",
  "RestartService"
].forEach(name =>
  jest.mock(`../../services/CampaignService/${name}`, () => ({}))
);
[
  "ContactTag",
  "Ticket",
  "Contact",
  "ContactList",
  "ContactListItem"
].forEach(name => jest.mock(`../../models/${name}`, () => ({})));

import { update } from "../../controllers/CampaignController";

const record = (status: string) => {
  const campaign: any = { id: 7, status };
  campaign.update = jest.fn(async (data: object) =>
    Object.assign(campaign, data)
  );
  found.record = campaign;
  return campaign;
};

const edit = (extra: object = {}) => {
  const res: any = { status: () => res, json: (body: any) => body };
  return update(
    {
      params: { id: "7" },
      user: { companyId: 1 },
      body: {
        name: "Novo nome",
        confirmation: false,
        scheduledAt: "2027-01-10 09:00:00",
        whatsappId: 1,
        statusTicket: "closed",
        openTicket: "disabled",
        ...extra
      }
    } as any,
    res
  );
};

const recurring = {
  isRecurring: true,
  recurrenceType: "daily",
  recurrenceInterval: 1
};

describe("edição de campanha", () => {
  beforeEach(() => scheduled.mockClear());

  it("grava a campanha indicada na rota", async () => {
    const campaign = record("PROGRAMADA");
    await edit();
    expect(campaign.name).toBe("Novo nome");
    expect(campaign.status).toBe("PROGRAMADA");
  });

  it("campanha inativa com data passa a programada", async () => {
    const campaign = record("INATIVA");
    await edit();
    expect(campaign.status).toBe("PROGRAMADA");
  });

  it("não altera campanha em andamento ou finalizada", async () => {
    for (const status of ["EM_ANDAMENTO", "FINALIZADA"]) {
      const campaign = record(status);
      await expect(edit()).rejects.toBeTruthy();
      expect(campaign.update).not.toHaveBeenCalled();
    }
  });

  it("editar campanha cancelada não a reativa", async () => {
    const campaign = record("CANCELADA");
    await edit(recurring);
    expect(campaign.status).toBe("CANCELADA");
    expect(scheduled).not.toHaveBeenCalled();
  });

  it("recorrente programada recalcula a próxima execução", async () => {
    record("PROGRAMADA");
    await edit(recurring);
    expect(scheduled).toHaveBeenCalledWith(7);
  });
});
