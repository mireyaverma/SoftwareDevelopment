import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, RotateCcw, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ASLConfig {
  index: boolean;
  middle: boolean;
  ring: boolean;
  pinky: boolean;
  thumbType: "side" | "up" | "tucked";
  description: string;
}

const ASL_CONFIGS: Record<string, ASLConfig> = {
  A: { index: false, middle: false, ring: false, pinky: false, thumbType: "side",   description: "Fist with thumb resting on the side" },
  B: { index: true,  middle: true,  ring: true,  pinky: true,  thumbType: "tucked", description: "All four fingers straight up, thumb folded in" },
  C: { index: false, middle: false, ring: false, pinky: false, thumbType: "side",   description: "Fingers and thumb curved in a C shape" },
  D: { index: true,  middle: false, ring: false, pinky: false, thumbType: "side",   description: "Index up, other fingers touch the thumb tip" },
  E: { index: false, middle: false, ring: false, pinky: false, thumbType: "tucked", description: "All fingers bent, touching the tucked thumb" },
  F: { index: false, middle: true,  ring: true,  pinky: true,  thumbType: "side",   description: "Middle, ring, pinky up; index touches thumb" },
  G: { index: true,  middle: false, ring: false, pinky: false, thumbType: "side",   description: "Index and thumb point sideways" },
  H: { index: true,  middle: true,  ring: false, pinky: false, thumbType: "tucked", description: "Index and middle point sideways together" },
  I: { index: false, middle: false, ring: false, pinky: true,  thumbType: "tucked", description: "Pinky finger extended straight up" },
  J: { index: false, middle: false, ring: false, pinky: true,  thumbType: "tucked", description: "Pinky up, then trace a J shape in air" },
  K: { index: true,  middle: true,  ring: false, pinky: false, thumbType: "up",     description: "Index and middle up in a V, thumb between them" },
  L: { index: true,  middle: false, ring: false, pinky: false, thumbType: "side",   description: "Index up + thumb out — makes an L shape!" },
  M: { index: false, middle: false, ring: false, pinky: false, thumbType: "tucked", description: "Three fingers folded over tucked thumb" },
  N: { index: false, middle: false, ring: false, pinky: false, thumbType: "tucked", description: "Two fingers folded over tucked thumb" },
  O: { index: false, middle: false, ring: false, pinky: false, thumbType: "side",   description: "All fingers curve to meet thumb — O shape" },
  P: { index: true,  middle: true,  ring: false, pinky: false, thumbType: "side",   description: "Like K but rotated to point downward" },
  Q: { index: true,  middle: false, ring: false, pinky: false, thumbType: "side",   description: "Index and thumb both point downward" },
  R: { index: true,  middle: true,  ring: false, pinky: false, thumbType: "tucked", description: "Index and middle fingers crossed" },
  S: { index: false, middle: false, ring: false, pinky: false, thumbType: "side",   description: "Tight fist with thumb over all fingers" },
  T: { index: false, middle: false, ring: false, pinky: false, thumbType: "up",     description: "Thumb tucked between index and middle" },
  U: { index: true,  middle: true,  ring: false, pinky: false, thumbType: "tucked", description: "Index and middle up side by side, touching" },
  V: { index: true,  middle: true,  ring: false, pinky: false, thumbType: "tucked", description: "Index and middle spread apart — peace sign!" },
  W: { index: true,  middle: true,  ring: true,  pinky: false, thumbType: "tucked", description: "Index, middle, and ring fingers up spread" },
  X: { index: false, middle: false, ring: false, pinky: false, thumbType: "tucked", description: "Index finger crooked/bent into a hook" },
  Y: { index: false, middle: false, ring: false, pinky: true,  thumbType: "side",   description: "Pinky and thumb extended — hang loose! 🤙" },
  Z: { index: true,  middle: false, ring: false, pinky: false, thumbType: "tucked", description: "Index finger traces a Z shape in the air" },
};

const LETTER_COLORS: Record<string, string> = {
  A:"text-red-400",    B:"text-orange-400", C:"text-amber-400",  D:"text-yellow-400",
  E:"text-lime-400",   F:"text-green-400",  G:"text-emerald-400",H:"text-teal-400",
  I:"text-cyan-400",   J:"text-sky-400",    K:"text-blue-400",   L:"text-indigo-400",
  M:"text-violet-400", N:"text-purple-400", O:"text-fuchsia-400",P:"text-pink-400",
  Q:"text-rose-400",   R:"text-red-500",    S:"text-orange-500", T:"text-amber-500",
  U:"text-green-500",  V:"text-teal-500",   W:"text-cyan-500",   X:"text-blue-500",
  Y:"text-indigo-500", Z:"text-purple-500",
};

function HandShape({ letter, pulse }: { letter: string; pulse: boolean }) {
  const cfg = ASL_CONFIGS[letter?.toUpperCase()] ?? ASL_CONFIGS["A"];
  const fingers = [
    { name: "index",  extended: cfg.index },
    { name: "middle", extended: cfg.middle },
    { name: "ring",   extended: cfg.ring },
    { name: "pinky",  extended: cfg.pinky },
  ];
  return (
    <div className={cn("relative w-28 h-44 select-none transition-transform duration-150", pulse ? "scale-110" : "scale-100")}>
      {/* Fingers */}
      <div className="absolute bottom-[3.5rem] left-1/2 -translate-x-1/2 flex gap-1.5 items-end">
        {fingers.map(f => (
          <div
            key={f.name}
            style={{ height: f.extended ? 46 : 10 }}
            className="w-5 bg-amber-300 dark:bg-amber-600 rounded-t-full transition-all duration-300 ease-in-out"
          />
        ))}
      </div>
      {/* Palm */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[5.5rem] h-[3.5rem] bg-amber-300 dark:bg-amber-600 rounded-2xl" />
      {/* Thumb */}
      <div
        className="absolute bg-amber-300 dark:bg-amber-600 rounded-full transition-all duration-300"
        style={{
          width:  cfg.thumbType === "side" ? 26 : 14,
          height: cfg.thumbType === "up"   ? 28 : 14,
          bottom: cfg.thumbType === "up"   ? 54 : 44,
          left:   cfg.thumbType === "side" ? -4 : 6,
          transform: cfg.thumbType === "side" ? "rotate(-25deg)" : "none",
        }}
      />
    </div>
  );
}

// ── Component ────────────────────────────────────────────────────────────────
interface SignLanguageAvatarProps {
  transcript: string;
}

export function SignLanguageAvatar({ transcript }: SignLanguageAvatarProps) {
  const [wordQueue, setWordQueue]       = useState<string[]>([]);
  const [currentWordIdx, setCurrentWordIdx] = useState(0);
  const [currentLetter, setCurrentLetter]   = useState("👋");
  const [currentLetterIdx, setCurrentLetterIdx] = useState(0);
  const [isPlaying, setIsPlaying]       = useState(true);
  const [speed, setSpeed]               = useState([1]);
  const [lastWord, setLastWord]         = useState<string | null>(null);
  const [pulse, setPulse]               = useState(false);

  const prevLenRef     = useRef(0);
  const intervalRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const letterIdxRef   = useRef(0);
  const lettersRef     = useRef<string[]>([]);

  // ── Watch transcript for new words ────────────────────────────────────
  useEffect(() => {
    const newPart = transcript.slice(prevLenRef.current);
    prevLenRef.current = transcript.length;
    if (!newPart.trim()) return;
    const words = newPart.match(/\b[a-zA-Z']+\b/g) ?? [];
    if (words.length > 0) setWordQueue(prev => [...prev, ...words].slice(-60));
  }, [transcript]);

  // ── Drive letter-by-letter animation ─────────────────────────────────
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!isPlaying || wordQueue.length === 0 || currentWordIdx >= wordQueue.length) return;

    const word = wordQueue[currentWordIdx];
    const letters = word.toUpperCase().replace(/[^A-Z]/g, "").split("");
    if (letters.length === 0) { setCurrentWordIdx(i => i + 1); return; }

    lettersRef.current  = letters;
    letterIdxRef.current = 0;
    setCurrentLetter(letters[0]);
    setCurrentLetterIdx(0);
    setLastWord(word);

    const msPerLetter = Math.round(900 / speed[0]);

    intervalRef.current = setInterval(() => {
      letterIdxRef.current += 1;
      if (letterIdxRef.current >= lettersRef.current.length) {
        clearInterval(intervalRef.current!);
        setTimeout(() => setCurrentWordIdx(i => i + 1), 500);
        return;
      }
      setCurrentLetter(lettersRef.current[letterIdxRef.current]);
      setCurrentLetterIdx(letterIdxRef.current);
      setPulse(true);
      setTimeout(() => setPulse(false), 120);
    }, msPerLetter);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, currentWordIdx, wordQueue, speed]);

  const repeat = useCallback(() => {
    if (!lastWord) return;
    const idx = wordQueue.lastIndexOf(lastWord);
    if (idx !== -1) setCurrentWordIdx(idx);
  }, [lastWord, wordQueue]);

  const isIdle     = wordQueue.length === 0 || currentWordIdx >= wordQueue.length;
  const currentWord = wordQueue[currentWordIdx] ?? "";
  const wordLetters = currentWord.toUpperCase().replace(/[^A-Z]/g, "").split("");
  const letterColor = LETTER_COLORS[currentLetter] ?? "text-foreground";
  const config      = ASL_CONFIGS[currentLetter];

  return (
    <div className="border border-teal-500/20 rounded-xl bg-card/60 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-500/10 rounded-lg text-xl">🤟</div>
          <div>
            <h3 className="font-semibold text-base">Sign Language</h3>
            <p className="text-xs text-muted-foreground">ASL fingerspelling — synced to live speech</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm" variant="outline"
            onClick={repeat} disabled={!lastWord}
            className="gap-1.5 text-xs h-8"
          >
            <RotateCcw className="h-3.5 w-3.5" />Repeat
          </Button>
          <Button
            size="sm"
            variant={isPlaying ? "default" : "outline"}
            onClick={() => setIsPlaying(v => !v)}
            className="gap-1.5 text-xs h-8"
          >
            {isPlaying
              ? <><Pause className="h-3.5 w-3.5" />Pause</>
              : <><Play  className="h-3.5 w-3.5" />Play</>
            }
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          {/* Hand avatar + letter */}
          <div className="flex flex-col items-center gap-3 shrink-0">
            {isIdle ? (
              <>
                <div className="text-8xl select-none animate-pulse">🤟</div>
                <p className="text-sm text-muted-foreground text-center max-w-[160px]">
                  {transcript
                    ? "All words signed — start speaking for more"
                    : "Start listening to see ASL fingerspelling"}
                </p>
              </>
            ) : (
              <>
                <HandShape letter={currentLetter} pulse={pulse} />
                <div className={cn("text-7xl font-black tracking-tighter select-none transition-all duration-150", letterColor)}>
                  {currentLetter}
                </div>
              </>
            )}
          </div>

          {/* Info panel */}
          <div className="flex-1 w-full space-y-4">
            {/* Current word progress */}
            {!isIdle && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Signing</span>
                  <div className="flex gap-0.5 flex-wrap">
                    {wordLetters.map((l, i) => (
                      <span
                        key={i}
                        className={cn(
                          "font-bold transition-all duration-150",
                          i === currentLetterIdx
                            ? cn("text-2xl", LETTER_COLORS[l] ?? "text-foreground")
                            : i < currentLetterIdx
                              ? "text-base text-muted-foreground/50"
                              : "text-base text-muted-foreground"
                        )}
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Letter progress bar */}
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-500 rounded-full transition-all duration-300"
                    style={{ width: wordLetters.length > 0 ? `${((currentLetterIdx + 1) / wordLetters.length) * 100}%` : "0%" }}
                  />
                </div>

                {config && (
                  <div className="bg-muted/30 rounded-xl px-3 py-2.5 border border-border/40">
                    <p className="text-sm">
                      <span className={cn("font-bold mr-1", letterColor)}>{currentLetter}:</span>
                      <span className="text-muted-foreground">{config.description}</span>
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Upcoming words queue */}
            {wordQueue.slice(currentWordIdx + 1).length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <ChevronRight className="h-3 w-3" />Next words
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {wordQueue.slice(currentWordIdx + 1, currentWordIdx + 9).map((w, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{w}</Badge>
                  ))}
                  {wordQueue.slice(currentWordIdx + 9).length > 0 && (
                    <Badge variant="outline" className="text-xs text-muted-foreground">
                      +{wordQueue.slice(currentWordIdx + 9).length} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Speed control */}
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs text-muted-foreground shrink-0">Signing speed</span>
              <Slider value={speed} onValueChange={setSpeed} min={0.5} max={4} step={0.5} className="flex-1" />
              <span className="text-xs text-muted-foreground shrink-0 w-16 text-right">
                {speed[0]}× {speed[0] <= 0.5 ? "(slow)" : speed[0] >= 3.5 ? "(fast)" : ""}
              </span>
            </div>

            {/* ASL learning note */}
            <p className="text-xs text-muted-foreground/60 border-t border-border/30 pt-2">
              Showing American Sign Language (ASL) fingerspelling. Each letter maps to a specific handshape.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
