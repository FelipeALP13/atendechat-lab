import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as FunnelController from "../controllers/FunnelController";

const funnelRoutes = Router();

funnelRoutes.get("/funnel", isAuth, FunnelController.index);
funnelRoutes.put("/funnel/stages", isAuth, FunnelController.stages);
funnelRoutes.post("/funnel/deals", isAuth, FunnelController.store);
funnelRoutes.put("/funnel/deals/:id", isAuth, FunnelController.update);
funnelRoutes.put("/funnel/deals/:id/move", isAuth, FunnelController.move);
funnelRoutes.delete("/funnel/deals/:id", isAuth, FunnelController.remove);
funnelRoutes.get("/funnel/deals/:id/history", isAuth, FunnelController.history);

export default funnelRoutes;
