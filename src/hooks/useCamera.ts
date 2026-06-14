"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadSettings } from "@/lib/storage";

export type CameraPermissionState = "prompt" | "granted" | "denied" | "unavailable";

export interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement>;
  stream: MediaStream | null;
  devices: MediaDeviceInfo[];
  selectedDeviceId: string | null;
  permission: CameraPermissionState;
  error: string | null;
  startCamera: (deviceId?: string | null) => Promise<void>;
  stopCamera: () => void;
  refreshDevices: () => Promise<void>;
}

/**
 * Manages camera device enumeration, permissions, and video stream lifecycle.
 */
export function useCamera(): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [permission, setPermission] = useState<CameraPermissionState>("prompt");
  const [error, setError] = useState<string | null>(null);

  const stopCamera = useCallback((): void => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const refreshDevices = useCallback(async (): Promise<void> => {
    if (!navigator.mediaDevices) {
      setPermission("unavailable");
      return;
    }
    const allDevices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = allDevices.filter((d) => d.kind === "videoinput");
    setDevices(videoDevices);
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string | null): Promise<void> => {
      setError(null);
      if (!navigator.mediaDevices) {
        setPermission("unavailable");
        setError("Camera API not available");
        return;
      }

      const settings = loadSettings();
      const targetId = deviceId ?? settings.cameraDeviceId ?? undefined;

      try {
        stopCamera();
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            deviceId: targetId ? { exact: targetId } : undefined,
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: targetId ? undefined : "user",
          },
          audio: false,
        });

        streamRef.current = mediaStream;
        setStream(mediaStream);
        setPermission("granted");
        setSelectedDeviceId(targetId ?? mediaStream.getVideoTracks()[0]?.getSettings().deviceId ?? null);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          await videoRef.current.play();
        }

        await refreshDevices();
      } catch (err) {
        const name = err instanceof DOMException ? err.name : "Error";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setPermission("denied");
          setError("Camera permission denied");
        } else if (name === "NotFoundError") {
          setPermission("unavailable");
          setError("No camera found");
        } else {
          setError(err instanceof Error ? err.message : "Camera error");
        }
      }
    },
    [refreshDevices, stopCamera],
  );

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    stream,
    devices,
    selectedDeviceId,
    permission,
    error,
    startCamera,
    stopCamera,
    refreshDevices,
  };
}
