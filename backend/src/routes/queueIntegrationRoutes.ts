import { Router } from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";
import requirePermission from "../middleware/requirePermission";

import * as QueueIntegrationController from "../controllers/QueueIntegrationController";

const queueIntegrationRoutes = Router();

queueIntegrationRoutes.get("/queueIntegration", isAuth, QueueIntegrationController.index);

queueIntegrationRoutes.post("/queueIntegration", isAuth, requirePermission(), QueueIntegrationController.store);

queueIntegrationRoutes.get("/queueIntegration/:integrationId", isAuth, QueueIntegrationController.show);

queueIntegrationRoutes.put("/queueIntegration/:integrationId", isAuth, requirePermission(), QueueIntegrationController.update);

queueIntegrationRoutes.delete(
  "/queueIntegration/:integrationId",
  isAuth,
  requirePermission(),
  owns("queueIntegration", "params.integrationId"),
  QueueIntegrationController.remove
);

queueIntegrationRoutes.post("/queueIntegration/testsession", isAuth, QueueIntegrationController.testSession);

export default queueIntegrationRoutes;