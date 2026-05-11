import { useState, useEffect, useCallback, useRef } from "react";
import { Volume2, VolumeX, Pause, Play, Square, ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Slider } from "@/components/ui/slider";
import { useLocation } from "wouter";

function getReadableText(): string {
  // Walk the DOM for visible, readable text — skip nav, buttons, icons, scripts
  const root = document.getElementById("main-content") ?? document.body;
  const parts: string[] = [];

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const el = node.parentElement;
      if (!el) return NodeFilter.FILTER_REJECT;
      // Skip invisible nodes
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
        return NodeFilter.FILTER_REJECT;
      }
      // Skip non-content elements
      const tag = el.tagName.toUpperCase();
      if (["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "PATH"].includes(tag)) {
        return NodeFilter.FILTER_REJECT;
      }
      // Skip nav elements (the navbar links)
      if (el.closest("nav, header")) return NodeFilter.FILTER_REJECT;
      // Skip buttons
      if (el.closest("button, [role='button']")) return NodeFilter.FILTER_REJECT;
      const text = node.textContent?.trim() ?? "";
      return text.length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });

  let node: Node | null;
  while ((node = walker.nextNode())) {
    const text = node.textContent?.trim();
    if (text) parts.push(text);
  }

  return parts.join(" ").replace(/\s{2,}/g, " ").trim();
}

export function ReadAloud() {
  const [expanded, setExpanded] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState([1.0]);
  const [progress, setProgress] = useState(0); // 0–100
  const [location] = useLocation();

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const totalCharsRef = useRef(0);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  // Stop reading on page navigation
  useEffect(() => {
    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
      setIsPaused(false);
      setProgress(0);
    }
  }, [location]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { window.speechSynthesis?.cancel(); };
  }, []);

  const startReading = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();

    const text = getReadableText();
    if (!text) return;

    totalCharsRef.current = text.length;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate[0];
    utterance.pitch = 1;
    utterance.lang = "en-US";

    utterance.onboundary = (e) => {
      if (e.name === "word" && totalCharsRef.current > 0) {
        setProgress(Math.round((e.charIndex / totalCharsRef.current) * 100));
      }
    };

    utterance.onend = () => {
      setIsReading(false);
      setIsPaused(false);
      setProgress(0);
    };

    utterance.onerror = () => {
      setIsReading(false);
      setIsPaused(false);
      setProgress(0);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsReading(true);
    setIsPaused(false);
    setProgress(0);
    setExpanded(true);
  }, [rate, supported]);

  const togglePause = () => {
    if (!supported) return;
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsReading(false);
    setIsPaused(false);
    setProgress(0);
  }, []);

  const handleRateChange = (val: number[]) => {
    setRate(val);
    // If currently reading, restart with new rate
    if (isReading) {
      stop();
    }
  };

  if (!supported) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {/* Expanded controls panel */}
      {expanded && (
        <div className="bg-card border border-card-border rounded-2xl shadow-2xl p-4 w-64 space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">Read Aloud</span>
            </div>
            <button
              onClick={() => setExpanded(false)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* Progress bar */}
          {isReading && (
            <div className="space-y-1">
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground text-right">{progress}%</p>
            </div>
          )}

          {/* Speed control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Speed</span>
              <span className="text-xs font-medium tabular-nums">{rate[0].toFixed(1)}×</span>
            </div>
            <Slider
              value={rate}
              onValueChange={handleRateChange}
              min={0.5}
              max={2.0}
              step={0.1}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Slow</span>
              <span>Normal</span>
              <span>Fast</span>
            </div>
          </div>

          {/* Playback buttons */}
          <div className="flex gap-2">
            {!isReading ? (
              <Button
                className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={startReading}
              >
                <Play className="h-4 w-4 fill-current" />
                Read page
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={togglePause}
                >
                  {isPaused
                    ? <><Play className="h-4 w-4 fill-current" /> Resume</>
                    : <><Pause className="h-4 w-4" /> Pause</>
                  }
                </Button>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={stop}>
                      <Square className="h-4 w-4 fill-current" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top"><p className="text-xs">Stop</p></TooltipContent>
                </Tooltip>
              </>
            )}
          </div>

          <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
            Reads all visible text on this page.
            {isReading && !isPaused && " Listening..."}
          </p>
        </div>
      )}

      {/* Floating trigger button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={() => {
              if (!expanded) {
                setExpanded(true);
              } else if (isReading) {
                stop();
              } else {
                startReading();
              }
            }}
            aria-label={isReading ? "Stop reading" : "Read page aloud"}
            className={`h-14 w-14 rounded-full shadow-xl border flex items-center justify-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isReading
                ? "bg-primary border-primary text-primary-foreground shadow-primary/30 shadow-lg"
                : "bg-card border-card-border text-foreground hover:bg-muted hover:border-primary/40"
            }`}
          >
            {isReading
              ? <VolumeX className="h-6 w-6" />
              : <Volume2 className="h-6 w-6" />
            }
            {/* Pulse ring while reading */}
            {isReading && !isPaused && (
              <span className="absolute h-14 w-14 rounded-full border-2 border-primary/40 animate-ping" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p className="text-xs">{isReading ? "Stop reading" : "Read page aloud"}</p>
        </TooltipContent>
      </Tooltip>

      {/* Collapse toggle when expanded but not the main button */}
      {!expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="sr-only"
          aria-label="Open read aloud panel"
        />
      )}
      {expanded && !isReading && (
        <button
          onClick={() => setExpanded(false)}
          className="text-[10px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronDown className="h-3 w-3 mx-auto" />
        </button>
      )}
    </div>
  );
}
