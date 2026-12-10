import type { MovementType, StockMovement } from "../types/stockMovement.js";
import { prisma } from "../database/prismaClient.js";

export async function saveMovement(
  movement: StockMovement,
): Promise<StockMovement> {
  return prisma.stockMovement.create({ data: movement });
}

export async function findMovementsByProductId(
  productId: string,
  skip: number,
  take: number,
  movementType?: MovementType,
  fromDate?: Date,
  toDate?: Date,
): Promise<StockMovement[]> {
  const createdAtFilter = {
    ...(fromDate !== undefined ? { gte: fromDate } : {}),
    ...(toDate !== undefined ? { lte: toDate } : {}),
  };

  const whereClause = {
    productId,
    ...(movementType !== undefined ? { type: movementType } : {}),
    ...(fromDate !== undefined || toDate !== undefined
      ? { createdAt: createdAtFilter }
      : {}),
  };
  return prisma.stockMovement.findMany({
    where: whereClause,
    skip,
    take,
    orderBy: { createdAt: "desc" },
  });
}

export async function countMovementsByProductId(
  productId: string,
  movementType?: MovementType,
  fromDate?: Date,
  toDate?: Date,
): Promise<number> {
  const createdAtFilter = {
    ...(fromDate !== undefined ? { gte: fromDate } : {}),
    ...(toDate !== undefined ? { lte: toDate } : {}),
  };
  const whereClause = {
    productId,
    ...(movementType !== undefined ? { type: movementType } : {}),
    ...(fromDate !== undefined || toDate !== undefined
      ? { createdAt: createdAtFilter }
      : {}),
  };
  return prisma.stockMovement.count({ where: whereClause });
}
