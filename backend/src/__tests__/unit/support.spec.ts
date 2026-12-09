const found: any = {};
const logs: string[] = [];

jest.mock("../../models/Ticket", () => ({
  findOne: async ({ where }: any) =>
    where.id === 5 && where.companyId === 1 ? found.ticket : null
}));
jest.mock("../../models/TicketFinalizationReason", () => ({
  findOne: async ({ where }: any) =>
    where.id === 3 && where.companyId === 1 ? { name: "Dúvida" } : null
}));
jest.mock("../../libs/socket", () => ({
  getIO: () => ({ of: () => ({ emit: () => {} }) })
}));
jest.mock("../../services/TicketServices/ShowTicketService", () => ({
  __esModule: true,
  default: async () => found.ticket
}));
jest.mock("../../services/TicketServices/CreateLogTicketService", () => ({
  __esModule: true,
  default: async ({ type }: any) => logs.push(type)
}));
jest.mock("../../services/AttendanceService/index", () => ({
  canSee: (viewer: any, userId: number | null) =>
    viewer.isAdmin || userId === viewer.id
}));

import { setSupport } from "../../services/AttendanceService/support";

const viewer = (over: object = {}) =>
  ({ id: 9, companyId: 1, isAdmin: false, ...over } as any);

describe("prioridade e situação da conversa", () => {
  beforeEach(() => {
    logs.length = 0;
    const ticket: any = {
      id: 5,
      userId: 9,
      queueId: null,
      status: "open",
      priority: "normal",
      supportStatus: null,
      categoryId: null
    };
    ticket.update = jest.fn(async (data: object) => Object.assign(ticket, data));
    found.ticket = ticket;
  });

  it("grava e registra no histórico", async () => {
    await setSupport(viewer(), 5, {
      priority: "high",
      supportStatus: "waiting_team"
    });
    expect(found.ticket.priority).toBe("high");
    expect(found.ticket.supportStatus).toBe("waiting_team");
    expect(logs).toEqual(["priority:high", "support:waiting_team"]);
  });

  it("não regrava o que não mudou", async () => {
    await setSupport(viewer(), 5, { priority: "normal", supportStatus: "" });
    expect(found.ticket.update).not.toHaveBeenCalled();
  });

  it("recusa valor desconhecido", async () => {
    await expect(
      setSupport(viewer(), 5, { priority: "urgente" })
    ).rejects.toMatchObject({ statusCode: 400 });
    await expect(
      setSupport(viewer(), 5, { supportStatus: "x" })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it("recusa conversa de outra pessoa ou empresa", async () => {
    await expect(
      setSupport(viewer({ id: 3 }), 5, { priority: "low" })
    ).rejects.toMatchObject({ statusCode: 404 });
    await expect(
      setSupport(viewer({ companyId: 2 }), 5, { priority: "low" })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it("aceita só categoria da própria empresa", async () => {
    await setSupport(viewer(), 5, { categoryId: 3 });
    expect(found.ticket.categoryId).toBe(3);
    expect(logs).toEqual(["category:Dúvida"]);
    await expect(
      setSupport(viewer(), 5, { categoryId: 99 })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it("não coloca situação em atendimento encerrado", async () => {
    found.ticket.status = "closed";
    await expect(
      setSupport(viewer(), 5, { supportStatus: "resolved" })
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
