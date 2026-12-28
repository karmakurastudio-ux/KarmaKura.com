import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  Compass,
  Globe,
  Headphones,
  Heart,
  KeyRound,
  Lock,
  MessageCircle,
  Moon,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language, PortalId, UserProfile } from '../types';
import { PORTAL_ORDER, PORTALS, SUPPORTED_LANGUAGES, t } from '../lib/i18n';
import { getPortalHref } from '../lib/seoRoutes';
import { PATRON_CHAMBER_IDS } from '../lib/patronKeyStore';
import { PortalVisualIcon } from './PortalVisualIcon';
import { ZodiacCrest } from './ZodiacCrest';
import {
  LEFT_PANEL_AD_SLOT_ID,
  RIGHT_PANEL_AD_SLOT_ID,
  SubtleAdCard,
} from './SubtleAdCard';
import { ThemeAtmosphereLayer } from './ThemeAtmosphereLayer';
import { WeatherMoodIcon } from './DailyAlmanacModal';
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
import {
  AMBIENT_SOUNDSCAPES,
  jungleAudioEngine,
  JungleAudioState,
} from '../lib/jungleAudioEngine';
import {
  getSpeechLocaleForLang,
  stopSpeaking,
  subscribeSpeechSync,
} from '../lib/soundAndVoice';

interface TempleLeftSidebarProps {
  lang: Language;
  activePortal: PortalId;
  mobileOpen: boolean;
  patronUnlocked?: boolean;
  onCloseMobile: () => void;
  onSelectPortal: (portal: PortalId) => void;
}

const PRIMARY_RAIL_PORTALS: PortalId[] = PORTAL_ORDER.filter(
  (id) => id !== 'community' && id !== 'holistic'
);
const SECONDARY_RAIL_PORTALS: PortalId[] = ['holistic', 'community'];

/**
 * Slim static docked Left Temple Navigation Rail (desktop `lg:flex`)
 * plus borderless frosted slide-over drawer for mobile (`< lg`).
 * Uses real crawlable `<a href>` links for SEO while keeping SPA navigation instant.
 */
export const TempleLeftSidebar: React.FC<TempleLeftSidebarProps> = ({
  lang,
  activePortal,
  mobileOpen,
  patronUnlocked = false,
  onCloseMobile,
  onSelectPortal,
}) => {
  const renderNavItem = (id: PortalId, onAfterSelect?: () => void) => {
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
            onAfterSelect?.();
          }
        }}
        className={`group liquid-press relative flex items-center gap-3 px-3 py-2 rounded-full text-[13px] font-medium focus-visible:outline-2 focus-visible:outline-[#C9A25E] ${
          isActive
            ? 'bg-[#C9A25E]/[0.14] text-[#F3ECE0] border border-[#C9A25E]/[0.28] shadow-[inset_0_1px_0_rgba(234,213,167,0.22),0_8px_24px_rgba(0,0,0,0.38)]'
            : 'text-[#F3ECE0]/65 border border-transparent hover:text-[#F3ECE0] hover:bg-[#C9A25E]/[0.07]'
        }`}
      >
        <span
          className={`inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0 transition-transform duration-250 ${
            isActive
              ? 'bg-[#C9A25E]/[0.18] text-[#EAD5A7]'
              : 'text-[#F3ECE0]/55 group-hover:text-[#EAD5A7] group-hover:scale-105'
          }`}
        >
          <PortalVisualIcon portal={id} className="w-4 h-4" />
        </span>
        <span className="truncate leading-none">{label}</span>
        {isActive && (
          <span
            aria-hidden="true"
            className="ml-auto w-1.5 h-1.5 rounded-full bg-[#EAD5A7] shadow-[0_0_8px_rgba(201,162,94,0.85)] shrink-0"
          />
        )}
      </a>
    );
  };

  const railContent = (onAfterSelect?: () => void) => (
    <nav
      aria-label={t(lang, {
        th: 'นำทางวิหาร',
        ja: '神殿ナビゲーション',
        ko: '사원 내비게이션',
        zh: '聖殿導覽',
        vi: 'Điều hướng thánh đường',
        hi: 'मंदिर नेविगेशन',
        es: 'Navegación del templo',
        en: 'Temple navigation',
      })}
      className="relative z-30 flex-1 min-h-0 overflow-y-auto no-scrollbar py-3.5 px-2.5 flex flex-col gap-1"
    >
      <div className="px-3 pb-1.5 text-xs font-medium text-white/55">
        {t(lang, {
          th: 'วิหารแห่งศาสตร์',
          ja: '神殿の部屋',
          ko: '성소의 방',
          zh: '聖殿空間',
          vi: 'Các Phòng',
          hi: 'पावन कक्ष',
          es: 'Cámaras',
          en: 'Chambers',
        })}
      </div>
      <div className="flex flex-col gap-0.5">
        {PRIMARY_RAIL_PORTALS.map((id) => renderNavItem(id, onAfterSelect))}
      </div>

      <div className="my-2.5 mx-3 h-px bg-white/[0.08]" aria-hidden="true" />

      <div className="flex flex-col gap-0.5">
        {SECONDARY_RAIL_PORTALS.map((id) => renderNavItem(id, onAfterSelect))}
      </div>

      {/* Dedicated Patron Key Chambers — Cleanly Separated From Free Core Chambers */}
      <div className="my-2.5 mx-3 h-px bg-[#C9A25E]/20" aria-hidden="true" />
      <div className="px-3 pb-1 flex items-center justify-between text-[11px] font-medium text-[#EAD5A7]/80">
        <span>
          {t(lang, {
            th: 'ห้อง Patron Key',
            ja: 'パトロンキー室',
            ko: '패트론 키 전용',
            zh: '贊助金鑰殿堂',
            vi: 'Phòng Patron Key',
            hi: 'पैट्रन की कक्ष',
            es: 'Patron Key',
            en: 'Patron Key',
          })}
        </span>
        {patronUnlocked ? (
          <KeyRound className="w-3 h-3 text-[#C9A25E]" aria-label="Patron Key unlocked" />
        ) : (
          <Lock className="w-3 h-3 text-[#C9A25E]/65" aria-label="Patron Key required" />
        )}
      </div>
      <div className="flex flex-col gap-0.5">
        {PATRON_CHAMBER_IDS.map((id) => renderNavItem(id, onAfterSelect))}
      </div>

      {/* Subtle Left-Margin Patronage Slot (Desktop only, contained inside rail) */}
      {!onAfterSelect && (
        <div className="hidden xl:block mt-auto pt-3">
          <SubtleAdCard
            slotKey="left-rail-sponsored"
            adSlot={LEFT_PANEL_AD_SLOT_ID}
            portal={activePortal}
            variant="compact"
            alwaysShowFrame
          />
        </div>
      )}
    </nav>
  );

  return (
    <>
      {/* Desktop Floating Rounded Liquid Glass Left Island */}
      <aside className="relative z-40 h-full min-h-0 overflow-hidden hidden lg:flex w-[224px] xl:w-[236px] shrink-0 flex-col rounded-[26px] liquid-glass-island select-none">
        <ThemeAtmosphereLayer slot="left-rail" />
        {railContent()}
      </aside>

      {/* Mobile Slide-Over Liquid Glass Sheet */}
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
            {railContent(onCloseMobile)}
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
  onOpenGuide: () => void;
  onOpenDm: () => void;
  hasUnreadDm: boolean;
}

/**
 * Wide-Desktop Ambient Temple Companion Panel (`xl:flex`, static docked right).
 * Borderless tonal frosted column showing contextual daily resonance, active
 * language/voice status, and unobtrusive collapsible AdSense squares.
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
  void onSelectPortal;
  const [audioState, setAudioState] = useState<JungleAudioState>(() =>
    jungleAudioEngine.getState()
  );
  const [speechActive, setSpeechActive] = useState(false);
  const [activePopover, setActivePopover] = useState<'calendar' | 'weather' | null>(null);
  const [calendarFocusDateKey, setCalendarFocusDateKey] = useState<string | null>(null);
  const [eventsVersion, setEventsVersion] = useState(0);
  const [weather, setWeather] = useState<LocalWeatherData | null>(() =>
    getCachedLocalWeather()
  );
  const todayCardRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => jungleAudioEngine.subscribe(setAudioState), []);
  useEffect(() => subscribeSpeechSync((s) => setSpeechActive(s.active)), []);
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
  const activeLangMeta =
    SUPPORTED_LANGUAGES.find((item) => item.code === lang) || SUPPORTED_LANGUAGES[0];
  const activeSoundscape =
    AMBIENT_SOUNDSCAPES.find((s) => s.id === audioState.activeSoundscape) ||
    AMBIENT_SOUNDSCAPES[AMBIENT_SOUNDSCAPES.length - 1];

  const dailyEnergy = React.useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const seedStr = `${todayKey}|${profile.dob || 'sanctuary'}|${astro?.lifePathNumber || 7}`;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const h = Math.abs(hash);
    return {
      luck: 2 + (h % 4), // 2..5
      heart: 2 + ((h >> 3) % 4), // 2..5
      shadow: 1 + ((h >> 6) % 5), // 1..5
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
      icon: <Sparkles className="w-3.5 h-3.5 text-[#F3DFB6] shrink-0" />,
      filledClass: 'bg-[#D4AF6A] shadow-[0_0_7px_rgba(212,175,106,0.9)]',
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
      icon: <Heart className="w-3.5 h-3.5 text-[#7AE0C4] shrink-0" />,
      filledClass: 'bg-[#4FC4A4] shadow-[0_0_7px_rgba(79,196,164,0.85)]',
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
      icon: <Moon className="w-3.5 h-3.5 text-[#E87A90] shrink-0" />,
      filledClass: 'bg-[#C91834] shadow-[0_0_7px_rgba(201,24,52,0.9)]',
    },
  ];

  const compactDateLabel = React.useMemo(
    () => formatCompactShortDate(new Date(), lang),
    [lang]
  );

  const nextEventBadge = React.useMemo(
    () => getNextCompactEventBadge(new Date(), lang, profile),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, profile.dob, eventsVersion]
  );

  const greetingHeading =
    profile.signedIn && profile.email
      ? occasion.greetingPrimary
      : t(lang, {
          th: 'ยินดีต้อนรับ ผู้เยี่ยมชม',
          ja: 'ようこそ、ゲストさん',
          ko: '환영합니다, 게스트님',
          zh: '歡迎光臨，訪客',
          vi: 'Chào mừng, Khách',
          hi: 'स्वागत है, अतिथि',
          es: 'Bienvenido, Invitado',
          en: 'Welcome, Guest',
        });

  const handleToggleCalendar = (focusDateKey: string | null = null) => {
    setCalendarFocusDateKey(focusDateKey);
    setActivePopover((prev) =>
      prev === 'calendar' && focusDateKey === calendarFocusDateKey ? null : 'calendar'
    );
  };

  const handleToggleWeather = () => {
    setActivePopover((prev) => (prev === 'weather' ? null : 'weather'));
  };

  return (
    <aside className="relative z-40 h-full min-h-0 overflow-hidden hidden xl:flex w-[268px] shrink-0 flex-col rounded-[26px] liquid-glass-island select-none">
      {/* Unclipped High Perch: Crow / Raven watching quietly from the upper outer corner above SubtleAdCard */}
      <ThemeAtmosphereLayer slot="right-rail" />

      <div className="relative z-20 flex-1 min-h-0 overflow-y-auto no-scrollbar p-2.5 flex flex-col gap-2.5">
        {/* Compact Supplementary Today Strip (2-line header + independent Date/Calendar & Weather toggles) */}
        <div
          ref={todayCardRef}
          className="relative w-full overflow-hidden rounded-[20px] liquid-glass border border-[#C9A25E]/22 bg-gradient-to-br from-[#1C1713]/92 via-[#15110E]/92 to-[#100D0B]/96"
        >
          {/* Subtle Renaissance Codex astrolabe ink watermark */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            fill="none"
            className="pointer-events-none absolute -top-9 -right-9 w-28 h-28 opacity-[0.14]"
          >
            <circle cx="90" cy="90" r="76" stroke="#C9A25E" strokeWidth="0.7" />
            <circle cx="90" cy="90" r="54" stroke="#C9A25E" strokeWidth="0.6" strokeDasharray="2 4" />
            <circle cx="90" cy="90" r="30" stroke="#EAD5A7" strokeWidth="0.55" />
            <line x1="10" y1="90" x2="170" y2="90" stroke="#C9A25E" strokeWidth="0.5" />
            <line x1="90" y1="10" x2="90" y2="170" stroke="#C9A25E" strokeWidth="0.5" />
          </svg>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(201,162,94,0.10),transparent_58%)]"
          />

          <div className="relative z-10 p-3 space-y-2">
            {/* Compact 2-Line Header */}
            <div className="space-y-1.5">
              {/* Line 1: Greeting + Small Clickable Weather Pill */}
              <div className="flex items-center justify-between gap-2 min-w-0">
                <p
                  title={greetingHeading}
                  className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#F3ECE0] leading-tight truncate min-w-0"
                >
                  {greetingHeading}
                </p>
                <button
                  type="button"
                  onClick={handleToggleWeather}
                  aria-expanded={activePopover === 'weather'}
                  aria-label={t(lang, {
                    th: 'เปิดดูพยากรณ์อากาศ',
                    ja: '天気予報を開く',
                    ko: '날씨 예보 열기',
                    zh: '展開天氣預報',
                    vi: 'Mở dự báo thời tiết',
                    hi: 'मौसम पूर्वानुमान खोलें',
                    es: 'Abrir pronóstico del tiempo',
                    en: 'Toggle compact weather forecast',
                  })}
                  className={`liquid-press inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono-tabular font-semibold border transition-colors shrink-0 ${
                    activePopover === 'weather'
                      ? 'bg-[#C9A25E]/22 border-[#C9A25E]/65 text-[#FFF4DC]'
                      : 'bg-white/[0.06] border-white/[0.12] text-white/90 hover:border-[#C9A25E]/45 hover:bg-white/[0.11]'
                  }`}
                >
                  <WeatherMoodIcon
                    mood={weather?.mood}
                    isNight={weather?.isNight}
                    className="w-3 h-3 shrink-0"
                  />
                  <span>{typeof weather?.tempC === 'number' ? `${weather.tempC}°C` : '--'}</span>
                </button>
              </div>

              {/* Line 2: Compact Date + Next-Event Badge (both open independent Calendar popover) */}
              <div className="flex items-center justify-between gap-1.5 text-[11px] min-w-0">
                <button
                  type="button"
                  onClick={() => handleToggleCalendar(null)}
                  aria-expanded={activePopover === 'calendar'}
                  aria-label={t(lang, {
                    th: 'เปิดปฏิทิน',
                    ja: 'カレンダーを開く',
                    ko: '달력 열기',
                    zh: '展開日曆',
                    vi: 'Mở lịch',
                    hi: 'कैलेंडर खोलें',
                    es: 'Abrir calendario',
                    en: 'Open monthly calendar',
                  })}
                  className={`inline-flex items-center gap-1 rounded-md px-1 py-0.5 -ml-1 transition-colors min-w-0 ${
                    activePopover === 'calendar'
                      ? 'text-[#EAD5A7] bg-white/[0.06]'
                      : 'text-white/70 hover:text-[#F3ECE0] hover:bg-white/[0.05]'
                  }`}
                >
                  <CalendarDays className="w-3 h-3 text-[#C9A25E] shrink-0" />
                  <span className="truncate font-medium">{compactDateLabel}</span>
                </button>

                {nextEventBadge && (
                  <button
                    type="button"
                    onClick={() => handleToggleCalendar(nextEventBadge.dateKey)}
                    title={nextEventBadge.event.title}
                    className={`liquid-press inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono-tabular font-medium border transition-colors shrink-0 max-w-[132px] ${
                      activePopover === 'calendar' && calendarFocusDateKey === nextEventBadge.dateKey
                        ? 'bg-[#C9A25E]/24 border-[#C9A25E]/65 text-[#FFF4DC]'
                        : 'bg-[#C9A25E]/[0.10] border-[#C9A25E]/28 text-[#EAD5A7] hover:bg-[#C9A25E]/20 hover:border-[#C9A25E]/50'
                    }`}
                  >
                    <span className="truncate">{nextEventBadge.label}</span>
                    <ChevronRight className="w-2.5 h-2.5 opacity-70 shrink-0" />
                  </button>
                )}
              </div>
            </div>

            {/* Compact Zodiac + Life Path Row */}
            {astro && (
              <div className="pt-1.5 border-t border-white/[0.08] flex items-center justify-between gap-2 text-[11.5px] text-white/90">
                <div className="flex items-center gap-1.5 min-w-0">
                  <ZodiacCrest
                    signId={astro.westernSign.id}
                    symbol={astro.westernSign.symbol}
                    size="sm"
                  />
                  <span className="truncate font-semibold">
                    {astro.westernSign.name[lang]}
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] text-[#EAD5A7]/80 shrink-0">
                  #{astro.lifePathNumber}
                </span>
              </div>
            )}

            {/* Compact Visual 3-Icon Energy Meter (Luck · Heart · Shadow) */}
            <div
              className="pt-1.5 border-t border-white/[0.08] space-y-1"
              aria-label="Daily energy meter"
            >
              {energyMeters.map((meter) => (
                <div
                  key={meter.id}
                  className="flex items-center justify-between gap-2"
                  aria-label={`${meter.label}: ${meter.score} of 5`}
                >
                  <div className="inline-flex items-center gap-1.5 min-w-0">
                    {meter.icon}
                    <span className="text-[11px] font-normal text-white/75 truncate">
                      {meter.label}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((pip) => (
                      <span
                        key={pip}
                        className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                          pip <= meter.score ? meter.filledClass : 'bg-white/12'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Compact Language & Audio Box (tightened padding so Patronage stays above the fold) */}
        <div className="rounded-[18px] liquid-glass px-3 py-2 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-white">
              <Globe className="w-3 h-3 text-[#F3DFB6]" />
              <span>{activeLangMeta.nativeLabel}</span>
            </span>
            <span className="font-mono-tabular text-[10.5px] font-normal text-white/55">
              {getSpeechLocaleForLang(lang)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() =>
                jungleAudioEngine.setAsmrPlaying(!audioState.asmrPlaying, activePortal)
              }
              className={`liquid-press flex-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                audioState.asmrPlaying
                  ? 'bg-white/[0.16] text-white border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                  : 'bg-white/[0.05] text-white/75 border-white/[0.1] hover:text-white hover:bg-white/[0.1]'
              }`}
            >
              {audioState.asmrPlaying ? (
                <Volume2 className="w-3 h-3 shrink-0" />
              ) : (
                <VolumeX className="w-3 h-3 shrink-0" />
              )}
              <span className="truncate">
                {activeSoundscape.labels[lang] || activeSoundscape.labels.en}
              </span>
            </button>

            {speechActive && (
              <button
                type="button"
                onClick={() => stopSpeaking()}
                title="Stop narration"
                className="liquid-press inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/[0.16] text-[#F3DFB6] border border-white/25 hover:bg-white/[0.24] shrink-0"
              >
                <Headphones className="w-3 h-3 animate-pulse" />
              </button>
            )}
          </div>
        </div>

        {/* Vertical Frosted-Glass AdSense Placement (Visible Above the Fold) */}
        <div className="hidden xl:flex flex-col w-full shrink-0">
          <SubtleAdCard
            slotKey="right-rail-sponsored"
            adSlot={RIGHT_PANEL_AD_SLOT_ID}
            portal={activePortal}
            alwaysShowFrame
          />
        </div>

        {/* Quiet Temple Links */}
        <div className="mt-auto pt-2 flex items-center justify-between gap-1.5 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onOpenDm}
            className="group liquid-press relative flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-medium text-white/65 hover:text-white hover:bg-white/[0.08]"
          >
            <MessageCircle className="w-3.5 h-3.5 cue-icon-anim" />
            <span>
              {t(lang, {
                th: 'ข้อความ',
                ja: '便り',
                ko: '소식',
                zh: '私訊',
                vi: 'Tin',
                hi: 'संदेश',
                es: 'Mensajes',
                en: 'Inbox',
              })}
            </span>
            {hasUnreadDm && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#E04864] shadow-[0_0_6px_rgba(224,72,100,0.95)]" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="group liquid-press flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-medium text-white/65 hover:text-white hover:bg-white/[0.08]"
          >
            <BookOpen className="w-3.5 h-3.5 cue-icon-anim" />
            <span>
              {t(lang, {
                th: 'คู่มือ',
                ja: '案内',
                ko: '안내',
                zh: '指南',
                vi: 'HD',
                hi: 'गाइड',
                es: 'Guía',
                en: 'Guide',
              })}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            title="Settings"
            className="group liquid-press inline-flex items-center justify-center w-8 h-8 rounded-full text-white/65 hover:text-white hover:bg-white/[0.08] shrink-0"
          >
            <Compass className="w-3.5 h-3.5 cue-icon-anim" />
          </button>
        </div>
      </div>

      {/* Independent Lightweight Calendar Popover */}
      <SidebarCalendarPopover
        open={activePopover === 'calendar'}
        onClose={() => setActivePopover(null)}
        lang={lang}
        profile={profile}
        initialDateKey={calendarFocusDateKey}
        anchorRef={todayCardRef}
        onEventsMutated={() => setEventsVersion((v) => v + 1)}
      />

      {/* Independent Lightweight Weather Popover */}
      <SidebarWeatherPopover
        open={activePopover === 'weather'}
        onClose={() => setActivePopover(null)}
        lang={lang}
        regionLabel={occasion.regionLabel}
        weather={weather}
        onWeatherChange={setWeather}
        anchorRef={todayCardRef}
      />
    </aside>
  );
};
