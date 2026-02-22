import { useCallback, useEffect, useRef, useState } from 'react';

interface CameraConfig {
  facingMode: 'user' | 'environment';
  width: number;
  height: number;
  aspectRatio: number;
}

interface CameraState {
  isStreaming: boolean;
  isReady: boolean;
  error: string | null;
}

const DEFAULT_CONFIG: CameraConfig = {
  facingMode: 'environment',
  width: 1920,
  height: 1080,
  aspectRatio: 4 / 3,
};

export function useCamera(config: Partial<CameraConfig> = {}) {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [state, setState] = useState<CameraState>({
    isStreaming: false,
    isReady: false,
    error: null,
  });

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>(
    mergedConfig.facingMode
  );

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setState(prev => ({ ...prev, isStreaming: false }));
  }, []);

  const startStream = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, error: null }));

      if (streamRef.current) {
        stopStream();
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: mergedConfig.width },
          height: { ideal: mergedConfig.height },
        },
        audio: false,
      });

      streamRef.current = mediaStream;

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }

      setState(prev => ({ ...prev, isStreaming: true, isReady: true }));
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to access camera';
      setState(prev => ({
        ...prev,
        isReady: false,
        error: errorMessage,
      }));
    }
  }, [facingMode, mergedConfig]);

  const switchCamera = useCallback(() => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  }, []);

  const capture = useCallback((): string | null => {
    if (!videoRef.current || !state.isStreaming) return null;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.85);
  }, [state.isStreaming]);

  useEffect(() => {
    startStream();
    return () => stopStream();
  }, [startStream, stopStream]);

  return {
    videoRef,
    canvasRef,
    ...state,
    facingMode,
    switchCamera,
    capture,
    startStream,
    stopStream,
  };
}
