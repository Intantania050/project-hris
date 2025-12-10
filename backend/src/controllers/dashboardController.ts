import { Response } from "express";
import prisma from "../utils/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

export default {
  getDashboard: async (req: AuthRequest, res: Response) => {
    try {
      const user = req.user;

      if (!user)
        return res.status(401).json({ message: "Unauthorized" });

      let dashboardData: any = {};

      // ============================================
      // ADMIN DASHBOARD
      // ============================================
      if (user.role === "admin" || user.role === "superadmin") {
        dashboardData = {
          totalEmployees: await prisma.user.count({
            where: { role: "employee" },
          }),

          pendingLeaves: await prisma.leave.count({
            where: { status: "Pending" }, // enum benar
          }),

          totalAttendanceToday: await prisma.attendance.count({
            where: {
              date: {
                gte: new Date(new Date().setHours(0, 0, 0, 0)),
                lt: new Date(new Date().setHours(23, 59, 59, 999)),
              },
            },
          }),

          notifications: await prisma.notification.findMany({
            orderBy: { created_at: "desc" },
            take: 5,
          }),

          auditLogs: await prisma.auditLog.findMany({
            orderBy: { created_at: "desc" },
            take: 10,
          }),
        };

        return res.json(dashboardData);
      }

      // ============================================
      // EMPLOYEE DASHBOARD
      // ============================================
      if (user.role === "employee") {
        dashboardData = {
          profile: await prisma.user.findUnique({
            where: { id: user.id },
          }),

          recentAttendance: await prisma.attendance.findMany({
            where: { userId: user.id },
            orderBy: { date: "desc" },
            take: 7,
          }),

          leaveHistory: await prisma.leave.findMany({
            where: { userId: user.id },
            orderBy: { created_at: "desc" },
            take: 5,
          }),

          notifications: await prisma.notification.findMany({
            where: { userId: user.id },
            orderBy: { created_at: "desc" },
            take: 5,
          }),
        };

        return res.json(dashboardData);
      }

      return res.status(403).json({ message: "Role not allowed" });

    } catch (error) {
      console.error("Dashboard Error:", error);
      return res.status(500).json({ message: "Server Error", error });
    }
  },
};
