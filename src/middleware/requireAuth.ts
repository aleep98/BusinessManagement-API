import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../services/tokenService.js";
import { getManagerRole } from "../services/managerService.js";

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

export async function requireAdmin(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const managerId = res.locals.managerId;

  if (typeof managerId !== "string") {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  try {
    const role = await getManagerRole(managerId);

    if (role !== "ADMIN") {
      res.status(403).json({ error: "Administrator access required." });
      return;
    }

    next();
  } catch (error) {
    console.error("Error checking manager role:", error);
    res.status(500).json({ error: "Internal server error." });
  }
}