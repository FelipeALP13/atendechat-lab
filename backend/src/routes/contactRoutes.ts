import express from "express";
import multer from "multer";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";
import uploadConfig from "../config/upload";

import * as ContactController from "../controllers/ContactController";
import * as ImportPhoneContactsController from "../controllers/ImportPhoneContactsController";

const contactRoutes = express.Router();
const upload = multer(uploadConfig);
contactRoutes.post("/contacts/bulk-delete", isAuth, ContactController.bulkDelete);
contactRoutes.delete("/contacts/all", isAuth, ContactController.deleteAll);
contactRoutes.post("/contacts/import", isAuth, ImportPhoneContactsController.store);
contactRoutes.get("/contacts/:contactId/participants", isAuth, ContactController.getGroupParticipants);
contactRoutes.get("/contacts/:contactId/media", isAuth, ContactController.getContactMedia);
contactRoutes.get("/contacts/:contactId/messages/search", isAuth, ContactController.searchMessages);
contactRoutes.post("/contactsImport", isAuth, ContactController.importXls);
contactRoutes.get("/contacts", isAuth, ContactController.index);
contactRoutes.get("/contacts/list", isAuth, ContactController.list);
contactRoutes.get("/contacts/wallets", isAuth, ContactController.listWallets);
contactRoutes.get("/contacts/:contactId", isAuth, ContactController.show);
contactRoutes.post("/contacts", isAuth, ContactController.store);
contactRoutes.put("/contacts/:contactId", isAuth, ContactController.update);
contactRoutes.delete("/contacts/:contactId", isAuth, ContactController.remove);
contactRoutes.put(
  "/contacts/toggleAcceptAudio/:contactId",
  isAuth,
  owns("contact", "params.contactId"),
  ContactController.toggleAcceptAudio
);
contactRoutes.get("/contacts", isAuth, ContactController.getContactVcard);
contactRoutes.get("/contacts/profile/:number", isAuth, ContactController.getContactProfileURL);

contactRoutes.put("/contacts/block/:contactId", isAuth, owns("contact", "params.contactId"), ContactController.blockUnblock);
contactRoutes.post("/contacts/upload", isAuth, upload.array("file"), ContactController.upload);
contactRoutes.get(
  "/contactTags/:contactId",
  isAuth,
  owns("contact", "params.contactId"),
  ContactController.getContactTags
);
contactRoutes.put(
  "/contacts/toggleDisableBot/:contactId",
  isAuth,
  owns("contact", "params.contactId"),
  ContactController.toggleDisableBot
);
contactRoutes.put("/contacts/wallet/:contactId", isAuth, owns("contact", "params.contactId"), ContactController.updateContactWallet);
contactRoutes.delete("/contacts/wallet/:contactId", isAuth, owns("contact", "params.contactId"), ContactController.deleteContactWallet);
// contactRoutes.get("/contacts/list-whatsapp", isAuth, ContactController.listWhatsapp);

export default contactRoutes;
