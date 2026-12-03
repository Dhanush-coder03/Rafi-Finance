import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { AppAmbientBackground } from '../animations/ParticlesBackground';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { NotificationDrawer, NotificationItem } from '../common/NotificationDrawer';
import { axiosClient } from '../../api/axiosClient';

export const DashboardLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [dateFilter, setDateFilter] = useState('All');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // close the mobile drawer whenever the route changes
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const fetchNotifications = async () => {
    try {
      const res = await axiosClient.get('/notifications?limit=25');
      if (res.data.success) {
        setNotifications(res.data.data);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // 20s poll for alerts
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#060a13] text-slate-100 flex">
      <AppAmbientBackground />

      {/* Scroll progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-400"
        style={{ scaleX: progress }}
      />

      {/* Collapsible Sidebar */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {/* Mobile drawer backdrop */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileNavOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div
        className={`relative flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          collapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        <Navbar
          dateFilter={dateFilter}
          setDateFilter={setDateFilter}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          unreadNotificationsCount={unreadCount}
          onOpenMenu={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-3 py-4 sm:p-6 lg:p-8 max-w-7xl 2xl:max-w-[1600px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet context={{ dateFilter }} />
          </motion.div>
        </main>
      </div>

      {/* Slide-out Notification Drawer */}
      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        refreshNotifications={fetchNotifications}
      />
    </div>
  );
};
