import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

function calculateBMI(weight: number, height: number): number {
  const heightM = height / 100;
  return Math.round((weight / (heightM * heightM)) * 10) / 10;
}

function calculateBMR(weight: number, height: number, age: number, gender: string): number {
  if (gender === "male") {
    return Math.round(88.362 + 13.397 * weight + 4.799 * height - 5.677 * age);
  }
  return Math.round(447.593 + 9.247 * weight + 3.098 * height - 4.330 * age);
}

function calculateTDEE(bmr: number, activityLevel: string): number {
  const multipliers: Record<string, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    veryActive: 1.9,
  };
  return Math.round(bmr * (multipliers[activityLevel] || 1.55));
}

async function getOrCreateUser() {
  const users = await db.select().from(usersTable).limit(1);
  if (users.length === 0) {
    const [user] = await db.insert(usersTable).values({
      name: "FitAI User",
      age: 25,
      gender: "male",
      height: 175,
      weight: 72,
      goal: "maintenance",
      activityLevel: "moderate",
      dailyCalorieGoal: 2200,
      dailyWaterGoal: 2500,
    }).returning();
    return user;
  }
  return users[0];
}

router.get("/profile", async (_req, res) => {
  try {
    const user = await getOrCreateUser();
    const bmi = calculateBMI(user.weight, user.height);
    const bmr = calculateBMR(user.weight, user.height, user.age, user.gender);
    const tdee = calculateTDEE(bmr, user.activityLevel);
    res.json({ ...user, bmi, bmr, tdee, createdAt: user.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to get profile" });
  }
});

router.put("/profile", async (req, res) => {
  try {
    const user = await getOrCreateUser();
    const updates = req.body;
    
    const [updated] = await db
      .update(usersTable)
      .set(updates)
      .where(sql`${usersTable.id} = ${user.id}`)
      .returning();

    const updatedUser = updated || user;
    const bmi = calculateBMI(updatedUser.weight, updatedUser.height);
    const bmr = calculateBMR(updatedUser.weight, updatedUser.height, updatedUser.age, updatedUser.gender);
    const tdee = calculateTDEE(bmr, updatedUser.activityLevel);
    res.json({ ...updatedUser, bmi, bmr, tdee, createdAt: updatedUser.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export { getOrCreateUser, calculateBMI, calculateBMR, calculateTDEE };
export default router;
