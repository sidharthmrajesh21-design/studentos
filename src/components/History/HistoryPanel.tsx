import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { HistoryEntry } from '../../types';
import { getSubjectEmoji } from '../../utils/helpers';

interface Props {
  isOpen: boolean;
  isDark: boolean;
  history: HistoryEntry[];
  onClose: () => void;
}

export default function HistoryPanel({ isOpen, isDark, history, onClose }: Props) {
  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const subjects = useMemo(() => {
    const s = new Set(history.map(h => h.subject));
    return Array.from(s);
  }, [history]);

  const filtered = useMemo(() => {
    let items = [...history];
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(h =>
        h.subject.toLowerCase().includes(q) ||
        h.day.toLowerCase().includes(q) ||
        h.date.includes(q)
      );
    }
    if (filterSubject !== 'all') {
      items = items.filter(h => h.subject === filterSubject);
    }
    if (sortOrder === 'oldest') items.reverse();
    return items.slice(0, 200);
  }, [history, search, filterSubject, sortOrder]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, HistoryEntry[]> = {};
    filtered.forEach(h => {
      if (!groups[h.date]) groups[h.date] = [];
      groups[h.date].push(h);
    });
    return groups;
  }, [filtered]);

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
            className={`relative w-full max-w-2xl max-h-[80vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col ${
              isDark ? 'bg-gray-900 border border-gray-700' : 'bg-white'
            }`}
          >
            <div className={`p-6 pb-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  🕐 History
                </h2>
                <button onClick={onClose} className={`p-2 rounded-xl ${
                  isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                }`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search history..."
                  className={`flex-1 px-3 py-1.5 rounded-xl text-sm border ${
                    isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 placeholder-gray-400'
                  }`}
                />
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className={`px-2 py-1.5 rounded-xl text-sm border ${
                    isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <option value="all">All Subjects</option>
                  {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button
                  onClick={() => setSortOrder(s => s === 'newest' ? 'oldest' : 'newest')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                    isDark ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}
                >
                  {sortOrder === 'newest' ? '↓ New' : '↑ Old'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {Object.keys(groupedByDate).length === 0 ? (
                <div className={`text-center py-12 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  <p className="text-4xl mb-2">📚</p>
                  <p className="text-sm">No history yet</p>
                </div>
              ) : (
                Object.entries(groupedByDate).map(([date, entries]) => (
                  <div key={date} className="mb-4">
                    <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 sticky top-0 py-1 ${
                      isDark ? 'text-gray-500 bg-gray-900' : 'text-gray-400 bg-white'
                    }`}>
                      {new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                    </h3>
                    {entries.map(entry => (
                      <div
                        key={entry.id}
                        className={`flex items-center gap-3 py-2 px-3 rounded-xl mb-1 ${
                          isDark ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-base">{getSubjectEmoji(entry.subject)}</span>
                        <div className="flex-1">
                          <p className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                            {entry.subject}
                          </p>
                          <p className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            Period {entry.period} &middot; {entry.day}
                          </p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                          entry.action === 'completed'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {entry.action}
                        </span>
                        <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                          {new Date(entry.completionTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
