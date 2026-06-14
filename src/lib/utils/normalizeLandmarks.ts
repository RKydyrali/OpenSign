import type { HandLandmark, NormalizedLandmarks } from "@/types/gesture";
import { LANDMARK_COUNT } from "@/types/gesture";

const WRIST_INDEX = 0;

/**
 * Normalizes landmarks relative to wrist with scale invariance.
 */
export function normalizeLandmarks(landmarks: HandLandmark[]): NormalizedLandmarks {
  if (landmarks.length < LANDMARK_COUNT) {
    return landmarks.map((point) => ({ ...point }));
  }

  const wrist = landmarks[WRIST_INDEX];
  if (!wrist) {
    return landmarks.map((point) => ({ ...point }));
  }

  const middleMcp = landmarks[9];
  const scale =
    middleMcp !== undefined
      ? Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y, middleMcp.z - wrist.z) || 1
      : 1;

  return landmarks.map((point) => ({
    x: (point.x - wrist.x) / scale,
    y: (point.y - wrist.y) / scale,
    z: (point.z - wrist.z) / scale,
  }));
}

/**
 * Flattens normalized landmarks into a 63-float feature vector.
 */
export function landmarksToVector(landmarks: NormalizedLandmarks): number[] {
  const vector: number[] = [];
  for (const point of landmarks) {
    vector.push(point.x, point.y, point.z);
  }
  return vector;
}

/**
 * Computes Euclidean distance between two landmarks.
 */
export function landmarkDistance(a: HandLandmark, b: HandLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
