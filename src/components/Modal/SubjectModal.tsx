import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AppSettings, NoteItem } from '../../types';
import { getSubjectEmoji } from '../../utils/helpers';

interface Props {
  subject: string | null;
  day: string;
  period: number;
  settings: AppSettings;
  notes: NoteItem[];
  isDark: boolean;
  onClose: () => void;
  onSaveNote: (subject: string, content: string) => void;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
}

export default function SubjectModal({
  subject, day, period, settings, notes, isDark, onClose, onSaveNote, onUpdateSettings,
}: Props) {
  const [activeTab, setActiveTab] = useState<'info' | 'notes' | 'timer'>('info');
  const [noteContent, setNoteContent] = useState('');
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const subjectInfo = subject ? settings.subjectInfo[subject] : undefined;

  useEffect(() => {
    if (subject) {
      const existingNote = notes.find(n => n.subject === subject);
      setNoteContent(existingNote?.content || '');
    }
  }, [subject, notes]);

  useEffect(() => {
    if (timerRunning && timerSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(s => {
          if (s <= 1) {
            setTimerRunning(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerRunning, timerSeconds]);

  const handleSaveInfo = (field: string, value: string) => {
    if (!subject) return;
    const current = subjectInfo || { name: subject, teacher: '', homework: [], assignments: [], upcomingTests: [], resources: [] };
    const updated = { ...current, [field]: value };
    onUpdateSettings({
      subjectInfo: { ...settings.subjectInfo, [subject]: updated },
    });
  };

  if (!subject) return null;

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const tabs = [
    { id: 'info' as const, label: 'Info' },
    { id: 'notes' as const, label: 'Notes' },
    { id: 'timer' as const, label: 'Pomodoro' },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden ${
            isDark ? 'bg-gray-900 border border-gray-700' : 'bg-white'
          }`}
        >
          {/* Header */}
          <div className={`p-6 pb-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{getSubjectEmoji(subject)}</span>
                <div>
                  <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {subject}
                  </h2>
                  <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {day} &middot; Period {period + 1}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className={`p-2 rounded-xl transition-colors ${
                  isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mt-4">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? isDark
                        ? 'bg-indigo-900/40 text-indigo-300'
                        : 'bg-indigo-50 text-indigo-700'
                      : isDark
                        ? 'text-gray-400 hover:text-gray-300'
                        : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 max-h-[400px] overflow-y-auto">
            {activeTab === 'info' && (
              <div className="space-y-4">
                <div>
                  <label className={`text-xs font-medium mb-1 block ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Teacher
                  </label>
                  <input
                    type="text"
                    value={subjectInfo?.teacher || ''}
                    onChange={(e) => handleSaveInfo('teacher', e.target.value)}
                    placeholder="Enter teacher name..."
                    className={`w-full px-3 py-2 rounded-xl text-sm border ${
                      isDark
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                    }`}
                  />
                </div>
                <div>
                  <label className={`text-xs font-medium mb-1 block ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Homework
                  </label>
                  <textarea
                    value={subjectInfo?.homework?.join('\n') || ''}
                    onChange={(e) => handleSaveInfo('homework', e.target.value)}
                    placeholder="Enter homework (one per line)..."
                    rows={3}
                    className={`w-full px-3 py-2 rounded-xl text-sm border resize-none ${
                      isDark
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                    }`}
                  />
                </div>
                <div>
                  <label className={`text-xs font-medium mb-1 block ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Upcoming Tests
                  </label>
                  <textarea
                    value={subjectInfo?.upcomingTests?.join('\n') || ''}
                    onChange={(e) => handleSaveInfo('upcomingTests', e.target.value)}
                    placeholder="Enter upcoming tests (one per line)..."
                    rows={2}
                    className={`w-full px-3 py-2 rounded-xl text-sm border resize-none ${
                      isDark
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                    }`}
                  />
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  onBlur={() => onSaveNote(subject, noteContent)}
                  placeholder="Write your notes here... (Markdown supported)"
                  rows={12}
                  className={`w-full px-3 py-2 rounded-xl text-sm border resize-none font-mono ${
                    isDark
                      ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                  }`}
                />
                <p className={`text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  Auto-saves when you click away
                </p>
              </div>
            )}

            {activeTab === 'timer' && (
              <div className="text-center space-y-6">
                <div className={`text-6xl font-mono font-light ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {formatTimer(timerSeconds)}
                </div>
                <div className="flex gap-2 justify-center">
                  {[15, 25, 45, 60].map(m => (
                    <button
                      key={m}
                      onClick={() => { setTimerMinutes(m); setTimerSeconds(m * 60); setTimerRunning(false); }}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                        timerMinutes === m && !timerRunning
                          ? isDark ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
                          : isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setTimerRunning(!timerRunning)}
                    className={`px-6 py-2 rounded-xl font-medium text-sm transition-all ${
                      timerRunning
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'bg-indigo-500 text-white hover:bg-indigo-600'
                    }`}
                  >
                    {timerRunning ? 'Pause' : 'Start'}
                  </button>
                  <button
                    onClick={() => { setTimerSeconds(timerMinutes * 60); setTimerRunning(false); }}
                    className={`px-6 py-2 rounded-xl font-medium text-sm ${
                      isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    Reset
                  </button>
                </div>
                {/* Progress ring */}
                <div className="relative w-32 h-32 mx-auto">
                  <svg className="w-full h-full -rotate-90">
                    <circle
                      cx="64" cy="64" r="58"
                      fill="none"
                      stroke={isDark ? '#374151' : '#E5E7EB'}
                      strokeWidth="6"
                    />
                    <motion.circle
                      cx="64" cy="64" r="58"
                      fill="none"
                      stroke="#6366F1"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 58}
                      animate={{
                        strokeDashoffset: 2 * Math.PI * 58 * (1 - timerSeconds / (timerMinutes * 60)),
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </svg>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
