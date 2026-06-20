import { useMemo } from 'react';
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
  hoveredRow: number | null;
  hoveredCol: number | null;
  rowIdx: number;
  colIdx: number;
  onHover: () => void;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export default function TimetableCell({
  subject, periodIndex, isToday, isCurrent, isCompleted, isDark,
  hoveredRow, hoveredCol, rowIdx, colIdx, onHover, onClick, onContextMenu,
}: Props) {
  const colors = isDark ? (subjectColorsDark[subject] || subjectColorsDark['Library']) : (subjectColors[subject] || subjectColors['Library']);

  const isHovered = hoveredRow === rowIdx && hoveredCol === colIdx;
  const isSameRow = hoveredRow === rowIdx;
  const colDist = hoveredCol !== null ? Math.abs(colIdx - hoveredCol) : null;
  const rowDist = hoveredRow !== null ? Math.abs(rowIdx - hoveredRow) : null;

  // Compute transform values based on proximity to hovered cell
  const transforms = useMemo(() => {
    if (hoveredRow === null || hoveredCol === null) {
      return { scale: 1, x: 0, y: 0, zIndex: 1, opacity: 1 };
    }

    // The hovered cell itself
    if (isHovered) {
      return { scale: 1.18, x: 0, y: -4, zIndex: 30, opacity: 1 };
    }

    // Same row neighbors
    if (isSameRow && colDist !== null) {
      const direction = colIdx > hoveredCol! ? 1 : -1;
      if (colDist === 1) {
        return { scale: 0.96, x: direction * 8, y: 0, zIndex: 2, opacity: 0.85 };
      }
      if (colDist === 2) {
        return { scale: 0.98, x: direction * 3, y: 0, zIndex: 1, opacity: 0.9 };
      }
      return { scale: 0.99, x: 0, y: 0, zIndex: 1, opacity: 0.92 };
    }

    // Different row - subtle dimming
    if (rowDist !== null && rowDist >= 1) {
      return { scale: 1, x: 0, y: 0, zIndex: 1, opacity: rowDist === 1 ? 0.75 : 0.6 };
    }

    return { scale: 1, x: 0, y: 0, zIndex: 1, opacity: 1 };
  }, [hoveredRow, hoveredCol, isHovered, isSameRow, colDist, rowDist, colIdx]);

  return (
    <motion.div
      onMouseEnter={onHover}
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`
        relative rounded-xl cursor-pointer overflow-hidden
        border transition-colors duration-200
        ${colors.border}
        ${isCompleted ? 'opacity-70' : ''}
        ${isCurrent ? 'ring-2 ring-indigo-400 ring-offset-1' : ''}
      `}
      style={{
        zIndex: transforms.zIndex,
        background: isDark
          ? `linear-gradient(135deg, ${subject === 'CS' ? 'rgba(59,130,246,0.15)' : subject === 'Physics' ? 'rgba(139,92,246,0.15)' : subject === 'Chemistry' ? 'rgba(16,185,129,0.15)' : subject === 'Math' ? 'rgba(236,72,153,0.15)' : subject === 'English' ? 'rgba(249,115,22,0.15)' : 'rgba(107,114,128,0.15)'}, transparent)`
          : undefined,
      }}
      animate={{
        scale: transforms.scale,
        x: transforms.x,
        y: transforms.y,
        opacity: isCompleted ? 0.7 : transforms.opacity,
        boxShadow: isHovered
          ? '0 12px 30px -8px rgba(0,0,0,0.2), 0 6px 12px -6px rgba(0,0,0,0.15)'
          : '0 1px 3px rgba(0,0,0,0.04)',
      }}
      transition={{ type: 'spring', stiffness: 500, damping: 30, mass: 0.8 }}
      whileTap={{ scale: 0.92 }}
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
          animate={{ scale: isHovered ? 1.2 : 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          {getSubjectEmoji(subject)}
        </motion.span>
        <motion.span
          className={`text-[9px] md:text-[11px] font-semibold text-center leading-tight mt-0.5 ${colors.text}`}
          animate={{ scale: isHovered ? 1.05 : 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          {subject}
        </motion.span>

        {/* Period info on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.span
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 3 }}
              transition={{ duration: 0.12 }}
              className={`text-[7px] mt-0.5 font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
            >
              P{periodIndex + 1}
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
