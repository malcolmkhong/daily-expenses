'use client';

import { useRouter } from 'next/navigation';
import { Camera, Plus } from 'lucide-react';

export function ScanButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push('/scan')}
      className="fixed bottom-24 right-4 w-16 h-16 bg-primary-600 rounded-full shadow-lg flex items-center justify-center text-white hover:bg-primary-700 transition-colors"
    >
      <Camera className="w-8 h-8" />
    </button>
  );
}
