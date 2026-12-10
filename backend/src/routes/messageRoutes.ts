import { Router } from "express";
import multer from "multer";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";
import uploadConfig from "../config/upload";

import * as MessageController from "../controllers/MessageController";

const messageRoutes = Router();

const upload = multer(uploadConfig);

messageRoutes.get("/messages/:ticketId", isAuth, MessageController.index);
messageRoutes.post("/messages/:ticketId", isAuth, upload.array("medias"), MessageController.store);
messageRoutes.post("/messages-template/:ticketId", isAuth, upload.array("medias"), MessageController.storeTemplate);
messageRoutes.post("/message/transcribeAudio", isAuth, MessageController.transcribeAudioMessage);

// messageRoutes.post("/forwardmessage",isAuth,MessageController.forwardmessage);
messageRoutes.delete(
  "/messages/:messageId",
  isAuth,
  owns("message", "params.messageId"),
  MessageController.remove
);
messageRoutes.post(
  "/messages/edit/:messageId",
  isAuth,
  owns("message", "params.messageId"),
  MessageController.edit
);

messageRoutes.get("/messages-allMe", isAuth, MessageController.allMe);
messageRoutes.post(
  '/message/forward',
  isAuth,
  owns("message", "body.messageId"),
  owns("contact", "body.contactId"),
  MessageController.forwardMessage
);

export default messageRoutes;
