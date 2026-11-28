import type { StockMovement } from "../types/stockMovement.js";
import { prisma } from "../database/prismaClient.js";

export async function saveMovement(
  movement: StockMovement,
): Promise<StockMovement> {
  return prisma.stockMovement.create({ data: movement });
}

export async function findMovementsByProductId(
  productId: string,
): Promise<StockMovement[]> {
  return prisma.stockMovement.findMany({ where: { productId } });
}
