import { prisma } from "../database/prismaClient.js";
import type { Product } from "../types/product.js";
import type { StockMovement } from "../types/stockMovement.js";

export async function saveStockAdjustment(
  updatedProduct: Product,
  movement: StockMovement,
): Promise<{ updatedProduct: Product; movement: StockMovement }> {
  return prisma.$transaction(async (tx) => {
    const savedProduct = await tx.product.update({
      where: { id: updatedProduct.id },
      data: {
        name: updatedProduct.name,
        description: updatedProduct.description,
        price: updatedProduct.price,
        category: updatedProduct.category,
        quantityInStock: updatedProduct.quantityInStock,
      },
    });
    const savedMovement = await tx.stockMovement.create({
      data: {
        productId: movement.productId,
        quantity: movement.quantity,
        type: movement.type,
        reason: movement.reason,
        managerId: movement.managerId,
      },
    });
    return { updatedProduct: savedProduct, movement: savedMovement };
  });
}
