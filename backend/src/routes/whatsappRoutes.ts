import express from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";
import isSuper from "../middleware/isSuper";
import requirePermission from "../middleware/requirePermission";

import * as WhatsAppController from "../controllers/WhatsAppController";

import multer from "multer";
import uploadConfig from "../config/upload";
import { mediaUpload } from "../services/WhatsappService/uploadMediaAttachment";
import { deleteMedia } from "../services/WhatsappService/uploadMediaAttachment";

const upload = multer(uploadConfig);


const whatsappRoutes = express.Router();

whatsappRoutes.get("/whatsapp/", isAuth, WhatsAppController.index);
whatsappRoutes.get("/whatsapp/filter", isAuth, WhatsAppController.indexFilter);
whatsappRoutes.get("/whatsapp/all", isAuth, isSuper, WhatsAppController.listAll);
whatsappRoutes.get("/whatsapp/sync-templates/:whatsappId", isAuth, requirePermission("allowConnections"), WhatsAppController.syncTemplatesOficial);

whatsappRoutes.post("/whatsapp/", isAuth, requirePermission("allowConnections"), WhatsAppController.store);
whatsappRoutes.post("/facebook/", isAuth, requirePermission("allowConnections"), WhatsAppController.storeFacebook);
whatsappRoutes.get("/whatsapp/:whatsappId", isAuth, WhatsAppController.show);
whatsappRoutes.put("/whatsapp/:whatsappId", isAuth, requirePermission("allowConnections"), WhatsAppController.update);
whatsappRoutes.delete("/whatsapp/:whatsappId", isAuth, requirePermission("allowConnections"), WhatsAppController.remove);
whatsappRoutes.post("/closedimported/:whatsappId", isAuth, requirePermission("allowConnections"), owns("whatsapp", "params.whatsappId"), WhatsAppController.closedTickets);

//restart
whatsappRoutes.post("/whatsapp-restart/", isAuth, requirePermission("allowConnections"), WhatsAppController.restart);
whatsappRoutes.post("/whatsapp/:whatsappId/media-upload", isAuth, requirePermission("allowConnections"), owns("whatsapp", "params.whatsappId", true), upload.array("file"), mediaUpload);

whatsappRoutes.delete("/whatsapp/:whatsappId/media-upload", isAuth, requirePermission("allowConnections"), owns("whatsapp", "params.whatsappId", true), deleteMedia);


whatsappRoutes.delete("/whatsapp-admin/:whatsappId", isAuth, isSuper, WhatsAppController.remove);

whatsappRoutes.put("/whatsapp-admin/:whatsappId", isAuth, isSuper, WhatsAppController.updateAdmin);

whatsappRoutes.get("/whatsapp-admin/:whatsappId", isAuth, isSuper, WhatsAppController.showAdmin);

export default whatsappRoutes;
