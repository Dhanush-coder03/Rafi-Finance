import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Shield,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Eye,
  EyeOff,
  Landmark,
  Receipt,
  TrendingUp,
  CreditCard,
  Fingerprint,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RabbitMoneyAnimation } from '../components/animations/RabbitMoneyAnimation';
import { ParticlesBackground } from '../components/animations/ParticlesBackground';
import { MoneyStorm, GoldCoin, RupeeNote } from '../components/animations/MoneyStorm';
import { toast } from '../components/ui/Toast';

/* Orbiting money vault shown on the left hero side */
const MoneyVault: React.FC = () => {
  const chips = [
    { icon: CreditCard, label: 'Loans', color: 'text-blue-300', ring: 'border-blue-400/30' },
    { icon: Receipt, label: 'Collections', color: 'text-emerald-300', ring: 'border-emerald-400/30' },
    { icon: Landmark, label: 'Capital', color: 'text-amber-300', ring: 'border-amber-400/30' },
    { icon: TrendingUp, label: 'Profit & Loss', color: 'text-fuchsia-300', ring: 'border-fuchsia-400/30' },
  ];

  return (
    <div className="relative mx-auto aspect-square w-[min(380px,40vh)]">
      {/* Rings */}
      <div className="absolute inset-0 rounded-full border border-slate-700/40" />
      <div className="absolute inset-8 rounded-full border border-dashed border-amber-400/20 animate-spin-slower" />
      <div className="absolute inset-20 rounded-full border border-emerald-400/20 animate-spin-reverse" />
      <div className="absolute inset-[30%] rounded-full bg-amber-400/20 blur-3xl animate-pulse" />

      {/* Orbiting feature chips */}
      <motion.div className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
        {chips.map((c, i) => {
          const a = (i / chips.length) * Math.PI * 2 - Math.PI / 2;
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="absolute"
              style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` }}
            >
              <div className="-translate-x-1/2 -translate-y-1/2">
                <motion.div animate={{ rotate: -360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
                  <div
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border ${c.ring} shadow-lg shadow-black/40 whitespace-nowrap`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${c.color}`} />
                    <span className="text-[11px] font-semibold text-slate-200">{c.label}</span>
                  </div>
                </motion.div>
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* Orbiting coins & notes */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.div
          key={i}
          className="absolute inset-12"
          animate={{ rotate: i % 2 ? -360 : 360 }}
          transition={{ duration: 10 + i * 2.5, repeat: Infinity, ease: 'linear', delay: -i * 1.7 }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
            {i % 3 === 0 ? (
              <motion.div animate={{ rotate: [-15, 15, -15] }} transition={{ duration: 2, repeat: Infinity }}>
                <RupeeNote width={54} theme={i} />
              </motion.div>
            ) : (
              <div className="[perspective:400px]">
                <div className="animate-coin-spin">
                  <GoldCoin size={22 + (i % 2) * 6} />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      ))}

      {/* Central spinning coin */}
      <div className="absolute inset-0 flex items-center justify-center [perspective:800px]">
        <motion.div
          animate={{ rotateY: [0, 360], y: [0, -10, 0] }}
          transition={{ rotateY: { duration: 6, repeat: Infinity, ease: 'linear' }, y: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative"
        >
          <div
            className="relative w-[min(9rem,13vh)] h-[min(9rem,13vh)] rounded-full flex items-center justify-center text-[min(3.75rem,6vh)] font-black text-amber-950"
            style={{
              background: 'radial-gradient(circle at 30% 25%, #fffbeb 0%, #fde68a 18%, #f59e0b 52%, #92400e 100%)',
              boxShadow:
                'inset 0 -8px 16px rgba(120,53,15,.6), inset 0 6px 12px rgba(255,255,255,.55), 0 0 60px rgba(251,191,36,.45), 0 25px 50px -12px rgba(0,0,0,.7)',
              border: '3px solid rgba(254,243,199,.7)',
            }}
          >
            <div className="absolute inset-3 rounded-full border-2 border-dashed border-amber-900/30" />
            ₹
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<'user' | 'pass' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isSmall, setIsSmall] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => setIsSmall(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 3D tilt for the login card
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 14 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 120, damping: 14 });
  const glareX = useTransform(mx, [-0.5, 0.5], ['0%', '100%']);
  const glareY = useTransform(my, [-0.5, 0.5], ['0%', '100%']);
  const glare = useTransform(
    [glareX, glareY] as any,
    ([x, y]: any) => `radial-gradient(400px circle at ${x} ${y}, rgba(255,255,255,0.08), transparent 60%)`
  );

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const resetTilt = () => {
    mx.set(0);
    my.set(0);
  };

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

  const inputWrap = (active: boolean) =>
    `relative rounded-xl p-[1px] transition-all duration-300 ${
      active
        ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-blue-500 shadow-[0_0_24px_-4px_rgba(251,191,36,0.45)]'
        : 'bg-slate-700/50'
    }`;

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col justify-between bg-[#040811] text-slate-100 overflow-hidden font-sans">
      <ParticlesBackground />
      <MoneyStorm notes={isSmall ? 5 : 12} coins={isSmall ? 8 : 18} key={isSmall ? "s" : "l"} />

      {/* Top Header Branding */}
      <header className="relative z-10 w-full px-4 sm:px-10 py-4 [@media(min-height:860px)]:py-6 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex items-center space-x-3"
        >
          <div className="relative w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 rounded-2xl conic-border p-[1.5px] shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-[#091224] rounded-2xl flex items-center justify-center [perspective:300px]">
              <span className="text-2xl font-black text-amber-400 animate-coin-spin inline-block">₹</span>
            </div>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center">
              RAFI <span className="gold-gradient-text ml-1.5 font-light">FINANCE</span>
            </h1>
            <p className="text-[9px] sm:text-[11px] text-emerald-400 font-medium tracking-[0.15em] sm:tracking-[0.2em] uppercase">
              Enterprise Loan & Capital Management
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="hidden md:flex items-center space-x-2 text-xs text-slate-300 bg-slate-900/50 border border-emerald-500/20 px-4 py-2 rounded-full backdrop-blur-md shadow-lg shadow-emerald-500/5"
        >
          <span className="relative flex w-2 h-2">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-pulse-ring" />
            <span className="relative w-2 h-2 rounded-full bg-emerald-400" />
          </span>
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>256-Bit Financial Grade Encryption</span>
        </motion.div>
      </header>

      {/* Main Section */}
      <main className="relative z-10 flex-1 grid lg:grid-cols-2 items-center gap-6 xl:gap-10 px-4 sm:px-10 py-4 [@media(min-height:860px)]:py-8 max-w-7xl w-full mx-auto">
        {/* Hero (desktop) */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="hidden lg:flex flex-col items-center text-center space-y-5 [@media(min-height:860px)]:space-y-8"
        >
          <MoneyVault />
          <div className="space-y-3 max-w-md">
            <h2 className="text-3xl xl:text-4xl [@media(min-height:860px)]:xl:text-5xl font-black tracking-tight leading-[1.05]">
              Every rupee, <br />
              <span className="text-gradient-flow">in motion.</span>
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Track disbursements, collections, penalties and capital flow from one secure command center.
            </p>
          </div>
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md mx-auto [perspective:1200px]"
        >
          <motion.div
            onMouseMove={handleCardMove}
            onMouseLeave={resetTilt}
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            className="relative"
            data-no-burst
          >
            {/* Glow behind card */}
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-blue-600/30 via-emerald-500/20 to-amber-400/30 blur-2xl opacity-70 animate-pulse" />

            {/* Animated conic border */}
            <div className="relative rounded-3xl conic-border p-[1.5px] shadow-2xl shadow-black/70">
              <div className="relative rounded-[calc(1.5rem-1.5px)] bg-[#0a1122]/95 backdrop-blur-2xl p-6 sm:p-8 [@media(min-height:860px)]:sm:p-10 overflow-hidden">
                <motion.div className="absolute inset-0 pointer-events-none" style={{ background: glare }} />
                <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full bg-amber-400/10 blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl" />

                <AnimatePresence mode="wait">
                  {isAuthenticating ? (
                    /* Authenticating Rabbit View */
                    <motion.div
                      key="authenticating"
                      initial={{ opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="py-4"
                    >
                      <RabbitMoneyAnimation mode="securing" label="Securing Your Finance Dashboard..." />
                    </motion.div>
                  ) : (
                    /* Standard Login Form */
                    <motion.div
                      key="form"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
                      className="relative"
                    >
                      <div className="text-center mb-6 [@media(min-height:860px)]:mb-8">
                        <motion.div
                          initial={{ scale: 0, rotate: -30 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.3 }}
                          className="mx-auto mb-4 w-14 h-14 sm:w-16 sm:h-16 [@media(max-height:760px)]:hidden rounded-2xl bg-gradient-to-br from-amber-400/20 to-emerald-400/10 border border-amber-400/30 flex items-center justify-center relative"
                        >
                          <span className="absolute inset-0 rounded-2xl border border-amber-400/40 animate-pulse-ring" />
                          <Fingerprint className="w-8 h-8 text-amber-300" />
                        </motion.div>
                        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold mb-3">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Admin Portal Access</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Welcome Back</h2>
                        <p className="text-sm text-slate-400 mt-1.5">
                          Enter credentials to manage loans, capital & collections
                        </p>
                      </div>

                      <AnimatePresence>
                        {error && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, x: 0 }}
                            animate={{ opacity: 1, height: 'auto', x: [0, -8, 8, -5, 5, 0] }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.45 }}
                            className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start space-x-3 text-rose-300 text-xs overflow-hidden"
                          >
                            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                            <span>{error}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5">
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5 uppercase tracking-wider">
                            Username
                          </label>
                          <div className={inputWrap(focused === 'user')}>
                            <div className="relative">
                              <div
                                className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
                                  focused === 'user' ? 'text-amber-300' : 'text-slate-400'
                                }`}
                              >
                                <User className="w-4 h-4" />
                              </div>
                              <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                onFocus={() => setFocused('user')}
                                onBlur={() => setFocused(null)}
                                required
                                className="w-full pl-10 pr-4 py-3.5 rounded-[11px] bg-[#0b1426] text-white placeholder-slate-500 text-sm outline-none focus:shadow-none"
                                placeholder="e.g. admin"
                              />
                            </div>
                          </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-medium text-slate-300 uppercase tracking-wider">Password</label>
                            <span className="text-[11px] text-amber-400/80 font-mono">Seed: admin@123</span>
                          </div>
                          <div className={inputWrap(focused === 'pass')}>
                            <div className="relative">
                              <div
                                className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
                                  focused === 'pass' ? 'text-amber-300' : 'text-slate-400'
                                }`}
                              >
                                <Lock className="w-4 h-4" />
                              </div>
                              <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setFocused('pass')}
                                onBlur={() => setFocused(null)}
                                required
                                className="w-full pl-10 pr-11 py-3.5 rounded-[11px] bg-[#0b1426] text-white placeholder-slate-500 text-sm outline-none focus:shadow-none"
                                placeholder="••••••••"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-amber-300 transition-colors"
                                title={showPassword ? 'Hide password' : 'Show password'}
                              >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </motion.div>

                        <motion.button
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.55 }}
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.97 }}
                          type="submit"
                          className="shine shine-auto group w-full py-4 px-6 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 bg-[length:200%_100%] animate-gradient-x shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 flex items-center justify-center space-x-2 transition-shadow mt-4 cursor-pointer"
                        >
                          <span className="relative z-[2]">Access Dashboard</span>
                          <ArrowRight className="relative z-[2] w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </motion.button>

                        <div className="flex items-center justify-center space-x-4 pt-2 text-[10px] text-slate-500 uppercase tracking-widest">
                          <span className="flex items-center space-x-1">
                            <Shield className="w-3 h-3 text-emerald-500" />
                            <span>Encrypted</span>
                          </span>
                          <span className="w-1 h-1 rounded-full bg-slate-600" />
                          <span className="flex items-center space-x-1">
                            <Lock className="w-3 h-3 text-amber-500" />
                            <span>JWT Session</span>
                          </span>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          <p className="text-center text-[11px] text-slate-500 mt-4 lg:hidden">Tip: tap anywhere to make it rain ₹</p>
          <p className="text-center text-[11px] text-slate-500 mt-4 hidden lg:block [@media(max-height:760px)]:hidden">Tip: click anywhere on the background to make it rain ₹</p>
        </motion.div>
      </main>

      {/* Cute running rabbit across screen animation */}
      <footer className="relative z-10 w-full py-2 [@media(min-height:860px)]:py-4 border-t border-slate-800/40 bg-slate-950/50 backdrop-blur-md">
        <RabbitMoneyAnimation mode="runningAcross" />
        <div className="text-center text-[11px] text-slate-500 mt-2">
          &copy; {new Date().getFullYear()} Rafi Finance Management System. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
