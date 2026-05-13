import { useState, useEffect, useCallback } from "react";
import {
  ClipboardList, BookOpen, CalendarDays, Plus, Trash2,
  Send, FileText, Link2, Video, StickyNote, ChevronDown,
  CheckCircle2, Clock, Upload, X, CalendarCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────
export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  type: "assignment" | "quiz" | "project" | "reading" | "other";
  postedAt: string;
  points?: number;
}

export interface CourseMaterial {
  id: string;
  title: string;
  description: string;
  type: "notes" | "slides" | "link" | "video" | "other";
  url?: string;
  postedBy: "teacher" | "student";
  postedAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentName: string;
  content: string;
  submittedAt: string;
}

export interface CourseEvent {
  id: string;
  title: string;
  date: string;
  type: "assignment" | "exam" | "class" | "holiday" | "other";
  description?: string;
}

// ── Storage keys ──────────────────────────────────────────────────────────
const KEY_ASSIGNMENTS = "classsense-ch-assignments";
const KEY_MATERIALS   = "classsense-ch-materials";
const KEY_SUBMISSIONS = "classsense-ch-submissions";
const KEY_CALENDAR    = "classsense-ch-calendar";

function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "") ?? fallback; } catch { return fallback; }
}
function save<T>(key: string, val: T) {
  localStorage.setItem(key, JSON.stringify(val));
}
function uid() { return Math.random().toString(36).slice(2, 10); }

// ── Helpers ───────────────────────────────────────────────────────────────
const ASSIGN_TYPE_CFG = {
  assignment: { label: "Assignment", color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20",   emoji: "📝" },
  quiz:       { label: "Quiz",       color: "text-rose-400",   bg: "bg-rose-500/10 border-rose-500/20",   emoji: "📋" },
  project:    { label: "Project",    color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20",emoji: "🔬" },
  reading:    { label: "Reading",    color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20", emoji: "📖" },
  other:      { label: "Other",      color: "text-muted-foreground", bg: "bg-muted/30 border-border",     emoji: "📌" },
};
const MATERIAL_TYPE_CFG = {
  notes:  { label: "Notes",  icon: StickyNote, color: "text-amber-400",  bg: "bg-amber-500/10" },
  slides: { label: "Slides", icon: FileText,   color: "text-blue-400",   bg: "bg-blue-500/10" },
  link:   { label: "Link",   icon: Link2,      color: "text-teal-400",   bg: "bg-teal-500/10" },
  video:  { label: "Video",  icon: Video,      color: "text-rose-400",   bg: "bg-rose-500/10" },
  other:  { label: "Other",  icon: BookOpen,   color: "text-muted-foreground", bg: "bg-muted/30" },
};
const EVENT_TYPE_CFG = {
  assignment: { label: "Due",      color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20",   dot: "bg-blue-500" },
  exam:       { label: "Exam",     color: "text-rose-400",   bg: "bg-rose-500/10 border-rose-500/20",   dot: "bg-rose-500" },
  class:      { label: "Class",    color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20", dot: "bg-green-500" },
  holiday:    { label: "Holiday",  color: "text-amber-400",  bg: "bg-amber-500/10 border-amber-500/20", dot: "bg-amber-500" },
  other:      { label: "Event",    color: "text-muted-foreground", bg: "bg-muted/30 border-border",     dot: "bg-muted-foreground" },
};

function daysUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
function fmtDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// ── Tabs ──────────────────────────────────────────────────────────────────
type Tab = "assignments" | "materials" | "calendar";

// ── Main Component ────────────────────────────────────────────────────────
export function CourseHub({ mode }: { mode: "teacher" | "student" }) {
  const [tab, setTab] = useState<Tab>("assignments");

  const [assignments, setAssignments] = useState<Assignment[]>(() => load(KEY_ASSIGNMENTS, []));
  const [materials,   setMaterials]   = useState<CourseMaterial[]>(() => load(KEY_MATERIALS, []));
  const [submissions, setSubmissions] = useState<Submission[]>(() => load(KEY_SUBMISSIONS, []));
  const [events,      setEvents]      = useState<CourseEvent[]>(() => load(KEY_CALENDAR, []));

  useEffect(() => { save(KEY_ASSIGNMENTS, assignments); }, [assignments]);
  useEffect(() => { save(KEY_MATERIALS,   materials);   }, [materials]);
  useEffect(() => { save(KEY_SUBMISSIONS, submissions); }, [submissions]);
  useEffect(() => { save(KEY_CALENDAR,    events);      }, [events]);

  // ── Assignments ──────────────────────────────────────────────────────
  const [showAddAssign, setShowAddAssign] = useState(false);
  const [newAssign, setNewAssign] = useState({ title: "", description: "", dueDate: "", type: "assignment" as Assignment["type"], points: "" });
  const addAssignment = () => {
    if (!newAssign.title.trim() || !newAssign.dueDate) return;
    const a: Assignment = {
      id: uid(), title: newAssign.title.trim(),
      description: newAssign.description.trim(),
      dueDate: newAssign.dueDate,
      type: newAssign.type,
      postedAt: new Date().toISOString(),
      points: newAssign.points ? Number(newAssign.points) : undefined,
    };
    setAssignments(prev => [a, ...prev]);
    setNewAssign({ title: "", description: "", dueDate: "", type: "assignment", points: "" });
    setShowAddAssign(false);
  };

  const [expandedAssign, setExpandedAssign] = useState<string | null>(null);
  const [submitContents, setSubmitContents] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Set<string>>(new Set());

  const submitAssignment = (assignId: string) => {
    const content = (submitContents[assignId] ?? "").trim();
    if (!content) return;
    const sub: Submission = { id: uid(), assignmentId: assignId, studentName: "Student", content, submittedAt: new Date().toISOString() };
    setSubmissions(prev => [sub, ...prev]);
    setSubmitted(prev => new Set([...prev, assignId]));
    setSubmitContents(prev => ({ ...prev, [assignId]: "" }));
  };

  // ── Materials ────────────────────────────────────────────────────────
  const [showAddMat, setShowAddMat] = useState(false);
  const [newMat, setNewMat] = useState({ title: "", description: "", type: "notes" as CourseMaterial["type"], url: "" });
  const addMaterial = () => {
    if (!newMat.title.trim()) return;
    const m: CourseMaterial = {
      id: uid(), title: newMat.title.trim(),
      description: newMat.description.trim(),
      type: newMat.type, url: newMat.url.trim() || undefined,
      postedBy: mode, postedAt: new Date().toISOString(),
    };
    setMaterials(prev => [m, ...prev]);
    setNewMat({ title: "", description: "", type: "notes", url: "" });
    setShowAddMat(false);
  };

  // ── Calendar ─────────────────────────────────────────────────────────
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: "", date: "", type: "class" as CourseEvent["type"], description: "" });
  const addEvent = () => {
    if (!newEvent.title.trim() || !newEvent.date) return;
    const e: CourseEvent = {
      id: uid(), title: newEvent.title.trim(),
      date: newEvent.date, type: newEvent.type,
      description: newEvent.description.trim() || undefined,
    };
    setEvents(prev => [...prev, e].sort((a, b) => a.date.localeCompare(b.date)));
    setNewEvent({ title: "", date: "", type: "class", description: "" });
    setShowAddEvent(false);
  };

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 pb-1 border-b border-border/40">
        <CalendarCheck className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Course Hub</h2>
        <Badge variant="outline" className={cn("text-[10px] ml-1", mode === "teacher" ? "text-indigo-400 border-indigo-400/30" : "text-blue-400 border-blue-400/30")}>
          {mode === "teacher" ? "Teacher View" : "Student View"}
        </Badge>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 bg-muted/40 rounded-xl border w-fit">
        {([
          { id: "assignments", label: "Assignments", icon: ClipboardList, count: assignments.length },
          { id: "materials",   label: "Materials",   icon: BookOpen,      count: materials.length },
          { id: "calendar",    label: "Calendar",    icon: CalendarDays,  count: events.length },
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
              tab === t.id ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
            {t.count > 0 && (
              <span className={cn("text-[10px] px-1 rounded-full font-bold", tab === t.id ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground")}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── ASSIGNMENTS TAB ── */}
      {tab === "assignments" && (
        <div className="space-y-3">
          {/* Teacher: add form */}
          {mode === "teacher" && (
            <div>
              {showAddAssign ? (
                <Card className="border-blue-500/20 bg-card/80">
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-sm flex items-center justify-between">
                      New Assignment
                      <button onClick={() => setShowAddAssign(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <Input placeholder="Title *" value={newAssign.title} onChange={e => setNewAssign(p => ({ ...p, title: e.target.value }))} />
                      <div className="flex gap-2">
                        <select
                          value={newAssign.type}
                          onChange={e => setNewAssign(p => ({ ...p, type: e.target.value as Assignment["type"] }))}
                          className="flex-1 text-sm rounded-md border border-input bg-background px-3 py-2 text-foreground"
                        >
                          <option value="assignment">Assignment</option>
                          <option value="quiz">Quiz</option>
                          <option value="project">Project</option>
                          <option value="reading">Reading</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                    <Textarea
                      placeholder="Description / instructions"
                      value={newAssign.description}
                      onChange={e => setNewAssign(p => ({ ...p, description: e.target.value }))}
                      rows={2}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Due date *</label>
                        <Input type="date" value={newAssign.dueDate} onChange={e => setNewAssign(p => ({ ...p, dueDate: e.target.value }))} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Points (optional)</label>
                        <Input type="number" placeholder="e.g. 100" value={newAssign.points} onChange={e => setNewAssign(p => ({ ...p, points: e.target.value }))} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={addAssignment} disabled={!newAssign.title.trim() || !newAssign.dueDate}>
                        <Send className="h-3.5 w-3.5 mr-1.5" />Post Assignment
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setShowAddAssign(false)}>Cancel</Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setShowAddAssign(true)} className="gap-1.5 border-dashed">
                  <Plus className="h-3.5 w-3.5" />Add Assignment
                </Button>
              )}
            </div>
          )}

          {/* List */}
          {assignments.length === 0 ? (
            <div className="flex flex-col items-center py-10 gap-2 text-muted-foreground opacity-50">
              <ClipboardList className="h-8 w-8" />
              <p className="text-sm">{mode === "teacher" ? "No assignments posted yet." : "No assignments yet — check back later."}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {assignments.map(a => {
                const cfg = ASSIGN_TYPE_CFG[a.type];
                const days = daysUntil(a.dueDate);
                const subs = submissions.filter(s => s.assignmentId === a.id);
                const isExpanded = expandedAssign === a.id;
                const alreadySubmitted = submitted.has(a.id) || subs.some(s => s.studentName === "Student");

                return (
                  <Card key={a.id} className={cn("border transition-all", cfg.bg)}>
                    <div
                      className="flex items-start gap-3 px-4 py-3 cursor-pointer"
                      onClick={() => setExpandedAssign(isExpanded ? null : a.id)}
                    >
                      <span className="text-xl mt-0.5 shrink-0">{cfg.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className={cn("font-semibold text-sm", cfg.color)}>{a.title}</p>
                          <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", cfg.bg, cfg.color)}>{cfg.label}</Badge>
                          {a.points && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{a.points} pts</Badge>}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />Due {fmtDate(a.dueDate)}
                          </span>
                          {days <= 3 && days >= 0 && (
                            <Badge className="text-[10px] px-1.5 py-0 bg-red-500/15 text-red-400 border-red-500/30">
                              {days === 0 ? "Due today!" : `${days}d left`}
                            </Badge>
                          )}
                          {days < 0 && <Badge className="text-[10px] px-1.5 py-0 bg-muted text-muted-foreground">Past due</Badge>}
                          {mode === "teacher" && subs.length > 0 && (
                            <span className="text-xs text-green-400 font-medium">{subs.length} submission{subs.length !== 1 ? "s" : ""}</span>
                          )}
                          {mode === "student" && alreadySubmitted && (
                            <span className="text-xs text-green-400 font-medium flex items-center gap-0.5"><CheckCircle2 className="h-3 w-3" />Submitted</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {mode === "teacher" && (
                          <button
                            onClick={e => { e.stopPropagation(); setAssignments(prev => prev.filter(x => x.id !== a.id)); }}
                            className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", isExpanded && "rotate-180")} />
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-0 border-t border-border/30 mt-0 space-y-3">
                        {a.description && (
                          <p className="text-sm text-muted-foreground leading-relaxed pt-3">{a.description}</p>
                        )}

                        {/* Student: submit */}
                        {mode === "student" && !alreadySubmitted && (
                          <div className="space-y-2 pt-1">
                            <p className="text-xs font-medium text-foreground">Your submission</p>
                            <Textarea
                              placeholder="Type your answer or paste a link to your work…"
                              value={submitContents[a.id] ?? ""}
                              onChange={e => setSubmitContents(p => ({ ...p, [a.id]: e.target.value }))}
                              rows={3}
                            />
                            <Button size="sm" onClick={() => submitAssignment(a.id)} disabled={!(submitContents[a.id] ?? "").trim()} className="gap-1.5">
                              <Upload className="h-3.5 w-3.5" />Submit
                            </Button>
                          </div>
                        )}
                        {mode === "student" && alreadySubmitted && (
                          <div className="flex items-center gap-2 pt-1 text-sm text-green-500">
                            <CheckCircle2 className="h-4 w-4" />Your submission has been received.
                          </div>
                        )}

                        {/* Teacher: view submissions */}
                        {mode === "teacher" && subs.length > 0 && (
                          <div className="space-y-2 pt-1">
                            <p className="text-xs font-semibold text-foreground">Student Submissions ({subs.length})</p>
                            {subs.map(sub => (
                              <div key={sub.id} className="bg-muted/30 rounded-lg px-3 py-2.5 border border-border/40">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs font-medium">{sub.studentName}</span>
                                  <span className="text-xs text-muted-foreground">{new Date(sub.submittedAt).toLocaleString()}</span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">{sub.content}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {mode === "teacher" && subs.length === 0 && (
                          <p className="text-xs text-muted-foreground pt-1">No submissions yet.</p>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── MATERIALS TAB ── */}
      {tab === "materials" && (
        <div className="space-y-3">
          {/* Add form */}
          <div>
            {showAddMat ? (
              <Card className="border-amber-500/20 bg-card/80">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-sm flex items-center justify-between">
                    {mode === "teacher" ? "Post Course Material" : "Share a Resource"}
                    <button onClick={() => setShowAddMat(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="Title *" value={newMat.title} onChange={e => setNewMat(p => ({ ...p, title: e.target.value }))} />
                    <select
                      value={newMat.type}
                      onChange={e => setNewMat(p => ({ ...p, type: e.target.value as CourseMaterial["type"] }))}
                      className="text-sm rounded-md border border-input bg-background px-3 py-2 text-foreground"
                    >
                      <option value="notes">Notes</option>
                      <option value="slides">Slides</option>
                      <option value="link">Link / Website</option>
                      <option value="video">Video</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <Textarea
                    placeholder="Description (optional)"
                    value={newMat.description}
                    onChange={e => setNewMat(p => ({ ...p, description: e.target.value }))}
                    rows={2}
                  />
                  <Input
                    placeholder="URL / link (optional)"
                    value={newMat.url}
                    onChange={e => setNewMat(p => ({ ...p, url: e.target.value }))}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={addMaterial} disabled={!newMat.title.trim()}>
                      <Send className="h-3.5 w-3.5 mr-1.5" />Post
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowAddMat(false)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setShowAddMat(true)} className="gap-1.5 border-dashed">
                <Plus className="h-3.5 w-3.5" />{mode === "teacher" ? "Post Material" : "Share Resource"}
              </Button>
            )}
          </div>

          {/* List */}
          {materials.length === 0 ? (
            <div className="flex flex-col items-center py-10 gap-2 text-muted-foreground opacity-50">
              <BookOpen className="h-8 w-8" />
              <p className="text-sm">{mode === "teacher" ? "No materials posted yet." : "No course materials yet."}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {materials.map(m => {
                const cfg = MATERIAL_TYPE_CFG[m.type];
                const Icon = cfg.icon;
                return (
                  <div key={m.id} className="bg-card border rounded-xl p-4 flex gap-3 hover:shadow-sm transition-shadow group">
                    <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5", cfg.bg)}>
                      <Icon className={cn("h-4 w-4", cfg.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <p className="font-medium text-sm leading-tight">{m.title}</p>
                          <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 mt-1 border-0", cfg.bg, cfg.color)}>{cfg.label}</Badge>
                        </div>
                        {(mode === "teacher" || m.postedBy === "student") && (
                          <button
                            onClick={() => setMaterials(prev => prev.filter(x => x.id !== m.id))}
                            className="p-1 rounded text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-destructive/10 transition-all shrink-0"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      {m.description && <p className="text-xs text-muted-foreground mt-1 leading-snug">{m.description}</p>}
                      {m.url && (
                        <a href={m.url} target="_blank" rel="noopener noreferrer"
                          className={cn("text-xs mt-1.5 flex items-center gap-1 hover:underline", cfg.color)}>
                          <Link2 className="h-3 w-3" />Open link
                        </a>
                      )}
                      <p className="text-[10px] text-muted-foreground mt-1.5">
                        Posted by {m.postedBy} · {new Date(m.postedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── CALENDAR TAB ── */}
      {tab === "calendar" && (
        <div className="space-y-3">
          {/* Teacher: add event */}
          {mode === "teacher" && (
            <div>
              {showAddEvent ? (
                <Card className="border-green-500/20 bg-card/80">
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-sm flex items-center justify-between">
                      Add Calendar Event
                      <button onClick={() => setShowAddEvent(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <Input placeholder="Event title *" value={newEvent.title} onChange={e => setNewEvent(p => ({ ...p, title: e.target.value }))} />
                      <select
                        value={newEvent.type}
                        onChange={e => setNewEvent(p => ({ ...p, type: e.target.value as CourseEvent["type"] }))}
                        className="text-sm rounded-md border border-input bg-background px-3 py-2 text-foreground"
                      >
                        <option value="class">Class</option>
                        <option value="assignment">Assignment Due</option>
                        <option value="exam">Exam</option>
                        <option value="holiday">Holiday</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-muted-foreground">Date *</label>
                      <Input type="date" value={newEvent.date} onChange={e => setNewEvent(p => ({ ...p, date: e.target.value }))} />
                    </div>
                    <Input placeholder="Description (optional)" value={newEvent.description} onChange={e => setNewEvent(p => ({ ...p, description: e.target.value }))} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={addEvent} disabled={!newEvent.title.trim() || !newEvent.date}>
                        <CalendarDays className="h-3.5 w-3.5 mr-1.5" />Add to Calendar
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setShowAddEvent(false)}>Cancel</Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setShowAddEvent(true)} className="gap-1.5 border-dashed">
                  <Plus className="h-3.5 w-3.5" />Add Event
                </Button>
              )}
            </div>
          )}

          {/* Events list */}
          {events.length === 0 ? (
            <div className="flex flex-col items-center py-10 gap-2 text-muted-foreground opacity-50">
              <CalendarDays className="h-8 w-8" />
              <p className="text-sm">{mode === "teacher" ? "No events added yet." : "No upcoming events yet."}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {events.map(ev => {
                const cfg = EVENT_TYPE_CFG[ev.type];
                const days = daysUntil(ev.date);
                return (
                  <div key={ev.id} className={cn("flex items-start gap-3 px-4 py-3 rounded-xl border", cfg.bg)}>
                    <div className={cn("mt-1.5 h-2 w-2 rounded-full shrink-0", cfg.dot)} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className={cn("font-semibold text-sm", cfg.color)}>{ev.title}</p>
                        <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 border-0", cfg.bg, cfg.color)}>{cfg.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{fmtDate(ev.date)}</p>
                      {ev.description && <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{ev.description}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {days >= 0 && (
                        <span className={cn("text-xs font-bold tabular-nums", days <= 3 ? "text-red-400" : cfg.color)}>
                          {days === 0 ? "Today" : `${days}d`}
                        </span>
                      )}
                      {days < 0 && <span className="text-xs text-muted-foreground">Past</span>}
                      {mode === "teacher" && (
                        <button
                          onClick={() => setEvents(prev => prev.filter(x => x.id !== ev.id))}
                          className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
