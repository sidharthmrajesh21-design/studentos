import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import type { CompletedPeriods, TimetableData } from '../../types';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

interface Props {
  isOpen: boolean;
  isDark: boolean;
  timetable: TimetableData;
  completedPeriods: CompletedPeriods;
  heatmapData: Record<string, number>;
  saturdayStudyPeriods: string[];
  sundayStudyPeriods: string[];
  onClose: () => void;
}

function resolveSubject(
  dayKey: string, periodIndex: number,
  timetable: TimetableData,
  satStudy: string[], sunStudy: string[],
): string {
  if (dayKey === 'SaturdayStudy') return satStudy[periodIndex] || 'Study';
  if (dayKey === 'SundayStudy') return sunStudy[periodIndex] || 'Study';
  const tt = timetable[dayKey as keyof TimetableData];
  return tt?.[periodIndex] || 'Unknown';
}

export default function AnalyticsPanel({
  isOpen, isDark, timetable, completedPeriods, heatmapData,
  saturdayStudyPeriods, sundayStudyPeriods, onClose,
}: Props) {
  const stats = useMemo(() => {
    // Compute ALL stats from completedPeriods (source of truth)
    let totalCompleted = 0;
    const subjectCounts: Record<string, number> = {};

    for (const [, dayData] of Object.entries(completedPeriods)) {
      for (const [periodKey, completion] of Object.entries(dayData)) {
        if (!completion.completed) continue;
        totalCompleted++;

        const parts = periodKey.split('-');
        const periodIdx = parseInt(parts[parts.length - 1], 10);
        const dayKey = parts.slice(0, -1).join('-');
        const subject = resolveSubject(dayKey, periodIdx, timetable, saturdayStudyPeriods, sundayStudyPeriods);
        const normalizedSubject = subject.replace(/ (Lab|Revision|Practice|Work)$/, '').replace(/Mathematics/, 'Math');
        subjectCounts[normalizedSubject] = (subjectCounts[normalizedSubject] || 0) + 1;
      }
    }

    const sortedSubjects = Object.entries(subjectCounts).sort((a, b) => b[1] - a[1]);
    const mostCompleted = sortedSubjects[0]?.[0] || 'N/A';
    const leastCompleted = sortedSubjects[sortedSubjects.length - 1]?.[0] || 'N/A';

    // Streak calculation from completedPeriods dates
    const days = Object.keys(completedPeriods).sort();
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    for (let i = days.length - 1; i >= 0; i--) {
      const dayData = completedPeriods[days[i]];
      const hasCompletion = Object.values(dayData).some(p => p.completed);
      if (hasCompletion) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
        if (i === days.length - 1 || i === days.length - 2) {
          currentStreak = tempStreak;
        }
      } else {
        tempStreak = 0;
      }
    }

    const last7Days: number[] = [];
    const last7Labels: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      last7Days.push(heatmapData[key] || 0);
      last7Labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
    }

    return {
      totalCompleted,
      mostCompleted,
      leastCompleted,
      currentStreak,
      longestStreak,
      subjectCounts,
      last7Days,
      last7Labels,
    };
  }, [completedPeriods, heatmapData, timetable, saturdayStudyPeriods, sundayStudyPeriods]);

  const barData = {
    labels: stats.last7Labels,
    datasets: [{
      label: 'Periods Completed',
      data: stats.last7Days,
      backgroundColor: isDark ? 'rgba(99, 102, 241, 0.6)' : 'rgba(99, 102, 241, 0.7)',
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const doughnutData = {
    labels: Object.keys(stats.subjectCounts).slice(0, 6),
    datasets: [{
      data: Object.values(stats.subjectCounts).slice(0, 6),
      backgroundColor: [
        '#6366F1', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#06B6D4',
      ],
      borderWidth: 0,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: isDark ? '#9CA3AF' : '#6B7280', font: { size: 10 } },
      },
      y: {
        grid: { color: isDark ? '#374151' : '#F3F4F6' },
        ticks: { color: isDark ? '#9CA3AF' : '#6B7280', font: { size: 10 } },
      },
    },
  };

  const heatmapCells = useMemo(() => {
    const cells: { date: string; value: number; month: string; dayOfWeek: number }[] = [];
    const today = new Date();
    for (let i = 90; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      cells.push({
        date: key,
        value: heatmapData[key] || 0,
        month: d.toLocaleDateString('en-US', { month: 'short' }),
        dayOfWeek: d.getDay(),
      });
    }
    return cells;
  }, [heatmapData]);

  const getHeatColor = (value: number) => {
    if (value === 0) return isDark ? 'bg-gray-800' : 'bg-gray-100';
    if (value <= 2) return isDark ? 'bg-yellow-900/40' : 'bg-yellow-200';
    if (value <= 5) return isDark ? 'bg-green-900/40' : 'bg-green-300';
    return isDark ? 'bg-green-700/60' : 'bg-green-500';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-3xl max-h-[85vh] rounded-3xl shadow-2xl overflow-y-auto ${
              isDark ? 'bg-gray-900 border border-gray-700' : 'bg-white'
            }`}
          >
            <div className={`sticky top-0 z-10 p-6 pb-4 border-b backdrop-blur-xl ${
              isDark ? 'border-gray-700 bg-gray-900/90' : 'border-gray-100 bg-white/90'
            }`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Analytics
                </h2>
                <button onClick={onClose} className={`p-2 rounded-xl transition-colors ${
                  isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                }`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Total Completed', value: stats.totalCompleted, icon: '📊' },
                  { label: 'Current Streak', value: `${stats.currentStreak}d`, icon: '🔥' },
                  { label: 'Longest Streak', value: `${stats.longestStreak}d`, icon: '💪' },
                  { label: 'Top Subject', value: stats.mostCompleted, icon: '⭐' },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`p-4 rounded-2xl border ${
                      isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-100'
                    }`}
                  >
                    <span className="text-2xl">{stat.icon}</span>
                    <p className={`text-2xl font-bold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {stat.value}
                    </p>
                    <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      {stat.label}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className={`p-4 rounded-2xl border ${
                  isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-100'
                }`}>
                  <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Weekly Overview
                  </h3>
                  <div className="h-48">
                    <Bar data={barData} options={chartOptions} />
                  </div>
                </div>
                <div className={`p-4 rounded-2xl border ${
                  isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-100'
                }`}>
                  <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Subject Distribution
                  </h3>
                  <div className="h-48">
                    <Doughnut data={doughnutData} options={{
                      responsive: true, maintainAspectRatio: false,
                      plugins: { legend: { display: true, position: 'right', labels: { boxWidth: 8, font: { size: 10 }, color: isDark ? '#9CA3AF' : '#6B7280' } } },
                    }} />
                  </div>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border ${
                isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-100'
              }`}>
                <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Productivity Heatmap (90 days)
                </h3>
                <div className="flex flex-wrap gap-1">
                  {heatmapCells.map((cell) => (
                    <div
                      key={cell.date}
                      title={`${cell.date}: ${cell.value} periods`}
                      className={`w-3 h-3 rounded-sm ${getHeatColor(cell.value)} transition-colors`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Less</span>
                  {[0, 2, 4, 7].map(v => (
                    <div key={v} className={`w-3 h-3 rounded-sm ${getHeatColor(v)}`} />
                  ))}
                  <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>More</span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
