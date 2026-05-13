import { useState, useRef } from "react";
import { Brain, Focus, List, FileText, CheckCircle2, Plus, Trash2, Tag, BookOpen, FlaskConical, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const KEYWORDS = ["homework", "test", "quiz", "due", "important", "assignment", "exam", "deadline", "project", "review", "remember", "note", "key", "critical", "essential", "must", "will be", "chapter", "read", "study"];

type TaskTag = "homework" | "test" | "project" | "other";
interface Task {
  id: number;
  text: string;
  tag: TaskTag;
  done: boolean;
}

const TAG_CONFIG: Record<TaskTag, { label: string; icon: React.ReactNode; color: string; dot: string }> = {
  homework:{ label: "Homework", icon: <BookOpen className="h-3 w-3" />,      color: "border-blue-500/40 text-blue-400 bg-blue-500/10",    dot: "bg-blue-500" },
  test:    { label: "Test/Quiz", icon: <FlaskConical className="h-3 w-3" />, color: "border-amber-500/40 text-amber-400 bg-amber-500/10",  dot: "bg-amber-500" },
  project: { label: "Project",  icon: <ClipboardList className="h-3 w-3" />, color: "border-purple-500/40 text-purple-400 bg-purple-500/10",dot: "bg-purple-500" },
  other:   { label: "Other",    icon: <Tag className="h-3 w-3" />,           color: "border-muted text-muted-foreground bg-muted/30",       dot: "bg-muted-foreground" },
};

export default function CognitiveSupport() {
  const [focusMode, setFocusMode] = useState(false);
  const [lectureText, setLectureText] = useState("");
  const [summary, setSummary] = useState<string[]>([]);
  const [keyPoints, setKeyPoints] = useState<string[]>([]);

  // Task tracker state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskInput, setTaskInput] = useState("");
  const [taskTag, setTaskTag] = useState<TaskTag>("homework");
  const taskInputRef = useRef<HTMLInputElement>(null);
  let nextId = useRef(1);

  const addTask = () => {
    const text = taskInput.trim();
    if (!text) return;
    setTasks(prev => [...prev, { id: nextId.current++, text, tag: taskTag, done: false }]);
    setTaskInput("");
    taskInputRef.current?.focus();
  };

  const toggleTask = (id: number) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id: number) => setTasks(prev => prev.filter(t => t.id !== id));

  const pending = tasks.filter(t => !t.done);
  const done    = tasks.filter(t => t.done);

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
    // Split by sentence-ending punctuation OR newlines
    const raw = lectureText
      .split(/(?<=[.!?])\s+|\n+/)
      .map(s => s.trim())
      .filter(s => s.length > 15);

    // Keyword sentences get priority; any remaining substantive sentences fill in
    const keyword = raw.filter(s => KEYWORDS.some(k => s.toLowerCase().includes(k)));
    const rest    = raw.filter(s => !KEYWORDS.some(k => s.toLowerCase().includes(k)));

    // Return keyword matches first, then up to 6 more sentences for context
    const points = [...keyword, ...rest].slice(0, Math.max(keyword.length, 6));
    setKeyPoints(points.length ? points : raw.slice(0, 6));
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
              <h1 className="text-3xl font-bold" data-testid="page-title">Focus Tools</h1>
              <p className="text-muted-foreground text-lg non-focus">Focus timer, reading ruler, simplified notes</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-muted/50 px-4 py-2 rounded-full border">
            <Focus className={cn("h-5 w-5", focusMode ? "text-green-500" : "text-muted-foreground")} />
            <span className="font-semibold">Focus Mode</span>
            <Switch checked={focusMode} onCheckedChange={setFocusMode} data-testid="switch-focus-mode" />
          </div>
        </div>

        {/* Task Tracker */}
        <Card className="glow-card border-green-500/20 bg-card/80 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                Task Tracker
              </div>
              {tasks.length > 0 && (
                <span className="text-xs text-muted-foreground font-normal">
                  {done.length}/{tasks.length} done
                </span>
              )}
            </CardTitle>
            <CardDescription>Track homework, tests, and projects — check them off as you go</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">

            {/* Add task row */}
            <div className="flex gap-2 flex-wrap sm:flex-nowrap">
              <Input
                ref={taskInputRef}
                placeholder="Add a task..."
                value={taskInput}
                onChange={e => setTaskInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") addTask(); }}
                className="flex-1 min-w-0"
              />
              {/* Tag selector */}
              <div className="flex gap-1">
                {(Object.keys(TAG_CONFIG) as TaskTag[]).map(tag => (
                  <button
                    key={tag}
                    onClick={() => setTaskTag(tag)}
                    title={TAG_CONFIG[tag].label}
                    className={cn(
                      "flex items-center gap-1 px-2 py-1.5 rounded-lg border text-xs font-medium transition-all",
                      taskTag === tag ? TAG_CONFIG[tag].color : "border-border text-muted-foreground hover:border-green-500/30"
                    )}
                  >
                    {TAG_CONFIG[tag].icon}
                    <span className="hidden sm:inline">{TAG_CONFIG[tag].label}</span>
                  </button>
                ))}
              </div>
              <Button onClick={addTask} disabled={!taskInput.trim()} className="gap-1 bg-green-600 hover:bg-green-500 text-white shrink-0">
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>

            {/* Empty state */}
            {tasks.length === 0 && (
              <div className="text-center py-10 text-muted-foreground text-sm border rounded-xl border-dashed">
                No tasks yet — add homework, tests, or projects above
              </div>
            )}

            {/* Pending tasks */}
            {pending.length > 0 && (
              <div className="space-y-2">
                {pending.map(task => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-muted/30 border border-border/60 group hover:border-green-500/30 transition-all"
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="h-5 w-5 rounded-full border-2 border-muted-foreground/40 hover:border-green-500 flex items-center justify-center shrink-0 transition-colors"
                    />
                    <span className="flex-1 text-sm">{task.text}</span>
                    <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 flex items-center gap-1 shrink-0", TAG_CONFIG[task.tag].color)}>
                      {TAG_CONFIG[task.tag].icon}
                      {TAG_CONFIG[task.tag].label}
                    </Badge>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-muted-foreground/40 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Completed tasks */}
            {done.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground font-medium px-1">Completed</p>
                {done.map(task => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/10 border border-border/30 group opacity-60 hover:opacity-80 transition-all"
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="h-5 w-5 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center shrink-0"
                    >
                      <CheckCircle2 className="h-3 w-3 text-green-500" />
                    </button>
                    <span className="flex-1 text-sm line-through text-muted-foreground">{task.text}</span>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-muted-foreground/40 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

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
              <CardDescription>Pulls the most important sentences from your notes</CardDescription>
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
