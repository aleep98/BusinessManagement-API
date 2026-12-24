import type { Product, CreateProductInput } from "../types/product.js";
import type { MovementType, StockMovement } from "../types/stockMovement.js";
import type { ProductRevision } from "../generated/prisma/client.js";
import { randomUUID } from "node:crypto";
import {
  countMovementsByProductId,
  findMovementsByProductId,
} from "../repositories/stockMovementRepository.js";
import {
  saveProduct,
  findAllProducts,
  findProductById,
  replaceProduct,
  findProductsByCategory,
  findProductsWithStockAtMost,
  countProducts,
  saveProductRevision,
  findProductRevisions
} from "../repositories/productRepository.js";
import type { UpdateProductInput, ProductPagination, ProductSortField, SortOrder } from "../types/product.js";
import type { StockMovementPagination } from "../types/stockMovement.js";
import { saveStockAdjustment } from "../repositories/stockAdjustmentRepository.js";

export async function createProduct(
  product: CreateProductInput,
): Promise<Product> {
  if (product.price <= 0 || product.quantityInStock < 0) {
    throw new Error(
      "The price must be greater than zero, and quantity must be zero or greater",
    );
  }

  const date = new Date();

  const myProduct: Product = {
    id: randomUUID(),
    name: product.name,
    description: product.description,
    price: product.price,
    quantityInStock: product.quantityInStock,
    category: product.category,
    createdAt: date,
    updatedAt: date,
  };
  const savedProduct = await saveProduct(myProduct);
  return savedProduct;
}

export async function getProductById(
  productId: string,
): Promise<Product | undefined> {
  return findProductById(productId);
}

export async function listProducts(
  page: number,
  limit: number,
  sortField: ProductSortField = 'name',
  sortOrder: SortOrder = 'asc',
  category?: string,
  search?: string
): Promise<ProductPagination> {
  const skip = (page - 1) * limit;

  const products =
    category === undefined
      ? await findAllProducts(skip, limit, sortField, sortOrder, search)
      : await findProductsByCategory(skip, limit, sortField, sortOrder, category, search);

  const totalProducts = await countProducts(category, search);
  const totalPages = Math.ceil(totalProducts / limit);

  return {
    products,
    pagination: {
      page,
      limit,
      totalProducts,
      totalPages,
    },
  };
}

export function calculateNewStock(
  currentStock: number,
  movementType: MovementType,
  quantity: number,
): number {
  if (quantity <= 0)
    throw new Error("The quantity cannot be less than or equal to zero!");

  if (movementType === "entry") {
    return currentStock + quantity;
  }

  if (quantity > currentStock) {
    throw new Error("The quantity exceeded the stock.");
  } else {
    return currentStock - quantity;
  }
}

export function updateProductStock(
  product: Product,
  movementType: MovementType,
  quantity: number,
): Product {
  const newStock = calculateNewStock(
    product.quantityInStock,
    movementType,
    quantity,
  );
  return {
    ...product,
    quantityInStock: newStock,
    updatedAt: new Date(),
  };
}

export async function updateProduct(
  productId: string,
  changes: UpdateProductInput, managerId: string
): Promise<Product | undefined> {
  const currentProduct = await findProductById(productId);

  if (currentProduct === undefined) {
     return undefined;
  }

  await saveProductRevision(currentProduct, managerId);

  const updatedProduct: Product = {
    ...currentProduct,
    ...changes,
    updatedAt: new Date(),
  };

  if (!(await replaceProduct(updatedProduct))) {
    return undefined;
  }

  return updatedProduct;
}

export function listProductRevisions(productId: string) {
  return findProductRevisions(productId);
}

export function createStockMovement(
  product: Product,
  movementType: MovementType,
  quantity: number,
  reason: string | undefined,
  managerId: string
): StockMovement {
  return {
    id: randomUUID(),
    productId: product.id,
    quantity: quantity,
    createdAt: new Date(),
    type: movementType,
    reason : reason ?? null,
    managerId
  };
}

export async function adjustStock(
  product: Product,
  movementType: MovementType,
  quantity: number,
  reason: string | undefined,
  managerId: string
  
): Promise<{ updatedProduct: Product; movement: StockMovement }> {
  const updatedProduct = updateProductStock(product, movementType, quantity);
  
  const movement = createStockMovement(product, movementType, quantity, reason, managerId);

  return saveStockAdjustment(updatedProduct, movement);
}

export async function listStockMovementsByProductId(
  productId: string, page: number, limit: number, movementType?: MovementType, fromDate?: Date, toDate?: Date
): Promise<StockMovementPagination> {
  const skip = (page - 1) * limit;
  const movements = await findMovementsByProductId(productId, skip, limit, movementType, fromDate, toDate);
  const totalMovements = await countMovementsByProductId(productId, movementType, fromDate, toDate);

  return {
    movements,
    pagination: {
      page,
      limit,
      totalMovements,
      totalPages: Math.ceil(totalMovements / limit),
    },
  };
  
}

export async function listLowStockProducts(
  threshold: number,
): Promise<Product[]> {
  return findProductsWithStockAtMost(threshold);
}
