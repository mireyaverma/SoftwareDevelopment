import { useState, useEffect } from "react";
import { Brain, Focus, Clock, List, FileText, CheckCircle2, Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const KEYWORDS = ["homework", "test", "quiz", "due", "important", "assignment", "exam", "deadline", "project", "review"];

export default function CognitiveSupport() {
  const [focusMode, setFocusMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 mins in seconds
  const [isActive, setIsActive] = useState(false);
  const [lectureText, setLectureText] = useState("");
  const [summary, setSummary] = useState<string[]>([]);
  const [keyPoints, setKeyPoints] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      toast({
        title: "Timer Complete",
        description: "Break time! Great work.",
      });
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, toast]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = (minutes: number = 25) => {
    setIsActive(false);
    setTimeLeft(minutes * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const simplifyText = () => {
    if (!lectureText.trim()) return;
    const paragraphs = lectureText.split(/\n\s*\n/);
    const simplified = paragraphs.map(p => {
      const sentences = p.match(/[^.!?]+[.!?]+/g) || [p];
      return sentences[0].trim();
    }).filter(Boolean);
    setSummary(simplified);
  };

  const extractKeyPoints = () => {
    if (!lectureText.trim()) return;
    const sentences = lectureText.match(/[^.!?]+[.!?]+/g) || [lectureText];
    const points = sentences.filter(s => {
      const lower = s.toLowerCase();
      return KEYWORDS.some(k => lower.includes(k));
    }).map(s => s.trim());
    setKeyPoints(points);
  };

  // SVG circle calculation
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - ((timeLeft / (25 * 60)) * circumference); // Defaults relative to 25min, visual only

  return (
    <div className={cn("w-full min-h-[calc(100vh-64px)] py-8 px-4 sm:px-6 md:py-12 transition-colors duration-500", focusMode ? "bg-background" : "")}>
      <style dangerouslySetInnerHTML={{__html: `
        .focus-mode .non-focus { display: none !important; }
      `}} />

      <div className={cn("max-w-5xl mx-auto space-y-8 animate-in fade-in", focusMode ? "focus-mode max-w-3xl mt-12" : "")}>
        
        {/* Header & Focus Toggle */}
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

        {/* Study Timer (Always visible) */}
        <Card className="glow-card border-green-500/20 bg-card/80 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-green-500" />
              Study Timer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center gap-8 justify-between">
              
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted" />
                  <circle 
                    cx="70" cy="70" r={radius} 
                    stroke="currentColor" strokeWidth="8" fill="transparent" 
                    className="text-green-500 transition-all duration-1000 ease-linear"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold tracking-tighter" data-testid="text-timer-display">
                  {formatTime(timeLeft)}
                </div>
              </div>

              <div className="flex-1 space-y-4">
                <div className="flex gap-2">
                  <Button variant={timeLeft === 25*60 ? "default" : "outline"} onClick={() => resetTimer(25)} className={timeLeft === 25*60 ? "bg-green-600 hover:bg-green-700" : ""}>
                    25 min Focus
                  </Button>
                  <Button variant={timeLeft === 10*60 ? "default" : "outline"} onClick={() => resetTimer(10)} className={timeLeft === 10*60 ? "bg-green-600 hover:bg-green-700" : ""}>
                    10 min Break
                  </Button>
                  <Button variant={timeLeft === 5*60 ? "default" : "outline"} onClick={() => resetTimer(5)} className={timeLeft === 5*60 ? "bg-green-600 hover:bg-green-700" : ""}>
                    5 min Quick
                  </Button>
                </div>
                
                <div className="flex gap-4">
                  <Button size="lg" onClick={toggleTimer} className="flex-1 text-lg font-bold" variant={isActive ? "secondary" : "default"} data-testid="button-timer-toggle">
                    {isActive ? <><Pause className="mr-2 h-5 w-5" /> Pause</> : <><Play className="mr-2 h-5 w-5" /> Start</>}
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => resetTimer(Math.ceil(timeLeft/60) || 25)} data-testid="button-timer-reset">
                    <RotateCcw className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Text Area (Always visible, but expanded in focus mode) */}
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
              onChange={(e) => setLectureText(e.target.value)}
              data-testid="input-workspace"
            />
          </CardContent>
        </Card>

        {/* Tools below only visible when NOT in focus mode */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 non-focus">
          <Card className="glow-card border-green-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <List className="h-5 w-5 text-green-500" />
                  Simplified Summary
                </div>
                <Button size="sm" onClick={simplifyText} disabled={!lectureText} data-testid="button-simplify">Simplify</Button>
              </CardTitle>
              <CardDescription>Extracts the main idea from each paragraph</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 rounded-lg p-4 min-h-[150px] border">
                {summary.length > 0 ? (
                  <ul className="space-y-2 list-disc pl-5">
                    {summary.map((point, i) => (
                      <li key={i} className="text-sm font-medium">{point}</li>
                    ))}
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
                <Button size="sm" onClick={extractKeyPoints} disabled={!lectureText} data-testid="button-extract">Extract</Button>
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
