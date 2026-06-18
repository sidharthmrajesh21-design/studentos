import { motion } from 'framer-motion';
import { useClock } from '../../hooks/useClock';
import { formatTime, formatDate, getCurrentDay } from '../../utils/helpers';

interface Props {
  todayCompleted: number;
  totalPeriods: number;
  isDark: boolean;
}

export default function DashboardHeader({ todayCompleted, totalPeriods, isDark }: Props) {
  const time = useClock();
  const progress = totalPeriods > 0 ? (todayCompleted / totalPeriods) * 100 : 0;

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 text-center py-6 px-4"
    >
      <motion.h1
        className={`text-4xl md:text-5xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
      >
        Student
        <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
          OS
        </span>
      </motion.h1>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className={`mt-2 space-y-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
      >
        <p className="text-sm font-medium">{formatDate(time)}</p>
        <p className="text-2xl font-mono font-light tracking-widest tabular-nums">
          {formatTime(time)}
        </p>
        <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
          {getCurrentDay()}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scaleX: 0 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="mt-4 max-w-xs mx-auto"
      >
        <div className="flex items-center justify-between text-xs mb-1">
          <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>
            Today's Progress
          </span>
          <span className={`font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
            {todayCompleted}/{totalPeriods}
          </span>
        </div>
        <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ delay: 0.6, duration: 0.8, ease: 'easeOut' }}
          />
        </div>
        {progress === 100 && (
          <motion.p
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs mt-1 text-emerald-500 font-medium"
          >
            All periods completed!
          </motion.p>
        )}
      </motion.div>
    </motion.header>
  );
}
