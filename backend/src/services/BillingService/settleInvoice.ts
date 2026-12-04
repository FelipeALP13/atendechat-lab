// Único ponto que dá uma fatura como paga. Só chamar com dados confirmados no provedor.
import * as Sentry from "@sentry/node";
import { Op } from "sequelize";
import { getIO } from "../../libs/socket";
import Company from "../../models/Company";
import Invoices from "../../models/Invoices";
import logger from "../../utils/logger";
import ListWhatsAppsService from "../WhatsappService/ListWhatsAppsService";
import { StartWhatsAppSession } from "../WbotServices/StartWhatsAppSession";

export interface ConfirmedPayment {
  invoiceId: number;
  amount: number;
}

/** "#Fatura:12" → 12. Qualquer outra coisa → 0. */
export const invoiceIdFrom = (text: unknown): number => {
  const match = /^(?:#Fatura:)?(\d{1,9})$/.exec(String(text ?? "").trim());
  return match ? Number(match[1]) : 0;
};

export const settleInvoice = async ({ invoiceId, amount }: ConfirmedPayment): Promise<boolean> => {
  if (!invoiceId) return false;
  const invoice = await Invoices.findByPk(invoiceId);
  if (!invoice) return false;
  // Um centavo de folga para arredondamento.
  if (!(Number(amount) >= Number(invoice.value) - 0.01)) {
    logger.warn(`Fatura ${invoice.id}: valor pago menor que o devido, não baixada`);
    return false;
  }

  const company = await (Invoices.sequelize.transaction(async t => {
    // A condição no próprio UPDATE faz o mesmo aviso, repetido, valer uma vez só.
    const [changed] = await Invoices.update({ status: "paid" } as any, {
      where: { id: invoice.id, [Op.or]: [{ status: null }, { status: { [Op.ne]: "paid" } }] },
      transaction: t
    });
    if (!changed) return null;

    const found = await Company.findByPk(invoice.companyId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!found) return null;
    const current = new Date(found.dueDate);
    const expiresAt = Number.isNaN(current.getTime()) ? new Date() : current;
    expiresAt.setDate(expiresAt.getDate() + 30);
    await found.update({ dueDate: expiresAt.toISOString().split("T")[0] }, { transaction: t });
    return found;
  }) as unknown as Promise<Company | null>);

  if (!company) return false;

  try {
    const whatsapps = await ListWhatsAppsService({ companyId: company.id });
    whatsapps.forEach(whatsapp => {
      StartWhatsAppSession(whatsapp, company.id);
    });
  } catch (e) {
    Sentry.captureException(e);
  }
  getIO().emit(`company-${company.id}-payment`, { action: "CONCLUIDA", company });
  return true;
};
