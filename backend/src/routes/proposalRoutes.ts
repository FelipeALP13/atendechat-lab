import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as ProposalController from "../controllers/ProposalController";

const proposalRoutes = Router();

proposalRoutes.get("/proposals", isAuth, ProposalController.index);
proposalRoutes.post("/proposals", isAuth, ProposalController.store);
proposalRoutes.put("/proposals/:id", isAuth, ProposalController.update);
proposalRoutes.post("/proposals/:id/duplicate", isAuth, ProposalController.duplicate);
proposalRoutes.post("/proposals/:id/send", isAuth, ProposalController.send);
proposalRoutes.put("/proposals/:id/status", isAuth, ProposalController.status);
proposalRoutes.delete("/proposals/:id", isAuth, ProposalController.remove);

export default proposalRoutes;
