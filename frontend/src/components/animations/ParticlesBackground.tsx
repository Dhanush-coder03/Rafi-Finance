import React from 'react';
import { motion } from 'framer-motion';

/**
 * Layered animated backdrop: drifting aurora blobs, perspective grid floor,
 * animated chart lines and a soft vignette. Used on the login screen.
 */
export const ParticlesBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {/* Aurora blobs */}
      <motion.div
        className="absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] rounded-full bg-blue-600/25 blur-[140px]"
        animate={{ x: [0, 80, -40, 0], y: [0, 60, 120, 0], scale: [1, 1.15, 0.95, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-[20%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-emerald-500/15 blur-[150px]"
        animate={{ x: [0, -90, 30, 0], y: [0, -70, -20, 0], scale: [1, 0.9, 1.1, 1] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-[30%] left-[35%] w-[35vw] h-[35vw] rounded-full bg-amber-500/15 blur-[130px]"
        animate={{ x: [0, 120, -80, 0], y: [0, -80, 40, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-[5%] right-[15%] w-[25vw] h-[25vw] rounded-full bg-fuchsia-600/10 blur-[120px]"
        animate={{ x: [0, -60, 40, 0], y: [0, 90, 30, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Perspective grid floor */}
      <div className="absolute inset-x-0 bottom-0 h-[55vh] [perspective:600px] overflow-hidden">
        <div
          className="absolute inset-x-[-50%] bottom-[-10%] h-[200%] origin-bottom animate-grid-flow"
          style={{
            transform: 'rotateX(62deg)',
            backgroundImage:
              'linear-gradient(to right, rgba(56,189,248,.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,.14) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'linear-gradient(to top, black 10%, transparent 75%)',
            WebkitMaskImage: 'linear-gradient(to top, black 10%, transparent 75%)',
          }}
        />
      </div>

      {/* Animated market lines */}
      <svg className="absolute bottom-[8%] left-0 w-full opacity-30" height="260" viewBox="0 0 1440 260" fill="none" preserveAspectRatio="none">
        <defs>
          <linearGradient id="pbLine1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
            <stop offset="40%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <linearGradient id="pbFill1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d="M0,200 C200,180 260,120 420,140 C580,160 640,60 820,80 C1000,100 1080,30 1240,40 C1340,46 1400,20 1440,10 L1440,260 L0,260 Z"
          fill="url(#pbFill1)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2 }}
        />
        <motion.path
          d="M0,200 C200,180 260,120 420,140 C580,160 640,60 820,80 C1000,100 1080,30 1240,40 C1340,46 1400,20 1440,10"
          stroke="url(#pbLine1)"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1] }}
          transition={{ duration: 6, times: [0, 0.6, 1], repeat: Infinity, repeatDelay: 1 }}
        />
        <motion.path
          d="M0,230 C240,210 380,190 560,200 C760,210 880,140 1060,150 C1220,158 1340,110 1440,100"
          stroke="#60a5fa"
          strokeOpacity="0.6"
          strokeWidth="2"
          strokeDasharray="6 8"
          animate={{ strokeDashoffset: [0, -140] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* Noise + vignette */}
      <div className="absolute inset-0 noise-overlay opacity-[0.035]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(2,6,15,0.85)_100%)]" />
    </div>
  );
};

/**
 * Subtle, low-cost ambient background for the inner application shell.
 */
export const AppAmbientBackground: React.FC = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
    <motion.div
      className="absolute -top-[20%] left-[20%] w-[45vw] h-[45vw] rounded-full bg-blue-600/[0.10] blur-[140px]"
      animate={{ x: [0, 100, -60, 0], y: [0, 50, 20, 0] }}
      transition={{ duration: 34, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute bottom-[-25%] right-[-5%] w-[50vw] h-[50vw] rounded-full bg-emerald-500/[0.07] blur-[150px]"
      animate={{ x: [0, -80, 40, 0], y: [0, -40, -80, 0] }}
      transition={{ duration: 40, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute top-[40%] -left-[10%] w-[30vw] h-[30vw] rounded-full bg-amber-500/[0.06] blur-[130px]"
      animate={{ x: [0, 90, 0], y: [0, -60, 0] }}
      transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
    />
    <div
      className="absolute inset-0 opacity-[0.025]"
      style={{
        backgroundImage:
          'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        maskImage: 'radial-gradient(ellipse at top, black 20%, transparent 70%)',
        WebkitMaskImage: 'radial-gradient(ellipse at top, black 20%, transparent 70%)',
      }}
    />
    <div className="absolute inset-0 noise-overlay opacity-[0.025]" />
  </div>
);
