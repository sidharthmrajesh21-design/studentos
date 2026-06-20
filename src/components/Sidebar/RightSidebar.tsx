import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TodoItem, GoalItem, JournalEntry, Mood } from '../../types';
import { getTodayKey } from '../../utils/helpers';

interface Props {
  isOpen: boolean;
  isDark: boolean;
  todoList: TodoItem[];
  goals: GoalItem[];
  journal: JournalEntry[];
  onClose: () => void;
  onAddTodo: (text: string, priority: 'low' | 'medium' | 'high', subjectTag?: string, dueDate?: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onAddGoal: (text: string, type: 'daily' | 'weekly' | 'monthly', target?: number) => void;
  onUpdateGoalProgress: (id: string, progress: number) => void;
  onDeleteGoal: (id: string) => void;
  onSaveJournal: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
}

export default function RightSidebar({
  isOpen, isDark, todoList, goals, journal,
  onClose, onAddTodo, onToggleTodo, onDeleteTodo,
  onAddGoal, onUpdateGoalProgress, onDeleteGoal, onSaveJournal,
}: Props) {
  const [activeTab, setActiveTab] = useState<'todo' | 'goals' | 'journal'>('todo');
  const [newTodo, setNewTodo] = useState('');
  const [todoPriority, setTodoPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newGoal, setNewGoal] = useState('');
  const [goalType, setGoalType] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const today = getTodayKey();
  const todayJournal = journal.find(j => j.date === today);
  const [mood, setMood] = useState<Mood>(todayJournal?.mood || 'okay');
  const [reflection, setReflection] = useState(todayJournal?.reflection || '');
  const [journalNotes, setJournalNotes] = useState(todayJournal?.notes || '');

  const priorityColors = {
    low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  const moodEmojis: Record<Mood, string> = {
    great: '😄', good: '🙂', okay: '😐', bad: '😔', terrible: '😢',
  };

  const handleAddTodo = () => {
    if (!newTodo.trim()) return;
    onAddTodo(newTodo.trim(), todoPriority);
    setNewTodo('');
  };

  const handleAddGoal = () => {
    if (!newGoal.trim()) return;
    onAddGoal(newGoal.trim(), goalType);
    setNewGoal('');
  };

  const handleSaveJournal = () => {
    onSaveJournal({ date: today, mood, reflection, notes: journalNotes });
  };

  const tabs = [
    { id: 'todo' as const, label: 'Tasks', icon: '✓' },
    { id: 'goals' as const, label: 'Goals', icon: '🎯' },
    { id: 'journal' as const, label: 'Journal', icon: '📔' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={`fixed right-0 top-0 bottom-0 w-full max-w-md z-50 shadow-2xl flex flex-col ${
              isDark ? 'bg-gray-900 border-l border-gray-700' : 'bg-white/95 backdrop-blur-xl border-l border-gray-200'
            }`}
          >
            {/* Header */}
            <div className={`p-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Workspace
                </h2>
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
              <div className="flex gap-1">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      activeTab === tab.id
                        ? isDark ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                        : isDark ? 'text-gray-400 hover:bg-gray-800' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {tab.icon} {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'todo' && (
                <div className="space-y-3">
                  {/* Add Todo */}
                  <div className="flex gap-2">
                    <input
                      value={newTodo}
                      onChange={(e) => setNewTodo(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTodo()}
                      placeholder="Add a task..."
                      className={`flex-1 px-3 py-2 rounded-xl text-sm border ${
                        isDark
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                          : 'bg-gray-50 border-gray-200 placeholder-gray-400'
                      }`}
                    />
                    <button
                      onClick={handleAddTodo}
                      className="px-3 py-2 rounded-xl bg-indigo-500 text-white text-sm font-medium hover:bg-indigo-600 transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex gap-1">
                    {(['low', 'medium', 'high'] as const).map(p => (
                      <button
                        key={p}
                        onClick={() => setTodoPriority(p)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium capitalize transition-all ${
                          todoPriority === p ? priorityColors[p] : isDark ? 'bg-gray-800 text-gray-500' : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  {/* Todo List */}
                  <AnimatePresence mode="popLayout">
                    {todoList.filter(t => !t.completed).map(todo => (
                      <motion.div
                        key={todo.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20, height: 0 }}
                        className={`flex items-center gap-3 p-3 rounded-xl border ${
                          isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-100 shadow-sm'
                        }`}
                      >
                        <button
                          onClick={() => onToggleTodo(todo.id)}
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                            isDark ? 'border-gray-600 hover:border-indigo-500' : 'border-gray-300 hover:border-indigo-400'
                          }`}
                        >
                          {todo.completed && (
                            <div className="w-3 h-3 rounded-full bg-indigo-500" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                            {todo.text}
                          </p>
                          <div className="flex gap-1 mt-1">
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${priorityColors[todo.priority]}`}>
                              {todo.priority}
                            </span>
                            {todo.subjectTag && (
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                              }`}>
                                {todo.subjectTag}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => onDeleteTodo(todo.id)}
                          className={`p-1 rounded-lg transition-colors ${
                            isDark ? 'hover:bg-gray-700 text-gray-500' : 'hover:bg-gray-100 text-gray-400'
                          }`}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {/* Completed */}
                  {todoList.filter(t => t.completed).length > 0 && (
                    <div>
                      <p className={`text-xs font-medium mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        Completed ({todoList.filter(t => t.completed).length})
                      </p>
                      {todoList.filter(t => t.completed).map(todo => (
                        <motion.div
                          key={todo.id}
                          layout
                          className={`flex items-center gap-3 p-2 rounded-xl mb-1 opacity-50 ${
                            isDark ? 'bg-gray-800/30' : 'bg-gray-50'
                          }`}
                        >
                          <button
                            onClick={() => onToggleTodo(todo.id)}
                            className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0"
                          >
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                          <span className={`text-sm line-through ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            {todo.text}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'goals' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      value={newGoal}
                      onChange={(e) => setNewGoal(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddGoal()}
                      placeholder="Add a goal..."
                      className={`flex-1 px-3 py-2 rounded-xl text-sm border ${
                        isDark
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                          : 'bg-gray-50 border-gray-200 placeholder-gray-400'
                      }`}
                    />
                    <button
                      onClick={handleAddGoal}
                      className="px-3 py-2 rounded-xl bg-indigo-500 text-white text-sm font-medium hover:bg-indigo-600 transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex gap-1">
                    {(['daily', 'weekly', 'monthly'] as const).map(t => (
                      <button
                        key={t}
                        onClick={() => setGoalType(t)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium capitalize transition-all ${
                          goalType === t
                            ? isDark ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
                            : isDark ? 'bg-gray-800 text-gray-500' : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {goals.map(goal => (
                    <motion.div
                      key={goal.id}
                      layout
                      className={`p-3 rounded-xl border ${
                        isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-100 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                          {goal.text}
                        </p>
                        <div className="flex items-center gap-1">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full capitalize ${
                            isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {goal.type}
                          </span>
                          <button
                            onClick={() => onDeleteGoal(goal.id)}
                            className={`p-1 rounded transition-colors ${
                              isDark ? 'hover:bg-gray-700 text-gray-500' : 'hover:bg-gray-100 text-gray-400'
                            }`}
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          animate={{ width: `${Math.min(100, (goal.progress / goal.target) * 100)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                          {goal.progress}/{goal.target}
                        </span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => onUpdateGoalProgress(goal.id, Math.max(0, goal.progress - 1))}
                            className={`w-5 h-5 rounded text-xs flex items-center justify-center ${
                              isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            -
                          </button>
                          <button
                            onClick={() => onUpdateGoalProgress(goal.id, goal.progress + 1)}
                            className={`w-5 h-5 rounded text-xs flex items-center justify-center ${
                              isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {activeTab === 'journal' && (
                <div className="space-y-4">
                  <div>
                    <label className={`text-xs font-medium mb-2 block ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      How are you feeling?
                    </label>
                    <div className="flex gap-2">
                      {(Object.keys(moodEmojis) as Mood[]).map(m => (
                        <button
                          key={m}
                          onClick={() => setMood(m)}
                          className={`flex-1 py-2 rounded-xl text-xl transition-all ${
                            mood === m
                              ? isDark ? 'bg-indigo-900/40 ring-2 ring-indigo-500' : 'bg-indigo-50 ring-2 ring-indigo-400'
                              : isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-50 hover:bg-gray-100'
                          }`}
                        >
                          {moodEmojis[m]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className={`text-xs font-medium mb-1 block ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Reflection
                    </label>
                    <textarea
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      placeholder="How was your day?"
                      rows={4}
                      className={`w-full px-3 py-2 rounded-xl text-sm border resize-none ${
                        isDark
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                          : 'bg-gray-50 border-gray-200 placeholder-gray-400'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`text-xs font-medium mb-1 block ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Notes
                    </label>
                    <textarea
                      value={journalNotes}
                      onChange={(e) => setJournalNotes(e.target.value)}
                      placeholder="Any extra notes..."
                      rows={3}
                      className={`w-full px-3 py-2 rounded-xl text-sm border resize-none ${
                        isDark
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                          : 'bg-gray-50 border-gray-200 placeholder-gray-400'
                      }`}
                    />
                  </div>
                  <button
                    onClick={handleSaveJournal}
                    className="w-full py-2 rounded-xl bg-indigo-500 text-white text-sm font-medium hover:bg-indigo-600 transition-colors"
                  >
                    Save Entry
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
