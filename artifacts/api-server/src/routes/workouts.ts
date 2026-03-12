import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { exercisesTable, workoutPlansTable, workoutSessionsTable } from "@workspace/db/schema";
import { eq, ilike } from "drizzle-orm";

const router: IRouter = Router();

function getToday() {
  return new Date().toISOString().split("T")[0];
}

const SEED_EXERCISES = [
  { name: "Push-ups", muscleGroup: "chest", equipment: "none", difficulty: "beginner", description: "Classic upper body exercise targeting chest, shoulders, and triceps", caloriesPerMinute: 7 },
  { name: "Pull-ups", muscleGroup: "back", equipment: "pull-up bar", difficulty: "intermediate", description: "Upper body compound exercise for back and biceps", caloriesPerMinute: 8 },
  { name: "Squats", muscleGroup: "legs", equipment: "none", difficulty: "beginner", description: "Lower body fundamental exercise for quads, glutes, and hamstrings", caloriesPerMinute: 8 },
  { name: "Deadlift", muscleGroup: "back", equipment: "barbell", difficulty: "advanced", description: "Full-body compound movement, excellent for posterior chain", caloriesPerMinute: 9 },
  { name: "Bench Press", muscleGroup: "chest", equipment: "barbell", difficulty: "intermediate", description: "Primary chest strength exercise with shoulders and triceps assistance", caloriesPerMinute: 7 },
  { name: "Plank", muscleGroup: "core", equipment: "none", difficulty: "beginner", description: "Isometric core strengthening exercise for stability", caloriesPerMinute: 4 },
  { name: "Lunges", muscleGroup: "legs", equipment: "none", difficulty: "beginner", description: "Unilateral leg exercise for balance and muscle development", caloriesPerMinute: 7 },
  { name: "Bicep Curls", muscleGroup: "arms", equipment: "dumbbells", difficulty: "beginner", description: "Isolation exercise for bicep development", caloriesPerMinute: 5 },
  { name: "Tricep Dips", muscleGroup: "arms", equipment: "parallel bars", difficulty: "intermediate", description: "Bodyweight tricep isolation exercise", caloriesPerMinute: 6 },
  { name: "Mountain Climbers", muscleGroup: "core", equipment: "none", difficulty: "intermediate", description: "Dynamic cardio and core exercise", caloriesPerMinute: 10 },
  { name: "Burpees", muscleGroup: "cardio", equipment: "none", difficulty: "advanced", description: "Full-body high-intensity exercise for cardio and strength", caloriesPerMinute: 12 },
  { name: "Jumping Jacks", muscleGroup: "cardio", equipment: "none", difficulty: "beginner", description: "Classic cardio warm-up and conditioning exercise", caloriesPerMinute: 9 },
  { name: "Russian Twists", muscleGroup: "core", equipment: "none", difficulty: "intermediate", description: "Rotational core exercise for obliques", caloriesPerMinute: 6 },
  { name: "Leg Press", muscleGroup: "legs", equipment: "machine", difficulty: "beginner", description: "Machine-based quad and glute strengthener", caloriesPerMinute: 7 },
  { name: "Shoulder Press", muscleGroup: "shoulders", equipment: "dumbbells", difficulty: "intermediate", description: "Overhead press for shoulder development", caloriesPerMinute: 7 },
  { name: "Lat Pulldown", muscleGroup: "back", equipment: "cable machine", difficulty: "beginner", description: "Machine exercise for back width development", caloriesPerMinute: 6 },
  { name: "Crunches", muscleGroup: "core", equipment: "none", difficulty: "beginner", description: "Basic ab exercise targeting rectus abdominis", caloriesPerMinute: 5 },
  { name: "Running", muscleGroup: "cardio", equipment: "none", difficulty: "beginner", description: "Aerobic cardio exercise for endurance and calorie burn", caloriesPerMinute: 11 },
  { name: "Cycling", muscleGroup: "cardio", equipment: "bike", difficulty: "beginner", description: "Low-impact cardio for legs and cardiovascular health", caloriesPerMinute: 10 },
  { name: "Box Jumps", muscleGroup: "legs", equipment: "box", difficulty: "advanced", description: "Plyometric exercise for explosive leg power", caloriesPerMinute: 11 },
];

async function seedExercisesIfEmpty() {
  const existing = await db.select().from(exercisesTable).limit(1);
  if (existing.length === 0) {
    await db.insert(exercisesTable).values(SEED_EXERCISES);
  }
}

router.get("/exercises", async (req, res) => {
  try {
    await seedExercisesIfEmpty();
    let exercises = await db.select().from(exercisesTable);
    const muscleGroup = req.query.muscle_group as string;
    const difficulty = req.query.difficulty as string;

    if (muscleGroup && muscleGroup !== "all") {
      exercises = exercises.filter(e => e.muscleGroup === muscleGroup);
    }
    if (difficulty) {
      exercises = exercises.filter(e => e.difficulty === difficulty);
    }
    res.json(exercises.map(e => ({ ...e, videoUrl: e.videoUrl || "" })));
  } catch (err) {
    res.status(500).json({ error: "Failed to get exercises" });
  }
});

router.get("/plans", async (req, res) => {
  try {
    const plans = await db.select().from(workoutPlansTable);
    res.json(plans.map(p => ({
      ...p,
      exercises: JSON.parse(p.exercises),
      createdAt: p.createdAt.toISOString(),
    })));
  } catch (err) {
    res.status(500).json({ error: "Failed to get plans" });
  }
});

router.post("/plans", async (req, res) => {
  try {
    const body = req.body;
    const [plan] = await db.insert(workoutPlansTable).values({
      name: body.name,
      description: body.description || "",
      difficulty: body.difficulty || "beginner",
      daysPerWeek: body.daysPerWeek || 3,
      goal: body.goal || "general",
      exercises: JSON.stringify(body.exercises || []),
    }).returning();
    res.status(201).json({ ...plan, exercises: JSON.parse(plan.exercises), createdAt: plan.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to create plan" });
  }
});

router.get("/sessions", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const sessions = await db.select().from(workoutSessionsTable).limit(limit);
    res.json(sessions.map(s => ({ ...s, createdAt: s.createdAt.toISOString() })));
  } catch (err) {
    res.status(500).json({ error: "Failed to get sessions" });
  }
});

router.post("/sessions", async (req, res) => {
  try {
    const body = req.body;
    const [session] = await db.insert(workoutSessionsTable).values({
      planName: body.planName,
      durationMinutes: body.durationMinutes,
      caloriesBurned: body.caloriesBurned,
      exercisesCompleted: body.exercisesCompleted,
      notes: body.notes || "",
      date: body.date || getToday(),
    }).returning();
    res.status(201).json({ ...session, createdAt: session.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to create session" });
  }
});

export default router;
