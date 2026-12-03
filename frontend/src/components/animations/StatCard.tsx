import React, { useEffect, useRef, useState } from 'react';
import { motion, animate } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  prefix?: string;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'blue' | 'gold' | 'emerald' | 'rose' | 'slate';
  delay?: number;
}

const VARIANTS = {
  gold: {
    iconBg: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    border: 'hover:border-amber-400/40',
    glow: 'hover:shadow-[0_20px_50px_-20px_rgba(245,158,11,0.45)]',
    bar: 'from-amber-300 via-amber-500 to-orange-500',
    spot: 'rgba(251,191,36,0.14)',
    orb: 'bg-amber-500/20',
  },
  emerald: {
    iconBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    border: 'hover:border-emerald-400/40',
    glow: 'hover:shadow-[0_20px_50px_-20px_rgba(16,185,129,0.45)]',
    bar: 'from-emerald-300 via-emerald-500 to-teal-500',
    spot: 'rgba(52,211,153,0.14)',
    orb: 'bg-emerald-500/20',
  },
  rose: {
    iconBg: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    border: 'hover:border-rose-400/40',
    glow: 'hover:shadow-[0_20px_50px_-20px_rgba(244,63,94,0.45)]',
    bar: 'from-rose-300 via-rose-500 to-pink-500',
    spot: 'rgba(251,113,133,0.14)',
    orb: 'bg-rose-500/20',
  },
  slate: {
    iconBg: 'bg-slate-500/15 text-slate-300 border-slate-400/30',
    border: 'hover:border-slate-400/40',
    glow: 'hover:shadow-[0_20px_50px_-20px_rgba(148,163,184,0.35)]',
    bar: 'from-slate-300 via-slate-400 to-slate-500',
    spot: 'rgba(148,163,184,0.12)',
    orb: 'bg-slate-500/20',
  },
  blue: {
    iconBg: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
    border: 'hover:border-blue-400/40',
    glow: 'hover:shadow-[0_20px_50px_-20px_rgba(59,130,246,0.5)]',
    bar: 'from-sky-300 via-blue-500 to-indigo-500',
    spot: 'rgba(96,165,250,0.15)',
    orb: 'bg-blue-500/20',
  },
} as const;

/** Smoothly counts up to a numeric value. */
const useCountUp = (target: number, delay: number) => {
  const [display, setDisplay] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const controls = animate(prev.current, target, {
      duration: 1.2,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
    });
    prev.current = target;
    return () => controls.stop();
  }, [target, delay]);
  return display;
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  prefix = '',
  subtitle,
  icon: Icon,
  variant = 'blue',
  delay = 0,
}) => {
  const styles = VARIANTS[variant] || VARIANTS.blue;
  const isNumber = typeof value === 'number';
  const counted = useCountUp(isNumber ? (value as number) : 0, delay);
  const decimals = isNumber && !Number.isInteger(value) ? 2 : 0;

  const formattedValue = isNumber
    ? `${prefix}${counted.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: decimals,
      })}`
    : `${prefix}${value}`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      onMouseMove={onMove}
      style={{ ['--spot' as any]: styles.spot }}
      className={`glass-panel spotlight shine relative overflow-hidden p-5 rounded-2xl transition-all duration-300 group ${styles.border} ${styles.glow}`}
    >
      {/* Accent bar */}
      <div className={`absolute top-0 left-5 right-5 h-[2px] rounded-b-full bg-gradient-to-r ${styles.bar} opacity-60 group-hover:opacity-100 transition-opacity`} />
      {/* Corner orb */}
      <div className={`absolute -right-10 -bottom-10 w-28 h-28 rounded-full ${styles.orb} blur-2xl opacity-40 group-hover:opacity-80 group-hover:scale-125 transition-all duration-500`} />

      <div className="relative flex items-start justify-between">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold text-slate-400 tracking-wider uppercase block">{title}</span>
          <div className="mt-2 flex items-baseline">
            <span className="text-xl lg:text-2xl font-black tracking-tight text-white tabular-nums truncate">
              {formattedValue}
            </span>
          </div>
          {subtitle && <p className="mt-1 text-[11px] text-slate-400 font-medium">{subtitle}</p>}
        </div>

        <div
          className={`relative p-2.5 rounded-xl border ${styles.iconBg} shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-6`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  );
};
