const checkPassword = jest.fn(async (value: string) => value === "certa");

jest.mock("../../models/User", () => ({
  findOne: async () => ({
    id: 1,
    companyId: 1,
    startWork: "00:00",
    endWork: "23:59",
    checkPassword
  })
}));
jest.mock("../../models/Company", () => ({
  findByPk: async () => ({ update: async () => {} })
}));
["Queue", "Setting", "CompaniesSettings"].forEach(name =>
  jest.mock(`../../models/${name}`, () => ({}))
);
jest.mock("../../helpers/CreateTokens", () => ({
  createAccessToken: () => "acesso",
  createRefreshToken: () => "renovacao"
}));
jest.mock("../../helpers/SerializeUser", () => ({
  SerializeUser: async () => ({ id: 1 })
}));

import AuthUserService from "../../services/UserServices/AuthUserService";

const login = (password?: any) =>
  AuthUserService({ email: "pessoa@exemplo.test", password });

describe("login", () => {
  const original = process.env.MASTER_KEY;
  afterEach(() => {
    if (original === undefined) delete process.env.MASTER_KEY;
    else process.env.MASTER_KEY = original;
  });

  it("recusa pedido sem senha quando não há MASTER_KEY", async () => {
    delete process.env.MASTER_KEY;
    await expect(login(undefined)).rejects.toMatchObject({ statusCode: 401 });
    await expect(login("")).rejects.toMatchObject({ statusCode: 401 });
  });

  it("recusa senha vazia quando MASTER_KEY está vazia", async () => {
    process.env.MASTER_KEY = "";
    await expect(login("")).rejects.toMatchObject({ statusCode: 401 });
  });

  it("aceita a senha certa e recusa a errada", async () => {
    delete process.env.MASTER_KEY;
    await expect(login("certa")).resolves.toMatchObject({ token: "acesso" });
    await expect(login("errada")).rejects.toMatchObject({ statusCode: 401 });
  });

  it("mantém a MASTER_KEY quando configurada", async () => {
    process.env.MASTER_KEY = "chave-de-teste";
    await expect(login("chave-de-teste")).resolves.toMatchObject({
      token: "acesso"
    });
  });
});
