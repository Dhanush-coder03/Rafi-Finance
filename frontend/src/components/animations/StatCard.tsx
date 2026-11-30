import React from 'react';
import { motion } from 'framer-motion';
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

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  prefix = '',
  subtitle,
  icon: Icon,
  variant = 'blue',
  delay = 0,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'gold':
        return {
          iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
          border: 'hover:border-amber-500/40',
          glow: 'group-hover:shadow-amber-500/10',
          valColor: 'text-amber-400',
        };
      case 'emerald':
        return {
          iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
          border: 'hover:border-emerald-500/40',
          glow: 'group-hover:shadow-emerald-500/10',
          valColor: 'text-emerald-400',
        };
      case 'rose':
        return {
          iconBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
          border: 'hover:border-rose-500/40',
          glow: 'group-hover:shadow-rose-500/10',
          valColor: 'text-rose-400',
        };
      case 'blue':
      default:
        return {
          iconBg: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
          border: 'hover:border-blue-500/40',
          glow: 'group-hover:shadow-blue-500/10',
          valColor: 'text-blue-400',
        };
    }
  };

  const styles = getVariantStyles();

  const formattedValue =
    typeof value === 'number'
      ? `${prefix}${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
      : `${prefix}${value}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -3 }}
      className={`glass-panel p-5 rounded-2xl transition-all duration-300 group border border-slate-800/80 ${styles.border} ${styles.glow} shadow-lg shadow-black/40`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium text-slate-400 tracking-wide uppercase block">
            {title}
          </span>
          <div className="mt-2 flex items-baseline">
            <span className={`text-xl lg:text-2xl font-bold tracking-tight text-white`}>
              {formattedValue}
            </span>
          </div>
          {subtitle && (
            <p className="mt-1 text-[11px] text-slate-400 font-medium">{subtitle}</p>
          )}
        </div>

        <div className={`p-2.5 rounded-xl border ${styles.iconBg} shadow-sm transition-transform group-hover:scale-110 duration-200`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  );
};
