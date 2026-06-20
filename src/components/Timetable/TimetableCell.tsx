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
  isHovered: boolean;
  distFromHovered: number | null;
  isRowHovered: boolean;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export default function TimetableCell({
  subject, periodIndex, isToday, isCurrent, isCompleted, isDark,
  isHovered, distFromHovered, isRowHovered, onClick, onContextMenu,
}: Props) {
  const colors = isDark ? (subjectColorsDark[subject] || subjectColorsDark['Library']) : (subjectColors[subject] || subjectColors['Library']);

  // Compute vertical scale/translateY based on hover state
  const getTransformY = (): number => {
    if (!isRowHovered || distFromHovered === null) return 0;
    if (isHovered) return -3;
    if (distFromHovered === 1) return -1;
    return 0;
  };

  const getScale = (): number => {
    if (isHovered) return 1.04;
    if (distFromHovered !== null && distFromHovered === 1) return 0.97;
    if (distFromHovered !== null && distFromHovered === 2) return 0.99;
    return 1;
  };

  const getElevation = (): string => {
    if (isHovered) return '0 8px 25px -5px rgba(0,0,0,0.15), 0 4px 10px -6px rgba(0,0,0,0.1)';
    return '0 1px 3px rgba(0,0,0,0.05)';
  };

  return (
    <motion.div
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`
        relative rounded-xl cursor-pointer overflow-hidden h-full
        border transition-colors duration-200
        ${colors.border}
        ${isCompleted ? 'opacity-70' : ''}
        ${isCurrent ? 'ring-2 ring-indigo-400 ring-offset-1 z-10' : ''}
      `}
      style={{
        background: isDark
          ? `linear-gradient(135deg, ${subject === 'CS' ? 'rgba(59,130,246,0.15)' : subject === 'Physics' ? 'rgba(139,92,246,0.15)' : subject === 'Chemistry' ? 'rgba(16,185,129,0.15)' : subject === 'Math' ? 'rgba(236,72,153,0.15)' : subject === 'English' ? 'rgba(249,115,22,0.15)' : 'rgba(107,114,128,0.15)'}, transparent)`
          : undefined,
      }}
      animate={{
        y: getTransformY(),
        scale: getScale(),
        boxShadow: getElevation(),
      }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      whileTap={{ scale: 0.94 }}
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
              '0 0 12px rgba(99,102,241,0.4)',
              '0 0 0px rgba(99,102,241,0.3)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="relative z-10 flex flex-col items-center justify-center h-full p-1 md:p-2">
        {isCurrent && (
          <motion.span
            className="absolute top-0.5 right-0.5 text-[8px] font-bold text-white bg-red-500 px-1 py-0.5 rounded-full leading-none"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            LIVE
          </motion.span>
        )}

        <motion.span
          className="text-xs md:text-sm"
          animate={{ scale: isHovered ? 1.15 : 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          {getSubjectEmoji(subject)}
        </motion.span>
        <motion.span
          className={`text-[9px] md:text-[11px] font-semibold text-center leading-tight mt-0.5 ${colors.text}`}
          animate={{ scale: isHovered ? 1.08 : 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          {subject}
        </motion.span>

        {/* Show time on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.span
              initial={{ opacity: 0, y: 4, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              className={`text-[7px] mt-0.5 font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
            >
              Period {periodIndex + 1}
            </motion.span>
          )}
        </AnimatePresence>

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
                className="w-6 h-6 text-emerald-500"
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
