import { useCallback, useMemo } from 'react';
import type {
  TimetableData, CompletedPeriods, TodoItem, NoteItem,
  GoalItem, JournalEntry, Achievement, HistoryEntry, AppSettings,
} from '../types';
import { useLocalStorage } from './useLocalStorage';
import { defaultTimetable, defaultAchievements, defaultSaturdayStudyPeriods, defaultSundayStudyPeriods } from '../data/timetable';
import { generateId, getTodayKey } from '../utils/helpers';

const defaultSettings: AppSettings = {
  theme: 'light',
  animationIntensity: 'high',
  soundEnabled: true,
  saturdayOverride: 'auto',
  weekendView: 'auto',
  subjectInfo: {},
};

export function useAppStore() {
  const [timetable, setTimetable] = useLocalStorage<TimetableData>('studentos_timetable', defaultTimetable);
  const [completedPeriods, setCompletedPeriods] = useLocalStorage<CompletedPeriods>('studentos_completed', {});
  const [todoList, setTodoList] = useLocalStorage<TodoItem[]>('studentos_todos', []);
  const [notes, setNotes] = useLocalStorage<NoteItem[]>('studentos_notes', []);
  const [goals, setGoals] = useLocalStorage<GoalItem[]>('studentos_goals', []);
  const [journal, setJournal] = useLocalStorage<JournalEntry[]>('studentos_journal', []);
  const [achievements, setAchievements] = useLocalStorage<Achievement[]>('studentos_achievements', defaultAchievements);
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('studentos_history', []);
  const [settings, setSettings] = useLocalStorage<AppSettings>('studentos_settings', defaultSettings);
  const [heatmapData, setHeatmapData] = useLocalStorage<Record<string, number>>('studentos_heatmap', {});
  const [saturdayStudyPeriods, setSaturdayStudyPeriods] = useLocalStorage<string[]>('studentos_saturday_study', defaultSaturdayStudyPeriods);
  const [sundayStudyPeriods, setSundayStudyPeriods] = useLocalStorage<string[]>('studentos_sunday_study', defaultSundayStudyPeriods);

  const togglePeriod = useCallback((day: string, periodIndex: number, subject: string) => {
    const today = getTodayKey();
    const key = `${day}-${periodIndex}`;

    setCompletedPeriods(prev => {
      const dayData = prev[today] || {};
      const isCompleted = dayData[key]?.completed;
      const newDayData = {
        ...dayData,
        [key]: { completed: !isCompleted, timestamp: !isCompleted ? new Date().toISOString() : undefined },
      };

      // Update heatmap synchronously using fresh state
      const newCompleted = Object.values(newDayData).filter(p => p.completed).length;
      setHeatmapData(prevHeat => ({ ...prevHeat, [today]: newCompleted }));

      return { ...prev, [today]: newDayData };
    });

    setHistory(prev => {
      const currentDayData = completedPeriods[today] || {};
      const wasCompleted = currentDayData[key]?.completed;
      return [
        {
          id: generateId(),
          date: today,
          day,
          subject,
          period: periodIndex + 1,
          completionTime: new Date().toISOString(),
          action: (wasCompleted ? 'uncompleted' : 'completed') as 'completed' | 'uncompleted',
        },
        ...prev,
      ].slice(0, 5000);
    });
  }, [completedPeriods, setCompletedPeriods, setHistory, setHeatmapData]);

  const addTodo = useCallback((text: string, priority: 'low' | 'medium' | 'high' = 'medium', subjectTag?: string, dueDate?: string) => {
    setTodoList(prev => [...prev, {
      id: generateId(), text, completed: false, priority, subjectTag, dueDate,
      createdAt: new Date().toISOString(),
    }]);
  }, [setTodoList]);

  const toggleTodo = useCallback((id: string) => {
    setTodoList(prev => prev.map(t => t.id === id ? {
      ...t, completed: !t.completed,
      completedAt: !t.completed ? new Date().toISOString() : undefined,
    } : t));
  }, [setTodoList]);

  const deleteTodo = useCallback((id: string) => {
    setTodoList(prev => prev.filter(t => t.id !== id));
  }, [setTodoList]);

  const updateTodo = useCallback((id: string, updates: Partial<TodoItem>) => {
    setTodoList(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  }, [setTodoList]);

  const reorderTodos = useCallback((newList: TodoItem[]) => {
    setTodoList(newList);
  }, [setTodoList]);

  const saveNote = useCallback((subject: string, content: string) => {
    setNotes(prev => {
      const existing = prev.find(n => n.subject === subject);
      if (existing) {
        return prev.map(n => n.subject === subject
          ? { ...n, content, updatedAt: new Date().toISOString() } : n);
      }
      return [...prev, {
        id: generateId(), subject, content,
        updatedAt: new Date().toISOString(), createdAt: new Date().toISOString(),
      }];
    });
  }, [setNotes]);

  const addGoal = useCallback((text: string, type: 'daily' | 'weekly' | 'monthly', target: number = 1) => {
    setGoals(prev => [...prev, {
      id: generateId(), text, type, completed: false, progress: 0, target,
      createdAt: new Date().toISOString(),
    }]);
  }, [setGoals]);

  const updateGoalProgress = useCallback((id: string, progress: number) => {
    setGoals(prev => prev.map(g => g.id === id ? {
      ...g, progress, completed: progress >= g.target,
    } : g));
  }, [setGoals]);

  const deleteGoal = useCallback((id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  }, [setGoals]);

  const saveJournalEntry = useCallback((entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    setJournal(prev => {
      const existing = prev.find(j => j.date === entry.date);
      if (existing) {
        return prev.map(j => j.date === entry.date ? { ...j, ...entry } : j);
      }
      return [...prev, { ...entry, id: generateId(), createdAt: new Date().toISOString() }];
    });
  }, [setJournal]);

  const unlockAchievement = useCallback((achievementId: string) => {
    setAchievements(prev => prev.map(a =>
      a.id === achievementId && !a.unlockedAt
        ? { ...a, unlockedAt: new Date().toISOString() }
        : a
    ));
  }, [setAchievements]);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, [setSettings]);

  const todayCompleted = useMemo(() => {
    const today = getTodayKey();
    const dayData = completedPeriods[today] || {};
    return Object.values(dayData).filter(p => p.completed).length;
  }, [completedPeriods]);

  const exportData = useCallback(() => {
    const data = {
      timetable, completedPeriods, todoList, notes, goals,
      journal, achievements, history, settings, heatmapData,
      saturdayStudyPeriods, sundayStudyPeriods,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studentos-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [timetable, completedPeriods, todoList, notes, goals, journal, achievements, history, settings, heatmapData, saturdayStudyPeriods, sundayStudyPeriods]);

  const importData = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.timetable) setTimetable(data.timetable);
      if (data.completedPeriods) setCompletedPeriods(data.completedPeriods);
      if (data.todoList) setTodoList(data.todoList);
      if (data.notes) setNotes(data.notes);
      if (data.goals) setGoals(data.goals);
      if (data.journal) setJournal(data.journal);
      if (data.achievements) setAchievements(data.achievements);
      if (data.history) setHistory(data.history);
      if (data.settings) setSettings(data.settings);
      if (data.heatmapData) setHeatmapData(data.heatmapData);
      if (data.saturdayStudyPeriods) setSaturdayStudyPeriods(data.saturdayStudyPeriods);
      if (data.sundayStudyPeriods) setSundayStudyPeriods(data.sundayStudyPeriods);
      return true;
    } catch {
      return false;
    }
  }, [setTimetable, setCompletedPeriods, setTodoList, setNotes, setGoals, setJournal, setAchievements, setHistory, setSettings, setHeatmapData, setSaturdayStudyPeriods, setSundayStudyPeriods]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setHeatmapData({});
    setCompletedPeriods({});
  }, [setHistory, setHeatmapData, setCompletedPeriods]);

  return {
    timetable, setTimetable,
    completedPeriods, togglePeriod,
    todoList, addTodo, toggleTodo, deleteTodo, updateTodo, reorderTodos,
    notes, saveNote,
    goals, addGoal, updateGoalProgress, deleteGoal,
    journal, saveJournalEntry,
    achievements, unlockAchievement, setAchievements,
    history,
    settings, updateSettings,
    heatmapData,
    todayCompleted,
    exportData, importData, clearHistory,
    saturdayStudyPeriods, setSaturdayStudyPeriods,
    sundayStudyPeriods, setSundayStudyPeriods,
  };
}
