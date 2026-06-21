import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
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
import AchievementPopup from './components/Achievements/AchievementPopup';
import NotesPanel from './components/Notes/NotesPanel';
import SpaceMode from './components/SpaceMode/SpaceMode';
import { useAppStore } from './hooks/useAppStore';
import { useKonami } from './hooks/useKonami';
import type { ThemeName, Achievement } from './types';
import { getCurrentDay, getDayKey, getSaturdayType, isSunday, isNonSchoolSaturday } from './utils/helpers';
import { playCompleteSound, playUndoSound, playSidebarSound, playAchievementSound, playSpaceModeSound } from './utils/sounds';
import { defaultAchievements } from './data/timetable';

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

  const [achievementPopup, setAchievementPopup] = useState<Achievement | null>(null);

  // Merge new achievements into existing stored list
  useEffect(() => {
    const stored = store.achievements;
    const storedIds = new Set(stored.map(a => a.id));
    const newOnes = defaultAchievements.filter(a => !storedIds.has(a.id));
    if (newOnes.length > 0) {
      store.setAchievements([...stored, ...newOnes]);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Theme logic
  const resolvedTheme = useMemo((): ThemeName => {
    if (store.settings.theme === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return store.settings.theme;
  }, [store.settings.theme]);

  const isDark = !['light', 'frost', 'paper', 'lavender'].includes(resolvedTheme);

  const themeClasses = useMemo(() => {
    switch (resolvedTheme) {
      case 'frost': return 'bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 text-gray-800';
      case 'paper': return 'bg-gradient-to-br from-amber-50/80 via-orange-50/20 to-stone-100 text-stone-900';
      case 'graphite': return 'bg-gray-800 text-gray-100';
      case 'lavender': return 'bg-gradient-to-br from-purple-50 via-indigo-50/30 to-violet-50 text-purple-950';
      case 'dark': return 'bg-gray-950 text-white';
      case 'midnight': return 'bg-slate-950 text-white';
      case 'ocean': return 'bg-gradient-to-br from-slate-800 via-slate-700 to-blue-900 text-slate-100';
      case 'purpleNeon': return 'bg-purple-950 text-white';
      case 'matrix': return 'bg-black text-green-400';
      default: return 'bg-gradient-to-br from-gray-50 via-white to-indigo-50/20 text-gray-900';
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

  // Night owl achievement
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 0 && hour < 5) {
      const nightOwl = store.achievements.find(a => a.id === 'night-owl');
      if (nightOwl && !nightOwl.unlockedAt) {
        store.unlockAchievement('night-owl');
        showAchievementPopup(nightOwl);
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Current day periods count
  const totalPeriods = useMemo(() => {
    const day = getCurrentDay();
    const weekendView = store.settings.weekendView;

    if (weekendView === 'sunday_study' || (weekendView === 'auto' && isSunday())) {
      return store.sundayStudyPeriods.length;
    }
    if (weekendView === 'saturday_study' || (weekendView === 'auto' && isNonSchoolSaturday())) {
      return store.saturdayStudyPeriods.length;
    }

    const satType = store.settings.saturdayOverride !== 'auto' ? store.settings.saturdayOverride : getSaturdayType();
    const dayKey = getDayKey(day, satType);
    return store.timetable[dayKey]?.length || 8;
  }, [store.timetable, store.settings.saturdayOverride, store.settings.weekendView, store.saturdayStudyPeriods, store.sundayStudyPeriods]);

  const showAchievementPopup = (achievement: Achievement) => {
    setAchievementPopup(achievement);
    if (store.settings.soundEnabled) playAchievementSound();
  };

  const checkAchievements = useCallback((completedToday: number, isCompleting: boolean) => {
    const achievements = store.achievements;
    const tryUnlock = (id: string) => {
      const a = achievements.find(a => a.id === id);
      if (a && !a.unlockedAt) {
        store.unlockAchievement(id);
        showAchievementPopup(a);
        return true;
      }
      return false;
    };

    if (!isCompleting) return;

    // Daily
    tryUnlock('first-period');
    if (completedToday >= 3) tryUnlock('complete-3');
    if (completedToday >= 5) tryUnlock('complete-5');
    if (completedToday >= totalPeriods) {
      tryUnlock('perfect-day');

      // Check if it's a weekend study day
      const weekendView = store.settings.weekendView;
      if (weekendView === 'sunday_study' || (weekendView === 'auto' && isSunday())) {
        tryUnlock('sunday-scholar');
        tryUnlock('perfect-study-day');
      }
      if (weekendView === 'saturday_study' || (weekendView === 'auto' && isNonSchoolSaturday())) {
        tryUnlock('self-study-saturday');
        tryUnlock('perfect-study-day');
      }
    }

    // Subject achievements - count from completedPeriods
    const subjectTotals: Record<string, number> = {};
    for (const [, dayData] of Object.entries(store.completedPeriods)) {
      for (const [periodKey, completion] of Object.entries(dayData)) {
        if (!completion.completed) continue;
        const parts = periodKey.split('-');
        const pidx = parseInt(parts[parts.length - 1], 10);
        const dk = parts.slice(0, -1).join('-');
        let subj = '';
        if (dk === 'SaturdayStudy') subj = store.saturdayStudyPeriods[pidx] || '';
        else if (dk === 'SundayStudy') subj = store.sundayStudyPeriods[pidx] || '';
        else subj = store.timetable[dk as keyof typeof store.timetable]?.[pidx] || '';

        if (subj.includes('Physics')) subjectTotals['Physics'] = (subjectTotals['Physics'] || 0) + 1;
        if (subj.includes('Chemistry')) subjectTotals['Chemistry'] = (subjectTotals['Chemistry'] || 0) + 1;
        if (subj.includes('Math')) subjectTotals['Math'] = (subjectTotals['Math'] || 0) + 1;
        if (subj === 'CS' || subj === 'CS Lab' || subj.includes('Computer')) subjectTotals['CS'] = (subjectTotals['CS'] || 0) + 1;
        if (subj.includes('English')) subjectTotals['English'] = (subjectTotals['English'] || 0) + 1;
      }
    }

    if ((subjectTotals['Physics'] || 0) >= 50) tryUnlock('physics-pro');
    if ((subjectTotals['Chemistry'] || 0) >= 50) tryUnlock('chemistry-champion');
    if ((subjectTotals['Math'] || 0) >= 50) tryUnlock('math-master');
    if ((subjectTotals['CS'] || 0) >= 50) tryUnlock('cs-wizard');
    if ((subjectTotals['English'] || 0) >= 50) tryUnlock('english-expert');

    // Streak achievements
    const days = Object.keys(store.completedPeriods).sort();
    let streak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      const has = Object.values(store.completedPeriods[days[i]]).some(p => p.completed);
      if (has) streak++;
      else break;
    }
    if (streak >= 3) tryUnlock('streak-3');
    if (streak >= 7) tryUnlock('streak-7');
    if (streak >= 14) tryUnlock('streak-14');
    if (streak >= 30) tryUnlock('streak-30');
    if (streak >= 100) tryUnlock('streak-100');

    // Todo achievements
    const completedTodos = store.todoList.filter(t => t.completed).length;
    if (completedTodos >= 1) tryUnlock('first-task');
    if (completedTodos >= 25) tryUnlock('tasks-25');
    if (completedTodos >= 100) tryUnlock('tasks-100');

    // Hidden: perfectionist (3+ perfect days)
    let perfectDays = 0;
    for (const [, dayData] of Object.entries(store.completedPeriods)) {
      const completed = Object.values(dayData).filter(p => p.completed).length;
      if (completed >= 8) perfectDays++;
    }
    if (perfectDays >= 3) tryUnlock('perfectionist');

    // Hidden: productivity beast (>90% completion for 7 consecutive days)
    if (days.length >= 7) {
      const last7 = days.slice(-7);
      const allHigh = last7.every(d => {
        const data = store.completedPeriods[d];
        const total = Object.keys(data).length;
        const done = Object.values(data).filter(p => p.completed).length;
        return total > 0 && (done / total) >= 0.9;
      });
      if (allHigh) tryUnlock('productivity-beast');
    }

    // Early bird
    const hour = new Date().getHours();
    if (hour < 9) tryUnlock('early-bird');

    // Journal
    if (store.journal.length >= 7) tryUnlock('journal-7');

    // Notes
    if (store.notes.length >= 5) tryUnlock('notes-master');
  }, [store, totalPeriods]); // eslint-disable-line react-hooks/exhaustive-deps

  // Period toggle with sound
  const handleTogglePeriod = useCallback((day: string, periodIndex: number, subject: string) => {
    const today = new Date().toISOString().split('T')[0];
    const key = `${day}-${periodIndex}`;
    const isCurrentlyCompleted = store.completedPeriods[today]?.[key]?.completed;

    if (store.settings.soundEnabled) {
      isCurrentlyCompleted ? playUndoSound() : playCompleteSound();
    }

    store.togglePeriod(day, periodIndex, subject);

    // Count what the completed count will be after toggle
    const dayData = store.completedPeriods[today] || {};
    let newCount = Object.values(dayData).filter(p => p.completed).length;
    if (isCurrentlyCompleted) newCount--;
    else newCount++;

    checkAchievements(newCount, !isCurrentlyCompleted);
  }, [store, checkAchievements]);

  const handleCellClick = useCallback((subject: string, day: string, period: number) => {
    setModalSubject(subject);
    setModalDay(day);
    setModalPeriod(period);
  }, []);

  const handleAddStudyPeriod = useCallback((type: 'saturday' | 'sunday') => {
    const name = prompt('Enter study period name:');
    if (!name?.trim()) return;
    if (type === 'saturday') {
      store.setSaturdayStudyPeriods(prev => [...prev, name.trim()]);
    } else {
      store.setSundayStudyPeriods(prev => [...prev, name.trim()]);
    }
  }, [store]);

  const handleEditStudyPeriod = useCallback((type: 'saturday' | 'sunday', index: number, newName: string) => {
    if (type === 'saturday') {
      store.setSaturdayStudyPeriods(prev => prev.map((p, i) => i === index ? newName : p));
    } else {
      store.setSundayStudyPeriods(prev => prev.map((p, i) => i === index ? newName : p));
    }
  }, [store]);

  const handleDeleteStudyPeriod = useCallback((type: 'saturday' | 'sunday', index: number) => {
    if (type === 'saturday') {
      store.setSaturdayStudyPeriods(prev => prev.filter((_, i) => i !== index));
    } else {
      store.setSundayStudyPeriods(prev => prev.filter((_, i) => i !== index));
    }
  }, [store]);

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
      <SpaceMode active={spaceMode} />

      {!spaceMode && resolvedTheme === 'light' && (
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-200/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-200/15 rounded-full blur-3xl" />
        </div>
      )}

      <div className="relative z-10 h-screen flex flex-col overflow-hidden">
        <DashboardHeader
          todayCompleted={store.todayCompleted}
          totalPeriods={totalPeriods}
          isDark={isDark}
        />

        <main className="flex-1 min-h-0 pb-14">
          <TimetableGrid
            timetable={store.timetable}
            completedPeriods={store.completedPeriods}
            settings={store.settings}
            isDark={isDark}
            saturdayStudyPeriods={store.saturdayStudyPeriods}
            sundayStudyPeriods={store.sundayStudyPeriods}
            onTogglePeriod={handleTogglePeriod}
            onCellClick={handleCellClick}
            onAddStudyPeriod={handleAddStudyPeriod}
            onEditStudyPeriod={handleEditStudyPeriod}
            onDeleteStudyPeriod={handleDeleteStudyPeriod}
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

        {/* Bottom Bar */}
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
        timetable={store.timetable}
        completedPeriods={store.completedPeriods}
        heatmapData={store.heatmapData}
        saturdayStudyPeriods={store.saturdayStudyPeriods}
        sundayStudyPeriods={store.sundayStudyPeriods}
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

      {/* Achievement Popup */}
      <AchievementPopup
        achievement={achievementPopup}
        isDark={isDark}
        onDismiss={() => setAchievementPopup(null)}
      />
    </div>
  );
}

export default App;
