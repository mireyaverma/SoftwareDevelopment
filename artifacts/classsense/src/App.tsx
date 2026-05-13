import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { Layout } from "@/components/layout";
import { ReadAloud } from "@/components/read-aloud";
import { useEffect, useState } from "react";

import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import HearingSupport from "@/pages/hearing";
import VisionSupport from "@/pages/vision";
import CognitiveSupport from "@/pages/cognitive";
import Settings from "@/pages/settings";
import About from "@/pages/about";
import TeacherDashboard from "@/pages/teacher";

const queryClient = new QueryClient();

function ReadingRuler() {
  const [y, setY] = useState(0);
  const [active, setActive] = useState(
    () => localStorage.getItem("classsense-reading-ruler") === "true"
  );

  useEffect(() => {
    const sync = () => setActive(localStorage.getItem("classsense-reading-ruler") === "true");
    window.addEventListener("classsense-settings-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("classsense-settings-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const move = (e: MouseEvent) => setY(e.clientY);
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [active]);

  if (!active) return null;
  return (
    <div
      style={{ top: Math.max(0, y - 18), pointerEvents: "none", zIndex: 9998 }}
      className="fixed left-0 right-0 h-9 bg-yellow-400/10 border-t border-b border-yellow-400/25"
    />
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/hearing" component={HearingSupport} />
      <Route path="/vision" component={VisionSupport} />
      <Route path="/cognitive" component={CognitiveSupport} />
      <Route path="/settings" component={Settings} />
      <Route path="/about" component={About} />
      <Route path="/teacher" component={TeacherDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="classsense-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Layout>
              <Router />
            </Layout>
            <ReadAloud />
            <ReadingRuler />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
