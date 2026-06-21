import { useState, useCallback, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import TimetableCell from './TimetableCell';
import type {
  TimetableData, CompletedPeriods, DisplayDay, AppSettings, WeekendView,
} from '../../types';
import {
  getCurrentDay, getTodayKey, getCurrentPeriodIndex,
  getSaturdayType, getDayKey, isSchoolOver, isSunday, isNonSchoolSaturday,
} from '../../utils/helpers';
import { periodTimes } from '../../data/timetable';

interface Props {
  timetable: TimetableData;
  completedPeriods: CompletedPeriods;
  settings: AppSettings;
  isDark: boolean;
  saturdayStudyPeriods: string[];
  sundayStudyPeriods: string[];
  onTogglePeriod: (day: string, periodIndex: number, subject: string) => void;
  onCellClick: (subject: string, day: string, period: number) => void;
  onAddStudyPeriod: (type: 'saturday' | 'sunday') => void;
  onEditStudyPeriod: (type: 'saturday' | 'sunday', index: number, newName: string) => void;
  onDeleteStudyPeriod: (type: 'saturday' | 'sunday', index: number) => void;
}

type RowConfig = {
  label: string;
  dayKey: string;
  subjects: string[];
  isToday: boolean;
  isWeekendStudy: boolean;
  weekendType?: 'saturday' | 'sunday';
};

function shouldShowSundayMode(weekendView: WeekendView): boolean {
  if (weekendView === 'sunday_study') return true;
  if (weekendView === 'saturday_study') return false;
  return isSunday();
}

function shouldShowSaturdayStudy(weekendView: WeekendView): boolean {
  if (weekendView === 'saturday_study') return true;
  if (weekendView === 'sunday_study') return false;
  return isNonSchoolSaturday();
}

export default function TimetableGrid({
  timetable, completedPeriods, settings, isDark, onTogglePeriod, onCellClick,
  saturdayStudyPeriods, sundayStudyPeriods,
  onAddStudyPeriod, onEditStudyPeriod, onDeleteStudyPeriod,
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
  const [editingCell, setEditingCell] = useState<{ type: 'saturday' | 'sunday'; index: number } | null>(null);
  const [editValue, setEditValue] = useState('');

  const sundayMode = shouldShowSundayMode(settings.weekendView);
  const satStudyMode = shouldShowSaturdayStudy(settings.weekendView);

  const rows: RowConfig[] = useMemo(() => {
    const result: RowConfig[] = [];
    const WEEKDAYS: DisplayDay[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const isSun = currentDay === ('Sunday' as DisplayDay);
    const isSat = currentDay === ('Saturday' as DisplayDay);

    if (sundayMode) {
      // Sunday row first
      result.push({
        label: 'SUN',
        dayKey: 'SundayStudy',
        subjects: sundayStudyPeriods,
        isToday: isSun || settings.weekendView === 'sunday_study',
        isWeekendStudy: true,
        weekendType: 'sunday',
      });
    }

    for (const day of WEEKDAYS) {
      const dayKey = getDayKey(day, satType);
      result.push({
        label: day.slice(0, 3).toUpperCase(),
        dayKey,
        subjects: timetable[dayKey] || [],
        isToday: day === currentDay,
        isWeekendStudy: false,
      });
    }

    if (!sundayMode) {
      if (satStudyMode) {
        result.push({
          label: 'SAT',
          dayKey: 'SaturdayStudy',
          subjects: saturdayStudyPeriods,
          isToday: isSat || settings.weekendView === 'saturday_study',
          isWeekendStudy: true,
          weekendType: 'saturday',
        });
      } else {
        const dayKey = getDayKey('Saturday' as DisplayDay, satType);
        result.push({
          label: 'SAT',
          dayKey,
          subjects: timetable[dayKey] || [],
          isToday: isSat,
          isWeekendStudy: false,
        });
      }
    }

    return result;
  }, [currentDay, satType, sundayMode, satStudyMode, timetable, saturdayStudyPeriods, sundayStudyPeriods, settings.weekendView]);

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

  const handleStartEdit = (type: 'saturday' | 'sunday', index: number, currentName: string) => {
    setEditingCell({ type, index });
    setEditValue(currentName);
  };

  const handleConfirmEdit = () => {
    if (editingCell && editValue.trim()) {
      onEditStudyPeriod(editingCell.type, editingCell.index, editValue.trim());
    }
    setEditingCell(null);
    setEditValue('');
  };

  const maxPeriods = 8;

  return (
    <div
      className="w-full h-full max-w-[1600px] mx-auto px-3 md:px-5 flex flex-col"
      onMouseLeave={handleGridLeave}
    >
      <div className={`flex-1 rounded-2xl backdrop-blur-sm border flex flex-col overflow-visible ${
        isDark ? 'bg-gray-900/60 border-gray-700/50' : 'bg-white/80 border-gray-200/50'
      } shadow-xl`}>
        {/* Header Row */}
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

        {/* Day Rows */}
        <div className={`flex-1 grid min-h-0`} style={{ gridTemplateRows: `repeat(${rows.length}, 1fr)` }}>
          {rows.map((row, rowIdx) => {
            const paddedSubjects = [...row.subjects];
            while (paddedSubjects.length < maxPeriods) paddedSubjects.push('');
            const canAdd = row.isWeekendStudy && row.subjects.length < maxPeriods;

            return (
              <div
                key={row.dayKey + rowIdx}
                className={`grid grid-cols-[80px_repeat(8,1fr)] md:grid-cols-[100px_repeat(8,1fr)] gap-1 p-0.5 min-h-0 ${
                  row.isToday
                    ? isDark
                      ? 'bg-indigo-900/10 border-l-2 border-indigo-500'
                      : 'bg-indigo-50/50 border-l-2 border-indigo-400'
                    : 'border-l-2 border-transparent'
                }`}
                onMouseEnter={() => setHoveredRow(rowIdx)}
              >
                {/* Day Label */}
                <div className={`flex flex-col items-center justify-center p-1 rounded-xl ${
                  row.isToday
                    ? isDark ? 'bg-indigo-900/30' : 'bg-indigo-100/60'
                    : ''
                }`}>
                  <span className={`text-[10px] md:text-xs font-bold ${
                    row.isToday
                      ? isDark ? 'text-indigo-300' : 'text-indigo-700'
                      : isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {row.label}
                  </span>
                  {row.isWeekendStudy && (
                    <span className={`text-[8px] mt-0.5 px-1.5 py-0.5 rounded-full font-medium ${
                      isDark ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-100 text-indigo-600'
                    }`}>
                      {row.weekendType === 'sunday' ? 'STUDY' : 'SELF STUDY'}
                    </span>
                  )}
                  {!row.isWeekendStudy && row.label === 'SAT' && (
                    <span className={`text-[9px] mt-0.5 px-1 py-0.5 rounded-full font-medium ${
                      satType === 'A'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                    }`}>
                      {satType === 'A' ? 'A' : 'B'}
                    </span>
                  )}
                  {row.isToday && (
                    <motion.div
                      className="w-1 h-1 rounded-full bg-indigo-500 mt-0.5"
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </div>

                {/* Period Cells */}
                {paddedSubjects.map((subject, colIdx) => {
                  if (!subject) {
                    // Empty cell - show add button on first empty slot
                    if (canAdd && colIdx === row.subjects.length) {
                      return (
                        <button
                          key={`add-${colIdx}`}
                          onClick={() => onAddStudyPeriod(row.weekendType!)}
                          className={`rounded-xl border-2 border-dashed flex items-center justify-center transition-colors ${
                            isDark
                              ? 'border-gray-700 hover:border-indigo-500 hover:bg-indigo-900/10 text-gray-600 hover:text-indigo-400'
                              : 'border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 text-gray-400 hover:text-indigo-500'
                          }`}
                        >
                          <span className="text-lg">+</span>
                        </button>
                      );
                    }
                    return <div key={`empty-${colIdx}`} />;
                  }

                  const periodKey = `${row.dayKey}-${colIdx}`;
                  const isCompleted = dayCompletions[periodKey]?.completed || false;
                  const isCurrent = row.isToday && !row.isWeekendStudy && currentPeriod === colIdx && !schoolOver;
                  const isEditing = editingCell && editingCell.type === row.weekendType && editingCell.index === colIdx;

                  if (isEditing) {
                    return (
                      <div key={`edit-${colIdx}`} className={`rounded-xl border-2 flex items-center justify-center p-1 ${
                        isDark ? 'border-indigo-500 bg-gray-800' : 'border-indigo-400 bg-white'
                      }`}>
                        <input
                          type="text"
                          value={editValue}
                          onChange={e => setEditValue(e.target.value)}
                          onBlur={handleConfirmEdit}
                          onKeyDown={e => { if (e.key === 'Enter') handleConfirmEdit(); if (e.key === 'Escape') setEditingCell(null); }}
                          autoFocus
                          className={`w-full text-center text-[10px] font-medium outline-none bg-transparent ${
                            isDark ? 'text-white' : 'text-gray-900'
                          }`}
                        />
                      </div>
                    );
                  }

                  return (
                    <TimetableCell
                      key={`${row.dayKey}-${colIdx}`}
                      subject={subject}
                      periodIndex={colIdx}
                      isToday={row.isToday}
                      isCurrent={isCurrent}
                      isCompleted={isCompleted}
                      isDark={isDark}
                      hoveredRow={hoveredRow}
                      hoveredCol={hoveredCol}
                      rowIdx={rowIdx}
                      colIdx={colIdx}
                      onHover={() => handleCellHover(rowIdx, colIdx)}
                      onClick={() => {
                        if (row.isToday || row.isWeekendStudy) {
                          onTogglePeriod(row.dayKey, colIdx, subject);
                        }
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        if (row.isWeekendStudy && row.weekendType) {
                          handleStartEdit(row.weekendType, colIdx, subject);
                        } else {
                          onCellClick(subject, row.dayKey, colIdx);
                        }
                      }}
                      onLongPress={row.isWeekendStudy && row.weekendType ? () => {
                        if (confirm(`Delete "${subject}"?`)) {
                          onDeleteStudyPeriod(row.weekendType!, colIdx);
                        }
                      } : undefined}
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
