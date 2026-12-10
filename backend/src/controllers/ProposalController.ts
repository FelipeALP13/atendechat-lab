import { Request, Response } from "express";
import * as Proposals from "../services/ProposalService";
import { actorOf } from "./FunnelController";

// Mesma regra de acesso do funil: administrador ou quem vê contatos.
const idOf = (req: Request) => Number(req.params.id) || 0;

export const index = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Proposals.list(await actorOf(req)));

export const store = async (req: Request, res: Response): Promise<Response> =>
  res.status(201).json(await Proposals.create(await actorOf(req), req.body));

export const update = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Proposals.update(await actorOf(req), idOf(req), req.body));

export const duplicate = async (req: Request, res: Response): Promise<Response> =>
  res.status(201).json(await Proposals.duplicate(await actorOf(req), idOf(req)));

export const send = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Proposals.send(await actorOf(req), idOf(req)));

export const status = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Proposals.setStatus(await actorOf(req), idOf(req), req.body));

export const remove = async (req: Request, res: Response): Promise<Response> => {
  await Proposals.remove(await actorOf(req), idOf(req));
  return res.status(204).send();
};
