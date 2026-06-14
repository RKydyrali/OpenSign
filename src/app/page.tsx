"use client";

import { useCallback, useEffect, useState } from "react";
import type { ConversationEntry, PredictionResult } from "@/types/gesture";
import { CameraFeed } from "@/components/camera/CameraFeed";
import { HandOverlay } from "@/components/camera/HandOverlay";
import { GestureClassifier } from "@/components/recognition/GestureClassifier";
import { ConfidenceBar } from "@/components/recognition/ConfidenceBar";
import { PredictionDisplay } from "@/components/recognition/PredictionDisplay";
import { TranscriptPanel } from "@/components/communication/TranscriptPanel";
import { TTSSpeaker } from "@/components/communication/TTSSpeaker";
import { QuickReplies } from "@/components/communication/QuickReplies";
import {
  ConversationHistory,
  addConversationEntry,
} from "@/components/communication/ConversationHistory";
import { MLErrorBoundary } from "@/components/providers/MLErrorBoundary";
import { useCamera } from "@/hooks/useCamera";
import { useMediaPipe } from "@/hooks/useMediaPipe";
import { useGestures } from "@/hooks/useGestures";
import { useTensorFlow } from "@/hooks/useTensorFlow";
import { loadSettings } from "@/lib/storage";

/**
 * Main communication page with split-screen layout.
 */
export default function HomePage(): JSX.Element {
  const [landmarks, setLandmarks] = useState<import("@/types/gesture").HandLandmark[] | null>(null);
  const [historyKey, setHistoryKey] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(true);

  const camera = useCamera();
  const { inferenceEngine, isModelLoading } = useTensorFlow();

  const handlePrediction = useCallback((result: PredictionResult) => {
    const entry: ConversationEntry = {
      id: `rec-${Date.now()}`,
      text: String(result.label),
      timestamp: Date.now(),
      source: "recognition",
    };
    addConversationEntry(entry);
    setHistoryKey((k) => k + 1);
  }, []);

  const gestures = useGestures({ onPrediction: handlePrediction });

  const mediaPipe = useMediaPipe({
    videoRef: camera.videoRef,
    enabled: camera.permission === "granted" && !isModelLoading,
    onLandmarks: setLandmarks,
  });

  useEffect(() => {
    void camera.startCamera();
    const settings = loadSettings();
    setShowSkeleton(settings.showSkeleton);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleQuickReply = useCallback(
    (phrase: string): void => {
      gestures.appendToTranscript(phrase, {
        label: phrase,
        confidence: 1,
        source: "rule",
      });
      addConversationEntry({
        id: `qr-${Date.now()}`,
        text: phrase,
        timestamp: Date.now(),
        source: "quick-reply",
      });
      setHistoryKey((k) => k + 1);
    },
    [gestures],
  );

  const onClassifierPrediction = useCallback(
    (result: PredictionResult) => {
      gestures.appendToTranscript(result.label, result);
    },
    [gestures],
  );

  return (
    <main id="main-content" className="mx-auto max-w-6xl p-4">
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-label="Camera and recognition status" className="space-y-4">
          <MLErrorBoundary>
            <div className="relative">
              <CameraFeed
                videoRef={camera.videoRef}
                permission={camera.permission}
                error={camera.error ?? mediaPipe.error}
                isLoading={mediaPipe.isLoading || isModelLoading}
                loadProgress={mediaPipe.loadProgress}
                onRetry={() => void camera.startCamera()}
              />
              <HandOverlay landmarks={landmarks} showSkeleton={showSkeleton} />
            </div>
            <GestureClassifier
              landmarks={landmarks}
              inferenceEngine={inferenceEngine}
              onPrediction={onClassifierPrediction}
            />
            <PredictionDisplay prediction={gestures.lastPrediction} />
            <ConfidenceBar prediction={gestures.lastPrediction} />
            <p className="text-xs text-muted-foreground" aria-live="polite">
              FPS: {mediaPipe.fps}
            </p>
          </MLErrorBoundary>
        </section>

        <section aria-label="Communication panel" className="space-y-6">
          <TranscriptPanel
            transcript={gestures.transcript}
            clearCountdown={gestures.clearCountdown}
          />
          <TTSSpeaker text={gestures.transcript} />
          <QuickReplies onSelect={handleQuickReply} />
          <ConversationHistory refreshKey={historyKey} />
        </section>
      </div>
    </main>
  );
}
