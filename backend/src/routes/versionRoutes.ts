import { Router } from "express";

import * as VerssionController from "../controllers/VersionController";

import isAuth from "../middleware/isAuth";

const versionRouter = Router();

versionRouter.get("/version", VerssionController.index);
versionRouter.post("/version", isAuth, VerssionController.store);

export default versionRouter;
