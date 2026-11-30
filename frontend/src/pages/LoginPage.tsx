import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Lock, User, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RabbitMoneyAnimation } from '../components/animations/RabbitMoneyAnimation';
import { ParticlesBackground } from '../components/animations/ParticlesBackground';
import { toast } from '../components/ui/Toast';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin@123');
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Missing Username', 'Please enter your administrator username');
      return;
    }
    if (!password) {
      toast.error('Missing Password', 'Please enter your login password');
      return;
    }

    setError(null);
    setIsAuthenticating(true);

    try {
      // Small artificial delay to display the delightful "Securing Your Finance Dashboard..." rabbit animation
      await new Promise((resolve) => setTimeout(resolve, 1400));
      await login(username, password);
      toast.success('Welcome Back', 'Logged in as Rafi Finance Administrator');
      navigate('/');
    } catch (err: any) {
      setIsAuthenticating(false);
      const msg = err.response?.data?.message || err.message || 'Invalid credentials. Please verify your login details.';
      setError(msg);
      toast.error('Authentication Failed', msg);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-gradient-to-b from-[#050b18] via-[#091224] to-[#040813] text-slate-100 overflow-hidden font-sans">
      <ParticlesBackground />

      {/* Top Header Branding */}
      <header className="relative z-10 w-full px-8 py-6 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-3"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-amber-400 p-[1.5px] shadow-lg shadow-blue-500/25">
            <div className="w-full h-full bg-[#091224] rounded-xl flex items-center justify-center">
              <span className="text-xl font-black text-amber-400">₹</span>
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center">
              RAFI <span className="text-amber-400 ml-1.5 font-light">FINANCE</span>
            </h1>
            <p className="text-[11px] text-emerald-400 font-medium tracking-wider uppercase">
              Enterprise Loan & Capital Management
            </p>
          </div>
        </motion.div>

        <div className="hidden md:flex items-center space-x-2 text-xs text-slate-400 bg-slate-800/40 border border-slate-700/40 px-3.5 py-1.5 rounded-full backdrop-blur-sm">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>256-Bit Financial Grade Encryption</span>
        </div>
      </header>

      {/* Main Login Card Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          {/* Glassmorphism Card */}
          <div className="glass-panel p-8 sm:p-10 rounded-3xl shadow-2xl shadow-black/60 relative overflow-hidden">
            {/* Top decorative accent glow */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-400" />

            <AnimatePresence mode="wait">
              {isAuthenticating ? (
                /* Authenticating Rabbit View */
                <motion.div
                  key="authenticating"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="py-10"
                >
                  <RabbitMoneyAnimation
                    mode="securing"
                    label="Securing Your Finance Dashboard..."
                  />
                </motion.div>
              ) : (
                /* Standard Login Form */
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-3">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Admin Portal Access</span>
                    </div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                      Welcome Back
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                      Enter credentials to manage loans, capital & collections
                    </p>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start space-x-3 text-rose-300 text-xs"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
                        Username
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          required
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/70 border border-slate-700/60 focus:border-amber-400/80 focus:ring-1 focus:ring-amber-400/80 text-white placeholder-slate-500 text-sm transition-all outline-none"
                          placeholder="e.g. admin"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-slate-300 uppercase tracking-wider">
                          Password
                        </label>
                        <span className="text-[11px] text-amber-400/80 font-mono">
                          Seed: admin@123
                        </span>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/70 border border-slate-700/60 focus:border-amber-400/80 focus:ring-1 focus:ring-amber-400/80 text-white placeholder-slate-500 text-sm transition-all outline-none"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      type="submit"
                      className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 flex items-center justify-center space-x-2 transition-all mt-4 cursor-pointer"
                    >
                      <span>Access Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </main>

      {/* Cute running rabbit across screen animation */}
      <footer className="relative z-10 w-full py-4 border-t border-slate-800/40 bg-slate-950/40 backdrop-blur-md">
        <RabbitMoneyAnimation mode="runningAcross" />
        <div className="text-center text-[11px] text-slate-500 mt-2">
          &copy; {new Date().getFullYear()} Rafi Finance Management System. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
