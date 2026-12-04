import { Request, Response } from "express";
import * as Yup from "yup";
import Gerencianet from "gn-api-sdk-typescript";
import AppError from "../errors/AppError";

import options from "../config/Gn";
import Invoices from "../models/Invoices";
import Setting from "../models/Setting";
import Stripe from 'stripe';
var axios = require('axios');
import logger from "../utils/logger";
import { ConfirmedPayment, settleInvoice } from "../services/BillingService/settleInvoice";
import { verifyAsaas, verifyMercadoPago, verifyPix, verifyStripe } from "../services/BillingService/verifyPayment";

// const app = express();

export const index = async (req: Request, res: Response): Promise<Response> => {
  const gerencianet = new Gerencianet(options);

  return res.json(gerencianet.getSubscriptions());
};

export const createSubscription = async (
  req: Request,
  res: Response
): Promise<Response> => {

  //let mercadopagoURL;
  let stripeURL;
  let pix;
  let qrcode;
  let asaasURL;

  let key_STRIPE_PRIVATE = null;
  let key_MP_ACCESS_TOKEN = null;
  let key_GERENCIANET_PIX_KEY = null;
  let key_ASAAS_TOKEN = null;

  try {

    const buscacompanyId = 1;

    const getasaastoken = await Setting.findOne({
      where: { companyId: buscacompanyId, key: "asaastoken" },
    });
    key_ASAAS_TOKEN = getasaastoken?.value;

    const getmptoken = await Setting.findOne({
      where: { companyId: buscacompanyId, key: "mpaccesstoken" },
    });
    key_MP_ACCESS_TOKEN = getmptoken?.value;

    const getstripetoken = await Setting.findOne({
      where: { companyId: buscacompanyId, key: "stripeprivatekey" },
    });
    key_STRIPE_PRIVATE = getstripetoken?.value;

    const getpixchave = await Setting.findOne({
      where: { companyId: buscacompanyId, key: "efichavepix" },
    });
    key_GERENCIANET_PIX_KEY = getpixchave?.value;

  } catch (error) {
    console.error("Error retrieving settings:", error);
  }

  const gerencianet = new Gerencianet(options);
  const { companyId } = req.user;

  const schema = Yup.object().shape({
    invoiceId: Yup.number().integer().positive().required()
  });

  if (!(await schema.isValid(req.body))) {
    console.log("Erro linha 32")
    throw new AppError("Dados Incorretos - Contate o Suporte!", 400);
  }

  const invoice = await Invoices.findOne({ where: { id: req.body.invoiceId, companyId } });
  if (!invoice) throw new AppError("ERR_NO_INVOICE_FOUND", 404);
  if (invoice.status === "paid") throw new AppError("Esta fatura já está paga", 409);

  const invoiceId = invoice.id;
  const valor = Number(invoice.value);
  const valorext = valor;
  const price = valor.toFixed(2);

  async function createMercadoPagoPreference() {
    if (key_MP_ACCESS_TOKEN) {
      const mercadopago = require("mercadopago");
      mercadopago.configure({
        access_token: key_MP_ACCESS_TOKEN
      });

      let preference = {
        external_reference: String(invoiceId),
        notification_url: String(process.env.MP_NOTIFICATION_URL),
        items: [
          {
            title: `#Fatura:${invoiceId}`,
            unit_price: valor,
            quantity: 1
          }
        ]
      };

      try {
        const response = await mercadopago.preferences.create(preference);
        let mercadopagoURLb = response.body.init_point;
        return mercadopagoURLb; // Retorna o valor para uso externo
      } catch (error) {
        console.log(error);
        return null; // Em caso de erro, retorna null ou um valor padrão adequado
      }
    }
  }

  const mercadopagoURL = await createMercadoPagoPreference();

  if (key_ASAAS_TOKEN && valor > 10) {

    var optionsGetAsaas = {
      method: 'POST',
      url: `https://api.asaas.com/v3/paymentLinks`,
      headers: {
        'Content-Type': 'application/json',
        'access_token': key_ASAAS_TOKEN
      },
      data: {
        "name": `#Fatura:${invoiceId}`,
        "description": `#Fatura:${invoiceId}`,
        //"endDate": "2021-02-05",
        "value": valor,
        //"value": "50",
        "billingType": "UNDEFINED",
        "chargeType": "DETACHED",
        "dueDateLimitDays": 1,
        "subscriptionCycle": null,
        "maxInstallmentCount": 1,
        "notificationEnabled": true
      }
    };


    try {
      const response = await axios.request(optionsGetAsaas);
      asaasURL = response.data.url;
    } catch (error) {
      logger.warn(`Asaas recusou o link da fatura ${invoiceId}: ${error.message}`);
    }
  }

  //console.log(asaasURL);



  if (key_STRIPE_PRIVATE) {

    const stripe = new Stripe(key_STRIPE_PRIVATE, {
    });

    const sessionStripe = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: `#Fatura:${invoiceId}`,
            },
            unit_amount: Math.round(valor * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      client_reference_id: String(invoiceId),
      success_url: process.env.STRIPE_OK_URL,
      cancel_url: process.env.STRIPE_CANCEL_URL,
    });


    stripeURL = sessionStripe.url;

  }

  if (key_GERENCIANET_PIX_KEY) {

    const body = {
      calendario: {
        expiracao: 3600
      },
      valor: {
        original: price
      },
      chave: key_GERENCIANET_PIX_KEY,
      solicitacaoPagador: `#Fatura:${invoiceId}`
    };

    try {

      pix = await gerencianet.pixCreateImmediateCharge(null, body);

      qrcode = await gerencianet.pixGenerateQRCode({
        id: pix.loc.id
      });



    } catch (error) {
      console.log(error);
      //throw new AppError("Validation fails", 400);
    }

  }

  return res.json({
    ...pix,
    valorext,
    qrcode,
    stripeURL,
    mercadopagoURL,
    asaasURL,
  });


};

export const createWebhook = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const schema = Yup.object().shape({
    chave: Yup.string().required(),
    url: Yup.string().required()
  });

  try {
    await schema.validate(req.body, { abortEarly: false });
  } catch (err) {
    if (err instanceof Yup.ValidationError) {
      const errors = err.errors.join('\n');
      throw new AppError(`Validation error(s):\n${errors}`, 400);
    } else {
      throw err;
    }
  }

  const { chave, url } = req.body;

  const body = {
    webhookUrl: url
  };

  const params = {
    chave
  };

  try {
    const gerencianet = new Gerencianet(options);
    const create = await gerencianet.pixConfigWebhook(params, body);
    return res.json(create);
  } catch (error) {
    logger.error(`Falha ao registrar o webhook Pix: ${error.message}`);
    throw new AppError("Não foi possível registrar o webhook no provedor", 502);
  }
};

// Falha ao consultar o provedor responde 500, para ele reenviar o aviso depois.
const confirm = async (
  res: Response,
  origin: string,
  verify: () => Promise<ConfirmedPayment | null>
): Promise<Response> => {
  try {
    const payment = await verify();
    const settled = payment ? await settleInvoice(payment) : false;
    return res.json({ ok: settled });
  } catch (error) {
    logger.error(`Aviso de pagamento (${origin}) não verificado: ${error.message}`);
    return res.status(500).json({ ok: false });
  }
};

export const webhook = async (req: Request, res: Response): Promise<Response> => {
  if (req.body?.evento === "teste_webhook" || !Array.isArray(req.body?.pix)) {
    return res.json({ ok: true });
  }
  try {
    const gerencianet = new Gerencianet(options);
    for (const pix of req.body.pix.slice(0, 20)) {
      const payment = await verifyPix(gerencianet, pix?.txid);
      if (payment) await settleInvoice(payment);
    }
    return res.json({ ok: true });
  } catch (error) {
    logger.error(`Aviso de pagamento (pix) não verificado: ${error.message}`);
    return res.status(500).json({ ok: false });
  }
};

export const stripewebhook = async (req: Request, res: Response): Promise<Response> => {
  if (req.body?.type !== "checkout.session.completed") return res.json({ ok: true });
  return confirm(res, "stripe", () => verifyStripe(req.body.data?.object?.id));
};

export const mercadopagowebhook = async (req: Request, res: Response): Promise<Response> => {
  if (req.body?.action !== "payment.updated") return res.json({ ok: true });
  return confirm(res, "mercadopago", () => verifyMercadoPago(req.body.data?.id));
};

export const asaaswebhook = async (req: Request, res: Response): Promise<Response> => {
  if (req.body?.event !== "PAYMENT_RECEIVED") return res.json({ ok: false });
  return confirm(res, "asaas", () => verifyAsaas(req.body.payment?.id));
};
