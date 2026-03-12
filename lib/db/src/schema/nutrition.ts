import { pgTable, text, serial, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const nutritionEntriesTable = pgTable("nutrition_entries", {
  id: serial("id").primaryKey(),
  foodName: text("food_name").notNull(),
  mealType: text("meal_type").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull().default(0),
  carbs: real("carbs").notNull().default(0),
  fat: real("fat").notNull().default(0),
  fiber: real("fiber").notNull().default(0),
  servingSize: text("serving_size").notNull().default("1 serving"),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mealPlansTable = pgTable("meal_plans", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  breakfast: text("breakfast").notNull().default("[]"),
  lunch: text("lunch").notNull().default("[]"),
  dinner: text("dinner").notNull().default("[]"),
  snacks: text("snacks").notNull().default("[]"),
  totalCalories: integer("total_calories").notNull().default(0),
  goal: text("goal").notNull().default("maintenance"),
  notes: text("notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNutritionEntrySchema = createInsertSchema(nutritionEntriesTable).omit({ id: true, createdAt: true });
export type InsertNutritionEntry = z.infer<typeof insertNutritionEntrySchema>;
export type NutritionEntry = typeof nutritionEntriesTable.$inferSelect;

export const insertMealPlanSchema = createInsertSchema(mealPlansTable).omit({ id: true, createdAt: true });
export type InsertMealPlan = z.infer<typeof insertMealPlanSchema>;
export type MealPlan = typeof mealPlansTable.$inferSelect;
