import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface AnimatedScanningOverlayProps {
    imageUrl: string;
}

export function AnimatedScanningOverlay({ imageUrl }: AnimatedScanningOverlayProps) {
    const [dots, setDots] = useState('');

    // Simple dot animation for the text
    useEffect(() => {
        const interval = setInterval(() => {
            setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
        }, 500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-2 font-mono">
                    AI Auto-Categorization
                </h2>
                <p className="text-primary-400 font-mono text-sm uppercase tracking-widest">
                    Extracting Line Items{dots}
                </p>
            </div>

            {/* The Image Container with the Scanning Effect */}
            <div className="relative w-full max-w-sm aspect-[3/4] bg-gray-900 rounded-xl overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(34,197,94,0.1)]">
                {/* The captured image */}
                <img
                    src={imageUrl}
                    alt="Scanning target"
                    className="w-full h-full object-contain opacity-50"
                />

                {/* The green scanning laser line moving down */}
                <motion.div
                    className="absolute left-0 right-0 h-1 bg-primary-500 shadow-[0_0_20px_4px_rgba(34,197,94,0.6)] z-20"
                    initial={{ top: '0%' }}
                    animate={{ top: '100%' }}
                    transition={{
                        duration: 2.5,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        ease: "easeInOut"
                    }}
                />

                {/* A semi-transparent green wash that follows the laser */}
                <motion.div
                    className="absolute left-0 right-0 bg-gradient-to-t from-primary-500/20 to-transparent z-10"
                    initial={{ top: '-20%', height: '20%' }}
                    animate={{ top: '100%' }}
                    transition={{
                        duration: 2.5,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        ease: "easeInOut"
                    }}
                />

                {/* Decorative corner brackets (top left) */}
                <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-primary-500 z-30" />
                {/* top right */}
                <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-primary-500 z-30" />
                {/* bottom left */}
                <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-primary-500 z-30" />
                {/* bottom right */}
                <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-primary-500 z-30" />
            </div>

            <div className="mt-8 space-y-3 w-full max-w-sm">
                <LoadingStep text="Reading store information" delay={0} />
                <LoadingStep text="Extracting prices and items" delay={1} />
                <LoadingStep text="Predicting categories via LLM" delay={2} />
            </div>
        </div>
    );
}

function LoadingStep({ text, delay }: { text: string; delay: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay * 0.8, duration: 0.5 }}
            className="flex items-center gap-3 text-sm font-mono"
        >
            <div className="w-4 h-4 rounded-full border border-primary-500 flex items-center justify-center">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: delay * 0.8 + 0.3, duration: 0.2 }}
                    className="w-2 h-2 bg-primary-500 rounded-full"
                />
            </div>
            <span className="text-gray-300">{text}</span>
        </motion.div>
    );
}
