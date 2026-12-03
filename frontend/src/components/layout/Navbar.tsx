import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Shield, Calendar, CheckCircle2, Clock, Menu } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { axiosClient } from '../../api/axiosClient';

interface NavbarProps {
  dateFilter: string;
  setDateFilter: (filter: string) => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount: number;
  onOpenMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  dateFilter,
  setDateFilter,
  onOpenNotifications,
  unreadNotificationsCount,
  onOpenMenu,
}) => {
  const { admin } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filterOptions = [
    'All',
    'Today',
    'This Week',
    'This Month',
    'Last Month',
    'This Year',
    'Custom',
  ];

  return (
    <header className="border-b border-white/[0.06] bg-[#080d1a]/70 backdrop-blur-xl backdrop-saturate-150 sticky top-0 z-20 px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2">
      {/* Mobile menu button */}
      <button
        onClick={onOpenMenu}
        className="lg:hidden p-2 -ml-1 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
        title="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>
      <div className="lg:hidden flex items-center text-sm font-extrabold tracking-tight text-white">
        RAFI <span className="gold-gradient-text font-normal ml-1">FINANCE</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
      {/* Search Input */}
      <div className="flex-1 max-w-md hidden md:flex items-center">
        <div className="relative w-full group">
          <div className="absolute -inset-px rounded-xl bg-gradient-to-r from-blue-500/0 via-blue-500/0 to-amber-400/0 group-focus-within:from-blue-500/40 group-focus-within:via-emerald-400/30 group-focus-within:to-amber-400/40 blur-sm transition-all duration-500" />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-amber-300 transition-colors z-10">
            <Search className="w-4 h-4" />
          </div>
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer, loan ID, phone, receipt..."
            className="relative w-full pl-9 pr-14 py-2.5 text-xs rounded-xl bg-slate-900/80 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/80 transition-all"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 hidden lg:inline-flex items-center px-1.5 py-0.5 rounded-md border border-slate-700 bg-slate-800/80 text-[10px] font-mono text-slate-400">
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* Right Controls: Date Filter, Notifications, Admin Profile */}
      <div className="flex items-center space-x-2 sm:space-x-4 ml-auto">
        {/* Live Clock */}
        <div className="hidden xl:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 font-mono text-[11px] text-slate-300">
          <Clock className="w-3.5 h-3.5 text-blue-400" />
          <span>{now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
          <span className="text-slate-600">|</span>
          <span className="text-white tabular-nums">
            {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        {/* Date Filter Dropdown */}
        <div className="flex items-center space-x-1.5 bg-slate-900/80 border border-slate-800 hover:border-amber-400/40 transition-colors px-2 sm:px-3 py-1.5 rounded-xl">
          <Calendar className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs text-slate-400 hidden sm:inline">Range:</span>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="bg-transparent text-xs text-white font-medium focus:outline-none cursor-pointer"
          >
            {filterOptions.map((opt) => (
              <option key={opt} value={opt} className="bg-slate-900 text-white">
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* MongoDB Live Status Pill */}
        <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>MongoDB Live</span>
        </div>

        {/* Notification Bell */}
        <motion.button
          onClick={onOpenNotifications}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          title="Notifications"
        >
          <motion.div
            animate={unreadNotificationsCount > 0 ? { rotate: [0, -18, 14, -10, 6, 0] } : { rotate: 0 }}
            transition={{ duration: 0.8, repeat: unreadNotificationsCount > 0 ? Infinity : 0, repeatDelay: 4 }}
          >
            <Bell className="w-5 h-5" />
          </motion.div>
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4">
              <span className="absolute inset-0 rounded-full bg-amber-400 animate-pulse-ring" />
              <span className="relative flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[10px] font-black text-slate-950 shadow-lg shadow-amber-500/50">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            </span>
          )}
        </motion.button>

        {/* Admin Profile */}
        <div className="flex items-center space-x-3 pl-2 sm:border-l border-slate-800">
          <div className="relative w-10 h-10 rounded-full conic-border p-[2px] shadow-md shadow-amber-500/20">
            <div className="w-full h-full rounded-full bg-gradient-to-tr from-blue-600 to-amber-400 flex items-center justify-center text-slate-950 font-black text-sm">
              {admin?.name?.charAt(0) || 'A'}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#080d1a]" />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-white leading-tight">
              {admin?.name || 'Administrator'}
            </p>
            <p className="text-[10px] text-amber-400/90 font-mono capitalize">
              {admin?.role || 'Superadmin'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
