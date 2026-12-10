import express from "express";
import isAuth from "../middleware/isAuth";
import requirePermission from "../middleware/requirePermission";

import * as CampaignSettingController from "../controllers/CampaignSettingController";
import multer from "multer";
import uploadConfig from "../config/upload";

const upload = multer(uploadConfig);

const routes = express.Router();

routes.get("/campaign-settings", isAuth, CampaignSettingController.index);

routes.post("/campaign-settings", isAuth, requirePermission("showCampaign"), CampaignSettingController.store);
// routes.put("/campaign-settings/:id", isAuth, requirePermission("showCampaign"), CampaignSettingController.update);


export default routes;
