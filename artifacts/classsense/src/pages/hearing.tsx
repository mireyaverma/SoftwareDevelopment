import { useState, useCallback, useEffect, useRef } from "react";
import {
  Mic, Download, Languages, Globe, Check, ChevronsUpDown,
  Focus, X, BookOpen, AlertTriangle, Send, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command, CommandEmpty, CommandGroup, CommandInput,
  CommandItem, CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { SpeechTranscription } from "@/components/speech-transcription";
import { GestureDetector, type GestureAction } from "@/components/gesture-detector";
import { sendSignal, SIGNAL_CONFIG, type SignalType } from "@/pages/teacher";

const INPUT_LANGUAGES = [
  { label: "English (US)", value: "en-US", code: "en" },
  { label: "English (UK)", value: "en-GB", code: "en" },
  { label: "Spanish (Spain)", value: "es-ES", code: "es" },
  { label: "Spanish (Mexico)", value: "es-MX", code: "es" },
  { label: "French", value: "fr-FR", code: "fr" },
  { label: "German", value: "de-DE", code: "de" },
  { label: "Portuguese (Brazil)", value: "pt-BR", code: "pt" },
  { label: "Portuguese (Portugal)", value: "pt-PT", code: "pt" },
  { label: "Italian", value: "it-IT", code: "it" },
  { label: "Dutch", value: "nl-NL", code: "nl" },
  { label: "Russian", value: "ru-RU", code: "ru" },
  { label: "Polish", value: "pl-PL", code: "pl" },
  { label: "Turkish", value: "tr-TR", code: "tr" },
  { label: "Arabic", value: "ar-SA", code: "ar" },
  { label: "Hindi", value: "hi-IN", code: "hi" },
  { label: "Bengali", value: "bn-IN", code: "bn" },
  { label: "Urdu", value: "ur-PK", code: "ur" },
  { label: "Swahili", value: "sw-KE", code: "sw" },
  { label: "Japanese", value: "ja-JP", code: "ja" },
  { label: "Korean", value: "ko-KR", code: "ko" },
  { label: "Chinese (Simplified)", value: "zh-CN", code: "zh" },
  { label: "Chinese (Traditional)", value: "zh-TW", code: "zh" },
  { label: "Vietnamese", value: "vi-VN", code: "vi" },
  { label: "Thai", value: "th-TH", code: "th" },
  { label: "Indonesian", value: "id-ID", code: "id" },
  { label: "Malay", value: "ms-MY", code: "ms" },
  { label: "Tagalog", value: "fil-PH", code: "tl" },
  { label: "Ukrainian", value: "uk-UA", code: "uk" },
  { label: "Greek", value: "el-GR", code: "el" },
  { label: "Swedish", value: "sv-SE", code: "sv" },
];

const TARGET_LANGUAGES = [
  { label: "English", code: "en" },
  { label: "Spanish", code: "es" },
  { label: "French", code: "fr" },
  { label: "German", code: "de" },
  { label: "Portuguese", code: "pt" },
  { label: "Italian", code: "it" },
  { label: "Dutch", code: "nl" },
  { label: "Russian", code: "ru" },
  { label: "Polish", code: "pl" },
  { label: "Turkish", code: "tr" },
  { label: "Arabic", code: "ar" },
  { label: "Hindi", code: "hi" },
  { label: "Bengali", code: "bn" },
  { label: "Urdu", code: "ur" },
  { label: "Swahili", code: "sw" },
  { label: "Japanese", code: "ja" },
  { label: "Korean", code: "ko" },
  { label: "Chinese (Simplified)", code: "zh" },
  { label: "Vietnamese", code: "vi" },
  { label: "Thai", code: "th" },
  { label: "Indonesian", code: "id" },
  { label: "Malay", code: "ms" },
  { label: "Tagalog", code: "tl" },
  { label: "Ukrainian", code: "uk" },
  { label: "Greek", code: "el" },
  { label: "Swedish", code: "sv" },
  { label: "Norwegian", code: "no" },
  { label: "Danish", code: "da" },
  { label: "Finnish", code: "fi" },
  { label: "Hebrew", code: "he" },
];

// ── Classroom Mode trigger phrases ──────────────────────────────────────────
interface ClassroomTrigger {
  patterns: string[];
  type: string;
  label: string;
  emoji: string;
  color: string;
  badgeClass: string;
}

const CLASSROOM_TRIGGERS: ClassroomTrigger[] = [
  {
    patterns: ["on the test", "will be on the test", "this is on the test", "going to be on the test", "on your test"],
    type: "test", label: "On The Test", emoji: "📝",
    color: "text-red-400", badgeClass: "bg-red-500/15 border-red-500/30 text-red-400",
  },
  {
    patterns: ["homework", "for homework", "home assignment", "due tomorrow", "due tonight", "due monday", "due tuesday", "due wednesday", "due thursday", "due friday"],
    type: "homework", label: "Homework", emoji: "📚",
    color: "text-yellow-400", badgeClass: "bg-yellow-500/15 border-yellow-500/30 text-yellow-400",
  },
  {
    patterns: ["quiz", "pop quiz", "quiz friday", "quiz monday", "quiz tomorrow"],
    type: "quiz", label: "Quiz", emoji: "✏️",
    color: "text-orange-400", badgeClass: "bg-orange-500/15 border-orange-500/30 text-orange-400",
  },
  {
    patterns: ["exam", "midterm", "final exam", "final test"],
    type: "exam", label: "Exam", emoji: "🎓",
    color: "text-rose-400", badgeClass: "bg-rose-500/15 border-rose-500/30 text-rose-400",
  },
  {
    patterns: ["important", "pay attention", "this is key", "key concept", "critical point", "make sure you know"],
    type: "important", label: "Important", emoji: "⭐",
    color: "text-blue-400", badgeClass: "bg-blue-500/15 border-blue-500/30 text-blue-400",
  },
  {
    patterns: ["remember", "don't forget", "make note", "write this down", "note this"],
    type: "reminder", label: "Reminder", emoji: "🔔",
    color: "text-green-400", badgeClass: "bg-green-500/15 border-green-500/30 text-green-400",
  },
  {
    patterns: ["assignment", "submit", "turn in", "due date", "deadline", "hand in"],
    type: "assignment", label: "Assignment", emoji: "📋",
    color: "text-purple-400", badgeClass: "bg-purple-500/15 border-purple-500/30 text-purple-400",
  },
  {
    patterns: ["study guide", "study for", "chapters", "pages", "chapter"],
    type: "study", label: "Study This", emoji: "📖",
    color: "text-cyan-400", badgeClass: "bg-cyan-500/15 border-cyan-500/30 text-cyan-400",
  },
];

interface ClassroomAlert {
  id: string;
  type: string;
  label: string;
  emoji: string;
  color: string;
  badgeClass: string;
  sentence: string;
  timestamp: Date;
}

// ── Language Combobox ──────────────────────────────────────────────────────
function LanguageCombobox({
  value, onChange, options, placeholder = "Search language...", "data-testid": testId,
}: {
  value: string;
  onChange: (val: string) => void;
  options: { label: string; value?: string; code?: string }[];
  placeholder?: string;
  "data-testid"?: string;
}) {
  const [open, setOpen] = useState(false);
  const selectedLabel = options.find(o => (o.value ?? o.code) === value)?.label ?? "Select…";
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open}
          className="w-full justify-between font-normal" data-testid={testId}>
          <span className="truncate">{selectedLabel}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px] p-0" align="start">
        <Command>
          <CommandInput placeholder={placeholder} />
          <CommandList>
            <CommandEmpty>No language found.</CommandEmpty>
            <CommandGroup>
              {options.map(opt => {
                const val = opt.value ?? opt.code ?? "";
                return (
                  <CommandItem key={val} value={opt.label} onSelect={() => { onChange(val); setOpen(false); }}>
                    <Check className={cn("mr-2 h-4 w-4", value === val ? "opacity-100" : "opacity-0")} />
                    {opt.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// ── Main Component ────────────────────────────────────────────────────────
export default function HearingSupport() {
  const [transcript, setTranscript] = useState("");
  const [inputLang, setInputLang] = useState("en-US");
  const [targetLang, setTargetLang] = useState("es");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState(false);

  // Classroom Mode
  const [classroomAlerts, setClassroomAlerts] = useState<ClassroomAlert[]>([]);
  const [classroomMode, setClassroomMode] = useState(true);
  const prevTranscriptLenRef = useRef(0);
  const alertedKeysRef = useRef(new Set<string>());

  // Student feedback
  const [lastSignalType, setLastSignalType] = useState<SignalType | null>(null);
  const signalTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const inputLangObj = INPUT_LANGUAGES.find(l => l.value === inputLang) ?? INPUT_LANGUAGES[0];
  const targetLangObj = TARGET_LANGUAGES.find(l => l.code === targetLang) ?? TARGET_LANGUAGES[0];

  const handleTranscriptChange = useCallback((text: string) => setTranscript(text), []);

  // ── Classroom Mode: scan new transcript for trigger phrases ────────────
  useEffect(() => {
    if (!classroomMode) return;
    const newPart = transcript.slice(prevTranscriptLenRef.current);
    prevTranscriptLenRef.current = transcript.length;
    if (!newPart.trim()) return;

    const sentences = newPart.match(/[^.!?]+[.!?]*/g) ?? [newPart];
    const newAlerts: ClassroomAlert[] = [];

    for (const sentence of sentences) {
      const lower = sentence.toLowerCase();
      for (const trigger of CLASSROOM_TRIGGERS) {
        if (trigger.patterns.some(p => lower.includes(p))) {
          const key = `${trigger.type}:${sentence.trim().slice(0, 80)}`;
          if (!alertedKeysRef.current.has(key)) {
            alertedKeysRef.current.add(key);
            newAlerts.push({
              id: Math.random().toString(36).slice(2),
              type: trigger.type,
              label: trigger.label,
              emoji: trigger.emoji,
              color: trigger.color,
              badgeClass: trigger.badgeClass,
              sentence: sentence.trim(),
              timestamp: new Date(),
            });
          }
          break;
        }
      }
    }

    if (newAlerts.length > 0) {
      setClassroomAlerts(prev => [...prev, ...newAlerts].slice(-20));
    }
  }, [transcript, classroomMode]);

  // ── Student feedback signal ────────────────────────────────────────────
  const handleSignal = (type: SignalType) => {
    sendSignal(type);
    setLastSignalType(type);
    if (signalTimeoutRef.current) clearTimeout(signalTimeoutRef.current);
    signalTimeoutRef.current = setTimeout(() => setLastSignalType(null), 2500);
  };

  // ── Gesture → signal bridge ────────────────────────────────────────────
  const handleGestureAction = useCallback((action: GestureAction) => {
    const map: Record<string, SignalType> = {
      thumbs_up: "understood",
      peace: "repeat",
      open_hand: "slower",
      point_up: "confused",
    };
    const sigType = action.gesture ? map[action.gesture] : null;
    if (sigType) handleSignal(sigType);
  }, []);

  // ── Translation ────────────────────────────────────────────────────────
  const handleTranslate = async () => {
    if (!transcript.trim()) return;
    setIsTranslating(true);
    setTranslateError(null);
    setTranslatedText("");
    try {
      const encoded = encodeURIComponent(transcript.trim());
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encoded}&langpair=${inputLangObj.code}|${targetLang}`
      );
      if (!res.ok) throw new Error("Translation service unavailable.");
      const data = await res.json();
      if (data.responseStatus === 200) {
        setTranslatedText(data.responseData.translatedText);
      } else {
        throw new Error(data.responseDetails || "Translation failed.");
      }
    } catch (err: any) {
      setTranslateError(err.message ?? "Translation failed. Please try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleDownload = () => {
    const lines = [
      "=== ClassSense Transcript ===\n",
      `Input Language: ${inputLangObj.label}\n`,
      `Date: ${new Date().toLocaleString()}\n\n`,
      "--- Original Transcript ---\n",
      transcript || "(empty)",
    ];
    if (translatedText) {
      lines.push(`\n\n--- Translation (${targetLangObj.label}) ---\n`, translatedText);
    }
    if (classroomAlerts.length > 0) {
      lines.push("\n\n--- Classroom Alerts ---\n");
      classroomAlerts.forEach(a => {
        lines.push(`[${a.label}] ${a.sentence}\n`);
      });
    }
    const blob = new Blob([lines.join("")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "classsense-transcript.txt";
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const STUDENT_SIGNALS: { type: SignalType; label: string }[] = [
    { type: "understood", label: "Got It!" },
    { type: "confused",   label: "Confused" },
    { type: "slower",     label: "Slower" },
    { type: "repeat",     label: "Repeat" },
  ];

  return (
    <div className="w-full py-8 px-4 sm:px-6 md:py-12 animate-in fade-in">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Page header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Mic className="h-6 w-6 text-blue-500" />
              </div>
              <h1 className="text-3xl font-bold" data-testid="page-title">Hearing Support</h1>
            </div>
            <p className="text-muted-foreground text-lg" data-testid="page-subtitle">
              Real-time captions with smart classroom alerts and gesture control
            </p>
          </div>
          <Button
            variant={focusMode ? "default" : "outline"}
            className={`gap-2 shrink-0 ${focusMode ? "bg-primary text-primary-foreground" : ""}`}
            onClick={() => setFocusMode(v => !v)}
          >
            {focusMode ? <X className="h-4 w-4" /> : <Focus className="h-4 w-4" />}
            {focusMode ? "Exit Focus" : "Focus Mode"}
          </Button>
        </div>

        {/* Focus mode banner */}
        {focusMode && (
          <div className="bg-primary/10 border border-primary/30 rounded-xl px-4 py-2.5 flex items-center gap-3 text-primary text-sm font-medium animate-in slide-in-from-top-2">
            <Focus className="h-4 w-4 shrink-0" />
            Focus Mode is active — distractions hidden. Key notes auto-update as you speak.
          </div>
        )}

        {/* Live captions */}
        <SpeechTranscription
          recognitionLang={inputLang}
          onTranscriptChange={handleTranscriptChange}
          focusMode={focusMode}
        />

        {/* ── Classroom Mode Alerts ────────────────────────────────────── */}
        <Card className="border-amber-500/20 bg-card/60 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="h-5 w-5 text-amber-500" />
                Smart Classroom Mode
                <Badge variant="secondary" className="text-xs ml-1">
                  {classroomAlerts.length} alert{classroomAlerts.length !== 1 ? "s" : ""}
                </Badge>
              </CardTitle>
              <div className="flex items-center gap-2">
                {classroomAlerts.length > 0 && (
                  <Button
                    size="sm" variant="ghost"
                    className="text-xs text-muted-foreground h-7"
                    onClick={() => { setClassroomAlerts([]); alertedKeysRef.current.clear(); }}
                  >
                    Clear
                  </Button>
                )}
                <button
                  onClick={() => setClassroomMode(v => !v)}
                  className={cn(
                    "text-xs px-2.5 py-1 rounded-full border font-medium transition-colors",
                    classroomMode
                      ? "bg-amber-500/15 border-amber-500/40 text-amber-400"
                      : "border-border text-muted-foreground hover:border-amber-500/40"
                  )}
                >
                  {classroomMode ? "On" : "Off"}
                </button>
              </div>
            </div>
            <CardDescription>
              Auto-detects key phrases — test dates, homework, reminders — and highlights them instantly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {classroomAlerts.length === 0 ? (
              <div className="flex flex-col items-center py-6 gap-2 text-muted-foreground">
                <BookOpen className="h-6 w-6 opacity-30" />
                <p className="text-sm text-center">
                  {classroomMode
                    ? 'Listening… say something like "This will be on the test" or "Homework due Friday."'
                    : "Classroom Mode is off. Turn it on to auto-detect key phrases."}
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {classroomAlerts.map(alert => (
                  <div
                    key={alert.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-xl border animate-in slide-in-from-left-2",
                      alert.badgeClass.split(" ").filter(c => c.startsWith("bg-") || c.startsWith("border-")).join(" ")
                    )}
                  >
                    <span className="text-xl mt-0.5 shrink-0">{alert.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <Badge className={cn("text-[10px] px-1.5 py-0 border", alert.badgeClass)}>
                          {alert.label}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {alert.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm leading-snug">{alert.sentence}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick study cards for test/exam/quiz alerts */}
            {classroomAlerts.filter(a => ["test", "quiz", "exam"].includes(a.type)).length > 0 && (
              <div className="mt-3 pt-3 border-t border-border/50">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Auto-generated Study Cards
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {classroomAlerts
                    .filter(a => ["test", "quiz", "exam"].includes(a.type))
                    .slice(0, 4)
                    .map(alert => (
                      <div key={`card-${alert.id}`}
                        className="bg-muted/40 border border-border/50 rounded-xl p-3 hover:bg-muted/60 transition-colors">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-base">{alert.emoji}</span>
                          <span className={cn("text-xs font-bold uppercase tracking-wide", alert.color)}>
                            {alert.label}
                          </span>
                        </div>
                        <p className="text-sm leading-snug">{alert.sentence}</p>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Student Feedback Panel ───────────────────────────────────── */}
        <Card className="border-indigo-500/20 bg-card/60 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Send className="h-5 w-5 text-indigo-500" />
              Send to Teacher
            </CardTitle>
            <CardDescription>
              Signal your teacher in real-time — they can see this on the Teacher Dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STUDENT_SIGNALS.map(({ type, label }) => {
                const cfg = SIGNAL_CONFIG[type];
                return (
                  <button
                    key={type}
                    onClick={() => handleSignal(type)}
                    className={cn(
                      "flex flex-col items-center gap-2 py-4 px-2 rounded-xl border-2 font-semibold text-sm transition-all active:scale-95",
                      lastSignalType === type
                        ? cn(cfg.bg, cfg.color, "scale-95 border-current")
                        : "border-border/50 bg-muted/20 text-muted-foreground hover:bg-muted/50 hover:border-border"
                    )}
                  >
                    <span className="text-2xl">{cfg.emoji}</span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            {lastSignalType && (
              <p className="text-xs text-center text-muted-foreground mt-3 animate-in fade-in">
                ✓ Signal sent to teacher dashboard
              </p>
            )}
          </CardContent>
        </Card>

        {/* Hidden in focus mode */}
        {!focusMode && (
          <>
            {/* Language Settings */}
            <Card className="border-blue-500/20 bg-card/60 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Globe className="h-5 w-5 text-blue-500" />
                  Language Settings
                </CardTitle>
                <CardDescription>
                  Set the speaking language for the microphone, then translate the captured transcript.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
                  <div className="flex flex-col gap-1.5 flex-1 min-w-[200px]">
                    <label className="text-sm font-medium text-muted-foreground">Speaking language</label>
                    <LanguageCombobox
                      value={inputLang} onChange={setInputLang} options={INPUT_LANGUAGES}
                      placeholder="Search speaking language..."
                      data-testid="select-input-language"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 flex-1 min-w-[200px]">
                    <label className="text-sm font-medium text-muted-foreground">Translate to</label>
                    <LanguageCombobox
                      value={targetLang} onChange={setTargetLang} options={TARGET_LANGUAGES}
                      placeholder="Search target language..."
                      data-testid="select-target-language"
                    />
                  </div>
                  <Button
                    onClick={handleTranslate}
                    disabled={!transcript.trim() || isTranslating}
                    className="gap-2 bg-blue-600 hover:bg-blue-700 text-white self-end"
                    data-testid="button-translate"
                  >
                    <Languages className="h-4 w-4" />
                    {isTranslating ? "Translating..." : "Translate"}
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="text-xs gap-1">
                    <Mic className="h-3 w-3" /> Listening in: {inputLangObj.label}
                  </Badge>
                  <Badge variant="secondary" className="text-xs gap-1">
                    <Languages className="h-3 w-3" /> Translating to: {targetLangObj.label}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Translation result */}
            {(translatedText || translateError || isTranslating) && (
              <Card className="border-blue-500/20 bg-card/60 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Languages className="h-5 w-5 text-blue-500" />
                    Translation
                    <Badge variant="secondary" className="ml-1 text-xs">{targetLangObj.label}</Badge>
                  </CardTitle>
                  <CardDescription>Translated from {inputLangObj.label}</CardDescription>
                </CardHeader>
                <CardContent>
                  {isTranslating && (
                    <div className="flex items-center gap-3 text-muted-foreground py-4">
                      <div className="h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      <span>Translating transcript...</span>
                    </div>
                  )}
                  {translateError && <p className="text-destructive text-sm">{translateError}</p>}
                  {translatedText && !isTranslating && (
                    <div className="space-y-4">
                      <div className="bg-muted/40 rounded-xl p-4 border border-border/50">
                        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Original</p>
                        <p className="text-base leading-relaxed text-muted-foreground">{transcript}</p>
                      </div>
                      <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4">
                        <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider mb-1">{targetLangObj.label}</p>
                        <p className="text-[20px] leading-relaxed font-medium" data-testid="text-translated">{translatedText}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* ── Gesture Recognition ───────────────────────────────── */}
            <GestureDetector onGestureAction={handleGestureAction} />

            {/* Save transcript */}
            <div className="flex justify-end">
              <Button onClick={handleDownload} variant="outline" className="gap-2" data-testid="button-download-transcript">
                <Download className="h-4 w-4" />
                Save Transcript
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
