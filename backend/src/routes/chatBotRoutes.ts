import { Router } from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";
import isSuper from "../middleware/isSuper";
import requirePermission from "../middleware/requirePermission";

import * as ChatbotController from "../controllers/ChatbotController";

const chatBotRoutes = Router();

chatBotRoutes.get("/chatbot", isAuth, isSuper, ChatbotController.index);

chatBotRoutes.post(
  "/chatbot",
  isAuth,
  requirePermission(),
  owns("queue", "body.queueId"),
  owns("chatbot", "body.chatbotId"),
  ChatbotController.store
);

chatBotRoutes.get("/chatbot/:chatbotId", isAuth, owns("chatbot", "params.chatbotId"), ChatbotController.show);

chatBotRoutes.put(
  "/chatbot/:chatbotId",
  isAuth,
  requirePermission(),
  owns("chatbot", "params.chatbotId"),
  owns("queue", "body.queueId"),
  owns("chatbot", "body.chatbotId"),
  ChatbotController.update
);

chatBotRoutes.delete(
  "/chatbot/:chatbotId",
  isAuth,
  requirePermission(),
  owns("chatbot", "params.chatbotId"),
  ChatbotController.remove
);

export default chatBotRoutes;
