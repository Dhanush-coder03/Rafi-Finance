import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CreditCard,
  Receipt,
  AlertTriangle,
  Landmark,
  TrendingDown,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed: collapsedProp, setCollapsed, mobileOpen = false, onCloseMobile }) => {
  const { logout } = useAuth();
  // The mobile drawer always shows full labels
  const collapsed = collapsedProp && !mobileOpen;

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Guarantors', path: '/guarantors', icon: UserCheck },
    { name: 'Loans', path: '/loans', icon: CreditCard },
    { name: 'Payment Collection', path: '/payments', icon: Receipt },
    { name: 'Penalty Management', path: '/penalties', icon: AlertTriangle },
    { name: 'Capital Management', path: '/capital', icon: Landmark },
    { name: 'Expenses', path: '/expenses', icon: TrendingDown },
    { name: 'Profit & Loss', path: '/profit-loss', icon: BarChart3 },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 z-40 lg:z-30 h-[100dvh] transition-all duration-300 ease-in-out flex flex-col ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } justify-between border-r border-white/[0.06] bg-gradient-to-b from-[#0a1122]/95 via-[#080e1c]/95 to-[#060a15]/95 backdrop-blur-xl shadow-[8px_0_40px_-20px_rgba(0,0,0,0.8)] ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Branding */}
      <div>
        <div className="h-20 flex items-center px-4 border-b border-white/[0.06] justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl conic-border p-[1.5px] flex-shrink-0 shadow-md shadow-amber-500/20">
              <div className="w-full h-full bg-[#0a1122] rounded-[10px] flex items-center justify-center [perspective:200px]">
                <span className="text-lg font-black text-amber-400 inline-block animate-coin-spin">₹</span>
              </div>
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="font-extrabold text-base tracking-tight text-white">
                  RAFI <span className="gold-gradient-text font-normal">FINANCE</span>
                </span>
                <p className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase truncate">
                  Enterprise System
                </p>
              </div>
            )}
          </div>

          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            title="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:block p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100dvh-170px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `relative flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors group ${
                    isActive ? 'text-white font-semibold' : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                  } ${collapsed ? 'justify-center px-0' : ''}`
                }
                title={collapsed ? item.name : undefined}
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active-pill"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600/30 via-indigo-500/15 to-transparent border border-blue-400/20 shadow-[0_0_20px_-6px_rgba(59,130,246,0.6)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      >
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-gradient-to-b from-amber-300 to-amber-500 shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
                      </motion.div>
                    )}
                    <Icon
                      className={`relative w-5 h-5 flex-shrink-0 transition-all duration-300 group-hover:scale-110 ${
                        isActive ? 'text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]' : ''
                      }`}
                    />
                    {!collapsed && (
                      <span className="relative truncate transition-transform duration-300 group-hover:translate-x-0.5">
                        {item.name}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Logout Action */}
      <div className="p-3 border-t border-white/[0.06]">
        <button
          onClick={logout}
          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-200 hover:bg-rose-500/10 hover:shadow-[0_0_20px_-8px_rgba(244,63,94,0.7)] transition-all group ${
            collapsed ? 'justify-center px-0' : ''
          }`}
          title="Logout"
        >
          <LogOut className="w-5 h-5 flex-shrink-0 transition-transform group-hover:-translate-x-0.5" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};
