import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import {
  Mic, Eye, Brain, ChevronRight, Trophy, Star,
  GraduationCap, BookOpen, Users, CalendarCheck,
  AlertCircle, Sparkles, ArrowRight, Medal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ── Upcoming class tests ─────────────────────────────────────────────────
const UPCOMING_TESTS = [
  { subject: "Advanced Physics",       type: "Unit Test",   date: new Date(2026, 4, 15), color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20",   icon: "⚡" },
  { subject: "AP Biology",             type: "Lab Practical",date: new Date(2026, 4, 19), color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20",  icon: "🧬" },
  { subject: "English Literature",     type: "Essay Exam",   date: new Date(2026, 4, 21), color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20", icon: "📝" },
  { subject: "AP Chemistry",           type: "Midterm",      date: new Date(2026, 4, 22), color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20", icon: "🧪" },
  { subject: "Statistics",             type: "Final Exam",   date: new Date(2026, 4, 30), color: "text-red-400",    bg: "bg-red-500/10 border-red-500/20",      icon: "📊" },
];

function daysUntil(d: Date) {
  const diff = d.getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// ── Contests ─────────────────────────────────────────────────────────────
const CONTESTS = [
  {
    name: "Software Development Challenge",
    level: "National",
    date: "June 2026",
    status: "upcoming",
    statusColor: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    name: "State STEM Challenge",
    level: "State",
    date: "April 2026",
    status: "recent",
    statusColor: "bg-green-500/15 text-green-400 border-green-500/30",
  },
  {
    name: "HOSA Future Health Professionals",
    level: "Regional",
    date: "March 2026",
    status: "recent",
    statusColor: "bg-green-500/15 text-green-400 border-green-500/30",
  },
];

// ── Hero slideshow ────────────────────────────────────────────────────────
const HERO_SLIDES = [
  {
    headline: "Every student deserves to learn without barriers.",
    sub: "ClassSense removes accessibility obstacles with live captions, sign language, and real-time teacher communication.",
    cta: "Try Student View",
    href: "/student",
    accent: "blue",
  },
  {
    headline: "15% of students have a learning disability that goes unsupported.",
    sub: "Most schools lack real-time accessibility tools in the classroom. ClassSense bridges that gap — instantly.",
    cta: "See How It Works",
    href: "/about",
    accent: "teal",
  },
  {
    headline: "Teachers, stay connected to every student.",
    sub: "The live confusion meter and class discussion board keep teachers in sync with every learner in real time.",
    cta: "Teacher Dashboard",
    href: "/teacher",
    accent: "indigo",
  },
];

const SLIDE_THEMES = [
  {
    bg: "from-blue-950 to-slate-900",
    accent: "text-blue-300",
    btnBg: "bg-blue-600 hover:bg-blue-500",
    dot: "bg-blue-500",
    img: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=900&q=80",
    imgAlt: "Students learning in an inclusive classroom",
  },
  {
    bg: "from-teal-950 to-slate-900",
    accent: "text-teal-300",
    btnBg: "bg-teal-600 hover:bg-teal-500",
    dot: "bg-teal-500",
    img: "https://images.unsplash.com/photo-1529390079861-591de354faf5?w=900&q=80",
    imgAlt: "Diverse group of students studying together",
  },
  {
    bg: "from-indigo-950 to-slate-900",
    accent: "text-indigo-300",
    btnBg: "bg-indigo-600 hover:bg-indigo-500",
    dot: "bg-indigo-500",
    img: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=80",
    imgAlt: "Teacher helping a student one-on-one",
  },
];

function HeroSlideshow() {
  const [idx, setIdx]         = useState(0);
  const [prev, setPrev]       = useState<number | null>(null);
  const [dir, setDir]         = useState<"left" | "right">("left");
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const n = HERO_SLIDES.length;

  const go = (next: number, direction: "left" | "right") => {
    if (animating || next === idx) return;
    setDir(direction);
    setPrev(idx);
    setIdx(next);
    setAnimating(true);
    setTimeout(() => {
      setPrev(null);
      setAnimating(false);
    }, 480);
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setDir("left");
      setPrev(i => i);
      setIdx(i => {
        const next = (i + 1) % n;
        setPrev(i);
        setAnimating(true);
        setTimeout(() => { setPrev(null); setAnimating(false); }, 480);
        return next;
      });
    }, 10000);
  };

  useEffect(() => {
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const handleNav = (next: number, direction: "left" | "right") => {
    go((next + n) % n, direction);
    startTimer();
  };

  const slide = HERO_SLIDES[idx];
  const theme = SLIDE_THEMES[idx];

  return (
    <div className={cn(
      "relative overflow-hidden rounded-2xl border border-white/5 shadow-2xl min-h-[320px] md:min-h-[380px] bg-gradient-to-r",
      theme.bg
    )}>
      <style>{`
        @keyframes slideInFromRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes slideInFromLeft  { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        @keyframes slideOutToLeft   { from { transform: translateX(0); } to { transform: translateX(-100%); } }
        @keyframes slideOutToRight  { from { transform: translateX(0); } to { transform: translateX(100%); } }
        .slide-enter-left  { animation: slideInFromRight 0.48s cubic-bezier(0.4,0,0.2,1) forwards; }
        .slide-enter-right { animation: slideInFromLeft  0.48s cubic-bezier(0.4,0,0.2,1) forwards; }
        .slide-exit-left   { animation: slideOutToLeft   0.48s cubic-bezier(0.4,0,0.2,1) forwards; }
        .slide-exit-right  { animation: slideOutToRight  0.48s cubic-bezier(0.4,0,0.2,1) forwards; }
      `}</style>

      {/* ── Outgoing slide (exits) ── */}
      {prev !== null && (
        <div className={cn(
          "absolute inset-0 flex pointer-events-none",
          dir === "left" ? "slide-exit-left" : "slide-exit-right"
        )}>
          <div className="flex-1 flex flex-col justify-center px-8 md:px-16 py-10">
            <p className={cn("text-xs font-semibold uppercase tracking-widest mb-3", SLIDE_THEMES[prev].accent)}>ClassSense</p>
            <p className="text-2xl md:text-4xl font-bold leading-snug text-white mb-3">{HERO_SLIDES[prev].headline}</p>
            <p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-2xl">{HERO_SLIDES[prev].sub}</p>
          </div>
        </div>
      )}

      {/* ── Incoming slide (enters) ── */}
      <div className={cn(
        "absolute inset-0 flex",
        animating && (dir === "left" ? "slide-enter-left" : "slide-enter-right")
      )}>
        <div className="flex-1 flex flex-col justify-center px-8 md:px-16 py-10">
          <p className={cn("text-xs font-semibold uppercase tracking-widest mb-3", theme.accent)}>
            ClassSense
          </p>
          <p className="text-2xl md:text-4xl font-bold leading-snug text-white mb-3">
            {slide.headline}
          </p>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed mb-6 max-w-2xl">
            {slide.sub}
          </p>
          <Link href={slide.href}>
            <Button className={cn("gap-2 text-white font-semibold shadow-lg w-fit", theme.btnBg)}>
              {slide.cta} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* ── Prev arrow ── */}
      <button
        onClick={() => handleNav(idx - 1, "right")}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/15 flex items-center justify-center text-white transition-all hover:scale-110 backdrop-blur-sm"
        aria-label="Previous slide"
      >
        <ChevronRight className="h-5 w-5 rotate-180" />
      </button>

      {/* ── Next arrow ── */}
      <button
        onClick={() => handleNav(idx + 1, "left")}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/15 flex items-center justify-center text-white transition-all hover:scale-110 backdrop-blur-sm"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* ── Dot indicators ── */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => handleNav(i, i > idx ? "left" : "right")}
            className={cn(
              "rounded-full transition-all duration-400",
              i === idx
                ? cn("w-6 h-2", theme.dot)
                : "w-2 h-2 bg-white/30 hover:bg-white/50"
            )}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <div className="w-full">

      {/* ── 1. Hero Header (NorthSouth style: big title left, desc right) ── */}
      <section className="border-b bg-background">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl pt-10 pb-6">
          <div className="flex flex-col md:flex-row md:items-start md:gap-10 mb-8">
            {/* Left: headline */}
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                <span className="text-primary italic">Welcome to</span>{" "}
                ClassSense
              </h1>
              <p className="text-muted-foreground mt-2 text-base md:text-lg max-w-xs md:max-w-none">
                Accessibility-first classroom technology for every learner.
              </p>
            </div>
            {/* Right: tagline */}
            <div className="mt-4 md:mt-0 md:max-w-sm flex-1">
              <p className="text-foreground text-base md:text-lg leading-relaxed">
                Millions of students with hearing, vision, and cognitive differences sit in classrooms without proper support. ClassSense changes that — giving every student the tools they need, right where they are.
              </p>
              <div className="flex gap-3 mt-4">
                <Link href="/student">
                  <Button className="gap-2" data-testid="button-get-started">
                    Student View <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/teacher">
                  <Button variant="outline" className="gap-2" data-testid="button-learn-more">
                    Teacher View
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Hero slideshow carousel */}
          <HeroSlideshow />
        </div>
      </section>

      {/* ── 2. Problem strip ─────────────────────────────────────────── */}
      <section className="border-b bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-6">
          <div className="flex flex-wrap gap-6 md:gap-0 md:divide-x md:divide-border justify-around text-center">
            {[
              { stat: "1 in 5",  label: "students has a learning disability", icon: "🎓" },
              { stat: "70%",     label: "lack real-time classroom support",   icon: "📉" },
              { stat: "3 Tools", label: "hearing · vision · cognitive",       icon: "🛠️" },
              { stat: "Live",    label: "real-time teacher communication",    icon: "📡" },
            ].map(item => (
              <div key={item.stat} className="flex-1 min-w-[140px] space-y-1 px-4">
                <div className="text-xl mb-1">{item.icon}</div>
                <p className="text-2xl font-extrabold text-foreground">{item.stat}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. Upcoming Class Tests ──────────────────────────────────── */}
      <section className="py-10 border-b">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">Upcoming Class Tests</h2>
            </div>
            <Link href="/student">
              <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground">
                Open Student View <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {UPCOMING_TESTS.map((test, i) => {
              const days = daysUntil(test.date);
              const urgent = days <= 3;
              return (
                <div key={i} className={cn("rounded-xl border p-4 flex flex-col gap-2 transition-all hover:scale-[1.02]", test.bg)}>
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{test.icon}</span>
                    {urgent && (
                      <Badge className="text-[10px] px-1.5 py-0 bg-red-500/15 text-red-400 border-red-500/30 gap-1">
                        <AlertCircle className="h-2.5 w-2.5" />Soon
                      </Badge>
                    )}
                  </div>
                  <div>
                    <p className={cn("font-bold text-sm leading-tight", test.color)}>{test.subject}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{test.type}</p>
                  </div>
                  <div className="mt-auto pt-2 border-t border-border/30">
                    <p className="text-xs font-semibold text-foreground">{formatDate(test.date)}</p>
                    <p className={cn("text-xs font-bold", urgent ? "text-red-400" : "text-muted-foreground")}>
                      {days === 0 ? "Today!" : days === 1 ? "Tomorrow" : `In ${days} days`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
            <Sparkles className="h-3 w-3" />
            Use ClassSense's Hearing Support during class to automatically flag test dates mentioned by your teacher.
          </p>
        </div>
      </section>

      {/* ── 4. Feature Cards (NorthSouth 4-column style) ─────────────── */}
      <section className="py-14">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">What ClassSense Offers</h2>
            <p className="text-muted-foreground">Everything students and teachers need, built into one platform.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Card 1: Student Tools (Learning Journey) */}
            <div className="border border-border rounded-2xl bg-card p-6 flex flex-col gap-4 hover:shadow-lg hover:border-blue-500/40 transition-all group">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="text-4xl group-hover:scale-110 transition-transform">🎧</div>
                <h3 className="text-lg font-bold text-blue-400">Student Tools</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Hearing, vision, and cognitive support tools — all on one screen. Live captions, ASL fingerspelling, reading rulers, and focus timers built for real classroom use.
                </p>
              </div>
              <div className="mt-auto space-y-1.5">
                {["Live speech captions", "ASL sign language", "Reading ruler", "Focus timer"].map(f => (
                  <div key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />{f}
                  </div>
                ))}
              </div>
              <Link href="/student">
                <Button size="sm" variant="ghost" className="w-full gap-1.5 text-blue-400 hover:bg-blue-500/10 mt-2">
                  Go to Student View <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            {/* Card 2: Contests */}
            <div className="border border-border rounded-2xl bg-card p-6 flex flex-col gap-4 hover:shadow-lg hover:border-amber-500/40 transition-all group">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="text-4xl group-hover:scale-110 transition-transform">🏆</div>
                <h3 className="text-lg font-bold text-amber-400">Contests</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  ClassSense participates in educational technology contests — building tools that solve real accessibility problems in classrooms.
                </p>
              </div>
              <div className="space-y-2">
                {CONTESTS.map(c => (
                  <div key={c.name} className="flex items-start gap-2 text-xs">
                    <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 shrink-0 mt-0.5", c.statusColor)}>
                      {c.level}
                    </Badge>
                    <span className="text-muted-foreground leading-tight">{c.name} — {c.date}</span>
                  </div>
                ))}
              </div>
              <Link href="/about">
                <Button size="sm" variant="ghost" className="w-full gap-1.5 text-amber-400 hover:bg-amber-500/10 mt-auto">
                  Learn More <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            {/* Card 3: Prizes & Prep (Contest Prep) */}
            <div className="border border-border rounded-2xl bg-card p-6 flex flex-col gap-4 hover:shadow-lg hover:border-green-500/40 transition-all group">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="text-4xl group-hover:scale-110 transition-transform">🥇</div>
                <h3 className="text-lg font-bold text-green-400">Prizes & Prep</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Top placements in software and technology competitions come with scholarships and recognition. ClassSense competes by solving a problem that genuinely matters.
                </p>
              </div>
              <div className="space-y-2">
                {[
                  { place: "1st Place", award: "$2,000 Scholarship", icon: "🥇" },
                  { place: "2nd Place", award: "$1,000 Scholarship", icon: "🥈" },
                  { place: "3rd Place", award: "$500 Scholarship",   icon: "🥉" },
                  { place: "All Finalists", award: "National Recognition", icon: "⭐" },
                ].map(p => (
                  <div key={p.place} className="flex items-center justify-between text-xs bg-muted/30 rounded-lg px-2.5 py-1.5 border border-border/40">
                    <span className="flex items-center gap-1.5">
                      <span>{p.icon}</span>
                      <span className="font-semibold text-foreground">{p.place}</span>
                    </span>
                    <span className="text-muted-foreground">{p.award}</span>
                  </div>
                ))}
              </div>
              <Link href="/about">
                <Button size="sm" variant="ghost" className="w-full gap-1.5 text-green-400 hover:bg-green-500/10 mt-auto">
                  Our Mission <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            {/* Card 4: Teacher Dashboard (replaces Webinars & Workshops) */}
            <div className="border border-border rounded-2xl bg-card p-6 flex flex-col gap-4 hover:shadow-lg hover:border-indigo-500/40 transition-all group">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="text-4xl group-hover:scale-110 transition-transform">📡</div>
                <h3 className="text-lg font-bold text-indigo-400">Teacher Dashboard</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Teachers get a live confusion meter, signal feed, and class discussion board. Know when students are lost — before anyone falls behind.
                </p>
              </div>
              <div className="mt-auto space-y-1.5">
                {["Live confusion meter", "Per-signal breakdown", "Class discussion board", "Student question flags"].map(f => (
                  <div key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />{f}
                  </div>
                ))}
              </div>
              <Link href="/teacher">
                <Button size="sm" variant="ghost" className="w-full gap-1.5 text-indigo-400 hover:bg-indigo-500/10 mt-2">
                  Open Dashboard <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. Problem / Mission statement ───────────────────────────── */}
      <section className="py-12 border-t bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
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

      {/* ── 6. Testimonials ──────────────────────────────────────────── */}
      <section className="py-14 border-t">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="text-center mb-10">
            <Badge className="bg-primary/10 text-primary border-primary/20 text-xs mb-3">What They're Saying</Badge>
            <h2 className="text-2xl md:text-3xl font-bold">Real students. Real classrooms. Real impact.</h2>
            <p className="text-muted-foreground mt-2 text-sm">Hear from the students and teachers ClassSense was built for.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Testimonial 1 — Hearing Support */}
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

            {/* Testimonial 2 — Vision Support */}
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

            {/* Testimonial 3 — Focus Tools */}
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

            {/* Testimonial 4 — Teacher */}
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

      {/* ── 7. CTA Footer Banner ─────────────────────────────────────── */}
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
