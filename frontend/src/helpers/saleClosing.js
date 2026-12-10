import { salesEnabled } from "../config";

/** Finalização com valor de venda: só com os recursos comerciais ligados. */
export const saleClosing = (user) =>
  salesEnabled() && String(user?.finalizacaoComValorVendaAtiva) === "true";
