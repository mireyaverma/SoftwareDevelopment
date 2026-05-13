import { useEffect, useRef, useState, useCallback } from "react";
import { Camera, Loader2, X, HandMetal, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    Hands: any;
    Camera: any;
  }
}

export type GestureType = "thumbs_up" | "peace" | "open_hand" | "point_up" | null;

export const GESTURE_MAP: Record<
  Exclude<GestureType, null>,
  { emoji: string; label: string; description: string; color: string }
> = {
  thumbs_up: { emoji: "👍", label: "Got It!", description: "Signaling I understand", color: "text-green-400" },
  peace: { emoji: "✌️", label: "Repeat Please", description: "Can you repeat that?", color: "text-blue-400" },
  open_hand: { emoji: "🖐", label: "Slower Please", description: "Please slow down", color: "text-yellow-400" },
  point_up: { emoji: "☝️", label: "Question", description: "I have a question", color: "text-purple-400" },
};

function detectGesture(landmarks: any[]): GestureType {
  if (!landmarks || landmarks.length < 21) return null;
  const lm = landmarks;
  const isExtended = (tipIdx: number, mcpIdx: number) => lm[tipIdx].y < lm[mcpIdx].y;
  const indexUp = isExtended(8, 5);
  const middleUp = isExtended(12, 9);
  const ringUp = isExtended(16, 13);
  const pinkyUp = isExtended(20, 17);
  const thumbUp = lm[4].y < lm[3].y && Math.abs(lm[4].x - lm[3].x) > 0.02;

  if (indexUp && middleUp && ringUp && pinkyUp) return "open_hand";
  if (indexUp && middleUp && !ringUp && !pinkyUp) return "peace";
  if (indexUp && !middleUp && !ringUp && !pinkyUp) return "point_up";
  if (thumbUp && !indexUp && !middleUp && !ringUp) return "thumbs_up";
  return null;
}

export interface GestureAction {
  gesture: GestureType;
  label: string;
  emoji: string;
}

interface GestureDetectorProps {
  onGestureAction?: (action: GestureAction) => void;
}

export function GestureDetector({ onGestureAction }: GestureDetectorProps) {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [currentGesture, setCurrentGesture] = useState<GestureType>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const handsRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastGestureRef = useRef<GestureType>(null);

  const handleResults = useCallback(
    (results: any) => {
      const gesture = results.multiHandLandmarks?.length
        ? detectGesture(results.multiHandLandmarks[0])
        : null;
      setCurrentGesture(gesture);
      if (gesture && gesture !== lastGestureRef.current) {
        lastGestureRef.current = gesture;
        if (debounceRef.current) clearTimeout(debounceRef.current);
        onGestureAction?.({ gesture, label: GESTURE_MAP[gesture].label, emoji: GESTURE_MAP[gesture].emoji });
        debounceRef.current = setTimeout(() => { lastGestureRef.current = null; }, 2500);
      } else if (!gesture) {
        lastGestureRef.current = null;
      }
    },
    [onGestureAction]
  );

  useEffect(() => {
    if (!isActive) return;
    setStatus("loading");

    const loadScript = (src: string): Promise<void> =>
      new Promise((res, rej) => {
        if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
        const s = document.createElement("script");
        s.src = src; s.crossOrigin = "anonymous";
        s.onload = () => res();
        s.onerror = () => rej(new Error(`Failed to load ${src}`));
        document.head.appendChild(s);
      });

    let mounted = true;
    (async () => {
      try {
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js");
        if (!mounted) return;

        const hands = new (window as any).Hands({
          locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`,
        });
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
        });
        hands.onResults(handleResults);
        handsRef.current = hands;

        if (videoRef.current) {
          const cam = new (window as any).Camera(videoRef.current, {
            onFrame: async () => {
              if (handsRef.current && videoRef.current)
                await handsRef.current.send({ image: videoRef.current });
            },
            width: 320,
            height: 240,
          });
          await cam.start();
          cameraRef.current = cam;
        }
        if (mounted) setStatus("ready");
      } catch (err: any) {
        if (mounted) { setStatus("error"); setErrorMsg(err?.message ?? "Failed to start camera"); }
      }
    })();

    return () => {
      mounted = false;
      try { cameraRef.current?.stop(); } catch {}
      try { handsRef.current?.close(); } catch {}
      cameraRef.current = null;
      handsRef.current = null;
    };
  }, [isActive, handleResults]);

  const stop = () => {
    setIsActive(false);
    setStatus("idle");
    setCurrentGesture(null);
  };

  return (
    <div className="border border-purple-500/20 rounded-xl bg-card/60 backdrop-blur-sm overflow-hidden">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 rounded-lg">
            <HandMetal className="h-5 w-5 text-purple-500" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Gesture Recognition</h3>
            <p className="text-xs text-muted-foreground">
              Control classroom actions with hand gestures via camera
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant={isActive ? "default" : "outline"}
          onClick={() => (isActive ? stop() : setIsActive(true))}
          className={
            isActive
              ? "bg-purple-600 hover:bg-purple-700 text-white"
              : "border-purple-500/30 hover:bg-purple-500/10 text-purple-400"
          }
        >
          {isActive ? (
            <><X className="h-4 w-4 mr-1.5" />Stop</>
          ) : (
            <><Camera className="h-4 w-4 mr-1.5" />Start Camera</>
          )}
        </Button>
      </div>

      {isActive && (
        <div className="px-4 pb-4 space-y-3">
          <video
            ref={videoRef}
            className={cn(
              "rounded-lg bg-black object-cover",
              status === "ready" ? "block w-full max-w-[220px] h-[165px] [transform:scaleX(-1)]" : "hidden"
            )}
            playsInline
            muted
          />

          {status === "loading" && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
              <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
              Loading gesture model — this may take a moment...
            </div>
          )}
          {status === "error" && (
            <div className="flex items-center gap-2 text-sm text-destructive py-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {errorMsg}
            </div>
          )}
          {status === "ready" && (
            <div className="flex gap-4 items-start flex-wrap sm:flex-nowrap">
              <div className="bg-muted/30 rounded-xl p-3 text-center min-w-[120px] flex-shrink-0">
                <div className="text-5xl mb-1">
                  {currentGesture ? GESTURE_MAP[currentGesture].emoji : "🤚"}
                </div>
                {currentGesture ? (
                  <>
                    <p className={cn("font-bold text-sm", GESTURE_MAP[currentGesture].color)}>
                      {GESTURE_MAP[currentGesture].label}
                    </p>
                    <p className="text-xs text-muted-foreground">{GESTURE_MAP[currentGesture].description}</p>
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground">Show a gesture to camera</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs flex-1 self-center">
                {(Object.entries(GESTURE_MAP) as [Exclude<GestureType, null>, typeof GESTURE_MAP[Exclude<GestureType, null>]][]).map(([key, g]) => (
                  <div
                    key={key}
                    className={cn(
                      "flex items-center gap-1.5 px-2 py-1.5 rounded-lg border transition-colors",
                      currentGesture === key
                        ? "border-purple-500/50 bg-purple-500/10"
                        : "border-border/40 bg-muted/20"
                    )}
                  >
                    <span>{g.emoji}</span>
                    <span className={cn("font-medium", currentGesture === key ? g.color : "text-muted-foreground")}>
                      {g.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
