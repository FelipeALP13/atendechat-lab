/**
 * Recursos comerciais (funil, propostas, ponte ZapFlow, relatório de vendas e
 * cobrança) ficam desligados: o AtendeChat é de suporte. Código e dados seguem
 * no lugar e voltam com SALES_FEATURES=true.
 */
export const salesEnabled = (): boolean =>
  process.env.SALES_FEATURES === "true";
