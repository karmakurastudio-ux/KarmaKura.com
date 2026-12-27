import React, { useEffect, useRef, useState } from 'react';
import { Pencil, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import { jungleAudioEngine } from '../lib/jungleAudioEngine';
import { setReadingStageActive } from '../lib/readingStageStore';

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
      className="relative h-full flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden transition-all duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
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
        <div className="spell-puff-pill-enter flex flex-wrap items-center justify-between gap-2 pb-1.5 shrink-0">
          <button
            type="button"
            onClick={onExpand}
            className={`group inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all min-h-[36px] max-w-full ${
              isMeridian
                ? 'bg-[#130C17]/88 border-[#D4AF6A]/28 text-[#F7E5BE] hover:border-[#E5C57A]/60'
                : 'bg-[#FBF8F1]/92 dark:bg-[#111522]/88 border-black/10 dark:border-white/12 text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#D4AF6A]/55'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B88A3B] dark:text-[#E8C574] shrink-0" />
            <span className="whitespace-normal leading-snug text-left font-semibold">{breadcrumbText}</span>
            <span aria-hidden="true" className="opacity-35 select-none">
              ·
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 ${
                isMeridian
                  ? 'text-[#E8C574] group-hover:text-[#FFF0C4]'
                  : 'text-[#8C621B] dark:text-[#E8C574] group-hover:underline underline-offset-2'
              }`}
            >
              <Pencil className="w-3 h-3 shrink-0" />
              <span>{changeLabel}</span>
            </span>
          </button>

          {extraBreadcrumbActions && (
            <div className="flex items-center gap-1.5 shrink-0">{extraBreadcrumbActions}</div>
          )}
        </div>
      )}

      {/* Collapsible Setup / Selector Region vs Locked Focused Reading Stage */}
      {!isCollapsed ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain chamber-scrollbar pr-0.5 space-y-3 sm:space-y-4">
          <div className="space-y-3 sm:space-y-4">{setupContent}</div>
          <div className="w-full">{stageContent}</div>
        </div>
      ) : (
        <div className="flex-1 min-w-0 min-h-0 h-full overflow-hidden flex flex-col">
          {stageContent}
        </div>
      )}
    </section>
  );
};
