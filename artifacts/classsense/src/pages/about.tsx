import { Info, Heart, Shield, Zap } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function About() {
  return (
    <div className="w-full py-12 px-4 sm:px-6 md:py-20 animate-in fade-in">
      <div className="max-w-4xl mx-auto space-y-16">
        
        {/* Mission */}
        <section className="text-center space-y-6">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2">
            <Info className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight" data-testid="page-title">About ClassSense</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          ClassSense was created to make classrooms more accessible and inclusive for everyone. No student should struggle to participate, understand lessons, or succeed academically because the proper accommodations and support tools are unavailable.          </p>
        </section>

        {/* Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card border rounded-2xl p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center">
              <Heart className="h-6 w-6 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold">Inclusion</h3>
            <p className="text-sm text-muted-foreground">Creating equal opportunities for learning regardless of physical or cognitive ability.</p>
          </div>
          <div className="bg-card border rounded-2xl p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center">
              <Shield className="h-6 w-6 text-amber-500" />
            </div>
            <h3 className="text-xl font-semibold">Accessibility</h3>
            <p className="text-sm text-muted-foreground">Privacy-first, local-first tools that don't require accounts or complex setups.</p>
          </div>
          <div className="bg-card border rounded-2xl p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
              <Zap className="h-6 w-6 text-green-500" />
            </div>
            <h3 className="text-xl font-semibold">Innovation</h3>
            <p className="text-sm text-muted-foreground">Leveraging modern web APIs like SpeechRecognition and SpeechSynthesis.</p>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="bg-muted/30 border rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-2xl font-bold mb-6">Built With</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {["Web Speech API", "Browser SpeechSynthesis", "React", "TypeScript", "Tailwind CSS", "Vite"].map((tech) => (
              <span key={tech} className="px-4 py-2 bg-background border rounded-full text-sm font-medium shadow-sm">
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
