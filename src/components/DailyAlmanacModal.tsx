import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  LocateFixed,
  Moon,
  Plus,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
  Wind,
  X,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { getLanguageDirection, t } from '../lib/i18n';
import {
  CalendarEventItem,
  formatDateKey,
  getEventsForMonth,
  getMoonPhaseLabel,
  getUpcomingCalendarEvents,
  getWeekdayBlessing,
} from '../lib/occasionEngine';
import {
  LocalWeatherData,
  WeatherMood,
  fetchExactGpsWeather,
  fetchInitialLocalWeather,
} from '../lib/weatherService';
import { setSanctuaryOverlayOpen } from '../lib/sanctuaryThemes';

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

interface PersonalEventStored {
  id: string;
  dateKey: string;
  title: string;
}

function loadPersonalEvents(): PersonalEventStored[] {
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

function savePersonalEvents(items: PersonalEventStored[]): void {
  try {
    window.localStorage.setItem(PERSONAL_EVENTS_KEY, JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

export const WeatherMoodIcon: React.FC<{
  mood?: WeatherMood;
  isNight?: boolean;
  className?: string;
}> = ({ mood = 'partly', isNight = false, className = 'w-5 h-5' }) => {
  switch (mood) {
    case 'clear':
      return isNight ? (
        <Moon className={`${className} text-[#C9D8FF]`} />
      ) : (
        <Sun className={`${className} text-[#F3DFB6]`} />
      );
    case 'partly':
      return isNight ? (
        <Cloud className={`${className} text-[#CBD5F0]`} />
      ) : (
        <CloudSun className={`${className} text-[#F3DFB6]`} />
      );
    case 'cloudy':
      return <Cloud className={`${className} text-white/75`} />;
    case 'fog':
      return <CloudFog className={`${className} text-white/70`} />;
    case 'rain':
      return <CloudRain className={`${className} text-[#9BC8FF]`} />;
    case 'snow':
      return <CloudSnow className={`${className} text-[#DCEEFF]`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-[#FFD18C]`} />;
    default:
      return <CloudSun className={`${className} text-[#F3DFB6]`} />;
  }
};

function parseDateKeyLocal(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

interface DailyAlmanacModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  profile: UserProfile;
  regionLabel: string;
  weather: LocalWeatherData | null;
  onWeatherChange: (next: LocalWeatherData | null) => void;
}

export const DailyAlmanacModal: React.FC<DailyAlmanacModalProps> = ({
  open,
  onClose,
  lang,
  profile,
  regionLabel,
  weather,
  onWeatherChange,
}) => {
  const dir = getLanguageDirection(lang);
  const locale = LOCALE_MAP[lang];
  const [now, setNow] = useState<Date>(() => new Date());
  const [viewYear, setViewYear] = useState<number>(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => new Date().getMonth());
  const [selectedKey, setSelectedKey] = useState<string>(() => formatDateKey(new Date()));
  const [personalEvents, setPersonalEvents] = useState<PersonalEventStored[]>(() =>
    typeof window !== 'undefined' ? loadPersonalEvents() : []
  );
  const [newEventTitle, setNewEventTitle] = useState('');
  const [addingEvent, setAddingEvent] = useState(false);
  const [weatherBusy, setWeatherBusy] = useState(false);

  // Sync overlay dimming state so gothic theme creatures step back cleanly
  useEffect(() => {
    setSanctuaryOverlayOpen('daily-almanac', open);
    return () => setSanctuaryOverlayOpen('daily-almanac', false);
  }, [open]);

  // Live clock while expanded + Escape key handler
  useEffect(() => {
    if (!open) return;
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const todayKey = useMemo(() => formatDateKey(now), [now]);

  // Refresh forecast when opened if missing
  useEffect(() => {
    if (!open || weather?.dailyDays?.length) return;
    let active = true;
    setWeatherBusy(true);
    fetchInitialLocalWeather(false)
      .then((res) => {
        if (active && res) onWeatherChange(res);
      })
      .finally(() => {
        if (active) setWeatherBusy(false);
      });
    return () => {
      active = false;
    };
  }, [open, weather, onWeatherChange]);

  const handleRefreshWeather = async () => {
    setWeatherBusy(true);
    try {
      const next = await fetchInitialLocalWeather(true);
      if (next) onWeatherChange(next);
    } finally {
      setWeatherBusy(false);
    }
  };

  const handleUseMyLocation = async () => {
    setWeatherBusy(true);
    try {
      const next = await fetchExactGpsWeather(lang);
      if (next) onWeatherChange(next);
    } finally {
      setWeatherBusy(false);
    }
  };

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
    savePersonalEvents(next);
    setNewEventTitle('');
    setAddingEvent(false);
  };

  const handleDeletePersonalEvent = (id: string) => {
    const next = personalEvents.filter((item) => item.id !== id);
    setPersonalEvents(next);
    savePersonalEvents(next);
  };

  // Monthly calendar grid + events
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
      .slice(0, 8);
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

  const formatMonthHeading = () => {
    try {
      return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
        new Date(viewYear, viewMonth, 1)
      );
    } catch {
      return `${viewYear}-${viewMonth + 1}`;
    }
  };

  const formatFullDate = (date: Date) => {
    try {
      return new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(date);
    } catch {
      return date.toDateString();
    }
  };

  const formatShortDay = (dateKey: string) => {
    if (dateKey === todayKey) {
      return t(lang, {
        th: 'วันนี้',
        ja: '今日',
        ko: '오늘',
        zh: '今天',
        vi: 'Hôm nay',
        hi: 'आज',
        es: 'Hoy',
        en: 'Today',
      });
    }
    const d = parseDateKeyLocal(dateKey);
    try {
      return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d);
    } catch {
      return dateKey.slice(5);
    }
  };

  const formatShortMonthDay = (dateKey: string) => {
    const d = parseDateKeyLocal(dateKey);
    try {
      return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(d);
    } catch {
      return dateKey.slice(5);
    }
  };

  const formatLiveTime = () => {
    try {
      return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(now);
    } catch {
      return now.toTimeString().slice(0, 5);
    }
  };

  const forecastBounds = useMemo(() => {
    const days = weather?.dailyDays || [];
    if (!days.length) return { min: 0, max: 30 };
    const min = Math.min(...days.map((d) => d.lowC));
    const max = Math.max(...days.map((d) => d.highC));
    return { min, max: max === min ? min + 1 : max };
  }, [weather]);

  if (!open || typeof document === 'undefined') return null;

  const eventDotClass = (kind: CalendarEventItem['kind']) => {
    if (kind === 'holiday' || kind === 'birthday') return 'bg-[#E8C574]';
    if (kind === 'moon') return 'bg-[#A6C4FF]';
    return 'bg-[#6EE7B7]';
  };

  return createPortal(
    <div
      dir={dir}
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, {
        th: 'สภาพอากาศ ปฏิทิน และวันสำคัญ',
        ja: '天気予報・カレンダー・祝日',
        ko: '날씨 예보 · 달력 · 휴일',
        zh: '天氣預報・日曆與節日',
        vi: 'Thời tiết, Lịch & Ngày lễ',
        hi: 'मौसम, कैलेंडर और त्योहार',
        es: 'Clima, calendario y festivos',
        en: 'Weather forecast, calendar, and holidays',
      })}
    >
      {/* Blurred Scrim */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/58 backdrop-blur-md transition-opacity"
      />

      {/* Floating Liquid Glass Sheet */}
      <div className="relative z-10 w-full max-w-[920px] max-h-[88vh] flex flex-col rounded-[28px] liquid-glass-sheet overflow-hidden text-white">
        {/* Top Header */}
        <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-white/[0.1] flex items-start sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-medium text-white/60">
              <CalendarDays className="w-3.5 h-3.5 text-[#F3DFB6] shrink-0" />
              <span className="truncate">{getMoonPhaseLabel(now, lang)}</span>
              <span aria-hidden="true" className="opacity-40">·</span>
              <span className="font-mono-tabular">{formatLiveTime()}</span>
              {(weather?.city || regionLabel) && (
                <>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="truncate">{weather?.city || regionLabel}</span>
                </>
              )}
            </div>
            <h2 className="text-lg sm:text-2xl font-bold tracking-[-0.025em] text-white leading-tight truncate">
              {formatFullDate(now)}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={weatherBusy}
              title={t(lang, {
                th: 'ใช้ตำแหน่งปัจจุบัน',
                ja: '現在地を使用',
                ko: '내 위치 사용',
                zh: '使用目前位置',
                vi: 'Dùng vị trí hiện tại',
                hi: 'मेरा स्थान उपयोग करें',
                es: 'Usar mi ubicación',
                en: 'Use my location',
              })}
              aria-label="Use my location"
              className="liquid-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] ring-1 ring-inset ring-white/[0.12] text-white/80 hover:text-white disabled:opacity-50"
            >
              <LocateFixed className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRefreshWeather}
              disabled={weatherBusy}
              title={t(lang, {
                th: 'รีเฟรชพยากรณ์อากาศ',
                ja: '天気を更新',
                ko: '날씨 새로고침',
                zh: '更新天氣',
                vi: 'Làm mới thời tiết',
                hi: 'मौसम ताज़ा करें',
                es: 'Actualizar clima',
                en: 'Refresh weather',
              })}
              aria-label="Refresh weather"
              className="liquid-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] ring-1 ring-inset ring-white/[0.12] text-white/80 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${weatherBusy ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="liquid-press inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.15] ring-1 ring-inset ring-white/[0.16] text-white/85 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto chamber-scrollbar p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
            {/* LEFT COLUMN: Live Weather + 7-Day Forecast */}
            <div className="lg:col-span-5 space-y-4">
              {/* Current Conditions */}
              <div className="rounded-[22px] liquid-glass p-4 sm:p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl sm:text-[2.75rem] font-bold tracking-[-0.03em] font-mono-tabular leading-none text-white">
                        {weather ? `${weather.tempC}°` : '--°'}
                      </span>
                      <span className="text-sm font-medium text-white/55">C</span>
                    </div>
                    <p className="text-sm font-medium text-white/85">
                      {weather
                        ? weather.conditionLabel[lang]
                        : t(lang, {
                            th: 'กำลังโหลดพยากรณ์...',
                            ja: '天気を取得中...',
                            ko: '날씨 불러오는 중...',
                            zh: '正在載入天氣...',
                            vi: 'Đang tải thời tiết...',
                            hi: 'मौसम लोड हो रहा है...',
                            es: 'Cargando clima...',
                            en: 'Loading forecast...',
                          })}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.06] ring-1 ring-inset ring-white/[0.12] flex items-center justify-center shrink-0">
                    <WeatherMoodIcon
                      mood={weather?.mood}
                      isNight={weather?.isNight}
                      className="w-6 h-6"
                    />
                  </div>
                </div>

                {/* Compact Metrics Row (unboxed, clean separators) */}
                <div className="pt-3 border-t border-white/[0.08] grid grid-cols-3 gap-2 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-white/50 block">
                      {t(lang, { th: 'สูงสุด/ต่ำสุด', ja: '最高/最低', ko: '최고/최저', zh: '高低溫', vi: 'Cao/Thấp', hi: 'उच्च/न्यून', es: 'Máx/Mín', en: 'High / Low' })}
                    </span>
                    <span className="font-semibold font-mono-tabular text-white/90">
                      {weather ? `${weather.highC}° / ${weather.lowC}°` : '--'}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1 text-white/50">
                      <Droplets className="w-3 h-3" />
                      {t(lang, { th: 'ฝน', ja: '降水', ko: '강수', zh: '降雨', vi: 'Mưa', hi: 'वर्षा', es: 'Lluvia', en: 'Rain' })}
                    </span>
                    <span className="block font-semibold font-mono-tabular text-white/90">
                      {weather ? `${weather.rainChance}%` : '--'}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1 text-white/50">
                      <Wind className="w-3 h-3" />
                      {t(lang, { th: 'ลม', ja: '風速', ko: '바람', zh: '風速', vi: 'Gió', hi: 'हवा', es: 'Viento', en: 'Wind' })}
                    </span>
                    <span className="block font-semibold font-mono-tabular text-white/90">
                      {typeof weather?.windKmh === 'number' ? `${weather.windKmh} km/h` : '--'}
                    </span>
                  </div>
                </div>

                {weather && (
                  <p className="text-xs leading-relaxed text-white/65 pt-1">
                    {weather.comfortTip[lang]}
                  </p>
                )}
              </div>

              {/* 7-Day Forecast */}
              <div className="rounded-[22px] liquid-glass p-4 space-y-2.5">
                <h3 className="text-xs font-semibold text-white/60 px-1">
                  {t(lang, {
                    th: 'พยากรณ์ 7 วัน',
                    ja: '7日間の天気',
                    ko: '7일 예보',
                    zh: '未來 7 天預報',
                    vi: 'Dự báo 7 ngày',
                    hi: '7-दिन का पूर्वानुमान',
                    es: 'Pronóstico de 7 días',
                    en: '7-day forecast',
                  })}
                </h3>
                {weather?.dailyDays?.length ? (
                  <div className="divide-y divide-white/[0.06]">
                    {weather.dailyDays.map((day) => {
                      const span = Math.max(1, forecastBounds.max - forecastBounds.min);
                      const leftPct = ((day.lowC - forecastBounds.min) / span) * 100;
                      const widthPct = Math.max(12, ((day.highC - day.lowC) / span) * 100);
                      return (
                        <div
                          key={day.dateKey}
                          className="py-2 px-1 flex items-center justify-between gap-2.5 text-xs"
                        >
                          <span className="w-12 font-medium text-white/90 truncate shrink-0">
                            {formatShortDay(day.dateKey)}
                          </span>
                          <div className="flex items-center gap-1.5 w-14 shrink-0">
                            <WeatherMoodIcon mood={day.mood} className="w-4 h-4 shrink-0" />
                            <span className="font-mono-tabular text-[11px] text-[#9BC8FF]/90">
                              {day.rainChance > 0 ? `${day.rainChance}%` : ''}
                            </span>
                          </div>
                          <span className="font-mono-tabular text-white/50 w-7 text-end shrink-0">
                            {day.lowC}°
                          </span>
                          <div className="relative flex-1 h-1.5 rounded-full bg-white/[0.08] overflow-hidden min-w-[44px]">
                            <div
                              className="absolute inset-y-0 rounded-full"
                              style={{
                                left: `${leftPct}%`,
                                width: `${Math.min(100 - leftPct, widthPct)}%`,
                                background:
                                  'linear-gradient(90deg, rgba(155,200,255,0.85) 0%, rgba(243,223,182,0.95) 100%)',
                              }}
                            />
                          </div>
                          <span className="font-mono-tabular font-semibold text-white/95 w-7 text-end shrink-0">
                            {day.highC}°
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-white/50 px-1 py-3">
                    {t(lang, {
                      th: 'ยังไม่มีข้อมูลพยากรณ์ กรุณากดรีเฟรช',
                      ja: '予報データがありません。更新をお試しください。',
                      ko: '예보 데이터가 없습니다. 새로고침해 보세요.',
                      zh: '暫無預報資料，請點擊重新整理。',
                      vi: 'Chưa có dữ liệu dự báo, hãy thử làm mới.',
                      hi: 'अभी पूर्वानुमान उपलब्ध नहीं है।',
                      es: 'Sin datos de pronóstico todavía.',
                      en: 'Forecast unavailable right now—try refreshing.',
                    })}
                  </p>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Interactive Monthly Calendar + Selected Day + Upcoming Holidays */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-[22px] liquid-glass p-4 sm:p-5 space-y-3.5">
                {/* Month Nav */}
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold tracking-[-0.02em] text-white">
                    {formatMonthHeading()}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleJumpToday}
                      className="liquid-press px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] ring-1 ring-inset ring-white/[0.12] text-white/80 hover:text-white"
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
                      className="liquid-press w-8 h-8 rounded-full inline-flex items-center justify-center bg-white/[0.06] hover:bg-white/[0.12] ring-1 ring-inset ring-white/[0.12] text-white/80"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Next month"
                      className="liquid-press w-8 h-8 rounded-full inline-flex items-center justify-center bg-white/[0.06] hover:bg-white/[0.12] ring-1 ring-inset ring-white/[0.12] text-white/80"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekday Row */}
                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-white/45">
                  {weekdayHeaders.map((w, idx) => (
                    <div key={idx} className="py-1">
                      {w}
                    </div>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {calendarCells.map((day, idx) => {
                    if (day === null) return <div key={`empty-${idx}`} className="h-10" />;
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
                        className={`liquid-press relative h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-mono-tabular transition-colors ${
                          isSelected
                            ? 'bg-white/[0.18] text-white ring-1 ring-inset ring-[#F3DFB6]/65 font-semibold'
                            : isToday
                            ? 'bg-[#C91834]/30 text-white ring-1 ring-inset ring-[#E87A90]/60 font-semibold'
                            : 'hover:bg-white/[0.08] text-white/80'
                        }`}
                      >
                        <span>{day}</span>
                        {uniqueKinds.length > 0 && (
                          <span className="flex items-center gap-0.5" aria-hidden="true">
                            {uniqueKinds.slice(0, 3).map((kind) => (
                              <span
                                key={kind}
                                className={`w-1.5 h-1.5 rounded-full ${eventDotClass(kind)}`}
                              />
                            ))}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legend (unboxed quiet text) */}
                <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-white/55">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E8C574]" aria-hidden="true" />
                    {t(lang, { th: 'วันหยุด / วันเกิด', ja: '祝日・誕生日', ko: '휴일 · 생일', zh: '節日・生日', vi: 'Ngày lễ / Sinh nhật', hi: 'त्योहार / जन्मदिन', es: 'Festivo / Cumpleaños', en: 'Holiday / Birthday' })}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#A6C4FF]" aria-hidden="true" />
                    {t(lang, { th: 'ข้างขึ้น/แรม', ja: '満月・新月', ko: '보름달 · 신월', zh: '滿月・新月', vi: 'Trăng tròn / Non', hi: 'पूर्णिमा / अमावस्या', es: 'Fases lunares', en: 'Lunar phase' })}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6EE7B7]" aria-hidden="true" />
                    {t(lang, { th: 'บันทึกของฉัน', ja: '自分の予定', ko: '내 일정', zh: '我的活動', vi: 'Sự kiện riêng', hi: 'मेरा कार्यक्रम', es: 'Personal', en: 'Personal' })}
                  </span>
                </div>
              </div>

              {/* Selected Day Details + Quick Add Personal Event */}
              <div className="rounded-[22px] liquid-glass p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-white truncate">
                      {formatFullDate(selectedDateObj)}
                    </h4>
                    <p className="text-xs text-white/55 truncate">
                      {getMoonPhaseLabel(selectedDateObj, lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddingEvent((v) => !v)}
                    className="liquid-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-white/[0.08] hover:bg-white/[0.14] ring-1 ring-inset ring-white/[0.14] text-white shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {t(lang, {
                        th: 'เพิ่มกิจกรรม',
                        ja: '予定を追加',
                        ko: '일정 추가',
                        zh: '新增活動',
                        vi: 'Thêm sự kiện',
                        hi: 'इवेंट जोड़ें',
                        es: 'Añadir',
                        en: 'Add event',
                      })}
                    </span>
                  </button>
                </div>

                {addingEvent && (
                  <form onSubmit={handleAddEvent} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newEventTitle}
                      onChange={(e) => setNewEventTitle(e.target.value)}
                      maxLength={64}
                      autoFocus
                      placeholder={t(lang, {
                        th: 'ชื่อกิจกรรม...',
                        ja: '予定のタイトル...',
                        ko: '일정 제목...',
                        zh: '活動名稱...',
                        vi: 'Tên sự kiện...',
                        hi: 'कार्यक्रम का नाम...',
                        es: 'Título del evento...',
                        en: 'Event title...',
                      })}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/[0.06] ring-1 ring-inset ring-white/[0.14] text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-[#F3DFB6]/60"
                    />
                    <button
                      type="submit"
                      className="liquid-press px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F3DFB6] text-[#140E08] shrink-0"
                    >
                      {t(lang, { th: 'บันทึก', ja: '保存', ko: '저장', zh: '儲存', vi: 'Lưu', hi: 'सहेजें', es: 'Guardar', en: 'Save' })}
                    </button>
                  </form>
                )}

                {selectedDayEvents.length > 0 ? (
                  <div className="space-y-2">
                    {selectedDayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-start justify-between gap-2 pt-2 border-t border-white/[0.06]"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${eventDotClass(ev.kind)}`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white/95">{ev.title}</p>
                            {ev.detail && (
                              <p className="text-xs text-white/55 leading-snug">{ev.detail}</p>
                            )}
                          </div>
                        </div>
                        {ev.kind === 'personal' && (
                          <button
                            type="button"
                            onClick={() => handleDeletePersonalEvent(ev.id)}
                            aria-label="Delete event"
                            className="p-1.5 rounded-lg text-white/45 hover:text-[#FCA5A5] hover:bg-white/[0.06] shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-white/60 leading-relaxed pt-1 border-t border-white/[0.06]">
                    {getWeekdayBlessing(selectedDateObj, lang)}
                  </p>
                )}
              </div>

              {/* Upcoming Holidays & Events */}
              <div className="rounded-[22px] liquid-glass p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white/60">
                  <Sparkles className="w-3.5 h-3.5 text-[#F3DFB6]" />
                  <span>
                    {t(lang, {
                      th: 'วันหยุดและกิจกรรมที่กำลังจะถึง',
                      ja: '今後の祝日・イベント',
                      ko: '다가오는 휴일 · 일정',
                      zh: '即將到來的節日與活動',
                      vi: 'Ngày lễ & sự kiện sắp tới',
                      hi: 'आगामी त्योहार व कार्यक्रम',
                      es: 'Próximos festivos y eventos',
                      en: 'Upcoming holidays & events',
                    })}
                  </span>
                </div>
                {upcomingEvents.length > 0 ? (
                  <div className="divide-y divide-white/[0.06]">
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
                        className="w-full py-2 flex items-center justify-between gap-3 text-start hover:bg-white/[0.04] rounded-lg px-1.5 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${eventDotClass(ev.kind)}`}
                            aria-hidden="true"
                          />
                          <span className="text-xs font-medium text-white/90 truncate">
                            {ev.title}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono-tabular text-white/50 shrink-0">
                          {formatShortMonthDay(ev.dateKey)}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-white/50 py-1">
                    {t(lang, {
                      th: 'ไม่มีวันสำคัญในช่วงนี้',
                      ja: '直近の予定はありません',
                      ko: '가까운 일정이 없습니다',
                      zh: '近期無特別節日',
                      vi: 'Không có sự kiện sắp tới',
                      hi: 'निकट भविष्य में कोई आयोजन नहीं',
                      es: 'Sin eventos próximos',
                      en: 'No upcoming observances soon.',
                    })}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
