import express from "express";
import isAuth from "../middleware/isAuth";
import isSuper from "../middleware/isSuper";

import * as SubscriptionController from "../controllers/SubscriptionController";

const subscriptionRoutes = express.Router();

subscriptionRoutes.post("/subscription",isAuth,SubscriptionController.createSubscription);

// Registra no provedor, com as credenciais da plataforma, para onde vão os avisos.
subscriptionRoutes.post("/subscription/create/webhook", isAuth, isSuper, SubscriptionController.createWebhook);
subscriptionRoutes.post("/subscription/webhook/:type?", SubscriptionController.webhook);
subscriptionRoutes.post("/subscription/webhook/pix/:type?", SubscriptionController.webhook);
subscriptionRoutes.post("/subscription/stripewebhook/:type?", SubscriptionController.stripewebhook);
subscriptionRoutes.post("/subscription/mercadopagowebhook/:type?", SubscriptionController.mercadopagowebhook);
subscriptionRoutes.post("/subscription/asaaswebhook/:type?", SubscriptionController.asaaswebhook);

export default subscriptionRoutes;
