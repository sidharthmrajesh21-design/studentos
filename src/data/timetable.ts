import type { TimetableData, PeriodTime, Achievement } from '../types';

export const defaultTimetable: TimetableData = {
  Monday: ['CS', 'Physics', 'English', 'Chemistry', 'Math', 'Math', 'Physics Lab', 'Chemistry Lab'],
  Tuesday: ['CS', 'English', 'Math', 'Physics', 'CS Lab', 'CS Lab', 'Chemistry Lab', 'Physics Lab'],
  Wednesday: ['CS', 'Math', 'Physics', 'Math', 'Chemistry', 'PT', 'English', 'CS'],
  Thursday: ['CS', 'Math', 'Chemistry', 'Physics', 'Chemistry', 'Physics', 'English', 'Library'],
  Friday: ['CS', 'Physics', 'Chemistry', 'Chemistry', 'English', 'English', 'Math', 'Math'],
  SaturdayA: ['Physical Activity', 'Physical Activity', 'CS', 'Math', 'Physics', 'Chemistry', 'Counselling', 'GS'],
  SaturdayB: ['Physical Activity', 'Physical Activity', 'English', 'English', 'Math', 'Chemistry', 'Physics', 'CS'],
};

export const periodTimes: PeriodTime[] = [
  { start: '08:00', end: '08:45' },
  { start: '08:45', end: '09:30' },
  { start: '09:45', end: '10:30' },
  { start: '10:30', end: '11:15' },
  { start: '11:30', end: '12:15' },
  { start: '12:15', end: '13:00' },
  { start: '13:45', end: '14:30' },
  { start: '14:30', end: '15:15' },
];

export const subjectColors: Record<string, { bg: string; text: string; border: string; gradient: string }> = {
  'CS': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', gradient: 'from-blue-100 to-blue-50' },
  'CS Lab': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', gradient: 'from-indigo-100 to-blue-50' },
  'Physics': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', gradient: 'from-purple-100 to-purple-50' },
  'Physics Lab': { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', gradient: 'from-violet-100 to-purple-50' },
  'Chemistry': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', gradient: 'from-emerald-100 to-green-50' },
  'Chemistry Lab': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', gradient: 'from-teal-100 to-emerald-50' },
  'Math': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200', gradient: 'from-pink-100 to-rose-50' },
  'English': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', gradient: 'from-orange-100 to-amber-50' },
  'PT': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', gradient: 'from-amber-100 to-yellow-50' },
  'Physical Activity': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', gradient: 'from-amber-100 to-yellow-50' },
  'Library': { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', gradient: 'from-gray-100 to-slate-50' },
  'Counselling': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', gradient: 'from-rose-100 to-pink-50' },
  'GS': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', gradient: 'from-cyan-100 to-sky-50' },
};

export const subjectColorsDark: Record<string, { bg: string; text: string; border: string; gradient: string }> = {
  'CS': { bg: 'bg-blue-900/30', text: 'text-blue-300', border: 'border-blue-700', gradient: 'from-blue-900/40 to-blue-800/20' },
  'CS Lab': { bg: 'bg-indigo-900/30', text: 'text-indigo-300', border: 'border-indigo-700', gradient: 'from-indigo-900/40 to-blue-800/20' },
  'Physics': { bg: 'bg-purple-900/30', text: 'text-purple-300', border: 'border-purple-700', gradient: 'from-purple-900/40 to-purple-800/20' },
  'Physics Lab': { bg: 'bg-violet-900/30', text: 'text-violet-300', border: 'border-violet-700', gradient: 'from-violet-900/40 to-purple-800/20' },
  'Chemistry': { bg: 'bg-emerald-900/30', text: 'text-emerald-300', border: 'border-emerald-700', gradient: 'from-emerald-900/40 to-green-800/20' },
  'Chemistry Lab': { bg: 'bg-teal-900/30', text: 'text-teal-300', border: 'border-teal-700', gradient: 'from-teal-900/40 to-emerald-800/20' },
  'Math': { bg: 'bg-pink-900/30', text: 'text-pink-300', border: 'border-pink-700', gradient: 'from-pink-900/40 to-rose-800/20' },
  'English': { bg: 'bg-orange-900/30', text: 'text-orange-300', border: 'border-orange-700', gradient: 'from-orange-900/40 to-amber-800/20' },
  'PT': { bg: 'bg-amber-900/30', text: 'text-amber-300', border: 'border-amber-700', gradient: 'from-amber-900/40 to-yellow-800/20' },
  'Physical Activity': { bg: 'bg-amber-900/30', text: 'text-amber-300', border: 'border-amber-700', gradient: 'from-amber-900/40 to-yellow-800/20' },
  'Library': { bg: 'bg-gray-800/30', text: 'text-gray-300', border: 'border-gray-600', gradient: 'from-gray-800/40 to-slate-800/20' },
  'Counselling': { bg: 'bg-rose-900/30', text: 'text-rose-300', border: 'border-rose-700', gradient: 'from-rose-900/40 to-pink-800/20' },
  'GS': { bg: 'bg-cyan-900/30', text: 'text-cyan-300', border: 'border-cyan-700', gradient: 'from-cyan-900/40 to-sky-800/20' },
};

export const defaultSaturdayStudyPeriods = [
  'Physics Lab', 'Chemistry Lab', 'Physics', 'Chemistry', 'English', 'Mathematics',
];

export const defaultSundayStudyPeriods = [
  'Physics Revision', 'Chemistry Revision', 'Mathematics Practice', 'English Work', 'Computer Science', 'Weekly Planning',
];

export const defaultAchievements: Achievement[] = [
  // Daily
  { id: 'first-period', title: 'First Steps', description: 'Complete your first period', icon: '🎯', condition: 'first_period', category: 'daily' },
  { id: 'complete-3', title: 'Getting Started', description: 'Complete 3 periods in a day', icon: '📚', condition: 'complete_3', category: 'daily' },
  { id: 'complete-5', title: 'Halfway There', description: 'Complete 5 periods in a day', icon: '🌟', condition: 'complete_5', category: 'daily' },
  { id: 'perfect-day', title: 'Perfect School Day', description: 'Complete all periods in a day', icon: '⭐', condition: 'perfect_day', category: 'daily' },
  { id: 'perfect-study-day', title: 'Perfect Study Day', description: 'Complete all study periods on a weekend', icon: '📖', condition: 'perfect_study_day', category: 'daily' },

  // Subject
  { id: 'physics-pro', title: 'Physics Pro', description: 'Complete 50 Physics periods', icon: '⚛️', condition: 'subject_physics_50', category: 'subject' },
  { id: 'chemistry-champion', title: 'Chemistry Champion', description: 'Complete 50 Chemistry periods', icon: '🧪', condition: 'subject_chemistry_50', category: 'subject' },
  { id: 'math-master', title: 'Math Master', description: 'Complete 50 Math periods', icon: '📐', condition: 'subject_math_50', category: 'subject' },
  { id: 'cs-wizard', title: 'CS Wizard', description: 'Complete 50 CS periods', icon: '💻', condition: 'subject_cs_50', category: 'subject' },
  { id: 'english-expert', title: 'English Expert', description: 'Complete 50 English periods', icon: '📚', condition: 'subject_english_50', category: 'subject' },

  // Consistency
  { id: 'streak-3', title: 'Hat Trick', description: '3-day completion streak', icon: '🔥', condition: 'streak_3', category: 'consistency' },
  { id: 'streak-7', title: 'On Fire', description: '7-day completion streak', icon: '💪', condition: 'streak_7', category: 'consistency' },
  { id: 'streak-14', title: 'Two Weeks Strong', description: '14-day completion streak', icon: '⚡', condition: 'streak_14', category: 'consistency' },
  { id: 'streak-30', title: 'Unstoppable', description: '30-day completion streak', icon: '🚀', condition: 'streak_30', category: 'consistency' },
  { id: 'streak-100', title: 'Legend', description: '100-day completion streak', icon: '👑', condition: 'streak_100', category: 'consistency' },

  // Weekend
  { id: 'sunday-scholar', title: 'Sunday Scholar', description: 'Complete a Sunday study plan', icon: '🌞', condition: 'sunday_scholar', category: 'weekend' },
  { id: 'self-study-saturday', title: 'Self Study Saturday', description: 'Complete Saturday self-study', icon: '📖', condition: 'self_study_saturday', category: 'weekend' },
  { id: 'weekend-warrior', title: 'Weekend Warrior', description: 'Complete study periods on both weekend days', icon: '📝', condition: 'weekend_warrior', category: 'weekend' },
  { id: 'weekly-architect', title: 'Weekly Architect', description: 'Complete all school + weekend study days in a week', icon: '📅', condition: 'weekly_architect', category: 'weekend' },

  // Todo
  { id: 'first-task', title: 'Task Starter', description: 'Complete your first task', icon: '✅', condition: 'first_task', category: 'todo' },
  { id: 'tasks-25', title: 'Task Master', description: 'Complete 25 tasks', icon: '✅', condition: 'tasks_25', category: 'todo' },
  { id: 'tasks-100', title: 'Century Club', description: 'Complete 100 tasks', icon: '👑', condition: 'tasks_100', category: 'todo' },

  // Other
  { id: 'perfect-week', title: 'Perfect Week', description: 'Complete all periods for an entire week', icon: '🏆', condition: 'perfect_week', category: 'daily' },
  { id: 'early-bird', title: 'Early Bird', description: 'Complete the first period before 9 AM', icon: '🌅', condition: 'early_bird', category: 'daily' },
  { id: 'journal-7', title: 'Reflective', description: 'Write 7 journal entries', icon: '📔', condition: 'journal_7', category: 'daily' },
  { id: 'notes-master', title: 'Note Taker', description: 'Create notes for 5 subjects', icon: '📝', condition: 'notes_5', category: 'daily' },

  // Hidden
  { id: 'night-owl', title: 'Night Owl', description: 'Open StudentOS late at night', icon: '🌙', condition: 'night_owl', isHidden: true, category: 'hidden' },
  { id: 'productivity-beast', title: 'Productivity Beast', description: 'Maintain >90% completion for 7 days', icon: '⚡', condition: 'productivity_beast', isHidden: true, category: 'hidden' },
  { id: 'perfectionist', title: 'Perfectionist', description: 'Achieve 3 perfect days', icon: '🎯', condition: 'perfectionist', isHidden: true, category: 'hidden' },
];
