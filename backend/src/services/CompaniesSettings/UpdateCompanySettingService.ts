/**
 * @TercioSantos-0 |
 * serviço/atualizar 1 configuração da empresa |
 * @params:companyId/column(name)/data
 */
import sequelize from "../../database";
import { settingColumn } from "./settingColumn";

type Params = {
  companyId: number,
  column:string,
  data:string
};

const UpdateCompanySettingsService = async ({companyId, column, data}:Params): Promise<any> => {

  // O valor sempre foi gravado como texto; mantido, agora como parâmetro.
  const [results] = await sequelize.query(
    `UPDATE "CompaniesSettings" SET "${settingColumn(column)}" = :data WHERE "companyId" = :companyId`,
    { replacements: { data: String(data), companyId } }
  );

  return results;
};

export default UpdateCompanySettingsService;
