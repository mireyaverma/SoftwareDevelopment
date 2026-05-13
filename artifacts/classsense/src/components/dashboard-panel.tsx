import { useState, useEffect } from "react";
import {
  CalendarDays, StickyNote, Trophy, BookOpen,
  Plus, Trash2, GraduationCap, ClipboardCheck,
  Megaphone, Clock, CheckCircle2, Circle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────
type DashTab = "calendar" | "notes" | "events";
type DashMode = "student" | "teacher";

interface CalEvent {
  id: string;
  title: string;
  date: string;        // "YYYY-MM-DD"
  type: "competition" | "workshop" | "deadline" | "meeting" | "test" | "reminder";
  done: boolean;
}

// ── Seed data ─────────────────────────────────────────────────────────────────
const TODAY = new Date();
const fmtDate = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };

const STUDENT_SEED: CalEvent[] = [
  { id: "s6",  title: "Math Quiz — Chapter 7",              date: fmtDate(addDays(TODAY,  3)), type: "test",        done: false },
  { id: "s2",  title: "Accessibility Workshop (Zoom)",      date: fmtDate(addDays(TODAY,  8)), type: "workshop",    done: false },
  { id: "s3",  title: "AP Biology Exam",                    date: fmtDate(addDays(TODAY, 12)), type: "test",        done: false },
  { id: "s4",  title: "HOSA Regional Prep Session",         date: fmtDate(addDays(TODAY, 15)), type: "workshop",    done: false },
  { id: "s5",  title: "State STEM Challenge Registration",  date: fmtDate(addDays(TODAY, 20)), type: "competition", done: false },
  { id: "s7",  title: "AP Chemistry Final Exam",            date: fmtDate(addDays(TODAY, 25)), type: "test",        done: false },
  { id: "s8",  title: "English Literature Final",           date: fmtDate(addDays(TODAY, 30)), type: "test",        done: false },
  { id: "s9",  title: "HOSA State Competition",             date: fmtDate(addDays(TODAY, 35)), type: "competition", done: false },
  { id: "s10", title: "Last Day of School",                 date: fmtDate(addDays(TODAY, 38)), type: "reminder",    done: false },
  { id: "s11", title: "Summer Research Program Begins",     date: fmtDate(addDays(TODAY, 43)), type: "reminder",    done: false },
  { id: "s12", title: "Statistics Final Exam Results",      date: fmtDate(addDays(TODAY, 48)), type: "deadline",    done: false },
  { id: "s13", title: "National Software Challenge",        date: fmtDate(addDays(TODAY, 53)), type: "competition", done: false },
  { id: "s14", title: "Math Camp Registration Deadline",    date: fmtDate(addDays(TODAY, 58)), type: "deadline",    done: false },
  { id: "s15", title: "State Science Olympiad",             date: fmtDate(addDays(TODAY, 63)), type: "competition", done: false },
  { id: "s16", title: "College Application Workshop",       date: fmtDate(addDays(TODAY, 68)), type: "workshop",    done: false },
  { id: "s17", title: "ClassSense Demo Presentation",       date: fmtDate(addDays(TODAY, 73)), type: "competition", done: false },
  { id: "s18", title: "Summer Program Ends",                date: fmtDate(addDays(TODAY, 79)), type: "reminder",    done: false },
];

const TEACHER_SEED: CalEvent[] = [
  { id: "t1", title: "Grade Unit 4 Essays",          date: fmtDate(addDays(TODAY,  3)), type: "deadline",  done: false },
  { id: "t2", title: "Parent-Teacher Conference",    date: fmtDate(addDays(TODAY,  7)), type: "meeting",   done: false },
  { id: "t3", title: "IEP Review — Alex M.",         date: fmtDate(addDays(TODAY, 10)), type: "meeting",   done: false },
  { id: "t4", title: "Submit Quarter 3 Grades",      date: fmtDate(addDays(TODAY, 14)), type: "deadline",  done: false },
  { id: "t5", title: "Pro-Dev: UDL Workshop",        date: fmtDate(addDays(TODAY, 18)), type: "workshop",  done: false },
  { id: "t6", title: "Grade Lab Reports",            date: fmtDate(addDays(TODAY,  5)), type: "deadline",  done: false },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const TYPE_CONFIG: Record<CalEvent["type"], { icon: React.ReactNode; color: string; label: string }> = {
  competition: { icon: <Trophy className="h-3.5 w-3.5" />,       color: "text-amber-400 bg-amber-500/10 border-amber-500/30",   label: "Competition"  },
  workshop:    { icon: <Megaphone className="h-3.5 w-3.5" />,    color: "text-teal-400 bg-teal-500/10 border-teal-500/30",      label: "Workshop"     },
  deadline:    { icon: <ClipboardCheck className="h-3.5 w-3.5" />,color: "text-red-400 bg-red-500/10 border-red-500/30",        label: "Deadline"     },
  meeting:     { icon: <GraduationCap className="h-3.5 w-3.5" />,color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",label: "Meeting"      },
  test:        { icon: <BookOpen className="h-3.5 w-3.5" />,     color: "text-purple-400 bg-purple-500/10 border-purple-500/30", label: "Test/Exam"   },
  reminder:    { icon: <Clock className="h-3.5 w-3.5" />,        color: "text-blue-400 bg-blue-500/10 border-blue-500/30",      label: "Reminder"     },
};

function daysUntil(dateStr: string) {
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86400000);
}

function urgencyLabel(days: number) {
  if (days < 0)  return { label: "Past due",  cls: "text-red-500 font-bold" };
  if (days === 0) return { label: "Today!",    cls: "text-red-400 font-bold" };
  if (days === 1) return { label: "Tomorrow",  cls: "text-amber-400 font-semibold" };
  if (days <= 7)  return { label: `${days}d`,  cls: "text-yellow-400" };
  return              { label: `${days}d`,     cls: "text-muted-foreground" };
}

function fmtDisplayDate(dateStr: string) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
  });
}

// ── Mini Calendar Strip ───────────────────────────────────────────────────────
function CalendarStrip({ events }: { events: CalEvent[] }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i));

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
      {days.map(day => {
        const key = fmtDate(day);
        const hasEvent = events.some(e => e.date === key && !e.done);
        const isToday = key === fmtDate(TODAY);
        return (
          <div
            key={key}
            className={cn(
              "flex flex-col items-center min-w-[44px] rounded-xl py-2 px-1 border transition-colors",
              isToday
                ? "bg-primary border-primary/60 text-white"
                : "bg-muted/30 border-border/50 text-muted-foreground"
            )}
          >
            <span className="text-[10px] font-semibold uppercase">
              {day.toLocaleDateString("en-US", { weekday: "short" })}
            </span>
            <span className={cn("text-lg font-bold leading-tight", isToday ? "text-white" : "text-foreground")}>
              {day.getDate()}
            </span>
            <div className={cn("h-1.5 w-1.5 rounded-full mt-0.5", hasEvent ? "bg-amber-400" : "opacity-0")} />
          </div>
        );
      })}
    </div>
  );
}

// ── Event List ────────────────────────────────────────────────────────────────
function EventList({
  events,
  onToggle,
  onDelete,
}: {
  events: CalEvent[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const pending = sorted.filter(e => !e.done);
  const done    = sorted.filter(e => e.done);

  if (events.length === 0) {
    return (
      <p className="text-xs text-muted-foreground text-center py-8">
        No upcoming events — they'll show up here when added.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {pending.map(ev => {
        const cfg = TYPE_CONFIG[ev.type];
        const days = daysUntil(ev.date);
        const urgency = urgencyLabel(days);
        return (
          <div
            key={ev.id}
            className="flex items-start gap-3 p-3 rounded-xl bg-muted/20 border border-border/50 hover:border-border group"
          >
            <button onClick={() => onToggle(ev.id)} className="mt-0.5 shrink-0 text-muted-foreground hover:text-green-400 transition-colors">
              <Circle className="h-4 w-4" />
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-snug">{ev.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{fmtDisplayDate(ev.date)}</p>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 flex items-center gap-1 h-5 border", cfg.color)}>
                {cfg.icon}{cfg.label}
              </Badge>
              <span className={cn("text-[11px] font-medium", urgency.cls)}>{urgency.label}</span>
            </div>
            <button
              onClick={() => onDelete(ev.id)}
              className="shrink-0 text-muted-foreground/30 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 mt-0.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}

      {done.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Completed</p>
          {done.map(ev => (
            <div key={ev.id} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-muted/10 border border-border/30 opacity-50 group">
              <button onClick={() => onToggle(ev.id)} className="shrink-0 text-green-500">
                <CheckCircle2 className="h-4 w-4" />
              </button>
              <p className="text-sm line-through text-muted-foreground flex-1">{ev.title}</p>
              <button onClick={() => onDelete(ev.id)} className="shrink-0 text-muted-foreground/30 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-colors">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Add Event Form ────────────────────────────────────────────────────────────
function AddEventForm({
  mode,
  onAdd,
}: {
  mode: DashMode;
  onAdd: (ev: CalEvent) => void;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate]   = useState(fmtDate(TODAY));
  const [type, setType]   = useState<CalEvent["type"]>(mode === "teacher" ? "deadline" : "competition");

  const typeOptions: CalEvent["type"][] = mode === "teacher"
    ? ["deadline", "meeting", "workshop", "reminder"]
    : ["competition", "workshop", "test", "reminder"];

  const submit = () => {
    if (!title.trim()) return;
    onAdd({ id: crypto.randomUUID(), title: title.trim(), date, type, done: false });
    setTitle(""); setDate(fmtDate(TODAY)); setOpen(false);
  };

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)} className="w-full gap-1.5 border-dashed">
        <Plus className="h-3.5 w-3.5" />Add Event
      </Button>
    );
  }

  return (
    <div className="border border-border rounded-xl p-3 space-y-2.5 bg-muted/20">
      <input
        autoFocus
        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        placeholder="Event title..."
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter") submit(); if (e.key === "Escape") setOpen(false); }}
      />
      <div className="flex gap-2">
        <input
          type="date"
          className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          value={date}
          onChange={e => setDate(e.target.value)}
        />
        <select
          className="flex-1 bg-background border border-border rounded-lg px-2 py-1.5 text-sm focus:outline-none"
          value={type}
          onChange={e => setType(e.target.value as CalEvent["type"])}
        >
          {typeOptions.map(t => <option key={t} value={t}>{TYPE_CONFIG[t].label}</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={submit} disabled={!title.trim()} className="flex-1">Add</Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
      </div>
    </div>
  );
}

// ── Notes Panel ───────────────────────────────────────────────────────────────
function NotesPanel({ storageKey }: { storageKey: string }) {
  const [text, setText] = useState(() => localStorage.getItem(storageKey) ?? "");

  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(storageKey, text), 400);
    return () => clearTimeout(t);
  }, [text, storageKey]);

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Auto-saved as you type</p>
      <Textarea
        className="min-h-[200px] bg-background/50 resize-y text-sm"
        placeholder="Jot down anything — ideas, reminders, to-dos..."
        value={text}
        onChange={e => setText(e.target.value)}
      />
      {text && (
        <p className="text-[10px] text-muted-foreground text-right">
          {text.length} characters
        </p>
      )}
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export function DashboardPanel({ mode }: { mode: DashMode }) {
  const eventsKey = `classsense-events-${mode}`;
  const notesKey  = `classsense-notes-${mode}`;

  const loadEvents = (): CalEvent[] => {
    try {
      const raw = localStorage.getItem(eventsKey);
      if (raw) return JSON.parse(raw);
    } catch {}
    return mode === "student" ? STUDENT_SEED : TEACHER_SEED;
  };

  const [tab, setTab]       = useState<DashTab>("calendar");
  const [events, setEvents] = useState<CalEvent[]>(loadEvents);

  useEffect(() => {
    localStorage.setItem(eventsKey, JSON.stringify(events));
  }, [events, eventsKey]);

  const toggleEvent = (id: string) =>
    setEvents(prev => prev.map(e => e.id === id ? { ...e, done: !e.done } : e));
  const deleteEvent = (id: string) =>
    setEvents(prev => prev.filter(e => e.id !== id));
  const addEvent = (ev: CalEvent) =>
    setEvents(prev => [...prev, ev]);

  const upcoming = events.filter(e => !e.done && daysUntil(e.date) >= 0);
  const pastDue  = events.filter(e => !e.done && daysUntil(e.date) < 0);

  const accentColor = mode === "teacher"
    ? "text-indigo-400 bg-indigo-500/10 border-indigo-500/20"
    : "text-blue-400 bg-blue-500/10 border-blue-500/20";

  const TABS: { id: DashTab; icon: React.ReactNode; label: string }[] = [
    { id: "calendar", icon: <CalendarDays className="h-4 w-4" />, label: "Calendar" },
    { id: "notes",    icon: <StickyNote className="h-4 w-4" />,   label: "Notes"    },
    { id: "events",   icon: <Trophy className="h-4 w-4" />,       label: mode === "teacher" ? "Deadlines" : "Events" },
  ];

  return (
    <Card className={cn("border bg-card/80 backdrop-blur", accentColor.split(" ").slice(1).join(" "))}>
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            {mode === "teacher"
              ? <><GraduationCap className="h-5 w-5 text-indigo-400" /> Teacher Planner</>
              : <><BookOpen className="h-5 w-5 text-blue-400" /> My Dashboard</>
            }
          </CardTitle>
          <div className="flex items-center gap-2">
            {pastDue.length > 0 && (
              <Badge variant="outline" className="text-red-400 border-red-500/30 bg-red-500/10 text-[10px]">
                {pastDue.length} overdue
              </Badge>
            )}
            {upcoming.length > 0 && (
              <Badge variant="outline" className="text-amber-400 border-amber-500/30 bg-amber-500/10 text-[10px]">
                {upcoming.length} upcoming
              </Badge>
            )}
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 mt-3 bg-muted/40 rounded-lg p-0.5">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold transition-all",
                tab === t.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.icon}{t.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">

        {/* ── Calendar tab ── */}
        {tab === "calendar" && (
          <div className="space-y-4">
            <CalendarStrip events={events} />

            {/* Next up */}
            {upcoming.slice(0, 3).map(ev => {
              const cfg = TYPE_CONFIG[ev.type];
              const days = daysUntil(ev.date);
              const urgency = urgencyLabel(days);
              return (
                <div key={ev.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-muted/20 border border-border/40">
                  <div className={cn("p-1.5 rounded-lg border", cfg.color)}>{cfg.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{ev.title}</p>
                    <p className="text-xs text-muted-foreground">{fmtDisplayDate(ev.date)}</p>
                  </div>
                  <span className={cn("text-xs font-bold shrink-0", urgency.cls)}>{urgency.label}</span>
                </div>
              );
            })}

            {upcoming.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-4">
                No upcoming events this week. Switch to the Events tab to add some.
              </p>
            )}
          </div>
        )}

        {/* ── Notes tab ── */}
        {tab === "notes" && <NotesPanel storageKey={notesKey} />}

        {/* ── Events/Deadlines tab ── */}
        {tab === "events" && (
          <div className="space-y-3">
            <EventList events={events} onToggle={toggleEvent} onDelete={deleteEvent} />
            <AddEventForm mode={mode} onAdd={addEvent} />
          </div>
        )}

      </CardContent>
    </Card>
  );
}
