import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { NoteItem, TimetableData } from '../../types';
import { getSubjectEmoji } from '../../utils/helpers';

interface Props {
  isOpen: boolean;
  isDark: boolean;
  notes: NoteItem[];
  timetable: TimetableData;
  onClose: () => void;
  onSaveNote: (subject: string, content: string) => void;
}

export default function NotesPanel({ isOpen, isDark, notes, timetable, onClose, onSaveNote }: Props) {
  const subjects = Array.from(new Set(Object.values(timetable).flat()));
  const [selected, setSelected] = useState<string>(subjects[0] || '');
  const [content, setContent] = useState(() => notes.find(n => n.subject === selected)?.content || '');

  const handleSelect = (s: string) => {
    if (selected && content) onSaveNote(selected, content);
    setSelected(s);
    setContent(notes.find(n => n.subject === s)?.content || '');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => {
            if (selected && content) onSaveNote(selected, content);
            onClose();
          }}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-3xl h-[70vh] rounded-3xl shadow-2xl overflow-hidden flex ${
              isDark ? 'bg-gray-900 border border-gray-700' : 'bg-white'
            }`}
          >
            {/* Sidebar */}
            <div className={`w-48 border-r overflow-y-auto p-2 ${
              isDark ? 'border-gray-700 bg-gray-800/50' : 'border-gray-100 bg-gray-50'
            }`}>
              <div className="flex items-center justify-between p-2 mb-1">
                <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  Subjects
                </span>
              </div>
              {subjects.map(s => (
                <button
                  key={s}
                  onClick={() => handleSelect(s)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm mb-0.5 transition-all ${
                    selected === s
                      ? isDark ? 'bg-indigo-900/30 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                      : isDark ? 'text-gray-400 hover:bg-gray-700/50' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {getSubjectEmoji(s)} {s}
                  {notes.find(n => n.subject === s) && (
                    <span className={`ml-1 text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                      (saved)
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Editor */}
            <div className="flex-1 flex flex-col">
              <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
                <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {getSubjectEmoji(selected)} {selected || 'Select a subject'}
                </h3>
                <button onClick={() => {
                  if (selected && content) onSaveNote(selected, content);
                  onClose();
                }} className={`p-2 rounded-xl ${isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start typing your notes... (Markdown supported)"
                className={`flex-1 p-4 text-sm resize-none outline-none font-mono leading-relaxed ${
                  isDark ? 'bg-transparent text-gray-200 placeholder-gray-600' : 'bg-transparent text-gray-800 placeholder-gray-400'
                }`}
              />
              <div className={`px-4 py-2 border-t text-xs ${isDark ? 'border-gray-700 text-gray-600' : 'border-gray-100 text-gray-400'}`}>
                Auto-saves on subject switch or close
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
