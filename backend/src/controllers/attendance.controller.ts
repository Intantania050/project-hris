import { Response } from "express";
import prisma from "../utils/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

// GET attendance by logged-in user
export const getAttendanceByUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const attendances = await prisma.attendance.findMany({
      where: { userId },
      orderBy: { date: "desc" },
    });

    return res.json(attendances);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

// CLOCK IN
export const clockIn = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const now = new Date();

    const standardClockIn = new Date(`${now.toDateString()} 08:00:00`);
    const status = now <= standardClockIn ? "OnTime" : "Late";

    const attendance = await prisma.attendance.create({
      data: {
        userId,
        date: now,
        clockIn: now,
        status,
      },
    });

    return res.json(attendance);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

// CLOCK OUT
export const clockOut = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const now = new Date();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await prisma.attendance.findFirst({
      where: { userId, date: { gte: today } },
    });

    if (!attendance) {
      return res.status(400).json({ message: "No clock-in found for today" });
    }

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: { clockOut: now },
    });

    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
