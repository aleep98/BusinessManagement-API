import { type Request, type Response } from "express";
import {
  createProduct,
  getProductById,
  listLowStockProducts,
  listProductRevisions,
  listProducts,
  updateProduct,
} from "../services/productService.js";
import { createProductSchema } from "../schemas/createProductSchema.js";
import { updateProductSchema } from "../schemas/updateProductSchema.js";

export async function listProductsController(req: Request, res: Response) {
  const rawPage = req.query.page;
  const rawLimit = req.query.limit;
  const rawSortBy = req.query.sortBy;
  const rawOrder = req.query.order;
  
  const selectedSortBy = rawSortBy ?? "name";
  const selectedOrder = rawOrder ?? "asc";
  const rawSearch = req.query.search;

  if (rawSearch !== undefined && typeof rawSearch !== "string") {
    return res.status(400).json({ message: "Invalid search parameter." });
  }

  const search = rawSearch?.trim() || undefined;

  if (
    selectedSortBy !== "name" &&
    selectedSortBy !== "price" &&
    selectedSortBy !== "quantityInStock"
  ) {
    return res.status(400).json({ message: "Invalid sort field." });
  }

  if (
    selectedOrder !== "asc" &&
    selectedOrder !== "desc"
  ) {
    return res.status(400).json({ message: "Invalid sort order." });
  }

  if (
    (rawPage !== undefined && typeof rawPage !== "string") ||
    (rawLimit !== undefined && typeof rawLimit !== "string")
  ) {
    return res.status(400).json({ message: "Invalid pagination parameters." });
  }

  const page = rawPage === undefined ? 1 : Number(rawPage);
  const limit = rawLimit === undefined ? 10 : Number(rawLimit);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return res
      .status(400)
      .json({
        message:
          "Page must be a positive integer and limit must be between 1 and 100.",
      });
  }

  const category = req.query.category;

  if (category !== undefined && typeof category !== "string") {
    return res.status(400).json({ message: "Invalid category." });
  }
  return res.json(await listProducts(page, limit, selectedSortBy, selectedOrder, category, search));
}

export async function createProductController(req: Request, res: Response) {
  const result = createProductSchema.safeParse(req.body);
  if (result.success === false) {
    return res.status(400).json({ errors: result.error.issues });
  }
  const newProduct = await createProduct(result.data);
  return res.status(201).json(newProduct);
}

export async function getProductByIdController(req: Request, res: Response) {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }
  const product = await getProductById(id);
  if (product === undefined) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found!" });
  }
  return res.json(product);
}

export async function updateProductController(req: Request, res: Response) {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({
      success: false,
    });
  }
  const result = updateProductSchema.safeParse(req.body);

  if (result.success === false) {
    return res.status(400).json({ errors: result.error.issues });
  }

  const changes = result.data;

  if (Object.keys(changes).length === 0) {
    return res.status(400).json({
      sucesso: false,
      message: "No valid fields were provided for update.",
    });
  }

  const updatedProduct = await updateProduct(id, changes, res.locals.managerId);
  if (updatedProduct === undefined) {
    return res.status(404).json({ errors: "Product not found." });
  }

  return res.json(updatedProduct);
}

export async function listLowStockProductsController(
  req: Request,
  res: Response,
) {
  const rawThreshold = req.query.threshold;

  if (typeof rawThreshold !== "string" || rawThreshold.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "The threshold query parameter is required.",
    });
  }

  const threshold = Number(rawThreshold);

  if (!Number.isFinite(threshold) || threshold < 0) {
    return res.status(400).json({
      success: false,
      message: "Threshold must be a number greater than or equal to zero.",
    });
  }

  return res.json(await listLowStockProducts(threshold));
}

export async function getProductRevisionsController(req: Request, res: Response) {
  const productId = req.params.id;

  if (typeof productId !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",

    });

    
  }
  const product = await getProductById(productId);

  if (product === undefined) {
    return res.status(404).json({
      success: false,
      message: "Product not found!",
    });
  }


  const productRevisions = await listProductRevisions(productId);
  return res.json(productRevisions);
}