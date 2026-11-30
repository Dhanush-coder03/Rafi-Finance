import React from 'react';
import { motion } from 'framer-motion';

export const ParticlesBackground: React.FC = () => {
  // Generate stable coin positions
  const coins = [
    { id: 1, top: '15%', left: '10%', delay: 0, duration: 6, size: 24 },
    { id: 2, top: '35%', left: '85%', delay: 1.5, duration: 8, size: 32 },
    { id: 3, top: '70%', left: '15%', delay: 2, duration: 7, size: 28 },
    { id: 4, top: '80%', left: '75%', delay: 0.5, duration: 9, size: 20 },
    { id: 5, top: '25%', left: '60%', delay: 3, duration: 7.5, size: 26 },
    { id: 6, top: '55%', left: '40%', delay: 2.5, duration: 8.5, size: 18 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Background gradient mesh */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-600/10 blur-[140px]" />
      <div className="absolute top-[40%] right-[30%] w-[400px] h-[400px] rounded-full bg-amber-500/10 blur-[130px]" />

      {/* Subtle Financial Grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Floating Rupee Coins */}
      {coins.map((coin) => (
        <motion.div
          key={coin.id}
          className="absolute flex items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-amber-950 font-black shadow-lg shadow-amber-500/20 border border-amber-200/40 select-none opacity-40 hover:opacity-80 transition-opacity"
          style={{
            top: coin.top,
            left: coin.left,
            width: coin.size,
            height: coin.size,
            fontSize: coin.size * 0.5,
          }}
          animate={{
            y: [-15, 15, -15],
            rotate: [0, 360],
            scale: [0.9, 1.1, 0.9],
          }}
          transition={{
            duration: coin.duration,
            delay: coin.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          ₹
        </motion.div>
      ))}

      {/* Subtle Financial Chart Curves in the background */}
      <svg
        className="absolute bottom-0 left-0 w-full opacity-10"
        height="240"
        viewBox="0 0 1440 240"
        fill="none"
        preserveAspectRatio="none"
      >
        <motion.path
          d="M0,160 C320,80 420,220 720,120 C1020,20 1120,180 1440,60 L1440,240 L0,240 Z"
          fill="url(#chartGrad1)"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 3, ease: 'easeInOut' }}
        />
        <motion.path
          d="M0,190 C360,110 500,210 820,100 C1140,0 1280,140 1440,90"
          stroke="#10b981"
          strokeWidth="3"
          strokeDasharray="6 6"
        />
        <defs>
          <linearGradient id="chartGrad1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e40af" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#1e40af" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
