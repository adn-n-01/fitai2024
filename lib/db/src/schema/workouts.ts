import { pgTable, text, serial, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const exercisesTable = pgTable("exercises", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  muscleGroup: text("muscle_group").notNull(),
  equipment: text("equipment").notNull().default("none"),
  difficulty: text("difficulty").notNull().default("beginner"),
  description: text("description").notNull().default(""),
  caloriesPerMinute: real("calories_per_minute").notNull().default(5),
  videoUrl: text("video_url").default(""),
});

export const workoutPlansTable = pgTable("workout_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  difficulty: text("difficulty").notNull().default("beginner"),
  daysPerWeek: integer("days_per_week").notNull().default(3),
  goal: text("goal").notNull().default("general"),
  exercises: text("exercises").notNull().default("[]"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const workoutSessionsTable = pgTable("workout_sessions", {
  id: serial("id").primaryKey(),
  planName: text("plan_name").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  caloriesBurned: integer("calories_burned").notNull(),
  exercisesCompleted: integer("exercises_completed").notNull(),
  notes: text("notes").default(""),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertExerciseSchema = createInsertSchema(exercisesTable).omit({ id: true });
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercisesTable.$inferSelect;

export const insertWorkoutPlanSchema = createInsertSchema(workoutPlansTable).omit({ id: true, createdAt: true });
export type InsertWorkoutPlan = z.infer<typeof insertWorkoutPlanSchema>;
export type WorkoutPlan = typeof workoutPlansTable.$inferSelect;

export const insertWorkoutSessionSchema = createInsertSchema(workoutSessionsTable).omit({ id: true, createdAt: true });
export type InsertWorkoutSession = z.infer<typeof insertWorkoutSessionSchema>;
export type WorkoutSession = typeof workoutSessionsTable.$inferSelect;
