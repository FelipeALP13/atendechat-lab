import { Router } from "express";
import isAuth from "../middleware/isAuth";
import requirePermission from "../middleware/requirePermission";

import * as TicketFinalizationReasonController from "../controllers/TicketFinalizationReasonController";

const ticketFinalizationReasonRoutes = Router();

ticketFinalizationReasonRoutes.use(isAuth);

ticketFinalizationReasonRoutes.get(
  "/ticketFinalizationReasons",
  TicketFinalizationReasonController.index
);

ticketFinalizationReasonRoutes.post(
  "/ticketFinalizationReasons",
  requirePermission(),
  TicketFinalizationReasonController.store
);

ticketFinalizationReasonRoutes.put(
  "/ticketFinalizationReasons/:id",
  requirePermission(),
  TicketFinalizationReasonController.update
);

ticketFinalizationReasonRoutes.delete(
  "/ticketFinalizationReasons/:id",
  requirePermission(),
  TicketFinalizationReasonController.remove
);

export default ticketFinalizationReasonRoutes;
