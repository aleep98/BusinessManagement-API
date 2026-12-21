import { Router } from "express";
import { createManagerController, loginManagerController } from "../controllers/managerController.js";

const router = Router();

router.post("/", createManagerController);
router.post("/login", loginManagerController);

export default router;