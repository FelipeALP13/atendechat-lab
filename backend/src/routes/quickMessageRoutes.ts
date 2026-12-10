import express from "express";
import isAuth from "../middleware/isAuth";
import { ownCompany, owns } from "../middleware/sameCompany";

import * as QuickMessageController from "../controllers/QuickMessageController";
import multer from "multer";
import uploadConfig from "../config/upload";

const upload = multer(uploadConfig);

const routes = express.Router();

routes.get("/quick-messages/list", isAuth, ownCompany, QuickMessageController.findList);

routes.get("/quick-messages", isAuth, QuickMessageController.index);

routes.get("/quick-messages/:id", isAuth, QuickMessageController.show);

routes.post("/quick-messages", isAuth, QuickMessageController.store);

routes.put(
  "/quick-messages/:id",
  isAuth,
  owns("quickMessage"),
  ownCompany,
  QuickMessageController.update
);

routes.delete("/quick-messages/:id", isAuth, owns("quickMessage"), QuickMessageController.remove);

// Upload de mídia geral (imagem, vídeo, documento)
routes.post(
  "/quick-messages/:id/media-upload",
  isAuth,
  owns("quickMessage"),
  upload.array("file"),
  QuickMessageController.mediaUpload
);

// Novo endpoint específico para upload de áudio gravado
routes.post(
  "/quick-messages/:id/audio-upload",
  isAuth,
  owns("quickMessage"),
  upload.array("audio"),
  QuickMessageController.audioUpload
);
  
routes.delete(
  "/quick-messages/:id/media-upload",
  isAuth,
  owns("quickMessage"),
  QuickMessageController.deleteMedia
);
  
export default routes;