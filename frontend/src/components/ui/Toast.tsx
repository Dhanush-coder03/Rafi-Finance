import React, { createContext, useContext, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'error' | 'success' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

// Global listener for calling toast from outside React (e.g. axios interceptor)
type ToastListener = (toast: Omit<ToastItem, 'id'>) => void;
let globalToastListener: ToastListener | null = null;

export const toast = {
  error: (title: string, message?: string, duration = 4500) => {
    if (globalToastListener) {
      globalToastListener({ type: 'error', title, message, duration });
    }
  },
  success: (title: string, message?: string, duration = 3500) => {
    if (globalToastListener) {
      globalToastListener({ type: 'success', title, message, duration });
    }
  },
  warning: (title: string, message?: string, duration = 4000) => {
    if (globalToastListener) {
      globalToastListener({ type: 'warning', title, message, duration });
    }
  },
  info: (title: string, message?: string, duration = 3500) => {
    if (globalToastListener) {
      globalToastListener({ type: 'info', title, message, duration });
    }
  },
};

interface ToastContextType {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = (item: Omit<ToastItem, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev.slice(-4), { ...item, id }]); // keep max 5 toasts
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    globalToastListener = addToast;
    return () => {
      globalToastListener = null;
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    return { toast };
  }
  return { toast, toasts: context.toasts, removeToast: context.removeToast };
};

const ToastContainer: React.FC<{
  toasts: ToastItem[];
  removeToast: (id: string) => void;
}> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence mode="popLayout">
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={() => removeToast(item.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const ToastCard: React.FC<{
  item: ToastItem;
  onDismiss: () => void;
}> = ({ item, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, item.duration || 4000);
    return () => clearTimeout(timer);
  }, [item, onDismiss]);

  const config = {
    error: {
      border: 'border-rose-500/50',
      bg: 'bg-slate-900/95',
      badge: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
      glow: 'shadow-lg shadow-rose-950/50',
      icon: <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />,
      bar: 'bg-rose-500',
    },
    success: {
      border: 'border-emerald-500/50',
      bg: 'bg-slate-900/95',
      badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      glow: 'shadow-lg shadow-emerald-950/50',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />,
      bar: 'bg-emerald-500',
    },
    warning: {
      border: 'border-amber-500/50',
      bg: 'bg-slate-900/95',
      badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      glow: 'shadow-lg shadow-amber-950/50',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />,
      bar: 'bg-amber-500',
    },
    info: {
      border: 'border-blue-500/50',
      bg: 'bg-slate-900/95',
      badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      glow: 'shadow-lg shadow-blue-950/50',
      icon: <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />,
      bar: 'bg-blue-500',
    },
  }[item.type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.92, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: 80, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
      className={`pointer-events-auto relative overflow-hidden rounded-2xl border ${config.border} ${config.bg} backdrop-blur-xl ${config.glow} p-3.5 shadow-2xl transition-all`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{config.icon}</div>
        <div className="flex-1 min-w-0 pr-1">
          <h4 className="text-xs font-bold text-white tracking-wide truncate">
            {item.title}
          </h4>
          {item.message && (
            <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed break-words">
              {item.message}
            </p>
          )}
        </div>
        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress Bar Animation */}
      <motion.div
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: (item.duration || 4000) / 1000, ease: 'linear' }}
        className={`absolute bottom-0 left-0 h-0.5 ${config.bar} opacity-70`}
      />
    </motion.div>
  );
};
