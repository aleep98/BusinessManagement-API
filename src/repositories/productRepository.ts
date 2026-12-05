import type { Product, ProductSortField, SortOrder } from "../types/product.js";
import { prisma } from "../database/prismaClient.js";

export async function saveProduct(product: Product): Promise<Product> {
  return prisma.product.create({ data: product });
}

export async function findAllProducts(skip: number, take: number, sortField: ProductSortField, sortOrder: SortOrder): Promise<Product[]> {
  return prisma.product.findMany({ skip, take, orderBy: { [sortField]: sortOrder } });
}

export async function findProductById(
  productId: string,
): Promise<Product | undefined> {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  return product ?? undefined;
}

export async function replaceProduct(product: Product): Promise<boolean> {
  const result = await prisma.product.updateMany({
    where: { id: product.id },
    data: {
      name: product.name,
      price: product.price,
      description: product.description,
      quantityInStock: product.quantityInStock,
      category: product.category,
    },
  });
  return result.count > 0;
}

export async function findProductsByCategory(skip: number, take: number, sortField: ProductSortField, sortOrder: SortOrder,
  category: string,
): Promise<Product[]> {
  return prisma.product.findMany({ where: { category }, skip, take, orderBy: { [sortField]: sortOrder } });
}

export async function findProductsWithStockAtMost(
  threshold: number,
): Promise<Product[]> {
  const result = await prisma.product.findMany({
    where: { quantityInStock: { lte: threshold } },
  });
  return result;
}

export function countProducts(category?: string): Promise<number> {
  if (category !== undefined) {
    return prisma.product.count({ where: { category } });
  }
  return prisma.product.count();
}
