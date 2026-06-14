"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GestureSample } from "@/types/gesture";
import { SEQUENCE_LENGTH } from "@/types/gesture";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/lib/i18n/provider";
import { normalizedLandmarksToVector } from "@/lib/mediapipe/coordinateNormalization";
import { saveGestureSample } from "@/lib/storage";

const TARGET_SAMPLES = 30;
const FRAMES_PER_SAMPLE = SEQUENCE_LENGTH;

interface GestureRecorderProps {
  landmarks: import("@/types/gesture").HandLandmark[] | null;
  label: string;
  onComplete: (samples: GestureSample[]) => void;
}

/**
 * Records 30 gesture samples with progress tracking.
 */
export function GestureRecorder({
  landmarks,
  label,
  onComplete,
}: GestureRecorderProps): JSX.Element {
  const { t } = useTranslation();
  const [recording, setRecording] = useState(false);
  const [sampleCount, setSampleCount] = useState(0);
  const samplesRef = useRef<GestureSample[]>([]);
  const framesRef = useRef<number[][]>([]);

  const finishSample = useCallback(async (frames: number[][]): Promise<void> => {
    if (frames.length < FRAMES_PER_SAMPLE || !label.trim()) {
      return;
    }
    const sample: GestureSample = {
      id: `${label}-${Date.now()}-${sampleCount}`,
      label: label.trim(),
      frames: frames.slice(0, FRAMES_PER_SAMPLE),
      createdAt: Date.now(),
    };
    await saveGestureSample(sample);
    samplesRef.current.push(sample);
    const newCount = sampleCount + 1;
    setSampleCount(newCount);

    if (newCount >= TARGET_SAMPLES) {
      setRecording(false);
      onComplete(samplesRef.current);
    }
  }, [label, sampleCount, onComplete]);

  const startRecording = useCallback((): void => {
    if (!label.trim()) {
      return;
    }
    samplesRef.current = [];
    framesRef.current = [];
    setSampleCount(0);
    setRecording(true);
  }, [label]);

  useEffect(() => {
    if (!recording || !landmarks) {
      return;
    }
    const vector = normalizedLandmarksToVector(landmarks);
    framesRef.current.push(vector);
    if (framesRef.current.length >= FRAMES_PER_SAMPLE) {
      const frames = framesRef.current.slice(0, FRAMES_PER_SAMPLE);
      framesRef.current = [];
      void finishSample(frames);
    }
  }, [landmarks, recording, finishSample]);

  const progress = (sampleCount / TARGET_SAMPLES) * 100;

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="gesture-label">{t("training.label")}</Label>
        <p className="text-sm text-muted-foreground">{label || "—"}</p>
      </div>
      <p aria-live="polite">{t("training.samples", { count: sampleCount })}</p>
      <Progress value={progress} aria-label={t("training.samples", { count: sampleCount })} />
      <Button
        onClick={startRecording}
        disabled={recording || !label.trim()}
        className="min-h-11"
      >
        {t("training.record")}
      </Button>
    </div>
  );
}
