import { motion } from 'framer-motion';
import { useClock } from '../../hooks/useClock';
import { formatTime, formatDate, getCurrentDay, isSchoolOver, isSchoolDay, isSunday, isNonSchoolSaturday } from '../../utils/helpers';

interface Props {
  todayCompleted: number;
  totalPeriods: number;
  isDark: boolean;
}

export default function DashboardHeader({ todayCompleted, totalPeriods, isDark }: Props) {
  const time = useClock();
  const progress = totalPeriods > 0 ? (todayCompleted / totalPeriods) * 100 : 0;
  const schoolOver = isSchoolOver() && isSchoolDay();
  const dayLabel = isSunday() ? 'Sunday' : isNonSchoolSaturday() ? 'Saturday (Self Study)' : getCurrentDay();

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex items-center justify-between px-6 py-2 shrink-0"
    >
      {/* Left: Title */}
      <div className="flex items-center gap-3">
        <h1 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Student
          <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            OS
          </span>
        </h1>
        {schoolOver && (
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
            isDark ? 'bg-emerald-900/40 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
          }`}>
            Done for today
          </span>
        )}
      </div>

      {/* Center: Date & Time */}
      <div className="flex items-center gap-4">
        <span className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          {formatDate(time)}
        </span>
        <span className={`text-sm font-mono font-light tracking-wider tabular-nums ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
          {formatTime(time)}
        </span>
        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
          isDark ? 'bg-indigo-900/40 text-indigo-400' : 'bg-indigo-100 text-indigo-700'
        }`}>
          {dayLabel}
        </span>
      </div>

      {/* Right: Progress */}
      <div className="flex items-center gap-3">
        <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Today's Progress
        </span>
        <span className={`text-xs font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
          {todayCompleted}/{totalPeriods}
        </span>
        <div className={`w-24 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>
    </motion.header>
  );
}
