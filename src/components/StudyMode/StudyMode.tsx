import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TimetableData, NoteItem, TodoItem } from '../../types';
import { getSubjectEmoji } from '../../utils/helpers';

interface Props {
  isOpen: boolean;
  isDark: boolean;
  timetable: TimetableData;
  notes: NoteItem[];
  todoList: TodoItem[];
  onClose: () => void;
  onSaveNote: (subject: string, content: string) => void;
  onToggleTodo: (id: string) => void;
}

export default function StudyMode({
  isOpen, isDark, timetable, notes, todoList, onClose, onSaveNote, onToggleTodo,
}: Props) {
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [noteContent, setNoteContent] = useState('');
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const subjects = Array.from(new Set(Object.values(timetable).flat()));

  useEffect(() => {
    if (selectedSubject) {
      const existing = notes.find(n => n.subject === selectedSubject);
      setNoteContent(existing?.content || '');
    }
  }, [selectedSubject, notes]);

  useEffect(() => {
    if (timerRunning && timerSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(s => {
          if (s <= 1) { setTimerRunning(false); return 0; }
          return s - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerRunning, timerSeconds]);

  const subjectTodos = selectedSubject
    ? todoList.filter(t => t.subjectTag === selectedSubject && !t.completed)
    : todoList.filter(t => !t.completed).slice(0, 5);

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-50 ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}
        >
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className={`flex items-center justify-between p-4 border-b ${
              isDark ? 'border-gray-800' : 'border-gray-200'
            }`}>
              <div className="flex items-center gap-3">
                <span className="text-xl">📖</span>
                <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Study Mode
                </h2>
                {selectedSubject && (
                  <span className={`text-sm px-2 py-0.5 rounded-lg ${
                    isDark ? 'bg-indigo-900/30 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                  }`}>
                    {getSubjectEmoji(selectedSubject)} {selectedSubject}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isDark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Exit Study Mode
              </button>
            </div>

            <div className="flex-1 flex overflow-hidden">
              {/* Subject Sidebar */}
              <div className={`w-48 border-r overflow-y-auto p-2 ${
                isDark ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-white'
              }`}>
                <p className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 ${
                  isDark ? 'text-gray-500' : 'text-gray-400'
                }`}>Subjects</p>
                {subjects.map(s => (
                  <button
                    key={s}
                    onClick={() => setSelectedSubject(s)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all mb-0.5 ${
                      selectedSubject === s
                        ? isDark ? 'bg-indigo-900/30 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                        : isDark ? 'text-gray-400 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {getSubjectEmoji(s)} {s}
                  </button>
                ))}
              </div>

              {/* Main Content */}
              <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                {/* Notes */}
                <div className="flex-1 p-4 overflow-y-auto">
                  <h3 className={`text-sm font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Notes {selectedSubject ? `- ${selectedSubject}` : ''}
                  </h3>
                  <textarea
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    onBlur={() => selectedSubject && onSaveNote(selectedSubject, noteContent)}
                    placeholder="Start typing your notes... (Markdown supported)"
                    className={`w-full h-full min-h-[300px] px-4 py-3 rounded-2xl text-sm border resize-none font-mono leading-relaxed ${
                      isDark
                        ? 'bg-gray-800/50 border-gray-700 text-gray-200 placeholder-gray-600'
                        : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400'
                    }`}
                  />
                </div>

                {/* Right Panel */}
                <div className={`w-full md:w-72 border-t md:border-t-0 md:border-l overflow-y-auto p-4 space-y-4 ${
                  isDark ? 'border-gray-800' : 'border-gray-200'
                }`}>
                  {/* Timer */}
                  <div className={`p-4 rounded-2xl border ${
                    isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-100'
                  }`}>
                    <h4 className={`text-xs font-semibold mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Pomodoro Timer
                    </h4>
                    <div className={`text-3xl font-mono text-center mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {formatTimer(timerSeconds)}
                    </div>
                    <div className="flex gap-1 justify-center mb-3">
                      {[15, 25, 45].map(m => (
                        <button
                          key={m}
                          onClick={() => { setTimerMinutes(m); setTimerSeconds(m * 60); setTimerRunning(false); }}
                          className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                            timerMinutes === m
                              ? isDark ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
                              : isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {m}m
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => setTimerRunning(!timerRunning)}
                        className={`px-4 py-1.5 rounded-xl text-xs font-medium ${
                          timerRunning
                            ? 'bg-red-500 text-white' : 'bg-indigo-500 text-white'
                        }`}
                      >
                        {timerRunning ? 'Pause' : 'Start'}
                      </button>
                      <button
                        onClick={() => { setTimerSeconds(timerMinutes * 60); setTimerRunning(false); }}
                        className={`px-4 py-1.5 rounded-xl text-xs font-medium ${
                          isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* Tasks */}
                  <div className={`p-4 rounded-2xl border ${
                    isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-100'
                  }`}>
                    <h4 className={`text-xs font-semibold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Tasks
                    </h4>
                    {subjectTodos.length === 0 ? (
                      <p className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>No tasks</p>
                    ) : (
                      subjectTodos.map(t => (
                        <div key={t.id} className="flex items-center gap-2 py-1">
                          <button
                            onClick={() => onToggleTodo(t.id)}
                            className={`w-4 h-4 rounded-full border flex-shrink-0 ${
                              isDark ? 'border-gray-600' : 'border-gray-300'
                            }`}
                          />
                          <span className={`text-xs truncate ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            {t.text}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
