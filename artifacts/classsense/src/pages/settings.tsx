import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  Settings as SettingsIcon, Moon, Sun, Palette, Type, AlignLeft,
  Ruler, MoveDiagonal, User, Mail, Phone, School, Home,
  Save, CheckCircle2, LogOut, Headphones, GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/contexts/auth-context";

type SettingsTab = "accessibility" | "account";

interface AccessibilityProfile {
  id: string;
  label: string;
  desc: string;
  icon: string;
  settings: Partial<{
    darkMode: boolean;
    highContrast: boolean;
    colorFilter: string;
    dyslexiaFont: boolean;
    fontSize: number[];
    letterSpacing: number[];
    readingRuler: boolean;
    reduceMotion: boolean;
  }>;
}

const PROFILES: AccessibilityProfile[] = [
  {
    id: "default",
    label: "Default",
    desc: "Standard settings — no modifications",
    icon: "☀️",
    settings: {
      darkMode: false, highContrast: false, colorFilter: "none",
      dyslexiaFont: false, fontSize: [16], letterSpacing: [0],
      readingRuler: false, reduceMotion: false,
    },
  },
  {
    id: "hearing",
    label: "Hearing Optimized",
    desc: "High contrast, large text — ideal for students with hearing impairments who rely on visual cues",
    icon: "🎧",
    settings: { highContrast: true, fontSize: [18], readingRuler: true },
  },
  {
    id: "vision",
    label: "Low Vision",
    desc: "Maximum contrast, largest font, warm tint for reduced eye strain",
    icon: "👁️",
    settings: { highContrast: true, colorFilter: "warm", fontSize: [22], letterSpacing: [0.05], readingRuler: true },
  },
  {
    id: "dyslexia",
    label: "Dyslexia Friendly",
    desc: "OpenDyslexic font, wide letter spacing, and a reading ruler",
    icon: "📖",
    settings: { dyslexiaFont: true, letterSpacing: [0.1], readingRuler: true, fontSize: [18] },
  },
  {
    id: "adhd",
    label: "Focus Mode",
    desc: "Reduced motion, minimal visuals, reading ruler — for students with ADHD or cognitive differences",
    icon: "🧠",
    settings: { reduceMotion: true, readingRuler: true },
  },
];

const COLOR_FILTERS = [
  { id: "none",    label: "None",    cls: "bg-transparent border-border" },
  { id: "warm",    label: "Warm",    cls: "bg-amber-400/30 border-amber-400" },
  { id: "cool",    label: "Cool",    cls: "bg-blue-400/30 border-blue-400" },
  { id: "green",   label: "Green",   cls: "bg-green-400/30 border-green-400" },
  { id: "grayscale", label: "Gray",  cls: "bg-gray-400/30 border-gray-400" },
];

const CAPTION_LANGS = [
  { id: "en-US", flag: "🇺🇸", label: "English" },
  { id: "es-ES", flag: "🇪🇸", label: "Spanish" },
  { id: "fr-FR", flag: "🇫🇷", label: "French"  },
  { id: "de-DE", flag: "🇩🇪", label: "German"  },
  { id: "zh-CN", flag: "🇨🇳", label: "Chinese" },
  { id: "ja-JP", flag: "🇯🇵", label: "Japanese"},
];

const DEFAULT_TOOLS = [
  { id: "hearing",   label: "Hearing",    desc: "Live captions & ASL",  icon: "🎧", color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500"   },
  { id: "vision",    label: "Vision",     desc: "Read-aloud & filters", icon: "👁️", color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500" },
  { id: "cognitive", label: "Focus",      desc: "Timer & tracker",      icon: "🧠", color: "text-green-400",  bg: "bg-green-500/10",  border: "border-green-500"  },
  { id: "none",      label: "No default", desc: "Show tool selector",   icon: "➕", color: "text-muted-foreground", bg: "bg-muted/30", border: "border-border"     },
];

const METER_LEVELS = [
  { id: "low",    label: "Low",    desc: "Rises slowly — fewer alerts" },
  { id: "medium", label: "Medium", desc: "Balanced sensitivity"        },
  { id: "high",   label: "High",   desc: "Very responsive to signals"  },
];

const landingOptions = [
  { id: "/",        label: "Home",           icon: <Home className="h-3.5 w-3.5" /> },
  { id: "/hearing", label: "Hearing",        icon: <Headphones className="h-3.5 w-3.5" /> },
  { id: "/student", label: "Student View",   icon: <span>🎒</span> },
  { id: "/teacher", label: "Teacher View",   icon: <GraduationCap className="h-3.5 w-3.5" /> },
  { id: "/preview", label: "Live Preview",   icon: <span>⭐</span> },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { user, logout }    = useAuth();
  const [, navigate]        = useLocation();

  const [activeTab, setActiveTab] = useState<SettingsTab>("accessibility");

  const [highContrast,  setHighContrast]  = useState(() => document.documentElement.classList.contains("high-contrast"));
  const [colorFilter,   setColorFilter]   = useState(() => localStorage.getItem("classsense-color-filter") ?? "none");
  const [dyslexiaFont,  setDyslexiaFont]  = useState(() => document.documentElement.classList.contains("dyslexia-font"));
  const [fontSize,      setFontSize]      = useState<number[]>(() => [Number(localStorage.getItem("classsense-font-size") ?? 16)]);
  const [letterSpacing, setLetterSpacing] = useState<number[]>(() => [Number(localStorage.getItem("classsense-letter-spacing") ?? 0)]);
  const [readingRuler,  setReadingRuler]  = useState(() => localStorage.getItem("classsense-reading-ruler") === "true");
  const [reduceMotion,  setReduceMotion]  = useState(() => document.documentElement.classList.contains("reduce-motion"));

  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName,  setLastName]  = useState(user?.lastName  ?? "");
  const [phone,     setPhone]     = useState(user?.phone     ?? "");
  const [school,    setSchool]    = useState(user?.school    ?? "");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [defaultLanding,      setDefaultLanding]      = useState(() => localStorage.getItem("classsense-pref-landing")       ?? "/");
  const [defaultTool,         setDefaultTool]         = useState(() => localStorage.getItem("classsense-pref-default-tool") ?? "hearing");
  const [captionLang,         setCaptionLang]         = useState(() => localStorage.getItem("classsense-pref-caption-lang") ?? "en-US");
  const [autoStartListening,  setAutoStartListening]  = useState(() => localStorage.getItem("classsense-pref-auto-listen")  === "true");
  const [signalSounds,        setSignalSounds]        = useState(() => localStorage.getItem("classsense-pref-signal-sounds") === "true");
  const [focusMode,           setFocusMode]           = useState(() => localStorage.getItem("classsense-pref-focus-mode")   === "true");

  const [classroomName,      setClassroomName]      = useState(() => localStorage.getItem("classsense-pref-classroom-name") ?? "");
  const [classroomNameSaved, setClassroomNameSaved] = useState(false);
  const [meterSensitivity,   setMeterSensitivity]   = useState(() => localStorage.getItem("classsense-pref-meter-sensitivity") ?? "medium");
  const [autoClearSignals,   setAutoClearSignals]   = useState(() => localStorage.getItem("classsense-pref-auto-clear")   === "true");
  const [teacherSignalSounds,setTeacherSignalSounds]= useState(() => localStorage.getItem("classsense-pref-teacher-sounds") === "true");
  const [autoOpenDashboard,  setAutoOpenDashboard]  = useState(() => localStorage.getItem("classsense-pref-auto-dashboard") === "true");
  const [compactCards,       setCompactCards]       = useState(() => localStorage.getItem("classsense-pref-compact-cards") === "true");

  useEffect(() => {
    setFirstName(user?.firstName ?? "");
    setLastName(user?.lastName   ?? "");
    setPhone(user?.phone         ?? "");
    setSchool(user?.school       ?? "");
  }, [user]);

  useEffect(() => {
    const stored = localStorage.getItem("classsense-a11y-settings");
    if (!stored) return;
    try {
      const s = JSON.parse(stored);
      if (s.highContrast  !== undefined) setHighContrast(s.highContrast);
      if (s.colorFilter   !== undefined) setColorFilter(s.colorFilter);
      if (s.dyslexiaFont  !== undefined) setDyslexiaFont(s.dyslexiaFont);
      if (s.fontSize      !== undefined) setFontSize([s.fontSize]);
      if (s.letterSpacing !== undefined) setLetterSpacing([s.letterSpacing]);
      if (s.readingRuler  !== undefined) setReadingRuler(s.readingRuler);
      if (s.reduceMotion  !== undefined) setReduceMotion(s.reduceMotion);
    } catch {}
  }, []);

  const applyAndSave = (patch: Record<string, unknown>) => {
    const stored = (() => { try { return JSON.parse(localStorage.getItem("classsense-a11y-settings") ?? "{}"); } catch { return {}; } })();
    localStorage.setItem("classsense-a11y-settings", JSON.stringify({ ...stored, ...patch }));
    window.dispatchEvent(new Event("classsense-settings-change"));
  };

  const handleDarkMode = (v: boolean) => {
    setTheme(v ? "dark" : "light");
    applyAndSave({ darkMode: v });
  };

  const handleHighContrast = (v: boolean) => {
    setHighContrast(v);
    document.documentElement.classList.toggle("high-contrast", v);
    applyAndSave({ highContrast: v });
  };

  const handleColorFilter = (id: string) => {
    setColorFilter(id);
    localStorage.setItem("classsense-color-filter", id);
    applyAndSave({ colorFilter: id });
  };

  const handleDyslexiaFont = (v: boolean) => {
    setDyslexiaFont(v);
    document.documentElement.classList.toggle("dyslexia-font", v);
    applyAndSave({ dyslexiaFont: v });
  };

  const handleFontSize = (v: number[]) => {
    setFontSize(v);
    document.documentElement.style.fontSize = `${v[0]}px`;
    localStorage.setItem("classsense-font-size", String(v[0]));
    applyAndSave({ fontSize: v[0] });
  };

  const handleLetterSpacing = (v: number[]) => {
    setLetterSpacing(v);
    document.documentElement.style.letterSpacing = `${v[0]}em`;
    localStorage.setItem("classsense-letter-spacing", String(v[0]));
    applyAndSave({ letterSpacing: v[0] });
  };

  const handleReadingRuler = (v: boolean) => {
    setReadingRuler(v);
    localStorage.setItem("classsense-reading-ruler", String(v));
    applyAndSave({ readingRuler: v });
  };

  const handleReduceMotion = (v: boolean) => {
    setReduceMotion(v);
    document.documentElement.classList.toggle("reduce-motion", v);
    applyAndSave({ reduceMotion: v });
  };

  const applyProfile = (profile: AccessibilityProfile) => {
    const s = profile.settings;
    if (s.darkMode       !== undefined) handleDarkMode(s.darkMode);
    if (s.highContrast   !== undefined) handleHighContrast(s.highContrast);
    if (s.colorFilter    !== undefined) handleColorFilter(s.colorFilter);
    if (s.dyslexiaFont   !== undefined) handleDyslexiaFont(s.dyslexiaFont);
    if (s.fontSize       !== undefined) handleFontSize(s.fontSize);
    if (s.letterSpacing  !== undefined) handleLetterSpacing(s.letterSpacing);
    if (s.readingRuler   !== undefined) handleReadingRuler(s.readingRuler);
    if (s.reduceMotion   !== undefined) handleReduceMotion(s.reduceMotion);
  };

  const handleSaveProfile = () => {
    if (!user) return;
    const updated = { ...user, firstName, lastName, phone, school, name: `${firstName} ${lastName}` };
    localStorage.setItem("classsense-user", JSON.stringify(updated));
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleDefaultLanding = (id: string) => {
    setDefaultLanding(id);
    localStorage.setItem("classsense-pref-landing", id);
  };

  const handleDefaultTool = (id: string) => {
    setDefaultTool(id);
    localStorage.setItem("classsense-pref-default-tool", id);
  };

  const handleCaptionLang = (id: string) => {
    setCaptionLang(id);
    localStorage.setItem("classsense-pref-caption-lang", id);
  };

  const handleAutoStartListening = (v: boolean) => {
    setAutoStartListening(v);
    localStorage.setItem("classsense-pref-auto-listen", String(v));
  };

  const handleSignalSounds = (v: boolean) => {
    setSignalSounds(v);
    localStorage.setItem("classsense-pref-signal-sounds", String(v));
  };

  const handleFocusMode = (v: boolean) => {
    setFocusMode(v);
    localStorage.setItem("classsense-pref-focus-mode", String(v));
  };

  const handleSaveClassroomName = () => {
    localStorage.setItem("classsense-pref-classroom-name", classroomName);
    setClassroomNameSaved(true);
    setTimeout(() => setClassroomNameSaved(false), 2000);
  };

  const handleMeterSensitivity = (id: string) => {
    setMeterSensitivity(id);
    localStorage.setItem("classsense-pref-meter-sensitivity", id);
  };

  const handleAutoClearSignals = (v: boolean) => {
    setAutoClearSignals(v);
    localStorage.setItem("classsense-pref-auto-clear", String(v));
  };

  const handleTeacherSignalSounds = (v: boolean) => {
    setTeacherSignalSounds(v);
    localStorage.setItem("classsense-pref-teacher-sounds", String(v));
  };

  const handleAutoOpenDashboard = (v: boolean) => {
    setAutoOpenDashboard(v);
    localStorage.setItem("classsense-pref-auto-dashboard", String(v));
  };

  const handleCompactCards = (v: boolean) => {
    setCompactCards(v);
    localStorage.setItem("classsense-pref-compact-cards", String(v));
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div className="w-full py-8 px-4 sm:px-6 animate-in fade-in">
      <div className="max-w-3xl mx-auto space-y-6">

        <div className="border-b pb-4">
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-primary/10 rounded-lg">
              <SettingsIcon className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-3xl font-bold">Settings</h1>
          </div>
          <p className="text-muted-foreground">Personalise your accessibility experience and account preferences.</p>
        </div>

        <div className="flex gap-1 bg-muted/40 rounded-xl p-1">
          {(["accessibility", "account"] as SettingsTab[]).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-semibold transition-all capitalize",
                activeTab === t ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {activeTab === "accessibility" && (
          <div className="space-y-6">

            <div className="space-y-3">
              <h2 className="font-semibold text-base">Quick Profiles</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROFILES.map(p => (
                  <button
                    key={p.id}
                    onClick={() => applyProfile(p)}
                    className="flex items-start gap-3 p-4 rounded-xl border bg-card/60 hover:bg-card hover:border-primary/40 text-left transition-all"
                  >
                    <span className="text-2xl shrink-0">{p.icon}</span>
                    <div>
                      <p className="font-semibold text-sm">{p.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{p.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-semibold text-base">Individual Settings</h2>

              <Card>
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="mt-1">
                      {theme === "dark" ? <Moon className="h-5 w-5 text-muted-foreground" /> : <Sun className="h-5 w-5 text-muted-foreground" />}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Dark Mode</h3>
                      <p className="text-sm text-muted-foreground">Switch between light and dark theme</p>
                    </div>
                  </div>
                  <Switch
                    checked={theme === "dark"}
                    onCheckedChange={handleDarkMode}
                    data-testid="switch-dark-mode"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="mt-1"><Palette className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">High Contrast</h3>
                      <p className="text-sm text-muted-foreground">Increase text and element contrast for readability</p>
                    </div>
                  </div>
                  <Switch checked={highContrast} onCheckedChange={handleHighContrast} data-testid="switch-high-contrast" />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-4">
                    <div className="mt-1"><Palette className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">Color Filter</h3>
                      <p className="text-sm text-muted-foreground">Apply a colour overlay to ease eye strain</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_FILTERS.map(f => (
                      <button
                        key={f.id}
                        onClick={() => handleColorFilter(f.id)}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium transition-all",
                          colorFilter === f.id ? "ring-2 ring-primary ring-offset-1" : "hover:border-primary/40"
                        )}
                      >
                        <div className={cn("h-4 w-4 rounded-full border", f.cls)} />
                        {f.label}
                        {colorFilter === f.id && <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="mt-1"><Type className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">Dyslexia-Friendly Font</h3>
                      <p className="text-sm text-muted-foreground">Use OpenDyslexic font for improved readability</p>
                    </div>
                  </div>
                  <Switch checked={dyslexiaFont} onCheckedChange={handleDyslexiaFont} data-testid="switch-dyslexia-font" />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="flex gap-4">
                    <div className="mt-1"><Type className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">Base Font Size</h3>
                      <p className="text-sm text-muted-foreground">Adjust text size globally ({fontSize[0]}px)</p>
                    </div>
                  </div>
                  <div className="w-full sm:w-48 space-y-2">
                    <Slider value={fontSize} onValueChange={handleFontSize} min={14} max={24} step={1} data-testid="slider-font-size" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>14px</span><span>16px</span><span>20px</span><span>24px</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="flex gap-4">
                    <div className="mt-1"><AlignLeft className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">Letter Spacing</h3>
                      <p className="text-sm text-muted-foreground">
                        Extra space between characters ({letterSpacing[0] === 0 ? "Default" : `+${(letterSpacing[0] * 100).toFixed(0)}%`})
                      </p>
                    </div>
                  </div>
                  <div className="w-full sm:w-48 space-y-2">
                    <Slider value={letterSpacing} onValueChange={handleLetterSpacing} min={0} max={0.15} step={0.01} />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Default</span><span>Wide</span><span>Wider</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="mt-1"><Ruler className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">Reading Ruler</h3>
                      <p className="text-sm text-muted-foreground">Follows your cursor to highlight the current line</p>
                    </div>
                  </div>
                  <Switch checked={readingRuler} onCheckedChange={handleReadingRuler} />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="mt-1"><MoveDiagonal className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">Reduce Motion</h3>
                      <p className="text-sm text-muted-foreground">Disable animations and transitions</p>
                    </div>
                  </div>
                  <Switch checked={reduceMotion} onCheckedChange={handleReduceMotion} data-testid="switch-reduce-motion" />
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "account" && (
          <div className="space-y-8">

            <div className="space-y-4">
              <h2 className="font-semibold text-base flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />Profile Information
              </h2>

              {!user ? (
                <Card>
                  <CardContent className="p-6 text-center space-y-3">
                    <p className="text-muted-foreground text-sm">You're not logged in. Sign up or log in to save your profile and preferences.</p>
                    <div className="flex justify-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate("/login")}>Log In</Button>
                      <Button size="sm" onClick={() => navigate("/login")}>Sign Up</Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center gap-3 pb-4 border-b border-border/50">
                      <div className={cn(
                        "h-12 w-12 rounded-full flex items-center justify-center text-lg font-bold",
                        user.role === "teacher" ? "bg-indigo-500/10 text-indigo-400" : "bg-primary/10 text-primary"
                      )}>
                        {user.firstName[0]}{user.lastName[0]}
                      </div>
                      <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" />{user.email}
                        </p>
                        <Badge variant="outline" className={cn(
                          "text-[10px] px-1.5 py-0 mt-1 h-4 border-0 font-medium",
                          user.role === "teacher" ? "text-indigo-400 bg-indigo-500/10" : "text-primary bg-primary/10"
                        )}>
                          {user.role === "teacher" ? "Teacher" : "Student"}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="firstName" className="text-xs text-muted-foreground uppercase tracking-wide">First Name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input id="firstName" value={firstName} onChange={e => setFirstName(e.target.value)} className="pl-9" placeholder="First name" />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="lastName" className="text-xs text-muted-foreground uppercase tracking-wide">Last Name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input id="lastName" value={lastName} onChange={e => setLastName(e.target.value)} className="pl-9" placeholder="Last name" />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="school" className="text-xs text-muted-foreground uppercase tracking-wide">School</Label>
                        <div className="relative">
                          <School className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input id="school" value={school} onChange={e => setSchool(e.target.value)} className="pl-9" placeholder="School name" />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="phone" className="text-xs text-muted-foreground uppercase tracking-wide">Phone (optional)</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input id="phone" value={phone} onChange={e => setPhone(e.target.value)} className="pl-9" placeholder="(optional)" />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <Button onClick={handleSaveProfile} className="gap-2">
                        {saveSuccess ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                        {saveSuccess ? "Saved!" : "Save Changes"}
                      </Button>
                      {saveSuccess && <p className="text-sm text-green-500 animate-in fade-in">Profile updated successfully</p>}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <h2 className="font-semibold text-base flex items-center gap-2">
                  <Home className="h-4 w-4 text-muted-foreground" />Default Landing Page
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">Where ClassSense takes you after you log in.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {landingOptions.map(l => (
                  <button
                    key={l.id}
                    onClick={() => handleDefaultLanding(l.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all",
                      defaultLanding === l.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border/50 bg-card/50 text-muted-foreground hover:border-border hover:bg-card"
                    )}
                  >
                    {l.icon}{l.label}
                    {defaultLanding === l.id && <CheckCircle2 className="h-3.5 w-3.5 ml-1" />}
                  </button>
                ))}
              </div>
            </div>

            {(!user || user.role === "student") && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-1 border-b border-border/40">
                  <Headphones className="h-4 w-4 text-blue-400" />
                  <h2 className="font-semibold text-base">Student Preferences</h2>
                  <Badge className="text-[10px] px-1.5 py-0 h-4 bg-blue-500/10 text-blue-400 border-0">Student only</Badge>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-sm">Default Accessibility Tool</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Opens automatically when you enter Student View.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {DEFAULT_TOOLS.map(tool => (
                      <button
                        key={tool.id}
                        onClick={() => handleDefaultTool(tool.id)}
                        className={cn(
                          "flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all",
                          defaultTool === tool.id
                            ? cn(tool.border, tool.bg, tool.color)
                            : "border-border/50 bg-card/50 text-muted-foreground hover:bg-card hover:border-border"
                        )}
                      >
                        <div className={cn("p-2 rounded-lg shrink-0", defaultTool === tool.id ? cn(tool.bg, tool.color) : "bg-muted/50")}>
                          {tool.icon}
                        </div>
                        <div className="min-w-0">
                          <p className={cn("font-semibold text-sm", defaultTool === tool.id ? tool.color : "text-foreground")}>{tool.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{tool.desc}</p>
                        </div>
                        {defaultTool === tool.id && <CheckCircle2 className={cn("h-4 w-4 ml-auto shrink-0", tool.color)} />}
                      </button>
                    ))}
                  </div>
                </div>

                <Card>
                  <CardContent className="p-5 space-y-3">
                    <div>
                      <h3 className="font-semibold">Caption Language</h3>
                      <p className="text-sm text-muted-foreground">Default language for live speech captions.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {CAPTION_LANGS.map(lang => (
                        <button
                          key={lang.id}
                          onClick={() => handleCaptionLang(lang.id)}
                          className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-all",
                            captionLang === lang.id
                              ? "border-blue-500 bg-blue-500/10 text-blue-400"
                              : "border-border/50 text-muted-foreground hover:border-border hover:bg-muted/30"
                          )}
                        >
                          <span>{lang.flag}</span>{lang.label}
                          {captionLang === lang.id && <CheckCircle2 className="h-3 w-3 ml-0.5" />}
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-5 divide-y divide-border/40">
                    <div className="flex items-center justify-between py-3 first:pt-0">
                      <div>
                        <h3 className="font-semibold text-sm">Auto-start Listening</h3>
                        <p className="text-xs text-muted-foreground">Microphone activates automatically when you open Hearing Support</p>
                      </div>
                      <Switch checked={autoStartListening} onCheckedChange={handleAutoStartListening} />
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <div>
                        <h3 className="font-semibold text-sm">Signal Feedback Sounds</h3>
                        <p className="text-xs text-muted-foreground">Play a soft ping when your signal is sent to the teacher</p>
                      </div>
                      <Switch checked={signalSounds} onCheckedChange={handleSignalSounds} />
                    </div>
                    <div className="flex items-center justify-between py-3 last:pb-0">
                      <div>
                        <h3 className="font-semibold text-sm">Focus Mode by Default</h3>
                        <p className="text-xs text-muted-foreground">Hide non-essential UI elements for a distraction-free view</p>
                      </div>
                      <Switch checked={focusMode} onCheckedChange={handleFocusMode} />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {user?.role === "teacher" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-1 border-b border-border/40">
                  <GraduationCap className="h-4 w-4 text-indigo-400" />
                  <h2 className="font-semibold text-base">Teacher Preferences</h2>
                  <Badge className="text-[10px] px-1.5 py-0 h-4 bg-indigo-500/10 text-indigo-400 border-0">Teacher only</Badge>
                </div>

                <Card>
                  <CardContent className="p-5 space-y-3">
                    <div>
                      <h3 className="font-semibold">Classroom Display Name</h3>
                      <p className="text-sm text-muted-foreground">Shown at the top of your teacher dashboard instead of your name.</p>
                    </div>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <School className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          value={classroomName}
                          onChange={e => setClassroomName(e.target.value)}
                          className="pl-9"
                          placeholder="e.g. Ms. Johnson — Room 204"
                          onKeyDown={e => e.key === "Enter" && handleSaveClassroomName()}
                        />
                      </div>
                      <Button onClick={handleSaveClassroomName} variant="secondary" className="gap-1.5 shrink-0">
                        {classroomNameSaved ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Save className="h-4 w-4" />}
                        {classroomNameSaved ? "Saved" : "Save"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-5 space-y-3">
                    <div>
                      <h3 className="font-semibold">Confusion Meter Sensitivity</h3>
                      <p className="text-sm text-muted-foreground">Controls how quickly the confusion meter rises when students send confused signals.</p>
                    </div>
                    <div className="flex gap-2">
                      {METER_LEVELS.map(level => (
                        <button
                          key={level.id}
                          onClick={() => handleMeterSensitivity(level.id)}
                          className={cn(
                            "flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-sm font-medium transition-all",
                            meterSensitivity === level.id
                              ? "border-indigo-500 bg-indigo-500/10 text-indigo-400"
                              : "border-border/50 text-muted-foreground hover:border-border hover:bg-muted/20"
                          )}
                        >
                          <span className="font-semibold">{level.label}</span>
                          <span className="text-[10px] text-center leading-tight text-muted-foreground">{level.desc}</span>
                          {meterSensitivity === level.id && <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />}
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-5 divide-y divide-border/40">
                    <div className="flex items-center justify-between py-3 first:pt-0">
                      <div>
                        <h3 className="font-semibold text-sm">Auto-clear Student Signals</h3>
                        <p className="text-xs text-muted-foreground">Signals from students clear automatically after 30 seconds</p>
                      </div>
                      <Switch checked={autoClearSignals} onCheckedChange={handleAutoClearSignals} />
                    </div>
                    <div className="flex items-center justify-between py-3 last:pb-0">
                      <div>
                        <h3 className="font-semibold text-sm">Signal Alert Sounds</h3>
                        <p className="text-xs text-muted-foreground">Play a sound when a student sends a signal to you</p>
                      </div>
                      <Switch checked={teacherSignalSounds} onCheckedChange={handleTeacherSignalSounds} />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="space-y-4">
              <h2 className="font-semibold text-base flex items-center gap-2">
                <SettingsIcon className="h-4 w-4 text-muted-foreground" />App Behavior
              </h2>
              <Card>
                <CardContent className="p-5 divide-y divide-border/40">
                  <div className="flex items-center justify-between py-3 first:pt-0">
                    <div>
                      <h3 className="font-semibold text-sm">Auto-open Dashboard Panel</h3>
                      <p className="text-xs text-muted-foreground">Show calendar &amp; planner by default when you open your view</p>
                    </div>
                    <Switch checked={autoOpenDashboard} onCheckedChange={handleAutoOpenDashboard} />
                  </div>
                  <div className="flex items-center justify-between py-3 last:pb-0">
                    <div>
                      <h3 className="font-semibold text-sm">Compact Tool Cards</h3>
                      <p className="text-xs text-muted-foreground">Use a smaller, denser layout for tool selector cards</p>
                    </div>
                    <Switch checked={compactCards} onCheckedChange={handleCompactCards} />
                  </div>
                </CardContent>
              </Card>
            </div>

            {user && (
              <div className="pt-2 border-t border-border/50">
                <Button variant="outline" className="gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />Sign Out
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
