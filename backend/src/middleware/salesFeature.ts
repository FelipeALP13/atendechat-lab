import { Request, Response, NextFunction } from "express";

import AppError from "../errors/AppError";
import { salesEnabled } from "../helpers/salesEnabled";

const salesFeature = (
  _req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!salesEnabled()) throw new AppError("ERR_NOT_FOUND", 404);
  next();
};

export default salesFeature;
