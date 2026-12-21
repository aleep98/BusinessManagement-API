import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../services/tokenService.js";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authorization = req.header("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Access token required." });
    return;
  }

  const token = authorization.slice("Bearer ".length);

  try {
    res.locals.managerId = await verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired access token." });
  }
}