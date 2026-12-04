/**
 * @TercioSantos-0 |
 * serviço/todas as configurações de 1 empresa |
 * @param:companyId
 */
import sequelize from "../../database";
import { settingColumn } from "./settingColumn";

type Params = {
  companyId: any;
  column:string
};

const FindCompanySettingOneService = async ({companyId, column}:Params): Promise<any> => {

    const [results] = await sequelize.query(
      `SELECT "${settingColumn(column)}" FROM "CompaniesSettings" WHERE "companyId" = :companyId`,
      { replacements: { companyId } }
    );
    return results;
};

export default FindCompanySettingOneService;
