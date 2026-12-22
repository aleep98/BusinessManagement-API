import { Router } from "express";
import { createManagerController, loginManagerController } from "../controllers/managerController.js";
import { requireAdmin, requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.post("/", requireAuth, requireAdmin, createManagerController);
router.post("/login", loginManagerController);

export default router;