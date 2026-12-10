import { Response } from "express";

export const SendRefreshToken = (res: Response, token: string): void => {
  // Secure só quando o backend é publicado em HTTPS; no laboratório (HTTP) o
  // navegador descartaria o cookie.
  res.cookie("jrt", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: String(process.env.BACKEND_URL || "").startsWith("https://")
  });
};
