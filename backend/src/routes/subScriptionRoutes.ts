import express from "express";
import isAuth from "../middleware/isAuth";
import isSuper from "../middleware/isSuper";

import * as SubscriptionController from "../controllers/SubscriptionController";
import salesFeature from "../middleware/salesFeature";

const subscriptionRoutes = express.Router();

subscriptionRoutes.post("/subscription", salesFeature, isAuth,SubscriptionController.createSubscription);

// Registra no provedor, com as credenciais da plataforma, para onde vão os avisos.
subscriptionRoutes.post("/subscription/create/webhook", salesFeature, isAuth, isSuper, SubscriptionController.createWebhook);
subscriptionRoutes.post("/subscription/webhook/:type?", salesFeature, SubscriptionController.webhook);
subscriptionRoutes.post("/subscription/webhook/pix/:type?", salesFeature, SubscriptionController.webhook);
subscriptionRoutes.post("/subscription/stripewebhook/:type?", salesFeature, SubscriptionController.stripewebhook);
subscriptionRoutes.post("/subscription/mercadopagowebhook/:type?", salesFeature, SubscriptionController.mercadopagowebhook);
subscriptionRoutes.post("/subscription/asaaswebhook/:type?", salesFeature, SubscriptionController.asaaswebhook);

export default subscriptionRoutes;
