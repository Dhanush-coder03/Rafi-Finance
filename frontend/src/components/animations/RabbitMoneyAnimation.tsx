import React from 'react';
import { motion } from 'framer-motion';

interface RabbitProps {
  mode?: 'runningAcross' | 'securing' | 'compact';
  label?: string;
}

export const RabbitMoneyAnimation: React.FC<RabbitProps> = ({
  mode = 'runningAcross',
  label = 'Securing Your Finance Dashboard...',
}) => {
  if (mode === 'securing') {
    return (
      <div className="flex flex-col items-center justify-center p-6 space-y-6">
        <div className="relative w-56 h-56 flex items-center justify-center">
          {/* Orbit rings */}
          <div className="absolute inset-0 rounded-full border border-slate-700/50" />
          <div className="absolute inset-0 rounded-full animate-spin-slow" style={{ background: 'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,.9) 70deg, transparent 90deg)', WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))', mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))' }} />
          <div className="absolute inset-5 rounded-full border border-dashed border-emerald-500/30 animate-spin-reverse" />
          <div className="absolute inset-0 rounded-full bg-amber-400/5 blur-xl" />

          {/* Orbiting coins */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0"
              animate={{ rotate: 360 }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'linear', delay: -i * (3.2 / 3) }}
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 text-[10px] font-black text-amber-950 flex items-center justify-center shadow-lg shadow-amber-500/50">
                ₹
              </div>
            </motion.div>
          ))}

          {/* Coins raining into the bag */}
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={`rain-${i}`}
              className="absolute top-6 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-600 shadow shadow-amber-500/40"
              style={{ left: `${38 + i * 6}%` }}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: [-10, 70], opacity: [0, 1, 0], scale: [1, 0.6] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2, ease: 'easeIn' }}
            />
          ))}

        <motion.div
          animate={{
            y: [0, -10, 0],
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative"
        >
          {/* Running Rabbit SVG Graphic */}
          <svg
            width="120"
            height="100"
            viewBox="0 0 120 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-lg"
          >
            {/* Trail dust particles */}
            <motion.circle
              cx="15"
              cy="85"
              r="4"
              fill="#fbbf24"
              initial={{ opacity: 0.8, scale: 1, x: 0 }}
              animate={{ opacity: 0, scale: 2, x: -20 }}
              transition={{ repeat: Infinity, duration: 0.5 }}
            />
            <motion.circle
              cx="25"
              cy="80"
              r="3"
              fill="#fbbf24"
              initial={{ opacity: 0.8, scale: 1, x: 0 }}
              animate={{ opacity: 0, scale: 1.8, x: -15 }}
              transition={{ repeat: Infinity, duration: 0.4, delay: 0.1 }}
            />

            {/* Back Foot */}
            <motion.ellipse
              cx="35"
              cy="85"
              rx="12"
              ry="5"
              fill="#e2e8f0"
              animate={{ rotate: [-20, 30, -20] }}
              transition={{ repeat: Infinity, duration: 0.4 }}
            />

            {/* Fluffy Tail */}
            <circle cx="28" cy="60" r="8" fill="#f8fafc" />

            {/* Body */}
            <ellipse cx="55" cy="62" rx="26" ry="18" fill="#f1f5f9" />

            {/* Money Bag slung over shoulder */}
            <g transform="translate(48, 40)">
              {/* Bag Body */}
              <motion.path
                d="M 5,20 C 0,35 30,35 25,20 C 22,12 8,12 5,20 Z"
                fill="#d97706"
                stroke="#b45309"
                strokeWidth="1.5"
                animate={{ rotate: [-6, 6, -6] }}
                transition={{ repeat: Infinity, duration: 0.4 }}
              />
              {/* Bag string */}
              <path d="M 12,14 C 15,10 18,10 20,14" stroke="#78350f" strokeWidth="2" />
              {/* Bag neck */}
              <ellipse cx="15" cy="14" rx="5" ry="2" fill="#b45309" />
              {/* Rupee Symbol on Bag */}
              <text
                x="15"
                y="28"
                fontSize="11"
                fontWeight="bold"
                fill="#fef3c7"
                textAnchor="middle"
                fontFamily="sans-serif"
              >
                ₹
              </text>
            </g>

            {/* Front Leg */}
            <motion.ellipse
              cx="75"
              cy="82"
              rx="10"
              ry="5"
              fill="#e2e8f0"
              animate={{ rotate: [30, -20, 30] }}
              transition={{ repeat: Infinity, duration: 0.4 }}
            />

            {/* Head */}
            <circle cx="82" cy="46" r="15" fill="#f8fafc" />

            {/* Ears */}
            <motion.path
              d="M 76,34 C 70,10 82,10 82,32"
              fill="#fed7aa"
              stroke="#f1f5f9"
              strokeWidth="3"
              animate={{ rotate: [-8, 8, -8] }}
              transition={{ repeat: Infinity, duration: 0.4 }}
            />
            <motion.path
              d="M 84,33 C 86,6 98,12 88,34"
              fill="#fed7aa"
              stroke="#f1f5f9"
              strokeWidth="3"
              animate={{ rotate: [8, -8, 8] }}
              transition={{ repeat: Infinity, duration: 0.4 }}
            />

            {/* Cute Eye */}
            <circle cx="89" cy="44" r="2.5" fill="#0f172a" />
            <circle cx="90" cy="43" r="1" fill="#ffffff" />

            {/* Pink Nose */}
            <ellipse cx="96" cy="47" rx="2" ry="1.5" fill="#fb7185" />

            {/* Floating Golden Coin */}
            <motion.g
              animate={{
                y: [-5, -25],
                opacity: [1, 0],
                scale: [0.8, 1.2],
              }}
              transition={{
                repeat: Infinity,
                duration: 0.8,
              }}
            >
              <circle cx="95" cy="20" r="7" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
              <text x="95" y="23" fontSize="8" fontWeight="bold" fill="#78350f" textAnchor="middle">
                ₹
              </text>
            </motion.g>
          </svg>
        </motion.div>
        </div>

        <div className="w-full max-w-xs space-y-3">
          <div className="flex items-center justify-center space-x-2 text-amber-300 font-semibold tracking-wide text-sm">
            <span className="relative flex w-2 h-2">
              <span className="absolute inset-0 rounded-full bg-emerald-400 animate-pulse-ring" />
              <span className="relative w-2 h-2 rounded-full bg-emerald-400" />
            </span>
            <span>{label}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800/80 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-400"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.4, ease: [0.4, 0, 0.2, 1] }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            <span>Encrypting</span>
            <span>Verifying</span>
            <span>Unlocking</span>
          </div>
        </div>
      </div>
    );
  }

  // Running across screen in background
  return (
    <div className="w-full overflow-hidden pointer-events-none py-2 select-none">
      <motion.div
        className="flex items-center space-x-4"
        initial={{ x: '-15%' }}
        animate={{ x: '115%' }}
        transition={{
          repeat: Infinity,
          duration: 10,
          ease: 'linear',
        }}
      >
        <div className="relative flex items-center">
          {/* Cute Rabbit SVG */}
          <motion.div
            animate={{
              y: [0, -8, 0],
            }}
            transition={{
              duration: 0.45,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <svg width="100" height="75" viewBox="0 0 120 100" fill="none">
              {/* Back Foot */}
              <ellipse cx="35" cy="85" rx="12" ry="5" fill="#e2e8f0" />
              {/* Tail */}
              <circle cx="28" cy="60" r="8" fill="#f8fafc" />
              {/* Body */}
              <ellipse cx="55" cy="62" rx="26" ry="18" fill="#f1f5f9" />

              {/* Money Bag */}
              <g transform="translate(48, 40)">
                <path
                  d="M 5,20 C 0,35 30,35 25,20 C 22,12 8,12 5,20 Z"
                  fill="#d97706"
                  stroke="#b45309"
                  strokeWidth="1.5"
                />
                <ellipse cx="15" cy="14" rx="5" ry="2" fill="#b45309" />
                <text x="15" y="28" fontSize="11" fontWeight="bold" fill="#fef3c7" textAnchor="middle">
                  ₹
                </text>
              </g>

              {/* Front Leg */}
              <ellipse cx="75" cy="82" rx="10" ry="5" fill="#e2e8f0" />
              {/* Head */}
              <circle cx="82" cy="46" r="15" fill="#f8fafc" />
              {/* Ears */}
              <path d="M 76,34 C 70,10 82,10 82,32" fill="#fed7aa" stroke="#f1f5f9" strokeWidth="3" />
              <path d="M 84,33 C 86,6 98,12 88,34" fill="#fed7aa" stroke="#f1f5f9" strokeWidth="3" />
              {/* Eye */}
              <circle cx="89" cy="44" r="2.5" fill="#0f172a" />
              <circle cx="90" cy="43" r="1" fill="#ffffff" />
              {/* Nose */}
              <ellipse cx="96" cy="47" rx="2" ry="1.5" fill="#fb7185" />
            </svg>
          </motion.div>

          {/* Coins bouncing out of the bag behind the rabbit */}
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="absolute left-6 top-6 w-3 h-3 rounded-full bg-gradient-to-br from-amber-200 to-amber-600 shadow shadow-amber-500/50"
              animate={{ x: [0, -30 - i * 18, -50 - i * 26], y: [0, -18, 34], opacity: [0, 1, 0], rotate: [0, 180, 360] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.22, ease: 'easeOut' }}
            />
          ))}

          {/* Dropped Floating Coins in trail */}
          <motion.div
            className="flex space-x-2 ml-2"
            animate={{ opacity: [0.3, 0.9, 0.3] }}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            <span className="text-amber-400 font-bold text-xs bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              ₹ Rafi Express
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};
