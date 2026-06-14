"use client";

import { useCallback, useEffect, useState } from "react";
import type { GesturePack, GestureSample, HandLandmark } from "@/types/gesture";
import { CameraFeed } from "@/components/camera/CameraFeed";
import { GestureRecorder } from "@/components/training/GestureRecorder";
import { TrainingDashboard, getPackSamples } from "@/components/training/TrainingDashboard";
import { ModelExporter } from "@/components/training/ModelExporter";
import { MLErrorBoundary } from "@/components/providers/MLErrorBoundary";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/lib/i18n/provider";
import { useCamera } from "@/hooks/useCamera";
import { useMediaPipe } from "@/hooks/useMediaPipe";
import { useTensorFlow } from "@/hooks/useTensorFlow";
import { saveGesturePack } from "@/lib/storage";

/**
 * Training mode page for recording and fine-tuning custom gestures.
 */
export default function TrainingPage(): JSX.Element {
  const { t } = useTranslation();
  const [landmarks, setLandmarks] = useState<HandLandmark[] | null>(null);
  const [label, setLabel] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [currentPack, setCurrentPack] = useState<GesturePack | null>(null);

  const camera = useCamera();
  const { trainCustomGesture, training, trainingProgress } = useTensorFlow();
  const mediaPipe = useMediaPipe({
    videoRef: camera.videoRef,
    enabled: camera.permission === "granted",
    onLandmarks: setLandmarks,
  });

  useEffect(() => {
    void camera.startCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleComplete = useCallback(
    async (samples: GestureSample[]): Promise<void> => {
      const pack: GesturePack = {
        version: 1,
        label: label.trim(),
        samples,
      };
      await saveGesturePack(pack);
      setCurrentPack(pack);
      await trainCustomGesture(label.trim(), samples, 0);
      setRefreshKey((k) => k + 1);
    },
    [label, trainCustomGesture],
  );

  const handleRetrain = useCallback(
    async (packLabel: string): Promise<void> => {
      const samples = await getPackSamples(packLabel);
      await trainCustomGesture(packLabel, samples, 0);
    },
    [trainCustomGesture],
  );

  return (
    <main id="main-content" className="mx-auto max-w-4xl space-y-8 p-4">
      <h1 className="text-2xl font-bold">{t("training.title")}</h1>

      <div className="space-y-2">
        <Label htmlFor="label-input">{t("training.label")}</Label>
        <input
          id="label-input"
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="my-gesture"
        />
      </div>

      <MLErrorBoundary>
        <CameraFeed
          videoRef={camera.videoRef}
          permission={camera.permission}
          error={camera.error}
          isLoading={mediaPipe.isLoading}
          loadProgress={mediaPipe.loadProgress}
          onRetry={() => void camera.startCamera()}
        />
        <GestureRecorder landmarks={landmarks} label={label} onComplete={(s) => void handleComplete(s)} />
      </MLErrorBoundary>

      {training && trainingProgress && (
        <div className="space-y-2">
          <p className="text-sm">
            Epoch {trainingProgress.epoch}/{trainingProgress.totalEpochs}
          </p>
          <Progress value={(trainingProgress.epoch / trainingProgress.totalEpochs) * 100} />
        </div>
      )}

      <ModelExporter pack={currentPack} onImported={() => setRefreshKey((k) => k + 1)} />
      <TrainingDashboard onRetrain={(l) => void handleRetrain(l)} refreshKey={refreshKey} />
    </main>
  );
}
