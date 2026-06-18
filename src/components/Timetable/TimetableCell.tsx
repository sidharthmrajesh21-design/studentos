import { motion, AnimatePresence } from 'framer-motion';
import { subjectColors, subjectColorsDark } from '../../data/timetable';
import { getSubjectEmoji } from '../../utils/helpers';

interface Props {
  subject: string;
  periodIndex: number;
  isToday: boolean;
  isCurrent: boolean;
  isCompleted: boolean;
  isDark: boolean;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export default function TimetableCell({
  subject, periodIndex, isToday, isCurrent, isCompleted, isDark, onClick, onContextMenu,
}: Props) {
  const colors = isDark ? (subjectColorsDark[subject] || subjectColorsDark['Library']) : (subjectColors[subject] || subjectColors['Library']);

  return (
    <motion.div
      layout
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`
        relative rounded-xl cursor-pointer overflow-hidden
        border transition-colors duration-200
        ${colors.border}
        ${isCompleted ? 'opacity-70' : ''}
        ${isCurrent ? 'ring-2 ring-indigo-400 ring-offset-2 z-10' : ''}
      `}
      style={{
        background: isDark
          ? `linear-gradient(135deg, ${subject === 'CS' ? 'rgba(59,130,246,0.15)' : subject === 'Physics' ? 'rgba(139,92,246,0.15)' : subject === 'Chemistry' ? 'rgba(16,185,129,0.15)' : subject === 'Math' ? 'rgba(236,72,153,0.15)' : subject === 'English' ? 'rgba(249,115,22,0.15)' : 'rgba(107,114,128,0.15)'}, transparent)`
          : undefined,
      }}
      whileHover={{
        scale: 1.08,
        zIndex: 20,
        transition: { type: 'spring', stiffness: 400, damping: 25 },
      }}
      whileTap={{ scale: 0.96 }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: periodIndex * 0.03, type: 'spring', stiffness: 300, damping: 20 }}
    >
      {!isDark && (
        <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-60`} />
      )}

      {isCurrent && (
        <motion.div
          className="absolute inset-0 rounded-xl"
          animate={{
            boxShadow: [
              '0 0 0px rgba(99,102,241,0.3)',
              '0 0 15px rgba(99,102,241,0.4)',
              '0 0 0px rgba(99,102,241,0.3)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="relative z-10 p-2 md:p-3 flex flex-col items-center justify-center min-h-[60px] md:min-h-[72px]">
        {isCurrent && (
          <motion.span
            className="absolute top-1 right-1 text-[9px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded-full"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            LIVE
          </motion.span>
        )}

        <span className="text-sm md:text-base mb-0.5">{getSubjectEmoji(subject)}</span>
        <span className={`text-xs md:text-sm font-semibold text-center leading-tight ${colors.text}`}>
          {subject}
        </span>

        <AnimatePresence>
          {isCompleted && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-black/40 backdrop-blur-[2px] rounded-xl"
            >
              <motion.svg
                viewBox="0 0 24 24"
                className="w-8 h-8 text-emerald-500"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <motion.path
                  d="M5 13l4 4L19 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                />
              </motion.svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {isToday && !isCompleted && (
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.3 }}
        />
      )}
    </motion.div>
  );
}
