import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as ProposalController from "../controllers/ProposalController";
import salesFeature from "../middleware/salesFeature";

const proposalRoutes = Router();

proposalRoutes.get("/proposals", salesFeature, isAuth, ProposalController.index);
proposalRoutes.post("/proposals", salesFeature, isAuth, ProposalController.store);
proposalRoutes.put("/proposals/:id", salesFeature, isAuth, ProposalController.update);
proposalRoutes.post("/proposals/:id/duplicate", salesFeature, isAuth, ProposalController.duplicate);
proposalRoutes.post("/proposals/:id/send", salesFeature, isAuth, ProposalController.send);
proposalRoutes.put("/proposals/:id/status", salesFeature, isAuth, ProposalController.status);
proposalRoutes.delete("/proposals/:id", salesFeature, isAuth, ProposalController.remove);

export default proposalRoutes;
