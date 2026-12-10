/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable camelcase */
import { QueryTypes } from "sequelize";
import * as _ from "lodash";
import sequelize from "../../database";

export interface DashboardData {
  tickets: any[];
  totalTickets: any;
}

export interface Params {
  searchParam: string;
  contactId: string;
  whatsappId: string[];
  dateFrom: string;
  dateTo: string;
  status: string[];
  queueIds: number[];
  tags: number[];
  users: number[];
  userId: string;
  onlyRated: string;
}

/** Listas vindas da tela: só números inteiros. Filtro sem nenhum válido não traz nada. */
const idList = (value: unknown): number[] => {
  const ids = String([].concat(value as any))
    .split(",")
    .filter(item => item.trim() !== "")
    .map(Number)
    .filter(Number.isInteger);
  return ids.length ? ids : [-1];
};

export default async function ListTicketsServiceReport(
  companyId: string | number,
  params: Params,
  page: number = 1,
  pageSize: number = 20
): Promise<DashboardData> {
  const offset = (page - 1) * pageSize;

  const onlyRated = params.onlyRated === "true" ? true : false;
  let query = "";
  if (onlyRated) {
    query = `

  select 
	  t.id,
	  w."name" as "whatsappName",
    c."name" as "contactName",
	  u."name" as "userName",
	  q."name" as "queueName",
	  wallet_user."name" as "walletName",
	  t."lastMessage",
    t.uuid,
    t."valorVenda",
    t."motivoNaoVenda",
    t."finalizadoComVenda",
    case t.status
      when 'open' then 'ABERTO'
      when 'closed' then 'FECHADO'
      when 'pending' then 'PENDENTE'
      when 'group' then 'GRUPO'
      when 'nps' then 'NPS'
      when 'lgpd' then 'LGPD'
    end as "status",
    TO_CHAR(tt."createdAt", :dateFormat) as "createdAt",
    TO_CHAR(tt."finishedAt", :dateFormat) as "closedAt",
    coalesce((
      (date_part('day', age(coalesce(tt."ratingAt", tt."finishedAt") , tt."createdAt"))) || ' d, ' || 
      (date_part('hour', age(coalesce(tt."ratingAt", tt."finishedAt"), tt."createdAt"))) || ' hrs e ' ||
      (date_part('minutes', age(coalesce(tt."ratingAt", tt."finishedAt"), tt."createdAt"))) || ' m'
    ), '0') "supportTime",
    coalesce(ur.rate, 0) "NPS"
  from "Tickets" t
  LEFT JOIN (
        SELECT DISTINCT ON ("ticketId") *
        FROM "TicketTraking"
        WHERE "companyId" = :companyId
        ORDER BY "ticketId", "id" DESC
    ) tt ON t.id = tt."ticketId"
	inner join "UserRatings" ur on
   		t.id = ur."ticketId"
       and ur.rate > 0
    left join "Contacts" c on 
      t."contactId" = c.id 
    left join "ContactWallets" cw on 
      c.id = cw."contactId" and cw."companyId" = :companyId
    left join "Users" wallet_user on 
      cw."walletId" = wallet_user.id
    left join "Whatsapps" w on 
      t."whatsappId" = w.id 
    left join "Users" u on
      t."userId" = u.id 
    left join "Queues" q on
      t."queueId" = q.id 
  -- filterPeriod`;
  } else {
    query = `
  select 
	  t.id,
	  w."name" as "whatsappName",
    c."name" as "contactName",
	  u."name" as "userName",
	  q."name" as "queueName",
	  wallet_user."name" as "walletName",
	  t."lastMessage",
    t.uuid,
    t."valorVenda",
    t."motivoNaoVenda",
    t."finalizadoComVenda",
    case t.status
      when 'open' then 'ABERTO'
      when 'closed' then 'FECHADO'
      when 'pending' then 'PENDENTE'
      when 'group' then 'GRUPO'
      when 'nps' then 'NPS'
      when 'lgpd' then 'LGPD'
    end as "status",
    TO_CHAR(tt."createdAt", :dateFormat) as "createdAt",
    TO_CHAR(tt."finishedAt", :dateFormat) as "closedAt",
    coalesce((
      (date_part('day', age(coalesce(tt."ratingAt", tt."finishedAt") , tt."createdAt"))) || ' d, ' || 
      (date_part('hour', age(coalesce(tt."ratingAt", tt."finishedAt"), tt."createdAt"))) || ' hrs e ' ||
      (date_part('minutes', age(coalesce(tt."ratingAt", tt."finishedAt"), tt."createdAt"))) || ' m'
    ), '0') "supportTime",
    coalesce(ur.rate, 0) "NPS"
  from "Tickets" t
  LEFT JOIN (
        SELECT DISTINCT ON ("ticketId") *
        FROM "TicketTraking"
        WHERE "companyId" = :companyId
        ORDER BY "ticketId", "id" DESC
    ) tt ON t.id = tt."ticketId"
	left join "UserRatings" ur on
   		t.id = ur."ticketId"
    left join "Contacts" c on 
      t."contactId" = c.id 
    left join "ContactWallets" cw on 
      c.id = cw."contactId" and cw."companyId" = :companyId
    left join "Users" wallet_user on 
      cw."walletId" = wallet_user.id
    left join "Whatsapps" w on 
      t."whatsappId" = w.id 
    left join "Users" u on
      t."userId" = u.id 
    left join "Queues" q on
      t."queueId" = q.id 
  -- filterPeriod`;
  }
  // o formato de data vai como parâmetro: ":MI" no texto da consulta seria lido como um
  // parâmetro nomeado
  const replacements: Record<string, unknown> = {
    companyId,
    dateFormat: "DD/MM/YYYY HH24:MI"
  };
  let where = `where t."companyId" = :companyId`;

  if (_.has(params, "dateFrom")) {
    where += ` and t."createdAt" >= :dateFrom`;
    replacements.dateFrom = `${params.dateFrom} 00:00:00`;
  }

  if (_.has(params, "dateTo")) {
    where += ` and t."createdAt" <= :dateTo`;
    replacements.dateTo = `${params.dateTo} 23:59:59`;
  }

  if (params.whatsappId !== undefined && params.whatsappId.length > 0) {
    where += ` and t."whatsappId" in (:whatsappIds)`;
    replacements.whatsappIds = idList(params.whatsappId);
  }
  if (params.users.length > 0) {
    where += ` and t."userId" in (:users)`;
    replacements.users = idList(params.users);
  }

  if (params.queueIds.length > 0) {
    where += ` and COALESCE(t."queueId",0) in (:queueIds)`;
    replacements.queueIds = idList(params.queueIds);
  }

  if (params.status.length > 0) {
    where += ` and t."status" in (:status)`;
    replacements.status = [].concat(params.status).map(String);
  }

  if (params.contactId !== undefined && params.contactId !== "") {
    where += ` and t."contactId" in (:contactIds)`;
    replacements.contactIds = idList(params.contactId);
  }

  if (params.onlyRated === "true") {
    query += ` and coalesce(ur.rate, 0) > 0`;
  }

  const finalQuery = query.replace("-- filterPeriod", where);

  const totalTicketsQuery = `
    SELECT COUNT(*) as total FROM "Tickets" t
    ${where}  `;

  const totalTicketsResult = await sequelize.query(totalTicketsQuery, {
    type: QueryTypes.SELECT,
    replacements
  });
  const totalTickets = totalTicketsResult[0];

  const paginatedQuery = `${finalQuery} ORDER BY t."createdAt" DESC LIMIT :limit OFFSET :offset`;
  replacements.limit = Math.max(Number(pageSize) || 20, 1);
  replacements.offset = Math.max(Number(offset) || 0, 0);

  const responseData: any[] = await sequelize.query(paginatedQuery, {
    type: QueryTypes.SELECT,
    replacements
  });

  return { tickets: responseData, totalTickets };
}
