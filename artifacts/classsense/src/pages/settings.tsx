import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Moon, Sun, Type, MoveDiagonal, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useTheme } from "@/components/theme-provider";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const [highContrast, setHighContrast] = useState(false);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [fontSize, setFontSize] = useState([16]);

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
  };

  const handleDyslexiaFont = (val: boolean) => {
    setDyslexiaFont(val);
    toggleClass("dyslexia-font", val);
  };

  const handleReduceMotion = (val: boolean) => {
    setReduceMotion(val);
    toggleClass("reduce-motion", val);
  };

  const handleFontSize = (val: number[]) => {
    setFontSize(val);
    // Set font-size on the root element — all rem-based sizes scale with it
    document.documentElement.style.fontSize = `${val[0]}px`;
    localStorage.setItem("app-font-size", val[0].toString());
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

        <div className="space-y-4">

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
              <Switch
                checked={highContrast}
                onCheckedChange={handleHighContrast}
                data-testid="switch-global-contrast"
              />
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
              <Switch
                checked={dyslexiaFont}
                onCheckedChange={handleDyslexiaFont}
                data-testid="switch-dyslexia-font"
              />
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
              <Switch
                checked={reduceMotion}
                onCheckedChange={handleReduceMotion}
                data-testid="switch-reduce-motion"
              />
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
