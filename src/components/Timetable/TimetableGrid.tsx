import { useState, useCallback } from 'react';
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

  // Hover state for living interactions
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);

  const handleCellHover = useCallback((rowIdx: number, colIdx: number) => {
    setHoveredRow(rowIdx);
    setHoveredCol(colIdx);
  }, []);

  const handleGridLeave = useCallback(() => {
    setHoveredRow(null);
    setHoveredCol(null);
  }, []);

  // Calculate flex weight for each column based on distance from hovered column
  const getColFlex = (colIdx: number): number => {
    if (hoveredCol === null) return 1;
    if (colIdx === hoveredCol) return 1.6;
    const dist = Math.abs(colIdx - hoveredCol);
    if (dist === 1) return 0.88;
    if (dist === 2) return 0.92;
    return 0.95;
  };

  return (
    <div
      className="w-full h-full max-w-[1600px] mx-auto px-3 md:px-5 flex flex-col"
      onMouseLeave={handleGridLeave}
    >
      <div className={`flex-1 rounded-2xl overflow-hidden backdrop-blur-xl border flex flex-col ${
        isDark ? 'bg-gray-900/50 border-gray-700/50' : 'bg-white/70 border-gray-200/50'
      } shadow-xl`}>
        {/* Header Row */}
        <div className="flex shrink-0">
          <div className={`w-[80px] md:w-[100px] shrink-0 p-2 text-[10px] font-bold uppercase tracking-wider ${
            isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-500 bg-gray-50/80'
          }`}>
            Day
          </div>
          <div className="flex-1 flex">
            {periodTimes.map((pt, i) => (
              <motion.div
                key={i}
                className={`p-1.5 md:p-2 text-center text-[9px] md:text-[10px] font-bold uppercase tracking-wider ${
                  isDark ? 'text-gray-400 bg-gray-800/50' : 'text-gray-500 bg-gray-50/80'
                } ${currentPeriod === i && !schoolOver ? (isDark ? 'text-indigo-400' : 'text-indigo-600') : ''}`}
                animate={{ flex: getColFlex(i) }}
                transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              >
                <div>P{i + 1}</div>
                <div className="text-[7px] md:text-[9px] font-normal opacity-60 mt-0.5">
                  {pt.start}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Day Rows */}
        <div className="flex-1 flex flex-col min-h-0">
          {DISPLAY_DAYS.map((day, rowIdx) => {
            const dayKey = getDayKey(day, satType);
            const subjects = timetable[dayKey] || [];
            const isCurrentDay = day === currentDay || (day === 'Saturday' && new Date().getDay() === 6);
            const isRowHovered = hoveredRow === rowIdx;
            const isAnyRowHovered = hoveredRow !== null;
            const rowDimmed = isAnyRowHovered && !isRowHovered;

            return (
              <motion.div
                key={day}
                className={`flex flex-1 min-h-0 transition-colors duration-200 ${
                  isCurrentDay
                    ? isDark
                      ? 'bg-indigo-900/10 border-l-2 border-indigo-500'
                      : 'bg-indigo-50/50 border-l-2 border-indigo-400'
                    : 'border-l-2 border-transparent'
                }`}
                animate={{
                  opacity: rowDimmed ? 0.55 : 1,
                  scale: isRowHovered ? 1 : rowDimmed ? 0.98 : 1,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                onMouseEnter={() => setHoveredRow(rowIdx)}
              >
                {/* Day Label */}
                <div className={`w-[80px] md:w-[100px] shrink-0 flex flex-col items-center justify-center p-1 ${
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
                <div className="flex-1 flex gap-0.5 p-0.5 min-h-0">
                  {subjects.map((subject, colIdx) => {
                    const periodKey = `${dayKey}-${colIdx}`;
                    const isCompleted = dayCompletions[periodKey]?.completed || false;
                    const isCurrent = isCurrentDay && currentPeriod === colIdx && !schoolOver;
                    const isCellHovered = hoveredRow === rowIdx && hoveredCol === colIdx;
                    const distFromHovered = hoveredCol !== null ? Math.abs(colIdx - hoveredCol) : null;

                    return (
                      <motion.div
                        key={`${dayKey}-${colIdx}`}
                        className="min-h-0"
                        animate={{ flex: getColFlex(colIdx) }}
                        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                        onMouseEnter={() => handleCellHover(rowIdx, colIdx)}
                      >
                        <TimetableCell
                          subject={subject}
                          periodIndex={colIdx}
                          isToday={isCurrentDay}
                          isCurrent={isCurrent}
                          isCompleted={isCompleted}
                          isDark={isDark}
                          isHovered={isCellHovered}
                          distFromHovered={distFromHovered}
                          isRowHovered={isRowHovered}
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
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
