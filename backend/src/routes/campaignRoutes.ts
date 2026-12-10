import express from "express";
import isAuth from "../middleware/isAuth";
import { owns, ownCompany } from "../middleware/sameCompany";
import requirePermission from "../middleware/requirePermission";

import * as CampaignController from "../controllers/CampaignController";
import multer from "multer";
import uploadConfig from "../config/upload";

const upload = multer(uploadConfig);

const routes = express.Router();
routes.get(
  "/campaigns/:id/recurrence-preview",
  isAuth,
  owns("campaign"),
  CampaignController.previewRecurrence
);
routes.post(
  "/campaigns/:id/stop-recurrence",
  isAuth,
  requirePermission("showCampaign"),
  owns("campaign"),
  CampaignController.stopRecurrence
);
routes.get("/campaigns/list", isAuth, ownCompany, CampaignController.findList);
routes.get("/campaigns", isAuth, CampaignController.index);
routes.get("/campaigns/:id", isAuth, owns("campaign"), CampaignController.show);
routes.get("/campaigns/:id/shipping", isAuth, owns("campaign"), CampaignController.getShipping);
routes.get("/campaigns/:id/stats", isAuth, owns("campaign"), CampaignController.getStats);
routes.post(
  "/campaigns",
  isAuth,
  requirePermission("showCampaign"),
  owns("contactList", "body.contactListId"),
  owns("whatsapp", "body.whatsappId"),
  CampaignController.store
);
routes.put(
  "/campaigns/:id",
  isAuth,
  requirePermission("showCampaign"),
  owns("campaign"),
  owns("contactList", "body.contactListId"),
  owns("whatsapp", "body.whatsappId"),
  CampaignController.update
);
routes.delete(
  "/campaigns/:id",
  isAuth,
  requirePermission("showCampaign"),
  owns("campaign"),
  CampaignController.remove
);
routes.post(
  "/campaigns/:id/cancel",
  isAuth,
  requirePermission("showCampaign"),
  owns("campaign"),
  CampaignController.cancel
);
routes.post(
  "/campaigns/:id/restart",
  isAuth,
  requirePermission("showCampaign"),
  owns("campaign"),
  CampaignController.restart
);
routes.post(
  "/campaigns/:id/media-upload",
  isAuth,
  requirePermission("showCampaign"),
  owns("campaign"),
  upload.array("file"),
  CampaignController.mediaUpload
);
routes.delete(
  "/campaigns/:id/media-upload",
  isAuth,
  requirePermission("showCampaign"),
  owns("campaign"),
  CampaignController.deleteMedia
);

export default routes;
