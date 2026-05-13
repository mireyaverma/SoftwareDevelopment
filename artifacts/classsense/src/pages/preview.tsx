import { useState, useEffect } from "react";
import { Link } from "wouter";
import { BookOpen, GraduationCap, ArrowRight, Users, Mic, HandMetal, Brain, Eye, Send, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { sendSignal, SIGNAL_CONFIG, SIGNALS_KEY, type SignalType, type StudentSignal } from "@/pages/teacher";
import { DashboardPanel } from "@/components/dashboard-panel";

type PreviewTab = "student" | "teacher";

const DEMO_SIGNALS: SignalType[] = ["confused", "slower", "understood", "repeat", "confused", "understood"];

function loadSignals(): StudentSignal[] {
  try { return JSON.parse(localStorage.getItem(SIGNALS_KEY) ?? "[]"); } catch { return []; }
}

// ── Mini Teacher Widget ──────────────────────────────────────────────────────
function MiniTeacherDashboard() {
  const [signals, setSignals] = useState<StudentSignal[]>(loadSignals);

  useEffect(() => {
    const refresh = () => setSignals(loadSignals());
    window.addEventListener("storage", refresh);
    const t = setInterval(refresh, 1500);
    return () => { window.removeEventListener("storage", refresh); clearInterval(t); };
  }, []);

  const recent = signals.filter(s => Date.now() - s.timestamp < 5 * 60 * 1000);
  const counts = {
    confused:   recent.filter(s => s.type === "confused").length,
    slower:     recent.filter(s => s.type === "slower").length,
    repeat:     recent.filter(s => s.type === "repeat").length,
    understood: recent.filter(s => s.type === "understood").length,
  };
  const total = recent.length;
  const needHelp = counts.confused + counts.slower + counts.repeat;
  const pct = total > 0 ? Math.round((needHelp / total) * 100) : 0;
  const color = pct >= 60 ? "text-red-400" : pct >= 30 ? "text-yellow-400" : "text-green-400";

  const radius = 44;
  const circ = 2 * Math.PI * radius;
  const dash = total > 0 ? (needHelp / total) * circ : 0;

  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-center">
        {/* Mini donut */}
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={radius} stroke="currentColor" strokeWidth="10" fill="transparent" className="text-muted/40" />
            <circle cx="50" cy="50" r={radius} stroke="currentColor" strokeWidth="10" fill="transparent"
              className={color} strokeDasharray={circ} strokeDashoffset={circ - dash}
              strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s ease" }} />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className={cn("text-2xl font-bold", color)}>{pct}%</span>
            <span className="text-[9px] text-muted-foreground">need help</span>
          </div>
        </div>
        {/* Signal grid */}
        <div className="grid grid-cols-2 gap-2 flex-1">
          {(Object.keys(SIGNAL_CONFIG) as SignalType[]).map(type => {
            const cfg = SIGNAL_CONFIG[type];
            return (
              <div key={type} className={cn("rounded-lg border p-2 flex items-center justify-between", cfg.bg)}>
                <div className="flex items-center gap-1 text-xs">
                  <span>{cfg.emoji}</span>
                  <span className={cn("font-medium text-[11px]", cfg.color)}>{cfg.label}</span>
                </div>
                <span className={cn("font-bold text-lg", cfg.color)}>{counts[type]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent signals */}
      {signals.length > 0 && (
        <div className="max-h-36 overflow-y-auto space-y-1">
          {[...signals].reverse().slice(0, 8).map(sig => {
            const cfg = SIGNAL_CONFIG[sig.type];
            return (
              <div key={sig.id} className={cn("flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs", cfg.bg)}>
                <span className={cn("flex items-center gap-1.5 font-medium", cfg.color)}>
                  {cfg.emoji} {cfg.label}
                </span>
                <span className="text-muted-foreground">{new Date(sig.timestamp).toLocaleTimeString()}</span>
              </div>
            );
          })}
        </div>
      )}

      {signals.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-4">
          Click the student feedback buttons on the left to see live updates here →
        </p>
      )}
    </div>
  );
}

// ── Main Preview Page ────────────────────────────────────────────────────────
export default function PreviewPage() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("student");
  const [lastSent, setLastSent] = useState<SignalType | null>(null);

  const handleSignal = (type: SignalType) => {
    sendSignal(type);
    setLastSent(type);
    setTimeout(() => setLastSent(null), 2000);
  };

  const studentFeatures = [
    { icon: <Mic className="h-4 w-4" />, label: "Live Captions", desc: "Real-time speech-to-text with keyword alerts", color: "text-blue-400" },
    { icon: <HandMetal className="h-4 w-4" />, label: "Sign Language", desc: "ASL fingerspelling synced to every word spoken", color: "text-teal-400" },
    { icon: <Send className="h-4 w-4" />, label: "Send to Teacher", desc: "One-tap feedback — confused, slower, repeat, got it", color: "text-indigo-400" },
    { icon: <Brain className="h-4 w-4" />, label: "Focus Tools", desc: "Pomodoro timer, reading ruler, simplified notes", color: "text-green-400" },
    { icon: <Eye className="h-4 w-4" />, label: "Vision Support", desc: "Text-to-speech, dyslexia font, color filters", color: "text-purple-400" },
  ];

  const teacherFeatures = [
    { icon: <BarChart3 className="h-4 w-4" />, label: "Confusion Meter", desc: "Live % of students who need help", color: "text-indigo-400" },
    { icon: <Users className="h-4 w-4" />, label: "Signal Feed", desc: "Real-time per-student feedback stream", color: "text-blue-400" },
  ];

  return (
    <div className="w-full py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in">

        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30 text-xs px-3 py-1">Preview Mode</Badge>
          <h1 className="text-4xl font-bold">See ClassSense in Action</h1>
          <p className="text-muted-foreground text-lg">
            Experience both sides — what students see and what teachers see — live in the same screen.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/login">
              <Button className="gap-2">
                <ArrowRight className="h-4 w-4" />Create Free Account
              </Button>
            </Link>
            <Link href="/hearing">
              <Button variant="outline" className="gap-2">
                <Mic className="h-4 w-4" />Student View
              </Button>
            </Link>
            <Link href="/teacher">
              <Button variant="outline" className="gap-2">
                <BarChart3 className="h-4 w-4" />Teacher View
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile tab switcher */}
        <div className="flex lg:hidden border border-border rounded-xl overflow-hidden">
          {(["student", "teacher"] as PreviewTab[]).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors",
                activeTab === t ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t === "student" ? <BookOpen className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
              {t === "student" ? "Student View" : "Teacher View"}
            </button>
          ))}
        </div>

        {/* Split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* ── Student Side ─────────────────────────────────────────── */}
          <div className={cn("space-y-4", activeTab === "teacher" ? "hidden lg:block" : "")}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg"><BookOpen className="h-5 w-5 text-blue-500" /></div>
              <div>
                <h2 className="text-xl font-bold">Student Experience</h2>
                <p className="text-sm text-muted-foreground">What students see during class</p>
              </div>
            </div>

            {/* Dashboard panel */}
            <DashboardPanel mode="student" />

            {/* Feature list */}
            <Card className="border-blue-500/20 bg-card/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Accessibility Tools</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {studentFeatures.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={cn("mt-0.5 p-1.5 rounded-md bg-muted/50", f.color)}>{f.icon}</div>
                    <div>
                      <p className="font-semibold text-sm">{f.label}</p>
                      <p className="text-xs text-muted-foreground">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Live feedback demo */}
            <Card className="border-indigo-500/20 bg-card/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Send className="h-4 w-4 text-indigo-500" />
                  Try It — Send Teacher a Signal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">
                  Click a button below — watch it appear in real-time on the Teacher View →
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(SIGNAL_CONFIG) as SignalType[]).map(type => {
                    const cfg = SIGNAL_CONFIG[type];
                    return (
                      <button
                        key={type}
                        onClick={() => handleSignal(type)}
                        className={cn(
                          "flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 font-semibold text-sm transition-all active:scale-95",
                          lastSent === type
                            ? cn(cfg.bg, cfg.color, "scale-95 border-current")
                            : "border-border/50 bg-muted/20 text-muted-foreground hover:bg-muted/50 hover:border-border"
                        )}
                      >
                        <span className="text-xl">{cfg.emoji}</span>
                        <span className="text-xs">{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
                {lastSent && (
                  <p className="text-xs text-center text-muted-foreground mt-2 animate-in fade-in">
                    ✓ Signal sent — check Teacher View!
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ── Teacher Side ─────────────────────────────────────────── */}
          <div className={cn("space-y-4", activeTab === "student" ? "hidden lg:block" : "")}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-lg"><GraduationCap className="h-5 w-5 text-indigo-500" /></div>
              <div>
                <h2 className="text-xl font-bold">Teacher Dashboard</h2>
                <p className="text-sm text-muted-foreground">What teachers see — updates live</p>
              </div>
            </div>

            {/* Dashboard panel */}
            <DashboardPanel mode="teacher" />

            <Card className="border-indigo-500/20 bg-card/60">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-indigo-400" />
                    Live Classroom Feed
                  </CardTitle>
                  <Badge variant="outline" className="text-xs text-green-400 border-green-500/40 gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
                    Live
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <MiniTeacherDashboard />
              </CardContent>
            </Card>

            {/* Teacher features */}
            <Card className="border-indigo-500/20 bg-card/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Dashboard Features</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {teacherFeatures.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={cn("mt-0.5 p-1.5 rounded-md bg-muted/50", f.color)}>{f.icon}</div>
                    <div>
                      <p className="font-semibold text-sm">{f.label}</p>
                      <p className="text-xs text-muted-foreground">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-center space-y-2">
              <p className="text-sm font-medium">Ready to use in your classroom?</p>
              <Link href="/login">
                <Button size="sm" className="gap-2 mt-1">
                  <GraduationCap className="h-4 w-4" />Create Teacher Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
