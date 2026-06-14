"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HandLandmark } from "@/types/gesture";
import { createHandTracker, type HandTracker } from "@/lib/mediapipe/handTracker";

export interface UseMediaPipeOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  onLandmarks: (landmarks: HandLandmark[] | null) => void;
}

export interface UseMediaPipeResult {
  isLoading: boolean;
  loadProgress: number;
  fps: number;
  error: string | null;
}

/**
 * Runs MediaPipe Hands detection loop via requestAnimationFrame (useRef-based).
 */
export function useMediaPipe({
  videoRef,
  enabled,
  onLandmarks,
}: UseMediaPipeOptions): UseMediaPipeResult {
  const trackerRef = useRef<HandTracker | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number>(0);
  const frameCountRef = useRef(0);
  const fpsTimerRef = useRef<number>(Date.now());
  const onLandmarksRef = useRef(onLandmarks);

  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [fps, setFps] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onLandmarksRef.current = onLandmarks;
  }, [onLandmarks]);

  const stopLoop = useCallback((): void => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      stopLoop();
      return;
    }

    let mounted = true;

    const runLoop = async (): Promise<void> => {
      const video = videoRef.current;
      const tracker = trackerRef.current;
      if (!tracker || !video || video.readyState < 2) {
        rafRef.current = requestAnimationFrame(() => {
          void runLoop();
        });
        return;
      }

      const now = performance.now();
      if (now !== lastTimestampRef.current) {
        lastTimestampRef.current = now;
        try {
          await tracker.detectForVideo(video, now);
          frameCountRef.current += 1;
          const elapsed = Date.now() - fpsTimerRef.current;
          if (elapsed >= 1000) {
            setFps(Math.round((frameCountRef.current * 1000) / elapsed));
            frameCountRef.current = 0;
            fpsTimerRef.current = Date.now();
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : "Detection error");
        }
      }

      if (mounted) {
        rafRef.current = requestAnimationFrame(() => {
          void runLoop();
        });
      }
    };

    const init = async (): Promise<void> => {
      try {
        setIsLoading(true);
        const tracker = await createHandTracker({
          onResults: (landmarks) => onLandmarksRef.current(landmarks),
          onLoadProgress: setLoadProgress,
        });
        if (!mounted) {
          tracker.close();
          return;
        }
        trackerRef.current = tracker;
        await tracker.initialize();
        setIsLoading(false);
        rafRef.current = requestAnimationFrame(() => {
          void runLoop();
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "MediaPipe init failed");
        setIsLoading(false);
      }
    };

    void init();

    return () => {
      mounted = false;
      stopLoop();
      trackerRef.current?.close();
      trackerRef.current = null;
    };
  }, [enabled, videoRef, stopLoop]);

  return { isLoading, loadProgress, fps, error };
}
