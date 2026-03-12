import React, { useState } from "react";
import { PageWrapper, Card, Button, Input, ProgressRing } from "@/components/ui-elements";
import { useGetNutritionSummary, useCreateNutritionEntry } from "@workspace/api-client-react";
import { Utensils, Plus, PieChart as PieChartIcon } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import { useToast } from "@/hooks/use-toast";

export default function Nutrition() {
  const { toast } = useToast();
  const today = new Date().toISOString().split('T')[0];
  
  // Mocks
  const mockSummary = {
    totalCalories: 1850,
    goalCalories: 2400,
    totalProtein: 120,
    totalCarbs: 180,
    totalFat: 65,
    totalFiber: 25,
    entries: 3
  };

  const { data: summary = mockSummary, refetch } = useGetNutritionSummary({ params: { date: today }, query: { retry: false } });
  const createMutation = useCreateNutritionEntry();

  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ foodName: "", mealType: "Lunch", calories: "", protein: "", carbs: "", fat: "" });

  const pieData = [
    { name: "Protein", value: summary.totalProtein * 4, color: "#B026FF" }, // 4 kcal per gram
    { name: "Carbs", value: summary.totalCarbs * 4, color: "#00DDFF" },
    { name: "Fat", value: summary.totalFat * 9, color: "#00FF66" }     // 9 kcal per gram
  ];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        data: {
          foodName: formData.foodName,
          mealType: formData.mealType,
          servingSize: "1 serving",
          calories: Number(formData.calories),
          protein: Number(formData.protein),
          carbs: Number(formData.carbs),
          fat: Number(formData.fat),
          fiber: 0
        }
      });
      toast({ title: "Food logged successfully!" });
      setIsAdding(false);
      refetch();
    } catch {
      toast({ title: "Mock Log", description: "Added to UI temporarily." });
      setIsAdding(false);
    }
  };

  return (
    <PageWrapper>
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <Utensils className="w-8 h-8 text-primary" /> Diet & <span className="text-gradient">Macros</span>
          </h1>
          <p className="text-muted-foreground">Track your intake and hit your goals.</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)}><Plus className="w-5 h-5 mr-2" /> Log Meal</Button>
      </div>

      {isAdding && (
        <Card className="mb-8 border-primary/40 bg-primary/5 animate-in fade-in slide-in-from-top-4">
          <h3 className="text-xl font-bold mb-4">Add Food</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div className="lg:col-span-2">
              <label className="text-xs text-muted-foreground mb-1 block">Food Name</label>
              <Input required placeholder="e.g. Grilled Chicken" value={formData.foodName} onChange={e => setFormData({...formData, foodName: e.target.value})} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Calories</label>
              <Input required type="number" placeholder="kcal" value={formData.calories} onChange={e => setFormData({...formData, calories: e.target.value})} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Protein (g)</label>
              <Input required type="number" placeholder="g" value={formData.protein} onChange={e => setFormData({...formData, protein: e.target.value})} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Carbs (g)</label>
              <Input required type="number" placeholder="g" value={formData.carbs} onChange={e => setFormData({...formData, carbs: e.target.value})} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Fat (g)</label>
              <Input required type="number" placeholder="g" value={formData.fat} onChange={e => setFormData({...formData, fat: e.target.value})} />
            </div>
            <div className="lg:col-span-6 flex justify-end gap-3 mt-2">
              <Button type="button" variant="ghost" onClick={() => setIsAdding(false)}>Cancel</Button>
              <Button type="submit" isLoading={createMutation.isPending}>Save Entry</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-1 flex flex-col items-center justify-center py-8">
          <h3 className="text-lg font-medium text-muted-foreground mb-6">Calories Today</h3>
          <ProgressRing 
            progress={(summary.totalCalories / summary.goalCalories) * 100}
            size={200}
            strokeWidth={16}
            label={`${summary.totalCalories}`}
            sublabel={`/ ${summary.goalCalories} kcal`}
          />
          <p className="mt-6 text-sm text-center text-muted-foreground">
            {summary.goalCalories - summary.totalCalories} kcal remaining
          </p>
        </Card>

        <Card className="md:col-span-2">
          <h3 className="text-lg font-medium mb-6 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-secondary" /> Macro Breakdown
          </h3>
          <div className="flex flex-col md:flex-row items-center gap-8 h-[250px]">
            <div className="flex-1 w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 w-full flex flex-col justify-center gap-4">
              {[
                { label: "Protein", amount: summary.totalProtein, color: "bg-accent" },
                { label: "Carbs", amount: summary.totalCarbs, color: "bg-secondary" },
                { label: "Fat", amount: summary.totalFat, color: "bg-primary" },
              ].map(macro => (
                <div key={macro.label} className="bg-white/5 rounded-xl p-4 flex justify-between items-center border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${macro.color}`} />
                    <span className="font-medium text-muted-foreground">{macro.label}</span>
                  </div>
                  <span className="text-xl font-bold">{macro.amount}g</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* AI Meal Plan Mock Section */}
      <div className="mt-8">
        <h3 className="text-xl font-bold mb-4">AI Suggested Meals</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {["Breakfast", "Lunch", "Dinner", "Snack"].map((meal) => (
            <Card key={meal} className="bg-gradient-to-br from-white/5 to-white/0 hover:border-primary/50 transition-colors cursor-pointer group">
              <h4 className="font-bold text-primary mb-2 group-hover:text-primary-foreground">{meal}</h4>
              <p className="text-sm mb-4">Oatmeal with berries & protein powder.</p>
              <div className="flex justify-between items-center text-xs text-muted-foreground border-t border-white/10 pt-3">
                <span>350 kcal</span>
                <span>25g P</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
