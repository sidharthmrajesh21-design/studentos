import { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import TimetableCell from './TimetableCell';
import type {
  TimetableData, CompletedPeriods, DisplayDay, AppSettings,
} from '../../types';
import {
  getCurrentDay, getTodayKey, getCurrentPeriodIndex,
  getSaturdayType, getDayKey, isSchoolOver,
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

  const dayCompletions = completedPeriods[today] || {};

  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const handleCellHover = useCallback((rowIdx: number, colIdx: number) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setHoveredRow(rowIdx);
      setHoveredCol(colIdx);
    });
  }, []);

  const handleGridLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setHoveredRow(null);
      setHoveredCol(null);
    });
  }, []);

  return (
    <div
      className="w-full h-full max-w-[1600px] mx-auto px-3 md:px-5 flex flex-col"
      onMouseLeave={handleGridLeave}
    >
      <div className={`flex-1 rounded-2xl backdrop-blur-sm border flex flex-col overflow-visible ${
        isDark ? 'bg-gray-900/60 border-gray-700/50' : 'bg-white/80 border-gray-200/50'
      } shadow-xl`}>
        {/* Header Row - fixed grid */}
        <div className="grid grid-cols-[80px_repeat(8,1fr)] md:grid-cols-[100px_repeat(8,1fr)] shrink-0">
          <div className={`p-2 text-[10px] font-bold uppercase tracking-wider ${
            isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-500 bg-gray-50/80'
          }`}>
            Day
          </div>
          {periodTimes.map((pt, i) => (
            <div
              key={i}
              className={`p-1.5 md:p-2 text-center text-[9px] md:text-[10px] font-bold uppercase tracking-wider ${
                isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-500 bg-gray-50/80'
              } ${currentPeriod === i && !schoolOver ? (isDark ? 'text-indigo-400' : 'text-indigo-600') : ''}`}
            >
              <div>P{i + 1}</div>
              <div className="text-[7px] md:text-[9px] font-normal opacity-60 mt-0.5">
                {pt.start}
              </div>
            </div>
          ))}
        </div>

        {/* Day Rows - fixed grid, equal row heights */}
        <div className="flex-1 grid grid-rows-6 min-h-0">
          {DISPLAY_DAYS.map((day, rowIdx) => {
            const dayKey = getDayKey(day, satType);
            const subjects = timetable[dayKey] || [];
            const isCurrentDay = day === currentDay || (day === 'Saturday' && new Date().getDay() === 6);
            const isRowHovered = hoveredRow === rowIdx;

            return (
              <div
                key={day}
                className={`grid grid-cols-[80px_repeat(8,1fr)] md:grid-cols-[100px_repeat(8,1fr)] gap-1 p-0.5 min-h-0 ${
                  isCurrentDay
                    ? isDark
                      ? 'bg-indigo-900/10 border-l-2 border-indigo-500'
                      : 'bg-indigo-50/50 border-l-2 border-indigo-400'
                    : 'border-l-2 border-transparent'
                }`}
                onMouseEnter={() => setHoveredRow(rowIdx)}
              >
                {/* Day Label */}
                <div className={`flex flex-col items-center justify-center p-1 rounded-xl ${
                  isCurrentDay
                    ? isDark ? 'bg-indigo-900/30' : 'bg-indigo-100/60'
                    : ''
                }`}>
                  <span className={`text-[10px] md:text-xs font-bold ${
                    isCurrentDay
                      ? isDark ? 'text-indigo-300' : 'text-indigo-700'
                      : isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {day === 'Saturday' ? 'SAT' : day.slice(0, 3).toUpperCase()}
                  </span>
                  {day === 'Saturday' && (
                    <span className={`text-[9px] mt-0.5 px-1 py-0.5 rounded-full font-medium ${
                      satType === 'A'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                    }`}>
                      {satType === 'A' ? '🅰️' : '🅱️'}
                    </span>
                  )}
                  {isCurrentDay && (
                    <motion.div
                      className="w-1 h-1 rounded-full bg-indigo-500 mt-0.5"
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </div>

                {/* Period Cells */}
                {subjects.map((subject, colIdx) => {
                  const periodKey = `${dayKey}-${colIdx}`;
                  const isCompleted = dayCompletions[periodKey]?.completed || false;
                  const isCurrent = isCurrentDay && currentPeriod === colIdx && !schoolOver;

                  return (
                    <TimetableCell
                      key={`${dayKey}-${colIdx}`}
                      subject={subject}
                      periodIndex={colIdx}
                      isToday={isCurrentDay}
                      isCurrent={isCurrent}
                      isCompleted={isCompleted}
                      isDark={isDark}
                      hoveredRow={hoveredRow}
                      hoveredCol={hoveredCol}
                      rowIdx={rowIdx}
                      colIdx={colIdx}
                      onHover={() => handleCellHover(rowIdx, colIdx)}
                      onClick={() => {
                        if (isCurrentDay) {
                          onTogglePeriod(dayKey, colIdx, subject);
                        }
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        onCellClick(subject, dayKey, colIdx);
                      }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
