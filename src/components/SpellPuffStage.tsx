import React, { useEffect, useRef, useState } from 'react';
import { Pencil, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import { jungleAudioEngine } from '../lib/jungleAudioEngine';
import { setReadingStageActive } from '../lib/readingStageStore';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';

interface SpellPuffStageProps {
  portalId: string;
  lang: Language;
  /** When true, setupContent contracts upward with a ~450ms golden spell puff and the compact breadcrumb pill appears. */
  isCollapsed: boolean;
  /** Compact summary shown in the top breadcrumb pill (e.g. "3-Card Spread · Classic" or "Snake or Naga Dragon"). */
  breadcrumbText: string;
  /** Called when the user clicks "Change" on the breadcrumb pill to puff setup controls back open. */
  onExpand: () => void;
  /** Scoped visual palette — keeps Meridian's dark obsidian-crimson theme isolated cleanly. */
  themeVariant?: 'default' | 'meridian';
  /** Optional extra quick action rendered inside the compact breadcrumb bar (e.g. quick redraw). */
  extraBreadcrumbActions?: React.ReactNode;
  /** Top banner + setup/selection controls that contract upward into the spell puff. */
  setupContent: React.ReactNode;
  /** Active reading, countdown, or results card centered in the focused single-screen stage. */
  stageContent: React.ReactNode;
  /** Optional dir attribute override (e.g. RTL support). */
  dir?: 'ltr' | 'rtl';
}

export const SpellPuffStage: React.FC<SpellPuffStageProps> = ({
  portalId,
  lang,
  isCollapsed,
  breadcrumbText,
  onExpand,
  themeVariant = 'default',
  extraBreadcrumbActions,
  setupContent,
  stageContent,
  dir,
}) => {
  const { theme } = useSanctuaryTheme();
  const isLight = theme.isLight;
  const prevCollapsedRef = useRef<boolean>(isCollapsed);
  const [puffNonce, setPuffNonce] = useState(0);

  // Sync global reading stage state so SanctuarySubBar auto-shrinks cleanly in Reading Mode
  useEffect(() => {
    setReadingStageActive(portalId, isCollapsed);
    return () => {
      setReadingStageActive(portalId, false);
    };
  }, [portalId, isCollapsed]);

  // Trigger ~450ms golden stardust shimmer + procedural Spell-Puff audio on upward collapse
  useEffect(() => {
    const wasCollapsed = prevCollapsedRef.current;
    prevCollapsedRef.current = isCollapsed;

    if (!wasCollapsed && isCollapsed) {
      setPuffNonce((n) => n + 1);
      jungleAudioEngine.playSpellPuff({ fromUserGesture: true });
    }
  }, [isCollapsed]);

  const isMeridian = themeVariant === 'meridian';

  const changeLabel = t(lang, {
    th: 'เปลี่ยน',
    ja: '変更',
    ko: '변경',
    zh: '更改',
    vi: 'Đổi',
    hi: 'बदलें',
    es: 'Cambiar',
    en: 'Change',
  });

  return (
    <section
      dir={dir}
      data-reading-stage={isCollapsed ? 'focused' : 'setup'}
      className="relative w-full min-w-0 flex flex-col transition-all duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      {/* Golden Spell-Puff Stardust Shimmer Burst (non-blocking, ~460ms GPU-only) */}
      {puffNonce > 0 && (
        <div
          key={puffNonce}
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 inset-x-0 z-20 flex justify-center overflow-visible"
        >
          <div className="spell-puff-stardust relative w-full max-w-[680px] h-14">
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_70%_55%_at_50%_40%,rgba(232,197,116,0.42),rgba(212,175,106,0.14)_52%,rgba(212,175,106,0)_80%)]" />
            <svg viewBox="0 0 600 64" fill="none" className="w-full h-full">
              {[
                [110, 28, 2.2],
                [175, 18, 3.0],
                [238, 34, 2.4],
                [300, 14, 3.6],
                [362, 32, 2.5],
                [424, 18, 3.1],
                [490, 29, 2.2],
              ].map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill="#F7DFA4" fillOpacity="0.88" />
              ))}
            </svg>
          </div>
        </div>
      )}

      {/* Compact Breadcrumb Pill (replaces collapsed top banner & selector; one-tap expand) */}
      {isCollapsed && (
        <div className="spell-puff-pill-enter flex flex-wrap items-center justify-between gap-2.5 pb-3 shrink-0">
          <button
            type="button"
            onClick={onExpand}
            className={`group inline-flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-xl text-xs font-medium transition-all min-h-[38px] max-w-full ${
              isMeridian
                ? 'bg-[#12070A]/62 border-[#D4AF6A]/38 text-[#F7E5BE] hover:border-[#F3DFB6]/70'
                : isLight
                  ? 'bg-[#FAF8F6]/92 border-[#F2A7C3]/75 text-[#231F20] shadow-[0_6px_18px_rgba(82,54,64,0.08)] hover:border-[#6F8B5F]/65 hover:bg-[#F7E8EE]/80'
                  : 'bg-[#12070A]/55 border-white/12 ring-1 ring-inset ring-white/5 text-[#F5ECE6] hover:border-[#D4AF6A]/60 hover:bg-[#9E0B22]/22'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
            <span className="whitespace-normal leading-snug text-start font-semibold">{breadcrumbText}</span>
            <span aria-hidden="true" className="opacity-40 select-none">
              ·
            </span>
            <span className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 group-hover:underline underline-offset-2 ${isLight && !isMeridian ? 'text-[#5E794E]' : 'text-[#F3DFB6]'}`}>
              <Pencil className="w-3 h-3 shrink-0" />
              <span>{changeLabel}</span>
            </span>
          </button>

          {extraBreadcrumbActions && (
            <div className="flex items-center gap-2 shrink-0">{extraBreadcrumbActions}</div>
          )}
        </div>
      )}

      {/* Collapsible Setup / Selector Region vs Open Focused Reading Stage */}
      {!isCollapsed ? (
        <div className="w-full space-y-5 sm:space-y-6">
          <div className="space-y-4 sm:space-y-5">{setupContent}</div>
          <div className="w-full">{stageContent}</div>
        </div>
      ) : (
        <div className="w-full min-w-0 flex flex-col">
          {stageContent}
        </div>
      )}
    </section>
  );
};
