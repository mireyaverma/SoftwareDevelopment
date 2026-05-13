import { useState, useEffect } from "react";
import {
  Settings as SettingsIcon, Moon, Sun, Type, MoveDiagonal, Eye,
  Headphones, Brain, Sparkles, AlignLeft, Ruler, Palette,
  User, School, Phone, Mail, Save, LogOut, Headphones as HeadphonesIcon,
  CheckCircle2, Home, GraduationCap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";

// ── Types ─────────────────────────────────────────────────────────────────
type TabId = "accessibility" | "account";
type DefaultTool = "hearing" | "vision" | "cognitive" | "none";
type DefaultLanding = "/" | "/student" | "/teacher";
type CaptionLang = "en-US" | "es-ES" | "fr-FR" | "zh-CN" | "hi-IN" | "ar-SA";
type MeterSensitivity = "low" | "medium" | "high";

// ── Accessibility profiles ─────────────────────────────────────────────────
const PROFILES = [
  {
    id: "hearing",
    icon: <Headphones className="h-5 w-5" />,
    label: "Hearing Support",
    description: "High-contrast captions, large text",
    color: "border-blue-500/40 bg-blue-500/5 hover:bg-blue-500/10",
    activeColor: "border-blue-500 bg-blue-500/15",
    settings: { highContrast: true, dyslexiaFont: false, reduceMotion: false, fontSize: 18, letterSpacing: 0, colorFilter: "normal", readingRuler: false },
  },
  {
    id: "vision",
    icon: <Eye className="h-5 w-5" />,
    label: "Vision Support",
    description: "Large text, dyslexia-friendly font",
    color: "border-purple-500/40 bg-purple-500/5 hover:bg-purple-500/10",
    activeColor: "border-purple-500 bg-purple-500/15",
    settings: { highContrast: false, dyslexiaFont: true, reduceMotion: false, fontSize: 20, letterSpacing: 0.04, colorFilter: "normal", readingRuler: true },
  },
  {
    id: "adhd",
    icon: <Brain className="h-5 w-5" />,
    label: "ADHD / Focus",
    description: "Reduced motion, minimal distractions",
    color: "border-green-500/40 bg-green-500/5 hover:bg-green-500/10",
    activeColor: "border-green-500 bg-green-500/15",
    settings: { highContrast: false, dyslexiaFont: false, reduceMotion: true, fontSize: 16, letterSpacing: 0, colorFilter: "low-blue", readingRuler: true },
  },
];

const COLOR_FILTERS = [
  { id: "normal",    label: "Normal",        preview: "bg-background border border-border" },
  { id: "sepia",     label: "Warm/Sepia",    preview: "bg-amber-100 dark:bg-amber-900/40 border border-amber-500/40" },
  { id: "low-blue",  label: "Low Blue",      preview: "bg-orange-100 dark:bg-orange-900/30 border border-orange-500/40" },
  { id: "contrast",  label: "High Contrast", preview: "bg-black border border-white/40" },
];

function applyColorFilter(id: string) {
  const filters: Record<string, string> = {
    normal:    "",
    sepia:     "sepia(0.35) saturate(0.9) brightness(1.02)",
    "low-blue":"hue-rotate(-15deg) saturate(0.85) brightness(1.05)",
    contrast:  "contrast(1.4) saturate(1.2)",
  };
  document.body.style.filter = filters[id] ?? "";
  localStorage.setItem("classsense-color-filter", id);
}

function applyLetterSpacing(val: number) {
  document.documentElement.style.setProperty("--ls", `${val}em`);
  localStorage.setItem("classsense-letter-spacing", val.toString());
}

function applyReadingRuler(val: boolean) {
  localStorage.setItem("classsense-reading-ruler", val.toString());
  window.dispatchEvent(new CustomEvent("classsense-settings-change"));
}

// ── Default tool config ────────────────────────────────────────────────────
const DEFAULT_TOOLS: { id: DefaultTool; label: string; desc: string; icon: React.ReactNode; color: string; border: string; bg: string }[] = [
  { id: "none",      label: "No default",       desc: "Always show the tool selector",            icon: <SettingsIcon className="h-5 w-5" />, color: "text-muted-foreground", border: "border-border/60",    bg: "bg-muted/20" },
  { id: "hearing",   label: "Hearing Support",  desc: "Open captions & alerts automatically",     icon: <HeadphonesIcon className="h-5 w-5" />, color: "text-blue-400",   border: "border-blue-500",   bg: "bg-blue-500/10" },
  { id: "vision",    label: "Vision Support",   desc: "Open text-to-speech tools automatically",  icon: <Eye className="h-5 w-5" />,            color: "text-purple-400", border: "border-purple-500", bg: "bg-purple-500/10" },
  { id: "cognitive", label: "Focus Tools",      desc: "Open Pomodoro timer & focus mode automatically", icon: <Brain className="h-5 w-5" />,      color: "text-green-400",  border: "border-green-500",  bg: "bg-green-500/10" },
];

const STUDENT_LANDINGS: { id: DefaultLanding; label: string; icon: React.ReactNode }[] = [
  { id: "/",        label: "Home",         icon: <Home className="h-4 w-4" /> },
  { id: "/student", label: "Student View", icon: <HeadphonesIcon className="h-4 w-4" /> },
];
const TEACHER_LANDINGS: { id: DefaultLanding; label: string; icon: React.ReactNode }[] = [
  { id: "/",        label: "Home",         icon: <Home className="h-4 w-4" /> },
  { id: "/teacher", label: "Teacher View", icon: <GraduationCap className="h-4 w-4" /> },
];

const CAPTION_LANGS: { id: CaptionLang; label: string; flag: string }[] = [
  { id: "en-US", label: "English (US)",    flag: "🇺🇸" },
  { id: "es-ES", label: "Spanish",         flag: "🇪🇸" },
  { id: "fr-FR", label: "French",          flag: "🇫🇷" },
  { id: "zh-CN", label: "Mandarin",        flag: "🇨🇳" },
  { id: "hi-IN", label: "Hindi",           flag: "🇮🇳" },
  { id: "ar-SA", label: "Arabic",          flag: "🇸🇦" },
];

const METER_LEVELS: { id: MeterSensitivity; label: string; desc: string }[] = [
  { id: "low",    label: "Low",    desc: "Trigger only when most students are confused" },
  { id: "medium", label: "Medium", desc: "Balanced — recommended default" },
  { id: "high",   label: "High",   desc: "Alert on even a few confused signals" },
];

// ── Main component ─────────────────────────────────────────────────────────
export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { user, updateProfile, logout } = useAuth();
  const [, navigate] = useLocation();

  // Tab
  const [activeTab, setActiveTab] = useState<TabId>("accessibility");

  // Accessibility state
  const [highContrast, setHighContrast] = useState(false);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [fontSize, setFontSize] = useState([16]);
  const [letterSpacing, setLetterSpacing] = useState([0]);
  const [colorFilter, setColorFilter] = useState("normal");
  const [readingRuler, setReadingRuler] = useState(false);
  const [activeProfile, setActiveProfile] = useState<string | null>(null);

  // Account / preferences state
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName]   = useState(user?.lastName ?? "");
  const [phone, setPhone]         = useState(user?.phone ?? "");
  const [school, setSchool]       = useState(user?.school ?? "");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [defaultTool, setDefaultTool]       = useState<DefaultTool>(() =>
    (localStorage.getItem("classsense-pref-default-tool") as DefaultTool) ?? "none"
  );
  const [defaultLanding, setDefaultLanding] = useState<DefaultLanding>(() =>
    (localStorage.getItem("classsense-pref-landing") as DefaultLanding) ?? "/"
  );
  const [autoOpenDashboard, setAutoOpenDashboard] = useState(() =>
    localStorage.getItem("classsense-pref-auto-dashboard") !== "false"
  );
  const [compactCards, setCompactCards] = useState(() =>
    localStorage.getItem("classsense-pref-compact") === "true"
  );

  // Student-specific prefs
  const [captionLang, setCaptionLang] = useState<CaptionLang>(() =>
    (localStorage.getItem("classsense-pref-caption-lang") as CaptionLang) ?? "en-US"
  );
  const [autoStartListening, setAutoStartListening] = useState(() =>
    localStorage.getItem("classsense-pref-auto-listen") === "true"
  );
  const [signalSounds, setSignalSounds] = useState(() =>
    localStorage.getItem("classsense-pref-signal-sounds") !== "false"
  );
  const [focusMode, setFocusMode] = useState(() =>
    localStorage.getItem("classsense-pref-focus-mode") === "true"
  );

  // Teacher-specific prefs
  const [classroomName, setClassroomName] = useState(() =>
    localStorage.getItem("classsense-pref-classroom-name") ?? ""
  );
  const [classroomNameSaved, setClassroomNameSaved] = useState(false);
  const [meterSensitivity, setMeterSensitivity] = useState<MeterSensitivity>(() =>
    (localStorage.getItem("classsense-pref-meter-sensitivity") as MeterSensitivity) ?? "medium"
  );
  const [autoClearSignals, setAutoClearSignals] = useState(() =>
    localStorage.getItem("classsense-pref-auto-clear") !== "false"
  );
  const [teacherSignalSounds, setTeacherSignalSounds] = useState(() =>
    localStorage.getItem("classsense-pref-teacher-sounds") !== "false"
  );

  // Sync profile fields when user changes
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setPhone(user.phone ?? "");
      setSchool(user.school ?? "");
    }
  }, [user]);

  // Load accessibility settings
  useEffect(() => {
    setHighContrast(document.documentElement.classList.contains("high-contrast"));
    setDyslexiaFont(document.documentElement.classList.contains("dyslexia-font"));
    setReduceMotion(document.documentElement.classList.contains("reduce-motion"));
    const storedSize = localStorage.getItem("app-font-size");
    if (storedSize) { const s = parseInt(storedSize, 10); setFontSize([s]); document.documentElement.style.fontSize = `${s}px`; }
    const storedLS = localStorage.getItem("classsense-letter-spacing");
    if (storedLS) { const ls = parseFloat(storedLS); setLetterSpacing([ls]); applyLetterSpacing(ls); }
    const storedCF = localStorage.getItem("classsense-color-filter") ?? "normal";
    setColorFilter(storedCF); applyColorFilter(storedCF);
    setReadingRuler(localStorage.getItem("classsense-reading-ruler") === "true");
  }, []);

  // ── Accessibility handlers ─────────────────────────────────────────────
  const toggleClass = (cls: string, active: boolean) => document.documentElement.classList.toggle(cls, active);

  const handleHighContrast = (val: boolean) => { setHighContrast(val); toggleClass("high-contrast", val); setActiveProfile(null); };
  const handleDyslexiaFont = (val: boolean) => { setDyslexiaFont(val); toggleClass("dyslexia-font", val); setActiveProfile(null); };
  const handleReduceMotion = (val: boolean) => { setReduceMotion(val); toggleClass("reduce-motion", val); setActiveProfile(null); };
  const handleFontSize = (val: number[]) => { setFontSize(val); document.documentElement.style.fontSize = `${val[0]}px`; localStorage.setItem("app-font-size", val[0].toString()); setActiveProfile(null); };
  const handleLetterSpacing = (val: number[]) => { setLetterSpacing(val); applyLetterSpacing(val[0]); setActiveProfile(null); };
  const handleColorFilter = (id: string) => { setColorFilter(id); applyColorFilter(id); setActiveProfile(null); };
  const handleReadingRuler = (val: boolean) => { setReadingRuler(val); applyReadingRuler(val); setActiveProfile(null); };

  const resetToDefaults = () => {
    setHighContrast(false); toggleClass("high-contrast", false);
    setDyslexiaFont(false); toggleClass("dyslexia-font", false);
    setReduceMotion(false); toggleClass("reduce-motion", false);
    setFontSize([16]); document.documentElement.style.fontSize = "16px"; localStorage.setItem("app-font-size", "16");
    setLetterSpacing([0]); applyLetterSpacing(0);
    setColorFilter("normal"); applyColorFilter("normal");
    setReadingRuler(false); applyReadingRuler(false);
    setActiveProfile(null);
  };

  const applyProfile = (profile: typeof PROFILES[0]) => {
    if (activeProfile === profile.id) { resetToDefaults(); return; }
    const s = profile.settings;
    setHighContrast(s.highContrast); toggleClass("high-contrast", s.highContrast);
    setDyslexiaFont(s.dyslexiaFont); toggleClass("dyslexia-font", s.dyslexiaFont);
    setReduceMotion(s.reduceMotion); toggleClass("reduce-motion", s.reduceMotion);
    setFontSize([s.fontSize]); document.documentElement.style.fontSize = `${s.fontSize}px`; localStorage.setItem("app-font-size", s.fontSize.toString());
    setLetterSpacing([s.letterSpacing]); applyLetterSpacing(s.letterSpacing);
    setColorFilter(s.colorFilter); applyColorFilter(s.colorFilter);
    setReadingRuler(s.readingRuler); applyReadingRuler(s.readingRuler);
    setActiveProfile(profile.id);
  };

  // ── Account handlers ───────────────────────────────────────────────────
  const handleSaveProfile = () => {
    if (!user) return;
    updateProfile({ firstName: firstName.trim(), lastName: lastName.trim(), phone: phone.trim(), school: school.trim() });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleDefaultTool = (id: DefaultTool) => {
    setDefaultTool(id);
    localStorage.setItem("classsense-pref-default-tool", id);
  };

  const handleDefaultLanding = (id: DefaultLanding) => {
    setDefaultLanding(id);
    localStorage.setItem("classsense-pref-landing", id);
  };

  const handleAutoOpenDashboard = (val: boolean) => {
    setAutoOpenDashboard(val);
    localStorage.setItem("classsense-pref-auto-dashboard", val.toString());
  };

  const handleCompactCards = (val: boolean) => {
    setCompactCards(val);
    localStorage.setItem("classsense-pref-compact", val.toString());
    document.documentElement.classList.toggle("compact-cards", val);
  };

  // Student handlers
  const handleCaptionLang = (id: CaptionLang) => { setCaptionLang(id); localStorage.setItem("classsense-pref-caption-lang", id); };
  const handleAutoStartListening = (val: boolean) => { setAutoStartListening(val); localStorage.setItem("classsense-pref-auto-listen", val.toString()); };
  const handleSignalSounds = (val: boolean) => { setSignalSounds(val); localStorage.setItem("classsense-pref-signal-sounds", val.toString()); };
  const handleFocusMode = (val: boolean) => { setFocusMode(val); localStorage.setItem("classsense-pref-focus-mode", val.toString()); };

  // Teacher handlers
  const handleSaveClassroomName = () => {
    localStorage.setItem("classsense-pref-classroom-name", classroomName.trim());
    setClassroomNameSaved(true);
    setTimeout(() => setClassroomNameSaved(false), 2000);
  };
  const handleMeterSensitivity = (id: MeterSensitivity) => { setMeterSensitivity(id); localStorage.setItem("classsense-pref-meter-sensitivity", id); };
  const handleAutoClearSignals = (val: boolean) => { setAutoClearSignals(val); localStorage.setItem("classsense-pref-auto-clear", val.toString()); };
  const handleTeacherSignalSounds = (val: boolean) => { setTeacherSignalSounds(val); localStorage.setItem("classsense-pref-teacher-sounds", val.toString()); };

  const handleLogout = () => { logout(); navigate("/login"); };

  const landingOptions = user?.role === "teacher" ? TEACHER_LANDINGS : STUDENT_LANDINGS;

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="w-full py-8 px-4 sm:px-6 md:py-12">
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">

        {/* Header */}
        <div className="flex items-center gap-3 border-b pb-4">
          <div className="p-2 bg-primary/10 rounded-lg">
            <SettingsIcon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold" data-testid="page-title">Settings</h1>
            <p className="text-muted-foreground text-lg">Accessibility &amp; account preferences</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 bg-muted/40 p-1 rounded-xl w-fit">
          {([
            { id: "accessibility" as TabId, label: "Accessibility", icon: <Eye className="h-4 w-4" /> },
            { id: "account"       as TabId, label: "Account",       icon: <User className="h-4 w-4" /> },
          ] as const).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                activeTab === tab.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.icon}{tab.label}
            </button>
          ))}
        </div>

        {/* ══ ACCESSIBILITY TAB ══════════════════════════════════════════════ */}
        {activeTab === "accessibility" && (
          <div className="space-y-8">

            {/* Quick Profiles */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h2 className="font-semibold text-base">Quick Profiles</h2>
                <Badge variant="secondary" className="text-xs">One-tap setup</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Select a profile to instantly configure all settings for your accessibility needs.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PROFILES.map(profile => (
                  <button
                    key={profile.id}
                    onClick={() => applyProfile(profile)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center cursor-pointer ${
                      activeProfile === profile.id ? profile.activeColor : profile.color
                    }`}
                  >
                    <div className={activeProfile === profile.id ? "text-foreground" : "text-muted-foreground"}>{profile.icon}</div>
                    <div>
                      <p className={`text-sm font-semibold leading-tight ${activeProfile === profile.id ? "text-foreground" : "text-muted-foreground"}`}>{profile.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{profile.description}</p>
                    </div>
                    {activeProfile === profile.id && (
                      <Badge className="text-[10px] px-1.5 py-0 bg-foreground/10 text-foreground border-0">Active</Badge>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Individual settings */}
            <div className="space-y-4">
              <h2 className="font-semibold text-base flex items-center gap-2">
                <SettingsIcon className="h-4 w-4 text-muted-foreground" />Individual Settings
              </h2>

              {/* Dark Mode */}
              <Card>
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="mt-1">{theme === "dark" ? <Moon className="h-5 w-5 text-muted-foreground" /> : <Sun className="h-5 w-5 text-muted-foreground" />}</div>
                    <div>
                      <h3 className="font-semibold text-lg">Dark Mode</h3>
                      <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
                    </div>
                  </div>
                  <Switch checked={theme === "dark"} onCheckedChange={c => setTheme(c ? "dark" : "light")} data-testid="switch-dark-mode" />
                </CardContent>
              </Card>

              {/* High Contrast */}
              <Card>
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="mt-1"><Eye className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">High Contrast</h3>
                      <p className="text-sm text-muted-foreground">Increase global contrast and saturation</p>
                    </div>
                  </div>
                  <Switch checked={highContrast} onCheckedChange={handleHighContrast} data-testid="switch-global-contrast" />
                </CardContent>
              </Card>

              {/* Color Filter */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex gap-4 mb-4">
                    <div className="mt-1"><Palette className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">Color Filter</h3>
                      <p className="text-sm text-muted-foreground">Adjust screen tone to reduce eye strain</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {COLOR_FILTERS.map(f => (
                      <button
                        key={f.id}
                        onClick={() => handleColorFilter(f.id)}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-xs font-medium",
                          colorFilter === f.id ? "border-primary text-foreground" : "border-border/50 text-muted-foreground hover:border-border"
                        )}
                      >
                        <div className={cn("w-8 h-5 rounded-md", f.preview)} />
                        {f.label}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Dyslexia Font */}
              <Card>
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="mt-1"><Type className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <h3 className="font-semibold text-lg">Dyslexia-Friendly Font</h3>
                      <p className="text-sm text-muted-foreground">Applies an open, readable font with adjusted spacing</p>
                    </div>
                  </div>
                  <Switch checked={dyslexiaFont} onCheckedChange={handleDyslexiaFont} data-testid="switch-dyslexia-font" />
                </CardContent>
              </Card>

              {/* Font Size */}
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

              {/* Letter Spacing */}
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

              {/* Reading Ruler */}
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

              {/* Reduce Motion */}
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

        {/* ══ ACCOUNT TAB ════════════════════════════════════════════════════ */}
        {activeTab === "account" && (
          <div className="space-y-8">

            {/* ── Profile info ─────────────────────────────────────────── */}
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
                    {/* Avatar + role badge */}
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

                    {/* Editable fields */}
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

            {/* ── Default landing page ──────────────────────────────────── */}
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

            {/* ── STUDENT-SPECIFIC PREFERENCES ─────────────────────────── */}
            {(!user || user.role === "student") && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-1 border-b border-border/40">
                  <Headphones className="h-4 w-4 text-blue-400" />
                  <h2 className="font-semibold text-base">Student Preferences</h2>
                  <Badge className="text-[10px] px-1.5 py-0 h-4 bg-blue-500/10 text-blue-400 border-0">Student only</Badge>
                </div>

                {/* Default accessibility tool */}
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

                {/* Caption language */}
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

                {/* Hearing toggles */}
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

            {/* ── TEACHER-SPECIFIC PREFERENCES ─────────────────────────── */}
            {user?.role === "teacher" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-1 border-b border-border/40">
                  <GraduationCap className="h-4 w-4 text-indigo-400" />
                  <h2 className="font-semibold text-base">Teacher Preferences</h2>
                  <Badge className="text-[10px] px-1.5 py-0 h-4 bg-indigo-500/10 text-indigo-400 border-0">Teacher only</Badge>
                </div>

                {/* Classroom display name */}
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

                {/* Confusion meter sensitivity */}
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

                {/* Teacher toggles */}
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

            {/* ── General app behavior ──────────────────────────────────── */}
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

            {/* ── Sign out ──────────────────────────────────────────────── */}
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
