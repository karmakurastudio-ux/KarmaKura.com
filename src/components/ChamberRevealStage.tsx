import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import { stopSpeaking } from '../lib/soundAndVoice';
import { triggerSanctuaryEdgeFlare, useSanctuaryTheme } from '../lib/sanctuaryThemes';
import { PaginatedSlideReader } from './PaginatedSlideReader';

export type ChamberRevealVariant =
  | 'tarot'
  | 'birthday'
  | 'archetype'
  | 'dream'
  | 'crystal'
  | 'lottery'
  | 'wisdom';

export interface ChamberRevealStageProps {
  /** Unique key per generation event; changing this replays the 1.2s Center Reveal -> Dock -> Auto-Read sequence */
  revealKey: string | number;
  variant: ChamberRevealVariant;
  accentHex: string;
  lang: Language;
  /** Full hero visual shown in dead center during the 1.2s reveal beat */
  heroVisual: React.ReactNode;
  /** Compact docked badge/visual shown once docked (side or top). Falls back to scaled heroVisual if omitted */
  dockedVisual?: React.ReactNode;
  /** Optional switcher strip below docked visual (e.g. 3-card Tarot switcher or 3-stone Crystal switcher) */
  dockedExtra?: React.ReactNode;
  /** Small metadata line above title */
  eyebrow?: React.ReactNode;
  /** Primary reading title */
  title: string;
  /** Optional subtitle below title */
  subtitle?: string;
  /** Outcome narrative auto-paginated into 35-45 word slides at 35-45ms/char with auto-narration */
  narrativeText: string;
  /** Play subtle bowl chime on first slide narration */
  playBowlChime?: boolean;
  /** Disabled by default so narration only plays once on explicit user click */
  autoSpeak?: boolean;
  /** Optional inline controls below the reader (e.g. Recite Along modes & Replay) */
  stageControls?: React.ReactNode;
  /** Callback when TTS speaking changes */
  onSpeechChange?: (speaking: boolean) => void;
  /** Compact action buttons pinned cleanly along the bottom of the reading stage (Save, Redraw, Share, etc.) */
  footerActions?: React.ReactNode;
  /** Optional slide-over drawer for secondary insights (Action Hints, Lucky Numbers, Deep DOB Synthesis, Radar, etc.) */
  drawerTitle?: string;
  drawerContent?: React.ReactNode;
  /** Optional dark surface styling (e.g. Gothic Tarot) */
  darkSurface?: boolean;
  /** Optional skip-center-pause flag when initial viewing doesn't need the 1.2s delay */
  skipCenterPause?: boolean;
}

const SIDE_DOCK_VARIANTS = new Set<ChamberRevealVariant>(['tarot', 'dream']);

function getHeroEntranceMotion(variant: ChamberRevealVariant) {
  switch (variant) {
    case 'tarot':
      // Poker-deal from angled deck into dead center
      return {
        initial: { opacity: 0, y: 76, scale: 0.72, rotateZ: -7, rotateY: -22 },
        animate: { opacity: 1, y: 0, scale: 1, rotateZ: 0, rotateY: 0 },
        transition: { duration: 0.56, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'dream':
      // Ethereal upward float of symbol & lucky number pair
      return {
        initial: { opacity: 0, y: 58, scale: 0.84 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.62, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'crystal':
      // Ripple mineral stone into center
      return {
        initial: { opacity: 0, scale: 0.72 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'birthday':
      // Glowing zodiac / Life Path seal reveal
      return {
        initial: { opacity: 0, scale: 0.76, rotate: -8 },
        animate: { opacity: 1, scale: 1, rotate: 0 },
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'archetype':
      // 6-letter code illumination
      return {
        initial: { opacity: 0, scale: 0.85, y: 18 },
        animate: { opacity: 1, scale: 1, y: 0 },
        transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'lottery':
      // Spheres pop sequentially in center
      return {
        initial: { opacity: 0, scale: 0.86, y: 20 },
        animate: { opacity: 1, scale: 1, y: 0 },
        transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'wisdom':
    default:
      // Illuminated framed verse reveal
      return {
        initial: { opacity: 0, y: 24, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.54, ease: [0.22, 1, 0.36, 1] as const },
      };
  }
}

/**
 * Unified "Center Reveal -> Dock -> Auto-Read" Stage across all Karmakura chambers:
 * - Beat 1 (0–1.2s): Chamber hero artifact deals/illuminates into dead center of the 100dvh stage.
 * - Beat 2 (1.2s): Smoothly shrinks & docks left or top, freeing the center foreground.
 * - Beat 3: Vacated center fades in auto-paginated slides (35–45 words, 40ms/char) with synced TTS auto-advance.
 * - Extra insights live inside a GPU-animated slide-over drawer so the stage never scrolls vertically.
 */
export const ChamberRevealStage: React.FC<ChamberRevealStageProps> = ({
  revealKey,
  variant,
  accentHex,
  lang,
  heroVisual,
  dockedVisual,
  dockedExtra,
  eyebrow,
  title,
  subtitle,
  narrativeText,
  playBowlChime = false,
  autoSpeak = false,
  stageControls,
  onSpeechChange,
  footerActions,
  drawerTitle,
  drawerContent,
  darkSurface = false,
  skipCenterPause = false,
}) => {
  const { theme } = useSanctuaryTheme();
  const effectiveDark = !theme.isLight && (darkSurface || true);
  const [phase, setPhase] = useState<'center' | 'docked'>(() => {
    if (skipCenterPause) return 'docked';
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.reducedMotion === 'true')
    ) {
      return 'docked';
    }
    return 'center';
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
    triggerSanctuaryEdgeFlare('reveal');
    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.reducedMotion === 'true');

    if (skipCenterPause || prefersReduced) {
      setPhase('docked');
      return;
    }

    setPhase('center');
    const timer = window.setTimeout(() => {
      setPhase('docked');
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [revealKey, skipCenterPause]);

  const isSideDock = SIDE_DOCK_VARIANTS.has(variant);
  const entrance = getHeroEntranceMotion(variant);

  const detailsLabel = t(lang, {
    th: 'รายละเอียดเพิ่ม',
    ja: '詳細を見る',
    ko: '상세 보기',
    zh: '查看詳情',
    vi: 'Chi tiết',
    hi: 'विस्तार',
    es: 'Detalles',
    en: 'Details',
  });

  const closeLabel = t(lang, {
    th: 'ปิด',
    ja: '閉じる',
    ko: '닫기',
    zh: '關閉',
    vi: 'Đóng',
    hi: 'बंद करें',
    es: 'Cerrar',
    en: 'Close',
  });

  return (
    <div
      className={`relative w-full min-h-[380px] sm:min-h-[440px] rounded-3xl backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-300 ${
        effectiveDark
          ? 'bg-[#12070A]/52 text-[#F5ECE6] ring-1 ring-inset ring-white/[0.06]'
          : 'bg-[#FAF8F6]/94 text-[#231F20] border border-[#F2A7C3]/75 shadow-[0_14px_34px_rgba(82,54,64,0.10)]'
      }`}
    >
      {/* Subtle Chamber Radial Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            phase === 'center'
              ? `radial-gradient(ellipse 62% 58% at 50% 48%, ${accentHex}2A 0%, ${accentHex}0C 48%, transparent 78%)`
              : `radial-gradient(ellipse 46% 42% at 22% 24%, ${accentHex}1A 0%, transparent 74%)`,
        }}
      />

      {/* Crystal Ripple Rings during Center Beat */}
      {phase === 'center' && variant === 'crystal' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          {[0, 1, 2].map((ring) => (
            <motion.span
              key={`${revealKey}-ripple-${ring}`}
              initial={{ opacity: 0.55, scale: 0.55 }}
              animate={{ opacity: 0, scale: 1.95 }}
              transition={{
                duration: 1.15,
                delay: ring * 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ borderColor: accentHex }}
              className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full border-2"
            />
          ))}
        </div>
      )}

      {/* BEAT 1: Center Hero Reveal (1.2s pause before docking) */}
      <AnimatePresence mode="wait">
        {phase === 'center' ? (
          <motion.div
            key={`center-${revealKey}`}
            initial={entrance.initial}
            animate={entrance.animate}
            exit={{
              opacity: 0,
              scale: 0.78,
              x: isSideDock ? -70 : 0,
              y: isSideDock ? -12 : -44,
              transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
            }}
            transition={entrance.transition}
            onClick={() => setPhase('docked')}
            className="relative z-10 min-h-[340px] sm:min-h-[420px] w-full flex flex-col items-center justify-center p-5 sm:p-8 cursor-pointer perspective-1200"
          >
            <div className="max-w-full max-h-full flex flex-col items-center justify-center">
              {heroVisual}
            </div>
          </motion.div>
        ) : (
          /* BEAT 2 & 3: Docked Artifact + Vacated Center Paginated Auto-Read Stage */
          <motion.div
            key={`docked-${revealKey}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 w-full flex p-4 sm:p-6 lg:p-7 gap-4 sm:gap-6 ${
              isSideDock ? 'flex-col lg:flex-row lg:items-start' : 'flex-col'
            }`}
          >
            {/* DOCKED ARTIFACT ZONE */}
            <motion.div
              initial={{
                opacity: 0,
                scale: 1.08,
                x: isSideDock ? 32 : 0,
                y: isSideDock ? 0 : 24,
              }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className={
                isSideDock
                  ? 'shrink-0 flex flex-row lg:flex-col items-center gap-3 lg:w-[210px] xl:w-[238px]'
                  : 'shrink-0 w-full flex flex-col gap-2'
              }
            >
              {isSideDock ? (
                <>
                  {/* Docked visual (compact thumb on mobile, full docked card on lg+) */}
                  <div className="shrink-0">{dockedVisual ?? heroVisual}</div>
                  {/* On mobile (< lg), place title beside miniature docked visual to save vertical height */}
                  <div className="min-w-0 flex-1 lg:hidden">
                    {eyebrow && (
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D3B] dark:text-[#E8C574] leading-snug">
                        {eyebrow}
                      </div>
                    )}
                    <h2 className="text-lg font-display font-bold leading-tight whitespace-normal">
                      {title}
                    </h2>
                    {subtitle && (
                      <p className="text-xs opacity-75 leading-snug mt-0.5 whitespace-normal">
                        {subtitle}
                      </p>
                    )}
                  </div>
                  {dockedExtra && (
                    <div className="hidden lg:flex w-full justify-center">{dockedExtra}</div>
                  )}
                </>
              ) : (
                <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
                  <div className="min-w-0 flex-1">{dockedVisual ?? heroVisual}</div>
                  {dockedExtra && <div className="shrink-0">{dockedExtra}</div>}
                </div>
              )}
            </motion.div>

            {/* Mobile dockedExtra switcher strip for side-dock variants (e.g. 3-card Tarot spread) */}
            {isSideDock && dockedExtra && (
              <div className="shrink-0 lg:hidden flex justify-center">{dockedExtra}</div>
            )}

            {/* VACATED CENTER FOREGROUND: Heading + Auto-Paginated Reading + Action Row */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 min-w-0 min-h-0 flex flex-col justify-between gap-2.5 sm:gap-3.5"
            >
              {/* Reading Header (shown on desktop for side-dock, and always for top-dock when title isn't duplicated) */}
              <div className={isSideDock ? 'hidden lg:block shrink-0' : 'shrink-0'}>
                {eyebrow && (
                  <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#8A6D3B] dark:text-[#E8C574] leading-snug">
                    {eyebrow}
                  </div>
                )}
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-display font-bold leading-tight mt-0.5 whitespace-normal">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs sm:text-sm opacity-75 leading-snug mt-0.5 whitespace-normal">
                    {subtitle}
                  </p>
                )}
              </div>

              {/* Auto-Paginated Slide Reader (Zero Scrollbars · 40ms/char · Manual Play Only) */}
              <PaginatedSlideReader
                readingKey={revealKey}
                audioSectionKey={variant}
                text={narrativeText}
                lang={lang}
                accentHex={accentHex}
                speedMs={40}
                autoSpeak={autoSpeak}
                playBowlChime={playBowlChime}
                darkSurface={effectiveDark}
                onSpeechChange={onSpeechChange}
              />

              {stageControls && (
                <div className="shrink-0">{stageControls}</div>
              )}

              {/* Compact Bottom Action Strip (Save · Redraw · Share · Slide-Over Details Drawer) */}
              {(footerActions || drawerContent) && (
                <div
                  className={`shrink-0 pt-2 border-t flex flex-wrap items-center justify-between gap-2 ${
                    effectiveDark
                      ? 'border-white/10'
                      : 'border-[#F2A7C3]/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {footerActions}
                  </div>

                  {drawerContent && (
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      style={{ borderColor: `${accentHex}70` }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border text-xs font-bold transition-all hover:scale-[1.02] ${
                        effectiveDark
                          ? 'bg-white/6 text-[#F5DFA9] hover:bg-white/12'
                          : 'bg-[#F7E8EE]/75 text-[#231F20] hover:bg-[#F2A7C3]/30'
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                      <span>{drawerTitle || detailsLabel}</span>
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Over Details Drawer (Contained inside Stage — Zero Outer Page Scroll) */}
      <AnimatePresence>
        {drawerOpen && drawerContent && (
          <>
            <motion.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                stopSpeaking();
                setDrawerOpen(false);
              }}
              className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[3px]"
            />
            <motion.aside
              key="drawer-panel"
              role="dialog"
              aria-label={drawerTitle || detailsLabel}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`fixed inset-y-0 right-0 z-50 w-[min(92vw,460px)] flex flex-col backdrop-blur-2xl border-l shadow-2xl ${
                effectiveDark
                  ? 'bg-[#12070A]/92 border-white/10 text-[#F5ECE6]'
                  : 'bg-[#FAF8F6]/97 border-[#F2A7C3]/75 text-[#231F20]'
              }`}
            >
              <div
                className={`shrink-0 px-4 py-3 border-b flex items-center justify-between gap-2 ${
                  effectiveDark ? 'border-white/10' : 'border-[#F2A7C3]/45'
                }`}
              >
                <h3 className="text-base font-display font-bold whitespace-normal leading-snug">
                  {drawerTitle || detailsLabel}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setDrawerOpen(false);
                  }}
                  aria-label={closeLabel}
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-xl transition-colors ${
                    effectiveDark
                      ? 'text-[#D6C9B8] hover:bg-white/10'
                      : 'text-[#61565A] hover:bg-[#F2A7C3]/22'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain chamber-scrollbar p-4 space-y-4">
                {drawerContent}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
