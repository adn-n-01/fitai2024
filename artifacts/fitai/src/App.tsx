import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import NotFound from "@/pages/not-found";

// Pages
import Dashboard from "./pages/dashboard";
import Chatbot from "./pages/chatbot";
import PoseTracker from "./pages/pose-tracker";
import Nutrition from "./pages/nutrition";
import Workouts from "./pages/workouts";
import Water from "./pages/water";
import Calories from "./pages/calories";
import Profile from "./pages/profile";

const queryClient = new QueryClient();

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/chatbot" component={Chatbot} />
        <Route path="/pose" component={PoseTracker} />
        <Route path="/nutrition" component={Nutrition} />
        <Route path="/workouts" component={Workouts} />
        <Route path="/water" component={Water} />
        <Route path="/calories" component={Calories} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
