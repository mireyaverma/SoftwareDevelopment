import { useState, useCallback } from "react";
import {
  Mic, Download, Languages, Globe, Check, ChevronsUpDown,
  Focus, X, ClipboardList, Copy, CheckCheck,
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
import { SpeechTranscription, SmartNote } from "@/components/speech-transcription";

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

// ── Class Recap ──────────────────────────────────────────────────────────────
interface RecapSection {
  emoji: string;
  title: string;
  items: string[];
  badgeClass: string;
}

function buildRecap(notes: SmartNote[], transcript: string): RecapSection[] {
  const byCategory = (cat: string) => notes.filter(n => n.category === cat).map(n => n.text);
  return [
    { emoji: "📋", title: "Assignments", items: byCategory("Assignment"), badgeClass: "text-blue-400" },
    { emoji: "📝", title: "Tests & Assessments", items: byCategory("Assessment"), badgeClass: "text-rose-400" },
    { emoji: "⏰", title: "Deadlines", items: byCategory("Deadline"), badgeClass: "text-orange-400" },
    { emoji: "📖", title: "Review Topics", items: byCategory("Review"), badgeClass: "text-purple-400" },
    { emoji: "⭐", title: "Important Notes", items: byCategory("Important"), badgeClass: "text-amber-400" },
  ];
}

function recapToText(sections: RecapSection[], transcript: string): string {
  const lines = ["📚 CLASS RECAP", "─".repeat(32), ""];
  for (const s of sections) {
    lines.push(`${s.emoji} ${s.title.toUpperCase()}`);
    if (s.items.length === 0) {
      lines.push("  • None mentioned");
    } else {
      s.items.forEach(item => lines.push(`  • ${item}`));
    }
    lines.push("");
  }
  lines.push("─".repeat(32));
  lines.push(`Generated: ${new Date().toLocaleString()}`);
  return lines.join("\n");
}

export default function HearingSupport() {
  const [transcript, setTranscript] = useState("");
  const [notes, setNotes] = useState<SmartNote[]>([]);
  const [inputLang, setInputLang] = useState("en-US");
  const [targetLang, setTargetLang] = useState("es");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const [copied, setCopied] = useState(false);

  const inputLangObj = INPUT_LANGUAGES.find(l => l.value === inputLang) ?? INPUT_LANGUAGES[0];
  const targetLangObj = TARGET_LANGUAGES.find(l => l.code === targetLang) ?? TARGET_LANGUAGES[0];

  const handleTranscriptChange = useCallback((text: string) => setTranscript(text), []);
  const handleNotesChange = useCallback((n: SmartNote[]) => setNotes(n), []);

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
    const blob = new Blob([lines.join("")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "classsense-transcript.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyRecap = () => {
    const sections = buildRecap(notes, transcript);
    navigator.clipboard.writeText(recapToText(sections, transcript)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownloadRecap = () => {
    const sections = buildRecap(notes, transcript);
    const text = recapToText(sections, transcript);
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "classsense-recap.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const recapSections = buildRecap(notes, transcript);
  const totalRecapItems = recapSections.reduce((s, r) => s + r.items.length, 0);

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
              Real-time speech-to-text captions with smart notes and translation
            </p>
          </div>

          {/* Focus Mode toggle */}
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

        {/* Live captions component */}
        <SpeechTranscription
          recognitionLang={inputLang}
          onTranscriptChange={handleTranscriptChange}
          onNotesChange={handleNotesChange}
          focusMode={focusMode}
        />

        {/* Hidden in focus mode: language settings, translation, recap, download */}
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
                      value={inputLang}
                      onChange={setInputLang}
                      options={INPUT_LANGUAGES}
                      placeholder="Search speaking language..."
                      data-testid="select-input-language"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 flex-1 min-w-[200px]">
                    <label className="text-sm font-medium text-muted-foreground">Translate to</label>
                    <LanguageCombobox
                      value={targetLang}
                      onChange={setTargetLang}
                      options={TARGET_LANGUAGES}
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

            {/* Class Recap */}
            <Card className="border-primary/20 bg-card/60 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <ClipboardList className="h-5 w-5 text-primary" />
                      AI Class Recap
                    </CardTitle>
                    <CardDescription>
                      Structured end-of-session summary — assignments, tests, deadlines, and review topics.
                    </CardDescription>
                  </div>
                  <Button
                    variant={showRecap ? "default" : "outline"}
                    className="shrink-0 gap-2"
                    disabled={notes.length === 0}
                    onClick={() => setShowRecap(v => !v)}
                  >
                    <ClipboardList className="h-4 w-4" />
                    {showRecap ? "Hide Recap" : "Generate Recap"}
                  </Button>
                </div>
              </CardHeader>

              {showRecap && (
                <CardContent className="pt-0">
                  <div className="bg-muted/30 rounded-xl p-5 space-y-5 border border-border/40">
                    {recapSections.map((section, si) => (
                      <div key={si}>
                        <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 flex items-center gap-2 ${section.badgeClass}`}>
                          <span>{section.emoji}</span> {section.title}
                          <Badge variant="secondary" className="text-xs tabular-nums font-normal ml-auto normal-case tracking-normal">
                            {section.items.length}
                          </Badge>
                        </h3>
                        {section.items.length > 0 ? (
                          <ul className="space-y-1.5 ml-1">
                            {section.items.map((item, ii) => (
                              <li key={ii} className="flex items-start gap-2 text-sm text-card-foreground">
                                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-muted-foreground shrink-0" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-muted-foreground ml-1 italic">None captured</p>
                        )}
                      </div>
                    ))}

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-border/40">
                      <Button size="sm" variant="outline" className="gap-2" onClick={handleCopyRecap}>
                        {copied ? <CheckCheck className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                        {copied ? "Copied!" : "Copy"}
                      </Button>
                      <Button size="sm" variant="outline" className="gap-2" onClick={handleDownloadRecap}>
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                      <p className="text-xs text-muted-foreground self-center ml-auto">
                        {totalRecapItems} item{totalRecapItems !== 1 ? "s" : ""} captured
                      </p>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Save transcript button */}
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
