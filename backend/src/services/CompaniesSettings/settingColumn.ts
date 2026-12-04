import AppError from "../../errors/AppError";
import CompaniesSettings from "../../models/CompaniesSettings";

const INTERNAL = ["id", "companyId", "createdAt", "updatedAt"];

/**
 * O nome da coluna entra no texto do SQL (não aceita parâmetro), então só passa
 * o que o próprio modelo declara.
 */
export const settingColumn = (column: unknown): string => {
  if (
    typeof column !== "string" ||
    INTERNAL.includes(column) ||
    !Object.prototype.hasOwnProperty.call(CompaniesSettings.rawAttributes, column)
  ) {
    throw new AppError("Configuração desconhecida", 400);
  }
  return column;
};
