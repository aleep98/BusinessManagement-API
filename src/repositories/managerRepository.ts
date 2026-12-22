import { prisma } from "../database/prismaClient.js";
import type { Manager } from "../generated/prisma/client.js";

export async function saveManager(manager: { name: string; email: string; passwordHash: string }): Promise<Manager> {
     return prisma.manager.create({
        data: manager
  })
}

export async function findManagerByEmail(email: string): Promise<Manager | undefined> {
    const manager = await prisma.manager.findUnique({ where: { email } });
    return manager ?? undefined;
}

export async function findManagerById(managerId: string): Promise<Manager | undefined> {
    const manager = await prisma.manager.findUnique({ where: { id: managerId } });
    return manager ?? undefined;
}