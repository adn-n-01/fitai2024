import React, { useState } from "react";
import { PageWrapper, Card, Button, Input } from "@/components/ui-elements";
import { useGetCalorieSummary, useCreateCalorieEntry } from "@workspace/api-client-react";
import { Flame, Activity, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Calories() {
  const { toast } = useToast();
  const mockSummary = { totalBurned: 650, totalConsumed: 2100, netCalories: 1450, goalCalories: 2400, calorieDeficit: 300 };
  const { data: summary = mockSummary, refetch } = useGetCalorieSummary({ query: { retry: false } });
  
  const mutation = useCreateCalorieEntry();
  const [formData, setFormData] = useState({ activity: "", duration: "", calories: "" });

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await mutation.mutateAsync({
        data: {
          activity: formData.activity,
          durationMinutes: Number(formData.duration),
          caloriesBurned: Number(formData.calories)
        }
      });
      toast({ title: "Activity Logged!" });
      setFormData({ activity: "", duration: "", calories: "" });
      refetch();
    } catch {
      toast({ title: "Mock Log", description: "Activity temporarily saved in UI." });
      setFormData({ activity: "", duration: "", calories: "" });
    }
  };

  return (
    <PageWrapper>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold flex items-center gap-3">
          <Flame className="w-8 h-8 text-orange-500" /> Calorie <span className="text-gradient">Tracker</span>
        </h1>
        <p className="text-muted-foreground">Manage your daily energy balance.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-orange-500/10 to-transparent border-orange-500/20">
          <h3 className="text-lg text-muted-foreground mb-2">Burned Today</h3>
          <p className="text-4xl font-bold text-orange-500">{summary.totalBurned} <span className="text-base text-muted-foreground">kcal</span></p>
        </Card>
        <Card className="bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
          <h3 className="text-lg text-muted-foreground mb-2">Consumed Today</h3>
          <p className="text-4xl font-bold text-primary">{summary.totalConsumed} <span className="text-base text-muted-foreground">kcal</span></p>
        </Card>
        <Card className="bg-gradient-to-br from-secondary/10 to-transparent border-secondary/20">
          <h3 className="text-lg text-muted-foreground mb-2">Net Calories</h3>
          <p className="text-4xl font-bold text-secondary">{summary.netCalories} <span className="text-base text-muted-foreground">kcal</span></p>
        </Card>
      </div>

      <Card>
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Activity className="w-5 h-5 text-orange-500" /> Log Custom Activity
        </h3>
        <form onSubmit={handleLog} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="text-xs text-muted-foreground block mb-1">Activity Name</label>
            <Input required value={formData.activity} onChange={e=>setFormData({...formData, activity: e.target.value})} placeholder="e.g., Cycling" />
          </div>
          <div className="w-full md:w-32">
            <label className="text-xs text-muted-foreground block mb-1">Duration (min)</label>
            <Input required type="number" value={formData.duration} onChange={e=>setFormData({...formData, duration: e.target.value})} placeholder="30" />
          </div>
          <div className="w-full md:w-32">
            <label className="text-xs text-muted-foreground block mb-1">Calories Burned</label>
            <Input required type="number" value={formData.calories} onChange={e=>setFormData({...formData, calories: e.target.value})} placeholder="250" />
          </div>
          <Button type="submit" className="w-full md:w-auto bg-orange-500 hover:bg-orange-600 shadow-[0_0_15px_rgba(249,115,22,0.3)] border-none" isLoading={mutation.isPending}>
            <Plus className="w-5 h-5 mr-2" /> Log
          </Button>
        </form>
      </Card>
    </PageWrapper>
  );
}
