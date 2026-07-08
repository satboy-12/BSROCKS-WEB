import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Database, Award, Wifi } from 'lucide-react';
import BRocksLogo from './BRocksLogo';

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startupSteps = [
      { text: 'Initializing Firebase App Instance...', delay: 400, weight: 15 },
      { text: 'Connecting to Cloud Firestore DB (us-central1)...', delay: 800, weight: 35 },
      { text: 'Validating Attribute-Based Access Control (ABAC) Rules...', delay: 1200, weight: 60 },
      { text: 'Syncing Offline Persistence Queue...', delay: 1600, weight: 80 },
      { text: 'Securing Transport Layer / Session Handshake...', delay: 2000, weight: 100 },
    ];

    startupSteps.forEach((step, idx) => {
      setTimeout(() => {
        setLogs((prev) => [...prev, step.text]);
        setProgress(step.weight);
      }, step.delay);
    });

    const timer = setTimeout(() => {
      onComplete();
    }, 2400);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF8F1] to-[#FFF3E0] flex flex-col items-center justify-center p-6 select-none">
      <div className="max-w-md w-full text-center flex flex-col items-center">
        {/* Animated Brand Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, type: 'spring' }}
          className="relative p-6 flex flex-col items-center justify-center mb-6"
        >
          {/* Subtle Outer Glow Aura */}
          <div className="absolute inset-0 bg-orange-500/10 rounded-full blur-2xl animate-pulse scale-90" />
          
          <BRocksLogo size="xl" />
          
          <p className="text-[#F57C00] font-semibold text-[10px] tracking-widest uppercase mt-4">
            Enterprise Event Management Platform
          </p>
        </motion.div>

        {/* Animated Progress Bar */}
        <div className="w-64 h-1.5 bg-orange-100 rounded-full mt-10 overflow-hidden relative">
          <motion.div
            className="h-full bg-gradient-to-r from-[#F57C00] to-[#FFC107] rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* System Logs Simulation */}
        <div className="mt-8 h-24 flex flex-col justify-end items-center max-w-sm">
          <div className="font-mono text-[10px] text-gray-500 space-y-1 text-center w-full max-h-24 overflow-hidden">
            {logs.slice(-3).map((log, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 0.7, y: 0 }}
                className="truncate"
              >
                {log}
              </motion.div>
            ))}
          </div>
        </div>

        {/* System Credentials Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="absolute bottom-6 flex items-center gap-4 text-[11px] text-gray-400 font-medium"
        >
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>RBAC Protected</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
          <div className="flex items-center gap-1">
            <Database className="w-3.5 h-3.5 text-blue-500" />
            <span>Firestore Core</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
          <div className="flex items-center gap-1">
            <Wifi className="w-3.5 h-3.5 text-[#F57C00]" />
            <span>Connected</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
