"use client";

import type { HandLandmark } from "@/types/gesture";
import { LandmarkCanvas } from "@/components/camera/LandmarkCanvas";

interface HandOverlayProps {
  landmarks: HandLandmark[] | null;
  showSkeleton: boolean;
}

/**
 * Optional skeleton overlay wrapper for camera feed.
 */
export function HandOverlay({ landmarks, showSkeleton }: HandOverlayProps): JSX.Element {
  return (
    <LandmarkCanvas
      landmarks={landmarks}
      width={640}
      height={480}
      visible={showSkeleton}
    />
  );
}
