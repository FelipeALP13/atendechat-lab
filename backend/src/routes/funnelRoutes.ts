import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as FunnelController from "../controllers/FunnelController";
import salesFeature from "../middleware/salesFeature";

const funnelRoutes = Router();

funnelRoutes.get("/funnel", salesFeature, isAuth, FunnelController.index);
funnelRoutes.put("/funnel/stages", salesFeature, isAuth, FunnelController.stages);
funnelRoutes.post("/funnel/deals", salesFeature, isAuth, FunnelController.store);
funnelRoutes.put("/funnel/deals/:id", salesFeature, isAuth, FunnelController.update);
funnelRoutes.put("/funnel/deals/:id/move", salesFeature, isAuth, FunnelController.move);
funnelRoutes.delete("/funnel/deals/:id", salesFeature, isAuth, FunnelController.remove);
funnelRoutes.get("/funnel/deals/:id/history", salesFeature, isAuth, FunnelController.history);

export default funnelRoutes;
