# FitAI - AI Fitness Trainer

## Overview

Full-stack AI-powered fitness trainer web application built with React + Vite frontend and Express backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/fitai)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **AI**: OpenAI via Replit AI Integrations (no API key needed)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **UI**: Tailwind CSS + custom dark theme

## Features

1. **Dashboard** - Stats overview, circular progress rings, weekly charts
2. **AI Chatbot** - Real-time fitness & nutrition advice powered by GPT
3. **Pose Tracker** - Live webcam pose detection with rep counting
4. **Nutrition Tracker** - Food logging, macro breakdown, AI meal plans
5. **Workout Planner** - 20-exercise library, session logging
6. **Water Tracker** - Hydration tracking with animated progress ring
7. **Calorie Tracker** - Calories burned vs consumed balance
8. **Profile** - BMI, BMR, TDEE calculator with goal setting

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   └── src/routes/     # All API route handlers
│   └── fitai/              # React + Vite frontend
│       └── src/pages/      # Dashboard, Chatbot, Pose, Nutrition, etc.
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/src/schema/      # Drizzle ORM schemas
│       ├── users.ts
│       ├── nutrition.ts
│       ├── workouts.ts
│       └── tracking.ts     # calories, water, pose, chat
```

## API Routes

- `GET /api/dashboard/stats` - Dashboard overview
- `GET /api/dashboard/weekly-progress` - Weekly chart data
- `GET/PUT /api/users/profile` - User profile management
- `GET/POST /api/nutrition/entries` - Food log
- `GET /api/nutrition/summary` - Daily macros summary
- `GET/POST /api/nutrition/meal-plan` - AI meal plans
- `GET /api/workouts/exercises` - Exercise library (20 exercises)
- `GET/POST /api/workouts/sessions` - Workout session log
- `GET/POST /api/calories/entries` - Calories burned log
- `GET /api/calories/summary` - Calorie balance
- `GET/POST /api/water/entries` - Water intake log
- `GET /api/water/summary` - Hydration status
- `POST /api/chatbot/message` - AI fitness chatbot
- `GET /api/chatbot/history` - Chat history
- `GET/POST /api/pose/sessions` - Pose tracking sessions

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string (auto-provisioned)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - Replit AI Integrations proxy URL
- `AI_INTEGRATIONS_OPENAI_API_KEY` - Replit AI Integrations API key
- `PORT` - Server port (auto-assigned)
