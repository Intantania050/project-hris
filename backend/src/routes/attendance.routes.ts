import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { getAttendanceByUser, clockIn, clockOut } from "../controllers/attendance.controller";

const router = Router();

router.get("/", authMiddleware, getAttendanceByUser);
router.post("/clock-in", authMiddleware, clockIn);
router.post("/clock-out", authMiddleware, clockOut);

export default router;
