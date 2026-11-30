import React, { useState, useEffect } from 'react';
import {
  Settings,
  Lock,
  Shield,
  User,
  Key,
  CheckCircle2,
  AlertCircle,
  Database,
  Server,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { axiosClient } from '../api/axiosClient';
import { toast } from '../components/ui/Toast';

export const SettingsPage: React.FC = () => {
  const { admin } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [healthStatus, setHealthStatus] = useState<any>(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const start = Date.now();
        const res = await axiosClient.get('/health');
        setHealthStatus({ ...res.data, ping: Date.now() - start });
      } catch {
        setHealthStatus({ status: 'OFFLINE' });
      }
    };
    checkHealth();
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!currentPassword) {
      toast.error('Missing Required Field', 'Please enter your current password');
      return;
    }

    if (!newPassword) {
      toast.error('Missing Required Field', 'Please enter your new password');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Password Mismatch', 'New password and confirm password do not match');
      setErrorMsg('New password and confirm password do not match');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('Weak Password', 'New password must be at least 6 characters');
      setErrorMsg('New password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await axiosClient.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      if (res.data.success) {
        toast.success('Password Updated', 'Admin security credentials updated successfully!');
        setSuccessMsg('Admin security credentials updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Password update failed';
      setErrorMsg(msg);
      toast.error('Update Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2.5">
          <Settings className="w-6 h-6 text-slate-400" />
          <span>Security & System Settings</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage administrator access, password credentials, and system architecture parameters
        </p>
      </div>

      {/* Admin Profile Overview */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex items-center space-x-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-400 p-[2px] shadow-lg shadow-blue-500/20 flex-shrink-0">
          <div className="w-full h-full bg-[#090f1d] rounded-2xl flex items-center justify-center text-2xl font-black text-amber-400">
            {admin?.name?.charAt(0) || 'A'}
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h2 className="text-lg font-bold text-white">{admin?.name || 'Administrator'}</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {admin?.role || 'superadmin'}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            Username: <span className="text-slate-200">{admin?.username}</span> | Email:{' '}
            <span className="text-slate-200">{admin?.email || 'admin@rafifinance.com'}</span>
          </p>
          <p className="text-[11px] text-slate-500">
            Active Session Protected by JWT with HMAC-SHA256 Token
          </p>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-5">
        <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-800">
          <Key className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="font-bold text-white text-sm">Update Password Credentials</h3>
            <p className="text-xs text-slate-400">Ensure strong credentials for financial data protection</p>
          </div>
        </div>

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Current Password *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              New Password * (Min 6 Characters)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Confirm New Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-md shadow-blue-600/20 disabled:opacity-40 transition-colors"
          >
            {loading ? 'Updating Password...' : 'Save New Password'}
          </button>
        </form>
      </div>

      {/* System Health Diagnostics */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="font-bold text-white text-sm flex items-center space-x-2">
          <Server className="w-4 h-4 text-emerald-400" />
          <span>System Environment & Infrastructure</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <span className="text-slate-500 block">Database & Cluster</span>
            <span className="font-bold text-white mt-1 flex items-center space-x-1.5">
              <span className={`w-2 h-2 rounded-full ${healthStatus?.status === 'UP' ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
              <span>{healthStatus?.status === 'UP' ? 'Connected (WiredTiger)' : 'Checking DB...'}</span>
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <span className="text-slate-500 block">API Server Health</span>
            <span className="font-bold text-white mt-1 flex items-center space-x-1.5">
              <span className={`w-2 h-2 rounded-full ${healthStatus?.status === 'UP' ? 'bg-blue-400' : 'bg-rose-400'}`}></span>
              <span>{healthStatus?.status === 'UP' ? `Active (${healthStatus.ping}ms ping)` : 'Offline'}</span>
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <span className="text-slate-500 block">System Architecture</span>
            <span className="font-bold text-white mt-1 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>Node.js / Express / React 19</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
