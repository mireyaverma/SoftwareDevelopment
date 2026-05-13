import { useState, useRef } from "react";
import { Headphones, Eye, Brain, Users, Send, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { Discussion } from "@/components/discussion";
import { CourseHub } from "@/components/course-hub";
import { DashboardPanel } from "@/components/dashboard-panel";
import { sendSignal, SIGNAL_CONFIG, type SignalType } from "@/pages/teacher";

import HearingSupport from "@/pages/hearing";
import VisionSupport from "@/pages/vision";
import CognitiveSupport from "@/pages/cognitive";

type ToolId = "hearing" | "vision" | "cognitive";

const TOOLS: { id: ToolId; icon: React.ReactNode; emoji: string; label: string; desc: string; color: string; border: string; bg: string }[] = [
  {
    id: "hearing", emoji: "🎧",
    icon: <Headphones className="h-6 w-6" />,
    label: "Hearing Support",
    desc: "Live captions · ASL sign language · Classroom alerts",
    color: "text-blue-400", border: "border-blue-500", bg: "bg-blue-500/10",
  },
  {
    id: "vision", emoji: "👁️",
    icon: <Eye className="h-6 w-6" />,
    label: "Vision Support",
    desc: "Text-to-speech · Reading ruler · Font & color tools",
    color: "text-purple-400", border: "border-purple-500", bg: "bg-purple-500/10",
  },
  {
    id: "cognitive", emoji: "🧠",
    icon: <Brain className="h-6 w-6" />,
    label: "Focus Tools",
    desc: "Focus timer · Reading ruler · Simplified notes",
    color: "text-green-400", border: "border-green-500", bg: "bg-green-500/10",
  },
];

const STUDENT_SIGNALS: { type: SignalType; label: string }[] = [
  { type: "understood", label: "Got It!" },
  { type: "confused",   label: "Confused" },
  { type: "slower",     label: "Slower" },
  { type: "repeat",     label: "Repeat" },
];

export default function StudentView() {
  const { user } = useAuth();
  const [activeTool, setActiveTool] = useState<ToolId>(() => {
    const saved = localStorage.getItem("classsense-pref-default-tool") as ToolId | "none" | null;
    if (saved && saved !== "none" && (saved === "hearing" || saved === "vision" || saved === "cognitive")) return saved;
    return "hearing";
  });
  const [lastSignal, setLastSignal] = useState<SignalType | null>(null);
  const sigTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSignal = (type: SignalType) => {
    sendSignal(type);
    setLastSignal(type);
    if (sigTimerRef.current) clearTimeout(sigTimerRef.current);
    sigTimerRef.current = setTimeout(() => setLastSignal(null), 2500);
  };

  return (
    <div className="w-full py-8 px-4 sm:px-6 animate-in fade-in">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-1">
              {user ? `Hi, ${user.name} 👋` : "Student Dashboard"}
            </h1>
            <p className="text-muted-foreground text-lg">
              Choose your accessibility tool, then communicate with your teacher below.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-xl px-4 py-2">
            <BookOpen className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold text-primary capitalize">Student</span>
          </div>
        </div>

        {/* ── Dashboard Panel ───────────────────────────────────── */}
        <DashboardPanel mode="student" />

        {/* ── Tool Selector ─────────────────────────────────────── */}
        <div>
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Select Accessibility Tool
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {TOOLS.map(tool => (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id)}
                className={cn(
                  "flex flex-col items-center gap-3 p-5 rounded-2xl border-2 font-medium text-center transition-all duration-200",
                  activeTool === tool.id
                    ? cn("border-2", tool.border, tool.bg, tool.color, "shadow-lg scale-[1.02]")
                    : "border-border/50 bg-card/50 text-muted-foreground hover:bg-card hover:border-border hover:scale-[1.01]"
                )}
              >
                <div className={cn(
                  "p-3 rounded-xl transition-colors",
                  activeTool === tool.id ? cn(tool.bg, tool.color) : "bg-muted/50 text-muted-foreground"
                )}>
                  {tool.icon}
                </div>
                <div>
                  <p className={cn("font-semibold text-base leading-tight", activeTool === tool.id ? tool.color : "text-foreground")}>
                    {tool.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-snug">{tool.desc}</p>
                </div>
                {activeTool === tool.id && (
                  <div className={cn("text-xs font-bold px-2 py-0.5 rounded-full", tool.bg, tool.color)}>
                    Active
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Selected Tool Panel ───────────────────────────────── */}
        <div className={cn(
          "rounded-2xl border-2 overflow-hidden transition-colors",
          TOOLS.find(t => t.id === activeTool)?.border ?? "border-border"
        )}>
          <div className={cn(
            "flex items-center gap-3 px-5 py-3 border-b",
            TOOLS.find(t => t.id === activeTool)?.bg ?? ""
          )}>
            <span className="text-xl">{TOOLS.find(t => t.id === activeTool)?.emoji}</span>
            <p className={cn("font-semibold text-sm", TOOLS.find(t => t.id === activeTool)?.color ?? "text-foreground")}>
              {TOOLS.find(t => t.id === activeTool)?.label}
            </p>
          </div>
          {activeTool === "hearing"   && <HearingSupport />}
          {activeTool === "vision"    && <VisionSupport />}
          {activeTool === "cognitive" && <CognitiveSupport />}
        </div>

        {/* ── Teacher Communication ─────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-1 border-b border-border/40">
            <Users className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold">Teacher Communication</h2>
          </div>

          {/* Discussion board */}
          <Discussion mode="student" />

          {/* Course Hub */}
          <CourseHub mode="student" />

          {/* Quick signals */}
          <Card className="border-indigo-500/20 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Send className="h-4 w-4 text-indigo-500" />
                Quick Signal to Teacher
              </CardTitle>
              <CardDescription>
                Tap a button to send a live signal — your teacher sees it instantly on their dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {STUDENT_SIGNALS.map(({ type, label }) => {
                  const cfg = SIGNAL_CONFIG[type];
                  return (
                    <button
                      key={type}
                      onClick={() => handleSignal(type)}
                      className={cn(
                        "flex flex-col items-center gap-2 py-4 px-2 rounded-xl border-2 font-semibold text-sm transition-all active:scale-95",
                        lastSignal === type
                          ? cn(cfg.bg, cfg.color, "scale-95 border-current shadow-lg")
                          : "border-border/50 bg-muted/20 text-muted-foreground hover:bg-muted/50 hover:border-border"
                      )}
                    >
                      <span className="text-2xl">{cfg.emoji}</span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
              {lastSignal && (
                <p className="text-xs text-center text-muted-foreground mt-3 animate-in fade-in">
                  ✓ Signal sent to teacher
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
