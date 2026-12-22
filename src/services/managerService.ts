import type { Manager, ManagerRole } from "../generated/prisma/client.js";
import {
  findManagerByEmail,
  findManagerById,
  saveManager,
} from "../repositories/managerRepository.js";
import { hash, verify } from "@node-rs/argon2";

export async function registerManager(manager: {
  name: string;
  email: string;
  password: string;
}): Promise<Pick<Manager, "id" | "name" | "email" | "createdAt">> {
  const existingManager = await findManagerByEmail(manager.email);
  if (existingManager) {
    throw new Error("Manager with this email already exists");
  }

  const passwordHash = await hash(manager.password);
  const savedManager = await saveManager({
    name: manager.name,
    email: manager.email,
    passwordHash,
  });
  return {
    id: savedManager.id,
    name: savedManager.name,
    email: savedManager.email,
    createdAt: savedManager.createdAt,
  };
}

export async function authenticateManager(
  email: string,
  password: string,
): Promise<Pick<Manager, "id" | "name" | "email" | "createdAt">> {
  const manager = await findManagerByEmail(email);
  if (!manager) {
    throw new Error("Invalid email or password");
  }
  const isPasswordValid = await verify(manager.passwordHash, password);
  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }
  return {
    id: manager.id,
    name: manager.name,
    email: manager.email,
    createdAt: manager.createdAt,
  }
}

export async function getManagerRole(managerId: string): Promise<ManagerRole | undefined> {
  const manager = await findManagerById(managerId);
  return manager?.role;
}