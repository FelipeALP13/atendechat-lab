import express from "express";
import isAuth from "../middleware/isAuth";
import { owns } from "../middleware/sameCompany";
import requirePermission from "../middleware/requirePermission";
import multer from "multer";
// import uploadConfig from "../config/uploadExt";
import uploadConfig from "../config/upload";

import * as FlowBuilderController from "../controllers/FlowBuilderController";

const upload = multer(uploadConfig);

const flowBuilder = express.Router();

flowBuilder.post("/flowbuilder", isAuth, requirePermission("showFlow"), FlowBuilderController.createFlow);

flowBuilder.put(
  "/flowbuilder",
  isAuth,
  requirePermission("showFlow"),
  owns("flow", "body.flowId"),
  FlowBuilderController.updateFlow
);

flowBuilder.delete(
  "/flowbuilder/:idFlow",
  isAuth,
  requirePermission("showFlow"),
  owns("flow", "params.idFlow"),
  FlowBuilderController.deleteFlow
);

flowBuilder.get("/flowbuilder", isAuth, FlowBuilderController.myFlows);

flowBuilder.get("/flowbuilder/:idFlow", isAuth, FlowBuilderController.flowOne);

flowBuilder.post("/flowbuilder/flow", isAuth, requirePermission("showFlow"), FlowBuilderController.FlowDataUpdate);

flowBuilder.post(
  "/flowbuilder/duplicate",
  isAuth,
  requirePermission("showFlow"),
  owns("flow", "body.flowId"),
  FlowBuilderController.FlowDuplicate
);

flowBuilder.get("/flowbuilder/flow/:idFlow", isAuth, FlowBuilderController.FlowDataGetOne);

flowBuilder.post("/flowbuilder/img", isAuth, requirePermission("showFlow"), upload.array("medias"), FlowBuilderController.FlowUploadImg);

flowBuilder.post("/flowbuilder/audio", isAuth, requirePermission("showFlow"), upload.array("medias"), FlowBuilderController.FlowUploadAudio);

flowBuilder.post("/flowbuilder/content", isAuth, requirePermission("showFlow"), upload.array('medias'), FlowBuilderController.FlowUploadAll);

export default flowBuilder;