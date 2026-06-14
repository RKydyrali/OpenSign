"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GestureLabel, PredictionResult } from "@/types/gesture";
import { loadSettings } from "@/lib/storage";

export interface UseGesturesOptions {
  onPrediction: (result: PredictionResult) => void;
  autoClearMs?: number;
}

export interface UseGesturesResult {
  transcript: string;
  lastPrediction: PredictionResult | null;
  clearCountdown: number | null;
  appendToTranscript: (label: GestureLabel, result: PredictionResult) => void;
  clearTranscript: () => void;
}

/**
 * Manages transcript accumulation and 3-second auto-clear idle timer.
 */
export function useGestures({
  onPrediction,
  autoClearMs = 3000,
}: UseGesturesOptions): UseGesturesResult {
  const [transcript, setTranscript] = useState("");
  const [lastPrediction, setLastPrediction] = useState<PredictionResult | null>(null);
  const [clearCountdown, setClearCountdown] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastLabelRef = useRef<string>("");

  const clearTimers = useCallback((): void => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setClearCountdown(null);
  }, []);

  const clearTranscript = useCallback((): void => {
    clearTimers();
    setTranscript("");
    setLastPrediction(null);
    lastLabelRef.current = "";
  }, [clearTimers]);

  const scheduleAutoClear = useCallback((): void => {
    clearTimers();
    const settings = loadSettings();
    const seconds = Math.ceil(autoClearMs / 1000);
    if (!settings.reducedMotion) {
      setClearCountdown(seconds);
      countdownRef.current = setInterval(() => {
        setClearCountdown((prev) => {
          if (prev === null || prev <= 1) {
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    }
    timerRef.current = setTimeout(() => {
      clearTranscript();
    }, autoClearMs);
  }, [autoClearMs, clearTimers, clearTranscript]);

  const appendToTranscript = useCallback(
    (label: GestureLabel, result: PredictionResult): void => {
      const settings = loadSettings();
      if (result.confidence < settings.recognitionSensitivity) {
        return;
      }
      if (lastLabelRef.current === label) {
        scheduleAutoClear();
        return;
      }
      lastLabelRef.current = label;
      setLastPrediction(result);
      setTranscript((prev) => (prev ? `${prev} ${label}` : String(label)));
      onPrediction(result);
      scheduleAutoClear();
    },
    [onPrediction, scheduleAutoClear],
  );

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  return {
    transcript,
    lastPrediction,
    clearCountdown,
    appendToTranscript,
    clearTranscript,
  };
}
