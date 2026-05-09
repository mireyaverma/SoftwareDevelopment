import { SpeechTranscription } from "@/components/speech-transcription";

export default function Home() {
  return (
    <div className="min-h-[100dvh] w-full bg-background selection:bg-accent selection:text-accent-foreground py-8 px-4 sm:px-6 md:py-12">
      <SpeechTranscription />
    </div>
  );
}
