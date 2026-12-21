import { createManagerSchema } from "../schemas/createManagerSchema.js";
import { loginManagerSchema } from "../schemas/loginManagerSchema.js";
import {
  authenticateManager,
  registerManager,
} from "../services/managerService.js";
import type { Request, Response } from "express";
import { createAccessToken } from "../services/tokenService.js";

export async function createManagerController(
  req: Request,
  res: Response,
): Promise<void> {
  const result = createManagerSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      error: "Dados inválidos para cadastro de gerente.",
      details: result.error.flatten(),
    });
    return;
  }

  try {
    const manager = await registerManager(result.data);
    res.status(201).json(manager);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Manager with this email already exists"
    ) {
      res.status(409).json({ error: "Email already registered." });
      return;
    }

    console.error("Error creating manager:", error);
    res.status(500).json({ error: "Internal server error." });
  }
}

export async function loginManagerController(
  req: Request,
  res: Response,
): Promise<void> {
  const result = loginManagerSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      error: "Login Error: Invalid email or password.",
      details: result.error.flatten(),
    });
    return;
  }
  try {
    const manager = await authenticateManager(
      result.data.email,
      result.data.password,
    );

    const accessToken = await createAccessToken(manager.id);
    res.status(200).json({ manager, accessToken });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Invalid email or password"
    ) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    console.error("Error logging in manager:", error);
    res.status(500).json({ error: "Internal server error." });
  }
}
