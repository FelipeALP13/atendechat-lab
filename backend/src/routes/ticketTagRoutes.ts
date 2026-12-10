import express from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";

import * as TicketTagController from "../controllers/TicketTagController";

const ticketTagRoutes = express.Router();

ticketTagRoutes.put(
  "/ticket-tags/:ticketId/:tagId",
  isAuth,
  owns("ticket", "params.ticketId"),
  owns("tag", "params.tagId"),
  TicketTagController.store
);
ticketTagRoutes.delete(
  "/ticket-tags/:ticketId",
  isAuth,
  owns("ticket", "params.ticketId"),
  TicketTagController.remove
);

export default ticketTagRoutes;
