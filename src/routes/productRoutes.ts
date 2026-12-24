import { Router } from "express";
import {
  createProductController,
  getProductByIdController,
  listLowStockProductsController,
  listProductsController,
  updateProductController,
  getProductRevisionsController,
} from "../controllers/productController.js";
import { createStockMovementController, listStockMovementsController } from "../controllers/stockMovementController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.patch("/:id", requireAuth, updateProductController);
router.get("/", listProductsController);
router.post("/", requireAuth, createProductController);
router.get("/:id/revisions", getProductRevisionsController);
router.get("/low-stock", listLowStockProductsController);
router.get("/:id", getProductByIdController);
router.post("/:id/stock-movements", requireAuth, createStockMovementController);
router.get("/:id/stock-movements", listStockMovementsController);

export default router;
