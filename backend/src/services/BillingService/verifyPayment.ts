// O corpo de um aviso de pagamento só serve para saber o que perguntar ao provedor.
// Nada que chega nele é aceito como prova de pagamento.
import axios from "axios";
import Stripe from "stripe";
import Setting from "../../models/Setting";
import { ConfirmedPayment, invoiceIdFrom } from "./settleInvoice";

/** Chaves de cobrança da plataforma ficam nas configurações da empresa 1. */
export const platformKey = async (key: string): Promise<string | null> =>
  (await Setting.findOne({ where: { companyId: 1, key } }))?.value || null;

const safeId = (value: unknown): string | null =>
  typeof value === "string" && /^[\w-]{1,200}$/.test(value) ? value : null;

export const verifyAsaas = async (paymentId: unknown): Promise<ConfirmedPayment | null> => {
  const id = safeId(paymentId);
  const token = await platformKey("asaastoken");
  if (!id || !token) return null;
  const { data } = await axios.get(`https://api.asaas.com/v3/payments/${id}`, {
    headers: { access_token: token },
    timeout: 15000
  });
  if (!["RECEIVED", "CONFIRMED", "RECEIVED_IN_CASH"].includes(data?.status)) return null;
  return { invoiceId: invoiceIdFrom(data.description), amount: Number(data.value) };
};

export const verifyStripe = async (sessionId: unknown): Promise<ConfirmedPayment | null> => {
  const id = safeId(sessionId);
  const token = await platformKey("stripeprivatekey");
  if (!id || !token) return null;
  const session: any = await new Stripe(token, {} as any).checkout.sessions.retrieve(id);
  if (session?.payment_status !== "paid") return null;
  return {
    invoiceId: invoiceIdFrom(session.client_reference_id),
    amount: Number(session.amount_total) / 100
  };
};

export const verifyMercadoPago = async (paymentId: unknown): Promise<ConfirmedPayment | null> => {
  const id = safeId(String(paymentId ?? ""));
  const token = await platformKey("mpaccesstoken");
  if (!id || !token) return null;
  const mercadopago = require("mercadopago");
  mercadopago.configure({ access_token: token });
  const { body } = await mercadopago.payment.get(id);
  if (body?.status !== "approved") return null;
  return {
    invoiceId: invoiceIdFrom(body.external_reference),
    amount: Number(body.transaction_amount)
  };
};

export const verifyPix = async (gerencianet: any, txid: unknown): Promise<ConfirmedPayment | null> => {
  const id = safeId(txid);
  if (!id) return null;
  const detail = await gerencianet.pixDetailCharge({ txid: id });
  if (detail?.status !== "CONCLUIDA") return null;
  return {
    invoiceId: invoiceIdFrom(detail.solicitacaoPagador),
    amount: Number(detail.valor?.original)
  };
};
