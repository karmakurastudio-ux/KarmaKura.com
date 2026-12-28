import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Language } from '../types';
import { t } from '../lib/i18n';

const MIN_YEAR = 1920;
const ITEM_HEIGHT = 36;
const VISIBLE_RADIUS = 1; // 1 item above + 1 center + 1 item below = 3 clean rows

const SHORT_MONTHS: Record<Language, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
  ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  ko: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8月', '9月', '10月', '11月', '12月'],
  zh: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  vi: ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'],
  hi: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नवं', 'दिस'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
};

export function getDaysInMonth(year: number, month1To12: number): number {
  return new Date(year, month1To12, 0).getDate();
}

export function getSmartDefaultDob(): string {
  const year = new Date().getFullYear() - 25;
  return `${year}-06-15`;
}

function parseDobParts(value: string): { year: number; month: number; day: number } {
  const defaultYear = new Date().getFullYear() - 25;
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec((value || '').trim());
  if (!match) {
    return { year: defaultYear, month: 6, day: 15 };
  }
  const currentYear = new Date().getFullYear();
  const parsedYear = Math.min(currentYear, Math.max(MIN_YEAR, Number(match[1]) || defaultYear));
  const parsedMonth = Math.min(12, Math.max(1, Number(match[2]) || 6));
  const maxDay = getDaysInMonth(parsedYear, parsedMonth);
  const parsedDay = Math.min(maxDay, Math.max(1, Number(match[3]) || 15));
  return { year: parsedYear, month: parsedMonth, day: parsedDay };
}

function formatDobIso(year: number, month: number, day: number): string {
  const maxDay = getDaysInMonth(year, month);
  const safeDay = Math.min(maxDay, Math.max(1, day));
  const mm = String(month).padStart(2, '0');
  const dd = String(safeDay).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

interface WheelColumnProps<T extends string | number> {
  id: string;
  label: string;
  items: readonly T[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  formatItem?: (item: T) => string;
  itemHeight?: number;
}

/**
 * True iOS-style 3D cylindrical drum/wheel picker column.
 * Supports mouse wheel, click-drag, touch swipe momentum snap, keyboard arrows,
 * tap-to-jump on neighboring rows, and smooth perspective rotation.
 */
function WheelColumn<T extends string | number>({
  id,
  label,
  items,
  selectedIndex,
  onSelectIndex,
  formatItem,
  itemHeight = ITEM_HEIGHT,
}: WheelColumnProps<T>) {
  const maxIndex = Math.max(0, items.length - 1);
  const [floatIndex, setFloatIndex] = useState<number>(selectedIndex);
  const [isDragging, setIsDragging] = useState(false);

  const floatRef = useRef<number>(selectedIndex);
  const pointerRef = useRef<{
    active: boolean;
    pointerId: number;
    startY: number;
    startFloat: number;
    lastY: number;
    lastTime: number;
    velocity: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startY: 0,
    startFloat: 0,
    lastY: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });
  const snapRafRef = useRef<number | null>(null);
  const wheelAccumRef = useRef<number>(0);
  const wheelTimerRef = useRef<number | null>(null);

  const stopSnap = useCallback(() => {
    if (snapRafRef.current !== null) {
      window.cancelAnimationFrame(snapRafRef.current);
      snapRafRef.current = null;
    }
  }, []);

  const animateToIndex = useCallback(
    (targetIdx: number) => {
      stopSnap();
      const clamped = Math.max(0, Math.min(maxIndex, targetIdx));
      const start = floatRef.current;
      const delta = clamped - start;
      if (Math.abs(delta) < 0.004) {
        floatRef.current = clamped;
        setFloatIndex(clamped);
        return;
      }
      const startTime = performance.now();
      const duration = Math.min(240, Math.max(110, Math.abs(delta) * 55));

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const next = start + delta * eased;
        floatRef.current = next;
        setFloatIndex(next);
        if (progress < 1) {
          snapRafRef.current = window.requestAnimationFrame(step);
        } else {
          snapRafRef.current = null;
          floatRef.current = clamped;
          setFloatIndex(clamped);
        }
      };
      snapRafRef.current = window.requestAnimationFrame(step);
    },
    [maxIndex, stopSnap]
  );

  // Sync external value changes (e.g., leap-year day clamping or preset reset)
  useEffect(() => {
    if (!pointerRef.current.active && Math.abs(floatRef.current - selectedIndex) > 0.01) {
      animateToIndex(selectedIndex);
    }
  }, [selectedIndex, animateToIndex]);

  useEffect(() => {
    return () => {
      stopSnap();
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    };
  }, [stopSnap]);

  const commitIndex = useCallback(
    (rawIdx: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, Math.round(rawIdx)));
      animateToIndex(clamped);
      if (clamped !== selectedIndex) {
        onSelectIndex(clamped);
      }
    },
    [maxIndex, selectedIndex, onSelectIndex, animateToIndex]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    stopSnap();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      startFloat: floatRef.current,
      lastY: e.clientY,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerRef.current;
    if (!p.active || p.pointerId !== e.pointerId) return;
    const dy = e.clientY - p.startY;
    if (Math.abs(dy) > 4) p.moved = true;

    const now = performance.now();
    const dt = Math.max(8, now - p.lastTime);
    p.velocity = (p.lastY - e.clientY) / dt; // rows-direction px/ms
    p.lastY = e.clientY;
    p.lastTime = now;

    // Gentle rubber-band overscroll past ends
    const rawNext = p.startFloat - dy / itemHeight;
    const clamped =
      rawNext < 0
        ? rawNext * 0.25
        : rawNext > maxIndex
          ? maxIndex + (rawNext - maxIndex) * 0.25
          : rawNext;
    floatRef.current = clamped;
    setFloatIndex(clamped);

    const liveIdx = Math.max(0, Math.min(maxIndex, Math.round(clamped)));
    if (liveIdx !== selectedIndex) {
      onSelectIndex(liveIdx);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerRef.current;
    if (!p.active || p.pointerId !== e.pointerId) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    p.active = false;
    setIsDragging(false);

    if (!p.moved) {
      // Tap directly on an upper or lower visible row to spin smoothly to it
      const rect = e.currentTarget.getBoundingClientRect();
      const offsetY = e.clientY - (rect.top + rect.height / 2);
      const stepDelta = Math.round(offsetY / itemHeight);
      if (stepDelta !== 0) {
        commitIndex(selectedIndex + stepDelta);
      }
      return;
    }

    // Apply subtle iOS momentum coast before snapping to center detent
    const momentumRows = Math.max(-5, Math.min(5, p.velocity * 4.2));
    commitIndex(floatRef.current + momentumRows);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    stopSnap();

    wheelAccumRef.current += e.deltaY;
    const threshold = 24;
    if (Math.abs(wheelAccumRef.current) >= threshold) {
      const steps = Math.trunc(wheelAccumRef.current / threshold);
      wheelAccumRef.current -= steps * threshold;
      const next = Math.max(0, Math.min(maxIndex, Math.round(floatRef.current) + steps));
      floatRef.current = next;
      setFloatIndex(next);
      if (next !== selectedIndex) onSelectIndex(next);
    } else {
      const peek = Math.max(
        -0.3,
        Math.min(maxIndex + 0.3, floatRef.current + e.deltaY * 0.008)
      );
      floatRef.current = peek;
      setFloatIndex(peek);
    }

    if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(() => {
      wheelAccumRef.current = 0;
      commitIndex(floatRef.current);
    }, 90);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      commitIndex(selectedIndex - 1);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      commitIndex(selectedIndex + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitIndex(maxIndex);
    }
  };

  // Render strictly visible 3-row window (+1 buffer only during active drag) to prevent clipped ghost rows
  const center = Math.round(floatIndex);
  const buffer = isDragging ? 1 : 0;
  const startIdx = Math.max(0, center - (VISIBLE_RADIUS + buffer));
  const endIdx = Math.min(maxIndex, center + (VISIBLE_RADIUS + buffer));
  const visibleRows: { index: number; item: T }[] = [];
  for (let i = startIdx; i <= endIdx; i++) {
    visibleRows.push({ index: i, item: items[i] });
  }

  const containerHeight = itemHeight * (VISIBLE_RADIUS * 2 + 1);

  return (
    <div className="min-w-0 flex flex-col">
      <div
        id={id}
        role="listbox"
        tabIndex={0}
        aria-label={label}
        aria-activedescendant={`${id}-opt-${selectedIndex}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        style={{
          height: `${containerHeight}px`,
          perspective: '420px',
          touchAction: 'none',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.62) 20%, #000 35%, #000 65%, rgba(0,0,0,0.62) 80%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.62) 20%, #000 35%, #000 65%, rgba(0,0,0,0.62) 80%, transparent 100%)',
        }}
        className={`relative w-full overflow-hidden rounded-xl select-none outline-none focus-visible:ring-2 focus-visible:ring-[#C9A25E]/80 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          className="relative w-full h-full"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {visibleRows.map(({ index, item }) => {
            const rel = index - floatIndex; // 0 = center
            const absRel = Math.abs(rel);
            if (absRel > 1.45) return null;
            const rotateX = Math.max(-44, Math.min(44, -rel * 24));
            const translateY = rel * itemHeight;
            const translateZ = -absRel * absRel * 4.5;
            const scale = Math.max(0.84, 1 - absRel * 0.11);
            const opacity = absRel > 1.25 ? 0 : Math.max(0.32, 1 - absRel * 0.56);
            const isSelected = absRel < 0.45;
            const text = formatItem ? formatItem(item) : String(item);
            const isCompactRow = itemHeight < 30;

            return (
              <div
                key={`${id}-${index}`}
                id={`${id}-opt-${index}`}
                role="option"
                aria-selected={index === selectedIndex}
                style={{
                  height: `${itemHeight}px`,
                  top: '50%',
                  marginTop: `${-itemHeight / 2}px`,
                  transform: `translateY(${translateY.toFixed(1)}px) translateZ(${translateZ.toFixed(1)}px) rotateX(${rotateX.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                  opacity: Number(opacity.toFixed(3)),
                }}
                className={`absolute inset-x-0 flex items-center justify-center font-mono-tabular whitespace-nowrap pointer-events-none transition-colors duration-100 ${
                  isSelected
                    ? `${isCompactRow ? 'text-[13.5px]' : 'text-[16px] sm:text-[17px]'} font-bold text-[#141210] dark:text-[#FAF3E3] tracking-[-0.01em]`
                    : `${isCompactRow ? 'text-[11px]' : 'text-[13px] sm:text-[14px]'} font-medium text-[#6B645A] dark:text-[#A99D8E]`
                }`}
              >
                {text}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface DobThreeColumnPickerProps {
  value: string;
  lang: Language;
  onChange: (nextIsoDob: string) => void;
  idPrefix?: string;
  compact?: boolean;
}

export const DobThreeColumnPicker: React.FC<DobThreeColumnPickerProps> = ({
  value,
  lang,
  onChange,
  idPrefix = 'dob',
  compact = false,
}) => {
  const rowHeight = compact ? 26 : ITEM_HEIGHT;
  const currentYear = new Date().getFullYear();
  const { year, month, day } = useMemo(() => parseDobParts(value), [value]);
  const maxDay = useMemo(() => getDaysInMonth(year, month), [year, month]);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= MIN_YEAR; y--) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const days = useMemo(() => Array.from({ length: maxDay }, (_, i) => i + 1), [maxDay]);
  const monthLabels = SHORT_MONTHS[lang] || SHORT_MONTHS.en;

  const yearIndex = Math.max(0, years.indexOf(year));
  const monthIndex = Math.max(0, Math.min(11, month - 1));
  const dayIndex = Math.max(0, Math.min(maxDay - 1, day - 1));

  const dayLabel = t(lang, {
    th: 'วัน',
    ja: '日',
    ko: '일',
    zh: '日',
    vi: 'Ngày',
    hi: 'दिन',
    es: 'Día',
    en: 'Day',
  });
  const monthLabel = t(lang, {
    th: 'เดือน',
    ja: '月',
    ko: '월',
    zh: '月',
    vi: 'Tháng',
    hi: 'माह',
    es: 'Mes',
    en: 'Month',
  });
  const yearLabel = t(lang, {
    th: 'ปี (ค.ศ.)',
    ja: '年',
    ko: '년',
    zh: '年',
    vi: 'Năm',
    hi: 'वर्ष',
    es: 'Año',
    en: 'Year',
  });

  return (
    <div
      className={`rounded-xl ${compact ? 'p-1.5' : 'rounded-2xl p-2.5'} bg-[#FAF7F1]/85 dark:bg-[#110E0B]/85 border border-black/10 dark:border-[#C9A25E]/18 shadow-[inset_0_1px_0_rgba(234,213,167,0.08)]`}
    >
      {/* Crisp dedicated column headers above the 3-row drum */}
      <div className={`grid grid-cols-3 gap-1 ${compact ? 'mb-0.5' : 'mb-1'} px-1`}>
        <label
          htmlFor={`${idPrefix}-day`}
          className={`${compact ? 'text-[9.5px]' : 'text-[10.5px]'} font-semibold uppercase tracking-[0.12em] text-center text-[#786D5F] dark:text-[#B5A796]`}
        >
          {dayLabel}
        </label>
        <label
          htmlFor={`${idPrefix}-month`}
          className={`${compact ? 'text-[9.5px]' : 'text-[10.5px]'} font-semibold uppercase tracking-[0.12em] text-center text-[#786D5F] dark:text-[#B5A796]`}
        >
          {monthLabel}
        </label>
        <label
          htmlFor={`${idPrefix}-year`}
          className={`${compact ? 'text-[9.5px]' : 'text-[10.5px]'} font-semibold uppercase tracking-[0.12em] text-center text-[#786D5F] dark:text-[#B5A796]`}
        >
          {yearLabel}
        </label>
      </div>

      {/* Drum stage with mathematically centered selection lens */}
      <div className="relative">
        <div
          aria-hidden="true"
          style={{ height: `${rowHeight}px` }}
          className="pointer-events-none absolute inset-x-0.5 top-1/2 -translate-y-1/2 rounded-lg bg-black/[0.05] dark:bg-[#C9A25E]/[0.11] border border-[#B88A3B]/35 dark:border-[#C9A25E]/38 shadow-[inset_0_1px_0_rgba(234,213,167,0.16)]"
        />

        <div className="relative z-10 grid grid-cols-3 gap-1 w-full max-w-full min-w-0">
          <WheelColumn
            id={`${idPrefix}-day`}
            label={dayLabel}
            items={days}
            itemHeight={rowHeight}
            selectedIndex={dayIndex}
            onSelectIndex={(idx) => onChange(formatDobIso(year, month, days[idx] ?? day))}
          />

          <WheelColumn
            id={`${idPrefix}-month`}
            label={monthLabel}
            items={monthLabels}
            itemHeight={rowHeight}
            selectedIndex={monthIndex}
            onSelectIndex={(idx) => onChange(formatDobIso(year, idx + 1, day))}
          />

          <WheelColumn
            id={`${idPrefix}-year`}
            label={yearLabel}
            items={years}
            itemHeight={rowHeight}
            selectedIndex={yearIndex}
            onSelectIndex={(idx) => onChange(formatDobIso(years[idx] ?? year, month, day))}
          />
        </div>
      </div>
    </div>
  );
};
