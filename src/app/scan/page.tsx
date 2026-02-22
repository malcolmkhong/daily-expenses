'use client';

import { useState, useRef } from 'react';
import { Camera, Upload, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CameraCapture } from '@/components/scanner/camera-capture';
import { ReceiptQualityDialog } from '@/components/scanner/receipt-quality-dialog';
import { AnimatedScanningOverlay } from '@/components/scanner/animated-scanning-overlay';

export default function ScanPage() {
  const router = useRouter();
  const [showCamera, setShowCamera] = useState(false);
  const [scanHistory, setScanHistory] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [qaError, setQaError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = async (base64Image: string) => {
    setIsProcessing(true);
    setCurrentImage(base64Image);
    setQaError(null);
    try {
      const res = await fetch('/api/ocr/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ base64Image }),
      });

      const data = await res.json();
      if (!data.success) {
        setQaError(data.error || 'Failed to analyze the receipt.');
        setIsProcessing(false);
        return;
      }

      // Save to session storage for the review page to pick up
      sessionStorage.setItem('pendingReceiptImage', base64Image);
      sessionStorage.setItem('pendingReceiptData', JSON.stringify(data.data));

      setIsProcessing(false);
      setCurrentImage(null);

      router.push('/scan/review');

    } catch (err: any) {
      setQaError(err.message || 'An unexpected error occurred.');
      setIsProcessing(false);
      setCurrentImage(null);
    }
  };

  const handleCapture = async (imageDataUrl: string) => {
    setShowCamera(false);
    await processImage(imageDataUrl);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        await processImage(base64);
      }
    };
    reader.readAsDataURL(file);

    // reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {showCamera && (
        <CameraCapture
          onCapture={handleCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      {/* AI Animated Scanning Effect */}
      {isProcessing && currentImage && (
        <AnimatedScanningOverlay imageUrl={currentImage} />
      )}

      {/* Reusable Quality Error Dialog */}
      <ReceiptQualityDialog
        isOpen={!!qaError}
        onClose={() => setQaError(null)}
        errorMessage={qaError || ''}
      />

      <main className="max-w-lg mx-auto p-4">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Scan Receipt</h1>
          <p className="text-gray-600">Capture or upload a receipt</p>
        </header>

        <div className="space-y-4">
          <button
            onClick={() => setShowCamera(true)}
            disabled={isProcessing}
            className="w-full py-16 bg-primary-600 rounded-xl flex flex-col items-center gap-3 text-white hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            {isProcessing ? (
              <Loader2 className="w-12 h-12 animate-spin" />
            ) : (
              <Camera className="w-12 h-12" />
            )}
            <span className="text-lg font-medium">{isProcessing ? 'Analyzing Receipt...' : 'Take Photo'}</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-gray-50 px-4 text-sm text-gray-500">or</span>
            </div>
          </div>

          <label className={`w-full py-8 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center gap-3 text-gray-600 hover:border-primary-600 hover:text-primary-600 cursor-pointer transition-colors ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}>
            <Upload className="w-10 h-10" />
            <span className="font-medium">Upload from Gallery</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileUpload}
              disabled={isProcessing}
              ref={fileInputRef}
            />
          </label>
        </div>

        {scanHistory.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Scans
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {scanHistory.map((image, index) => (
                <div
                  key={index}
                  className="aspect-square bg-gray-200 rounded-lg overflow-hidden"
                >
                  <img
                    src={image}
                    alt={`Scan ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
