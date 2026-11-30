import React, { useState, useEffect } from 'react';
import { Search, Bell, Shield, Calendar, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { axiosClient } from '../../api/axiosClient';

interface NavbarProps {
  dateFilter: string;
  setDateFilter: (filter: string) => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  dateFilter,
  setDateFilter,
  onOpenNotifications,
  unreadNotificationsCount,
}) => {
  const { admin } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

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
    <header className="h-20 border-b border-slate-800/80 bg-[#090f1d]/90 backdrop-blur-md sticky top-0 z-20 px-6 flex items-center justify-between">
      {/* Search Input */}
      <div className="flex-1 max-w-md hidden md:flex items-center">
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer, loan ID, phone, receipt..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-900/80 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/80 transition-all"
          />
        </div>
      </div>

      {/* Right Controls: Date Filter, Notifications, Admin Profile */}
      <div className="flex items-center space-x-4 ml-auto">
        {/* Date Filter Dropdown */}
        <div className="flex items-center space-x-1.5 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-xl">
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
        <button
          onClick={onOpenNotifications}
          className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-slate-950">
              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* Admin Profile */}
        <div className="flex items-center space-x-3 pl-2 border-l border-slate-800">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-amber-400 flex items-center justify-center text-slate-950 font-bold text-sm shadow-md shadow-blue-500/20">
            {admin?.name?.charAt(0) || 'A'}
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
