import { useState } from "react";
import { Eye, Volume2, Square, Upload, Type, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function VisionSupport() {
  const [text, setText] = useState("");
  const [speed, setSpeed] = useState([1]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const [highContrast, setHighContrast] = useState(false);
  const [largeFont, setLargeFont] = useState(false);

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
        setOcrText("Extracted text will appear here. In production, this uses OCR to read text from classroom slides, whiteboards, and documents.");
      }, 1500);
    }
  };

  return (
    <div className={`w-full py-8 px-4 sm:px-6 md:py-12 ${highContrast ? "high-contrast" : ""} ${largeFont ? "large-font" : ""}`}>
      <style dangerouslySetInnerHTML={{__html: `
        .high-contrast { filter: contrast(1.5) saturate(1.2); }
        .large-font { font-size: 1.4rem; }
        .large-font h1 { font-size: 2.5rem; }
        .large-font h2, .large-font .text-xl { font-size: 1.8rem; }
        .large-font p, .large-font .text-sm { font-size: 1.4rem; line-height: 1.6; }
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
                className="min-h-[150px] resize-y text-lg"
                value={text}
                onChange={(e) => setText(e.target.value)}
                data-testid="input-tts-text"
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
                    <Button variant="destructive" onClick={stopSpeaking} className="flex-1 sm:flex-none" data-testid="button-tts-stop">
                      <Square className="h-4 w-4 mr-2 fill-current" /> Stop
                    </Button>
                  ) : (
                    <Button onClick={speakText} disabled={!text} className="flex-1 sm:flex-none bg-amber-500 hover:bg-amber-600 text-amber-950" data-testid="button-tts-read">
                      <Volume2 className="h-4 w-4 mr-2" /> Read Aloud
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Image Reader (OCR) */}
          <Card className="glow-card border-amber-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-amber-500" />
                Image Text Reader
              </CardTitle>
              <CardDescription>Upload an image to extract text</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-muted rounded-xl p-6 flex flex-col items-center justify-center text-center relative hover:bg-muted/50 transition-colors">
                <input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleImageUpload}
                  data-testid="input-image-upload"
                />
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm font-medium">Click or drag image to upload</p>
                <p className="text-xs text-muted-foreground mt-1">Supports JPG, PNG</p>
              </div>

              {imageFile && (
                <div className="space-y-3">
                  <div className="h-32 w-full rounded-lg overflow-hidden border">
                    <img src={imageFile} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="bg-muted p-4 rounded-lg min-h-[100px] border border-border/50 relative">
                    {isScanning ? (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground animate-pulse">
                        <Type className="h-5 w-5 mb-2" />
                        <span className="text-sm">Scanning image...</span>
                      </div>
                    ) : ocrText ? (
                      <p className="text-sm" data-testid="text-ocr-result">{ocrText}</p>
                    ) : null}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Display Settings */}
          <Card className="glow-card border-amber-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-amber-500" />
                Display Settings
              </CardTitle>
              <CardDescription>Adjust the page appearance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="high-contrast" className="text-base">High Contrast Mode</Label>
                  <p className="text-sm text-muted-foreground">Increases contrast and saturation</p>
                </div>
                <Switch id="high-contrast" checked={highContrast} onCheckedChange={setHighContrast} data-testid="switch-high-contrast" />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="large-font" className="text-base">Large Font Mode</Label>
                  <p className="text-sm text-muted-foreground">Scales text size by 1.4x globally</p>
                </div>
                <Switch id="large-font" checked={largeFont} onCheckedChange={setLargeFont} data-testid="switch-large-font" />
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
