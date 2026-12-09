const found: any = {};
const emitted = jest.fn();

jest.mock("../../models/Message", () => ({
  upsert: async () => {},
  findOne: async () => found.message
}));
["Contact", "Queue", "Tag", "Ticket", "User", "Whatsapp"].forEach(name =>
  jest.mock(`../../models/${name}`, () => ({}))
);
jest.mock("../../libs/socket", () => ({
  getIO: () => ({ of: () => ({ emit: () => {} }) })
}));
jest.mock("../../helpers/ForwardToZapflow", () => ({
  __esModule: true,
  default: () => {}
}));
jest.mock("../../services/TicketServices/EmitTicketUpdate", () => ({
  __esModule: true,
  default: async (id: number) => emitted(id)
}));

import CreateMessageService from "../../services/MessageServices/CreateMessageService";

const receive = (supportStatus: string | null, extra: object = {}) => {
  const ticket: any = { id: 5, queueId: null, supportStatus };
  ticket.update = jest.fn(async (data: object) => Object.assign(ticket, data));
  found.message = {
    fromMe: false,
    isPrivate: false,
    queueId: null,
    ticket,
    update: async () => {},
    ...extra
  };
  return CreateMessageService({
    messageData: { wid: "w", ticketId: 5, body: "oi" },
    companyId: 1
  }).then(() => ticket);
};

describe("situação ao chegar mensagem", () => {
  beforeEach(() => emitted.mockClear());

  it("resposta do cliente desfaz aguardando cliente e resolvido", async () => {
    expect((await receive("waiting_customer")).supportStatus).toBeNull();
    expect((await receive("resolved")).supportStatus).toBeNull();
    expect(emitted).toHaveBeenCalledTimes(2);
  });

  it("mantém aguardando equipe técnica", async () => {
    expect((await receive("waiting_team")).supportStatus).toBe("waiting_team");
  });

  it("mensagem da equipe e nota interna não mudam nada", async () => {
    const mine = await receive("waiting_customer", { fromMe: true });
    const note = await receive("waiting_customer", { isPrivate: true });
    expect(mine.supportStatus).toBe("waiting_customer");
    expect(note.supportStatus).toBe("waiting_customer");
    expect(emitted).not.toHaveBeenCalled();
  });
});
