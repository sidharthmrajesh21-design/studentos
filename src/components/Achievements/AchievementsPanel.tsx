import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Achievement } from '../../types';

interface Props {
  isOpen: boolean;
  isDark: boolean;
  achievements: Achievement[];
  onClose: () => void;
}

const CATEGORY_LABELS: Record<string, { label: string; icon: string }> = {
  daily: { label: 'Daily', icon: '📅' },
  subject: { label: 'Subject Mastery', icon: '📚' },
  consistency: { label: 'Consistency', icon: '🔥' },
  weekend: { label: 'Weekend', icon: '🌞' },
  todo: { label: 'Tasks', icon: '✅' },
  hidden: { label: 'Secret', icon: '🔮' },
};

export default function AchievementsPanel({ isOpen, isDark, achievements, onClose }: Props) {
  const unlocked = achievements.filter(a => a.unlockedAt);
  const totalCount = achievements.length;

  const grouped = useMemo(() => {
    const groups: Record<string, Achievement[]> = {};
    for (const a of achievements) {
      const cat = a.category || 'daily';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(a);
    }
    return groups;
  }, [achievements]);

  const categoryOrder = ['daily', 'subject', 'consistency', 'weekend', 'todo', 'hidden'];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-lg max-h-[80vh] rounded-3xl shadow-2xl overflow-y-auto ${
              isDark ? 'bg-gray-900 border border-gray-700' : 'bg-white'
            }`}
          >
            <div className={`sticky top-0 z-10 p-6 pb-4 border-b backdrop-blur-xl ${
              isDark ? 'border-gray-700 bg-gray-900/90' : 'border-gray-100 bg-white/90'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Achievements
                  </h2>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    {unlocked.length}/{totalCount} unlocked
                  </p>
                </div>
                <button onClick={onClose} className={`p-2 rounded-xl ${
                  isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                }`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {categoryOrder.map(cat => {
                const items = grouped[cat];
                if (!items || items.length === 0) return null;
                const info = CATEGORY_LABELS[cat] || { label: cat, icon: '🏆' };
                const catUnlocked = items.filter(a => a.unlockedAt).length;

                return (
                  <div key={cat}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm">{info.icon}</span>
                      <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {info.label}
                      </p>
                      <span className={`text-[10px] ml-auto ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                        {catUnlocked}/{items.length}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {items.map((a, i) => {
                        const isUnlocked = !!a.unlockedAt;
                        const showAsSecret = a.isHidden && !isUnlocked;

                        return (
                          <motion.div
                            key={a.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className={`flex items-center gap-3 p-3 rounded-2xl border ${
                              isUnlocked
                                ? isDark
                                  ? 'bg-amber-900/10 border-amber-800/30'
                                  : 'bg-amber-50/50 border-amber-200/50'
                                : isDark
                                  ? 'bg-gray-800/30 border-gray-700 opacity-50'
                                  : 'bg-gray-50 border-gray-100 opacity-50'
                            }`}
                          >
                            <span className={`text-2xl ${isUnlocked ? '' : 'grayscale'}`}>
                              {showAsSecret ? '❓' : isUnlocked ? a.icon : '🔒'}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-semibold truncate ${
                                isUnlocked
                                  ? isDark ? 'text-amber-300' : 'text-amber-800'
                                  : isDark ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                {showAsSecret ? '???' : a.title}
                              </p>
                              <p className={`text-xs truncate ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                {showAsSecret ? 'Hidden achievement' : a.description}
                              </p>
                            </div>
                            {isUnlocked && (
                              <span className={`text-[10px] shrink-0 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                {new Date(a.unlockedAt!).toLocaleDateString()}
                              </span>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
