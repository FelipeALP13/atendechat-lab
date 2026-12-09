import { Router } from "express";
import isAuth from "../middleware/isAuth";
import { requireAny, owns } from "../middleware/sameCompany";
import requirePermission from "../middleware/requirePermission";

import * as QueueOptionController from "../controllers/QueueOptionController";

const queueOptionRoutes = Router();

queueOptionRoutes.get(
  "/queue-options",
  isAuth,
  requireAny("queueId", "queueOptionId", "parentId"),
  owns("queue", "query.queueId"),
  owns("queueOption", "query.queueOptionId"),
  owns("queueOption", "query.parentId"),
  QueueOptionController.index
);
queueOptionRoutes.post(
  "/queue-options",
  isAuth,
  requirePermission(),
  owns("queue", "body.queueId"),
  owns("queueOption", "body.parentId"),
  QueueOptionController.store
);
queueOptionRoutes.get(
  "/queue-options/:queueOptionId",
  isAuth,
  owns("queueOption", "params.queueOptionId"),
  QueueOptionController.show
);
queueOptionRoutes.put(
  "/queue-options/:queueOptionId",
  isAuth,
  requirePermission(),
  owns("queueOption", "params.queueOptionId"),
  owns("queue", "body.queueId"),
  owns("queueOption", "body.parentId"),
  QueueOptionController.update
);
queueOptionRoutes.delete(
  "/queue-options/:queueOptionId",
  isAuth,
  requirePermission(),
  owns("queueOption", "params.queueOptionId"),
  QueueOptionController.remove
);

export default queueOptionRoutes;
