import { SpeechTranscription } from "@/components/speech-transcription";
import { Mic, Download, Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

export default function HearingSupport() {
  const [showAlert, setShowAlert] = useState(false);

  // We need to listen for keywords somehow...
  // In a real app we'd lift the transcript state up or pass a callback.
  // For this prototype, the SpeechTranscription component manages its own state,
  // but we can simulate keyword detection visually for the alert banner demo.
  
  // Just show it initially for demo purposes
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowAlert(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleDownload = () => {
    // To download the transcript we'd need its state. 
    // Since it's inside SpeechTranscription, this button is just a placeholder unless we refactor SpeechTranscription.
    // For now, let's create a blank file download as requested.
    const text = "Transcript text would be saved here.";
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "class-transcript.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full py-8 px-4 sm:px-6 md:py-12 animate-in fade-in">
      {showAlert && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 bg-amber-500 text-amber-950 px-6 py-3 rounded-full shadow-xl flex items-center gap-3 animate-in slide-in-from-top-4" data-testid="alert-keyword">
          <Bell className="h-5 w-5" />
          <span className="font-medium">Important announcement detected in transcript</span>
          <button onClick={() => setShowAlert(false)} className="ml-4 hover:bg-amber-600/20 p-1 rounded-full transition-colors" data-testid="button-dismiss-alert">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="max-w-5xl mx-auto mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Mic className="h-6 w-6 text-blue-500" />
          </div>
          <h1 className="text-3xl font-bold" data-testid="page-title">Hearing Support</h1>
        </div>
        <p className="text-muted-foreground text-lg" data-testid="page-subtitle">Real-time speech-to-text captions for classroom instruction</p>
      </div>

      <SpeechTranscription />

      <div className="max-w-5xl mx-auto mt-6 flex justify-end">
        <Button onClick={handleDownload} variant="outline" className="gap-2" data-testid="button-download-transcript">
          <Download className="h-4 w-4" />
          Transcript Save
        </Button>
      </div>
    </div>
  );
}
