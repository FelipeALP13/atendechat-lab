import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as AutomationController from "../controllers/AutomationController";

const automationRoutes = Router();

automationRoutes.get("/automations/overview", isAuth, AutomationController.index);

export default automationRoutes;
