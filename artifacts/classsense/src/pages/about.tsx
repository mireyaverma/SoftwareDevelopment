import {
  Info, Heart, Shield, Zap,
  Mic, Eye, Brain,
  Captions, BookOpen, BellRing, Send, Globe, Tag,
  Volume2, ImageIcon, ZoomIn,
  CheckCircle2, FileText, List, CheckSquare,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const TOOLS = [
  {
    icon: Mic,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    title: "Hearing Support",
    desc: "Live classroom captions with smart keyword detection and real-time teacher signals.",
    features: [
      { icon: Captions,     label: "Live Captions",         desc: "Real-time speech-to-text with colour-coded keyword highlights and vocabulary tips." },
      { icon: Tag,          label: "Key Notes",             desc: "Automatically flags assignments, tests, deadlines, and important phrases from the transcript." },
      { icon: BellRing,     label: "Smart Classroom Mode",  desc: "On-screen alerts for classroom announcements — no audio required." },
      { icon: Send,         label: "Send to Teacher",       desc: "Signal the teacher instantly from the student dashboard." },
      { icon: Globe,        label: "Language & Translation",desc: "Set the caption language and translate the full transcript on demand." },
    ],
  },
  {
    icon: Eye,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    title: "Vision Support",
    desc: "Read-aloud, image text extraction, and display adjustments for visual comfort.",
    features: [
      { icon: Volume2,   label: "Text-to-Speech Reader",  desc: "Type or paste any text and have it read aloud with adjustable speed and voice." },
      { icon: ImageIcon, label: "Image Text Reader",      desc: "Upload an image to extract and read the text it contains." },
      { icon: ZoomIn,    label: "Display Settings",       desc: "Adjust font size, contrast, and colour theme to match your visual needs." },
    ],
  },
  {
    icon: Brain,
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    title: "Focus Tools",
    desc: "Organisation and comprehension aids for students with cognitive accessibility needs.",
    features: [
      { icon: CheckCircle2, label: "Task Tracker",          desc: "Track homework, tests, and projects as a checklist — check them off as you go." },
      { icon: FileText,     label: "Workspace",             desc: "A distraction-free writing area for class notes and study material." },
      { icon: List,         label: "Key Points Extractor",  desc: "Extracts the main idea from each paragraph of your notes." },
      { icon: CheckSquare,  label: "Important Sentences",   desc: "Pulls the most important sentences from your text for quick review." },
    ],
  },
];

const TECH = [
  "React 18",
  "TypeScript",
  "Vite",
  "Tailwind CSS",
  "shadcn/ui",
  "wouter",
  "Web Speech API",
  "Browser SpeechSynthesis",
  "Express 5",
  "PostgreSQL",
  "Drizzle ORM",
  "pnpm Workspaces",
];

export default function About() {
  return (
    <div className="w-full py-12 px-4 sm:px-6 md:py-20 animate-in fade-in">
      <div className="max-w-4xl mx-auto space-y-16">

        {/* Mission */}
        <section className="text-center space-y-6">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2">
            <Info className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight" data-testid="page-title">
            About ClassSense
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            ClassSense was created to make classrooms more accessible and inclusive for everyone.
            No student should struggle to participate, understand lessons, or succeed academically
            because the proper accommodations and support tools are unavailable.
          </p>
        </section>

        {/* Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card border rounded-2xl p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center">
              <Heart className="h-6 w-6 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold">Inclusion</h3>
            <p className="text-sm text-muted-foreground">
              Creating equal opportunities for learning regardless of physical or cognitive ability.
            </p>
          </div>
          <div className="bg-card border rounded-2xl p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center">
              <Shield className="h-6 w-6 text-amber-500" />
            </div>
            <h3 className="text-xl font-semibold">Accessibility</h3>
            <p className="text-sm text-muted-foreground">
              Privacy-first, local-first tools that don't require accounts or complex setups.
            </p>
          </div>
          <div className="bg-card border rounded-2xl p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
              <Zap className="h-6 w-6 text-green-500" />
            </div>
            <h3 className="text-xl font-semibold">Innovation</h3>
            <p className="text-sm text-muted-foreground">
              Built on modern browser APIs — no external services, no internet dependency.
            </p>
          </div>
        </section>

        {/* Features */}
        <section className="space-y-8">
          <h2 className="text-2xl font-bold text-center">Features</h2>
          <div className="space-y-6">
            {TOOLS.map((tool) => (
              <div key={tool.title} className={`bg-card border ${tool.border} rounded-2xl p-6 space-y-5`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${tool.bg} rounded-xl flex items-center justify-center shrink-0`}>
                    <tool.icon className={`h-5 w-5 ${tool.color}`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{tool.title}</h3>
                    <p className="text-sm text-muted-foreground">{tool.desc}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-1">
                  {tool.features.map((f) => (
                    <div key={f.label} className="flex items-start gap-3">
                      <div className={`mt-0.5 w-7 h-7 ${tool.bg} rounded-lg flex items-center justify-center shrink-0`}>
                        <f.icon className={`h-3.5 w-3.5 ${tool.color}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight">{f.label}</p>
                        <p className="text-xs text-muted-foreground leading-snug mt-0.5">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tech Stack */}
        <section className="bg-muted/30 border rounded-2xl p-8 md:p-12 text-center space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-1">Built With</h2>
            <p className="text-sm text-muted-foreground">
              100% local processing — all tools run in the browser with no external services.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {TECH.map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 bg-background border rounded-full text-sm font-medium shadow-sm"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="text-center pb-12 space-y-6">
          <Link href="/hearing">
            <Button size="lg" className="text-lg px-8 py-6 h-auto" data-testid="button-start">
              Start Using ClassSense
            </Button>
          </Link>
          <p className="text-xs text-muted-foreground tracking-widest uppercase font-medium">
            Team ID: 1631
          </p>
        </section>

      </div>
    </div>
  );
}
