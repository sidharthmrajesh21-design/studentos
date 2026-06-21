import type { DayKey, DisplayDay } from '../types';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getCurrentDay(): DisplayDay {
  const days: DisplayDay[] = ['Sunday' as DisplayDay, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date().getDay()];
}

export function getRealDayOfWeek(): number {
  return new Date().getDay();
}

export function isSunday(): boolean {
  return new Date().getDay() === 0;
}

export function isSaturday(): boolean {
  return new Date().getDay() === 6;
}

export function isNonSchoolSaturday(): boolean {
  if (!isSaturday()) return false;
  const satType = getSaturdayType();
  return satType === 'B';
}

export function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

export function getDayKey(day: DisplayDay, saturdayType: 'A' | 'B'): DayKey {
  if (day === 'Saturday') return saturdayType === 'A' ? 'SaturdayA' : 'SaturdayB';
  return day as DayKey;
}

export function getSaturdayType(date: Date = new Date()): 'A' | 'B' {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  let saturdayCount = 0;
  const d = new Date(firstDay);

  while (d.getMonth() === month) {
    if (d.getDay() === 6) {
      saturdayCount++;
      if (d.getDate() === date.getDate()) {
        return (saturdayCount === 1 || saturdayCount === 4) ? 'A' : 'B';
      }
    }
    d.setDate(d.getDate() + 1);
  }
  return getNextSaturdayType(date);
}

function getNextSaturdayType(date: Date): 'A' | 'B' {
  const d = new Date(date);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  return getSaturdayTypeForDate(d);
}

function getSaturdayTypeForDate(date: Date): 'A' | 'B' {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  let saturdayCount = 0;
  const d = new Date(firstDay);

  while (d <= date) {
    if (d.getDay() === 6) {
      saturdayCount++;
    }
    d.setDate(d.getDate() + 1);
  }
  return (saturdayCount === 1 || saturdayCount === 4) ? 'A' : 'B';
}

export function getCurrentPeriodIndex(): number {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentTime = hours * 60 + minutes;

  const periodTimes = [
    { start: 8 * 60, end: 8 * 60 + 45 },
    { start: 8 * 60 + 45, end: 9 * 60 + 30 },
    { start: 9 * 60 + 45, end: 10 * 60 + 30 },
    { start: 10 * 60 + 30, end: 11 * 60 + 15 },
    { start: 11 * 60 + 30, end: 12 * 60 + 15 },
    { start: 12 * 60 + 15, end: 13 * 60 },
    { start: 13 * 60 + 45, end: 14 * 60 + 30 },
    { start: 14 * 60 + 30, end: 15 * 60 + 15 },
  ];

  for (let i = 0; i < periodTimes.length; i++) {
    if (currentTime >= periodTimes[i].start && currentTime < periodTimes[i].end) {
      return i;
    }
  }
  return -1;
}

export function isSchoolOver(): boolean {
  const now = new Date();
  const day = now.getDay();
  if (day === 0) return true;
  const currentTime = now.getHours() * 60 + now.getMinutes();
  return currentTime >= 15 * 60 + 15;
}

export function isSchoolDay(): boolean {
  const day = new Date().getDay();
  if (day === 0) return false;
  if (day === 6) return !isNonSchoolSaturday();
  return true;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getSubjectEmoji(subject: string): string {
  const emojiMap: Record<string, string> = {
    'CS': '💻', 'CS Lab': '🖥️', 'Physics': '⚛️', 'Physics Lab': '🔬',
    'Chemistry': '🧪', 'Chemistry Lab': '🧫', 'Math': '📐', 'English': '📚',
    'PT': '🏃', 'Physical Activity': '🏃', 'Library': '📖', 'Counselling': '💬', 'GS': '🌍',
  };
  return emojiMap[subject] || '📘';
}
