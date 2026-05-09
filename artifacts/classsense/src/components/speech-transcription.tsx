import React, { useState, useEffect, useRef, useCallback } from "react";
import { Mic, Square, Trash2, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const KEYWORDS = [
  "homework", "test", "quiz", "due", "important", 
  "assignment", "exam", "deadline", "project", "review"
];

// Extend window for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function SpeechTranscription() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [summary, setSummary] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Please try Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let finalTranscriptChunk = "";
      let interimTranscriptChunk = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscriptChunk += event.results[i][0].transcript;
        } else {
          interimTranscriptChunk += event.results[i][0].transcript;
        }
      }

      if (finalTranscriptChunk) {
        setTranscript(prev => prev + " " + finalTranscriptChunk);
      }
      setInterimTranscript(interimTranscriptChunk);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setError("Microphone access denied. Please allow microphone permissions.");
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Auto-scroll to bottom of transcript
  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [transcript, interimTranscript]);

  const toggleListening = useCallback(() => {
    if (error && !window.SpeechRecognition && !window.webkitSpeechRecognition) return;
    
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript(""); // Clear interim when stopped
    } else {
      setError(null);
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error("Error starting recognition:", err);
        // Might already be started
      }
    }
  }, [isListening, error]);

  const clearTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
    setSummary([]);
  }, []);

  const generateSummary = useCallback(() => {
    if (!transcript) return;
    
    // Split transcript by punctuation (., ?, !) to approximate sentences
    const sentences = transcript.match(/[^.!?]+[.!?]+/g) || [transcript];
    
    const bulletPoints = sentences
      .map(s => s.trim())
      .filter(sentence => {
        const lowerSentence = sentence.toLowerCase();
        return KEYWORDS.some(keyword => lowerSentence.includes(keyword));
      });
      
    if (bulletPoints.length === 0 && sentences.length > 0) {
      setSummary(["No specific keywords detected. Review the full transcript for context."]);
    } else {
      setSummary(bulletPoints.length > 0 ? bulletPoints : ["No content to summarize."]);
    }
  }, [transcript]);

  // Function to render highlighted text
  const renderHighlightedText = (text: string, isInterim = false) => {
    if (!text) return null;
    
    // Split the text by words while preserving spaces
    const words = text.split(/(\s+)/);
    
    return (
      <span className={isInterim ? "text-muted-foreground italic" : "text-foreground"}>
        {words.map((word, i) => {
          // Remove punctuation for checking against keywords
          const cleanWord = word.replace(/[.,?!]/g, "").toLowerCase();
          const isKeyword = KEYWORDS.includes(cleanWord);
          
          if (isKeyword) {
            return (
              <span key={i} className="bg-accent text-accent-foreground font-bold px-1 rounded-sm mx-0.5">
                {word}
              </span>
            );
          }
          return <span key={i}>{word}</span>;
        })}
      </span>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card border border-card-border p-4 sm:p-6 rounded-2xl shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-white">ClassSense</h1>
            <Badge 
              variant={isListening ? "default" : "secondary"} 
              className={`transition-colors duration-300 ${isListening ? 'bg-green-500 hover:bg-green-600 text-white shadow-[0_0_15px_rgba(34,197,94,0.5)] animate-pulse-ring' : 'bg-muted text-muted-foreground'}`}
            >
              {isListening ? "Listening live..." : "Stopped"}
            </Badge>
          </div>
          <p className="text-muted-foreground text-lg">Real-time classroom transcription with keyword highlighting.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {isListening ? (
            <Button 
              size="lg" 
              variant="destructive" 
              onClick={toggleListening}
              className="font-semibold text-lg flex-1 md:flex-none shadow-lg shadow-destructive/20"
            >
              <Square className="mr-2 h-5 w-5 fill-current" /> Stop Listening
            </Button>
          ) : (
            <Button 
              size="lg" 
              onClick={toggleListening}
              disabled={!!error && !window.SpeechRecognition && !window.webkitSpeechRecognition}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-lg flex-1 md:flex-none shadow-lg shadow-primary/20"
            >
              <Mic className="mr-2 h-5 w-5" /> Start Listening
            </Button>
          )}
          
          <Button 
            size="lg" 
            variant="secondary" 
            onClick={clearTranscript}
            disabled={!transcript && !interimTranscript}
            className="flex-1 md:flex-none"
          >
            <Trash2 className="mr-2 h-5 w-5" /> Clear
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive-foreground p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-6 w-6 mt-0.5 text-destructive" />
          <div>
            <h3 className="font-semibold text-destructive">Error</h3>
            <p className="text-lg">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transcript Panel */}
        <Card className="lg:col-span-2 border-card-border shadow-xl flex flex-col h-[600px] overflow-hidden bg-card/50 backdrop-blur-sm">
          <CardHeader className="border-b border-card-border/50 bg-card/80 py-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Live Transcript
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden p-0 relative">
            <div 
              ref={transcriptContainerRef}
              className="h-full overflow-y-auto p-6 text-[22px] leading-relaxed space-y-2 font-medium"
            >
              {!transcript && !interimTranscript && !isListening ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 space-y-4">
                  <Mic className="h-16 w-16" />
                  <p className="text-xl text-center max-w-md">Press "Start Listening" to begin capturing the class lecture.</p>
                </div>
              ) : (
                <div className="pb-8">
                  {renderHighlightedText(transcript)}
                  {interimTranscript && (
                    <span className="opacity-70 ml-1">
                      {renderHighlightedText(interimTranscript, true)}
                    </span>
                  )}
                  <div ref={transcriptEndRef} className="h-10" />
                </div>
              )}
            </div>
            {/* Gradient mask for smooth scrolling appearance at top/bottom */}
            <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-card to-transparent pointer-events-none" />
            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-card to-transparent pointer-events-none" />
          </CardContent>
        </Card>

        {/* Summary Panel */}
        <Card className="border-card-border shadow-xl flex flex-col h-[600px] bg-card/50 backdrop-blur-sm">
          <CardHeader className="border-b border-card-border/50 bg-card/80 py-4 flex flex-row items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-accent" />
              Key Notes
            </CardTitle>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={generateSummary}
              disabled={!transcript}
              className="border-accent/30 hover:bg-accent/10 text-accent"
            >
              Generate
            </Button>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-6">
            {summary.length > 0 ? (
              <ul className="space-y-4">
                {summary.map((point, index) => (
                  <li key={index} className="flex gap-3 text-lg leading-snug items-start">
                    <span className="text-accent mt-1.5">•</span>
                    <span className="text-card-foreground">{point}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 text-center space-y-4 p-4">
                <FileText className="h-12 w-12" />
                <p className="text-lg">Press "Generate" to extract action items like homework, tests, and deadlines.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
