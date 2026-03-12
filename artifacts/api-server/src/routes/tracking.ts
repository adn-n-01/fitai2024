import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { calorieEntriesTable, waterEntriesTable, poseSessionsTable, nutritionEntriesTable, usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function getToday() {
  return new Date().toISOString().split("T")[0];
}

// Calorie routes
router.get("/calories/entries", async (req, res) => {
  try {
    const date = (req.query.date as string) || getToday();
    const entries = await db.select().from(calorieEntriesTable).where(eq(calorieEntriesTable.date, date));
    res.json(entries.map(e => ({ ...e, createdAt: e.createdAt.toISOString() })));
  } catch (err) {
    res.status(500).json({ error: "Failed to get calorie entries" });
  }
});

router.post("/calories/entries", async (req, res) => {
  try {
    const body = req.body;
    const [entry] = await db.insert(calorieEntriesTable).values({
      activity: body.activity,
      caloriesBurned: body.caloriesBurned,
      durationMinutes: body.durationMinutes,
      date: body.date || getToday(),
    }).returning();
    res.status(201).json({ ...entry, createdAt: entry.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to create calorie entry" });
  }
});

router.get("/calories/summary", async (req, res) => {
  try {
    const date = (req.query.date as string) || getToday();
    const burned = await db.select().from(calorieEntriesTable).where(eq(calorieEntriesTable.date, date));
    const consumed = await db.select().from(nutritionEntriesTable).where(eq(nutritionEntriesTable.date, date));
    const users = await db.select().from(usersTable).limit(1);

    const totalBurned = burned.reduce((sum, e) => sum + e.caloriesBurned, 0);
    const totalConsumed = consumed.reduce((sum, e) => sum + e.calories, 0);
    const goalCalories = users[0]?.dailyCalorieGoal || 2000;
    const netCalories = totalConsumed - totalBurned;
    const calorieDeficit = goalCalories - netCalories;

    res.json({ totalBurned, totalConsumed, netCalories, goalCalories, calorieDeficit });
  } catch (err) {
    res.status(500).json({ error: "Failed to get calorie summary" });
  }
});

// Water routes
router.get("/water/entries", async (req, res) => {
  try {
    const date = (req.query.date as string) || getToday();
    const entries = await db.select().from(waterEntriesTable).where(eq(waterEntriesTable.date, date));
    res.json(entries.map(e => ({ ...e, createdAt: e.createdAt.toISOString() })));
  } catch (err) {
    res.status(500).json({ error: "Failed to get water entries" });
  }
});

router.post("/water/entries", async (req, res) => {
  try {
    const body = req.body;
    const [entry] = await db.insert(waterEntriesTable).values({
      amountMl: body.amountMl,
      date: body.date || getToday(),
    }).returning();
    res.status(201).json({ ...entry, createdAt: entry.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to create water entry" });
  }
});

router.get("/water/summary", async (req, res) => {
  try {
    const date = (req.query.date as string) || getToday();
    const entries = await db.select().from(waterEntriesTable).where(eq(waterEntriesTable.date, date));
    const users = await db.select().from(usersTable).limit(1);
    const goalMl = users[0]?.dailyWaterGoal || 2500;
    const totalMl = entries.reduce((sum, e) => sum + e.amountMl, 0);
    const percentage = Math.min((totalMl / goalMl) * 100, 100);
    res.json({ totalMl, goalMl, percentage: Math.round(percentage), entries: entries.length });
  } catch (err) {
    res.status(500).json({ error: "Failed to get water summary" });
  }
});

// Pose routes
router.get("/pose/sessions", async (req, res) => {
  try {
    const sessions = await db.select().from(poseSessionsTable).limit(20);
    res.json(sessions.map(s => ({ ...s, createdAt: s.createdAt.toISOString() })));
  } catch (err) {
    res.status(500).json({ error: "Failed to get pose sessions" });
  }
});

router.post("/pose/sessions", async (req, res) => {
  try {
    const body = req.body;
    const [session] = await db.insert(poseSessionsTable).values({
      exerciseName: body.exerciseName,
      repsCount: body.repsCount || 0,
      durationSeconds: body.durationSeconds || 0,
      accuracy: body.accuracy || 0,
      feedback: body.feedback || "",
      date: body.date || getToday(),
    }).returning();
    res.status(201).json({ ...session, createdAt: session.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to create pose session" });
  }
});

export default router;
