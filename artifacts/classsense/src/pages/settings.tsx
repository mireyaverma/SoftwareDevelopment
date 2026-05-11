import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Moon, Sun, Type, MoveDiagonal, Eye, Headphones, Brain, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/theme-provider";

const PROFILES = [
  {
    id: "hearing",
    icon: <Headphones className="h-5 w-5" />,
    label: "Hearing Support",
    description: "High-contrast captions, large text",
    color: "border-blue-500/40 bg-blue-500/5 hover:bg-blue-500/10",
    activeColor: "border-blue-500 bg-blue-500/15",
    settings: { highContrast: true, dyslexiaFont: false, reduceMotion: false, fontSize: 18 },
  },
  {
    id: "vision",
    icon: <Eye className="h-5 w-5" />,
    label: "Vision Support",
    description: "Large text, dyslexia-friendly font",
    color: "border-purple-500/40 bg-purple-500/5 hover:bg-purple-500/10",
    activeColor: "border-purple-500 bg-purple-500/15",
    settings: { highContrast: false, dyslexiaFont: true, reduceMotion: false, fontSize: 20 },
  },
  {
    id: "adhd",
    icon: <Brain className="h-5 w-5" />,
    label: "ADHD / Focus",
    description: "Reduced motion, minimal distractions",
    color: "border-green-500/40 bg-green-500/5 hover:bg-green-500/10",
    activeColor: "border-green-500 bg-green-500/15",
    settings: { highContrast: false, dyslexiaFont: false, reduceMotion: true, fontSize: 16 },
  },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const [highContrast, setHighContrast] = useState(false);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [fontSize, setFontSize] = useState([16]);
  const [activeProfile, setActiveProfile] = useState<string | null>(null);

  useEffect(() => {
    setHighContrast(document.documentElement.classList.contains("high-contrast"));
    setDyslexiaFont(document.documentElement.classList.contains("dyslexia-font"));
    setReduceMotion(document.documentElement.classList.contains("reduce-motion"));
    const storedSize = localStorage.getItem("app-font-size");
    if (storedSize) {
      const size = parseInt(storedSize, 10);
      setFontSize([size]);
      document.documentElement.style.fontSize = `${size}px`;
    }
  }, []);

  const toggleClass = (className: string, active: boolean) => {
    document.documentElement.classList.toggle(className, active);
  };

  const handleHighContrast = (val: boolean) => {
    setHighContrast(val);
    toggleClass("high-contrast", val);
    setActiveProfile(null);
  };

  const handleDyslexiaFont = (val: boolean) => {
    setDyslexiaFont(val);
    toggleClass("dyslexia-font", val);
    setActiveProfile(null);
  };

  const handleReduceMotion = (val: boolean) => {
    setReduceMotion(val);
    toggleClass("reduce-motion", val);
    setActiveProfile(null);
  };

  const handleFontSize = (val: number[]) => {
    setFontSize(val);
    document.documentElement.style.fontSize = `${val[0]}px`;
    localStorage.setItem("app-font-size", val[0].toString());
    setActiveProfile(null);
  };

  const resetToDefaults = () => {
    setHighContrast(false);
    toggleClass("high-contrast", false);
    setDyslexiaFont(false);
    toggleClass("dyslexia-font", false);
    setReduceMotion(false);
    toggleClass("reduce-motion", false);
    setFontSize([16]);
    document.documentElement.style.fontSize = "16px";
    localStorage.setItem("app-font-size", "16");
    setActiveProfile(null);
  };

  const applyProfile = (profile: typeof PROFILES[0]) => {
    // Clicking the active profile again resets everything to defaults
    if (activeProfile === profile.id) {
      resetToDefaults();
      return;
    }

    const s = profile.settings;

    setHighContrast(s.highContrast);
    toggleClass("high-contrast", s.highContrast);

    setDyslexiaFont(s.dyslexiaFont);
    toggleClass("dyslexia-font", s.dyslexiaFont);

    setReduceMotion(s.reduceMotion);
    toggleClass("reduce-motion", s.reduceMotion);

    setFontSize([s.fontSize]);
    document.documentElement.style.fontSize = `${s.fontSize}px`;
    localStorage.setItem("app-font-size", s.fontSize.toString());

    setActiveProfile(profile.id);
  };

  return (
    <div className="w-full py-8 px-4 sm:px-6 md:py-12">
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in">

        <div className="flex items-center gap-3 border-b pb-4">
          <div className="p-2 bg-primary/10 rounded-lg">
            <SettingsIcon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold" data-testid="page-title">Accessibility Settings</h1>
            <p className="text-muted-foreground text-lg">Customize your experience across all tools</p>
          </div>
        </div>

        {/* Accessibility Profiles */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="font-semibold text-base">Quick Profiles</h2>
            <Badge variant="secondary" className="text-xs">One-tap setup</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Select a profile to instantly configure settings for your accessibility needs.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PROFILES.map(profile => (
              <button
                key={profile.id}
                onClick={() => applyProfile(profile)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center cursor-pointer ${
                  activeProfile === profile.id ? profile.activeColor : profile.color
                }`}
              >
                <div className={`${activeProfile === profile.id ? "text-foreground" : "text-muted-foreground"}`}>
                  {profile.icon}
                </div>
                <div>
                  <p className={`text-sm font-semibold leading-tight ${activeProfile === profile.id ? "text-foreground" : "text-muted-foreground"}`}>
                    {profile.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{profile.description}</p>
                </div>
                {activeProfile === profile.id && (
                  <Badge className="text-[10px] px-1.5 py-0 bg-foreground/10 text-foreground border-0">Active</Badge>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <SettingsIcon className="h-4 w-4 text-muted-foreground" />
            Individual Settings
          </h2>

          <Card className="border-border">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex gap-4">
                <div className="mt-1">
                  {theme === "dark"
                    ? <Moon className="h-5 w-5 text-muted-foreground" />
                    : <Sun className="h-5 w-5 text-muted-foreground" />}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Dark Mode</h3>
                  <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
                </div>
              </div>
              <Switch
                checked={theme === "dark"}
                onCheckedChange={(c) => setTheme(c ? "dark" : "light")}
                data-testid="switch-dark-mode"
              />
            </CardContent>
          </Card>

          <Card className="border-border">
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

          <Card className="border-border">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex gap-4">
                <div className="mt-1"><Type className="h-5 w-5 text-muted-foreground" /></div>
                <div>
                  <h3 className="font-semibold text-lg">Dyslexia-Friendly Font</h3>
                  <p className="text-sm text-muted-foreground">Uses Comic Sans with adjusted letter spacing and line height</p>
                </div>
              </div>
              <Switch checked={dyslexiaFont} onCheckedChange={handleDyslexiaFont} data-testid="switch-dyslexia-font" />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex gap-4">
                <div className="mt-1"><Type className="h-5 w-5 text-muted-foreground" /></div>
                <div>
                  <h3 className="font-semibold text-lg">Base Font Size</h3>
                  <p className="text-sm text-muted-foreground">
                    Adjust text size globally ({fontSize[0]}px)
                  </p>
                </div>
              </div>
              <div className="w-full sm:w-48 space-y-2">
                <Slider
                  value={fontSize}
                  onValueChange={handleFontSize}
                  min={14}
                  max={24}
                  step={1}
                  data-testid="slider-font-size"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>14px</span>
                  <span>16px</span>
                  <span>20px</span>
                  <span>24px</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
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
    </div>
  );
}
