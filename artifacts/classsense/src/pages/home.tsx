import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import {
  Mic, Eye, Brain, Users, ChevronLeft, ChevronRight, ArrowRight,
  Medal, GraduationCap, BookOpen, Star, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const UPCOMING_TESTS = [
  { subject: "AP Biology",    topic: "Cellular Respiration",  date: "May 20",  daysLeft: 7,  color: "bg-green-500/10 border-green-500/20 text-green-400" },
  { subject: "AP Chemistry",  topic: "Thermodynamics Unit 5", date: "May 23",  daysLeft: 10, color: "bg-blue-500/10 border-blue-500/20 text-blue-400" },
  { subject: "Statistics",    topic: "Chapters 8–10 Final",   date: "May 28",  daysLeft: 15, color: "bg-purple-500/10 border-purple-500/20 text-purple-400" },
  { subject: "English Lit.",  topic: "Hamlet Essay Exam",     date: "June 3",  daysLeft: 21, color: "bg-amber-500/10 border-amber-500/20 text-amber-400" },
  { subject: "AP Physics",    topic: "Waves & Optics",        date: "June 8",  daysLeft: 26, color: "bg-red-500/10 border-red-500/20 text-red-400" },
];

const CONTESTS = [
  { name: "HOSA Regional Competition",    date: "May 22–23",  location: "Chicago, IL",    url: "https://www.hosa.org", color: "text-blue-400",   bg: "bg-blue-500/8 border-blue-500/20"   },
  { name: "State STEM Challenge",         date: "June 5",     location: "Springfield, IL", url: "https://www.isbe.net", color: "text-amber-400",  bg: "bg-amber-500/8 border-amber-500/20"  },
  { name: "National Software Challenge",  date: "June 14–15", location: "Virtual",         url: "https://acsl.org",    color: "text-purple-400", bg: "bg-purple-500/8 border-purple-500/20" },
  { name: "ClassSense Demo Day",          date: "June 20",    location: "Your School",     url: "#",                   color: "text-primary",    bg: "bg-primary/8 border-primary/20"       },
];

const SLIDES = [
  {
    id: 1,
    badge: "Hearing Support",
    badgeCls: "bg-blue-500/15 text-blue-400 border-blue-500/25",
    emoji: "🎧",
    headline: <>Real-time captions.<br />Every word, every class.</>,
    sub: "Live speech-to-text captures everything your teacher says. Keyword highlights flag assignments, tests, and deadlines automatically.",
    cta: { href: "/hearing", label: "Try Hearing Support", icon: <Mic className="h-4 w-4" /> },
    features: [
      { icon: "📝", label: "Live Captions",        desc: "Instant speech-to-text with colour-coded keywords" },
      { icon: "🔔", label: "Classroom Alerts",     desc: "Banners for drills, dismissal, and announcements"  },
      { icon: "🤟", label: "ASL Fingerspelling",    desc: "Hand-shape avatar synced to each spoken word"      },
      { icon: "🌍", label: "Transcript Translation",desc: "Translate captured speech to 15+ languages"       },
    ],
    accent: "from-blue-500/10 via-background to-background",
    glow: "shadow-blue-500/10",
  },
  {
    id: 2,
    badge: "Vision Support",
    badgeCls: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    emoji: "👁️",
    headline: <>Read-aloud. Dyslexia font.<br />Built for your eyes.</>,
    sub: "Text-to-speech reads any text aloud, image reader extracts text from photos, and display settings let you tune contrast, size, and colour.",
    cta: { href: "/vision", label: "Try Vision Support", icon: <Eye className="h-4 w-4" /> },
    features: [
      { icon: "🔊", label: "Text-to-Speech",    desc: "Paste text and hear it read at your pace"    },
      { icon: "📷", label: "Image Text Reader", desc: "Upload a photo — ClassSense reads the text"  },
      { icon: "🔡", label: "Dyslexia Font",     desc: "OpenDyslexic font for easier reading"        },
      { icon: "🎨", label: "Color Filters",     desc: "Warm, cool, and custom overlay tints"        },
    ],
    accent: "from-amber-500/10 via-background to-background",
    glow: "shadow-amber-500/10",
  },
  {
    id: 3,
    badge: "Focus Tools",
    badgeCls: "bg-green-500/15 text-green-400 border-green-500/25",
    emoji: "🧠",
    headline: <>Focus timer. Task tracker.<br />Stay on top of it all.</>,
    sub: "Pomodoro-style focus sessions, a persistent task checklist, and a workspace for notes — all built to help students with ADHD and cognitive differences thrive.",
    cta: { href: "/cognitive", label: "Try Focus Tools", icon: <Brain className="h-4 w-4" /> },
    features: [
      { icon: "⏱️", label: "Focus Timer",       desc: "Pomodoro sessions with break reminders"   },
      { icon: "✅", label: "Task Tracker",       desc: "Checklist of assignments that persists"   },
      { icon: "📋", label: "Workspace",          desc: "Distraction-free note-taking area"        },
      { icon: "🔑", label: "Key Points",         desc: "Auto-extract main ideas from your text"  },
    ],
    accent: "from-green-500/10 via-background to-background",
    glow: "shadow-green-500/10",
  },
  {
    id: 4,
    badge: "Teacher Dashboard",
    badgeCls: "bg-indigo-500/15 text-indigo-400 border-indigo-500/25",
    emoji: "📡",
    headline: <>See your classroom.<br />Live, in real time.</>,
    sub: "Students send signals — confused, slower, got it — and teachers see a live confusion meter, signal breakdown, and per-student feed updated every 2 seconds.",
    cta: { href: "/teacher", label: "Teacher Dashboard", icon: <BarChart3 className="h-4 w-4" /> },
    features: [
      { icon: "📊", label: "Confusion Meter",    desc: "Live % of students who need help"       },
      { icon: "📡", label: "Signal Feed",         desc: "Per-student real-time feedback stream"  },
      { icon: "💬", label: "Class Discussion",    desc: "Prompt & response with Q&A highlighting"},
      { icon: "📚", label: "Course Hub",          desc: "Post assignments, materials, and events"},
    ],
    accent: "from-indigo-500/10 via-background to-background",
    glow: "shadow-indigo-500/10",
  },
  {
    id: 5,
    badge: "Class Discussion",
    badgeCls: "bg-violet-500/15 text-violet-400 border-violet-500/25",
    emoji: "💬",
    headline: <>Ask. Answer. Engage.<br />In real time.</>,
    sub: "Teachers post prompts, students reply or flag questions — and the teacher sees every question highlighted separately. No hand-raising needed.",
    cta: { href: "/student", label: "Student View", icon: <Users className="h-4 w-4" /> },
    features: [
      { icon: "❓", label: "Question Flags",     desc: "Students flag questions — teachers see them first" },
      { icon: "📣", label: "Teacher Prompts",    desc: "Post discussion questions to the whole class"      },
      { icon: "💬", label: "Live Feed",          desc: "All replies visible to students and teacher"       },
      { icon: "🤝", label: "Inclusive by design",desc: "No speaking required — everyone participates"     },
    ],
    accent: "from-violet-500/10 via-background to-background",
    glow: "shadow-violet-500/10",
  },
];

export default function Home() {
  const [slide, setSlide]   = useState(0);
  const [exiting, setExiting] = useState(false);
  const [exitDir, setExitDir] = useState<"left" | "right">("left");

  const goTo = useCallback((idx: number, dir: "left" | "right") => {
    setExitDir(dir);
    setExiting(true);
    setTimeout(() => {
      setSlide(idx);
      setExiting(false);
    }, 260);
  }, []);

  const prev = useCallback(() => goTo((slide - 1 + SLIDES.length) % SLIDES.length, "right"), [slide, goTo]);
  const next = useCallback(() => goTo((slide + 1) % SLIDES.length, "left"),  [slide, goTo]);

  useEffect(() => {
    const t = setInterval(next, 7000);
    return () => clearInterval(t);
  }, [next]);

  const s = SLIDES[slide];

  return (
    <div className="w-full">

      <section className="relative overflow-hidden min-h-[680px] flex items-center border-b">
        <div className={cn("absolute inset-0 bg-gradient-to-br", s.accent, "transition-all duration-700")} />

        <div className="relative z-10 container mx-auto px-4 sm:px-6 max-w-6xl py-14 md:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div
              className="space-y-6"
              style={{
                animation: exiting
                  ? `slideOut${exitDir === "left" ? "Left" : "Right"} 0.26s ease forwards`
                  : "slideInRight 0.32s ease both",
              }}
            >
              <div>
                <Badge className={cn("mb-3 text-xs px-3 py-1 border", s.badgeCls)}>{s.badge}</Badge>
                <h1 className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
                  {s.headline}
                </h1>
              </div>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-lg">{s.sub}</p>
              <div className="flex gap-3 flex-wrap">
                <Link href={s.cta.href}>
                  <Button size="lg" className="gap-2 shadow-lg">
                    {s.cta.icon}{s.cta.label}
                  </Button>
                </Link>
                <Link href="/preview">
                  <Button size="lg" variant="outline" className="gap-2">
                    <Star className="h-4 w-4" />Live Preview
                  </Button>
                </Link>
              </div>
            </div>

            <div
              className={cn("grid grid-cols-2 gap-4", s.glow)}
              style={{
                animation: exiting
                  ? `slideOut${exitDir === "left" ? "Left" : "Right"} 0.26s ease forwards`
                  : "slideInLeft 0.32s ease both",
              }}
            >
              {s.features.map(f => (
                <div key={f.label} className="bg-card/80 backdrop-blur border rounded-2xl p-5 shadow-sm space-y-2">
                  <div className="text-2xl">{f.icon}</div>
                  <p className="font-semibold text-sm leading-tight">{f.label}</p>
                  <p className="text-xs text-muted-foreground leading-snug">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={prev}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-background/80 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background transition-colors shadow"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={next}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-background/80 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background transition-colors shadow"
          aria-label="Next slide"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i, i > slide ? "left" : "right")}
              className={cn(
                "rounded-full transition-all duration-300",
                i === slide ? "w-6 h-2.5 bg-primary" : "w-2.5 h-2.5 bg-muted-foreground/40 hover:bg-muted-foreground/70"
              )}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        <style>{`
          @keyframes slideInRight  { from { opacity:0; transform:translateX(28px)  } to { opacity:1; transform:translateX(0) } }
          @keyframes slideInLeft   { from { opacity:0; transform:translateX(-28px) } to { opacity:1; transform:translateX(0) } }
          @keyframes slideOutLeft  { from { opacity:1; transform:translateX(0) } to { opacity:0; transform:translateX(-28px) } }
          @keyframes slideOutRight { from { opacity:1; transform:translateX(0) } to { opacity:0; transform:translateX(28px) } }
        `}</style>
      </section>

      <section className="py-10 border-b bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="text-center mb-6">
            <Badge className="bg-primary/10 text-primary border-primary/20 text-xs mb-2">Upcoming Exams</Badge>
            <h2 className="text-xl font-bold">Your class schedule, at a glance</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {UPCOMING_TESTS.map(t => (
              <div key={t.subject} className={cn("rounded-xl border p-4 space-y-1.5 hover:shadow-sm transition-shadow", t.color)}>
                <div className="flex items-center justify-between">
                  <span className={cn("text-xs font-bold uppercase tracking-wider opacity-75", t.color.split(" ").find(c => c.startsWith("text-")))}>
                    {t.daysLeft}d left
                  </span>
                </div>
                <p className="font-bold text-sm leading-tight">{t.subject}</p>
                <p className="text-xs text-muted-foreground leading-snug">{t.topic}</p>
                <p className="text-xs font-medium">{t.date}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 border-b">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="text-center mb-6">
            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-xs mb-2">Competitions & Events</Badge>
            <h2 className="text-xl font-bold">Upcoming contests and workshops</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CONTESTS.map(c => (
              <a
                key={c.name}
                href={c.url}
                target={c.url !== "#" ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={cn("block border rounded-2xl p-5 space-y-2 hover:shadow-md transition-all hover:-translate-y-0.5", c.bg)}
              >
                <div className={cn("text-xs font-bold uppercase tracking-wider", c.color)}>{c.date}</div>
                <p className="font-bold text-sm leading-snug">{c.name}</p>
                <p className="text-xs text-muted-foreground">📍 {c.location}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 border-t">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-5">
              <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-xs">The Problem We Solve</Badge>
              <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                Classrooms weren't built for <span className="text-primary">every student.</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Students with hearing loss, visual impairments, dyslexia, ADHD, and other learning differences often receive little to no real-time classroom support. They fall behind — not because of ability, but because of access.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                ClassSense provides instant accessibility tools that work in any classroom, on any device, with no setup required. Students get what they need. Teachers stay informed. No student is left behind.
              </p>
              <Link href="/about">
                <Button variant="outline" className="gap-2 mt-2">
                  Read Our Mission <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: <Mic className="h-5 w-5" />, title: "Hearing Support", desc: "Live captions + ASL fingerspelling synced to every word", color: "text-blue-400", bg: "bg-blue-500/8 border-blue-500/20" },
                { icon: <Eye className="h-5 w-5" />, title: "Vision Support",  desc: "Text-to-speech, dyslexia font, reading ruler, color filters", color: "text-purple-400", bg: "bg-purple-500/8 border-purple-500/20" },
                { icon: <Brain className="h-5 w-5" />, title: "Focus Tools", desc: "Focus timer, reading ruler, simplified notes", color: "text-green-400", bg: "bg-green-500/8 border-green-500/20" },
                { icon: <Users className="h-5 w-5" />, title: "Class Discussion", desc: "Students ask questions, teachers respond in real-time", color: "text-indigo-400", bg: "bg-indigo-500/8 border-indigo-500/20" },
              ].map(card => (
                <div key={card.title} className={cn("rounded-xl border p-4 space-y-2", card.bg)}>
                  <div className={cn("p-2 rounded-lg w-fit bg-background/50", card.color)}>{card.icon}</div>
                  <p className={cn("font-semibold text-sm", card.color)}>{card.title}</p>
                  <p className="text-xs text-muted-foreground leading-snug">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 border-t">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="text-center mb-10">
            <Badge className="bg-primary/10 text-primary border-primary/20 text-xs mb-3">What They're Saying</Badge>
            <h2 className="text-2xl md:text-3xl font-bold">Real students. Real classrooms. Real impact.</h2>
            <p className="text-muted-foreground mt-2 text-sm">Hear from the students and teachers ClassSense was built for.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="bg-card border rounded-2xl p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
              <div className="text-5xl font-serif text-primary/20 leading-none select-none">"</div>
              <p className="text-foreground leading-relaxed -mt-4">
                Before ClassSense, I missed huge chunks of every lecture. I have moderate hearing loss and lip-reading only gets you so far. The live captions pick up everything my teacher says — even the words I'd normally guess at — and the keyword highlights tell me when something important is coming up. I don't have to tap my friend's arm to find out what I missed anymore.
              </p>
              <div className="flex items-center gap-3 mt-auto pt-3 border-t border-border/50">
                <div className="h-9 w-9 rounded-full bg-blue-500/15 flex items-center justify-center text-blue-400 font-bold text-sm shrink-0">M</div>
                <div>
                  <p className="font-semibold text-sm">Maya</p>
                  <p className="text-xs text-muted-foreground">10th Grade Student</p>
                </div>
                <Badge variant="outline" className="ml-auto text-[10px] px-2 py-0.5 bg-blue-500/10 text-blue-400 border-blue-500/20">
                  🎧 Hearing Support
                </Badge>
              </div>
            </div>

            <div className="bg-card border rounded-2xl p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
              <div className="text-5xl font-serif text-primary/20 leading-none select-none">"</div>
              <p className="text-foreground leading-relaxed -mt-4">
                Reading from the board has always been a struggle for me — my vision makes it hard to track lines without losing my place. The reading ruler follows my cursor so I can stay on one line at a time, and the text-to-speech reader lets me paste in my notes and actually listen back to them. My grades went up half a letter grade after just a few weeks of using it.
              </p>
              <div className="flex items-center gap-3 mt-auto pt-3 border-t border-border/50">
                <div className="h-9 w-9 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-400 font-bold text-sm shrink-0">D</div>
                <div>
                  <p className="font-semibold text-sm">Derek</p>
                  <p className="text-xs text-muted-foreground">11th Grade Student</p>
                </div>
                <Badge variant="outline" className="ml-auto text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-400 border-amber-500/20">
                  👁️ Vision Support
                </Badge>
              </div>
            </div>

            <div className="bg-card border rounded-2xl p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
              <div className="text-5xl font-serif text-primary/20 leading-none select-none">"</div>
              <p className="text-foreground leading-relaxed -mt-4">
                I have ADHD and long lectures are really hard for me to sit through without losing focus. The focus timer breaks my study sessions into chunks so I know there's a break coming, and the task tracker keeps my assignments in front of me so nothing slips through. I used to forget at least one thing a week. Now I actually feel organized for the first time.
              </p>
              <div className="flex items-center gap-3 mt-auto pt-3 border-t border-border/50">
                <div className="h-9 w-9 rounded-full bg-green-500/15 flex items-center justify-center text-green-400 font-bold text-sm shrink-0">P</div>
                <div>
                  <p className="font-semibold text-sm">Priya</p>
                  <p className="text-xs text-muted-foreground">9th Grade Student</p>
                </div>
                <Badge variant="outline" className="ml-auto text-[10px] px-2 py-0.5 bg-green-500/10 text-green-400 border-green-500/20">
                  🧠 Focus Tools
                </Badge>
              </div>
            </div>

            <div className="bg-card border rounded-2xl p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
              <div className="text-5xl font-serif text-primary/20 leading-none select-none">"</div>
              <p className="text-foreground leading-relaxed -mt-4">
                I have 28 students and I can't always tell who's confused until it shows up on a test. ClassSense changed that. The confusion meter and the signal feed let me see in real time when the class isn't following — I can pause and re-explain before anyone falls behind. It's the kind of feedback I've always wanted but never had a practical way to get.
              </p>
              <div className="flex items-center gap-3 mt-auto pt-3 border-t border-border/50">
                <div className="h-9 w-9 rounded-full bg-indigo-500/15 flex items-center justify-center text-indigo-400 font-bold text-sm shrink-0">R</div>
                <div>
                  <p className="font-semibold text-sm">Ms. Rivera</p>
                  <p className="text-xs text-muted-foreground">High School Science Teacher</p>
                </div>
                <Badge variant="outline" className="ml-auto text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
                  📡 Teacher Dashboard
                </Badge>
              </div>
            </div>

          </div>
        </div>
      </section>

      <section className="py-14 border-t bg-gradient-to-br from-primary/5 via-background to-indigo-500/5">
        <div className="container mx-auto px-4 sm:px-6 max-w-3xl text-center space-y-5">
          <div className="flex justify-center">
            <Medal className="h-10 w-10 text-amber-400" />
          </div>
          <h2 className="text-3xl font-extrabold">
            Making classrooms <span className="text-primary">accessible for everyone</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            ClassSense is a student-built accessibility platform giving every learner the tools they need to succeed — right in the classroom.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link href="/student">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                <BookOpen className="h-5 w-5" />Try Student View
              </Button>
            </Link>
            <Link href="/teacher">
              <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                <GraduationCap className="h-5 w-5" />Teacher Dashboard
              </Button>
            </Link>
            <Link href="/preview">
              <Button size="lg" variant="ghost" className="gap-2 w-full sm:w-auto text-amber-400 hover:bg-amber-500/10">
                <Star className="h-5 w-5" />Live Preview
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
