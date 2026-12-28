import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DEFAULT_SANCTUARY_THEME_ID,
  SANCTUARY_THEMES,
  subscribeThemeSwitchEvent,
  ThemeSwitchEvent,
} from '../lib/sanctuaryThemes';
import { KarmakuraLogoMark } from './BrandVisuals';

/**
 * Compact, non-blocking "Unlocked / Attuned" micro-toast triggered on Sanctuary Theme switches.
 * Strictly GPU-composited (transform + opacity) and respects prefers-reduced-motion.
 */
export const ThemeAttunedToast: React.FC = () => {
  const [activeEvent, setActiveEvent] = useState<ThemeSwitchEvent | null>(null);

  useEffect(() => {
    let dismissTimer: number | null = null;
    const unsub = subscribeThemeSwitchEvent((ev) => {
      setActiveEvent(ev);
      if (dismissTimer !== null) window.clearTimeout(dismissTimer);
      dismissTimer = window.setTimeout(() => {
        setActiveEvent(null);
        dismissTimer = null;
      }, 2600);
    });
    return () => {
      unsub();
      if (dismissTimer !== null) window.clearTimeout(dismissTimer);
    };
  }, []);

  const theme = activeEvent
    ? SANCTUARY_THEMES[activeEvent.themeId] || SANCTUARY_THEMES[DEFAULT_SANCTUARY_THEME_ID]
    : null;
  const isLight = Boolean(theme?.isLight);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed top-[68px] sm:top-[74px] left-1/2 -translate-x-1/2 z-[85] px-3"
    >
      <AnimatePresence mode="wait">
        {activeEvent && theme && (
          <motion.div
            key={`${activeEvent.themeId}-${activeEvent.timestamp}`}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden flex items-center gap-2.5 pl-2.5 pr-3.5 py-2 rounded-2xl liquid-glass-sheet border whitespace-nowrap"
            style={{
              background: isLight
                ? 'rgba(250, 248, 246, 0.94)'
                : undefined,
              borderColor: `${theme.ledHex}77`,
              boxShadow: isLight
                ? `0 12px 30px rgba(35, 31, 32, 0.14), 0 0 18px ${theme.ledGlowRgba}`
                : `0 14px 34px rgba(0, 0, 0, 0.58), 0 0 18px ${theme.ledGlowRgba}`,
            }}
          >
            {/* Razor-sharp 1.5px LED micro-accent top strip */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px]"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${theme.ledHex} 42%, ${theme.ledSecondaryHex} 58%, transparent 100%)`,
              }}
            />

            <KarmakuraLogoMark themeId={theme.id} className="w-6 h-6 shrink-0" />

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 text-xs leading-tight">
                <span
                  className="font-semibold"
                  style={{ color: isLight ? '#C9688E' : theme.ledSecondaryHex }}
                >
                  {activeEvent.isFirstUnlock ? 'Unlocked' : 'Attuned'}
                </span>
                <span className={isLight ? 'text-[#231F20]/35' : 'text-white/40'} aria-hidden="true">·</span>
                <span className={`font-semibold ${isLight ? 'text-[#231F20]' : 'text-white'}`}>
                  {theme.name}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-20 h-1 rounded-full overflow-hidden ${isLight ? 'bg-[#231F20]/10' : 'bg-white/10'}`}>
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        (activeEvent.unlockedCount / Math.max(1, activeEvent.totalCount)) * 100
                      )}%`,
                      background: `linear-gradient(90deg, ${theme.ledHex}, ${theme.ledSecondaryHex})`,
                    }}
                  />
                </div>
                <span className={`font-mono-tabular text-[10px] ${isLight ? 'text-[#61565A]' : 'text-white/65'}`}>
                  {activeEvent.unlockedCount}/{activeEvent.totalCount}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
