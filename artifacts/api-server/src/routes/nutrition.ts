import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { nutritionEntriesTable, mealPlansTable, usersTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function getToday() {
  return new Date().toISOString().split("T")[0];
}

router.get("/entries", async (req, res) => {
  try {
    const date = (req.query.date as string) || getToday();
    const entries = await db.select().from(nutritionEntriesTable).where(eq(nutritionEntriesTable.date, date));
    res.json(entries.map(e => ({ ...e, createdAt: e.createdAt.toISOString() })));
  } catch (err) {
    res.status(500).json({ error: "Failed to get entries" });
  }
});

router.post("/entries", async (req, res) => {
  try {
    const body = req.body;
    const [entry] = await db.insert(nutritionEntriesTable).values({
      foodName: body.foodName,
      mealType: body.mealType || "snack",
      calories: body.calories,
      protein: body.protein || 0,
      carbs: body.carbs || 0,
      fat: body.fat || 0,
      fiber: body.fiber || 0,
      servingSize: body.servingSize || "1 serving",
      date: body.date || getToday(),
    }).returning();
    res.status(201).json({ ...entry, createdAt: entry.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to create entry" });
  }
});

router.delete("/entries/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(nutritionEntriesTable).where(eq(nutritionEntriesTable.id, id));
    res.json({ success: true, message: "Entry deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete entry" });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const date = (req.query.date as string) || getToday();
    const entries = await db.select().from(nutritionEntriesTable).where(eq(nutritionEntriesTable.date, date));
    const users = await db.select().from(usersTable).limit(1);
    const goalCalories = users[0]?.dailyCalorieGoal || 2000;

    const summary = entries.reduce((acc, e) => ({
      totalCalories: acc.totalCalories + e.calories,
      totalProtein: acc.totalProtein + e.protein,
      totalCarbs: acc.totalCarbs + e.carbs,
      totalFat: acc.totalFat + e.fat,
      totalFiber: acc.totalFiber + e.fiber,
    }), { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0, totalFiber: 0 });

    res.json({ ...summary, goalCalories, entries: entries.length });
  } catch (err) {
    res.status(500).json({ error: "Failed to get summary" });
  }
});

router.get("/meal-plan", async (req, res) => {
  try {
    const date = getToday();
    const plans = await db.select().from(mealPlansTable).where(eq(mealPlansTable.date, date)).limit(1);
    if (plans.length === 0) {
      const defaultPlan = {
        id: 0,
        date,
        breakfast: [
          { name: "Oatmeal with berries", calories: 350, protein: 12, carbs: 60, fat: 7, time: "7:00 AM" },
          { name: "Greek yogurt", calories: 150, protein: 15, carbs: 10, fat: 3, time: "7:00 AM" },
        ],
        lunch: [
          { name: "Grilled chicken salad", calories: 450, protein: 40, carbs: 20, fat: 18, time: "12:30 PM" },
          { name: "Whole wheat bread", calories: 120, protein: 4, carbs: 24, fat: 1, time: "12:30 PM" },
        ],
        dinner: [
          { name: "Salmon with vegetables", calories: 520, protein: 45, carbs: 25, fat: 22, time: "7:00 PM" },
          { name: "Brown rice", calories: 200, protein: 5, carbs: 42, fat: 2, time: "7:00 PM" },
        ],
        snacks: [
          { name: "Almonds (28g)", calories: 164, protein: 6, carbs: 6, fat: 14, time: "3:00 PM" },
          { name: "Apple", calories: 95, protein: 0, carbs: 25, fat: 0, time: "10:00 AM" },
        ],
        totalCalories: 2049,
        goal: "maintenance",
        notes: "Balanced meal plan with adequate protein for muscle maintenance",
        createdAt: new Date().toISOString(),
      };
      return res.json(defaultPlan);
    }
    const plan = plans[0];
    res.json({
      ...plan,
      breakfast: JSON.parse(plan.breakfast),
      lunch: JSON.parse(plan.lunch),
      dinner: JSON.parse(plan.dinner),
      snacks: JSON.parse(plan.snacks),
      createdAt: plan.createdAt.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get meal plan" });
  }
});

router.post("/meal-plan", async (req, res) => {
  try {
    const { goal = "maintenance", targetCalories = 2000 } = req.body;
    
    const plans: Record<string, { breakfast: object[]; lunch: object[]; dinner: object[]; snacks: object[]; totalCalories: number }> = {
      "weight-loss": {
        breakfast: [
          { name: "Egg white omelette", calories: 180, protein: 20, carbs: 5, fat: 6, time: "7:00 AM" },
          { name: "Mixed berries", calories: 85, protein: 1, carbs: 20, fat: 0, time: "7:00 AM" },
        ],
        lunch: [
          { name: "Tuna salad (no mayo)", calories: 300, protein: 35, carbs: 15, fat: 8, time: "12:00 PM" },
          { name: "Cucumber slices", calories: 16, protein: 1, carbs: 3, fat: 0, time: "12:00 PM" },
        ],
        dinner: [
          { name: "Baked cod fillet", calories: 280, protein: 40, carbs: 2, fat: 8, time: "6:30 PM" },
          { name: "Steamed broccoli", calories: 55, protein: 4, carbs: 11, fat: 0, time: "6:30 PM" },
        ],
        snacks: [
          { name: "Celery with hummus", calories: 100, protein: 4, carbs: 10, fat: 5, time: "3:00 PM" },
        ],
        totalCalories: 1016,
      },
      "muscle-gain": {
        breakfast: [
          { name: "Scrambled eggs (4)", calories: 280, protein: 24, carbs: 2, fat: 18, time: "7:00 AM" },
          { name: "Protein pancakes", calories: 320, protein: 28, carbs: 35, fat: 6, time: "7:00 AM" },
          { name: "Banana", calories: 105, protein: 1, carbs: 27, fat: 0, time: "7:00 AM" },
        ],
        lunch: [
          { name: "Chicken breast 200g", calories: 330, protein: 62, carbs: 0, fat: 7, time: "1:00 PM" },
          { name: "Sweet potato", calories: 180, protein: 4, carbs: 41, fat: 0, time: "1:00 PM" },
          { name: "Olive oil drizzle", calories: 120, protein: 0, carbs: 0, fat: 14, time: "1:00 PM" },
        ],
        dinner: [
          { name: "Beef steak 180g", calories: 480, protein: 50, carbs: 0, fat: 28, time: "7:00 PM" },
          { name: "Quinoa 150g", calories: 222, protein: 8, carbs: 39, fat: 4, time: "7:00 PM" },
          { name: "Mixed salad", calories: 45, protein: 2, carbs: 8, fat: 1, time: "7:00 PM" },
        ],
        snacks: [
          { name: "Protein shake", calories: 200, protein: 30, carbs: 10, fat: 3, time: "10:00 AM" },
          { name: "Peanut butter toast", calories: 280, protein: 10, carbs: 28, fat: 16, time: "4:00 PM" },
          { name: "Cottage cheese", calories: 165, protein: 23, carbs: 6, fat: 5, time: "9:00 PM" },
        ],
        totalCalories: 2725,
      },
      "maintenance": {
        breakfast: [
          { name: "Oatmeal with nuts", calories: 350, protein: 12, carbs: 55, fat: 10, time: "7:00 AM" },
          { name: "Orange juice", calories: 110, protein: 2, carbs: 26, fat: 0, time: "7:00 AM" },
        ],
        lunch: [
          { name: "Turkey sandwich", calories: 420, protein: 28, carbs: 45, fat: 12, time: "12:30 PM" },
          { name: "Garden salad", calories: 80, protein: 3, carbs: 12, fat: 2, time: "12:30 PM" },
        ],
        dinner: [
          { name: "Pasta with lean beef", calories: 520, protein: 32, carbs: 65, fat: 12, time: "7:00 PM" },
          { name: "Garlic bread", calories: 150, protein: 4, carbs: 25, fat: 5, time: "7:00 PM" },
        ],
        snacks: [
          { name: "Mixed nuts 30g", calories: 180, protein: 5, carbs: 7, fat: 16, time: "3:30 PM" },
          { name: "Yogurt parfait", calories: 200, protein: 8, carbs: 32, fat: 4, time: "10:00 AM" },
        ],
        totalCalories: 2010,
      },
    };

    const mealData = plans[goal] || plans["maintenance"];
    const date = getToday();
    
    await db.delete(mealPlansTable).where(eq(mealPlansTable.date, date));
    const [plan] = await db.insert(mealPlansTable).values({
      date,
      breakfast: JSON.stringify(mealData.breakfast),
      lunch: JSON.stringify(mealData.lunch),
      dinner: JSON.stringify(mealData.dinner),
      snacks: JSON.stringify(mealData.snacks),
      totalCalories: mealData.totalCalories,
      goal,
      notes: `Optimized for ${goal.replace("-", " ")} with ${targetCalories} calorie target`,
    }).returning();

    res.json({
      ...plan,
      breakfast: JSON.parse(plan.breakfast),
      lunch: JSON.parse(plan.lunch),
      dinner: JSON.parse(plan.dinner),
      snacks: JSON.parse(plan.snacks),
      createdAt: plan.createdAt.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate meal plan" });
  }
});

export default router;
