import { useState, useEffect, useRef, useCallback } from "react";
import {
  Mic, MicOff, Download, Languages,
  Tag, BellRing, CheckCircle2, Globe,
  ChevronDown, ChevronUp, Loader2, ChevronsUpDown, Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { SignLanguageAvatar } from "@/components/sign-language-avatar";

interface Annotation {
  word: string;
  type: "keyword" | "assignment" | "test" | "deadline" | "important" | "classroom";
  tip?: string;
}

const KEYWORD_RULES: { pattern: RegExp; type: Annotation["type"]; tip: string }[] = [
  { pattern: /\b(homework|assignment|due|submit|turn\s+in|hand\s+in)\b/i, type: "assignment", tip: "Assignment mentioned" },
  { pattern: /\b(test|quiz|exam|midterm|final)\b/i,                        type: "test",       tip: "Test or exam mentioned" },
  { pattern: /\b(deadline|by\s+friday|by\s+monday|by\s+tomorrow|by\s+end\s+of\s+week)\b/i, type: "deadline", tip: "Deadline mentioned" },
  { pattern: /\b(important|remember|note|key\s+point|essential|critical|crucial|this\s+will\s+be\s+on)\b/i, type: "important", tip: "Key point" },
  { pattern: /\b(everyone|class|listen\s+up|attention|heads\s+up|by\s+the\s+way|quick\s+announcement)\b/i, type: "classroom", tip: "Class-wide announcement" },
];

const CLASSROOM_PHRASES = [
  { pattern: /\b(emergency|fire\s+drill|lock\s*down|evacuate|shelter\s+in\s+place)\b/i, label: "🚨 Emergency Alert",  cls: "bg-red-500/15 border-red-500/40 text-red-400"    },
  { pattern: /\b(please\s+be\s+quiet|settle\s+down|eyes\s+up|attention|listen\s+up|class!)\b/i, label: "🔔 Attention Needed", cls: "bg-amber-500/15 border-amber-500/40 text-amber-400" },
  { pattern: /\b(pack\s+up|time\s+to\s+go|class\s+is\s+dismissed|you\s+are\s+dismissed|bell|end\s+of\s+class)\b/i, label: "🎒 Class Dismissed",  cls: "bg-green-500/15 border-green-500/40 text-green-400"  },
  { pattern: /\b(good\s+morning|good\s+afternoon|welcome\s+(back\s+)?class|hello\s+everyone|let'?s\s+(get\s+)?start)\b/i, label: "👋 Class Starting",  cls: "bg-blue-500/15 border-blue-500/40 text-blue-400"  },
  { pattern: /\b(quiz\s+time|take\s+out\s+your\s+(paper|pencil|pen)|no\s+(talking|phones|devices|notes))\b/i, label: "📋 Quiz / Silent Work", cls: "bg-purple-500/15 border-purple-500/40 text-purple-400" },
];

const LANGUAGES = [
  { id: "en-US", flag: "🇺🇸", label: "English (US)" },
  { id: "en-GB", flag: "🇬🇧", label: "English (UK)" },
  { id: "es-ES", flag: "🇪🇸", label: "Spanish" },
  { id: "fr-FR", flag: "🇫🇷", label: "French" },
  { id: "de-DE", flag: "🇩🇪", label: "German" },
  { id: "zh-CN", flag: "🇨🇳", label: "Chinese (Simplified)" },
  { id: "ja-JP", flag: "🇯🇵", label: "Japanese" },
  { id: "ko-KR", flag: "🇰🇷", label: "Korean" },
  { id: "ar-SA", flag: "🇸🇦", label: "Arabic" },
  { id: "pt-BR", flag: "🇧🇷", label: "Portuguese (Brazil)" },
  { id: "hi-IN", flag: "🇮🇳", label: "Hindi" },
  { id: "ru-RU", flag: "🇷🇺", label: "Russian" },
  { id: "it-IT", flag: "🇮🇹", label: "Italian" },
  { id: "nl-NL", flag: "🇳🇱", label: "Dutch" },
  { id: "pl-PL", flag: "🇵🇱", label: "Polish" },
];

function LanguageCombobox({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const selected = LANGUAGES.find(l => l.id === value);
  const filtered = query
    ? LANGUAGES.filter(l => l.label.toLowerCase().includes(query.toLowerCase()))
    : LANGUAGES;

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(v => !v)}
        className={cn(
          "flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg border border-input bg-background",
          "hover:bg-muted transition-colors text-left focus:outline-none focus:ring-2 focus:ring-primary/40",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <span>{selected?.flag}</span>
        <span className="flex-1 truncate">{selected?.label}</span>
        <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-full z-50 bg-popover border border-border rounded-lg shadow-xl">
          <div className="p-1.5 border-b border-border">
            <input
              autoFocus
              className="w-full bg-transparent text-sm px-2 py-1 focus:outline-none placeholder:text-muted-foreground"
              placeholder="Search language…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          <div className="max-h-48 overflow-y-auto py-1">
            {filtered.map(lang => (
              <button
                key={lang.id}
                onClick={() => { onChange(lang.id); setOpen(false); setQuery(""); }}
                className={cn(
                  "flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted transition-colors text-left",
                  lang.id === value && "text-primary font-medium"
                )}
              >
                <span>{lang.flag}</span>
                <span className="flex-1">{lang.label}</span>
                {lang.id === value && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function HearingSupport() {
  const [isListening, setIsListening]   = useState(false);
  const [transcript, setTranscript]     = useState("");
  const [annotations, setAnnotations]   = useState<Annotation[]>([]);
  const [classroomAlert, setClassroomAlert] = useState<{ label: string; cls: string } | null>(null);
  const [alertVisible, setAlertVisible] = useState(false);
  const [srcLang, setSrcLang]           = useState("en-US");
  const [showSignLang, setShowSignLang] = useState(false);
  const [showTranslate, setShowTranslate] = useState(false);
  const [targetLang, setTargetLang]     = useState("es-ES");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState("");
  const [translateError, setTranslateError] = useState("");

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const transcriptRef  = useRef("");

  const annotate = useCallback((text: string) => {
    const words = text.split(/\s+/).filter(Boolean);
    const found: Annotation[] = [];
    for (const rule of KEYWORD_RULES) {
      if (rule.pattern.test(text)) {
        const match = text.match(rule.pattern)?.[0] ?? "";
        found.push({ word: match, type: rule.type, tip: rule.tip });
      }
    }
    setAnnotations(prev => {
      const existing = new Set(prev.map(a => a.word));
      const newOnes  = found.filter(a => !existing.has(a.word));
      return newOnes.length ? [...prev, ...newOnes].slice(-20) : prev;
    });
    void words;
  }, []);

  const checkClassroomPhrases = useCallback((text: string) => {
    for (const phrase of CLASSROOM_PHRASES) {
      if (phrase.pattern.test(text)) {
        setClassroomAlert({ label: phrase.label, cls: phrase.cls });
        setAlertVisible(true);
        setTimeout(() => setAlertVisible(false), 6000);
        break;
      }
    }
  }, []);

  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.continuous      = true;
    r.interimResults  = true;
    r.lang            = srcLang;

    r.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
      }
      transcriptRef.current = text;
      setTranscript(text);
      annotate(text);
      checkClassroomPhrases(text);
    };

    r.onerror  = () => setIsListening(false);
    r.onend    = () => setIsListening(false);

    recognitionRef.current = r;
    r.start();
    setIsListening(true);
  }, [srcLang, annotate, checkClassroomPhrases]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const handleDownload = () => {
    const blob = new Blob([transcript], { type: "text/plain" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = "transcript.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTranslate = async () => {
    if (!transcript.trim()) return;
    setIsTranslating(true);
    setTranslateError("");
    setTranslatedText("");
    try {
      const srcCode  = srcLang.split("-")[0];
      const destCode = targetLang.split("-")[0];
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(transcript.slice(0, 500))}&langpair=${srcCode}|${destCode}`;
      const res  = await fetch(url);
      const data = await res.json();
      if (data.responseStatus === 200) {
        setTranslatedText(data.responseData.translatedText);
      } else {
        setTranslateError("Translation failed. Try again.");
      }
    } catch {
      setTranslateError("Translation unavailable.");
    } finally {
      setIsTranslating(false);
    }
  };

  const targetLangObj = LANGUAGES.find(l => l.id === targetLang) ?? LANGUAGES[4];
  const hasRecognition = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <div className="w-full py-8 px-4 sm:px-6 space-y-6 animate-in fade-in">

      {alertVisible && classroomAlert && (
        <div className={cn(
          "fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl border-2 font-bold text-lg shadow-2xl animate-in slide-in-from-top-4 duration-300",
          classroomAlert.cls
        )}>
          {classroomAlert.label}
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-6">

        <div className="flex items-start justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Mic className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" data-testid="page-title">Hearing Support</h1>
              <p className="text-muted-foreground text-lg">Live captions · ASL fingerspelling · Classroom alerts</p>
            </div>
          </div>
          <div className="w-44 shrink-0">
            <LanguageCombobox value={srcLang} onChange={setSrcLang} disabled={isListening} />
          </div>
        </div>

        <Card className="border-blue-500/20 bg-card/80 backdrop-blur">
          <CardContent className="pt-6 pb-4 space-y-4">
            <div className="flex items-center gap-3">
              <Button
                size="lg"
                onClick={isListening ? stopListening : startListening}
                disabled={!hasRecognition}
                className={cn(
                  "gap-2 min-w-[160px] transition-all",
                  isListening
                    ? "bg-red-500 hover:bg-red-600 text-white shadow-red-500/30 shadow-lg"
                    : "bg-blue-500 hover:bg-blue-600 text-white"
                )}
                data-testid="button-listen"
              >
                {isListening ? (
                  <><MicOff className="h-5 w-5" />Stop Listening</>
                ) : (
                  <><Mic className="h-5 w-5" />Start Listening</>
                )}
              </Button>
              {isListening && (
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-sm font-medium text-red-500">Listening live…</span>
                </div>
              )}
              {!hasRecognition && (
                <p className="text-xs text-muted-foreground">Speech recognition not supported in this browser.</p>
              )}
            </div>

            {transcript ? (
              <div className="bg-muted/30 rounded-xl p-4 border border-border/50 min-h-[100px]">
                <p className="text-base leading-relaxed" data-testid="text-transcript">{transcript}</p>
              </div>
            ) : (
              <div className="bg-muted/20 rounded-xl p-6 border border-dashed border-border/60 text-center">
                <p className="text-sm text-muted-foreground">
                  {isListening
                    ? "Speak now — your words will appear here…"
                    : "Press Start Listening to begin live captions"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {annotations.length > 0 && (
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Tag className="h-4 w-4 text-amber-400" />Smart Keyword Highlights
              </CardTitle>
              <CardDescription>ClassSense detected these important words in your transcript</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {annotations.map((a, i) => {
                  const COLOR = {
                    assignment: "bg-blue-500/15 border-blue-500/40 text-blue-400",
                    test:       "bg-red-500/15 border-red-500/40 text-red-400",
                    deadline:   "bg-orange-500/15 border-orange-500/40 text-orange-400",
                    important:  "bg-amber-500/15 border-amber-500/40 text-amber-400",
                    classroom:  "bg-purple-500/15 border-purple-500/40 text-purple-400",
                    keyword:    "bg-muted border-border text-muted-foreground",
                  }[a.type];
                  return (
                    <div key={i} className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold", COLOR)}>
                      {a.type === "assignment" && <CheckCircle2 className="h-3 w-3" />}
                      {a.type === "classroom"  && <BellRing    className="h-3 w-3" />}
                      {a.word} {a.tip && <span className="font-normal opacity-75">· {a.tip}</span>}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <button
          onClick={() => setShowSignLang(v => !v)}
          className="w-full flex items-center justify-between px-5 py-3.5 border rounded-xl bg-card/60 hover:bg-card transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">🤟</span>
            <div className="text-left">
              <p className="font-semibold text-sm">ASL Sign Language Avatar</p>
              <p className="text-xs text-muted-foreground">Fingerspells each word as it's spoken</p>
            </div>
          </div>
          {showSignLang ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>
        {showSignLang && <SignLanguageAvatar transcript={transcript} />}

        <Card className="border-blue-500/20 bg-card/60">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <BellRing className="h-4 w-4 text-blue-400" />Classroom Trigger Phrases
              </CardTitle>
              <Badge variant="outline" className="text-xs text-blue-400 border-blue-500/30">Always active</Badge>
            </div>
            <CardDescription>
              When these phrases are spoken, a highlighted alert banner appears on screen so you never miss an important classroom moment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CLASSROOM_PHRASES.map((p, i) => (
                <div key={i} className={cn("flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium", p.cls)}>
                  <span className="shrink-0">{p.label.split(" ")[0]}</span>
                  <span className="text-xs font-normal opacity-90">{p.label.split(" ").slice(1).join(" ")}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {transcript && (
          <>
            <button
              onClick={() => setShowTranslate(v => !v)}
              className="w-full flex items-center justify-between px-5 py-3.5 border rounded-xl bg-card/60 hover:bg-card transition-colors"
            >
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-blue-400" />
                <div className="text-left">
                  <p className="font-semibold text-sm">Translate Transcript</p>
                  <p className="text-xs text-muted-foreground">Convert the captured text to another language</p>
                </div>
              </div>
              {showTranslate ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
            </button>

            {showTranslate && (
              <Card className="border-blue-500/20 bg-card/60">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Languages className="h-4 w-4 text-blue-400" />Transcript Translation
                  </CardTitle>
                  <CardDescription>
                    Translate your captured speech to another language using a free public API.
                    Works best with shorter transcripts (first 500 characters used).
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">Target Language</p>
                    <LanguageCombobox value={targetLang} onChange={setTargetLang} />
                  </div>
                  <Button
                    onClick={handleTranslate}
                    disabled={isTranslating || !transcript.trim()}
                    className="gap-2"
                    data-testid="button-translate"
                  >
                    {isTranslating
                      ? <><Loader2 className="h-4 w-4 animate-spin" />Translating…</>
                      : <><Languages className="h-4 w-4" />Translate to {targetLangObj.label}</>
                    }
                  </Button>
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

            <div className="flex justify-end">
              <Button onClick={handleDownload} variant="outline" className="gap-2" data-testid="button-download-transcript">
                <Download className="h-4 w-4" />Save Transcript
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
