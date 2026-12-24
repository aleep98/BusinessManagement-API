import type { Request, Response } from "express";
import { createStockMovementSchema } from "../schemas/createStockMovementSchema.js";
import {
  adjustStock,
  getProductById,
  listStockMovementsByProductId,
} from "../services/productService.js";

export async function createStockMovementController(
  req: Request,
  res: Response,
) {
  const id = req.params.id;
  if (typeof id !== "string")
    return res.status(400).json({
      success: false,
    });

  const managerId = res.locals.managerId;

  if (typeof managerId !== "string") {
    return res.status(401).json({ error: "Access token required." });
  }

  const result = createStockMovementSchema.safeParse(req.body);

  if (result.success === false) {
    return res.status(400).json({ errors: result.error.issues });
  }

  const product = await getProductById(id);
  if (product === undefined) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found!" });
  }
  try {
    const adjustment = await adjustStock(
      product,
      result.data.type,
      result.data.quantity,
      result.data.reason,
      managerId,
    );
    return res.status(201).json(adjustment);
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unexpected error.",
    });
  }
}

export async function listStockMovementsController(
  req: Request,
  res: Response,
) {
  const id = req.params.id;
  const rawType = req.query.type;
  const rawPage = req.query.page;
  const rawLimit = req.query.limit;

  const rawFromDate = req.query.from;
  const rawToDate = req.query.to;

  if (
    (rawFromDate !== undefined && typeof rawFromDate !== "string") ||
    (rawToDate !== undefined && typeof rawToDate !== "string")
  ) {
    return res.status(400).json({ message: "Invalid date parameters." });
  }

  const fromDate =
    rawFromDate === undefined ? undefined : new Date(rawFromDate);
  const toDate = rawToDate === undefined ? undefined : new Date(rawToDate);

  if (fromDate !== undefined && toDate !== undefined && fromDate > toDate) {
    return res.status(400).json({
      message: "`from` must be earlier than or equal to `to`.",
    });
  }

  if (
    (fromDate !== undefined && Number.isNaN(fromDate.getTime())) ||
    (toDate !== undefined && Number.isNaN(toDate.getTime()))
  ) {
    return res.status(400).json({ message: "Invalid date format." });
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
    return res.status(400).json({
      message:
        "Page must be a positive integer and limit must be between 1 and 100.",
    });
  }

  if (
    rawType !== undefined &&
    (typeof rawType !== "string" || (rawType !== "entry" && rawType !== "loss"))
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid movement type. Use 'entry' or 'loss'.",
    });
  }

  if (typeof id !== "string")
    return res.status(400).json({
      success: false,
    });

  const product = await getProductById(id);

  if (product === undefined) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found!" });
  }
  const movements = await listStockMovementsByProductId(
    id,
    page,
    limit,
    rawType,
    fromDate,
    toDate,
  );
  return res.json(movements);
}
