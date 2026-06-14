"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadSettings } from "@/lib/storage";

export interface UseTTSResult {
  isSpeaking: boolean;
  speak: (text: string) => void;
  stop: () => void;
  supported: boolean;
}

/**
 * Web Speech API text-to-speech with rate from settings.
 */
export function useTTS(): UseTTSResult {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const stop = useCallback((): void => {
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text: string): void => {
      if (!supported || !text.trim()) {
        return;
      }
      stop();
      const settings = loadSettings();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = settings.ttsRate;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      utteranceRef.current = utterance;
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [supported, stop],
  );

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return { isSpeaking, speak, stop, supported };
}
