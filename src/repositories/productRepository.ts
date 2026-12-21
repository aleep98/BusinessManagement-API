import type { Product, ProductSortField, SortOrder } from "../types/product.js";
import type { ProductRevision } from "../generated/prisma/client.js";
import { prisma } from "../database/prismaClient.js";

export async function saveProduct(product: Product): Promise<Product> {
  return prisma.product.create({ data: product });
}

export async function findAllProducts(
  skip: number,
  take: number,
  sortField: ProductSortField,
  sortOrder: SortOrder,
  search?: string,
): Promise<Product[]> {
  const whereClause =
    search === undefined
      ? {}
      : {
          OR: [
            { name: { contains: search } },
            { description: { contains: search } },
          ],
        };
  return prisma.product.findMany({
    skip,
    take,
    orderBy: { [sortField]: sortOrder },
    where: whereClause,
  });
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

export async function findProductsByCategory(
  skip: number,
  take: number,
  sortField: ProductSortField,
  sortOrder: SortOrder,
  category: string,
  search?: string,
): Promise<Product[]> {
  const whereClause =
    search === undefined
      ? { category }
      : {
          category,
          OR: [
            { name: { contains: search } },
            { description: { contains: search } },
          ],
        };
  return prisma.product.findMany({
    where: whereClause,
    skip,
    take,
    orderBy: { [sortField]: sortOrder },
  });
}

export async function findProductsWithStockAtMost(
  threshold: number,
): Promise<Product[]> {
  const result = await prisma.product.findMany({
    where: { quantityInStock: { lte: threshold } },
  });
  return result;
}

export async function saveProductRevision(
  product: Product,
  managerId: string,
): Promise<ProductRevision> {
  return prisma.productRevision.create({
    data: {
      productId: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      quantityInStock: product.quantityInStock,
      category: product.category,
      managerId: managerId,
    },
  });
}

export async function findProductRevisions(
  productId: string,
) {
  return prisma.productRevision.findMany({
    where: { productId: productId },
    orderBy: { changedAt: "desc" },
    include: {
      manager: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export function countProducts(
  category?: string,
  search?: string,
): Promise<number> {
  const whereClause = {
    ...(category !== undefined ? { category } : {}),
    ...(search !== undefined
      ? {
          OR: [
            { name: { contains: search } },
            { description: { contains: search } },
          ],
        }
      : {}),
  };
  return prisma.product.count({ where: whereClause });
}
