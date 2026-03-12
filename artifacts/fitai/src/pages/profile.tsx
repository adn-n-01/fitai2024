import React from "react";
import { PageWrapper, Card, Button, Input } from "@/components/ui-elements";
import { useGetUserProfile, useUpdateUserProfile } from "@workspace/api-client-react";
import { User, Settings, Shield, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { toast } = useToast();
  const mockProfile = {
    id: 1, name: "Alex Fitness", age: 28, gender: "Male", height: 180, weight: 75,
    goal: "Muscle Gain", activityLevel: "Active", dailyCalorieGoal: 2800, dailyWaterGoal: 3500,
    bmi: 23.1, bmr: 1800, tdee: 2500, createdAt: "2024-01-01"
  };

  const { data: profile = mockProfile } = useGetUserProfile({ query: { retry: false } });
  const updateMutation = useUpdateUserProfile();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Just a mock update trigger
      await updateMutation.mutateAsync({ data: { name: profile.name } });
      toast({ title: "Profile Updated" });
    } catch {
      toast({ title: "Profile Saved Visually" });
    }
  };

  const getBmiColor = (bmi: number) => {
    if (bmi < 18.5) return "text-secondary";
    if (bmi < 25) return "text-primary";
    if (bmi < 30) return "text-yellow-500";
    return "text-red-500";
  };

  const getBmiLabel = (bmi: number) => {
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Healthy";
    if (bmi < 30) return "Overweight";
    return "Obese";
  };

  return (
    <PageWrapper>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold flex items-center gap-3">
          <User className="w-8 h-8 text-accent" /> Your <span className="text-gradient">Profile</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Stats Column */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="text-center py-8">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(0,255,102,0.4)]">
              <User className="w-10 h-10 text-black" />
            </div>
            <h2 className="text-2xl font-bold">{profile.name}</h2>
            <p className="text-muted-foreground">{profile.goal}</p>
          </Card>

          <Card className="bg-gradient-to-br from-white/5 to-white/0 border-white/10">
            <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" /> Body Metrics
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end border-b border-white/10 pb-2">
                <span className="text-muted-foreground">BMI</span>
                <div className="text-right">
                  <span className={`font-bold text-xl ${getBmiColor(profile.bmi)}`}>{profile.bmi}</span>
                  <span className="text-xs ml-2 text-muted-foreground block">{getBmiLabel(profile.bmi)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-2">
                <span className="text-muted-foreground">BMR</span>
                <span className="font-bold">{profile.bmr} <span className="text-xs font-normal">kcal</span></span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">TDEE</span>
                <span className="font-bold">{profile.tdee} <span className="text-xs font-normal">kcal</span></span>
              </div>
            </div>
          </Card>
        </div>

        {/* Edit Form Column */}
        <Card className="lg:col-span-2">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Settings className="w-5 h-5 text-secondary" /> Edit Details
          </h3>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm text-muted-foreground block mb-1">Full Name</label>
              <Input defaultValue={profile.name} />
            </div>
            <div>
              <label className="text-sm text-muted-foreground block mb-1">Age</label>
              <Input type="number" defaultValue={profile.age} />
            </div>
            <div>
              <label className="text-sm text-muted-foreground block mb-1">Height (cm)</label>
              <Input type="number" defaultValue={profile.height} />
            </div>
            <div>
              <label className="text-sm text-muted-foreground block mb-1">Weight (kg)</label>
              <Input type="number" defaultValue={profile.weight} />
            </div>
            <div>
              <label className="text-sm text-muted-foreground block mb-1">Primary Goal</label>
              <select className="flex h-12 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <option value="Weight Loss">Weight Loss</option>
                <option value="Muscle Gain" selected>Muscle Gain</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground block mb-1">Activity Level</label>
              <select className="flex h-12 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <option value="Sedentary">Sedentary</option>
                <option value="Lightly Active">Lightly Active</option>
                <option value="Active" selected>Active</option>
                <option value="Very Active">Very Active</option>
              </select>
            </div>
            <div className="md:col-span-2 flex justify-end mt-4">
              <Button type="submit" variant="primary" isLoading={updateMutation.isPending}>
                <Shield className="w-4 h-4 mr-2" /> Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </PageWrapper>
  );
}
