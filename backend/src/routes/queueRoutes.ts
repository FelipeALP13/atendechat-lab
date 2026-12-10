import { Router } from "express";
import isAuth from "../middleware/isAuth";
import { ownCompany } from "../middleware/sameCompany";
import requirePermission from "../middleware/requirePermission";

import * as QueueController from "../controllers/QueueController";

const queueRoutes = Router();

queueRoutes.get("/queue", isAuth, ownCompany, QueueController.index);

queueRoutes.post("/queue", isAuth, requirePermission(), QueueController.store);

queueRoutes.get("/queue/:queueId", isAuth, QueueController.show);

queueRoutes.put("/queue/:queueId", isAuth, requirePermission(), QueueController.update);

queueRoutes.delete("/queue/:queueId", isAuth, requirePermission(), QueueController.remove);

export default queueRoutes;
