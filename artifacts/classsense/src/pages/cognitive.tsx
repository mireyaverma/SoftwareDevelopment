import { useState, useEffect, useRef } from "react";
import { Brain, Focus, Clock, List, FileText, CheckCircle2, Play, Pause, RotateCcw, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const KEYWORDS = ["homework", "test", "quiz", "due", "important", "assignment", "exam", "deadline", "project", "review"];

const PRESETS = [
  { label: "25 min", minutes: 25, desc: "Focus" },
  { label: "10 min", minutes: 10, desc: "Break" },
  { label: "5 min", minutes: 5, desc: "Quick" },
];

export default function CognitiveSupport() {
  const [focusMode, setFocusMode] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [lectureText, setLectureText] = useState("");
  const [summary, setSummary] = useState<string[]>([]);
  const [keyPoints, setKeyPoints] = useState<string[]>([]);
  const [customMinutes, setCustomMinutes] = useState("");
  const [recentTimers, setRecentTimers] = useState<number[]>([]);
  const { toast } = useToast();
  const customInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      toast({ title: "Timer Complete", description: "Break time! Great work." });
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive, timeLeft, toast]);

  const setTimer = (minutes: number) => {
    setIsActive(false);
    setTotalSeconds(minutes * 60);
    setTimeLeft(minutes * 60);
  };

  const applyCustomTimer = () => {
    const mins = parseInt(customMinutes, 10);
    if (!mins || mins < 1 || mins > 180) return;
    setTimer(mins);
    // Track recent custom timers (non-preset, max 3 unique)
    setRecentTimers(prev => {
      const presetMins = PRESETS.map(p => p.minutes);
      if (presetMins.includes(mins)) return prev;
      const updated = [mins, ...prev.filter(m => m !== mins)].slice(0, 3);
      return updated;
    });
    setCustomMinutes("");
    customInputRef.current?.blur();
  };

  const toggleTimer = () => setIsActive(a => !a);
  const resetTimer = () => { setIsActive(false); setTimeLeft(totalSeconds); };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? timeLeft / totalSeconds : 1;
  const strokeDashoffset = circumference * (1 - progress);

  const simplifyText = () => {
    if (!lectureText.trim()) return;
    const paragraphs = lectureText.split(/\n\s*\n/);
    const simplified = paragraphs.map(p => {
      const sentences = p.match(/[^.!?]+[.!?]+/g) ?? [p];
      return sentences[0].trim();
    }).filter(Boolean);
    setSummary(simplified);
  };

  const extractKeyPoints = () => {
    if (!lectureText.trim()) return;
    const sentences = lectureText.match(/[^.!?]+[.!?]+/g) ?? [lectureText];
    const points = sentences
      .filter(s => KEYWORDS.some(k => s.toLowerCase().includes(k)))
      .map(s => s.trim());
    setKeyPoints(points);
  };

  return (
    <div className={cn("w-full min-h-[calc(100vh-64px)] py-8 px-4 sm:px-6 md:py-12 transition-colors duration-500")}>
      <style dangerouslySetInnerHTML={{__html: `.focus-mode .non-focus { display: none !important; }`}} />

      <div className={cn("max-w-5xl mx-auto space-y-8 animate-in fade-in", focusMode ? "focus-mode max-w-3xl mt-12" : "")}>

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <Brain className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" data-testid="page-title">Cognitive Support</h1>
              <p className="text-muted-foreground text-lg non-focus">Focus mode, simplified summaries, and study timers</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-muted/50 px-4 py-2 rounded-full border">
            <Focus className={cn("h-5 w-5", focusMode ? "text-green-500" : "text-muted-foreground")} />
            <span className="font-semibold">Focus Mode</span>
            <Switch checked={focusMode} onCheckedChange={setFocusMode} data-testid="switch-focus-mode" />
          </div>
        </div>

        {/* Study Timer */}
        <Card className="glow-card border-green-500/20 bg-card/80 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-green-500" />
              Study Timer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center gap-8 justify-between">

              {/* Circular progress */}
              <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted" />
                  <circle
                    cx="70" cy="70" r={radius}
                    stroke="currentColor" strokeWidth="8" fill="transparent"
                    className={cn("transition-all duration-1000 ease-linear", timeLeft === 0 ? "text-muted-foreground" : "text-green-500")}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold tracking-tighter" data-testid="text-timer-display">
                  {formatTime(timeLeft)}
                </div>
              </div>

              <div className="flex-1 space-y-4 w-full">
                {/* Preset buttons */}
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map(p => (
                    <Button
                      key={p.minutes}
                      variant={totalSeconds === p.minutes * 60 ? "default" : "outline"}
                      onClick={() => setTimer(p.minutes)}
                      className={totalSeconds === p.minutes * 60 ? "bg-green-600 hover:bg-green-700 text-white" : ""}
                      size="sm"
                    >
                      {p.label} <span className="ml-1 opacity-60 text-xs">{p.desc}</span>
                    </Button>
                  ))}
                </div>

                {/* Custom timer input */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 max-w-[180px]">
                    <Input
                      ref={customInputRef}
                      type="number"
                      min={1}
                      max={180}
                      placeholder="Custom (1–180 min)"
                      value={customMinutes}
                      onChange={e => setCustomMinutes(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") applyCustomTimer(); }}
                      className="pr-2 text-sm"
                      data-testid="input-custom-timer"
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={applyCustomTimer}
                    disabled={!customMinutes || parseInt(customMinutes) < 1}
                    className="gap-1 border-green-500/30 hover:bg-green-500/10 text-green-400"
                    data-testid="button-set-custom-timer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Set
                  </Button>
                </div>

                {/* Recent custom timers */}
                {recentTimers.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">Recent:</span>
                    {recentTimers.map(m => (
                      <button
                        key={m}
                        onClick={() => setTimer(m)}
                        className={cn(
                          "text-xs px-2 py-0.5 rounded-full border transition-colors",
                          totalSeconds === m * 60
                            ? "bg-green-500/20 border-green-500/40 text-green-400"
                            : "border-border text-muted-foreground hover:border-green-500/40 hover:text-green-400"
                        )}
                      >
                        {m} min
                      </button>
                    ))}
                  </div>
                )}

                {/* Start / Reset */}
                <div className="flex gap-3">
                  <Button
                    size="lg"
                    onClick={toggleTimer}
                    className="flex-1 text-lg font-bold"
                    variant={isActive ? "secondary" : "default"}
                    data-testid="button-timer-toggle"
                  >
                    {isActive
                      ? <><Pause className="mr-2 h-5 w-5" /> Pause</>
                      : <><Play className="mr-2 h-5 w-5" /> Start</>}
                  </Button>
                  <Button size="lg" variant="outline" onClick={resetTimer} data-testid="button-timer-reset">
                    <RotateCcw className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Workspace */}
        <Card className={cn("glow-card border-green-500/20", focusMode ? "shadow-2xl border-green-500/50" : "")}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-green-500" />
              Workspace
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Paste lecture notes or write your own notes here..."
              className={cn("resize-y text-lg bg-background/50", focusMode ? "min-h-[400px] text-xl border-none focus-visible:ring-0 shadow-none" : "min-h-[200px]")}
              value={lectureText}
              onChange={e => setLectureText(e.target.value)}
              data-testid="input-workspace"
            />
          </CardContent>
        </Card>

        {/* Analysis tools (hidden in focus mode) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 non-focus">
          <Card className="glow-card border-green-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <List className="h-5 w-5 text-green-500" />
                  Simplified Summary
                </div>
                <Button size="sm" onClick={simplifyText} disabled={!lectureText} data-testid="button-simplify">
                  Simplify
                </Button>
              </CardTitle>
              <CardDescription>Extracts the main idea from each paragraph</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 rounded-lg p-4 min-h-[150px] border">
                {summary.length > 0 ? (
                  <ul className="space-y-2 list-disc pl-5">
                    {summary.map((point, i) => <li key={i} className="text-sm font-medium">{point}</li>)}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-center text-sm mt-10">Paste text and click Simplify</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glow-card border-green-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Key Points
                </div>
                <Button size="sm" onClick={extractKeyPoints} disabled={!lectureText} data-testid="button-extract">
                  Extract
                </Button>
              </CardTitle>
              <CardDescription>Finds sentences with homework, tests, deadlines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 rounded-lg p-4 min-h-[150px] border">
                {keyPoints.length > 0 ? (
                  <ul className="space-y-3">
                    {keyPoints.map((point, i) => (
                      <li key={i} className="text-sm flex gap-2 items-start">
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-center text-sm mt-10">Paste text and click Extract</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
