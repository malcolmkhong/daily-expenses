import { useCallback, useState } from 'react';
import { useCamera } from '@/hooks/use-camera';
import { Camera, FlipHorizontal, ImagePlus, X } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (imageDataUrl: string) => void;
  onClose: () => void;
  onGallerySelect?: (file: File) => void;
}

export function CameraCapture({
  onCapture,
  onClose,
  onGallerySelect,
}: CameraCaptureProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const {
    videoRef,
    isStreaming,
    error,
    switchCamera,
    capture,
    startStream,
  } = useCamera();

  const handleCapture = useCallback(() => {
    setIsCapturing(true);
    setTimeout(() => {
      const imageDataUrl = capture();
      if (imageDataUrl) {
        setPreviewImage(imageDataUrl);
      }
      setIsCapturing(false);
    }, 100);
  }, [capture]);

  const handleConfirm = useCallback(() => {
    if (previewImage) {
      onCapture(previewImage);
    }
  }, [previewImage, onCapture]);

  const handleRetake = useCallback(() => {
    setPreviewImage(null);
  }, []);

  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file && onGallerySelect) {
        onGallerySelect(file);
      }
    },
    [onGallerySelect]
  );

  if (previewImage) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col">
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={onClose}
            className="p-2 bg-black/50 rounded-full text-white hover:bg-black/70"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <img
            src={previewImage}
            alt="Captured receipt"
            className="max-w-full max-h-full object-contain"
          />
        </div>
        <div className="p-6 flex gap-4">
          <button
            onClick={handleRetake}
            className="flex-1 py-4 bg-gray-600 text-white rounded-lg font-medium"
          >
            Retake
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-4 bg-primary-600 text-white rounded-lg font-medium"
          >
            Confirm
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center">
        <button
          onClick={onClose}
          className="p-2 bg-black/50 rounded-full text-white hover:bg-black/70"
        >
          <X className="w-6 h-6" />
        </button>
        <span className="text-white font-medium">Scan Receipt</span>
        <div className="w-10" />
      </div>

      <div className="flex-1 relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
        {isCapturing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {!isStreaming && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white">
              <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p>Starting camera...</p>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="text-center text-white bg-red-600/80 p-6 rounded-lg">
              <p className="font-medium">Camera Error</p>
              <p className="text-sm mt-1">{error}</p>
              <button
                onClick={startStream}
                className="mt-4 px-4 py-2 bg-white text-red-600 rounded-lg font-medium"
              >
                Retry
              </button>
            </div>
          </div>
        )}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 border-2 border-white/30 m-16 rounded-lg" />
          <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-white/20" />
          <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/20" />
        </div>
      </div>

      <div className="p-6 flex items-center justify-center gap-8">
        <label className="p-4 bg-gray-800 rounded-full cursor-pointer hover:bg-gray-700 transition-colors">
          <ImagePlus className="w-6 h-6 text-white" />
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>

        <button
          onClick={handleCapture}
          disabled={!isStreaming || isCapturing}
          className="w-20 h-20 rounded-full border-4 border-white bg-white/20 flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50"
        >
          <div className="w-16 h-16 rounded-full bg-white" />
        </button>

        <button
          onClick={switchCamera}
          disabled={!isStreaming}
          className="p-4 bg-gray-800 rounded-full cursor-pointer hover:bg-gray-700 transition-colors disabled:opacity-50"
        >
          <FlipHorizontal className="w-6 h-6 text-white" />
        </button>
      </div>

      <div className="p-4 text-center">
        <p className="text-white/70 text-sm">
          Position receipt within the frame
        </p>
      </div>
    </div>
  );
}
