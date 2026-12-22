import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Layers } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';

export interface ProgressiveReadingStep {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface ProgressiveReadingDeckProps {
  items: ProgressiveReadingStep[];
  lang: Language;
  /** Desktop grid columns class (e.g. 'md:grid-cols-2' or 'md:grid-cols-4') */
  desktopGridClass?: string;
  /** Reset index when reading changes */
  resetKey?: string | number;
  /** Optional dark-only observatory surface variant */
  darkOnly?: boolean;
}

/**
 * Progressive mobile reading deck:
 * - On desktop (md+): displays all cards in a balanced grid.
 * - On mobile (< md): introduces insights step-by-step (1 card at a time with Previous / Next Insight controls)
 *   plus a 1-tap "Show All" toggle so mobile users never hit a wall of text.
 */
export const ProgressiveReadingDeck: React.FC<ProgressiveReadingDeckProps> = ({
  items,
  lang,
  desktopGridClass = 'md:grid-cols-2',
  resetKey,
  darkOnly = false,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [showAllMobile, setShowAllMobile] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setShowAllMobile(false);
  }, [resetKey]);

  if (items.length === 0) return null;
  const safeIdx = Math.min(stepIdx, items.length - 1);
  const activeItem = items[safeIdx];

  const prevLabel = t(lang, {
    th: 'ก่อนหน้า',
    ja: '前へ',
    ko: '이전',
    zh: '上一則',
    vi: 'Trước',
    hi: 'पिछला',
    es: 'Anterior',
    en: 'Previous',
  });

  const nextLabel = t(lang, {
    th: 'อ่านจุดถัดไป',
    ja: '次のインサイト',
    ko: '다음 통찰 보기',
    zh: '下一個重點',
    vi: 'Xem tiếp',
    hi: 'अगली झलक',
    es: 'Siguiente',
    en: 'Next Insight',
  });

  const showAllLabel = t(lang, {
    th: 'แสดงทั้งหมด',
    ja: 'すべて表示',
    ko: '모두 보기',
    zh: '展開全部',
    vi: 'Hiện tất cả',
    hi: 'सभी देखें',
    es: 'Ver todo',
    en: 'Show All',
  });

  const stepModeLabel = t(lang, {
    th: 'อ่านทีละการ์ด',
    ja: '1枚ずつ読む',
    ko: '한 장씩 보기',
    zh: '逐卡閱讀',
    vi: 'Đọc từng thẻ',
    hi: 'एक-एक कार्ड',
    es: 'Paso a paso',
    en: 'Step-by-step',
  });

  return (
    <div className="space-y-3">
      {/* MOBILE (< md): Bite-sized Step-by-Step Card Mode or Expanded Stack */}
      <div className="md:hidden space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`text-[11px] font-mono-tabular font-bold shrink-0 ${
                darkOnly ? 'text-[#E8C97E]' : 'text-[#8A6D3B] dark:text-[#E8C97E]'
              }`}
            >
              {showAllMobile ? `${items.length}/${items.length}` : `${safeIdx + 1}/${items.length}`}
            </span>
            <span
              className={`text-[13px] font-semibold whitespace-normal leading-snug ${
                darkOnly ? 'text-[#E5DDD0]' : 'text-[#4E5366] dark:text-[#C5BEB2]'
              }`}
            >
              {showAllMobile
                ? t(lang, {
                    th: 'แสดงครบทุกหัวข้อแล้ว',
                    ja: 'すべての項目を表示中',
                    ko: '모든 항목 표시 중',
                    zh: '已展開所有內容',
                    vi: 'Đang hiển thị tất cả',
                    hi: 'सभी भाग खुले हैं',
                    es: 'Mostrando todo',
                    en: 'All insights expanded',
                  })
                : activeItem.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowAllMobile((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              darkOnly
                ? 'border-white/15 text-[#E5DDD0] hover:bg-white/10'
                : 'border-black/12 dark:border-white/14 text-[#4E5366] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/60'
            }`}
          >
            <Layers className="w-3 h-3 shrink-0" />
            <span>{showAllMobile ? stepModeLabel : showAllLabel}</span>
          </button>
        </div>

        {showAllMobile ? (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id}>{item.content}</div>
            ))}
          </div>
        ) : (
          <>
            <div>{activeItem.content}</div>

            {/* Step controls + clickable dot progress */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className={`inline-flex items-center gap-1 px-3 min-h-[42px] rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-35 ${
                  darkOnly
                    ? 'border-white/15 text-[#E5DDD0] hover:bg-white/10'
                    : 'border-black/12 dark:border-white/14 text-[#4E5366] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/60'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                <span>{prevLabel}</span>
              </button>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                {items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={-1}
                    onClick={() => setStepIdx(idx)}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      idx === safeIdx
                        ? 'w-5 bg-[#B88A3B] dark:bg-[#D4AF6A]'
                        : 'w-1.5 bg-black/20 dark:bg-white/25'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                disabled={safeIdx >= items.length - 1}
                onClick={() => setStepIdx((i) => Math.min(items.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-3.5 min-h-[42px] rounded-xl bg-[#181A22] dark:bg-[#D4AF6A] text-[#FAF6EE] dark:text-[#0E111D] text-xs font-bold whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-35"
              >
                <span>{nextLabel}</span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* DESKTOP (md+): Full spacious grid */}
      <div className={`hidden md:grid grid-cols-1 ${desktopGridClass} gap-3.5`}>
        {items.map((item) => (
          <div key={`d_${item.id}`}>{item.content}</div>
        ))}
      </div>
    </div>
  );
};

interface CollapsibleInsightSectionProps {
  title: string;
  preview?: string;
  lang: Language;
  children: React.ReactNode;
  className?: string;
  darkOnly?: boolean;
  /** When true, also starts collapsed on desktop behind the "Go Deeper" toggle */
  collapseOnDesktop?: boolean;
}

/**
 * Evocative "Go Deeper" disclosure:
 * - Collapsed by default on mobile (< md), and optionally on desktop too,
 *   keeping primary visual cues and punchy reflections clean above the fold.
 */
export const CollapsibleInsightSection: React.FC<CollapsibleInsightSectionProps> = ({
  title,
  preview,
  lang,
  children,
  className = '',
  darkOnly = false,
  collapseOnDesktop = false,
}) => {
  const [open, setOpen] = useState(false);

  const goDeeperLabel = t(lang, {
    th: 'เจาะลึกลงไป',
    ja: 'さらに深く',
    ko: '더 깊이 보기',
    zh: '深入探索',
    vi: 'Khám phá sâu hơn',
    hi: 'और गहराई से',
    es: 'Profundizar',
    en: 'Go Deeper',
  });

  const hideLabel = t(lang, {
    th: 'ซ่อนไว้',
    ja: '閉じる',
    ko: '접기',
    zh: '收合',
    vi: 'Thu gọn',
    hi: 'छुपाएँ',
    es: 'Ocultar',
    en: 'Less',
  });

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`${collapseOnDesktop ? 'flex' : 'flex md:hidden'} w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border items-center justify-between gap-3 text-left transition-colors ${
          darkOnly
            ? 'bg-white/[0.03] border-white/10 text-[#FAF6EE] hover:border-[#D4AF6A]/40'
            : 'bg-black/[0.03] dark:bg-white/[0.03] border-black/8 dark:border-white/10 text-[#141210] dark:text-[#FAF6EE] hover:border-[#D4AF6A]/45'
        }`}
      >
        <div className="min-w-0 flex-1 flex items-center gap-2">
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#D4AF6A] shrink-0 opacity-80"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold tracking-wide text-[#8A6D3B] dark:text-[#E8C97E] whitespace-normal leading-snug">
              {title}
            </div>
            {!open && preview && (
              <p
                className={`text-xs whitespace-normal leading-snug mt-0.5 ${
                  darkOnly ? 'text-[#B5AEA1]' : 'text-[#5A5F72] dark:text-[#9C968A]'
                }`}
              >
                {preview}
              </p>
            )}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A6D3B] dark:text-[#D4AF6A] shrink-0 whitespace-nowrap">
          <span>{open ? hideLabel : goDeeperLabel}</span>
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </span>
      </button>

      <div className={`${open ? 'block mt-2.5' : 'hidden'} ${collapseOnDesktop ? '' : 'md:block'}`}>
        {children}
      </div>
    </div>
  );
};
