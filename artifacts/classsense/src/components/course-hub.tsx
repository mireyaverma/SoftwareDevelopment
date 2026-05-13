import { useState, useEffect } from "react";
import {
  BookOpen, Plus, Trash2, CheckCircle2,
  Link2, FileText, Video, ImageIcon, File,
  CalendarDays, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type CourseTab = "assignments" | "materials" | "calendar";
type HubMode   = "student" | "teacher";

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  points: number;
  postedAt: string;
  submissions: { studentName: string; submittedAt: string; text: string }[];
}

interface CourseMaterial {
  id: string;
  title: string;
  description: string;
  url: string;
  type: "pdf" | "video" | "image" | "link" | "other";
  postedBy: string;
  postedAt: string;
}

interface CourseEvent {
  id: string;
  title: string;
  date: string;
  type: "class" | "assignment" | "exam" | "holiday" | "other";
  description: string;
}

const ASSIGNMENTS_KEY = "classsense-hub-assignments";
const MATERIALS_KEY   = "classsense-hub-materials";
const EVENTS_KEY      = "classsense-hub-events";
const SUBMISSIONS_KEY = "classsense-hub-submissions";

function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; } catch { return fallback; }
}
function save<T>(key: string, val: T) { localStorage.setItem(key, JSON.stringify(val)); }

const fmtDate  = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { weekday:"short", month:"short", day:"numeric" });
const daysUntil = (s: string) => Math.round((new Date(s + "T00:00:00").getTime() - new Date().setHours(0,0,0,0)) / 86400000);

const MATERIAL_TYPE_CFG = {
  pdf:   { icon: FileText,   label: "PDF",   color: "text-red-400",    bg: "bg-red-500/10"    },
  video: { icon: Video,      label: "Video", color: "text-blue-400",   bg: "bg-blue-500/10"   },
  image: { icon: ImageIcon,  label: "Image", color: "text-green-400",  bg: "bg-green-500/10"  },
  link:  { icon: Link2,      label: "Link",  color: "text-purple-400", bg: "bg-purple-500/10" },
  other: { icon: File,       label: "File",  color: "text-amber-400",  bg: "bg-amber-500/10"  },
};

const EVENT_TYPE_CFG: Record<CourseEvent["type"], { label: string; color: string; bg: string; dot: string }> = {
  class:      { label: "Class",       color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20",   dot: "bg-blue-400"   },
  assignment: { label: "Assignment",  color: "text-amber-400",  bg: "bg-amber-500/10 border-amber-500/20", dot: "bg-amber-400"  },
  exam:       { label: "Exam",        color: "text-red-400",    bg: "bg-red-500/10 border-red-500/20",     dot: "bg-red-400"    },
  holiday:    { label: "Holiday",     color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20", dot: "bg-green-400"  },
  other:      { label: "Other",       color: "text-muted-foreground", bg: "bg-muted/20 border-border/40",  dot: "bg-muted-foreground" },
};

const TABS: { id: CourseTab; icon: React.ReactNode; label: string }[] = [
  { id: "assignments", icon: <CheckCircle2 className="h-4 w-4" />, label: "Assignments" },
  { id: "materials",   icon: <BookOpen className="h-4 w-4" />,     label: "Materials"   },
  { id: "calendar",    icon: <CalendarDays className="h-4 w-4" />, label: "Calendar"    },
];

export function CourseHub({ mode }: { mode: HubMode }) {
  const [tab, setTab] = useState<CourseTab>("assignments");

  const [assignments, setAssignments] = useState<Assignment[]>(() => load(ASSIGNMENTS_KEY, []));
  const [materials,   setMaterials]   = useState<CourseMaterial[]>(() => load(MATERIALS_KEY, []));
  const [events,      setEvents]      = useState<CourseEvent[]>(() => load(EVENTS_KEY, []));
  const [mySubmissions, setMySubmissions] = useState<Record<string, string>>(() => load(SUBMISSIONS_KEY, {}));

  const [showAddAssign, setShowAddAssign]   = useState(false);
  const [showAddMat,    setShowAddMat]      = useState(false);
  const [showAddEvent,  setShowAddEvent]    = useState(false);
  const [showSubmit,    setShowSubmit]      = useState<string | null>(null);
  const [submitText,    setSubmitText]      = useState("");
  const [viewSubs,      setViewSubs]        = useState<string | null>(null);

  const [newAssign, setNewAssign] = useState({ title: "", description: "", dueDate: "", points: 100 });
  const [newMat, setNewMat]       = useState({ title: "", description: "", url: "", type: "link" as CourseMaterial["type"] });
  const [newEvent, setNewEvent]   = useState({ title: "", date: "", type: "class" as CourseEvent["type"], description: "" });

  useEffect(() => { save(ASSIGNMENTS_KEY, assignments); }, [assignments]);
  useEffect(() => { save(MATERIALS_KEY,   materials);   }, [materials]);
  useEffect(() => { save(EVENTS_KEY,      events);      }, [events]);
  useEffect(() => { save(SUBMISSIONS_KEY, mySubmissions); }, [mySubmissions]);

  const addAssignment = () => {
    if (!newAssign.title.trim() || !newAssign.dueDate) return;
    setAssignments(prev => [...prev, { id: crypto.randomUUID(), ...newAssign, postedAt: new Date().toISOString(), submissions: [] }]);
    setNewAssign({ title: "", description: "", dueDate: "", points: 100 });
    setShowAddAssign(false);
  };

  const addMaterial = () => {
    if (!newMat.title.trim()) return;
    const mat: CourseMaterial = { id: crypto.randomUUID(), ...newMat, postedBy: mode === "teacher" ? "teacher" : "student", postedAt: new Date().toISOString() };
    setMaterials(prev => [...prev, mat]);
    setNewMat({ title: "", description: "", url: "", type: "link" });
    setShowAddMat(false);
  };

  const addEvent = () => {
    if (!newEvent.title.trim() || !newEvent.date) return;
    setEvents(prev => [...prev, { id: crypto.randomUUID(), ...newEvent }]);
    setNewEvent({ title: "", date: "", type: "class", description: "" });
    setShowAddEvent(false);
  };

  const submitAssignment = (id: string) => {
    if (!submitText.trim()) return;
    setAssignments(prev => prev.map(a => a.id === id
      ? { ...a, submissions: [...a.submissions, { studentName: "You", submittedAt: new Date().toISOString(), text: submitText }] }
      : a
    ));
    setMySubmissions(prev => ({ ...prev, [id]: submitText }));
    setSubmitText("");
    setShowSubmit(null);
  };

  return (
    <Card className="border-primary/20 bg-card/60 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <BookOpen className="h-5 w-5 text-primary" />Course Hub
        </CardTitle>
        <div className="flex gap-1 bg-muted/40 rounded-lg p-0.5 mt-2">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold transition-all",
                tab === t.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.icon}{t.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">

        {tab === "assignments" && (
          <div className="space-y-3">
            {mode === "teacher" && (
              showAddAssign ? (
                <Card className="border-primary/20 bg-card/80">
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-sm flex items-center justify-between">
                      New Assignment
                      <button onClick={() => setShowAddAssign(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 space-y-3">
                    <Input placeholder="Title *" value={newAssign.title} onChange={e => setNewAssign(p => ({ ...p, title: e.target.value }))} />
                    <Textarea placeholder="Description (optional)" value={newAssign.description} onChange={e => setNewAssign(p => ({ ...p, description: e.target.value }))} className="min-h-[60px] resize-none" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Due Date *</label>
                        <Input type="date" value={newAssign.dueDate} onChange={e => setNewAssign(p => ({ ...p, dueDate: e.target.value }))} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Points</label>
                        <Input type="number" value={newAssign.points} onChange={e => setNewAssign(p => ({ ...p, points: Number(e.target.value) }))} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={addAssignment} disabled={!newAssign.title.trim() || !newAssign.dueDate}>
                        <Plus className="h-3.5 w-3.5 mr-1.5" />Post Assignment
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setShowAddAssign(false)}>Cancel</Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setShowAddAssign(true)} className="gap-1.5 border-dashed">
                  <Plus className="h-3.5 w-3.5" />Post Assignment
                </Button>
              )
            )}

            {assignments.length === 0 ? (
              <div className="flex flex-col items-center py-10 gap-2 text-muted-foreground opacity-50">
                <CheckCircle2 className="h-8 w-8" />
                <p className="text-sm">{mode === "teacher" ? "No assignments posted yet." : "No assignments yet."}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {assignments.map(a => {
                  const days = daysUntil(a.dueDate);
                  const submitted = !!mySubmissions[a.id];
                  return (
                    <div key={a.id} className="border rounded-xl overflow-hidden">
                      <div className="p-4 flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-sm">{a.title}</p>
                            {submitted && <Badge className="text-[10px] px-1.5 py-0 bg-green-500/15 text-green-400 border-green-500/30">Submitted</Badge>}
                            {days >= 0 && days <= 3 && !submitted && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-red-400 border-red-500/30">Due soon</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">Due {fmtDate(a.dueDate)} · {a.points} pts</p>
                          {a.description && <p className="text-xs text-muted-foreground mt-1 leading-snug">{a.description}</p>}
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          {mode === "student" && !submitted && (
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                              onClick={() => setShowSubmit(showSubmit === a.id ? null : a.id)}>
                              Submit
                            </Button>
                          )}
                          {mode === "teacher" && a.submissions.length > 0 && (
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                              onClick={() => setViewSubs(viewSubs === a.id ? null : a.id)}>
                              {a.submissions.length} sub{a.submissions.length !== 1 ? "s" : ""}
                            </Button>
                          )}
                          {mode === "teacher" && (
                            <button
                              onClick={() => setAssignments(prev => prev.filter(x => x.id !== a.id))}
                              className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {mode === "student" && showSubmit === a.id && (
                        <div className="border-t bg-muted/20 p-3 space-y-2">
                          <Textarea
                            placeholder="Type your submission here…"
                            value={submitText}
                            onChange={e => setSubmitText(e.target.value)}
                            className="min-h-[80px] text-sm resize-none"
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => submitAssignment(a.id)} disabled={!submitText.trim()} className="gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5" />Submit
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setShowSubmit(null)}>Cancel</Button>
                          </div>
                        </div>
                      )}

                      {mode === "teacher" && viewSubs === a.id && a.submissions.length > 0 && (
                        <div className="border-t bg-muted/20 p-3 space-y-2">
                          {a.submissions.map((s, i) => (
                            <div key={i} className="bg-card rounded-lg p-3 border border-border/40">
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-semibold">{s.studentName}</span>
                                <span className="text-xs text-muted-foreground">{new Date(s.submittedAt).toLocaleDateString()}</span>
                              </div>
                              <p className="text-sm leading-snug text-muted-foreground">{s.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "materials" && (
          <div className="space-y-3">
            {showAddMat ? (
              <Card className="border-primary/20 bg-card/80">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-sm flex items-center justify-between">
                    Add Material
                    <button onClick={() => setShowAddMat(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-3">
                  <Input placeholder="Title *" value={newMat.title} onChange={e => setNewMat(p => ({ ...p, title: e.target.value }))} />
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="URL (optional)" value={newMat.url} onChange={e => setNewMat(p => ({ ...p, url: e.target.value }))} />
                    <select
                      value={newMat.type}
                      onChange={e => setNewMat(p => ({ ...p, type: e.target.value as CourseMaterial["type"] }))}
                      className="text-sm rounded-md border border-input bg-background px-3 py-2 text-foreground"
                    >
                      {Object.entries(MATERIAL_TYPE_CFG).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                  </div>
                  <Textarea placeholder="Description (optional)" value={newMat.description} onChange={e => setNewMat(p => ({ ...p, description: e.target.value }))} className="min-h-[60px] resize-none" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={addMaterial} disabled={!newMat.title.trim()}>
                      <Plus className="h-3.5 w-3.5 mr-1.5" />Add Material
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowAddMat(false)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setShowAddMat(true)} className="gap-1.5 border-dashed">
                <Plus className="h-3.5 w-3.5" />{mode === "teacher" ? "Post Material" : "Share Material"}
              </Button>
            )}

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

        {tab === "calendar" && (
          <div className="space-y-3">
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
      </CardContent>
    </Card>
  );
}
