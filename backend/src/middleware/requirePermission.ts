import { Request, Response, NextFunction } from "express";
import AppError from "../errors/AppError";
import User from "../models/User";
import { isAdminPerson } from "../helpers/access";

export type PermissionFlag = "allowConnections" | "showCampaign" | "showFlow";

/**
 * Administrador passa sempre; os demais só com a permissão marcada no cadastro.
 * Sem permissão informada, a rota é só de administrador.
 */
const requirePermission =
  (flag?: PermissionFlag) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const user = await User.findByPk(req.user.id);

    if (!isAdminPerson(user) && !(flag && user?.[flag] === "enabled")) {
      throw new AppError("ERR_NO_PERMISSION", 403);
    }

    next();
  };

export default requirePermission;
