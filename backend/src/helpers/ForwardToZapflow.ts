import axios from "axios";
import Message from "../models/Message";
import logger from "../utils/logger";
import { salesEnabled } from "./salesEnabled";

const MEDIA_LABELS: Record<string, string> = {
  audio: "Áudio",
  image: "Imagem",
  video: "Vídeo",
  application: "Documento",
  document: "Documento"
};

const buildBody = (message: Message): string => {
  const text = String(message.body || "").trim();
  if (!message.getDataValue("mediaUrl")) return text;
  const label = MEDIA_LABELS[message.mediaType] || "Arquivo";
  return text ? `[${label}] ${text}` : `[${label}]`;
};

/**
 * Copia a mensagem para o CRM (ZapFlow). Só funciona com as três variáveis
 * ZAPFLOW_BRIDGE_* definidas e apenas para a empresa configurada.
 * Nunca interrompe o atendimento: roda em segundo plano e só registra falhas.
 */
const ForwardToZapflow = (message: Message, companyId: number): void => {
  if (!salesEnabled()) return;

  const url = process.env.ZAPFLOW_BRIDGE_URL;
  const secret = process.env.ZAPFLOW_BRIDGE_SECRET;
  const bridgeCompanyId = Number(process.env.ZAPFLOW_BRIDGE_COMPANY_ID);
  if (!url || !secret || bridgeCompanyId !== companyId) return;

  const { ticket } = message;
  if (!ticket || ticket.isGroup || message.isPrivate) return;
  if (!["whatsapp", "whatsapp_oficial"].includes(ticket.channel)) return;

  const phone = String(ticket.contact?.number || "").replace(/\D/g, "");
  const body = buildBody(message);
  // Acima de 13 dígitos é identificador interno do WhatsApp (LID), não telefone.
  if (phone.length < 8 || phone.length > 13 || !body) return;

  axios
    .post(
      url,
      {
        id: `${companyId}:${message.wid}`,
        phone,
        name: ticket.contact.name,
        body,
        fromMe: message.fromMe,
        agentName: ticket.user?.name,
        createdAt: message.createdAt
      },
      { headers: { "x-webhook-secret": secret }, timeout: 5000 }
    )
    .catch(error => {
      logger.warn(
        `[ZapFlow] mensagem ${message.id} não enviada ao CRM: ${
          error?.response?.status || error?.code || "erro"
        }`
      );
    });
};

export default ForwardToZapflow;
