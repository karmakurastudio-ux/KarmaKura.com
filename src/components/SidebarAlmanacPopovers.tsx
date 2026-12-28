import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Droplets,
  LocateFixed,
  Plus,
  RefreshCw,
  Thermometer,
  Trash2,
  X,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { getLanguageDirection, t } from '../lib/i18n';
import {
  CalendarEventItem,
  formatDateKey,
  getEventsForMonth,
  getUpcomingCalendarEvents,
  getWeekdayBlessing,
} from '../lib/occasionEngine';
import {
  LocalWeatherData,
  fetchExactGpsWeather,
  fetchInitialLocalWeather,
} from '../lib/weatherService';
import { WeatherMoodIcon } from './DailyAlmanacModal';

const PERSONAL_EVENTS_KEY = 'karmakura.calendar.events.v1';

const LOCALE_MAP: Record<Language, string> = {
  th: 'th-TH',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-TW',
  vi: 'vi-VN',
  hi: 'hi-IN',
  es: 'es-ES',
  en: 'en-US',
};

export interface PersonalEventStored {
  id: string;
  dateKey: string;
  title: string;
}

export function loadPersonalCalendarEvents(): PersonalEventStored[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PERSONAL_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PersonalEventStored =>
        item &&
        typeof item.id === 'string' &&
        typeof item.dateKey === 'string' &&
        typeof item.title === 'string'
    );
  } catch {
    return [];
  }
}

function savePersonalCalendarEvents(items: PersonalEventStored[]): void {
  try {
    window.localStorage.setItem(PERSONAL_EVENTS_KEY, JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

function parseDateKeyLocal(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Formats a date compactly without year: e.g. "Mon, Dec 28" */
export function formatCompactShortDate(date: Date, lang: Language): string {
  const locale = LOCALE_MAP[lang];
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toDateString().slice(0, 10);
  }
}

/** Formats YYYY-MM-DD as DD.MM.YY (e.g. 2026-12-31 -> 31.12.26) */
export function formatDotDateShort(dateKey: string): string {
  const [y, m, d] = dateKey.split('-');
  if (!y || !m || !d) return dateKey;
  return `${d.padStart(2, '0')}.${m.padStart(2, '0')}.${y.slice(-2)}`;
}

/** Shortens known event names into crisp pill-ready tags (e.g. "New Year's Eve" -> "NYE") */
function compactEventTag(ev: CalendarEventItem, lang: Language): string {
  const id = ev.id;
  if (id.endsWith('-12-31')) {
    return t(lang, {
      th: 'สิ้นปี',
      ja: '大晦日',
      ko: '섣달그믐',
      zh: '跨年',
      vi: 'Giao thừa',
      hi: 'नववर्ष पूर्व',
      es: 'Nochevieja',
      en: 'NYE',
    });
  }
  if (id.endsWith('-1-1')) {
    return t(lang, {
      th: 'ปีใหม่',
      ja: '元日',
      ko: '신정',
      zh: '元旦',
      vi: 'Tết DL',
      hi: 'नववर्ष',
      es: 'Año Nuevo',
      en: 'New Year',
    });
  }
  if (id.endsWith('-12-25')) {
    return t(lang, {
      th: 'คริสต์มาส',
      ja: 'Xmas',
      ko: '성탄절',
      zh: '聖誕',
      vi: 'Giáng sinh',
      hi: 'क्रिसमस',
      es: 'Navidad',
      en: 'Xmas',
    });
  }
  if (id.endsWith('-12-24')) {
    return t(lang, {
      th: 'คริสต์มาสอีฟ',
      ja: 'イブ',
      ko: '성탄이브',
      zh: '平安夜',
      vi: 'Đêm Noel',
      hi: 'क्रिसमस ईव',
      es: 'Nochebuena',
      en: 'Xmas Eve',
    });
  }
  if (id.endsWith('-2-14')) {
    return t(lang, {
      th: 'วาเลนไทน์',
      ja: 'バレンタイン',
      ko: '발렌타인',
      zh: '情人節',
      vi: 'Valentine',
      hi: 'वैलेंटाइन',
      es: 'San Valentín',
      en: 'Valentine',
    });
  }
  if (ev.kind === 'birthday') {
    return t(lang, {
      th: 'วันเกิด',
      ja: '誕生日',
      ko: '생일',
      zh: '生日',
      vi: 'Sinh nhật',
      hi: 'जन्मदिन',
      es: 'Cumple',
      en: 'B-Day',
    });
  }
  const clean = ev.title.trim();
  return clean.length > 11 ? `${clean.slice(0, 10)}…` : clean;
}

export interface NextEventBadgeInfo {
  event: CalendarEventItem;
  label: string;
  dateKey: string;
}

export function getNextCompactEventBadge(
  now: Date,
  lang: Language,
  profile: UserProfile
): NextEventBadgeInfo | null {
  const built = getUpcomingCalendarEvents(now, 90, lang, profile);
  const todayKey = formatDateKey(now);
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 90);
  const endKey = formatDateKey(endDate);
  const personal = loadPersonalCalendarEvents()
    .filter((item) => item.dateKey >= todayKey && item.dateKey <= endKey)
    .map<CalendarEventItem>((item) => ({
      id: item.id,
      dateKey: item.dateKey,
      kind: 'personal',
      title: item.title,
    }));

  const combined = [...built, ...personal].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  // Prefer the soonest holiday, birthday, or personal event over moon phase if within 14 days
  const priority =
    combined.find((ev) => ev.kind !== 'moon') || combined[0] || null;
  if (!priority) return null;

  return {
    event: priority,
    label: `${compactEventTag(priority, lang)} · ${formatDotDateShort(priority.dateKey)}`,
    dateKey: priority.dateKey,
  };
}

function computeSidePopoverStyle(
  anchorRect: DOMRect | null,
  panelWidth: number,
  estimatedHeight: number
): React.CSSProperties {
  if (typeof window === 'undefined') return {};
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 10;

  if (!anchorRect) {
    return {
      top: 72,
      right: 288,
      width: panelWidth,
    };
  }

  // Place neatly to the left of the right sidebar, clamped inside viewport
  let left = anchorRect.left - panelWidth - gap;
  if (left < 12) {
    left = Math.max(12, vw - panelWidth - 16);
  }
  let top = anchorRect.top;
  if (top + estimatedHeight > vh - 64) {
    top = Math.max(16, vh - estimatedHeight - 64);
  }
  return {
    top: Math.round(top),
    left: Math.round(left),
    width: panelWidth,
  };
}

function usePopoverDismiss(
  open: boolean,
  onClose: () => void,
  panelRef: React.RefObject<HTMLDivElement | null>,
  anchorRef?: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef?.current?.contains(target)) return;
      onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [open, onClose, panelRef, anchorRef]);
}

/* ============================================================================
 * 1. COMPACT CALENDAR SIDE POPOVER (Month Grid + Selected Day + Upcoming)
 * ========================================================================== */

interface SidebarCalendarPopoverProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  profile: UserProfile;
  initialDateKey?: string | null;
  anchorRef: React.RefObject<HTMLElement | null>;
  onEventsMutated?: () => void;
}

export const SidebarCalendarPopover: React.FC<SidebarCalendarPopoverProps> = ({
  open,
  onClose,
  lang,
  profile,
  initialDateKey,
  anchorRef,
  onEventsMutated,
}) => {
  const dir = getLanguageDirection(lang);
  const locale = LOCALE_MAP[lang];
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [now] = useState<Date>(() => new Date());
  const todayKey = useMemo(() => formatDateKey(now), [now]);

  const [viewYear, setViewYear] = useState<number>(() => now.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => now.getMonth());
  const [selectedKey, setSelectedKey] = useState<string>(() => todayKey);
  const [personalEvents, setPersonalEvents] = useState<PersonalEventStored[]>(() =>
    loadPersonalCalendarEvents()
  );
  const [addingEvent, setAddingEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');

  // Jump to initialDateKey whenever popover opens (e.g. clicking "NYE · 31.12.26" selects Dec 31)
  useEffect(() => {
    if (!open) return;
    setPersonalEvents(loadPersonalCalendarEvents());
    const targetKey = initialDateKey || formatDateKey(new Date());
    const d = parseDateKeyLocal(targetKey);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedKey(targetKey);
    setAddingEvent(false);
    setNewEventTitle('');
  }, [open, initialDateKey]);

  usePopoverDismiss(open, onClose, panelRef, anchorRef);

  const monthEvents = useMemo<CalendarEventItem[]>(() => {
    const built = getEventsForMonth(viewYear, viewMonth, lang, profile);
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    const custom = personalEvents
      .filter((item) => item.dateKey.startsWith(monthPrefix))
      .map<CalendarEventItem>((item) => ({
        id: item.id,
        dateKey: item.dateKey,
        kind: 'personal',
        title: item.title,
      }));
    return [...built, ...custom].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  }, [viewYear, viewMonth, lang, profile, personalEvents]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    for (const ev of monthEvents) {
      const list = map.get(ev.dateKey);
      if (list) list.push(ev);
      else map.set(ev.dateKey, [ev]);
    }
    return map;
  }, [monthEvents]);

  const upcomingEvents = useMemo<CalendarEventItem[]>(() => {
    const built = getUpcomingCalendarEvents(now, 65, lang, profile);
    const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 65);
    const endKey = formatDateKey(endDate);
    const custom = personalEvents
      .filter((item) => item.dateKey >= todayKey && item.dateKey <= endKey)
      .map<CalendarEventItem>((item) => ({
        id: item.id,
        dateKey: item.dateKey,
        kind: 'personal',
        title: item.title,
      }));
    return [...built, ...custom]
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(0, 4);
  }, [now, todayKey, lang, profile, personalEvents]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const weekdayHeaders = useMemo(() => {
    const base = new Date(2026, 0, 4); // Sunday
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      try {
        return new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(d);
      } catch {
        return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][i];
      }
    });
  }, [locale]);

  const selectedDateObj = useMemo(() => parseDateKeyLocal(selectedKey), [selectedKey]);
  const selectedDayEvents = useMemo(() => {
    const isSameMonth =
      selectedDateObj.getFullYear() === viewYear && selectedDateObj.getMonth() === viewMonth;
    if (isSameMonth) return eventsByDate.get(selectedKey) || [];
    const built = getEventsForMonth(
      selectedDateObj.getFullYear(),
      selectedDateObj.getMonth(),
      lang,
      profile
    ).filter((ev) => ev.dateKey === selectedKey);
    const custom = personalEvents
      .filter((ev) => ev.dateKey === selectedKey)
      .map<CalendarEventItem>((ev) => ({
        id: ev.id,
        dateKey: ev.dateKey,
        kind: 'personal',
        title: ev.title,
      }));
    return [...built, ...custom];
  }, [selectedDateObj, selectedKey, viewYear, viewMonth, eventsByDate, lang, profile, personalEvents]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const tDate = new Date();
    setViewYear(tDate.getFullYear());
    setViewMonth(tDate.getMonth());
    setSelectedKey(formatDateKey(tDate));
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEventTitle.trim();
    if (!trimmed) return;
    const item: PersonalEventStored = {
      id: `per-${Date.now()}`,
      dateKey: selectedKey,
      title: trimmed.slice(0, 64),
    };
    const next = [...personalEvents, item];
    setPersonalEvents(next);
    savePersonalCalendarEvents(next);
    setNewEventTitle('');
    setAddingEvent(false);
    onEventsMutated?.();
  };

  const handleDeletePersonalEvent = (id: string) => {
    const next = personalEvents.filter((item) => item.id !== id);
    setPersonalEvents(next);
    savePersonalCalendarEvents(next);
    onEventsMutated?.();
  };

  const monthHeading = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
        new Date(viewYear, viewMonth, 1)
      );
    } catch {
      return `${viewYear}-${viewMonth + 1}`;
    }
  }, [locale, viewYear, viewMonth]);

  const selectedDateLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }).format(selectedDateObj);
    } catch {
      return selectedKey;
    }
  }, [locale, selectedDateObj, selectedKey]);

  const eventDotClass = (kind: CalendarEventItem['kind']) => {
    if (kind === 'holiday' || kind === 'birthday') return 'bg-[#E8C574]';
    if (kind === 'moon') return 'bg-[#A6C4FF]';
    return 'bg-[#6EE7B7]';
  };

  if (!open || typeof document === 'undefined') return null;

  const anchorRect = anchorRef.current?.getBoundingClientRect() || null;
  const style = computeSidePopoverStyle(anchorRect, 304, 460);

  return createPortal(
    <div
      ref={panelRef}
      dir={dir}
      role="dialog"
      aria-label={t(lang, {
        th: 'ปฏิทินและวันสำคัญ',
        ja: 'カレンダーと予定',
        ko: '달력 및 일정',
        zh: '日曆與節日',
        vi: 'Lịch & sự kiện',
        hi: 'कैलेंडर और कार्यक्रम',
        es: 'Calendario y eventos',
        en: 'Calendar and upcoming events',
      })}
      style={style}
      className="fixed z-[92] rounded-[22px] liquid-glass-sheet border border-[#C9A25E]/28 bg-[#15110E]/96 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.75)] text-[#F3ECE0] overflow-hidden"
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <CalendarDays className="w-3.5 h-3.5 text-[#C9A25E] shrink-0" />
          <span className="text-[13px] font-semibold text-[#F3ECE0] truncate">
            {monthHeading}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleJumpToday}
            className="px-2 py-1 rounded-lg text-[10.5px] font-medium bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-[#EAD5A7] transition-colors"
          >
            {t(lang, {
              th: 'วันนี้',
              ja: '今日',
              ko: '오늘',
              zh: '今天',
              vi: 'Hôm nay',
              hi: 'आज',
              es: 'Hoy',
              en: 'Today',
            })}
          </button>
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="w-6 h-6 rounded-lg inline-flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] text-white/75 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="w-6 h-6 rounded-lg inline-flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] text-white/75 hover:text-white transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="w-6 h-6 rounded-lg inline-flex items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.1] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Month Grid */}
      <div className="p-3 space-y-2.5">
        <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-white/45">
          {weekdayHeaders.map((w, idx) => (
            <div key={idx} className="py-0.5">
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {calendarCells.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} className="h-8" />;
            const key = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(
              day
            ).padStart(2, '0')}`;
            const dayEvents = eventsByDate.get(key) || [];
            const isToday = key === todayKey;
            const isSelected = key === selectedKey;
            const uniqueKinds = Array.from(new Set(dayEvents.map((e) => e.kind)));

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                className={`relative h-8 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-mono-tabular transition-colors ${
                  isSelected
                    ? 'bg-[#C9A25E]/25 text-[#FFF4DC] ring-1 ring-inset ring-[#C9A25E]/70 font-semibold'
                    : isToday
                    ? 'bg-[#8E3B2E]/35 text-white ring-1 ring-inset ring-[#E07C6E]/55 font-semibold'
                    : 'hover:bg-white/[0.08] text-white/80'
                }`}
              >
                <span className="leading-none">{day}</span>
                {uniqueKinds.length > 0 && (
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {uniqueKinds.slice(0, 3).map((kind) => (
                      <span
                        key={kind}
                        className={`w-1 h-1 rounded-full ${eventDotClass(kind)}`}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Date Events */}
        <div className="pt-2.5 border-t border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-semibold text-[#EAD5A7] truncate">
              {selectedDateLabel} ·{' '}
              <span className="font-mono-tabular text-white/60 font-normal">
                {formatDotDateShort(selectedKey)}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setAddingEvent((v) => !v)}
              aria-label="Add note"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-white/80 shrink-0"
            >
              <Plus className="w-3 h-3" />
              <span>
                {t(lang, {
                  th: 'เพิ่ม',
                  ja: '追加',
                  ko: '추가',
                  zh: '新增',
                  vi: 'Thêm',
                  hi: 'जोड़ें',
                  es: 'Añadir',
                  en: 'Add',
                })}
              </span>
            </button>
          </div>

          {addingEvent && (
            <form onSubmit={handleAddEvent} className="flex items-center gap-1.5">
              <input
                type="text"
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                maxLength={64}
                autoFocus
                placeholder={t(lang, {
                  th: 'ชื่อกิจกรรม...',
                  ja: '予定を入力...',
                  ko: '일정 입력...',
                  zh: '活動名稱...',
                  vi: 'Tên sự kiện...',
                  hi: 'कार्यक्रम लिखें...',
                  es: 'Nuevo evento...',
                  en: 'Event title...',
                })}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white/[0.06] border border-white/[0.14] text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#C9A25E]/65"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#C9A25E] text-[#14100C] shrink-0"
              >
                {t(lang, { th: 'บันทึก', ja: '保存', ko: '저장', zh: '儲存', vi: 'Lưu', hi: 'सहेजें', es: 'Guardar', en: 'Save' })}
              </button>
            </form>
          )}

          {selectedDayEvents.length > 0 ? (
            <div className="space-y-1.5">
              {selectedDayEvents.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${eventDotClass(ev.kind)}`}
                      aria-hidden="true"
                    />
                    <span className="text-[#F3ECE0] font-medium truncate">{ev.title}</span>
                  </span>
                  {ev.kind === 'personal' && (
                    <button
                      type="button"
                      onClick={() => handleDeletePersonalEvent(ev.id)}
                      aria-label="Delete event"
                      className="p-1 rounded text-white/45 hover:text-[#FCA5A5] shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-white/55 leading-snug line-clamp-2">
              {getWeekdayBlessing(selectedDateObj, lang)}
            </p>
          )}
        </div>

        {/* Compact Upcoming Events */}
        {upcomingEvents.length > 0 && (
          <div className="pt-2 border-t border-white/[0.08] space-y-1">
            <div className="text-[10px] font-medium text-white/45">
              {t(lang, {
                th: 'กำลังจะถึง',
                ja: '今後の予定',
                ko: '다가오는 일정',
                zh: '即將到來',
                vi: 'Sắp tới',
                hi: 'आगामी',
                es: 'Próximos',
                en: 'Upcoming',
              })}
            </div>
            <div className="space-y-0.5">
              {upcomingEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    const d = parseDateKeyLocal(ev.dateKey);
                    setViewYear(d.getFullYear());
                    setViewMonth(d.getMonth());
                    setSelectedKey(ev.dateKey);
                  }}
                  className="w-full py-1 px-1.5 rounded-lg hover:bg-white/[0.06] flex items-center justify-between gap-2 text-left transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${eventDotClass(ev.kind)}`}
                      aria-hidden="true"
                    />
                    <span className="text-[11.5px] text-white/85 truncate">{ev.title}</span>
                  </span>
                  <span className="text-[10.5px] font-mono-tabular text-[#EAD5A7]/70 shrink-0">
                    {formatDotDateShort(ev.dateKey)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

/* ============================================================================
 * 2. COMPACT WEATHER FORECAST POPOVER (Temp, High/Low, Humidity + 7-Day Strip)
 * ========================================================================== */

interface SidebarWeatherPopoverProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  regionLabel: string;
  weather: LocalWeatherData | null;
  onWeatherChange: (next: LocalWeatherData | null) => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}

export const SidebarWeatherPopover: React.FC<SidebarWeatherPopoverProps> = ({
  open,
  onClose,
  lang,
  regionLabel,
  weather,
  onWeatherChange,
  anchorRef,
}) => {
  const dir = getLanguageDirection(lang);
  const locale = LOCALE_MAP[lang];
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);

  usePopoverDismiss(open, onClose, panelRef, anchorRef);

  useEffect(() => {
    if (!open || weather?.dailyDays?.length) return;
    let active = true;
    setBusy(true);
    fetchInitialLocalWeather(false)
      .then((res) => {
        if (active && res) onWeatherChange(res);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [open, weather, onWeatherChange]);

  const handleRefresh = async () => {
    setBusy(true);
    try {
      const next = await fetchInitialLocalWeather(true);
      if (next) onWeatherChange(next);
    } finally {
      setBusy(false);
    }
  };

  const handleLocate = async () => {
    setBusy(true);
    try {
      const next = await fetchExactGpsWeather(lang);
      if (next) onWeatherChange(next);
    } finally {
      setBusy(false);
    }
  };

  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const formatDayShort = (dateKey: string) => {
    if (dateKey === todayKey) {
      return t(lang, {
        th: 'วันนี้',
        ja: '今日',
        ko: '오늘',
        zh: '今',
        vi: 'Nay',
        hi: 'आज',
        es: 'Hoy',
        en: 'Now',
      });
    }
    const d = parseDateKeyLocal(dateKey);
    try {
      return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d).slice(0, 3);
    } catch {
      return dateKey.slice(8);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  const anchorRect = anchorRef.current?.getBoundingClientRect() || null;
  const style = computeSidePopoverStyle(anchorRect, 296, 260);
  const locationName = weather?.city || regionLabel || '';

  return createPortal(
    <div
      ref={panelRef}
      dir={dir}
      role="dialog"
      aria-label={t(lang, {
        th: 'พยากรณ์อากาศ',
        ja: '天気予報',
        ko: '날씨 예보',
        zh: '天氣預報',
        vi: 'Dự báo thời tiết',
        hi: 'मौसम पूर्वानुमान',
        es: 'Pronóstico del tiempo',
        en: 'Weather forecast',
      })}
      style={style}
      className="fixed z-[92] rounded-[22px] liquid-glass-sheet border border-[#C9A25E]/28 bg-[#15110E]/96 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.75)] text-[#F3ECE0] overflow-hidden"
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <WeatherMoodIcon
            mood={weather?.mood}
            isNight={weather?.isNight}
            className="w-3.5 h-3.5 shrink-0"
          />
          <span className="text-[12.5px] font-semibold text-[#F3ECE0] truncate">
            {locationName ||
              t(lang, {
                th: 'สภาพอากาศ',
                ja: '天気',
                ko: '날씨',
                zh: '當地天氣',
                vi: 'Thời tiết',
                hi: 'मौसम',
                es: 'Clima',
                en: 'Weather',
              })}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleLocate}
            disabled={busy}
            aria-label="Use my location"
            title="Use my location"
            className="w-6 h-6 rounded-lg inline-flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] text-white/70 hover:text-white disabled:opacity-50 transition-colors"
          >
            <LocateFixed className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={busy}
            aria-label="Refresh weather"
            title="Refresh weather"
            className="w-6 h-6 rounded-lg inline-flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] text-white/70 hover:text-white disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close forecast"
            className="w-6 h-6 rounded-lg inline-flex items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.1] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Essential Metrics: Current Temp + High/Low + Humidity */}
      <div className="p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold tracking-[-0.03em] font-mono-tabular leading-none text-white">
                {typeof weather?.tempC === 'number' ? `${weather.tempC}°` : '--°'}
              </span>
              <span className="text-xs font-medium text-white/50">C</span>
            </div>
            <p className="text-xs text-white/70 mt-1 truncate">
              {weather?.conditionLabel?.[lang] ??
                t(lang, {
                  th: 'กำลังโหลด...',
                  ja: '読み込み中...',
                  ko: '불러오는 중...',
                  zh: '載入中...',
                  vi: 'Đang tải...',
                  hi: 'लोड हो रहा है...',
                  es: 'Cargando...',
                  en: 'Updating...',
                })}
            </p>
          </div>

          <div className="flex items-center gap-3.5 text-xs shrink-0">
            <div className="text-right space-y-0.5">
              <span className="inline-flex items-center justify-end gap-1 text-[10.5px] text-white/50">
                <Thermometer className="w-3 h-3 text-[#C9A25E]" />
                {t(lang, { th: 'สูง/ต่ำ', ja: '高/低', ko: '최고/최저', zh: '高低', vi: 'Cao/Thấp', hi: 'उच्च/न्यून', es: 'Máx/Mín', en: 'H / L' })}
              </span>
              <div className="font-mono-tabular font-semibold text-white/90">
                {typeof weather?.highC === 'number' && typeof weather?.lowC === 'number'
                  ? `${weather.highC}° / ${weather.lowC}°`
                  : '--'}
              </div>
            </div>

            <div className="h-7 w-px bg-white/[0.08]" aria-hidden="true" />

            <div className="text-right space-y-0.5">
              <span className="inline-flex items-center justify-end gap-1 text-[10.5px] text-white/50">
                <Droplets className="w-3 h-3 text-[#9BC8FF]" />
                {t(lang, { th: 'ความชื้น', ja: '湿度', ko: '습도', zh: '濕度', vi: 'Độ ẩm', hi: 'नमी', es: 'Humedad', en: 'Humidity' })}
              </span>
              <div className="font-mono-tabular font-semibold text-white/90">
                {typeof weather?.humidity === 'number' ? `${weather.humidity}%` : '--'}
              </div>
            </div>
          </div>
        </div>

        {/* Compact 7-Day Horizontal Strip */}
        <div className="pt-2.5 border-t border-white/[0.08]">
          {weather?.dailyDays?.length ? (
            <div className="grid grid-cols-7 gap-1 text-center">
              {weather.dailyDays.slice(0, 7).map((day) => {
                const isToday = day.dateKey === todayKey;
                return (
                  <div
                    key={day.dateKey}
                    className={`py-1.5 px-0.5 rounded-xl flex flex-col items-center gap-1 ${
                      isToday
                        ? 'bg-[#C9A25E]/16 ring-1 ring-inset ring-[#C9A25E]/35'
                        : 'bg-white/[0.025]'
                    }`}
                  >
                    <span
                      className={`text-[10px] leading-none truncate max-w-full ${
                        isToday ? 'text-[#EAD5A7] font-semibold' : 'text-white/55'
                      }`}
                    >
                      {formatDayShort(day.dateKey)}
                    </span>
                    <WeatherMoodIcon mood={day.mood} className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-[11px] font-mono-tabular font-semibold text-white/95 leading-none">
                      {day.highC}°
                    </span>
                    <span className="text-[10px] font-mono-tabular text-white/45 leading-none">
                      {day.lowC}°
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[11px] text-white/50 text-center py-2">
              {t(lang, {
                th: 'ยังไม่มีพยากรณ์ 7 วัน',
                ja: '7日間の予報は取得できません',
                ko: '7일 예보를 불러오는 중입니다',
                zh: '暫無 7 天預報資料',
                vi: 'Chưa có dự báo 7 ngày',
                hi: '7-दिन का पूर्वानुमान उपलब्ध नहीं',
                es: 'Sin pronóstico de 7 días',
                en: '7-day forecast unavailable—try refreshing.',
              })}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
