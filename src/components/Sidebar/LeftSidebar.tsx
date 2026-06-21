import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AppSettings, ThemeName, AnimationIntensity, WeekendView } from '../../types';

interface Props {
  isOpen: boolean;
  isDark: boolean;
  settings: AppSettings;
  onClose: () => void;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
  onExport: () => void;
  onImport: (json: string) => boolean;
  onClearHistory: () => void;
}

const themes: { id: ThemeName; label: string; preview: string }[] = [
  { id: 'light', label: 'Light', preview: 'bg-gray-50 border-gray-200' },
  { id: 'frost', label: 'Frost', preview: 'bg-slate-100 border-blue-200' },
  { id: 'paper', label: 'Paper', preview: 'bg-amber-50 border-amber-200' },
  { id: 'dark', label: 'Dark', preview: 'bg-gray-900 border-gray-700' },
  { id: 'graphite', label: 'Graphite', preview: 'bg-gray-800 border-gray-600' },
  { id: 'lavender', label: 'Lavender', preview: 'bg-purple-100 border-purple-300' },
  { id: 'midnight', label: 'Midnight', preview: 'bg-slate-950 border-slate-700' },
  { id: 'ocean', label: 'Ocean', preview: 'bg-slate-700 border-blue-600' },
  { id: 'auto', label: 'Auto', preview: 'bg-gradient-to-r from-gray-50 to-gray-900 border-gray-400' },
  { id: 'purpleNeon', label: 'Neon', preview: 'bg-purple-950 border-purple-500' },
  { id: 'matrix', label: 'Matrix', preview: 'bg-black border-green-500' },
];

const weekendViewOptions: { id: WeekendView; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'saturday_study', label: 'Saturday Study' },
  { id: 'sunday_study', label: 'Sunday Study' },
];

export default function LeftSidebar({
  isOpen, isDark, settings, onClose, onUpdateSettings, onExport, onImport, onClearHistory,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        onImport(result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={`fixed left-0 top-0 bottom-0 w-full max-w-sm z-50 shadow-2xl flex flex-col ${
              isDark ? 'bg-gray-900 border-r border-gray-700' : 'bg-white/95 backdrop-blur-xl border-r border-gray-200'
            }`}
          >
            {/* Header */}
            <div className={`p-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Settings
                </h2>
                <button
                  onClick={onClose}
                  className={`p-2 rounded-xl transition-colors ${
                    isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Theme */}
              <section>
                <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Theme
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {themes.map(theme => (
                    <button
                      key={theme.id}
                      onClick={() => onUpdateSettings({ theme: theme.id })}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all ${
                        settings.theme === theme.id
                          ? 'ring-2 ring-indigo-500 border-indigo-300'
                          : isDark ? 'border-gray-700 hover:border-gray-600' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-lg border ${theme.preview}`} />
                      <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {theme.label}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Weekend View */}
              <section>
                <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Weekend View
                </h3>
                <div className="flex gap-2">
                  {weekendViewOptions.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => onUpdateSettings({ weekendView: opt.id })}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
                        settings.weekendView === opt.id
                          ? isDark ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                          : isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Animation Intensity */}
              <section>
                <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Animation Intensity
                </h3>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as AnimationIntensity[]).map(level => (
                    <button
                      key={level}
                      onClick={() => onUpdateSettings({ animationIntensity: level })}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                        settings.animationIntensity === level
                          ? isDark ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                          : isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </section>

              {/* Sound */}
              <section>
                <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Sound Effects
                </h3>
                <button
                  onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                    isDark ? 'border-gray-700 bg-gray-800/50' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {settings.soundEnabled ? 'Sounds On' : 'Sounds Off'}
                  </span>
                  <div className={`w-10 h-6 rounded-full transition-colors relative ${
                    settings.soundEnabled ? 'bg-indigo-500' : isDark ? 'bg-gray-600' : 'bg-gray-300'
                  }`}>
                    <motion.div
                      className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                      animate={{ left: settings.soundEnabled ? 20 : 4 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </div>
                </button>
              </section>

              {/* Saturday Override */}
              <section>
                <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Saturday Timetable
                </h3>
                <div className="flex gap-2">
                  {(['auto', 'A', 'B'] as const).map(opt => (
                    <button
                      key={opt}
                      onClick={() => onUpdateSettings({ saturdayOverride: opt })}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
                        settings.saturdayOverride === opt
                          ? isDark ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                          : isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {opt === 'auto' ? 'Auto' : `Type ${opt}`}
                    </button>
                  ))}
                </div>
              </section>

              {/* Data Management */}
              <section>
                <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Data
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={onExport}
                    className={`w-full py-2 rounded-xl text-sm font-medium transition-colors ${
                      isDark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Export Data
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full py-2 rounded-xl text-sm font-medium transition-colors ${
                      isDark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Import Data
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={handleImport}
                  />
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to clear all history?')) {
                        onClearHistory();
                      }
                    }}
                    className="w-full py-2 rounded-xl text-sm font-medium text-red-500 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 transition-colors"
                  >
                    Clear History
                  </button>
                </div>
              </section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
