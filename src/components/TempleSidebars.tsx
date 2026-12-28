import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Gem,
  Heart,
  KeyRound,
  Lock,
  MessageCircle,
  Moon,
  Sparkles,
  X,
} from 'lucide-react';
import { Language, PortalId, UserProfile } from '../types';
import { PORTAL_ORDER, PORTALS, t } from '../lib/i18n';
import { getPortalHref } from '../lib/seoRoutes';
import { PATRON_CHAMBER_IDS } from '../lib/patronKeyStore';
import { PortalVisualIcon } from './PortalVisualIcon';
import { AvatarBadge } from './BrandVisuals';
import { ZodiacCrest } from './ZodiacCrest';
import {
  LEFT_PANEL_AD_SLOT_ID,
  RIGHT_PANEL_AD_SLOT_ID,
  SubtleAdCard,
} from './SubtleAdCard';
import { ThemeAtmosphereLayer } from './ThemeAtmosphereLayer';
import { WeatherMoodIcon } from './DailyAlmanacModal';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';
import {
  SidebarCalendarPopover,
  SidebarWeatherPopover,
  formatCompactShortDate,
  getNextCompactEventBadge,
} from './SidebarAlmanacPopovers';
import { computeDobAstrology } from '../lib/astrology';
import { LiveOccasionGreeting } from '../lib/occasionEngine';
import {
  LocalWeatherData,
  fetchInitialLocalWeather,
  getCachedLocalWeather,
} from '../lib/weatherService';

const PRIMARY_RAIL_PORTALS: PortalId[] = PORTAL_ORDER.filter(
  (id) => id !== 'community' && id !== 'holistic'
);
const SECONDARY_RAIL_PORTALS: PortalId[] = ['holistic', 'community'];

interface TempleLeftSidebarProps {
  lang: Language;
  activePortal: PortalId;
  mobileOpen: boolean;
  patronUnlocked?: boolean;
  profile: UserProfile;
  onCloseMobile: () => void;
  onSelectPortal: (portal: PortalId) => void;
}

/**
 * Compact Left Sidebar (~176px desktop, zero internal scrolling):
 * - Top: Day / Date / Live Time + NYE countdown card (31.12.26)
 * - Bottom: One compact, theme-matched Ad/Gem affiliate slot
 * Also hosts the mobile slide-over navigation sheet (`< lg`).
 */
export const TempleLeftSidebar: React.FC<TempleLeftSidebarProps> = ({
  lang,
  activePortal,
  mobileOpen,
  patronUnlocked = false,
  profile,
  onCloseMobile,
  onSelectPortal,
}) => {
  const { theme } = useSanctuaryTheme();
  const isLight = theme.isLight;
  const [now, setNow] = useState<Date>(() => new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarFocusDateKey, setCalendarFocusDateKey] = useState<string | null>(null);
  const [eventsVersion, setEventsVersion] = useState(0);
  const dateCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const dayName = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : lang, {
        weekday: 'short',
      }).format(now);
    } catch {
      return now.toDateString().slice(0, 3);
    }
  }, [now, lang]);

  const liveTimeStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
    } catch {
      return now.toTimeString().slice(0, 8);
    }
  }, [now]);

  const compactDateLabel = useMemo(() => formatCompactShortDate(now, lang), [now, lang]);

  const nyeCountdown = useMemo(() => {
    const target = new Date(2026, 11, 31, 23, 59, 59);
    const diffMs = Math.max(0, target.getTime() - now.getTime());
    const days = Math.ceil(diffMs / 86400000);
    return { days, label: '31.12.26' };
  }, [now]);

  const nextEventBadge = useMemo(
    () => getNextCompactEventBadge(now, lang, profile),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, profile.dob, eventsVersion]
  );

  const renderMobileNavItem = (id: PortalId) => {
    const isActive = activePortal === id;
    const label = PORTALS[id].shortTitle[lang];
    return (
      <a
        key={id}
        href={getPortalHref(id, lang)}
        data-rail-portal={id}
        data-active={isActive ? 'true' : 'false'}
        aria-current={isActive ? 'page' : undefined}
        onClick={(e) => {
          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
            e.preventDefault();
            onSelectPortal(id);
            onCloseMobile();
          }
        }}
        className={`group liquid-press relative flex items-center gap-2.5 px-2.5 py-1.5 rounded-full text-[12.5px] font-medium ${
          isActive
            ? 'bg-[#C9A25E]/[0.14] text-[#F3ECE0] border border-[#C9A25E]/[0.28]'
            : 'text-[#F3ECE0]/65 border border-transparent hover:text-[#F3ECE0] hover:bg-[#C9A25E]/[0.07]'
        }`}
      >
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${
            isActive ? 'bg-[#C9A25E]/[0.18] text-[#EAD5A7]' : 'text-[#F3ECE0]/55'
          }`}
        >
          <PortalVisualIcon portal={id} className="w-3.5 h-3.5" />
        </span>
        <span className="truncate leading-none">{label}</span>
      </a>
    );
  };

  return (
    <>
      {/* Desktop Trimmed Left Island (w-[176px], zero internal scroll) */}
      <aside className="relative z-20 h-full min-h-0 overflow-hidden hidden lg:flex w-[176px] shrink-0 flex-col rounded-[22px] liquid-glass-island select-none">
        <ThemeAtmosphereLayer slot="left-rail" />

        <div className="relative z-20 flex-1 min-h-0 p-2 flex flex-col justify-between gap-2 overflow-hidden">
          {/* Top Card: Day / Date / Live Time + NYE Countdown (31.12.26) */}
          <div
            ref={dateCardRef}
            className="w-full rounded-[16px] liquid-glass border border-[#C9A25E]/20 p-2.5 space-y-2"
          >
            <button
              type="button"
              onClick={() => {
                setCalendarFocusDateKey(null);
                setCalendarOpen((v) => !v);
              }}
              aria-expanded={calendarOpen}
              aria-label="Open calendar"
              className="w-full text-left space-y-1 group"
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-[#EAD5A7]/85">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="w-3 h-3 text-[#C9A25E] shrink-0" />
                  <span className="uppercase tracking-[0.06em]">{dayName}</span>
                </span>
                <ChevronRight className="w-3 h-3 opacity-50 group-hover:opacity-90 transition-opacity shrink-0" />
              </div>
              <div className="text-[13px] font-semibold text-white leading-tight truncate">
                {compactDateLabel}
              </div>
            </button>

            <div className="pt-1.5 border-t border-white/[0.08] flex items-center gap-1.5 text-[13px] font-mono-tabular font-semibold text-[#F3DFB6]">
              <Clock className="w-3 h-3 text-[#C9A25E] shrink-0" />
              <span>{liveTimeStr}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setCalendarFocusDateKey(nextEventBadge?.dateKey || '2026-12-31');
                setCalendarOpen(true);
              }}
              className={`w-full flex items-center justify-between gap-1 px-2 py-1 rounded-lg border text-[10px] font-mono-tabular font-semibold transition-colors ${
                isLight
                  ? 'bg-[#6F8B5F]/14 hover:bg-[#6F8B5F]/22 border-[#6F8B5F]/40 text-[#3F5333]'
                  : 'bg-[#C9A25E]/[0.12] hover:bg-[#C9A25E]/[0.2] border-[#C9A25E]/28 text-[#EAD5A7]'
              }`}
            >
              <span className="truncate">
                NYE · {nyeCountdown.days}d
              </span>
              <span className="opacity-80 shrink-0">{nyeCountdown.label}</span>
            </button>
          </div>

          {/* Bottom Slot: One Compact Theme-Matched Ad / Gem Affiliate Slot */}
          <div className="mt-auto flex flex-col gap-1.5 shrink-0">
            <SubtleAdCard
              slotKey="left-rail-sponsored"
              adSlot={LEFT_PANEL_AD_SLOT_ID}
              portal={activePortal}
              variant="compact"
            />
            <button
              type="button"
              onClick={() => onSelectPortal('crystal')}
              className="group w-full max-h-[68px] rounded-[12px] liquid-glass border border-[#C9A25E]/18 hover:border-[#C9A25E]/40 px-2.5 py-1.5 text-left transition-colors flex flex-col justify-center gap-0.5 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#EAD5A7] leading-none">
                  <Gem className="w-3 h-3 text-[#C9A25E] shrink-0" />
                  <span>
                    {t(lang, {
                      th: 'หินมงคล',
                      ja: '天然石',
                      ko: '크리스탈',
                      zh: '礦石',
                      vi: 'Đá quý',
                      hi: 'रत्न',
                      es: 'Gema',
                      en: 'Gem Pick',
                    })}
                  </span>
                </span>
                <ChevronRight className="w-3 h-3 text-white/45 group-hover:text-[#EAD5A7] shrink-0" />
              </div>
              <p className="text-[10px] text-white/65 leading-tight truncate">
                {t(lang, {
                  th: 'คัดสรรหินประจำวันของคุณ',
                  ja: '今日の護符ストーン',
                  ko: '오늘의 추천 원석',
                  zh: '今日專屬能量礦石',
                  vi: 'Viên đá hợp hôm nay',
                  hi: 'आज का शुभ रत्न',
                  es: 'Piedra guía de hoy',
                  en: 'Daily grounding stone',
                })}
              </p>
            </button>
          </div>
        </div>

        <SidebarCalendarPopover
          open={calendarOpen}
          onClose={() => setCalendarOpen(false)}
          lang={lang}
          profile={profile}
          initialDateKey={calendarFocusDateKey}
          anchorRef={dateCardRef}
          onEventsMutated={() => setEventsVersion((v) => v + 1)}
        />
      </aside>

      {/* Mobile Slide-Over Liquid Glass Sheet (Full Chambers list on small screens) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden flex p-2.5">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Temple Navigation"
            className="relative z-10 w-[min(82vw,286px)] h-full flex flex-col rounded-[28px] liquid-glass-sheet overflow-hidden"
          >
            <div className="shrink-0 h-14 px-4 flex items-center justify-between border-b border-white/[0.1]">
              <span className="font-wordmark text-base font-semibold text-[#F3DFB6]">
                Karmakura
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="liquid-press inline-flex items-center justify-center w-9 h-9 rounded-full text-white/70 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav
              aria-label="Temple navigation"
              className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-2.5 px-2.5 flex flex-col gap-0.5"
            >
              {PRIMARY_RAIL_PORTALS.map(renderMobileNavItem)}
              <div className="my-1.5 mx-2.5 h-px bg-white/[0.08]" aria-hidden="true" />
              {SECONDARY_RAIL_PORTALS.map(renderMobileNavItem)}
              <div className="my-1.5 mx-2.5 h-px bg-[#C9A25E]/20" aria-hidden="true" />
              <div className="px-2.5 pb-0.5 flex items-center justify-between text-[10.5px] font-medium text-[#EAD5A7]/80">
                <span>Patron Key</span>
                {patronUnlocked ? (
                  <KeyRound className="w-3 h-3 text-[#C9A25E]" aria-label="Patron Key unlocked" />
                ) : (
                  <Lock className="w-3 h-3 text-[#C9A25E]/65" aria-label="Patron Key required" />
                )}
              </div>
              {PATRON_CHAMBER_IDS.map(renderMobileNavItem)}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
};

interface TempleRightSidebarProps {
  lang: Language;
  activePortal: PortalId;
  profile: UserProfile;
  occasion: LiveOccasionGreeting;
  onSelectPortal: (portal: PortalId) => void;
  onOpenSettings: () => void;
  onOpenGuide?: () => void;
  onOpenDm: () => void;
  hasUnreadDm: boolean;
}

/**
 * Compact Right Sidebar (~176px desktop, zero internal scrolling):
 * - Top: Weather + Zodiac/Stats summary (Cancer #8, Luck/Heart/Shadow dots)
 * - Middle: Single Inbox/DM trigger button (opens floating Warm Messages SMS)
 * - Bottom: One compact, theme-matched Ad/Gem affiliate slot
 */
export const TempleRightSidebar: React.FC<TempleRightSidebarProps> = ({
  lang,
  activePortal,
  profile,
  occasion,
  onSelectPortal,
  onOpenSettings,
  onOpenGuide,
  onOpenDm,
  hasUnreadDm,
}) => {
  void onOpenSettings;
  void onOpenGuide;
  const { theme } = useSanctuaryTheme();
  const isLight = theme.isLight;
  const [weatherOpen, setWeatherOpen] = useState(false);
  const [weather, setWeather] = useState<LocalWeatherData | null>(() =>
    getCachedLocalWeather()
  );
  const weatherCardRef = useRef<HTMLDivElement | null>(null);
  const [dmPreview, setDmPreview] = useState<{ sender: string; body: string; time: string }>(() => {
    const fallback = {
      sender: 'Luna',
      body: 'Wishing you one little joy today.',
      time: 'Now',
    };
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem('karmakura_dms_v1');
      if (!raw) return fallback;
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.length > 0) {
        const last = list[list.length - 1];
        return {
          sender: last.fromMe ? 'You' : last.senderName || 'Luna',
          body: String(last.body || fallback.body),
          time: String(last.timeLabel || 'Now'),
        };
      }
    } catch {
      // ignore
    }
    return fallback;
  });

  useEffect(() => {
    const readPreview = () => {
      try {
        const raw = window.localStorage.getItem('karmakura_dms_v1');
        if (!raw) return;
        const list = JSON.parse(raw);
        if (Array.isArray(list) && list.length > 0) {
          const last = list[list.length - 1];
          setDmPreview({
            sender: last.fromMe ? 'You' : last.senderName || 'Luna',
            body: String(last.body || ''),
            time: String(last.timeLabel || 'Now'),
          });
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('karmakura:dm-updated', readPreview);
    window.addEventListener('storage', readPreview);
    return () => {
      window.removeEventListener('karmakura:dm-updated', readPreview);
      window.removeEventListener('storage', readPreview);
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchInitialLocalWeather()
      .then((res) => {
        if (active && res) setWeather(res);
      })
      .catch(() => {
        // silent fallback to '--'
      });
    return () => {
      active = false;
    };
  }, []);

  const astro = computeDobAstrology(profile.dob);

  const dailyEnergy = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const seedStr = `${todayKey}|${profile.dob || 'sanctuary'}|${astro?.lifePathNumber || 7}`;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const h = Math.abs(hash);
    return {
      luck: 2 + (h % 4),
      heart: 2 + ((h >> 3) % 4),
      shadow: 1 + ((h >> 6) % 5),
    };
  }, [profile.dob, astro?.lifePathNumber]);

  const energyMeters: {
    id: 'luck' | 'heart' | 'shadow';
    label: string;
    score: number;
    icon: React.ReactNode;
    filledClass: string;
  }[] = [
    {
      id: 'luck',
      label: t(lang, {
        th: 'โชค',
        ja: '運',
        ko: '행운',
        zh: '幸運',
        vi: 'May',
        hi: 'भाग्य',
        es: 'Suerte',
        en: 'Luck',
      }),
      score: dailyEnergy.luck,
      icon: <Sparkles className="w-3 h-3 text-[#F3DFB6] shrink-0" />,
      filledClass: 'bg-[#D4AF6A] shadow-[0_0_6px_rgba(212,175,106,0.9)]',
    },
    {
      id: 'heart',
      label: t(lang, {
        th: 'หัวใจ',
        ja: '心',
        ko: '마음',
        zh: '心靈',
        vi: 'Tâm',
        hi: 'हृदय',
        es: 'Corazón',
        en: 'Heart',
      }),
      score: dailyEnergy.heart,
      icon: <Heart className="w-3 h-3 text-[#7AE0C4] shrink-0" />,
      filledClass: 'bg-[#4FC4A4] shadow-[0_0_6px_rgba(79,196,164,0.85)]',
    },
    {
      id: 'shadow',
      label: t(lang, {
        th: 'เงา',
        ja: '影',
        ko: '그림자',
        zh: '幽影',
        vi: 'Bóng',
        hi: 'छाया',
        es: 'Sombra',
        en: 'Shadow',
      }),
      score: dailyEnergy.shadow,
      icon: <Moon className="w-3 h-3 text-[#E87A90] shrink-0" />,
      filledClass: 'bg-[#C91834] shadow-[0_0_6px_rgba(201,24,52,0.9)]',
    },
  ];

  return (
    <aside className="relative z-20 h-full min-h-0 overflow-hidden hidden lg:flex w-[176px] shrink-0 flex-col rounded-[22px] liquid-glass-island select-none">
      <ThemeAtmosphereLayer slot="right-rail" />

      <div className="relative z-20 flex-1 min-h-0 p-2 flex flex-col justify-between gap-2 overflow-hidden">
        <div className="space-y-2">
          {/* Top Card: Weather + Zodiac/Stats (Cancer #8, Luck/Heart/Shadow dots) */}
          <div
            ref={weatherCardRef}
            className="w-full rounded-[16px] liquid-glass border border-[#C9A25E]/20 p-2.5 space-y-2"
          >
            <button
              type="button"
              onClick={() => setWeatherOpen((v) => !v)}
              aria-expanded={weatherOpen}
              aria-label="Toggle compact weather forecast"
              className="w-full flex items-center justify-between gap-1.5 text-[12px] font-mono-tabular font-semibold text-white/90 hover:text-[#FFF4DC] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <WeatherMoodIcon
                  mood={weather?.mood}
                  isNight={weather?.isNight}
                  className="w-3.5 h-3.5 shrink-0"
                />
                <span>{typeof weather?.tempC === 'number' ? `${weather.tempC}°C` : '--'}</span>
              </span>
              <span className="text-[10px] font-sans font-normal text-white/55 truncate">
                {occasion.regionLabel || 'Local'}
              </span>
            </button>

            {astro && (
              <div className="pt-1.5 border-t border-white/[0.08] flex items-center justify-between gap-1 text-[11px] text-white/90">
                <span className="inline-flex items-center gap-1 min-w-0">
                  <ZodiacCrest
                    signId={astro.westernSign.id}
                    symbol={astro.westernSign.symbol}
                    size="sm"
                  />
                  <span className="truncate font-semibold">{astro.westernSign.name[lang]}</span>
                </span>
                <span className="font-mono-tabular text-[10.5px] text-[#EAD5A7] shrink-0">
                  #{astro.lifePathNumber}
                </span>
              </div>
            )}

            <div className="pt-1.5 border-t border-white/[0.08] space-y-1" aria-label="Daily energy meter">
              {energyMeters.map((meter) => (
                <div
                  key={meter.id}
                  className="flex items-center justify-between gap-1"
                  aria-label={`${meter.label}: ${meter.score} of 5`}
                >
                  <span className="inline-flex items-center gap-1 min-w-0">
                    {meter.icon}
                    <span className="text-[10.5px] text-white/75 truncate">{meter.label}</span>
                  </span>
                  <span className="inline-flex items-center gap-0.5 shrink-0" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((pip) => (
                      <span
                        key={pip}
                        className={`w-1.5 h-1.5 rounded-full ${
                          pip <= meter.score
                            ? meter.filledClass
                            : isLight
                              ? 'bg-[#231F20]/15'
                              : 'bg-white/12'
                        }`}
                      />
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Compact Companion Chat Preview Card (click opens floating SMS Warm Messages) */}
          <button
            type="button"
            onClick={onOpenDm}
            aria-label="Open Warm Messages with Luna"
            className="liquid-press group relative w-full rounded-[14px] liquid-glass border border-[#C9A25E]/22 hover:border-[#C9A25E]/50 p-2 text-left transition-colors flex flex-col gap-1.5 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="relative shrink-0">
                  <AvatarBadge avatarId="moon_empress" size="sm" />
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#4FC4A4] ring-1 ${
                      isLight ? 'ring-[#FAF8F6]' : 'ring-[#16120F]'
                    }`}
                  />
                </div>
                <span className="text-[11px] font-semibold text-white truncate leading-none">
                  Luna
                </span>
              </div>
              <span className="inline-flex items-center gap-1 shrink-0">
                <MessageCircle className="w-3 h-3 text-[#C9A25E]/85" />
                {hasUnreadDm && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#E04864] shadow-[0_0_6px_rgba(224,72,100,0.95)]"
                  />
                )}
              </span>
            </div>
            <p className="text-[10px] text-white/70 leading-snug line-clamp-2 break-words">
              {dmPreview.sender === 'You' ? `You: ${dmPreview.body}` : dmPreview.body}
            </p>
            <div className="flex items-center justify-between text-[9px] text-[#EAD5A7]/65 font-mono-tabular leading-none">
              <span className="truncate">{dmPreview.time}</span>
              <span className="group-hover:text-[#EAD5A7] transition-colors">Reply →</span>
            </div>
          </button>
        </div>

        {/* Bottom Slot: One Compact Theme-Matched Ad / Gem Affiliate Slot (max 68px) */}
        <div className="mt-auto flex flex-col gap-1.5 shrink-0">
          <SubtleAdCard
            slotKey="right-rail-sponsored"
            adSlot={RIGHT_PANEL_AD_SLOT_ID}
            portal={activePortal}
            variant="compact"
          />
          <button
            type="button"
            onClick={() => onSelectPortal('tarot')}
            className="group w-full max-h-[68px] rounded-[12px] liquid-glass border border-[#C9A25E]/18 hover:border-[#C9A25E]/40 px-2.5 py-1.5 text-left transition-colors flex flex-col justify-center gap-0.5 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#EAD5A7] leading-none">
                <Sparkles className="w-3 h-3 text-[#C9A25E] shrink-0" />
                <span>
                  {t(lang, {
                    th: 'ไพ่แนะนำ',
                    ja: '今日のカード',
                    ko: '추천 카드',
                    zh: '精選牌卡',
                    vi: 'Lá bài gợi ý',
                    hi: 'आज का कार्ड',
                    es: 'Carta del día',
                    en: 'Deck Pick',
                  })}
                </span>
              </span>
              <ChevronRight className="w-3 h-3 text-white/45 group-hover:text-[#EAD5A7] shrink-0" />
            </div>
            <p className="text-[10px] text-white/65 leading-tight truncate">
              {t(lang, {
                th: 'เปิดไพ่ประจำวันในห้องทาโรต์',
                ja: 'タロットで今日の1枚を引く',
                ko: '타로 방에서 한 장 뽑기',
                zh: '前往塔羅殿堂抽一張牌',
                vi: 'Rút lá bài hôm nay',
                hi: 'आज का कार्ड देखें',
                es: 'Explora tu carta hoy',
                en: 'Draw your daily arcana',
              })}
            </p>
          </button>
        </div>
      </div>

      <SidebarWeatherPopover
        open={weatherOpen}
        onClose={() => setWeatherOpen(false)}
        lang={lang}
        regionLabel={occasion.regionLabel}
        weather={weather}
        onWeatherChange={setWeather}
        anchorRef={weatherCardRef}
      />
    </aside>
  );
};
