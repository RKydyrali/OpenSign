import type { HandLandmark } from "@/types/gesture";

export type HandResultsCallback = (landmarks: HandLandmark[] | null) => void;

const MEDIAPIPE_BASE = "/models/mediapipe";

export interface HandTrackerOptions {
  onResults: HandResultsCallback;
  onLoadProgress?: (progress: number) => void;
}

export interface HandTracker {
  initialize: () => Promise<void>;
  detectForVideo: (video: HTMLVideoElement, timestamp: number) => Promise<void>;
  close: () => void;
}

/**
 * Creates a MediaPipe Hands tracker using legacy WASM assets.
 */
export async function createHandTracker(
  options: HandTrackerOptions,
): Promise<HandTracker> {
  const { Hands } = await import("@mediapipe/hands");

  const hands = new Hands({
    locateFile: (file: string) => `${MEDIAPIPE_BASE}/${file}`,
  });

  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 0,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.5,
  });

  hands.onResults((results) => {
    const raw = results.multiHandLandmarks?.[0];
    if (!raw) {
      options.onResults(null);
      return;
    }
    const landmarks: HandLandmark[] = raw.map((point) => ({
      x: point.x,
      y: point.y,
      z: point.z,
    }));
    options.onResults(landmarks);
  });

  let initialized = false;

  return {
    async initialize(): Promise<void> {
      if (initialized) {
        return;
      }
      options.onLoadProgress?.(0.3);
      await hands.initialize();
      options.onLoadProgress?.(1);
      initialized = true;
    },
    async detectForVideo(video: HTMLVideoElement, timestamp: number): Promise<void> {
      if (!initialized) {
        await hands.initialize();
        initialized = true;
      }
      await hands.send({ image: video, timestamp } as Parameters<typeof hands.send>[0]);
    },
    close(): void {
      hands.close();
      initialized = false;
    },
  };
}
