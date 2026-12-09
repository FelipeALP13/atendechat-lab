import express from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";

import * as TagController from "../controllers/TagController";

const tagRoutes = express.Router();

tagRoutes.get("/tags/list", isAuth, TagController.list);
tagRoutes.get("/tags", isAuth, TagController.index);
tagRoutes.get("/tags/:tagId", isAuth, owns("tag", "params.tagId"), TagController.show);
tagRoutes.get("/tag/kanban", isAuth, TagController.kanban);

tagRoutes.post("/tags", isAuth, TagController.uploadMiddleware, TagController.store);
tagRoutes.post("/tags/sync", isAuth, owns("contact", "body.contactId"), TagController.syncTags);

tagRoutes.put(
  "/tags/:tagId",
  isAuth,
  owns("tag", "params.tagId"),
  TagController.uploadMiddleware,
  TagController.update
);

tagRoutes.delete("/tags/:tagId", isAuth, owns("tag", "params.tagId"), TagController.remove);
tagRoutes.delete(
  "/tags-contacts/:tagId/:contactId",
  isAuth,
  owns("tag", "params.tagId"),
  owns("contact", "params.contactId"),
  TagController.removeContactTag
);

export default tagRoutes;
