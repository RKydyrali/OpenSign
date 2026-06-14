"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/lib/i18n/provider";
import type { CameraPermissionState } from "@/hooks/useCamera";

interface CameraFeedProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  permission: CameraPermissionState;
  error: string | null;
  isLoading: boolean;
  loadProgress: number;
  onRetry: () => void;
}

/**
 * Video element with permission and loading states.
 */
export function CameraFeed({
  videoRef,
  permission,
  error,
  isLoading,
  loadProgress,
  onRetry,
}: CameraFeedProps): JSX.Element {
  const { t } = useTranslation();

  useEffect(() => {
    // Ensure video plays when stream attached externally
  }, []);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted" aria-label="Camera feed">
      <video
        ref={videoRef}
        className="h-full w-full object-cover mirror"
        playsInline
        muted
        autoPlay
        aria-hidden="true"
      />
      {(permission === "denied" || permission === "unavailable" || error) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/95 p-6 text-center">
          <p className="text-sm" id="camera-error-desc">
            {error ?? (permission === "denied" ? t("camera.denied") : t("camera.noDevice"))}
          </p>
          <ol className="max-w-sm list-decimal text-left text-xs text-muted-foreground">
            <li>Open browser site settings</li>
            <li>Allow camera access for this site</li>
            <li>Reload the page</li>
          </ol>
          <Button onClick={onRetry} aria-describedby="camera-error-desc">
            {t("camera.retry")}
          </Button>
        </div>
      )}
      {isLoading && permission === "granted" && (
        <div className="absolute inset-x-0 bottom-0 bg-background/80 p-3">
          <p className="mb-2 text-xs">{t("camera.loading")}</p>
          <Progress value={loadProgress * 100} aria-label={t("camera.loading")} />
        </div>
      )}
    </div>
  );
}
