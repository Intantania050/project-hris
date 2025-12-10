// routes/dashboard.route.ts
import { Router } from "express";
import DashboardController from "../controllers/dashboardController";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

// Protected endpoint
router.get("/", authMiddleware, DashboardController.getDashboard);

export default router;
