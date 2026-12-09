import { Request, Response } from "express";
import AppError from "../errors/AppError";

import AuthUserService from "../services/UserServices/AuthUserService";
import { loginLimiter } from "../helpers/loginLimiter";
import { redisClient } from "../libs/redisClient";
import { SendRefreshToken } from "../helpers/SendRefreshToken";
import { RefreshTokenService } from "../services/AuthServices/RefreshTokenService";
import FindUserFromToken from "../services/AuthServices/FindUserFromToken";
import User from "../models/User";
import { SerializeUser } from "../helpers/SerializeUser";

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { email, password } = req.body;

  const limiter = loginLimiter(redisClient);
  await limiter.check(email, req.ip);

  let session: Awaited<ReturnType<typeof AuthUserService>>;
  try {
    session = await AuthUserService({ email, password });
  } catch (error: any) {
    if (error?.message === "ERR_INVALID_CREDENTIALS") {
      await limiter.failed(email, req.ip);
    }
    throw error;
  }
  await limiter.succeeded(email, req.ip);

  const { token, serializedUser, refreshToken } = session;

  SendRefreshToken(res, refreshToken);

  return res.status(200).json({
    token,
    user: serializedUser
  });
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const token: string = req.cookies.jrt;

  if (!token) {
    throw new AppError("ERR_SESSION_EXPIRED", 401);
  }

  const { user, newToken, refreshToken } = await RefreshTokenService(
    res,
    token
  );

  SendRefreshToken(res, refreshToken);

  return res.json({ token: newToken, user });
};

export const me = async (req: Request, res: Response): Promise<Response> => {
  const token: string = req.cookies.jrt;
  const user = await FindUserFromToken(token);
  if (!token) {
    throw new AppError("ERR_SESSION_EXPIRED", 401);
  }
  const serializedUser = await SerializeUser(user);
  return res.json({ user: serializedUser });
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id } = req.user;
  if (id) {
    const user = await User.findByPk(id);
    await user.update({ online: false });
  }
  res.clearCookie("jrt");

  return res.send();
};
