import { memo } from 'react';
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
  onLongPress?: () => void;
}

function TimetableCellInner({
  subject, periodIndex, isToday, isCurrent, isCompleted, isDark,
  hoveredRow, hoveredCol, rowIdx, colIdx, onHover, onClick, onContextMenu, onLongPress: _onLongPress,
}: Props) {
  const colors = isDark ? (subjectColorsDark[subject] || subjectColorsDark['Library']) : (subjectColors[subject] || subjectColors['Library']);

  const isHovered = hoveredRow === rowIdx && hoveredCol === colIdx;
  const isSameRow = hoveredRow === rowIdx;
  const colDist = hoveredCol !== null ? Math.abs(colIdx - hoveredCol) : null;
  const rowDist = hoveredRow !== null ? Math.abs(rowIdx - hoveredRow) : null;
  const anyHovered = hoveredRow !== null && hoveredCol !== null;

  // Compute CSS transform + opacity (GPU-only properties)
  let transform = 'translate3d(0,0,0) scale(1)';
  let opacity = 1;
  let zIndex = 1;
  let shadowClass = '';

  if (anyHovered) {
    if (isHovered) {
      transform = 'translate3d(0,-4px,0) scale(1.15)';
      opacity = 1;
      zIndex = 30;
      shadowClass = 'shadow-hover';
    } else if (isSameRow && colDist !== null) {
      const dir = colIdx > hoveredCol! ? 1 : -1;
      if (colDist === 1) {
        transform = `translate3d(${dir * 6}px,0,0) scale(0.97)`;
        opacity = 0.85;
        zIndex = 2;
      } else if (colDist === 2) {
        transform = `translate3d(${dir * 2}px,0,0) scale(0.99)`;
        opacity = 0.92;
      } else {
        opacity = 0.94;
      }
    } else if (rowDist !== null) {
      opacity = rowDist === 1 ? 0.7 : 0.55;
    }
  }

  return (
    <div
      onMouseEnter={onHover}
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`
        timetable-cell relative rounded-xl cursor-pointer overflow-hidden
        border ${colors.border}
        ${isCompleted ? '!opacity-70' : ''}
        ${isCurrent ? 'ring-2 ring-indigo-400 ring-offset-1' : ''}
        ${shadowClass}
      `}
      style={{
        transform,
        opacity: isCompleted ? 0.7 : opacity,
        zIndex,
        willChange: 'transform, opacity',
        background: isDark
          ? `linear-gradient(135deg, ${subject === 'CS' ? 'rgba(59,130,246,0.15)' : subject === 'Physics' ? 'rgba(139,92,246,0.15)' : subject === 'Chemistry' ? 'rgba(16,185,129,0.15)' : subject === 'Math' ? 'rgba(236,72,153,0.15)' : subject === 'English' ? 'rgba(249,115,22,0.15)' : 'rgba(107,114,128,0.15)'}, transparent)`
          : undefined,
      }}
    >
      {!isDark && (
        <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-60`} />
      )}

      {isCurrent && (
        <div className="absolute inset-0 rounded-xl animate-pulse-glow" />
      )}

      <div className="relative z-10 flex flex-col items-center justify-center h-full p-1 md:p-2">
        {isCurrent && (
          <span className="absolute top-0.5 right-0.5 text-[8px] font-bold text-white bg-red-500 px-1 py-0.5 rounded-full leading-none animate-pulse">
            LIVE
          </span>
        )}

        <span
          className="text-xs md:text-sm transition-transform duration-200"
          style={{ transform: isHovered ? 'scale(1.2)' : 'scale(1)' }}
        >
          {getSubjectEmoji(subject)}
        </span>
        <span
          className={`text-[9px] md:text-[11px] font-semibold text-center leading-tight mt-0.5 ${colors.text} transition-transform duration-200`}
          style={{ transform: isHovered ? 'scale(1.05)' : 'scale(1)' }}
        >
          {subject}
        </span>

        {isHovered && (
          <span className={`text-[7px] mt-0.5 font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'} animate-fade-in`}>
            P{periodIndex + 1}
          </span>
        )}

        <AnimatePresence>
          {isCompleted && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-black/40 backdrop-blur-[1px] rounded-xl"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-emerald-500">
                <path
                  d="M5 13l4 4L19 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {isToday && !isCompleted && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500" />
      )}
    </div>
  );
}

// Memoize: only re-render if this cell's computed state actually changes
const TimetableCell = memo(TimetableCellInner, (prev, next) => {
  // Always re-render if these change
  if (prev.isCompleted !== next.isCompleted) return false;
  if (prev.isCurrent !== next.isCurrent) return false;
  if (prev.isDark !== next.isDark) return false;
  if (prev.isToday !== next.isToday) return false;
  if (prev.subject !== next.subject) return false;

  // For hover: only re-render if THIS cell's hover relationship changed
  const prevHovered = prev.hoveredRow === prev.rowIdx && prev.hoveredCol === prev.colIdx;
  const nextHovered = next.hoveredRow === next.rowIdx && next.hoveredCol === next.colIdx;
  if (prevHovered !== nextHovered) return false;

  const prevSameRow = prev.hoveredRow === prev.rowIdx;
  const nextSameRow = next.hoveredRow === next.rowIdx;
  if (prevSameRow !== nextSameRow) return false;

  // If in same row, check if column distance changed
  if (nextSameRow) {
    const prevDist = prev.hoveredCol !== null ? Math.abs(prev.colIdx - prev.hoveredCol) : null;
    const nextDist = next.hoveredCol !== null ? Math.abs(next.colIdx - next.hoveredCol) : null;
    if (prevDist !== nextDist) return false;
  }

  // Check if row distance bucket changed (affects opacity)
  const prevRowDist = prev.hoveredRow !== null ? Math.abs(prev.rowIdx - prev.hoveredRow) : null;
  const nextRowDist = next.hoveredRow !== null ? Math.abs(next.rowIdx - next.hoveredRow) : null;
  const prevBucket = prevRowDist === null ? 'none' : prevRowDist === 0 ? 'same' : prevRowDist === 1 ? 'adj' : 'far';
  const nextBucket = nextRowDist === null ? 'none' : nextRowDist === 0 ? 'same' : nextRowDist === 1 ? 'adj' : 'far';
  if (prevBucket !== nextBucket) return false;

  return true;
});

export default TimetableCell;
