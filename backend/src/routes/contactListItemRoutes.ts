import express from "express";
import isAuth from "../middleware/isAuth";
import { ownCompany, owns } from "../middleware/sameCompany";
import requirePermission from "../middleware/requirePermission";

import * as ContactListItemController from "../controllers/ContactListItemController";

const routes = express.Router();

routes.get(
  "/contact-list-items/list",
  isAuth,
  ownCompany,
  owns("contactList", "query.contactListId"),
  ContactListItemController.findList
);

routes.get(
  "/contact-list-items",
  isAuth,
  owns("contactList", "query.contactListId"),
  ContactListItemController.index
);

routes.get("/contact-list-items/:id", isAuth, owns("contactListItem"), ContactListItemController.show);

routes.post(
  "/contact-list-items",
  isAuth,
  requirePermission("showCampaign"),
  owns("contactList", "body.contactListId"),
  ContactListItemController.store
);

routes.put(
  "/contact-list-items/:id",
  isAuth,
  requirePermission("showCampaign"),
  owns("contactListItem"),
  owns("contactList", "body.contactListId"),
  ownCompany,
  ContactListItemController.update
);

routes.delete(
  "/contact-list-items/:id",
  isAuth,
  requirePermission("showCampaign"),
  owns("contactListItem"),
  ContactListItemController.remove
);

export default routes;
