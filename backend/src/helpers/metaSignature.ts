import { createHmac, timingSafeEqual } from "crypto";

/**
 * Confere o X-Hub-Signature-256 que a Meta envia nos webhooks.
 * Com o segredo configurado, chamada sem assinatura válida é recusada.
 * Sem segredo não há como conferir: só passa fora de produção.
 */
export const acceptsMetaWebhook = (
  rawBody: string | undefined,
  header: string | undefined,
  secret: string | undefined,
  production: boolean
): boolean => {
  if (!secret) return !production;
  if (!header || typeof rawBody !== "string") return false;

  const expected = Buffer.from(
    `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`
  );
  const received = Buffer.from(header);

  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
};
