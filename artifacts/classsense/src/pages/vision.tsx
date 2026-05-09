import { useState } from "react";
import { Eye, Volume2, Square, Upload, Type, Image as ImageIcon, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function VisionSupport() {
  const [text, setText] = useState("");
  const [speed, setSpeed] = useState([1]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState([18]);

  const speakText = () => {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speed[0];
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageFile(url);
      setIsScanning(true);
      setOcrText(null);
      setTimeout(() => {
        setIsScanning(false);
        setOcrText(
          "Extracted text will appear here. In production, this uses OCR to read text from classroom slides, whiteboards, and documents."
        );
      }, 1500);
    }
  };

  const fontSizeLabel = () => {
    const v = fontSize[0];
    if (v <= 14) return "Small";
    if (v <= 18) return "Default";
    if (v <= 22) return "Large";
    if (v <= 26) return "X-Large";
    return "XX-Large";
  };

  return (
    <div
      className={`w-full py-8 px-4 sm:px-6 md:py-12 ${highContrast ? "high-contrast" : ""}`}
      style={{ fontSize: `${fontSize[0]}px` }}
    >
      <style dangerouslySetInnerHTML={{__html: `
        .high-contrast { filter: contrast(1.55) saturate(1.25); }
      `}} />

      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <Eye className="h-6 w-6 text-amber-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold" data-testid="page-title">Vision Support</h1>
            <p className="text-muted-foreground text-lg">Text-to-speech, image reading, and visual adjustments</p>
          </div>
        </div>

        {/* Display Settings — moved to top so users set preferences first */}
        <Card className="glow-card border-amber-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ZoomIn className="h-5 w-5 text-amber-500" />
              Display Settings
            </CardTitle>
            <CardDescription>Adjust the page appearance to suit your needs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Font Size Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="font-size-slider" className="text-base font-medium">Font Size</Label>
                  <p className="text-sm text-muted-foreground">Adjust text size across this page</p>
                </div>
                <Badge variant="secondary" className="text-sm font-semibold min-w-[90px] justify-center">
                  {fontSize[0]}px — {fontSizeLabel()}
                </Badge>
              </div>
              <div className="flex items-center gap-4 px-1">
                <span className="text-xs text-muted-foreground w-6 text-center" style={{ fontSize: "12px" }}>A</span>
                <Slider
                  id="font-size-slider"
                  value={fontSize}
                  onValueChange={setFontSize}
                  min={12}
                  max={32}
                  step={1}
                  className="flex-1"
                  data-testid="slider-font-size"
                />
                <span className="text-muted-foreground w-6 text-center font-bold" style={{ fontSize: "20px" }}>A</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground px-8">
                <span>12px</span>
                <span>18px</span>
                <span>24px</span>
                <span>32px</span>
              </div>
            </div>

            <div className="h-px bg-border" />

            {/* High Contrast */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="high-contrast" className="text-base font-medium">High Contrast Mode</Label>
                <p className="text-sm text-muted-foreground">Increases contrast and color saturation for easier reading</p>
              </div>
              <Switch
                id="high-contrast"
                checked={highContrast}
                onCheckedChange={setHighContrast}
                data-testid="switch-high-contrast"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* TTS Reader */}
          <Card className="glow-card md:col-span-2 border-amber-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-5 w-5 text-amber-500" />
                Text-to-Speech Reader
              </CardTitle>
              <CardDescription>Type or paste text to have it read aloud</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter text here..."
                className="min-h-[150px] resize-y"
                value={text}
                onChange={(e) => setText(e.target.value)}
                data-testid="input-tts-text"
                style={{ fontSize: `${Math.min(fontSize[0], 22)}px` }}
              />

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl">
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <span className="text-sm font-medium whitespace-nowrap">Speed: {speed[0]}x</span>
                  <Slider
                    value={speed}
                    onValueChange={setSpeed}
                    max={2}
                    min={0.5}
                    step={0.1}
                    className="w-32"
                    data-testid="slider-tts-speed"
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  {isSpeaking ? (
                    <Button
                      variant="destructive"
                      onClick={stopSpeaking}
                      className="flex-1 sm:flex-none"
                      data-testid="button-tts-stop"
                    >
                      <Square className="h-4 w-4 mr-2 fill-current" /> Stop
                    </Button>
                  ) : (
                    <Button
                      onClick={speakText}
                      disabled={!text}
                      className="flex-1 sm:flex-none bg-amber-500 hover:bg-amber-600 text-amber-950"
                      data-testid="button-tts-read"
                    >
                      <Volume2 className="h-4 w-4 mr-2" /> Read Aloud
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Image Reader (OCR) */}
          <Card className="glow-card md:col-span-2 border-amber-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-amber-500" />
                Image Text Reader
              </CardTitle>
              <CardDescription>Upload an image to extract readable text from it</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-muted rounded-xl p-8 flex flex-col items-center justify-center text-center relative hover:bg-muted/30 hover:border-amber-500/40 transition-colors cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleImageUpload}
                  data-testid="input-image-upload"
                />
                <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="font-medium">Click or drag image to upload</p>
                <p className="text-sm text-muted-foreground mt-1">Supports JPG, PNG, WEBP</p>
              </div>

              {imageFile && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl overflow-hidden border border-border h-48">
                    <img src={imageFile} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="bg-muted/40 border border-border/50 rounded-xl p-4 min-h-[192px] relative flex flex-col">
                    <p className="text-xs font-semibold text-amber-500 mb-2 uppercase tracking-wider">Extracted Text</p>
                    {isScanning ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground animate-pulse">
                        <Type className="h-6 w-6 mb-2" />
                        <span className="text-sm">Scanning image...</span>
                      </div>
                    ) : ocrText ? (
                      <p className="text-sm leading-relaxed" data-testid="text-ocr-result">{ocrText}</p>
                    ) : null}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
