import sequelize from "../../database/index";
import { QueryTypes } from "sequelize";

interface Return {
  data: {};
}

interface Request {
  initialDate: string;
  finalDate: string;
  companyId: number;
}

interface DataReturn {
  quantidade: number;
  data?: number;
  nome?: string;
}

interface dataUser {
  name: string;
}

export const TicketsAttendance = async ({ initialDate, finalDate, companyId }: Request): Promise<Return> => {
  const replacements = {
    companyId,
    start: `${initialDate} 00:00:00`,
    end: `${finalDate} 23:59:59`
  };

  const users: dataUser[] = await sequelize.query(
    `select u.name from "Users" u where u."companyId" = :companyId`,
    { replacements, type: QueryTypes.SELECT }
  );

  const data: DataReturn[] = await sequelize.query(
    `select
       COUNT(*) AS quantidade,
       coalesce(u.name, 'Sem atendente') AS nome
     from "Tickets" tt
     left join "Users" u on u.id = tt."userId"
     where tt."companyId" = :companyId
       and tt."createdAt" >= :start
       and tt."createdAt" <= :end
     group by nome
     order by nome asc`,
    { replacements, type: QueryTypes.SELECT }
  );

  users.forEach(user => {
    if (!data.some(item => item.nome === user.name)) {
      data.push({ quantidade: 0, nome: user.name });
    }
  });

  return { data };
};
