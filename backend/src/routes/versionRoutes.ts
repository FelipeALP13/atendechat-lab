import { Router } from "express";

import * as VerssionController from "../controllers/VersionController";

import isAuth from "../middleware/isAuth";
import isSuper from "../middleware/isSuper";

const versionRouter = Router();

versionRouter.get("/version", VerssionController.index);
versionRouter.post("/version", isAuth, isSuper, VerssionController.store);

export default versionRouter;
