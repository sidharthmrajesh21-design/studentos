import { motion } from 'framer-motion';
import TimetableCell from './TimetableCell';
import type {
  TimetableData, CompletedPeriods, DisplayDay, AppSettings,
} from '../../types';
import {
  getCurrentDay, getTodayKey, getCurrentPeriodIndex,
  getSaturdayType, getDayKey, isSchoolOver, isSchoolDay,
} from '../../utils/helpers';
import { periodTimes } from '../../data/timetable';

interface Props {
  timetable: TimetableData;
  completedPeriods: CompletedPeriods;
  settings: AppSettings;
  isDark: boolean;
  onTogglePeriod: (day: string, periodIndex: number, subject: string) => void;
  onCellClick: (subject: string, day: string, period: number) => void;
}

const DISPLAY_DAYS: DisplayDay[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TimetableGrid({
  timetable, completedPeriods, settings, isDark, onTogglePeriod, onCellClick,
}: Props) {
  const currentDay = getCurrentDay();
  const today = getTodayKey();
  const currentPeriod = getCurrentPeriodIndex();
  const satType = settings.saturdayOverride !== 'auto' ? settings.saturdayOverride : getSaturdayType();
  const schoolOver = isSchoolOver();
  const isSchool = isSchoolDay();

  const dayCompletions = completedPeriods[today] || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="w-full max-w-7xl mx-auto px-2 md:px-4"
    >
      {schoolOver && isSchool && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`text-center py-3 mb-4 rounded-2xl backdrop-blur-sm ${
            isDark ? 'bg-emerald-900/20 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
          }`}
        >
          <span className="text-lg font-medium">School Completed For Today 🎉</span>
        </motion.div>
      )}

      <div className={`rounded-2xl overflow-hidden backdrop-blur-xl border ${
        isDark ? 'bg-gray-900/50 border-gray-700/50' : 'bg-white/70 border-gray-200/50'
      } shadow-xl`}>
        {/* Header Row */}
        <div className="grid grid-cols-[100px_repeat(8,1fr)] md:grid-cols-[120px_repeat(8,1fr)] gap-px">
          <div className={`p-3 text-xs font-bold uppercase tracking-wider ${
            isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-500 bg-gray-50/80'
          }`}>
            Day
          </div>
          {periodTimes.map((pt, i) => (
            <div
              key={i}
              className={`p-2 md:p-3 text-center text-[10px] md:text-xs font-bold uppercase tracking-wider ${
                isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-500 bg-gray-50/80'
              } ${currentPeriod === i && !schoolOver ? (isDark ? 'text-indigo-400' : 'text-indigo-600') : ''}`}
            >
              <div>P{i + 1}</div>
              <div className="text-[8px] md:text-[10px] font-normal opacity-60 mt-0.5">
                {pt.start}
              </div>
            </div>
          ))}
        </div>

        {/* Day Rows */}
        {DISPLAY_DAYS.map((day) => {
          const dayKey = getDayKey(day, satType);
          const subjects = timetable[dayKey] || [];
          const isCurrentDay = day === currentDay || (day === 'Saturday' && new Date().getDay() === 6);
          const isTomorrow = DISPLAY_DAYS[(DISPLAY_DAYS.indexOf(currentDay) + 1) % DISPLAY_DAYS.length] === day;

          return (
            <motion.div
              key={day}
              className={`grid grid-cols-[100px_repeat(8,1fr)] md:grid-cols-[120px_repeat(8,1fr)] gap-1 p-1 transition-all duration-300 ${
                isCurrentDay
                  ? isDark
                    ? 'bg-indigo-900/10 border-l-2 border-indigo-500'
                    : 'bg-indigo-50/50 border-l-2 border-indigo-400'
                  : isTomorrow
                    ? isDark ? 'bg-gray-800/30 border-l-2 border-gray-600' : 'bg-gray-50/50 border-l-2 border-gray-300'
                    : 'border-l-2 border-transparent'
              }`}
              animate={isCurrentDay ? {
                boxShadow: isDark
                  ? '0 0 20px rgba(99,102,241,0.1)'
                  : '0 0 20px rgba(99,102,241,0.08)',
              } : {}}
            >
              {/* Day Label */}
              <div className={`flex flex-col items-center justify-center p-2 rounded-xl ${
                isCurrentDay
                  ? isDark ? 'bg-indigo-900/30' : 'bg-indigo-100/60'
                  : ''
              }`}>
                <span className={`text-xs md:text-sm font-bold ${
                  isCurrentDay
                    ? isDark ? 'text-indigo-300' : 'text-indigo-700'
                    : isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {day === 'Saturday' ? 'SAT' : day.slice(0, 3).toUpperCase()}
                </span>
                {day === 'Saturday' && (
                  <span className={`text-[10px] mt-0.5 px-1.5 py-0.5 rounded-full font-medium ${
                    satType === 'A'
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                  }`}>
                    {satType === 'A' ? '🅰️' : '🅱️'}
                  </span>
                )}
                {isCurrentDay && (
                  <motion.div
                    className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </div>

              {/* Period Cells */}
              {subjects.map((subject, pi) => {
                const periodKey = `${dayKey}-${pi}`;
                const isCompleted = dayCompletions[periodKey]?.completed || false;
                const isCurrent = isCurrentDay && currentPeriod === pi && !schoolOver;

                return (
                  <TimetableCell
                    key={`${dayKey}-${pi}`}
                    subject={subject}
                    periodIndex={pi}
                    isToday={isCurrentDay}
                    isCurrent={isCurrent}
                    isCompleted={isCompleted}
                    isDark={isDark}
                    onClick={() => {
                      if (isCurrentDay) {
                        onTogglePeriod(dayKey, pi, subject);
                      }
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      onCellClick(subject, dayKey, pi);
                    }}
                  />
                );
              })}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
