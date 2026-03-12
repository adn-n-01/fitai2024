import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  nutritionEntriesTable,
  calorieEntriesTable,
  waterEntriesTable,
  workoutSessionsTable,
  usersTable,
  poseSessionsTable,
} from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getDayOfWeek(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return d.toISOString().split("T")[0];
}

router.get("/stats", async (_req, res) => {
  try {
    const today = getToday();
    const [nutrition, burned, water, sessions, users, pose] = await Promise.all([
      db.select().from(nutritionEntriesTable).where(eq(nutritionEntriesTable.date, today)),
      db.select().from(calorieEntriesTable).where(eq(calorieEntriesTable.date, today)),
      db.select().from(waterEntriesTable).where(eq(waterEntriesTable.date, today)),
      db.select().from(workoutSessionsTable).limit(50),
      db.select().from(usersTable).limit(1),
      db.select().from(poseSessionsTable).limit(100),
    ]);

    const user = users[0];
    const todayCaloriesConsumed = nutrition.reduce((sum, e) => sum + e.calories, 0);
    const todayCaloriesBurned = burned.reduce((sum, e) => sum + e.caloriesBurned, 0);
    const todayWaterMl = water.reduce((sum, e) => sum + e.amountMl, 0);

    // Count this week's workouts
    const sevenDaysAgo = getDayOfWeek(7);
    const weeklyWorkouts = sessions.filter(s => s.date >= sevenDaysAgo).length;

    // Calculate streak (simplified)
    let currentStreak = 0;
    for (let i = 0; i < 30; i++) {
      const day = getDayOfWeek(i);
      const hasSession = sessions.some(s => s.date === day);
      if (hasSession) currentStreak++;
      else if (i > 0) break;
    }

    const bmi = user ? Math.round((user.weight / Math.pow(user.height / 100, 2)) * 10) / 10 : 22.5;
    const weightProgress = user ? user.weight : 70;

    res.json({
      todayCaloriesConsumed: Math.round(todayCaloriesConsumed),
      todayCaloriesBurned,
      todayWaterMl: Math.round(todayWaterMl),
      weeklyWorkouts,
      currentStreak,
      bmi,
      weightProgress,
      calorieGoal: user?.dailyCalorieGoal || 2000,
      waterGoal: user?.dailyWaterGoal || 2500,
      totalPoseSessions: pose.length,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get dashboard stats" });
  }
});

router.get("/weekly-progress", async (_req, res) => {
  try {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const result = [];

    for (let i = 6; i >= 0; i--) {
      const date = getDayOfWeek(i);
      const d = new Date(date);
      const dayName = days[d.getDay()];

      const [nutrition, burned, water, sessions] = await Promise.all([
        db.select().from(nutritionEntriesTable).where(eq(nutritionEntriesTable.date, date)),
        db.select().from(calorieEntriesTable).where(eq(calorieEntriesTable.date, date)),
        db.select().from(waterEntriesTable).where(eq(waterEntriesTable.date, date)),
        db.select().from(workoutSessionsTable).where(eq(workoutSessionsTable.date, date)),
      ]);

      result.push({
        day: dayName,
        calories: Math.round(nutrition.reduce((sum, e) => sum + e.calories, 0)),
        water: Math.round(water.reduce((sum, e) => sum + e.amountMl, 0)),
        workouts: sessions.length,
        caloriesBurned: burned.reduce((sum, e) => sum + e.caloriesBurned, 0),
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to get weekly progress" });
  }
});

export default router;
