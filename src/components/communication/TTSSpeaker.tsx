"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/provider";
import { useTTS } from "@/hooks/useTTS";

interface TTSSpeakerProps {
  text: string;
}

/**
 * Text-to-speech controls using Web Speech API.
 */
export function TTSSpeaker({ text }: TTSSpeakerProps): JSX.Element {
  const { t } = useTranslation();
  const { isSpeaking, speak, stop, supported } = useTTS();

  if (!supported) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        TTS not supported in this browser
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2" aria-live="polite">
      <Button
        onClick={() => speak(text)}
        disabled={!text.trim() || isSpeaking}
        aria-label={t("tts.speak")}
      >
        {isSpeaking ? t("tts.speaking") : t("tts.speak")}
      </Button>
      <Button variant="outline" onClick={stop} disabled={!isSpeaking} aria-label={t("tts.stop")}>
        {t("tts.stop")}
      </Button>
    </div>
  );
}
