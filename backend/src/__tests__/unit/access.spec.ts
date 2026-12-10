jest.mock("../../models/CompaniesSettings", () => ({
  rawAttributes: { id: {}, companyId: {}, userRating: {}, transferMessage: {} }
}));

import {
  assertCanEditUser,
  insideFolder,
  isSecretSetting,
  personalFieldsOnly,
  safeSegment
} from "../../helpers/access";
import { settingColumn } from "../../services/CompaniesSettings/settingColumn";

const agent = { id: 2, profile: "user" };
const admin = { id: 3, profile: "admin" };
const boss = { id: 1, profile: "admin", super: true };

describe("edição de usuários", () => {
  it("atendente edita só a si mesmo", () => {
    expect(() => assertCanEditUser(agent, agent)).not.toThrow();
    expect(() => assertCanEditUser(agent, admin)).toThrow();
  });

  it("admin edita a equipe, mas não o super", () => {
    expect(() => assertCanEditUser(admin, agent)).not.toThrow();
    expect(() => assertCanEditUser(admin, boss)).toThrow();
    expect(() => assertCanEditUser(boss, admin)).not.toThrow();
  });

  it("atendente não consegue se dar permissão", () => {
    const sent = { name: "Novo", profile: "admin", showDashboard: "enabled", queueIds: [1], super: true };
    expect(personalFieldsOnly(sent)).toEqual({ name: "Novo" });
  });
});

describe("configurações", () => {
  it("marca chaves de cobrança como secretas", () => {
    ["asaastoken", "mpaccesstoken", "stripeprivatekey", "efichavepix", "eficlientsecret", "eficlientid", "asaas", "_cert"]
      .forEach(key => expect(isSecretSetting(key)).toBe(true));
    ["userRating", "appName", "scheduleType", "campaignsEnabled", "primaryColorLight"]
      .forEach(key => expect(isSecretSetting(key)).toBe(false));
  });

  it("só aceita coluna declarada no modelo", () => {
    expect(settingColumn("userRating")).toBe("userRating");
    ['userRating"=\'x\' --', "companyId", "toString", "senha", undefined]
      .forEach(value => expect(() => settingColumn(value)).toThrow());
  });
});

describe("destino de upload", () => {
  it("recusa caminhos", () => {
    ["..", "../x", "a/b", "a\\b", ["flow"].toString() + "/.."].forEach(value =>
      expect(() => safeSegment(value)).toThrow()
    );
    expect(safeSegment("quickMessage")).toBe("quickMessage");
    expect(safeSegment(12)).toBe("12");
    expect(safeSegment(undefined)).toBe("");
  });

  it("confere que a pasta fica dentro da pública", () => {
    expect(insideFolder("/app/public", "/app/public/company1")).toBe(true);
    expect(insideFolder("/app/public", "/app/private")).toBe(false);
  });
});
