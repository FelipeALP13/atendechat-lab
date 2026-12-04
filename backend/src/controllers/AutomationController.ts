import { Request, Response } from "express";
import AppError from "../errors/AppError";
import User from "../models/User";
import { overview } from "../services/AutomationService";

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  // Perfil lido do banco, não do token.
  const user = await User.findOne({ where: { id: req.user.id, companyId } });
  if (user?.profile !== "admin") throw new AppError("ERR_NO_PERMISSION", 403);
  return res.json(await overview(companyId));
};
