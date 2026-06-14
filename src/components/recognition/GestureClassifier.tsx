"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HandLandmark, PredictionResult } from "@/types/gesture";
import { getFingerStates } from "@/lib/utils/fingerGeometry";
import { normalizeLandmarks } from "@/lib/utils/normalizeLandmarks";
import { classifyLetter } from "@/lib/gestures/letterClassifier";
import { normalizedLandmarksToVector } from "@/lib/mediapipe/coordinateNormalization";
import { getAllSamples, loadSettings } from "@/lib/storage";
import { knnPredict } from "@/lib/tensorflow/trainingLoop";
import type { InferenceEngine } from "@/lib/tensorflow/inferenceEngine";

const STABLE_FRAMES = 8;
const MOTION_THRESHOLD = 0.015;

interface GestureClassifierProps {
  landmarks: HandLandmark[] | null;
  inferenceEngine: InferenceEngine | null;
  onPrediction: (result: PredictionResult) => void;
}

/**
 * Hybrid prediction merger: rule-based letters, LSTM words, custom k-NN.
 */
export function GestureClassifier({
  landmarks,
  inferenceEngine,
  onPrediction,
}: GestureClassifierProps): null {
  const stableCountRef = useRef(0);
  const lastVectorRef = useRef<number[] | null>(null);
  const lastEmitRef = useRef<string>("");
  const [customSamples, setCustomSamples] = useState<Awaited<ReturnType<typeof getAllSamples>>>([]);

  useEffect(() => {
    void getAllSamples().then(setCustomSamples);
  }, []);

  const emit = useCallback(
    (result: PredictionResult): void => {
      const key = `${result.label}-${result.source}`;
      if (key === lastEmitRef.current) {
        return;
      }
      lastEmitRef.current = key;
      onPrediction(result);
      setTimeout(() => {
        lastEmitRef.current = "";
      }, 500);
    },
    [onPrediction],
  );

  useEffect(() => {
    if (!landmarks) {
      stableCountRef.current = 0;
      inferenceEngine?.reset();
      return;
    }

    const settings = loadSettings();
    const normalized = normalizeLandmarks(landmarks);
    const vector = normalizedLandmarksToVector(landmarks);
    inferenceEngine?.pushFrame(vector);

    // Custom k-NN override
    if (customSamples.length > 0) {
      const knn = knnPredict(customSamples, vector);
      if (knn.confidence >= settings.recognitionSensitivity) {
        emit({ label: knn.label, confidence: knn.confidence, source: "custom" });
        return;
      }
    }

    const motion =
      lastVectorRef.current !== null
        ? vector.reduce((sum, v, i) => sum + Math.abs(v - (lastVectorRef.current?.[i] ?? 0)), 0) /
          vector.length
        : 0;
    lastVectorRef.current = vector;

    const motionLevel = inferenceEngine?.getMotionLevel() ?? 0;

    // Word classification on motion
    if (motionLevel > MOTION_THRESHOLD && inferenceEngine?.isReady()) {
      void inferenceEngine.predict().then((wordResult) => {
        if (wordResult?.label && wordResult.confidence >= settings.recognitionSensitivity) {
          emit({ label: wordResult.label, confidence: wordResult.confidence, source: "lstm" });
        }
      });
      return;
    }

    // Letter classification when stable
    if (motion < 0.005) {
      stableCountRef.current += 1;
    } else {
      stableCountRef.current = 0;
    }

    if (stableCountRef.current >= STABLE_FRAMES) {
      const fingerStates = getFingerStates(normalized);
      const letter = classifyLetter(fingerStates);
      if (letter.label && letter.confidence >= settings.recognitionSensitivity) {
        emit({ label: letter.label, confidence: letter.confidence, source: "rule" });
      }
    }
  }, [landmarks, inferenceEngine, customSamples, emit]);

  return null;
}
