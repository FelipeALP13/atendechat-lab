import express from "express";
import isAuth from "../middleware/isAuth";
import requirePermission from "../middleware/requirePermission";

import * as FlowDefaultController from "../controllers/FlowDefaultController";

const flowDefaultRoutes = express.Router();

flowDefaultRoutes.post(
  "/flowdefault",
  isAuth,
  requirePermission("showFlow"),
  FlowDefaultController.createFlowDefault
);

flowDefaultRoutes.put("/flowdefault", isAuth, requirePermission("showFlow"), FlowDefaultController.updateFlow);

flowDefaultRoutes.get("/flowdefault", isAuth, FlowDefaultController.getFlows);

export default flowDefaultRoutes;