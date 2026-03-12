import React from "react";
import { PageWrapper, Card, ProgressRing, Button } from "@/components/ui-elements";
import { useGetDashboardStats, useGetWeeklyProgress } from "@workspace/api-client-react";
import { Flame, Droplets, Target, Award, Activity, ArrowRight, Zap } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Link } from "wouter";

export default function Dashboard() {
  // Mock data fallback if API is not yet running
  const mockStats = {
    todayCaloriesConsumed: 1850,
    todayCaloriesBurned: 450,
    todayWaterMl: 2100,
    weeklyWorkouts: 4,
    currentStreak: 12,
    bmi: 22.4,
    weightProgress: -2.5,
    calorieGoal: 2400,
    waterGoal: 3000,
    totalPoseSessions: 8,
  };

  const mockWeekly = [
    { day: "Mon", calories: 2100, water: 2500, workouts: 1, caloriesBurned: 400 },
    { day: "Tue", calories: 2300, water: 2800, workouts: 0, caloriesBurned: 200 },
    { day: "Wed", calories: 1900, water: 3000, workouts: 1, caloriesBurned: 550 },
    { day: "Thu", calories: 2050, water: 2200, workouts: 1, caloriesBurned: 450 },
    { day: "Fri", calories: 2400, water: 3100, workouts: 0, caloriesBurned: 150 },
    { day: "Sat", calories: 2600, water: 2000, workouts: 1, caloriesBurned: 600 },
    { day: "Sun", calories: 1850, water: 2100, workouts: 0, caloriesBurned: 100 },
  ];

  const { data: stats = mockStats, isLoading: isStatsLoading } = useGetDashboardStats({ query: { retry: false } });
  const { data: weekly = mockWeekly, isLoading: isWeeklyLoading } = useGetWeeklyProgress({ query: { retry: false } });

  const calorieProgress = Math.min((stats.todayCaloriesConsumed / stats.calorieGoal) * 100, 100);
  const waterProgress = Math.min((stats.todayWaterMl / stats.waterGoal) * 100, 100);

  if (isStatsLoading) return <div className="p-8 text-center text-primary animate-pulse">Loading Dashboard...</div>;

  return (
    <PageWrapper>
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-2">
            Welcome back, <span className="text-gradient">Athlete</span>
          </h1>
          <p className="text-muted-foreground text-lg">Your AI trainer is ready for today's session.</p>
        </div>
        <Link href="/pose">
          <Button variant="primary" size="lg" className="group">
            <Zap className="w-5 h-5 mr-2 group-hover:animate-pulse" />
            Start Pose Tracker
          </Button>
        </Link>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="flex items-center gap-4">
          <div className="p-4 rounded-xl bg-orange-500/20 text-orange-500">
            <Flame className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium mb-1">Calories Burned</p>
            <p className="text-2xl font-bold">{stats.todayCaloriesBurned} <span className="text-sm font-normal text-muted-foreground">kcal</span></p>
          </div>
        </Card>
        
        <Card className="flex items-center gap-4">
          <div className="p-4 rounded-xl bg-secondary/20 text-secondary">
            <Droplets className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium mb-1">Water Intake</p>
            <p className="text-2xl font-bold">{stats.todayWaterMl} <span className="text-sm font-normal text-muted-foreground">ml</span></p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-4 rounded-xl bg-primary/20 text-primary">
            <Activity className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium mb-1">Workouts this week</p>
            <p className="text-2xl font-bold">{stats.weeklyWorkouts} <span className="text-sm font-normal text-muted-foreground">sessions</span></p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-4 rounded-xl bg-accent/20 text-accent">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium mb-1">Current Streak</p>
            <p className="text-2xl font-bold">{stats.currentStreak} <span className="text-sm font-normal text-muted-foreground">days 🔥</span></p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Progress Rings */}
        <Card className="lg:col-span-1 flex flex-col justify-center gap-8">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" /> Today's Goals
          </h3>
          
          <div className="flex justify-around items-center">
            <div className="flex flex-col items-center gap-4">
              <ProgressRing 
                progress={calorieProgress} 
                color="hsl(var(--primary))" 
                label={`${stats.todayCaloriesConsumed}`} 
                sublabel={`/ ${stats.calorieGoal} kcal`} 
              />
              <span className="font-medium">Diet</span>
            </div>
            
            <div className="flex flex-col items-center gap-4">
              <ProgressRing 
                progress={waterProgress} 
                color="hsl(var(--secondary))" 
                label={`${stats.todayWaterMl}`} 
                sublabel={`/ ${stats.waterGoal} ml`} 
              />
              <span className="font-medium">Hydration</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Link href="/nutrition"><Button variant="outline" className="w-full text-xs">Log Food</Button></Link>
            <Link href="/water"><Button variant="outline" className="w-full text-xs">Log Water</Button></Link>
          </div>
        </Card>

        {/* Weekly Chart */}
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Weekly Overview</h3>
            <span className="text-sm text-muted-foreground">Calories Consumed vs Burned</span>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="calories" name="Consumed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="caloriesBurned" name="Burned" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* AI Motivation Widget */}
      <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-30 pointer-events-none">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="FitAI" className="w-full h-full object-contain object-right transform scale-150 translate-x-1/4" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <img src={`${import.meta.env.BASE_URL}images/ai-avatar.png`} alt="AI Avatar" className="w-16 h-16 rounded-full border-2 border-primary shadow-[0_0_15px_rgba(0,255,102,0.4)]" />
            <div>
              <h4 className="text-lg font-bold text-primary mb-1">Trainer Tips</h4>
              <p className="text-foreground/90 max-w-xl">"You're doing great this week! You have a 12-day streak going. Try to get 300ml more water before your next workout to stay optimally hydrated."</p>
            </div>
          </div>
          <Link href="/chatbot">
            <Button variant="secondary" className="shrink-0">
              Chat with AI <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </Card>
    </PageWrapper>
  );
}
