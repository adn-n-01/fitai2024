import React from "react";
import { PageWrapper, Card, Button } from "@/components/ui-elements";
import { useGetWaterSummary, useCreateWaterEntry } from "@workspace/api-client-react";
import { Droplets, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function Water() {
  const { toast } = useToast();
  const mockSummary = { totalMl: 1750, goalMl: 3000, percentage: 58.3, entries: 4 };
  const { data: summary = mockSummary, refetch } = useGetWaterSummary({ query: { retry: false } });
  const mutation = useCreateWaterEntry();

  const handleAdd = async (amount: number) => {
    try {
      await mutation.mutateAsync({ data: { amountMl: amount } });
      toast({ title: "Hydration Logged!", description: `+${amount}ml added.` });
      refetch();
    } catch {
      toast({ title: "Mock Log", description: `+${amount}ml added visually.` });
    }
  };

  const percentage = Math.min((summary.totalMl / summary.goalMl) * 100, 100);

  return (
    <PageWrapper className="flex flex-col items-center max-w-4xl">
      <div className="w-full text-center mb-8">
        <h1 className="text-4xl font-display font-bold flex items-center justify-center gap-3">
          <Droplets className="w-10 h-10 text-secondary" /> <span className="text-gradient">Hydration</span>
        </h1>
        <p className="text-muted-foreground mt-2">Track your daily water intake.</p>
      </div>

      <div className="relative w-72 h-72 rounded-full border-4 border-white/5 flex items-center justify-center overflow-hidden bg-black/40 shadow-2xl mb-12">
        {/* Animated Wave Background */}
        <motion.div 
          className="absolute inset-0 bg-secondary/20"
          initial={{ y: "100%" }}
          animate={{ y: `${100 - percentage}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        >
          <div className="absolute top-0 left-0 right-0 h-4 bg-secondary/30 rounded-t-full blur-sm" />
        </motion.div>
        
        {/* Progress Ring overlaid */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <svg className="w-full h-full transform -rotate-90">
            <motion.circle
              cx="144" cy="144" r="140"
              stroke="hsl(var(--secondary))"
              strokeWidth="8"
              fill="none"
              strokeDasharray={140 * 2 * Math.PI}
              initial={{ strokeDashoffset: 140 * 2 * Math.PI }}
              animate={{ strokeDashoffset: (140 * 2 * Math.PI) * (1 - percentage / 100) }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          </svg>
        </div>

        <div className="relative z-20 text-center drop-shadow-md">
          <p className="text-5xl font-display font-bold text-white">{summary.totalMl}</p>
          <p className="text-secondary font-medium mt-1">/ {summary.goalMl} ml</p>
        </div>
      </div>

      <div className="w-full max-w-2xl grid grid-cols-2 md:grid-cols-4 gap-4">
        {[250, 500, 750, 1000].map(amount => (
          <Button 
            key={amount}
            variant="outline" 
            className="h-24 flex flex-col gap-2 border-secondary/20 hover:border-secondary hover:bg-secondary/10"
            onClick={() => handleAdd(amount)}
            isLoading={mutation.isPending}
          >
            <Plus className="w-5 h-5 text-secondary" />
            <span className="text-lg">{amount}ml</span>
          </Button>
        ))}
      </div>
    </PageWrapper>
  );
}
