import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TimetableData, TodoItem, NoteItem } from '../../types';
import { getSubjectEmoji } from '../../utils/helpers';

interface Props {
  isOpen: boolean;
  isDark: boolean;
  timetable: TimetableData;
  todoList: TodoItem[];
  notes: NoteItem[];
  onClose: () => void;
  onAction: (action: string, payload?: string) => void;
}

interface CommandItem {
  id: string;
  icon: string;
  label: string;
  category: string;
  action: string;
  payload?: string;
}

export default function CommandPalette({
  isOpen, isDark, timetable, todoList, notes, onClose, onAction,
}: Props) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo((): CommandItem[] => {
    const items: CommandItem[] = [
      { id: 'settings', icon: '⚙️', label: 'Open Settings', category: 'Navigation', action: 'open_settings' },
      { id: 'tasks', icon: '✓', label: 'Open Tasks', category: 'Navigation', action: 'open_tasks' },
      { id: 'analytics', icon: '📊', label: 'Open Analytics', category: 'Navigation', action: 'open_analytics' },
      { id: 'study', icon: '📖', label: 'Enter Study Mode', category: 'Navigation', action: 'open_study' },
      { id: 'history-nav', icon: '🕐', label: 'View History', category: 'Navigation', action: 'open_history' },
      { id: 'achievements', icon: '🏆', label: 'View Achievements', category: 'Navigation', action: 'open_achievements' },
      { id: 'export', icon: '📤', label: 'Export Data', category: 'Actions', action: 'export' },
      { id: 'theme-light', icon: '☀️', label: 'Switch to Light Theme', category: 'Theme', action: 'theme', payload: 'light' },
      { id: 'theme-dark', icon: '🌙', label: 'Switch to Dark Theme', category: 'Theme', action: 'theme', payload: 'dark' },
      { id: 'theme-midnight', icon: '🌃', label: 'Switch to Midnight Theme', category: 'Theme', action: 'theme', payload: 'midnight' },
      { id: 'theme-ocean', icon: '🌊', label: 'Switch to Ocean Theme', category: 'Theme', action: 'theme', payload: 'ocean' },
      { id: 'theme-neon', icon: '💜', label: 'Switch to Purple Neon Theme', category: 'Theme', action: 'theme', payload: 'purpleNeon' },
      { id: 'theme-matrix', icon: '🟢', label: 'Switch to Matrix Theme', category: 'Theme', action: 'theme', payload: 'matrix' },
    ];

    const subjects = new Set<string>();
    Object.values(timetable).forEach(day => day.forEach((s: string) => subjects.add(s)));
    subjects.forEach(s => {
      items.push({
        id: `subject-${s}`,
        icon: getSubjectEmoji(s),
        label: s,
        category: 'Subjects',
        action: 'open_subject',
        payload: s,
      });
    });

    todoList.slice(0, 10).forEach(t => {
      items.push({
        id: `todo-${t.id}`,
        icon: t.completed ? '✅' : '⬜',
        label: t.text,
        category: 'Tasks',
        action: 'toggle_todo',
        payload: t.id,
      });
    });

    notes.forEach(n => {
      items.push({
        id: `note-${n.id}`,
        icon: '📝',
        label: `${n.subject} Notes`,
        category: 'Notes',
        action: 'open_note',
        payload: n.subject,
      });
    });

    return items;
  }, [timetable, todoList, notes]);

  const filtered = useMemo(() => {
    if (!query.trim()) return commands.slice(0, 12);
    const q = query.toLowerCase();
    return commands.filter(c =>
      c.label.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
    ).slice(0, 12);
  }, [query, commands]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      onAction(filtered[selectedIndex].action, filtered[selectedIndex].payload);
      onClose();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-start justify-center pt-[15vh]"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: -10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden ${
              isDark ? 'bg-gray-900 border border-gray-700' : 'bg-white border border-gray-200'
            }`}
          >
            {/* Search */}
            <div className={`flex items-center gap-3 p-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
              <svg className={`w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search commands, subjects, tasks..."
                className={`flex-1 bg-transparent text-sm outline-none ${
                  isDark ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                }`}
              />
              <kbd className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
              }`}>
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className={`p-8 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  <p className="text-sm">No results found</p>
                </div>
              ) : (
                <>
                  {filtered.map((item, i) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onAction(item.action, item.payload);
                        onClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(i)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                        i === selectedIndex
                          ? isDark ? 'bg-indigo-900/30 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                          : isDark ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="text-base w-6 text-center">{item.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.label}</p>
                      </div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                        isDark ? 'bg-gray-800 text-gray-500' : 'bg-gray-100 text-gray-400'
                      }`}>
                        {item.category}
                      </span>
                    </button>
                  ))}
                </>
              )}
            </div>

            <div className={`p-2 border-t text-center ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
              <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                ↑↓ Navigate &middot; ↵ Select &middot; Esc Close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
