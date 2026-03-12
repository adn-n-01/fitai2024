import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("FitAI User"),
  age: integer("age").notNull().default(25),
  gender: text("gender").notNull().default("male"),
  height: real("height").notNull().default(170),
  weight: real("weight").notNull().default(70),
  goal: text("goal").notNull().default("maintenance"),
  activityLevel: text("activity_level").notNull().default("moderate"),
  dailyCalorieGoal: integer("daily_calorie_goal").notNull().default(2000),
  dailyWaterGoal: real("daily_water_goal").notNull().default(2500),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
