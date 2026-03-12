import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { chatHistoryTable, usersTable, nutritionEntriesTable, waterEntriesTable } from "@workspace/db/schema";
import OpenAI from "openai";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

function getToday() {
  return new Date().toISOString().split("T")[0];
}

router.post("/message", async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const today = getToday();
    const [users, nutritionEntries, waterEntries, chatHistory] = await Promise.all([
      db.select().from(usersTable).limit(1),
      db.select().from(nutritionEntriesTable).where(eq(nutritionEntriesTable.date, today)),
      db.select().from(waterEntriesTable).where(eq(waterEntriesTable.date, today)),
      db.select().from(chatHistoryTable).limit(5),
    ]);

    const user = users[0];
    const todayCalories = nutritionEntries.reduce((sum, e) => sum + e.calories, 0);
    const todayWater = waterEntries.reduce((sum, e) => sum + e.amountMl, 0);

    const systemPrompt = `You are FitAI, an expert AI personal fitness trainer, nutritionist, and wellness coach. You are motivating, knowledgeable, and supportive.

Current user data:
- Name: ${user?.name || "User"}
- Age: ${user?.age || 25}, Gender: ${user?.gender || "unknown"}
- Height: ${user?.height || 170}cm, Weight: ${user?.weight || 70}kg
- Goal: ${user?.goal || "general fitness"}
- Activity Level: ${user?.activityLevel || "moderate"}
- Daily Calorie Goal: ${user?.dailyCalorieGoal || 2000} kcal
- Today's calories consumed: ${Math.round(todayCalories)} kcal
- Today's water intake: ${Math.round(todayWater)} ml / ${user?.dailyWaterGoal || 2500} ml goal

Provide specific, actionable fitness and nutrition advice. Be encouraging and motivational. Keep responses concise but helpful (2-3 paragraphs max). Use emojis occasionally to make responses engaging. Always refer to scientific principles when relevant.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        { role: "system", content: systemPrompt },
        ...chatHistory.slice(-4).flatMap(h => [
          { role: "user" as const, content: h.userMessage },
          { role: "assistant" as const, content: h.aiResponse },
        ]),
        { role: "user", content: message },
      ],
    });

    const aiResponse = completion.choices[0]?.message?.content || "I'm here to help with your fitness journey! What would you like to know?";

    const [saved] = await db.insert(chatHistoryTable).values({
      userMessage: message,
      aiResponse,
    }).returning();

    res.json({
      id: saved.id,
      userMessage: message,
      aiResponse,
      timestamp: saved.timestamp.toISOString(),
    });
  } catch (err) {
    console.error("Chatbot error:", err);
    res.status(500).json({ error: "Failed to process message" });
  }
});

router.get("/history", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const history = await db.select().from(chatHistoryTable).limit(limit);
    res.json(history.map(h => ({
      ...h,
      timestamp: h.timestamp.toISOString(),
    })));
  } catch (err) {
    res.status(500).json({ error: "Failed to get chat history" });
  }
});

export default router;
