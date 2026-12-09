import express from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";

import * as ScheduleController from "../controllers/ScheduleController";
import multer from "multer";
import uploadConfig from "../config/upload";

const upload = multer(uploadConfig);

const scheduleRoutes = express.Router();

scheduleRoutes.get("/schedules", isAuth, ScheduleController.index);

scheduleRoutes.post(
  "/schedules",
  isAuth,
  owns("contact", "body.contactId"),
  owns("whatsapp", "body.whatsappId"),
  ScheduleController.store
);

scheduleRoutes.put(
  "/schedules/:scheduleId",
  isAuth,
  owns("contact", "body.contactId"),
  owns("whatsapp", "body.whatsappId"),
  ScheduleController.update
);

scheduleRoutes.get("/schedules/:scheduleId", isAuth, ScheduleController.show);

scheduleRoutes.delete("/schedules/:scheduleId", isAuth, ScheduleController.remove);

scheduleRoutes.post(
  "/schedules/:id/media-upload",
  isAuth,
  owns("schedule"),
  upload.array("file"),
  ScheduleController.mediaUpload
);

scheduleRoutes.delete("/schedules/:id/media-upload", isAuth, owns("schedule"), ScheduleController.deleteMedia);

export default scheduleRoutes;
