import { useState, useEffect, useRef, useCallback } from "react";
import { Mic, Square, Trash2, FileText, AlertCircle, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

// ─── Keyword rules ─────────────────────────────────────────────────────────
const KEYWORD_RULES: Array<{
  keywords: string[];
  category: string;
  color: string;
  badgeClass: string;
  tooltip: string;
}> = [
  {
    keywords: ["homework", "assignment", "project"],
    category: "Assignment",
    color: "text-blue-400",
    badgeClass: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    tooltip: "Indicates a homework or assignment",
  },
  {
    keywords: ["test", "quiz", "exam", "assessment"],
    category: "Assessment",
    color: "text-rose-400",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    tooltip: "Indicates an upcoming test, quiz, or exam",
  },
  {
    keywords: ["due", "deadline"],
    category: "Deadline",
    color: "text-orange-400",
    badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    tooltip: "Indicates a due date or deadline",
  },
  {
    keywords: ["important"],
    category: "Important",
    color: "text-amber-400",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    tooltip: "Flagged as important by the speaker",
  },
  {
    keywords: ["review"],
    category: "Review",
    color: "text-purple-400",
    badgeClass: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    tooltip: "Topic marked for review or study",
  },
];

const ALL_KEYWORDS = KEYWORD_RULES.flatMap(r => r.keywords);

function getRuleForWord(word: string) {
  return KEYWORD_RULES.find(r => r.keywords.includes(word)) ?? null;
}

// ─── Smart notes logic ─────────────────────────────────────────────────────

// Words that signal a clause boundary when scanning backward — stop here
const STOP_BACK = new Set(["and", "but", "also", "plus", "however", "additionally"]);
// Words to skip over (don't include in note start) when scanning backward
const SKIP_BACK = new Set([
  "the", "a", "an", "there", "are", "is", "was", "were", "will", "be",
  "hello", "hi", "hey", "so", "now", "okay", "alright", "today", "right",
  "we", "you", "i", "they", "it", "this", "your", "my", "our", "his", "her", "their",
]);

// Strip uninformative openers from a note phrase
function cleanNoteText(text: string): string {
  const result = text
    .replace(/^(so|well|um+|uh+|and|but|also|now|okay|alright|right|hello|hi)\s+/gi, "")
    .replace(/^today\s+(?:we\s+|i\s+)?(?:will|am|are|'m|'re)\s+(?:be\s+)?(?:talking|discussing|covering|going over|learning)\s+(?:about\s+)?/gi, "")
    .replace(/^there(?:'s|'re|\s+is|\s+are|\s+will be|\s+was|\s+were)\s+(?:going to be\s+)?(?:a\s+|an\s+|many\s+(?:other\s+)?|some\s+)?/gi, "")
    .replace(/^(you(?:'re|\s+are|\s+will)?|we(?:'re|\s+are|\s+will)?|everyone|students?)\s+(?:have|had|will have|are going to have|need to|must|should)\s+(?:a\s+|an\s+|to\s+)?/gi, "")
    .replace(/^(make sure|don't forget|remember|note that|please note|please)\s+(?:to\s+|that\s+)?/gi, "")
    .replace(/^(the|a|an)\s+/gi, "")
    .replace(/^[,;:\-]\s*/, "")
    .trim();
  return result.charAt(0).toUpperCase() + result.slice(1);
}

// Trim trailing words that leave a phrase hanging
const TRAILING_FILLER = /\s+\b(that|which|who|where|we|they|you|it|this|these|those|will|be|have|had|and|but|or|of|the|a|an|on|in|at|to|for|with|by|from)\s*$/i;

interface SmartNote {
  text: string;
  category: string;
  badgeClass: string;
}

function generateSmartNotes(transcript: string): SmartNote[] {
  if (!transcript.trim()) return [];

  // Tokenize into words
  const words = transcript.trim().split(/\s+/);

  // Find every keyword hit (word index + rule)
  const hits: Array<{ idx: number; rule: typeof KEYWORD_RULES[0] }> = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/[.,?!;:'"]/g, "").toLowerCase();
    const rule = getRuleForWord(w);
    if (rule) hits.push({ idx: i, rule });
  }
  if (hits.length === 0) return [];

  // Cluster adjacent hits that are within 4 words — they belong to the same phrase
  const clusters: (typeof hits)[] = [];
  let cur = [hits[0]];
  for (let i = 1; i < hits.length; i++) {
    if (hits[i].idx - hits[i - 1].idx <= 4) {
      cur.push(hits[i]);
    } else {
      clusters.push(cur);
      cur = [hits[i]];
    }
  }
  clusters.push(cur);

  const seen = new Set<string>();
  const notes: SmartNote[] = [];

  for (let c = 0; c < clusters.length; c++) {
    const cluster = clusters[c];
    const firstHit = cluster[0];
    const lastHit = cluster[cluster.length - 1];

    // ── Scan backward up to 2 words for useful context ──────────────────
    let start = firstHit.idx;
    for (let i = firstHit.idx - 1; i >= Math.max(0, firstHit.idx - 2); i--) {
      const w = words[i].replace(/[.,?!;:'"]/g, "").toLowerCase();
      if (STOP_BACK.has(w)) break;          // conjunction = new clause boundary
      if (!SKIP_BACK.has(w)) start = i;     // useful word — include it
    }

    // ── Scan forward up to 8 words for context ────────────────────────────
    const nextClusterStart = c < clusters.length - 1 ? clusters[c + 1][0].idx : words.length;
    const maxForward = Math.min(nextClusterStart - 1, lastHit.idx + 8);
    let end = lastHit.idx;
    for (let i = lastHit.idx + 1; i <= maxForward; i++) {
      const w = words[i].replace(/[.,?!;:'"]/g, "").toLowerCase();
      // Stop when a conjunction introduces the next clause ("and there…" or "and [keyword]")
      if (["and", "but", "also", "however"].includes(w)) {
        const next1 = (words[i + 1] ?? "").replace(/[.,?!;:'"]/g, "").toLowerCase();
        if (next1 === "there" || ALL_KEYWORDS.includes(next1)) break;
      }
      end = i;
    }

    // ── Build, trim, clean ────────────────────────────────────────────────
    let phrase = words.slice(start, end + 1).join(" ");
    phrase = phrase.replace(TRAILING_FILLER, "").trim();
    const cleaned = cleanNoteText(phrase);

    if (cleaned.length < 8) continue;
    const dedupeKey = cleaned.toLowerCase().slice(0, 50);
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    notes.push({ text: cleaned, category: firstHit.rule.category, badgeClass: firstHit.rule.badgeClass });
  }

  return notes;
}

// ─── Component ─────────────────────────────────────────────────────────────
interface SpeechTranscriptionProps {
  recognitionLang?: string;
  onTranscriptChange?: (transcript: string) => void;
}

export function SpeechTranscription({
  recognitionLang = "en-US",
  onTranscriptChange,
}: SpeechTranscriptionProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [notes, setNotes] = useState<SmartNote[]>([]);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Please try Chrome or Edge.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = recognitionLang;

    recognition.onresult = (event: any) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalChunk += event.results[i][0].transcript;
        else interimChunk += event.results[i][0].transcript;
      }
      if (finalChunk) {
        setTranscript(prev => {
          const updated = (prev + " " + finalChunk).trim();
          onTranscriptChange?.(updated);
          return updated;
        });
      }
      setInterimTranscript(interimChunk);
    };

    recognition.onerror = (event: any) => {
      if (event.error === "not-allowed") {
        setError("Microphone access denied. Please allow microphone permissions.");
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    return () => { recognitionRef.current?.stop(); };
  }, [recognitionLang, onTranscriptChange]);


  const toggleListening = useCallback(() => {
    if (error && !window.SpeechRecognition && !window.webkitSpeechRecognition) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript("");
    } else {
      setError(null);
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch {
        // already started
      }
    }
  }, [isListening, error]);

  const clearTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
    setNotes([]);
    onTranscriptChange?.("");
  }, [onTranscriptChange]);

  const handleGenerate = useCallback(() => {
    setNotes(generateSmartNotes(transcript));
  }, [transcript]);

  // Render transcript with tooltip-highlighted keywords
  const renderHighlighted = (text: string, isInterim = false) => {
    if (!text) return null;
    const tokens = text.split(/(\s+)/);
    return (
      <span className={isInterim ? "text-muted-foreground italic" : "text-foreground"}>
        {tokens.map((token, i) => {
          const clean = token.replace(/[.,?!;:]/g, "").toLowerCase();
          const rule = ALL_KEYWORDS.includes(clean) ? getRuleForWord(clean) : null;
          if (rule) {
            return (
              <Tooltip key={i}>
                <TooltipTrigger asChild>
                  <span className={`${rule.color} border-b-2 border-current font-semibold cursor-help px-0.5`}>
                    {token}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[200px] text-center">
                  <p className="text-xs font-medium">{rule.category}</p>
                  <p className="text-xs text-muted-foreground">{rule.tooltip}</p>
                </TooltipContent>
              </Tooltip>
            );
          }
          return <span key={i}>{token}</span>;
        })}
      </span>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card border border-card-border p-4 sm:p-6 rounded-2xl shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">Live Captions</h2>
            <Badge
              variant={isListening ? "default" : "secondary"}
              className={`transition-colors duration-300 ${
                isListening
                  ? "bg-green-500 hover:bg-green-600 text-white shadow-[0_0_15px_rgba(34,197,94,0.5)] animate-pulse-ring"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {isListening ? "Listening live..." : "Stopped"}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Keywords are underlined — hover to see why they were flagged.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {isListening ? (
            <Button
              size="lg"
              variant="destructive"
              onClick={toggleListening}
              className="font-semibold text-lg flex-1 md:flex-none shadow-lg shadow-destructive/20"
              data-testid="button-stop-listening"
            >
              <Square className="mr-2 h-5 w-5 fill-current" /> Stop Listening
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={toggleListening}
              disabled={!!error && !window.SpeechRecognition && !window.webkitSpeechRecognition}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-lg flex-1 md:flex-none shadow-lg shadow-primary/20"
              data-testid="button-start-listening"
            >
              <Mic className="mr-2 h-5 w-5" /> Start Listening
            </Button>
          )}
          <Button
            size="lg"
            variant="secondary"
            onClick={clearTranscript}
            disabled={!transcript && !interimTranscript}
            className="flex-1 md:flex-none"
            data-testid="button-clear-transcript"
          >
            <Trash2 className="mr-2 h-5 w-5" /> Clear
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-6 w-6 mt-0.5 text-destructive" />
          <div>
            <h3 className="font-semibold text-destructive">Error</h3>
            <p className="text-lg text-destructive-foreground">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transcript panel */}
        <Card className="lg:col-span-2 border-card-border shadow-xl flex flex-col h-[500px] overflow-hidden bg-card/50 backdrop-blur-sm">
          <CardHeader className="border-b border-card-border/50 bg-card/80 py-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Live Transcript
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden p-0 relative">
            <div
              ref={scrollContainerRef}
              className="h-full overflow-y-auto p-6 text-[22px] leading-relaxed font-medium"
            >
              {!transcript && !interimTranscript && !isListening ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 space-y-4">
                  <Mic className="h-16 w-16" />
                  <p className="text-xl text-center max-w-md">
                    Press "Start Listening" to begin capturing the class lecture.
                  </p>
                </div>
              ) : (
                <div className="pb-8">
                  {renderHighlighted(transcript)}
                  {interimTranscript && (
                    <span className="opacity-60 ml-1">{renderHighlighted(interimTranscript, true)}</span>
                  )}
                </div>
              )}
            </div>
            <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-card to-transparent pointer-events-none" />
            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-card to-transparent pointer-events-none" />
          </CardContent>
        </Card>

        {/* Smart Key Notes panel */}
        <Card className="border-card-border shadow-xl flex flex-col h-[500px] bg-card/50 backdrop-blur-sm">
          <CardHeader className="border-b border-card-border/50 bg-card/80 py-4 flex flex-row items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2">
              <Tag className="h-5 w-5 text-primary" />
              Key Notes
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={handleGenerate}
              disabled={!transcript}
              className="border-primary/30 hover:bg-primary/10 text-primary"
              data-testid="button-generate-notes"
            >
              Generate
            </Button>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4">
            {notes.length > 0 ? (
              <ul className="space-y-3">
                {notes.map((note, i) => (
                  <li key={i} className="flex gap-2 items-start">
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-semibold shrink-0 mt-0.5 px-1.5 py-0 ${note.badgeClass}`}
                    >
                      {note.category}
                    </Badge>
                    <span className="text-sm leading-snug text-card-foreground">{note.text}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 text-center space-y-3 px-4">
                <Tag className="h-10 w-10" />
                <p className="text-sm leading-relaxed">
                  Press "Generate" to extract assignments, deadlines, and key reminders from the transcript.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
