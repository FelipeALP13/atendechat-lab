import sequelize from "../../database/index";
import { QueryTypes } from "sequelize";

interface Return {
  data: {};
  count: number;
}

interface Request {
  initialDate: string;
  finalDate: string;
  companyId: number;
}

interface DataReturn {
  total: number;
  data?: number;
  horario?: string;
}

export const TicketsDayService = async ({ initialDate, finalDate, companyId }: Request): Promise<Return> => {
  const replacements = {
    companyId,
    start: initialDate,
    end: finalDate
  };

  // Um único dia: agrupa por hora. Vários dias: agrupa por data, em ordem cronológica.
  const sql =
    initialDate === finalDate
      ? `SELECT COUNT(*) AS total, extract(hour from tick."createdAt") AS horario
           FROM "Tickets" tick
          WHERE tick."companyId" = :companyId
            AND DATE(tick."createdAt") >= :start AND DATE(tick."createdAt") <= :end
          GROUP BY extract(hour from tick."createdAt")
          ORDER BY horario ASC`
      : `SELECT COUNT(*) AS total, to_char(DATE(tick."createdAt"), 'dd/mm/YYYY') AS data
           FROM "Tickets" tick
          WHERE tick."companyId" = :companyId
            AND DATE(tick."createdAt") >= :start AND DATE(tick."createdAt") <= :end
          GROUP BY DATE(tick."createdAt")
          ORDER BY DATE(tick."createdAt") ASC`;

  const data: DataReturn[] = await sequelize.query(sql, { replacements, type: QueryTypes.SELECT });
  const count = data.reduce((sum, register) => sum + Number(register.total), 0);

  return { data, count };
};
