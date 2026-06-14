import type { HandLandmark } from "@/types/gesture";
import { normalizeLandmarks, landmarksToVector } from "@/lib/utils/normalizeLandmarks";

/**
 * Converts raw MediaPipe landmarks to a normalized 63-float vector.
 */
export function normalizedLandmarksToVector(
  landmarks: HandLandmark[],
): number[] {
  const normalized = normalizeLandmarks(landmarks);
  return landmarksToVector(normalized);
}

/**
 * Computes motion magnitude between two landmark frames.
 */
export function computeMotionMagnitude(
  prev: number[],
  curr: number[],
): number {
  let sum = 0;
  const len = Math.min(prev.length, curr.length);
  for (let i = 0; i < len; i++) {
    const p = prev[i] ?? 0;
    const c = curr[i] ?? 0;
    sum += Math.abs(c - p);
  }
  return sum / len;
}
