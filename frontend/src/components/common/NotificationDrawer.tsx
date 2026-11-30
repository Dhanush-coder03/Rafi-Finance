import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Bell, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { axiosClient } from '../../api/axiosClient';

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: string;
  severity: 'info' | 'warning' | 'alert' | 'success';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  refreshNotifications: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  refreshNotifications,
}) => {
  const markAsRead = async (id: string) => {
    try {
      await axiosClient.patch(`/notifications/${id}/read`);
      refreshNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axiosClient.post('/notifications/read-all');
      refreshNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#090f1d] border-l border-slate-800 z-50 flex flex-col shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <Bell className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-white text-base">Notifications & Alerts</h3>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-blue-400 hover:text-blue-300 font-medium px-2 py-1 rounded-lg hover:bg-slate-800/60 transition-colors"
                >
                  Mark all read
                </button>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12 text-sm">
                  <Bell className="w-10 h-10 stroke-1 mb-2 opacity-50" />
                  <p>No new notifications</p>
                </div>
              ) : (
                notifications.map((n) => {
                  return (
                    <div
                      key={n._id}
                      className={`p-3.5 rounded-xl border transition-all text-xs ${
                        n.isRead
                          ? 'bg-slate-900/40 border-slate-800/60 text-slate-400'
                          : 'bg-slate-800/40 border-slate-700/80 text-slate-200 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="font-semibold text-white">{n.title}</span>
                        {!n.isRead && (
                          <button
                            onClick={() => markAsRead(n._id)}
                            className="text-[11px] text-amber-400 hover:underline ml-2"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      <p className="mt-1 text-slate-300 leading-relaxed">{n.message}</p>
                      <span className="mt-2 block text-[10px] text-slate-500 font-mono">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
