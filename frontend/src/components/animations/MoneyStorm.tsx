import React, { useEffect, useId, useMemo, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, MotionValue } from 'framer-motion';

/* ------------------------------------------------------------------ */
/*  Visual primitives                                                  */
/* ------------------------------------------------------------------ */

const NOTE_THEMES = [
  { a: '#0f766e', b: '#34d399', ink: '#ecfdf5' }, // emerald
  { a: '#6d28d9', b: '#c4b5fd', ink: '#f5f3ff' }, // violet
  { a: '#b45309', b: '#fcd34d', ink: '#fffbeb' }, // amber
  { a: '#1d4ed8', b: '#93c5fd', ink: '#eff6ff' }, // blue
];

export const RupeeNote: React.FC<{ width: number; theme?: number }> = ({ width, theme = 0 }) => {
  const id = useId().replace(/:/g, '');
  const t = NOTE_THEMES[theme % NOTE_THEMES.length];
  return (
    <svg width={width} height={width * 0.48} viewBox="0 0 125 60" fill="none">
      <defs>
        <linearGradient id={`ng${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={t.a} />
          <stop offset="55%" stopColor={t.b} />
          <stop offset="100%" stopColor={t.a} />
        </linearGradient>
        <linearGradient id={`ns${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="123" height="58" rx="6" fill={`url(#ng${id})`} stroke={t.ink} strokeOpacity="0.5" />
      <rect x="6" y="6" width="113" height="48" rx="4" stroke={t.ink} strokeOpacity="0.35" strokeDasharray="2 2" />
      <circle cx="62.5" cy="30" r="15" fill={t.ink} fillOpacity="0.18" stroke={t.ink} strokeOpacity="0.6" />
      <text x="62.5" y="37" textAnchor="middle" fontSize="20" fontWeight="900" fill={t.ink} fontFamily="Inter, sans-serif">
        ₹
      </text>
      <text x="13" y="20" fontSize="9" fontWeight="800" fill={t.ink} fontFamily="Inter, sans-serif">
        RF
      </text>
      <text x="112" y="51" textAnchor="end" fontSize="9" fontWeight="800" fill={t.ink} fontFamily="Inter, sans-serif">
        ₹
      </text>
      <path d="M90 18 h20 M90 24 h16 M15 40 h22 M15 46 h14" stroke={t.ink} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      <rect x="1" y="1" width="40" height="58" rx="6" fill={`url(#ns${id})`} opacity="0.6" />
    </svg>
  );
};

export const GoldCoin: React.FC<{ size: number; className?: string }> = ({ size, className = '' }) => (
  <div
    className={`rounded-full flex items-center justify-center font-black text-amber-950 select-none ${className}`}
    style={{
      width: size,
      height: size,
      fontSize: size * 0.5,
      background:
        'radial-gradient(circle at 30% 28%, #fff7d6 0%, #fcd34d 22%, #f59e0b 55%, #b45309 100%)',
      boxShadow:
        'inset 0 -3px 6px rgba(120,53,15,.55), inset 0 2px 4px rgba(255,255,255,.6), 0 6px 18px -4px rgba(245,158,11,.55)',
      border: '1px solid rgba(254,243,199,.6)',
    }}
  >
    ₹
  </div>
);

/* ------------------------------------------------------------------ */
/*  Flying money items                                                 */
/* ------------------------------------------------------------------ */

type Item = {
  id: number;
  kind: 'note' | 'coin';
  size: number;
  theme: number;
  depth: number; // 0 (far) .. 2 (near)
  xs: string[];
  ys: string[];
  rot: number[];
  flip: number[];
  duration: number;
  delay: number;
  opacity: number;
  blur: number;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);

const buildItems = (notes: number, coins: number): Item[] => {
  const items: Item[] = [];
  const total = notes + coins;
  for (let i = 0; i < total; i++) {
    const kind = i < notes ? 'note' : 'coin';
    const depth = i % 3;
    const points = 5;
    const xs: string[] = [];
    const ys: string[] = [];
    for (let p = 0; p < points; p++) {
      xs.push(`${rand(-10, 105).toFixed(1)}vw`);
      ys.push(`${rand(-10, 105).toFixed(1)}vh`);
    }
    xs.push(xs[0]);
    ys.push(ys[0]);
    const spin = rand(-1, 1) > 0 ? 1 : -1;
    items.push({
      id: i,
      kind,
      depth,
      theme: Math.floor(rand(0, 4)),
      size: kind === 'note' ? rand(52, 96) * (0.7 + depth * 0.25) : rand(18, 34) * (0.7 + depth * 0.25),
      xs,
      ys,
      rot: [0, 120 * spin, 220 * spin, 300 * spin, 360 * spin, 360 * spin].map((r) => r + rand(-30, 30)),
      flip: kind === 'note' ? [0, 60, 0, -60, 0, 0] : [0, 180, 360, 540, 720, 720],
      duration: rand(22, 40),
      delay: -rand(0, 30),
      opacity: [0.35, 0.6, 0.9][depth],
      blur: [1.6, 0.6, 0][depth],
    });
  }
  return items;
};

const FlyingItem: React.FC<{ item: Item; px: MotionValue<number>; py: MotionValue<number> }> = ({ item, px, py }) => {
  const factor = [8, 18, 34][item.depth];
  const tx = useTransform(px, (v) => v * factor);
  const ty = useTransform(py, (v) => v * factor);

  return (
    <motion.div className="absolute top-0 left-0" style={{ x: tx, y: ty }}>
      <motion.div
        style={{ opacity: item.opacity, filter: item.blur ? `blur(${item.blur}px)` : undefined, transformPerspective: 600 }}
        initial={{ x: item.xs[0], y: item.ys[0] }}
        animate={{ x: item.xs, y: item.ys, rotate: item.rot, rotateY: item.flip }}
        transition={{ duration: item.duration, delay: item.delay, repeat: Infinity, ease: 'easeInOut' }}
      >
        {item.kind === 'note' ? (
          <div className="drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]">
            <RupeeNote width={item.size} theme={item.theme} />
          </div>
        ) : (
          <GoldCoin size={item.size} />
        )}
      </motion.div>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/*  Click burst                                                        */
/* ------------------------------------------------------------------ */

type Burst = { id: number; x: number; y: number; parts: { dx: number; dy: number; r: number; s: number; note: boolean }[] };

const BurstLayer: React.FC = () => {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, button, a, select, textarea, label, [data-no-burst]')) return;
      const id = Date.now() + Math.random();
      const parts = Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + rand(-0.3, 0.3);
        const dist = rand(70, 180);
        return { dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist - 40, r: rand(-540, 540), s: rand(0.6, 1.2), note: i % 4 === 0 };
      });
      setBursts((b) => [...b.slice(-5), { id, x: e.clientX, y: e.clientY, parts }]);
      window.setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1600);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, []);

  return (
    <>
      {bursts.map((b) => (
        <div key={b.id} className="absolute" style={{ left: b.x, top: b.y }}>
          <motion.div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-300/70"
            initial={{ width: 0, height: 0, opacity: 1 }}
            animate={{ width: 160, height: 160, opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
          {b.parts.map((p, i) => (
            <motion.div
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: [0, p.dx * 0.8, p.dx],
                y: [0, p.dy, p.dy + 160],
                scale: [0, p.s, p.s * 0.8],
                opacity: [1, 1, 0],
                rotate: p.r,
              }}
              transition={{ duration: 1.4, ease: 'easeOut', times: [0, 0.45, 1] }}
            >
              {p.note ? <RupeeNote width={46} theme={i} /> : <GoldCoin size={20} />}
            </motion.div>
          ))}
        </div>
      ))}
    </>
  );
};

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface MoneyStormProps {
  notes?: number;
  coins?: number;
  interactive?: boolean;
  className?: string;
}

export const MoneyStorm: React.FC<MoneyStormProps> = ({ notes = 12, coins = 18, interactive = true, className = '' }) => {
  const items = useMemo(() => buildItems(notes, coins), [notes, coins]);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 40, damping: 18 });
  const py = useSpring(rawY, { stiffness: 40, damping: 18 });

  useEffect(() => {
    if (!interactive) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * -2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * -2);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [interactive, rawX, rawY]);

  return (
    <div className={`fixed inset-0 pointer-events-none overflow-hidden z-0 ${className}`} aria-hidden>
      {items.map((item) => (
        <FlyingItem key={item.id} item={item} px={px} py={py} />
      ))}
      {interactive && <BurstLayer />}
    </div>
  );
};
