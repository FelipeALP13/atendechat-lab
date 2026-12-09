import express from "express";
import isAuth from "../middleware/isAuth";
import { ownCompany, owns } from "../middleware/sameCompany";
import requirePermission from "../middleware/requirePermission";
import uploadConfig from "../config/upload";

import * as ContactListController from "../controllers/ContactListController";
import multer from "multer";

const routes = express.Router();

const upload = multer(uploadConfig);

routes.get("/contact-lists/list", isAuth, ownCompany, ContactListController.findList);
routes.get("/contact-lists", isAuth, ContactListController.index);
routes.get("/contact-lists/:id", isAuth, owns("contactList"), ContactListController.show);
routes.post("/contact-lists", isAuth, requirePermission("showCampaign"), ContactListController.store);
routes.post(
  "/contact-lists/:id/upload",
  isAuth,
  requirePermission("showCampaign"),
  owns("contactList"),
  upload.array("file"),
  ContactListController.upload
);
routes.put(
  "/contact-lists/:id",
  isAuth,
  requirePermission("showCampaign"),
  owns("contactList"),
  ownCompany,
  ContactListController.update
);
routes.delete(
  "/contact-lists/:id",
  isAuth,
  requirePermission("showCampaign"),
  owns("contactList"),
  ContactListController.remove
);

export default routes;
