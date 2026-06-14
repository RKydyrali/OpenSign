"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GestureSample } from "@/types/gesture";
import { InferenceEngine } from "@/lib/tensorflow/inferenceEngine";
import { loadWordModel } from "@/lib/tensorflow/modelLoader";
import { fineTuneCustomGesture, type TrainingProgress } from "@/lib/tensorflow/trainingLoop";
import { saveCustomModel } from "@/lib/storage";

export interface UseTensorFlowResult {
  isModelLoading: boolean;
  loadProgress: number;
  inferenceEngine: InferenceEngine | null;
  training: boolean;
  trainingProgress: TrainingProgress | null;
  error: string | null;
  trainCustomGesture: (label: string, samples: GestureSample[], classIndex: number) => Promise<void>;
}

/**
 * Manages TF.js model lifecycle, inference engine, and browser fine-tuning.
 */
export function useTensorFlow(): UseTensorFlowResult {
  const engineRef = useRef<InferenceEngine | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [inferenceEngine, setInferenceEngine] = useState<InferenceEngine | null>(null);
  const [training, setTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState<TrainingProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = async (): Promise<void> => {
      try {
        const model = await loadWordModel((p) => {
          if (mounted) {
            setLoadProgress(p.total > 0 ? p.loaded / p.total : 0);
          }
        });
        if (!mounted) {
          model.dispose();
          return;
        }
        const engine = new InferenceEngine(model);
        engineRef.current = engine;
        setInferenceEngine(engine);
        setIsModelLoading(false);
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Model load failed");
          setIsModelLoading(false);
        }
      }
    };

    void load();

    return () => {
      mounted = false;
      engineRef.current = null;
    };
  }, []);

  const trainCustomGesture = useCallback(
    async (label: string, samples: GestureSample[], classIndex: number): Promise<void> => {
      setTraining(true);
      setTrainingProgress(null);
      try {
        const weights = await fineTuneCustomGesture(samples, classIndex, setTrainingProgress);
        await saveCustomModel(label, weights);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Training failed");
      } finally {
        setTraining(false);
      }
    },
    [],
  );

  return {
    isModelLoading,
    loadProgress,
    inferenceEngine,
    training,
    trainingProgress,
    error,
    trainCustomGesture,
  };
}
