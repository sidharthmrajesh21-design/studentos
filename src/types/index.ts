export type DayKey = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'SaturdayA' | 'SaturdayB';
export type DisplayDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export type SubjectName =
  | 'CS' | 'Physics' | 'Chemistry' | 'Math' | 'English'
  | 'Physics Lab' | 'Chemistry Lab' | 'CS Lab'
  | 'PT' | 'Library' | 'Physical Activity' | 'Counselling' | 'GS';

export type Priority = 'low' | 'medium' | 'high';
export type ThemeName = 'light' | 'dark' | 'auto' | 'midnight' | 'ocean' | 'purpleNeon' | 'matrix' | 'frost' | 'paper' | 'graphite' | 'lavender';
export type AnimationIntensity = 'low' | 'medium' | 'high';
export type Mood = 'great' | 'good' | 'okay' | 'bad' | 'terrible';

export interface TimetableData {
  Monday: string[];
  Tuesday: string[];
  Wednesday: string[];
  Thursday: string[];
  Friday: string[];
  SaturdayA: string[];
  SaturdayB: string[];
}

export interface PeriodCompletion {
  completed: boolean;
  timestamp?: string;
}

export interface CompletedPeriods {
  [date: string]: { [periodKey: string]: PeriodCompletion };
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  dueDate?: string;
  subjectTag?: string;
  createdAt: string;
  completedAt?: string;
}

export interface NoteItem {
  id: string;
  subject: string;
  content: string;
  updatedAt: string;
  createdAt: string;
}

export interface GoalItem {
  id: string;
  text: string;
  type: 'daily' | 'weekly' | 'monthly';
  completed: boolean;
  progress: number;
  target: number;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  mood: Mood;
  reflection: string;
  notes: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  condition: string;
  isHidden?: boolean;
  category?: 'daily' | 'subject' | 'consistency' | 'weekend' | 'todo' | 'hidden';
}

export interface HistoryEntry {
  id: string;
  date: string;
  day: string;
  subject: string;
  period: number;
  completionTime: string;
  action: 'completed' | 'uncompleted';
}

export interface SubjectInfo {
  name: string;
  teacher: string;
  homework: string[];
  assignments: string[];
  upcomingTests: string[];
  resources: string[];
}

export type WeekendView = 'auto' | 'saturday_study' | 'sunday_study';

export interface AppSettings {
  theme: ThemeName;
  animationIntensity: AnimationIntensity;
  soundEnabled: boolean;
  saturdayOverride: 'auto' | 'A' | 'B';
  weekendView: WeekendView;
  subjectInfo: Record<string, SubjectInfo>;
}

export interface AppState {
  timetable: TimetableData;
  completedPeriods: CompletedPeriods;
  todoList: TodoItem[];
  notes: NoteItem[];
  goals: GoalItem[];
  journal: JournalEntry[];
  achievements: Achievement[];
  history: HistoryEntry[];
  settings: AppSettings;
  heatmapData: Record<string, number>;
  saturdayStudyPeriods: string[];
  sundayStudyPeriods: string[];
}

export interface PeriodTime {
  start: string;
  end: string;
}
