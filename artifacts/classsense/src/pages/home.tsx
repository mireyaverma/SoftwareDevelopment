import { Link } from "wouter";
import { Mic, Eye, Brain, HomeIcon, Settings, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="container mx-auto px-4 text-center max-w-4xl relative z-10">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6" data-testid="hero-title">
            Accessible Learning for <span className="text-primary">Every Student</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto" data-testid="hero-subtitle">
            ClassSense helps students with hearing, vision, and learning disabilities succeed in every classroom — no student left behind.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link href="/hearing">
              <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-6 h-auto" data-testid="button-get-started">
                Get Started
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8 py-6 h-auto" onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })} data-testid="button-learn-more">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Stats/Mission Strip */}
      <section className="border-y bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-center">
            <div className="space-y-1">
              <h3 className="text-3xl font-bold text-foreground">3</h3>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Accessibility Modes</p>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-bold text-foreground">Live</h3>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Real-time Captions</p>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-bold text-foreground">100%</h3>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">No Account Required</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Core Accessibility Tools</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Purpose-built interfaces designed to reduce cognitive load and provide essential accommodations.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glow-card bg-card rounded-2xl p-6 md:p-8 flex flex-col h-full border">
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6">
                <Mic className="h-6 w-6 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold mb-3">Hearing Support</h3>
              <p className="text-muted-foreground mb-6 flex-1">Live speech-to-text captions with keyword highlighting and transcript saving.</p>
              <Link href="/hearing">
                <span className="text-primary font-medium flex items-center hover:underline cursor-pointer group" data-testid="link-hearing">
                  Go to Tool <span className="ml-1 transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </div>

            <div className="glow-card bg-card rounded-2xl p-6 md:p-8 flex flex-col h-full border">
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center mb-6">
                <Eye className="h-6 w-6 text-amber-500" />
              </div>
              <h3 className="text-xl font-bold mb-3">Vision Support</h3>
              <p className="text-muted-foreground mb-6 flex-1">Image description, OCR text reading, text-to-speech, and contrast controls.</p>
              <Link href="/vision">
                <span className="text-primary font-medium flex items-center hover:underline cursor-pointer group" data-testid="link-vision">
                  Go to Tool <span className="ml-1 transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </div>

            <div className="glow-card bg-card rounded-2xl p-6 md:p-8 flex flex-col h-full border">
              <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center mb-6">
                <Brain className="h-6 w-6 text-green-500" />
              </div>
              <h3 className="text-xl font-bold mb-3">Cognitive Support</h3>
              <p className="text-muted-foreground mb-6 flex-1">Distraction-free focus mode, simplified summaries, and study timers.</p>
              <Link href="/cognitive">
                <span className="text-primary font-medium flex items-center hover:underline cursor-pointer group" data-testid="link-cognitive">
                  Go to Tool <span className="ml-1 transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Section */}
      <section className="py-12 bg-muted/20 border-t">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-8">Quick Navigation</h3>
          <div className="flex flex-wrap justify-center gap-4 md:gap-8">
            <Link href="/">
              <Button variant="ghost" className="flex flex-col items-center gap-2 h-auto py-4 px-6 hover:bg-background" data-testid="quick-home">
                <HomeIcon className="h-6 w-6" />
                <span>Home</span>
              </Button>
            </Link>
            <Link href="/hearing">
              <Button variant="ghost" className="flex flex-col items-center gap-2 h-auto py-4 px-6 hover:bg-background text-blue-500 hover:text-blue-600" data-testid="quick-hearing">
                <Mic className="h-6 w-6" />
                <span>Hearing</span>
              </Button>
            </Link>
            <Link href="/vision">
              <Button variant="ghost" className="flex flex-col items-center gap-2 h-auto py-4 px-6 hover:bg-background text-amber-500 hover:text-amber-600" data-testid="quick-vision">
                <Eye className="h-6 w-6" />
                <span>Vision</span>
              </Button>
            </Link>
            <Link href="/cognitive">
              <Button variant="ghost" className="flex flex-col items-center gap-2 h-auto py-4 px-6 hover:bg-background text-green-500 hover:text-green-600" data-testid="quick-cognitive">
                <Brain className="h-6 w-6" />
                <span>Cognitive</span>
              </Button>
            </Link>
            <Link href="/settings">
              <Button variant="ghost" className="flex flex-col items-center gap-2 h-auto py-4 px-6 hover:bg-background" data-testid="quick-settings">
                <Settings className="h-6 w-6" />
                <span>Settings</span>
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="ghost" className="flex flex-col items-center gap-2 h-auto py-4 px-6 hover:bg-background" data-testid="quick-about">
                <Info className="h-6 w-6" />
                <span>About</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
