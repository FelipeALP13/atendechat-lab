import { Request, Response } from "express";
import AppError from "../errors/AppError";
import User from "../models/User";
import * as Funnel from "../services/FunnelService";

// O perfil é lido do banco: quem perdeu acesso a contatos também perde o funil.
export const actorOf =async (req: Request): Promise<Funnel.Actor> => {
  const { companyId } = req.user;
  const user = await User.findOne({ where: { id: req.user.id, companyId } });
  const isAdmin = user?.profile === "admin";
  if (!user || (!isAdmin && user.showContacts !== "enabled")) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  return { id: user.id, companyId, isAdmin };
};

export const index = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Funnel.getBoard(await actorOf(req)));

export const store = async (req: Request, res: Response): Promise<Response> =>
  res.status(201).json(await Funnel.createDeal(await actorOf(req), req.body));

export const update = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Funnel.updateDeal(await actorOf(req), Number(req.params.id) || 0, req.body));

export const move = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Funnel.moveDeal(await actorOf(req), Number(req.params.id) || 0, req.body));

export const remove = async (req: Request, res: Response): Promise<Response> => {
  await Funnel.deleteDeal(await actorOf(req), Number(req.params.id) || 0);
  return res.status(204).send();
};

export const history = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Funnel.dealHistory(await actorOf(req), Number(req.params.id) || 0));

export const stages = async (req: Request, res: Response): Promise<Response> => {
  await Funnel.saveStages(await actorOf(req), req.body);
  return res.status(204).send();
};
