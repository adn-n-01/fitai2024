import { pgTable, text, serial, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const calorieEntriesTable = pgTable("calorie_entries", {
  id: serial("id").primaryKey(),
  activity: text("activity").notNull(),
  caloriesBurned: integer("calories_burned").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const waterEntriesTable = pgTable("water_entries", {
  id: serial("id").primaryKey(),
  amountMl: real("amount_ml").notNull(),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const poseSessionsTable = pgTable("pose_sessions", {
  id: serial("id").primaryKey(),
  exerciseName: text("exercise_name").notNull(),
  repsCount: integer("reps_count").notNull().default(0),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  accuracy: real("accuracy").notNull().default(0),
  feedback: text("feedback").default(""),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const chatHistoryTable = pgTable("chat_history", {
  id: serial("id").primaryKey(),
  userMessage: text("user_message").notNull(),
  aiResponse: text("ai_response").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertCalorieEntrySchema = createInsertSchema(calorieEntriesTable).omit({ id: true, createdAt: true });
export type InsertCalorieEntry = z.infer<typeof insertCalorieEntrySchema>;
export type CalorieEntry = typeof calorieEntriesTable.$inferSelect;

export const insertWaterEntrySchema = createInsertSchema(waterEntriesTable).omit({ id: true, createdAt: true });
export type InsertWaterEntry = z.infer<typeof insertWaterEntrySchema>;
export type WaterEntry = typeof waterEntriesTable.$inferSelect;

export const insertPoseSessionSchema = createInsertSchema(poseSessionsTable).omit({ id: true, createdAt: true });
export type InsertPoseSession = z.infer<typeof insertPoseSessionSchema>;
export type PoseSession = typeof poseSessionsTable.$inferSelect;

export const insertChatHistorySchema = createInsertSchema(chatHistoryTable).omit({ id: true, timestamp: true });
export type InsertChatHistory = z.infer<typeof insertChatHistorySchema>;
export type ChatHistory = typeof chatHistoryTable.$inferSelect;
