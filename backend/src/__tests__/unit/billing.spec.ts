// Nada aqui fala com provedor ou banco: tudo é simulado.
jest.mock("axios", () => ({ get: jest.fn() }));
jest.mock("stripe", () => jest.fn());
jest.mock("@sentry/node", () => ({ captureException: jest.fn() }));
jest.mock("../../utils/logger", () => ({ warn: jest.fn(), error: jest.fn() }));
jest.mock("../../libs/socket", () => ({ getIO: () => ({ emit: jest.fn() }) }));
jest.mock("../../models/Company", () => ({ findByPk: jest.fn() }));
jest.mock("../../models/Setting", () => ({ findOne: jest.fn() }));
jest.mock("../../models/Invoices", () => ({
  findByPk: jest.fn(),
  update: jest.fn(),
  sequelize: { transaction: (fn: any) => fn({ LOCK: { UPDATE: "UPDATE" } }) }
}));
jest.mock("../../services/WhatsappService/ListWhatsAppsService", () => jest.fn(async () => []));
jest.mock("../../services/WbotServices/StartWhatsAppSession", () => ({ StartWhatsAppSession: jest.fn() }));

import axios from "axios";
import Company from "../../models/Company";
import Invoices from "../../models/Invoices";
import Setting from "../../models/Setting";
import { invoiceIdFrom, settleInvoice } from "../../services/BillingService/settleInvoice";
import { verifyAsaas, verifyPix } from "../../services/BillingService/verifyPayment";

const get = (axios as any).get as jest.Mock;
const invoices = Invoices as any;
const companies = Company as any;
const settings = Setting as any;

const company = () => ({ id: 2, dueDate: "2026-01-10", update: jest.fn() });

describe("número da fatura", () => {
  it("aceita só o formato esperado", () => {
    expect(invoiceIdFrom("#Fatura:12")).toBe(12);
    expect(invoiceIdFrom("12")).toBe(12);
    expect(invoiceIdFrom("#Fatura:12 OR 1=1")).toBe(0);
    expect(invoiceIdFrom(undefined)).toBe(0);
  });
});

describe("baixa da fatura", () => {
  beforeEach(() => {
    invoices.findByPk.mockResolvedValue({ id: 7, companyId: 2, value: 100 });
    invoices.update.mockResolvedValue([1]);
  });

  it("estende 30 dias quando o valor confere", async () => {
    const found = company();
    companies.findByPk.mockResolvedValue(found);
    await expect(settleInvoice({ invoiceId: 7, amount: 100 })).resolves.toBe(true);
    expect(found.update).toHaveBeenCalledWith({ dueDate: "2026-02-09" }, expect.anything());
  });

  it("recusa valor menor que o devido", async () => {
    await expect(settleInvoice({ invoiceId: 7, amount: 11 })).resolves.toBe(false);
    expect(invoices.update).not.toHaveBeenCalled();
  });

  it("recusa valor ausente", async () => {
    await expect(settleInvoice({ invoiceId: 7, amount: NaN })).resolves.toBe(false);
  });

  it("aviso repetido não estende de novo", async () => {
    invoices.update.mockResolvedValue([0]);
    await expect(settleInvoice({ invoiceId: 7, amount: 100 })).resolves.toBe(false);
    expect(companies.findByPk).not.toHaveBeenCalled();
  });
});

describe("confirmação no provedor", () => {
  it("sem chave configurada não consulta nem aceita", async () => {
    settings.findOne.mockResolvedValue(null);
    await expect(verifyAsaas("pay_123")).resolves.toBeNull();
    expect(get).not.toHaveBeenCalled();
  });

  it("recusa identificador que mudaria o endereço consultado", async () => {
    settings.findOne.mockResolvedValue({ value: "chave-de-teste" });
    await expect(verifyAsaas("../customers")).resolves.toBeNull();
    expect(get).not.toHaveBeenCalled();
  });

  it("pagamento pendente não vale", async () => {
    settings.findOne.mockResolvedValue({ value: "chave-de-teste" });
    get.mockResolvedValue({ data: { status: "PENDING", value: 100, description: "#Fatura:7" } });
    await expect(verifyAsaas("pay_123")).resolves.toBeNull();
  });

  it("usa fatura e valor informados pelo provedor", async () => {
    settings.findOne.mockResolvedValue({ value: "chave-de-teste" });
    get.mockResolvedValue({ data: { status: "RECEIVED", value: 100, description: "#Fatura:7" } });
    await expect(verifyAsaas("pay_123")).resolves.toEqual({ invoiceId: 7, amount: 100 });
  });

  it("pix só vale quando concluído", async () => {
    const gerencianet = { pixDetailCharge: jest.fn().mockResolvedValue({ status: "ATIVA" }) };
    await expect(verifyPix(gerencianet, "abc123")).resolves.toBeNull();
  });
});
