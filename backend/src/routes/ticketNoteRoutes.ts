import express from "express";
import isAuth from "../middleware/isAuth";
import { owns, requireAny } from "../middleware/sameCompany";

import * as TicketNoteController from "../controllers/TicketNoteController";

const ticketNoteRoutes = express.Router();

ticketNoteRoutes.get(
  "/ticket-notes/list",
  isAuth,
  owns("ticket", "query.ticketId"),
  owns("contact", "query.contactId"),
  requireAny("ticketId"),
  TicketNoteController.findFilteredList
);

ticketNoteRoutes.get("/ticket-notes", isAuth, TicketNoteController.index);

ticketNoteRoutes.get("/ticket-notes/:id", isAuth, owns("ticketNote"), TicketNoteController.show);

ticketNoteRoutes.post(
  "/ticket-notes",
  isAuth,
  owns("ticket", "body.ticketId"),
  owns("contact", "body.contactId"),
  TicketNoteController.store
);

ticketNoteRoutes.put(
  "/ticket-notes/:id",
  isAuth,
  owns("ticketNote"),
  owns("ticketNote", "body.id"),
  owns("ticket", "body.ticketId"),
  owns("contact", "body.contactId"),
  TicketNoteController.update
);

ticketNoteRoutes.delete(
  "/ticket-notes/:id",
  isAuth,
  owns("ticketNote"),
  TicketNoteController.remove
);

export default ticketNoteRoutes;
