// O cadastro público não pode criar usuário numa empresa que já existe.
jest.mock("axios", () => ({ get: jest.fn(), post: jest.fn() }));
jest.mock("../../libs/socket", () => ({ getIO: jest.fn() }));
jest.mock("../../libs/wbot", () => ({ getWbot: jest.fn() }));
jest.mock("../../helpers/CheckSettings", () => jest.fn(async () => "enabled"));
jest.mock("../../helpers/SendMail", () => ({ SendMail: jest.fn() }));
jest.mock("../../utils/useDate", () => ({ useDate: () => ({ dateToClient: (d: string) => d }) }));
jest.mock("../../services/UserServices/CreateUserService", () => jest.fn(async () => ({ id: 9 })));
jest.mock("../../services/UserServices/ListUsersService", () => jest.fn());
jest.mock("../../services/UserServices/UpdateUserService", () => jest.fn());
jest.mock("../../services/UserServices/ShowUserService", () => jest.fn());
jest.mock("../../services/UserServices/DeleteUserService", () => jest.fn());
jest.mock("../../services/UserServices/SimpleListService", () => jest.fn());
jest.mock("../../services/UserServices/ToggleChangeWidthService", () => jest.fn());
jest.mock("../../services/UserServices/APIShowEmailUserService", () => jest.fn());
jest.mock("../../services/UserServices/UpdateUserOnlineStatusService", () => jest.fn());
jest.mock("../../services/UserServices/GetOnlineUsersService", () => jest.fn());
jest.mock("../../services/CompanyService/CreateCompanyService", () => jest.fn(async () => ({ id: 50 })));
jest.mock("../../services/CompanyService/ShowCompanyService", () => jest.fn());
jest.mock("../../services/CompanyService/FindCompaniesWhatsappService", () => jest.fn());
jest.mock("../../models/User", () => ({ findByPk: jest.fn(), createInitialChat: jest.fn() }));
jest.mock("../../models/Chat", () => ({ findAll: jest.fn(async () => []) }));
jest.mock("../../models/ChatUser", () => ({}));
jest.mock("../../models/Plan", () => ({ findByPk: jest.fn(async () => ({ trial: false })) }));

import { store } from "../../controllers/UserController";
import { getIO } from "../../libs/socket";
import User from "../../models/User";
import CreateCompanyService from "../../services/CompanyService/CreateCompanyService";
import CreateUserService from "../../services/UserServices/CreateUserService";

const response = () => {
  const res: any = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
};

const body = {
  companyId: 1,
  profile: "admin",
  planId: 1,
  companyName: "Nova",
  name: "Alguém",
  email: "alguem@example.com",
  password: "senha-de-teste",
  document: "11111111111"
};

describe("criação de usuário e empresa", () => {
  beforeEach(() => {
    (getIO as jest.Mock).mockReturnValue({ of: () => ({ emit: jest.fn() }) });
  });

  it("cadastro público ignora o companyId enviado e cria empresa nova", async () => {
    await store({ path: "/signup", body } as any, response());
    expect(CreateUserService).not.toHaveBeenCalled();
    expect(CreateCompanyService).toHaveBeenCalled();
  });

  it("admin comum não cria usuário em outra empresa", async () => {
    (User as any).findByPk.mockResolvedValue({ super: false });
    await store({ path: "/users", user: { id: 3, companyId: 2, profile: "admin" }, body } as any, response());
    expect(CreateUserService).toHaveBeenCalledWith(expect.objectContaining({ companyId: 2 }));
  });

  it("super administrador continua escolhendo a empresa", async () => {
    (User as any).findByPk.mockResolvedValue({ super: true });
    await store({ path: "/users", user: { id: 1, companyId: 2, profile: "admin" }, body } as any, response());
    expect(CreateUserService).toHaveBeenCalledWith(expect.objectContaining({ companyId: 1 }));
  });
});
