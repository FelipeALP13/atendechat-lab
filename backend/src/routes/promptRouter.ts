import { Router } from "express";
import * as PromptController from "../controllers/PromptController";
import isAuth from "../middleware/isAuth";
import requirePermission from "../middleware/requirePermission";


const promptRoutes = Router();

promptRoutes.get("/prompt", isAuth, PromptController.index);

promptRoutes.post("/prompt", isAuth, requirePermission(), PromptController.store);

promptRoutes.get("/prompt/:promptId", isAuth, PromptController.show);

promptRoutes.put("/prompt/:promptId", isAuth, requirePermission(), PromptController.update);

promptRoutes.delete("/prompt/:promptId", isAuth, requirePermission(), PromptController.remove);

export default promptRoutes;
