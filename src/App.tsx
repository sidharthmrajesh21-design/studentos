import { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import DashboardHeader from './components/Header/DashboardHeader';
import TimetableGrid from './components/Timetable/TimetableGrid';
import RightSidebar from './components/Sidebar/RightSidebar';
import LeftSidebar from './components/Sidebar/LeftSidebar';
import SubjectModal from './components/Modal/SubjectModal';
import CommandPalette from './components/CommandPalette/CommandPalette';
import AnalyticsPanel from './components/Analytics/AnalyticsPanel';
import StudyMode from './components/StudyMode/StudyMode';
import HistoryPanel from './components/History/HistoryPanel';
import AchievementsPanel from './components/Achievements/AchievementsPanel';
import NotesPanel from './components/Notes/NotesPanel';
import SpaceMode from './components/SpaceMode/SpaceMode';
import { useAppStore } from './hooks/useAppStore';
import { useKonami } from './hooks/useKonami';
import type { ThemeName } from './types';
import { getCurrentDay, getDayKey, getSaturdayType } from './utils/helpers';
import { playCompleteSound, playUndoSound, playSidebarSound, playAchievementSound, playSpaceModeSound } from './utils/sounds';

function App() {
  const store = useAppStore();
  const spaceMode = useKonami();

  const [rightOpen, setRightOpen] = useState(false);
  const [leftOpen, setLeftOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [studyOpen, setStudyOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);

  const [modalSubject, setModalSubject] = useState<string | null>(null);
  const [modalDay, setModalDay] = useState('');
  const [modalPeriod, setModalPeriod] = useState(0);

  const [achievementToast, setAchievementToast] = useState<string | null>(null);

  // Theme logic
  const resolvedTheme = useMemo((): ThemeName => {
    if (store.settings.theme === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return store.settings.theme;
  }, [store.settings.theme]);

  const isDark = resolvedTheme !== 'light';

  const themeClasses = useMemo(() => {
    switch (resolvedTheme) {
      case 'dark': return 'bg-gray-950 text-white';
      case 'midnight': return 'bg-slate-950 text-white';
      case 'ocean': return 'bg-cyan-950 text-white';
      case 'purpleNeon': return 'bg-purple-950 text-white';
      case 'matrix': return 'bg-black text-green-400';
      default: return 'bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 text-gray-900';
    }
  }, [resolvedTheme]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen(o => !o);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Space mode sound
  useEffect(() => {
    if (spaceMode && store.settings.soundEnabled) playSpaceModeSound();
  }, [spaceMode, store.settings.soundEnabled]);

  // Current day periods count
  const totalPeriods = useMemo(() => {
    const day = getCurrentDay();
    const satType = store.settings.saturdayOverride !== 'auto' ? store.settings.saturdayOverride : getSaturdayType();
    const dayKey = getDayKey(day, satType);
    return store.timetable[dayKey]?.length || 8;
  }, [store.timetable, store.settings.saturdayOverride]);

  // Period toggle with sound
  const handleTogglePeriod = useCallback((day: string, periodIndex: number, subject: string) => {
    const today = new Date().toISOString().split('T')[0];
    const key = `${day}-${periodIndex}`;
    const isCurrentlyCompleted = store.completedPeriods[today]?.[key]?.completed;

    if (store.settings.soundEnabled) {
      isCurrentlyCompleted ? playUndoSound() : playCompleteSound();
    }

    store.togglePeriod(day, periodIndex, subject);

    // Check achievements
    if (!isCurrentlyCompleted) {
      const firstPeriod = store.achievements.find(a => a.id === 'first-period');
      if (firstPeriod && !firstPeriod.unlockedAt) {
        store.unlockAchievement('first-period');
        setAchievementToast('First Steps');
        if (store.settings.soundEnabled) playAchievementSound();
        setTimeout(() => setAchievementToast(null), 3000);
      }
    }
  }, [store]);

  const handleCellClick = useCallback((subject: string, day: string, period: number) => {
    setModalSubject(subject);
    setModalDay(day);
    setModalPeriod(period);
  }, []);

  const handleCommandAction = useCallback((action: string, payload?: string) => {
    switch (action) {
      case 'open_settings': setLeftOpen(true); break;
      case 'open_tasks': setRightOpen(true); break;
      case 'open_analytics': setAnalyticsOpen(true); break;
      case 'open_study': setStudyOpen(true); break;
      case 'open_history': setHistoryOpen(true); break;
      case 'open_achievements': setAchievementsOpen(true); break;
      case 'open_notes': setNotesOpen(true); break;
      case 'open_subject':
        if (payload) {
          setModalSubject(payload);
          setModalDay('');
          setModalPeriod(0);
        }
        break;
      case 'theme':
        if (payload) store.updateSettings({ theme: payload as ThemeName });
        break;
      case 'export': store.exportData(); break;
      case 'toggle_todo':
        if (payload) store.toggleTodo(payload);
        break;
      case 'open_note':
        setNotesOpen(true);
        break;
    }
  }, [store]);

  const handleSidebarOpen = (side: 'left' | 'right') => {
    if (store.settings.soundEnabled) playSidebarSound();
    if (side === 'left') setLeftOpen(true);
    else setRightOpen(true);
  };

  return (
    <div className={`h-screen overflow-hidden transition-colors duration-500 ${themeClasses}`}>
      {/* Space Mode Background */}
      <SpaceMode active={spaceMode} />

      {/* Animated Background Gradient */}
      {!spaceMode && resolvedTheme === 'light' && (
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-100/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }} />
        </div>
      )}

      <div className="relative z-10 h-screen flex flex-col overflow-hidden">
        {/* Header */}
        <DashboardHeader
          todayCompleted={store.todayCompleted}
          totalPeriods={totalPeriods}
          isDark={isDark}
        />

        {/* Main Content - Timetable */}
        <main className="flex-1 min-h-0 pb-14">
          <TimetableGrid
            timetable={store.timetable}
            completedPeriods={store.completedPeriods}
            settings={store.settings}
            isDark={isDark}
            onTogglePeriod={handleTogglePeriod}
            onCellClick={handleCellClick}
          />
        </main>

        {/* Floating Action Buttons */}
        <div className="fixed bottom-6 left-6 z-30 flex flex-col gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSidebarOpen('left')}
            className={`w-12 h-12 rounded-2xl shadow-lg flex items-center justify-center transition-colors ${
              isDark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
            title="Settings"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </motion.button>
        </div>

        <div className="fixed bottom-6 right-6 z-30 flex flex-col gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSidebarOpen('right')}
            className={`w-12 h-12 rounded-2xl shadow-lg flex items-center justify-center transition-colors ${
              isDark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
            title="Workspace"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </motion.button>
        </div>

        {/* Bottom Bar with Quick Actions */}
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 px-2 py-1.5 rounded-2xl backdrop-blur-xl shadow-lg border ${
          isDark ? 'bg-gray-900/80 border-gray-700' : 'bg-white/80 border-gray-200'
        }`}>
          {[
            { icon: '📊', label: 'Analytics', action: () => setAnalyticsOpen(true) },
            { icon: '📖', label: 'Study', action: () => setStudyOpen(true) },
            { icon: '📝', label: 'Notes', action: () => setNotesOpen(true) },
            { icon: '🕐', label: 'History', action: () => setHistoryOpen(true) },
            { icon: '🏆', label: 'Awards', action: () => setAchievementsOpen(true) },
            { icon: '⌘K', label: 'Search', action: () => setCommandOpen(true) },
          ].map(btn => (
            <motion.button
              key={btn.label}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={btn.action}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 ${
                isDark ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-800' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
              }`}
              title={btn.label}
            >
              <span>{btn.icon}</span>
              <span className="hidden md:inline">{btn.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Modals & Sidebars */}
      <RightSidebar
        isOpen={rightOpen}
        isDark={isDark}
        todoList={store.todoList}
        goals={store.goals}
        journal={store.journal}
        onClose={() => setRightOpen(false)}
        onAddTodo={store.addTodo}
        onToggleTodo={store.toggleTodo}
        onDeleteTodo={store.deleteTodo}
        onAddGoal={store.addGoal}
        onUpdateGoalProgress={store.updateGoalProgress}
        onDeleteGoal={store.deleteGoal}
        onSaveJournal={store.saveJournalEntry}
      />

      <LeftSidebar
        isOpen={leftOpen}
        isDark={isDark}
        settings={store.settings}
        onClose={() => setLeftOpen(false)}
        onUpdateSettings={store.updateSettings}
        onExport={store.exportData}
        onImport={store.importData}
        onClearHistory={store.clearHistory}
      />

      {modalSubject && (
        <SubjectModal
          subject={modalSubject}
          day={modalDay}
          period={modalPeriod}
          settings={store.settings}
          notes={store.notes}
          isDark={isDark}
          onClose={() => setModalSubject(null)}
          onSaveNote={store.saveNote}
          onUpdateSettings={store.updateSettings}
        />
      )}

      <CommandPalette
        isOpen={commandOpen}
        isDark={isDark}
        timetable={store.timetable}
        todoList={store.todoList}
        notes={store.notes}
        onClose={() => setCommandOpen(false)}
        onAction={handleCommandAction}
      />

      <AnalyticsPanel
        isOpen={analyticsOpen}
        isDark={isDark}
        history={store.history}
        completedPeriods={store.completedPeriods}
        heatmapData={store.heatmapData}
        onClose={() => setAnalyticsOpen(false)}
      />

      <StudyMode
        isOpen={studyOpen}
        isDark={isDark}
        timetable={store.timetable}
        notes={store.notes}
        todoList={store.todoList}
        onClose={() => setStudyOpen(false)}
        onSaveNote={store.saveNote}
        onToggleTodo={store.toggleTodo}
      />

      <HistoryPanel
        isOpen={historyOpen}
        isDark={isDark}
        history={store.history}
        onClose={() => setHistoryOpen(false)}
      />

      <AchievementsPanel
        isOpen={achievementsOpen}
        isDark={isDark}
        achievements={store.achievements}
        onClose={() => setAchievementsOpen(false)}
      />

      <NotesPanel
        isOpen={notesOpen}
        isDark={isDark}
        notes={store.notes}
        timetable={store.timetable}
        onClose={() => setNotesOpen(false)}
        onSaveNote={store.saveNote}
      />

      {/* Achievement Toast */}
      <AnimatePresence>
        {achievementToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[70] px-6 py-3 rounded-2xl bg-amber-500 text-white shadow-xl font-medium flex items-center gap-2"
          >
            <span className="text-xl">🏆</span>
            Achievement Unlocked: {achievementToast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
