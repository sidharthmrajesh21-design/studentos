import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Achievement } from '../../types';

interface Props {
  achievement: Achievement | null;
  isDark: boolean;
  onDismiss: () => void;
}

function ConfettiParticle({ delay, x }: { delay: number; x: number }) {
  const colors = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#8B5CF6', '#06B6D4'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const size = 4 + Math.random() * 4;
  const rotation = Math.random() * 360;

  return (
    <motion.div
      initial={{ opacity: 1, y: 0, x, rotate: 0, scale: 1 }}
      animate={{
        opacity: 0,
        y: -(60 + Math.random() * 80),
        x: x + (Math.random() - 0.5) * 120,
        rotate: rotation + Math.random() * 360,
        scale: 0.3,
      }}
      transition={{ duration: 1.2 + Math.random() * 0.5, delay, ease: 'easeOut' }}
      className="absolute bottom-full pointer-events-none"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        borderRadius: Math.random() > 0.5 ? '50%' : '2px',
      }}
    />
  );
}

export default function AchievementPopup({ achievement, isDark, onDismiss }: Props) {
  const [confetti, setConfetti] = useState<{ id: number; delay: number; x: number }[]>([]);

  useEffect(() => {
    if (achievement) {
      const particles = Array.from({ length: 24 }, (_, i) => ({
        id: i,
        delay: Math.random() * 0.3,
        x: (Math.random() - 0.5) * 200,
      }));
      setConfetti(particles);

      const timer = setTimeout(onDismiss, 4000);
      return () => clearTimeout(timer);
    }
    setConfetti([]);
  }, [achievement, onDismiss]);

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.9 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 22,
            mass: 0.8,
          }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[80]"
          onClick={onDismiss}
        >
          {/* Confetti */}
          <div className="relative">
            {confetti.map(p => (
              <ConfettiParticle key={p.id} delay={p.delay} x={p.x} />
            ))}
          </div>

          {/* Card */}
          <div className={`relative px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center gap-4 cursor-pointer min-w-[300px] ${
            isDark
              ? 'bg-gray-900/90 border-amber-700/40'
              : 'bg-white/90 border-amber-200/60'
          }`}
            style={{
              boxShadow: isDark
                ? '0 0 40px rgba(245, 158, 11, 0.15), 0 20px 40px rgba(0,0,0,0.4)'
                : '0 0 40px rgba(245, 158, 11, 0.2), 0 20px 40px rgba(0,0,0,0.15)',
            }}
          >
            {/* Glow */}
            <div className="absolute inset-0 rounded-2xl opacity-20 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(245,158,11,0.3), transparent 70%)',
              }}
            />

            {/* Icon */}
            <motion.span
              className="text-4xl relative z-10"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 15, delay: 0.15 }}
            >
              {achievement.icon}
            </motion.span>

            {/* Text */}
            <div className="relative z-10 flex-1">
              <motion.p
                className={`text-[10px] font-bold uppercase tracking-widest ${
                  isDark ? 'text-amber-400/80' : 'text-amber-600/80'
                }`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                Achievement Unlocked
              </motion.p>
              <motion.p
                className={`text-sm font-bold mt-0.5 ${isDark ? 'text-white' : 'text-gray-900'}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
              >
                {achievement.title}
              </motion.p>
              <motion.p
                className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 }}
              >
                {achievement.description}
              </motion.p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
