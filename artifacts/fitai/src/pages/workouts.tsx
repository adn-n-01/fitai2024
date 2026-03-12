import React, { useState } from "react";
import { PageWrapper, Card, Button } from "@/components/ui-elements";
import { useGetExercises, useGetWorkoutSessions } from "@workspace/api-client-react";
import { Dumbbell, Search, Filter, Play } from "lucide-react";

export default function Workouts() {
  const [filter, setFilter] = useState("All");

  const mockExercises = [
    { id: 1, name: "Barbell Squat", muscleGroup: "Legs", difficulty: "Intermediate", caloriesPerMinute: 8, equipment: "Barbell", description: "" },
    { id: 2, name: "Bench Press", muscleGroup: "Chest", difficulty: "Intermediate", caloriesPerMinute: 6, equipment: "Barbell", description: "" },
    { id: 3, name: "Pull-ups", muscleGroup: "Back", difficulty: "Advanced", caloriesPerMinute: 7, equipment: "Bodyweight", description: "" },
    { id: 4, name: "Plank", muscleGroup: "Core", difficulty: "Beginner", caloriesPerMinute: 4, equipment: "Bodyweight", description: "" },
    { id: 5, name: "Jump Rope", muscleGroup: "Cardio", difficulty: "Beginner", caloriesPerMinute: 12, equipment: "Rope", description: "" },
    { id: 6, name: "Dumbbell Curls", muscleGroup: "Arms", difficulty: "Beginner", caloriesPerMinute: 5, equipment: "Dumbbell", description: "" },
  ];

  const { data: exercises = mockExercises } = useGetExercises({ query: { retry: false } });

  const categories = ["All", "Chest", "Back", "Legs", "Arms", "Core", "Cardio"];
  
  const filtered = filter === "All" ? exercises : exercises.filter(e => e.muscleGroup === filter);

  return (
    <PageWrapper>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <Dumbbell className="w-8 h-8 text-accent" /> Workout <span className="text-gradient">Library</span>
          </h1>
          <p className="text-muted-foreground">Find exercises and build your routine.</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 hide-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === cat 
                ? "bg-accent text-accent-foreground shadow-[0_0_15px_rgba(176,38,255,0.4)]" 
                : "bg-white/5 border border-white/10 hover:bg-white/10 text-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
        {filtered.map(ex => (
          <Card key={ex.id} className="flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold">{ex.name}</h3>
                <span className={`text-xs px-2 py-1 rounded border ${
                  ex.difficulty === 'Beginner' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                  ex.difficulty === 'Intermediate' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                  'bg-red-500/10 text-red-500 border-red-500/20'
                }`}>
                  {ex.difficulty}
                </span>
              </div>
              <div className="space-y-2 mb-6 text-sm text-muted-foreground">
                <p className="flex justify-between"><span>Muscle Group:</span> <span className="text-foreground">{ex.muscleGroup}</span></p>
                <p className="flex justify-between"><span>Equipment:</span> <span className="text-foreground">{ex.equipment}</span></p>
                <p className="flex justify-between"><span>Burn Rate:</span> <span className="text-foreground">{ex.caloriesPerMinute} kcal/min</span></p>
              </div>
            </div>
            <Button variant="outline" className="w-full group-hover:bg-accent group-hover:text-white group-hover:border-accent transition-colors">
              <Play className="w-4 h-4 mr-2" /> Add to Plan
            </Button>
          </Card>
        ))}
      </div>
    </PageWrapper>
  );
}
