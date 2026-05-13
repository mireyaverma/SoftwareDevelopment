import { useState, useEffect, useCallback } from "react";
import {
  BarChart3, Users, Trash2, RefreshCw, TrendingUp,
  CheckCircle2, Gauge, AlertTriangle, Wifi,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Discussion } from "@/components/discussion";
import { DashboardPanel } from "@/components/dashboard-panel";
import { CourseHub } from "@/components/course-hub";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export type SignalType = "confused" | "slower" | "repeat" | "understood";

export interface StudentSignal {
  id: string;
  type: SignalType;
  timestamp: number;
}

export const SIGNAL_CONFIG: Record<
  SignalType,
  { emoji: string; label: string; color: string; bg: string; barColor: string }
> = {
  confused:   { emoji: "😕", label: "Confused",      color: "text-red-400",    bg: "bg-red-500/10 border-red-500/25",      barColor: "bg-red-500" },
  slower:     { emoji: "🐢", label: "Slower Please",  color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/25", barColor: "bg-yellow-500" },
  repeat:     { emoji: "🔁", label: "Repeat",         color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/25",    barColor: "bg-blue-500" },
  understood: { emoji: "✅", label: "Got It!",        color: "text-green-400",  bg: "bg-green-500/10 border-green-500/25",  barColor: "bg-green-500" },
};

export const SIGNALS_KEY = "classsense-classroom-signals";

export function sendSignal(type: SignalType) {
  const signal: StudentSignal = { id: Math.random().toString(36).slice(2), type, timestamp: Date.now() };
  const existing: StudentSignal[] = (() => {
    try { return JSON.parse(localStorage.getItem(SIGNALS_KEY) ?? "[]"); } catch { return []; }
  })();
  const updated = [...existing, signal].slice(-100);
  localStorage.setItem(SIGNALS_KEY, JSON.stringify(updated));
  window.dispatchEvent(new StorageEvent("storage", { key: SIGNALS_KEY }));
}

function loadSignals(): StudentSignal[] {
  try { return JSON.parse(localStorage.getItem(SIGNALS_KEY) ?? "[]"); } catch { return []; }
}

export default function TeacherDashboard() {
  const [signals, setSignals] = useState<StudentSignal[]>(loadSignals);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [pulse, setPulse] = useState(false);

  const refresh = useCallback(() => {
    const fresh = loadSignals();
    setSignals(prev => { if (prev.length !== fresh.length) setPulse(true); return fresh; });
    setLastUpdated(new Date());
  }, []);

  useEffect(() => {
    const handler = (e: StorageEvent) => { if (!e.key || e.key === SIGNALS_KEY) refresh(); };
    window.addEventListener("storage", handler);
    const interval = setInterval(refresh, 2000);
    return () => { window.removeEventListener("storage", handler); clearInterval(interval); };
  }, [refresh]);

  useEffect(() => {
    if (pulse) { const t = setTimeout(() => setPulse(false), 600); return () => clearTimeout(t); }
  }, [pulse]);

  const clearAll = () => { localStorage.setItem(SIGNALS_KEY, "[]"); setSignals([]); };

  const recent = signals.filter(s => Date.now() - s.timestamp < 5 * 60 * 1000);
  const counts = {
    confused:   recent.filter(s => s.type === "confused").length,
    slower:     recent.filter(s => s.type === "slower").length,
    repeat:     recent.filter(s => s.type === "repeat").length,
    understood: recent.filter(s => s.type === "understood").length,
  };
  const total    = recent.length;
  const needHelp = counts.confused + counts.slower + counts.repeat;
  const confusionPct = total > 0 ? Math.round((needHelp / total) * 100) : 0;

  const meterColor =
    confusionPct >= 60 ? "text-red-400" :
    confusionPct >= 30 ? "text-yellow-400" :
    "text-green-400";

  const meterStatus =
    confusionPct >= 60 ? "High confusion — slow down!" :
    confusionPct >= 30 ? "Some confusion — consider pausing" :
    total === 0        ? "Waiting for student signals" :
    "Class is following along well";

  const radius  = 56;
  const circ    = 2 * Math.PI * radius;
  const helpDash = total > 0 ? (needHelp / total) * circ : 0;

  return (
    <div className="w-full py-8 px-4 sm:px-6 md:py-12">
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <BarChart3 className="h-6 w-6 text-indigo-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" data-testid="page-title">Teacher Dashboard</h1>
              <p className="text-muted-foreground text-lg">Live signals · Discussion · Class management</p>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Badge variant="outline" className={cn("gap-1.5 text-xs py-1", pulse ? "text-green-400 border-green-500/40" : "text-muted-foreground")}>
              <Wifi className="h-3 w-3" />Live
            </Badge>
            <Button variant="outline" size="sm" onClick={refresh} className="gap-1.5">
              <RefreshCw className="h-3.5 w-3.5" />Refresh
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm"
                  className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10">
                  <Trash2 className="h-3.5 w-3.5" />Clear
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all signals?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove all student signals from the live feed and reset the confusion meter. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={clearAll}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Yes, clear all
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* ── Teacher Planner ─────────────────────────────────────── */}
        <DashboardPanel mode="teacher" />

        {/* ── Confusion Meter + Signal Breakdown ─────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 border-indigo-500/20 bg-card/80 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Gauge className="h-4 w-4 text-indigo-400" />Confusion Meter
              </CardTitle>
              <CardDescription>Last 5 min · {total} signal{total !== 1 ? "s" : ""}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center pb-4">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r={radius} stroke="currentColor" strokeWidth="12" fill="transparent" className="text-muted/30" />
                  <circle cx="70" cy="70" r={radius} stroke="currentColor" strokeWidth="12" fill="transparent"
                    className={meterColor} strokeDasharray={circ} strokeDashoffset={circ - helpDash}
                    strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s ease" }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={cn("text-4xl font-bold tabular-nums", meterColor)}>{confusionPct}%</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider">need help</span>
                </div>
              </div>
              <div className={cn("mt-3 text-sm font-medium text-center flex items-center gap-1.5", meterColor)}>
                {confusionPct >= 60 && <AlertTriangle className="h-4 w-4 shrink-0" />}
                {meterStatus}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 border-indigo-500/20 bg-card/80 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-indigo-400" />Signal Breakdown
              </CardTitle>
              <CardDescription>Aggregated from all students in the last 5 minutes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {(Object.keys(SIGNAL_CONFIG) as SignalType[]).map(type => {
                  const cfg = SIGNAL_CONFIG[type];
                  const count = counts[type];
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={type} className={cn("rounded-xl border p-3 space-y-2", cfg.bg)}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xl">{cfg.emoji}</span>
                          <span className={cn("text-sm font-semibold", cfg.color)}>{cfg.label}</span>
                        </div>
                        <span className={cn("text-2xl font-bold tabular-nums", cfg.color)}>{count}</span>
                      </div>
                      <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                        <div className={cn("h-full rounded-full transition-all duration-700", cfg.barColor)}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Live Signal Feed ────────────────────────────────────── */}
        <Card className="border-indigo-500/20 bg-card/80 backdrop-blur">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-indigo-400" />Live Signal Feed
              </CardTitle>
              <span className="text-xs text-muted-foreground">Updated {lastUpdated.toLocaleTimeString()}</span>
            </div>
          </CardHeader>
          <CardContent>
            {signals.length === 0 ? (
              <div className="flex flex-col items-center py-10 gap-3 text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 opacity-20" />
                <div className="text-center">
                  <p className="text-sm font-medium">No signals yet</p>
                  <p className="text-xs mt-1">Students can send signals from the Student View</p>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {[...signals].reverse().map(sig => {
                  const cfg = SIGNAL_CONFIG[sig.type];
                  return (
                    <div key={sig.id}
                      className={cn("flex items-center justify-between px-3 py-2 rounded-lg border text-sm", cfg.bg)}>
                      <div className="flex items-center gap-2">
                        <span>{cfg.emoji}</span>
                        <span className={cn("font-medium", cfg.color)}>{cfg.label}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(sig.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Class Discussion ────────────────────────────────────── */}
        <Discussion mode="teacher" />

        {/* ── Course Hub ──────────────────────────────────────────── */}
        <CourseHub mode="teacher" />

      </div>
    </div>
  );
}
