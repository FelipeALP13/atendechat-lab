import express from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";
import requirePermission from "../middleware/requirePermission";
import multer from "multer";
import uploadConfig from "../config/uploadExt";

import * as FlowCampaignController from "../controllers/FlowCampaignController";


const flowCampaignRoutes = express.Router();

flowCampaignRoutes.post("/flowcampaign", isAuth, requirePermission("showFlow"), FlowCampaignController.createFlowCampaign);

flowCampaignRoutes.get("/flowcampaign", isAuth, FlowCampaignController.flowCampaigns);

flowCampaignRoutes.get("/flowcampaign/:idFlow", isAuth, FlowCampaignController.flowCampaign);

flowCampaignRoutes.put("/flowcampaign", isAuth, requirePermission("showFlow"), FlowCampaignController.updateFlowCampaign);

flowCampaignRoutes.delete(
  "/flowcampaign/:idFlow",
  isAuth,
  requirePermission("showFlow"),
  owns("flowCampaign", "params.idFlow"),
  FlowCampaignController.deleteFlowCampaign
);

export default flowCampaignRoutes;
