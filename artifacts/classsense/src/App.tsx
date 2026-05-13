import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import { Layout } from "@/components/layout";
import { ReadAloud } from "@/components/read-aloud";
import { useEffect, useState } from "react";

import NotFound      from "@/pages/not-found";
import Home          from "@/pages/home";
import StudentView   from "@/pages/student";
import HearingSupport from "@/pages/hearing";
import VisionSupport  from "@/pages/vision";
import CognitiveSupport from "@/pages/cognitive";
import Settings      from "@/pages/settings";
import About         from "@/pages/about";
import TeacherDashboard from "@/pages/teacher";
import LoginPage     from "@/pages/login";
import PreviewPage   from "@/pages/preview";

const queryClient = new QueryClient();

// ── Reading ruler ─────────────────────────────────────────────────────────
function ReadingRuler() {
  const [y, setY]       = useState(0);
  const [active, setActive] = useState(() => localStorage.getItem("classsense-reading-ruler") === "true");

  useEffect(() => {
    const sync = () => setActive(localStorage.getItem("classsense-reading-ruler") === "true");
    window.addEventListener("classsense-settings-change", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("classsense-settings-change", sync); window.removeEventListener("storage", sync); };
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

// ── Auth guard ────────────────────────────────────────────────────────────
const PUBLIC_PATHS = ["/login", "/preview", "/about", "/", "/student", "/teacher", "/settings", "/hearing", "/vision", "/cognitive"];

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, preview } = useAuth();
  const [location] = useLocation();
  if (!user && !preview && !PUBLIC_PATHS.includes(location)) {
    return <Redirect to="/login" />;
  }
  return <>{children}</>;
}

// ── Role guard — logged-in users can't access the other role's view ────────
function RoleGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [location] = useLocation();
  if (user?.role === "student" && location === "/teacher") return <Redirect to="/student" />;
  if (user?.role === "teacher" && (location === "/student" || location === "/hearing" || location === "/vision" || location === "/cognitive")) {
    return <Redirect to="/teacher" />;
  }
  return <>{children}</>;
}

// ── Router ────────────────────────────────────────────────────────────────
function Router() {
  return (
    <AuthGuard>
      <RoleGuard>
        <Switch>
          <Route path="/"          component={Home} />
          <Route path="/login"     component={LoginPage} />
          <Route path="/preview"   component={PreviewPage} />
          <Route path="/student"   component={StudentView} />
          <Route path="/hearing"   component={HearingSupport} />
          <Route path="/vision"    component={VisionSupport} />
          <Route path="/cognitive" component={CognitiveSupport} />
          <Route path="/settings"  component={Settings} />
          <Route path="/about"     component={About} />
          <Route path="/teacher"   component={TeacherDashboard} />
          <Route component={NotFound} />
        </Switch>
      </RoleGuard>
    </AuthGuard>
  );
}

// ── App ───────────────────────────────────────────────────────────────────
function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="classsense-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Layout>
                <Router />
              </Layout>
              <ReadAloud />
              <ReadingRuler />
            </WouterRouter>
          </AuthProvider>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
