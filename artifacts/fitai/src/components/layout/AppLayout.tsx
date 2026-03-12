import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, MessageSquare, Activity, Utensils, Dumbbell, Droplets, Flame, User, Menu, X, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chatbot", label: "AI Trainer", icon: MessageSquare },
  { href: "/pose", label: "Pose Tracker", icon: Activity },
  { href: "/nutrition", label: "Nutrition", icon: Utensils },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/water", label: "Hydration", icon: Droplets },
  { href: "/calories", label: "Calories", icon: Flame },
  { href: "/profile", label: "Profile", icon: User },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const NavLinks = () => (
    <>
      {navItems.map((item) => {
        const isActive = location === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setIsMobileMenuOpen(false)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group",
              isActive 
                ? "bg-white/10 text-primary font-medium" 
                : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
            )}
          >
            <div className={cn(
              "p-2 rounded-lg transition-all",
              isActive ? "bg-primary/20 text-primary shadow-[0_0_10px_rgba(0,255,102,0.3)]" : "group-hover:bg-white/10"
            )}>
              <item.icon className="w-5 h-5" />
            </div>
            {item.label}
            {isActive && (
              <div className="absolute left-0 w-1 h-8 bg-primary rounded-r-full shadow-[0_0_10px_rgba(0,255,102,0.8)]" />
            )}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 fixed inset-y-0 left-0 border-r border-white/10 bg-black/40 backdrop-blur-2xl z-40">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_15px_rgba(0,255,102,0.4)]">
            <Zap className="w-6 h-6 text-black" />
          </div>
          <span className="text-2xl font-display font-bold text-gradient">FitAI</span>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto hide-scrollbar">
          <NavLinks />
        </nav>

        <div className="p-6 border-t border-white/10">
          <div className="flex items-center gap-3 glass-card rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-colors">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium">Pro Member</p>
              <p className="text-xs text-muted-foreground">View Profile</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 border-b border-white/10 bg-black/40 backdrop-blur-2xl z-40 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-primary" />
          <span className="text-xl font-display font-bold text-gradient">FitAI</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-foreground">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 bg-background/95 backdrop-blur-3xl z-30 p-4 flex flex-col gap-2 overflow-y-auto">
          <NavLinks />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-72 p-4 pt-20 md:p-8 min-h-screen relative overflow-x-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />
        
        {children}
      </main>
    </div>
  );
}
