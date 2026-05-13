import { useState, useEffect, useRef, useCallback } from "react";
import {
  Mic, Square, Trash2, FileText, AlertCircle, Tag,
  RefreshCw, CheckSquare, List, BookOpen, Brain,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";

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
  bgHighlight: string;
  tooltip: string;
}> = [
  {
    keywords: ["homework", "assignment", "project"],
    category: "Assignment",
    color: "text-blue-400",
    badgeClass: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    bgHighlight: "bg-blue-500/10 border-l-[3px] border-blue-500 pl-2 rounded-r-sm",
    tooltip: "Indicates a homework or assignment",
  },
  {
    keywords: ["test", "quiz", "exam", "assessment"],
    category: "Assessment",
    color: "text-rose-400",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    bgHighlight: "bg-rose-500/10 border-l-[3px] border-rose-500 pl-2 rounded-r-sm",
    tooltip: "Indicates an upcoming test, quiz, or exam",
  },
  {
    keywords: ["due", "deadline"],
    category: "Deadline",
    color: "text-orange-400",
    badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    bgHighlight: "bg-orange-500/10 border-l-[3px] border-orange-500 pl-2 rounded-r-sm",
    tooltip: "Indicates a due date or deadline",
  },
  {
    keywords: ["important"],
    category: "Important",
    color: "text-amber-400",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    bgHighlight: "bg-amber-500/10 border-l-[3px] border-amber-500 pl-2 rounded-r-sm",
    tooltip: "Flagged as important by the speaker",
  },
  {
    keywords: ["review"],
    category: "Review",
    color: "text-purple-400",
    badgeClass: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    bgHighlight: "bg-purple-500/10 border-l-[3px] border-purple-500 pl-2 rounded-r-sm",
    tooltip: "Topic marked for review or study",
  },
];

const ALL_KEYWORDS = KEYWORD_RULES.flatMap(r => r.keywords);

function getRuleForWord(word: string) {
  return KEYWORD_RULES.find(r => r.keywords.includes(word)) ?? null;
}

// ─── Tone / Emotion detection ───────────────────────────────────────────────
const TONE_RULES: Array<{
  keywords: string[];
  tone: string;
  emoji: string;
  badgeClass: string;
}> = [
  {
    keywords: ["urgent", "immediately", "must", "critical", "emergency", "right now", "asap", "crucial", "now"],
    tone: "Urgent",
    emoji: "🚨",
    badgeClass: "bg-red-500/15 text-red-400 border-red-500/30",
  },
  {
    keywords: ["reminder", "remember", "don't forget", "make sure", "keep in mind", "note that", "please note", "please"],
    tone: "Reminder",
    emoji: "🔔",
    badgeClass: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  },
  {
    keywords: ["warning", "careful", "caution", "watch out", "be aware", "beware"],
    tone: "Warning",
    emoji: "⚠️",
    badgeClass: "bg-orange-600/15 text-orange-400 border-orange-600/30",
  },
  {
    keywords: ["excited", "exciting", "great news", "wonderful", "fantastic", "amazing", "happy to announce"],
    tone: "Exciting",
    emoji: "🎉",
    badgeClass: "bg-green-500/15 text-green-400 border-green-500/30",
  },
];

function detectTone(text: string): { tone: string; emoji: string; badgeClass: string } | null {
  const lower = text.toLowerCase();
  for (const tr of TONE_RULES) {
    if (tr.keywords.some(kw => lower.includes(kw))) {
      return { tone: tr.tone, emoji: tr.emoji, badgeClass: tr.badgeClass };
    }
  }
  return null;
}

// ─── Smart Vocabulary ───────────────────────────────────────────────────────
const VOCABULARY: Record<string, string> = {
  hypothesis: "A proposed explanation that can be tested through experiments",
  theorem: "A mathematical statement proven through logical reasoning",
  coefficient: "A number multiplied by a variable in an expression",
  algorithm: "A step-by-step procedure for solving a problem",
  variable: "A symbol representing an unknown or changing quantity",
  derivative: "The rate of change of a function at a given point",
  integral: "The area under a curve; the reverse of differentiation",
  synthesis: "Combining elements to form a new whole",
  analysis: "Breaking something into parts to understand it better",
  inference: "A conclusion reached through evidence and reasoning",
  phenomenon: "An observable fact or event in the natural world",
  organism: "A living thing such as a plant, animal, or microbe",
  nucleus: "The central part of a cell or atom containing core material",
  chromosome: "A structure in cells that carries genetic information",
  photosynthesis: "The process plants use to convert sunlight into food",
  metabolism: "Chemical processes that maintain life in an organism",
  ecosystem: "A community of organisms interacting with their environment",
  equilibrium: "A state of balance between opposing forces",
  velocity: "Speed in a specific direction",
  acceleration: "The rate of change of velocity over time",
  momentum: "Mass × velocity; the tendency of an object to keep moving",
  entropy: "A measure of disorder or randomness in a system",
  molecule: "Two or more atoms chemically bonded together",
  compound: "A substance formed from two or more different elements",
  polynomial: "A math expression with multiple variable terms",
  quadratic: "A polynomial with a highest power of two (e.g. x²)",
  perpendicular: "At a right angle (90°) to another line or plane",
  circumference: "The total distance around the outside of a circle",
  denominator: "The bottom number in a fraction",
  numerator: "The top number in a fraction",
  gradient: "The steepness or slope of a line or surface",
  symmetry: "When two halves of a shape are mirror images",
  congruent: "Identical in shape and size",
  adjacent: "Next to or immediately beside something",
  periodicity: "The tendency for properties to recur at regular intervals",
  oxidation: "A chemical reaction where electrons are lost",
  reduction: "A chemical reaction where electrons are gained",
  mitosis: "Cell division producing two identical daughter cells",
  osmosis: "Movement of water through a semi-permeable membrane",
  alliteration: "Repetition of the same consonant sound at word starts",
  metaphor: "A figure of speech comparing two unlike things directly",
  simile: "A comparison using 'like' or 'as'",
  narrative: "A spoken or written account of connected events",
  protagonist: "The main character in a story",
  antagonist: "The character opposing the protagonist",
  democracy: "A system of government by the people or elected representatives",
  imperialism: "A policy of extending power through colonization or influence",
  renaissance: "A period of cultural revival and learning (14th–17th century)",
};

// ─── Smart notes logic ─────────────────────────────────────────────────────

const STOP_BACK = new Set(["and", "but", "also", "plus", "however", "additionally"]);
const SKIP_BACK = new Set([
  "the", "a", "an", "there", "are", "is", "was", "were", "will", "be",
  "hello", "hi", "hey", "so", "now", "okay", "alright", "today", "right",
  "we", "you", "i", "they", "it", "this", "your", "my", "our", "his", "her", "their",
]);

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

const TRAILING_FILLER = /\s+\b(that|which|who|where|we|they|you|it|this|these|those|will|be|have|had|and|but|or|of|the|a|an|on|in|at|to|for|with|by|from)\s*$/i;

export interface SmartNote {
  text: string;
  category: string;
  badgeClass: string;
  tone?: string;
  toneEmoji?: string;
  toneBadgeClass?: string;
}

function generateSmartNotes(transcript: string): SmartNote[] {
  if (!transcript.trim()) return [];

  const words = transcript.trim().split(/\s+/);

  const hits: Array<{ idx: number; rule: typeof KEYWORD_RULES[0] }> = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/[.,?!;:'"]/g, "").toLowerCase();
    const rule = getRuleForWord(w);
    if (rule) hits.push({ idx: i, rule });
  }
  if (hits.length === 0) return [];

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

    let start = firstHit.idx;
    for (let i = firstHit.idx - 1; i >= Math.max(0, firstHit.idx - 2); i--) {
      const w = words[i].replace(/[.,?!;:'"]/g, "").toLowerCase();
      if (STOP_BACK.has(w)) break;
      if (!SKIP_BACK.has(w)) start = i;
    }

    const nextClusterStart = c < clusters.length - 1 ? clusters[c + 1][0].idx : words.length;
    const maxForward = Math.min(nextClusterStart - 1, lastHit.idx + 8);
    let end = lastHit.idx;
    for (let i = lastHit.idx + 1; i <= maxForward; i++) {
      const w = words[i].replace(/[.,?!;:'"]/g, "").toLowerCase();
      if (["and", "but", "also", "however"].includes(w)) {
        const next1 = (words[i + 1] ?? "").replace(/[.,?!;:'"]/g, "").toLowerCase();
        if (next1 === "there" || ALL_KEYWORDS.includes(next1)) break;
      }
      end = i;
    }

    let phrase = words.slice(start, end + 1).join(" ");
    phrase = phrase.replace(TRAILING_FILLER, "").trim();
    const cleaned = cleanNoteText(phrase);
    if (cleaned.length < 8) continue;

    const dedupeKey = cleaned.toLowerCase().slice(0, 50);
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    // Detect tone from broader context around the cluster
    const contextWords = words.slice(Math.max(0, firstHit.idx - 5), Math.min(words.length, lastHit.idx + 5));
    const toneResult = detectTone(contextWords.join(" "));

    notes.push({
      text: cleaned,
      category: firstHit.rule.category,
      badgeClass: firstHit.rule.badgeClass,
      tone: toneResult?.tone,
      toneEmoji: toneResult?.emoji,
      toneBadgeClass: toneResult?.badgeClass,
    });
  }

  return notes;
}

// ─── Caption size options ──────────────────────────────────────────────────
const CAPTION_SIZES = [
  { key: "sm", cls: "text-[18px]" },
  { key: "md", cls: "text-[24px]" },
  { key: "lg", cls: "text-[30px]" },
] as const;
type CaptionSize = "sm" | "md" | "lg";

// ─── Clause-level announcement highlighting ────────────────────────────────
function splitIntoClauses(text: string): string[] {
  return text
    .split(/(?=\b(?:and|but|also|however)\b)/gi)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

function renderWords(tokens: string[], isInterim: boolean) {
  return tokens.map((token, ti) => {
    if (!token.trim()) return <span key={ti}>{token}</span>;
    const clean = token.replace(/[.,?!;:'"]/g, "").toLowerCase();
    const rule = !isInterim ? getRuleForWord(clean) : null;

    if (rule) {
      return (
        <Tooltip key={ti}>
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

    const vocabDef = !isInterim ? VOCABULARY[clean] : null;
    if (vocabDef) {
      return (
        <Tooltip key={ti}>
          <TooltipTrigger asChild>
            <span className="border-b border-dotted border-sky-400/60 text-sky-300/90 cursor-help">
              {token}
            </span>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-[220px]">
            <div className="flex items-center gap-1.5 mb-1">
              <BookOpen className="h-3 w-3 text-sky-400 shrink-0" />
              <p className="text-xs font-semibold text-sky-400 capitalize">{clean}</p>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{vocabDef}</p>
          </TooltipContent>
        </Tooltip>
      );
    }

    return <span key={ti}>{token}</span>;
  });
}

// ─── Component ─────────────────────────────────────────────────────────────
interface SpeechTranscriptionProps {
  recognitionLang?: string;
  onTranscriptChange?: (transcript: string) => void;
  onNotesChange?: (notes: SmartNote[]) => void;
  focusMode?: boolean;
}

export function SpeechTranscription({
  recognitionLang = "en-US",
  onTranscriptChange,
  onNotesChange,
  focusMode = false,
}: SpeechTranscriptionProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [notes, setNotes] = useState<SmartNote[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [captionSize, setCaptionSize] = useState<CaptionSize>("md");
  const [viewMode, setViewMode] = useState<"notes" | "tasks">("notes");
  const [checkedTasks, setCheckedTasks] = useState<Set<number>>(new Set());

  const [aiNotes, setAiNotes]           = useState<string[]>([]);
  const [isGeneratingAI, setIsGenAI]    = useState(false);
  const [aiError, setAiError]           = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // AI Key Notes generator — calls the /api/summarize endpoint
  const generateAIKeyNotes = useCallback(async (text: string) => {
    if (!text.trim() || text.trim().split(/\s+/).length < 10) return;
    setIsGenAI(true);
    setAiError(null);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate notes.");
      setAiNotes(data.notes ?? []);
    } catch (err: any) {
      setAiError(err.message ?? "Could not generate notes. Try again.");
    } finally {
      setIsGenAI(false);
    }
  }, []);

  // Auto-generate AI notes when listening stops
  useEffect(() => {
    if (!isListening && transcript.trim()) {
      // Keyword notes (for task list view)
      const generated = generateSmartNotes(transcript);
      setNotes(generated);
      onNotesChange?.(generated);
      // AI content summary
      generateAIKeyNotes(transcript);
    }
  }, [isListening, transcript]);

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
    setAiNotes([]);
    setAiError(null);
    setCheckedTasks(new Set());
    onTranscriptChange?.("");
    onNotesChange?.([]);
  }, [onTranscriptChange, onNotesChange]);

  const handleGenerate = useCallback(() => {
    // Refresh keyword notes (task list)
    const generated = generateSmartNotes(transcript);
    setNotes(generated);
    setCheckedTasks(new Set());
    onNotesChange?.(generated);
    // Refresh AI content notes
    generateAIKeyNotes(transcript);
  }, [transcript, onNotesChange, generateAIKeyNotes]);

  const toggleTask = (idx: number) => {
    setCheckedTasks(prev => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  // Render transcript with clause-level announcement highlighting + word tooltips
  const renderHighlighted = (text: string, isInterim = false) => {
    if (!text) return null;
    const clauses = splitIntoClauses(text);
    return (
      <span className={isInterim ? "text-muted-foreground italic" : "text-foreground"}>
        {clauses.map((clause, ci) => {
          const lower = clause.toLowerCase();
          const matchedRule = !isInterim
            ? KEYWORD_RULES.find(r => r.keywords.some(kw => lower.includes(kw)))
            : null;
          const tokens = clause.split(/(\s+)/);
          const wordNodes = renderWords(tokens, isInterim);
          if (matchedRule) {
            return (
              <span key={ci} className={`inline my-0.5 mx-0.5 ${matchedRule.bgHighlight}`}>
                {wordNodes}
              </span>
            );
          }
          return <span key={ci}>{wordNodes}</span>;
        })}
      </span>
    );
  };

  const captionSizeCls = CAPTION_SIZES.find(s => s.key === captionSize)?.cls ?? "text-[24px]";
  const panelHeight = focusMode ? "h-[600px]" : "h-[500px]";

  // Task-list notes: only show actionable categories
  const taskNotes = notes.filter(n =>
    ["Assignment", "Assessment", "Deadline"].includes(n.category)
  );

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
            Keywords are highlighted · dotted words have vocabulary tips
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

      <div className={`grid grid-cols-1 ${focusMode ? "" : "lg:grid-cols-3"} gap-6`}>
        {/* Transcript panel */}
        <Card className={`${focusMode ? "" : "lg:col-span-2"} border-card-border shadow-xl flex flex-col ${panelHeight} overflow-hidden bg-card/50 backdrop-blur-sm`}>
          <CardHeader className="border-b border-card-border/50 bg-card/80 py-3 px-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xl flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Live Transcript
              </CardTitle>

              <div className="flex items-center gap-1.5">
                {/* Font size buttons */}
                <div className="flex items-center border border-border rounded-lg overflow-hidden">
                  {CAPTION_SIZES.map((s, idx) => (
                    <button
                      key={s.key}
                      onClick={() => setCaptionSize(s.key)}
                      className={`px-2 py-1 transition-colors ${
                        captionSize === s.key
                          ? "bg-primary text-primary-foreground"
                          : "bg-transparent text-muted-foreground hover:bg-muted"
                      } ${idx > 0 ? "border-l border-border" : ""}`}
                      style={{ fontSize: idx === 0 ? "11px" : idx === 1 ? "14px" : "18px", fontWeight: 700, lineHeight: 1 }}
                      title={`Caption size ${s.key}`}
                    >
                      A
                    </button>
                  ))}
                </div>

              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden p-0 relative">
            <div
              ref={scrollContainerRef}
              className={`h-full overflow-y-auto p-6 leading-relaxed font-medium transition-all ${captionSizeCls}`}
            >
              {!transcript && !interimTranscript && !isListening ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 space-y-4">
                  <Mic className="h-16 w-16" />
                  <p className="text-xl text-center max-w-md">
                    Press "Start Listening" to begin capturing the class lecture.
                  </p>
                </div>
              ) : (
                <div className="pb-8 space-y-1">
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

        {/* AI Key Notes panel */}
        <Card className="border-card-border shadow-xl flex flex-col h-[500px] bg-card/50 backdrop-blur-sm">
          <CardHeader className="border-b border-card-border/50 bg-card/80 py-3 px-4 flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              Key Notes
              {aiNotes.length > 0 && (
                <Badge variant="secondary" className="text-xs tabular-nums ml-1">{aiNotes.length}</Badge>
              )}
            </CardTitle>
            <div className="flex items-center gap-1">
              {/* Notes / Tasks toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setViewMode("notes")}
                    className={`p-1.5 rounded-md transition-colors ${viewMode === "notes" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom"><p className="text-xs">AI content notes</p></TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setViewMode("tasks")}
                    className={`p-1.5 rounded-md transition-colors ${viewMode === "tasks" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
                  >
                    <CheckSquare className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom"><p className="text-xs">Task checklist</p></TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleGenerate}
                    disabled={!transcript || isGeneratingAI}
                    className="border-primary/30 hover:bg-primary/10 text-primary gap-1.5 ml-1"
                    data-testid="button-generate-notes"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingAI ? "animate-spin" : ""}`} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom"><p className="text-xs">Re-generate notes</p></TooltipContent>
              </Tooltip>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4">
            {viewMode === "notes" ? (
              /* AI content summary notes */
              isGeneratingAI ? (
                <div className="space-y-3 animate-pulse pt-1">
                  {[75, 90, 60, 80].map((w, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <div className="mt-2 h-2 w-2 rounded-full bg-primary/40 shrink-0" />
                      <div className="h-4 rounded bg-primary/10" style={{ width: `${w}%` }} />
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground pt-2 text-center">AI summarizing content…</p>
                </div>
              ) : aiError ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-4">
                  <p className="text-sm text-destructive">{aiError}</p>
                  <Button size="sm" variant="outline" onClick={handleGenerate} disabled={!transcript} className="gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5" />Try again
                  </Button>
                </div>
              ) : aiNotes.length > 0 ? (
                <ul className="space-y-3 pt-1">
                  {aiNotes.map((note, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <div className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />
                      <span className="text-sm leading-snug text-card-foreground">{note}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 text-center space-y-3 px-4">
                  <Brain className="h-10 w-10" />
                  <p className="text-sm leading-relaxed">
                    AI key notes auto-generate when you stop listening — summarizing what's being taught, not just keywords.
                  </p>
                </div>
              )
            ) : (
              /* Task list view */
              taskNotes.length > 0 ? (
                <div className="space-y-4">
                  {taskNotes.map((note, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <Checkbox
                        id={`task-${i}`}
                        checked={checkedTasks.has(i)}
                        onCheckedChange={() => toggleTask(i)}
                        className="mt-0.5 shrink-0"
                      />
                      <div className="flex flex-col gap-1 flex-1">
                        <label
                          htmlFor={`task-${i}`}
                          className={`text-sm leading-snug cursor-pointer transition-all ${
                            checkedTasks.has(i) ? "line-through text-muted-foreground" : "text-card-foreground"
                          }`}
                        >
                          {note.text}
                        </label>
                        <div className="flex gap-1 flex-wrap">
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${note.badgeClass}`}>
                            {note.category}
                          </Badge>
                          {note.tone && (
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${note.toneBadgeClass}`}>
                              {note.toneEmoji} {note.tone}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {checkedTasks.size > 0 && (
                    <p className="text-xs text-muted-foreground text-center pt-2">
                      {checkedTasks.size} of {taskNotes.length} completed
                    </p>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 text-center space-y-3 px-4">
                  <CheckSquare className="h-10 w-10" />
                  <p className="text-sm leading-relaxed">
                    Assignments, tests, and deadlines appear here as a checklist.
                  </p>
                </div>
              )
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
