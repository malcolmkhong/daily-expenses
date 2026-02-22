'use client';

import { useState, useEffect } from 'react';
import { SplashScreen } from '@/components/splash';

export function AppLoader({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState(true);
  const [hasSeenSplash, setHasSeenSplash] = useState(false);

  useEffect(() => {
    const hasSeen = localStorage.getItem('hasSeenSplash');
    if (hasSeen) {
      setShowSplash(false);
      setHasSeenSplash(true);
    }
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    localStorage.setItem('hasSeenSplash', 'true');
    setHasSeenSplash(true);
  };

  if (!hasSeenSplash && showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} minimumDuration={2500} />;
  }

  return <>{children}</>;
}

export default AppLoader;
