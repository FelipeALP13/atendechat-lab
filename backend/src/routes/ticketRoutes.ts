import express from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";

import * as TicketController from "../controllers/TicketController";
import salesFeature from "../middleware/salesFeature";

const ticketRoutes = express.Router();

ticketRoutes.get("/tickets", isAuth, TicketController.index);

ticketRoutes.get("/tickets/:ticketId", isAuth, TicketController.show);

ticketRoutes.post(
  "/tickets/:ticketId/trigger-flow",
  isAuth,
  TicketController.triggerFlow
);

ticketRoutes.get("/tickets-log/:ticketId", isAuth, owns("ticket", "params.ticketId"), TicketController.showLog);

ticketRoutes.get("/ticket/kanban", isAuth, TicketController.kanban);

ticketRoutes.get("/ticketreport/reports", isAuth, TicketController.report);

ticketRoutes.get(
  "/ticketreport/vendas",
  salesFeature,
  isAuth,
  TicketController.relatorioVendas
);

ticketRoutes.get("/tickets/u/:uuid", isAuth, TicketController.showFromUUID);

ticketRoutes.post("/tickets", isAuth, owns("contact", "body.contactId"), TicketController.store);

ticketRoutes.put("/tickets/:ticketId", isAuth, TicketController.update);

ticketRoutes.delete("/tickets/:ticketId", isAuth, TicketController.remove);

ticketRoutes.post("/tickets/closeAll", isAuth, TicketController.closeAll);

ticketRoutes.post(
  "/transfer-tickets",
  isAuth,
  TicketController.transferTickets
);

export default ticketRoutes;
