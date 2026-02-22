'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, TrendingUp, PieChart, ScanLine } from './icons';

interface SplashScreenProps {
  onComplete: () => void;
  minimumDuration?: number;
}

export function SplashScreen({ onComplete, minimumDuration = 2000 }: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 500);
    }, minimumDuration);

    return () => clearTimeout(timer);
  }, [onComplete, minimumDuration]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700"
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
        >
          <div className="absolute inset-0 overflow-hidden">
            <BackgroundAnimation />
          </div>

          <div className="relative z-10 text-center">
            <LogoAnimation />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="mt-8"
            >
              <h1 className="text-3xl font-bold text-white mb-2">
                Daily Expenses
              </h1>
              <p className="text-blue-100 text-lg">
                Track smarter, spend better
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.5 }}
              className="mt-12"
            >
              <LoadingDots />
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 text-blue-200 text-sm"
          >
            Version 1.0
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LogoAnimation() {
  return (
    <div className="relative w-32 h-32 mx-auto">
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: 'spring',
          stiffness: 200,
          damping: 15,
          delay: 0.2,
        }}
      >
        <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center shadow-2xl">
          <DollarSign className="w-12 h-12 text-blue-600" />
        </div>
      </motion.div>

      <motion.div
        className="absolute -top-2 -right-2"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.6, type: 'spring' }}
      >
        <BadgeIcon icon={<ScanLine className="w-4 h-4" />} />
      </motion.div>

      <motion.div
        className="absolute -bottom-1 -left-1"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.7, type: 'spring' }}
      >
        <BadgeIcon icon={<TrendingUp className="w-4 h-4" />} />
      </motion.div>

      <motion.div
        className="absolute top-1/2 -left-6 -translate-y-1/2"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.8, type: 'spring' }}
      >
        <BadgeIcon icon={<PieChart className="w-4 h-4" />} />
      </motion.div>
    </div>
  );
}

function BadgeIcon({ icon }: { icon: React.ReactNode }) {
  return (
    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg text-blue-600">
      {icon}
    </div>
  );
}

function LoadingDots() {
  return (
    <div className="flex items-center justify-center gap-2">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-3 h-3 bg-white rounded-full"
          initial={{ scale: 0.5, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            duration: 0.4,
            repeat: Infinity,
            repeatType: 'reverse',
            delay: i * 0.15,
          }}
        />
      ))}
    </div>
  );
}

function BackgroundAnimation() {
  return (
    <>
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute opacity-10"
          initial={{
            x: Math.random() * 400 - 200,
            y: Math.random() * 400 - 200,
          }}
          animate={{
            x: [null, Math.random() * 100 - 50],
            y: [null, Math.random() * 100 - 50],
          }}
          transition={{
            duration: Math.random() * 3 + 2,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
          }}
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
        >
          <DollarSign
            className="w-16 h-16 text-white"
            style={{ transform: `rotate(${Math.random() * 360}deg)` }}
          />
        </motion.div>
      ))}

      <motion.div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 0%, rgba(0,0,0,0.1) 100%)',
        }}
      />
    </>
  );
}

export default SplashScreen;
