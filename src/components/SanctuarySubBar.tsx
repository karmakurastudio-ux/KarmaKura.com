import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  Bird,
  Clock,
  CloudRain,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Headphones,
  MessageCircle,
  Mic,
  Moon,
  Orbit,
  Palette,
  PawPrint,
  Pause,
  Play,
  Search,
  Sparkles,
  Square,
  Trees,
  Volume2,
  VolumeX,
  Waves,
  X,
} from 'lucide-react';
import { Language, PortalId } from '../types';
import { PORTAL_ORDER, PORTALS, t, UI_COPY } from '../lib/i18n';
import { getPortalHref } from '../lib/seoRoutes';
import { PortalVisualIcon } from './PortalVisualIcon';
import {
  pickSacredText,
  SACRED_TRADITIONS,
  SacredTraditionId,
  TRADITION_ORDER,
} from '../data/sacredWisdomData';
import {
  LIVING_ANIMAL_ROSTER,
  LivingAnimalKind,
  LivingBirdKind,
} from './LivingSanctuaryAnimals';
import {
  ActiveBirdSpecies,
  ActiveGroundSpecies,
  useCompanionSquad,
} from '../lib/companionSquadStore';
import {
  AMBIENT_SOUNDSCAPES,
  AmbientSoundscapeId,
  formatSleepRemaining,
  jungleAudioEngine,
  JungleAudioState,
  SLEEP_TIMER_PRESETS,
} from '../lib/jungleAudioEngine';
import {
  getSpeechLocaleForLang,
  getVoicePersona,
  previewVoicePersona,
  setVoicePersona,
  stopSpeaking,
  subscribeSpeechSync,
  subscribeVoicePersona,
  VoicePersona,
} from '../lib/soundAndVoice';
import { TraditionGuideSilhouette } from './TraditionGuideSilhouette';
import { KarmakuraLogoMark } from './BrandVisuals';
import {
  getSanctuaryThemesTitle,
  getUnlockedSanctuaryThemes,
  SANCTUARY_THEME_ORDER,
  SANCTUARY_THEMES,
  SanctuaryThemeId,
  setSanctuaryOverlayOpen,
  useSanctuaryTheme,
} from '../lib/sanctuaryThemes';

interface SanctuarySubBarProps {
  lang: Language;
  activePortal: PortalId;
  activeTradition: SacredTraditionId;
  onSelectTradition: (id: SacredTraditionId) => void;
  onSelectPortal?: (portal: PortalId) => void;
  activeAnimal: LivingAnimalKind;
  onSelectAnimal: (animalId: LivingAnimalKind, companionId: string) => void;
  birdKind: LivingBirdKind;
  onSelectBird: (bird: LivingBirdKind) => void;
  hasUnreadDm: boolean;
  onOpenDm: () => void;
  onOpenGuide: () => void;
  onOpenSettings: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isAdmin: boolean;
  onOpenAdminStudio: () => void;
}

type DockMenuId =
  | 'none'
  | 'traditions'
  | 'themes'
  | 'animals'
  | 'ambience'
  | 'audio'
  | 'voice'
  | 'quick_oracle'
  | 'messages'
  | 'guide'
  | 'chambers';

interface PopoverCoords {
  bottom: number;
  left: number;
  caretX: number;
  width: number;
}

function SoundscapeIcon({ id, className }: { id: AmbientSoundscapeId; className?: string }) {
  switch (id) {
    case 'jungle':
      return <Trees className={className} />;
    case 'night_rain':
      return <CloudRain className={className} />;
    case 'ocean':
      return <Waves className={className} />;
    case 'fireplace':
      return <Flame className={className} />;
    case 'temple_bowl':
      return <Bell className={className} />;
    case 'observatory':
      return <Clock className={className} />;
    case 'celestial':
      return <Orbit className={className} />;
    case 'mute':
    default:
      return <VolumeX className={className} />;
  }
}

const POPOVER_WIDTH_PX: Partial<Record<DockMenuId, number>> = {
  traditions: 336,
  themes: 420,
  animals: 336,
  ambience: 312,
  audio: 284,
  voice: 292,
  quick_oracle: 296,
  messages: 276,
  guide: 276,
  chambers: 344,
};

/**
 * Static docked bottom button bar for the Wise Wizard Temple shell.
 * ALL popovers render via React Portal (`document.body`) at `z-[70]` anchored
 * directly above the pressed trigger button so they NEVER clip behind any bar.
 */
export const SanctuarySubBar: React.FC<SanctuarySubBarProps> = ({
  lang,
  activePortal,
  activeTradition,
  onSelectTradition,
  onSelectPortal,
  activeAnimal,
  onSelectAnimal,
  birdKind,
  onSelectBird,
  hasUnreadDm,
  onOpenDm,
  onOpenGuide,
  onOpenSettings,
  darkMode,
  onToggleDarkMode,
  isAdmin,
  onOpenAdminStudio,
}) => {
  void onOpenSettings;
  void onToggleDarkMode;
  void isAdmin;
  void onOpenAdminStudio;
  const copy = UI_COPY[lang];
  const {
    themeId: activeSanctuaryThemeId,
    effectiveTheme: effectiveSanctuaryTheme,
    previewThemeId,
    theme: activeSanctuaryTheme,
    setTheme: setSanctuaryTheme,
    setPreviewTheme,
  } = useSanctuaryTheme();
  const [unlockedThemes, setUnlockedThemes] = useState<SanctuaryThemeId[]>(() =>
    getUnlockedSanctuaryThemes()
  );
  const {
    squad: companionSquad,
    maxGround,
    maxBird,
    toggleGround,
    toggleBird,
    clearGround,
    clearBirds,
  } = useCompanionSquad();
  const [openMenu, setOpenMenu] = useState<DockMenuId>('none');
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const [audioState, setAudioState] = useState<JungleAudioState>(() => jungleAudioEngine.getState());
  const [voicePersona, setVoicePersonaState] = useState<VoicePersona>(() => getVoicePersona());
  const [speechActive, setSpeechActive] = useState(false);
  const [sleepNowMs, setSleepNowMs] = useState(() => Date.now());
  const [dockSearch, setDockSearch] = useState('');
  const [dockSearchOpen, setDockSearchOpen] = useState(false);
  const [dockSearchPos, setDockSearchPos] = useState<{ bottom: number; left: number; width: number }>({
    bottom: 64,
    left: 16,
    width: 280,
  });

  const barRef = useRef<HTMLElement | null>(null);
  const portalCardRef = useRef<HTMLDivElement | null>(null);
  const dockSearchRef = useRef<HTMLDivElement | null>(null);
  const dockSearchPortalRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Partial<Record<DockMenuId, HTMLButtonElement | null>>>({});

  const matchingDockChambers = React.useMemo(() => {
    const q = dockSearch.trim().toLowerCase();
    if (!q) return PORTAL_ORDER.slice(0, 7);
    return PORTAL_ORDER.filter((id) => {
      const meta = PORTALS[id];
      return (
        id.includes(q) ||
        meta.shortTitle[lang].toLowerCase().includes(q) ||
        meta.title[lang].toLowerCase().includes(q) ||
        meta.shortTitle.en.toLowerCase().includes(q)
      );
    }).slice(0, 8);
  }, [dockSearch, lang]);

  useEffect(() => {
    if (!dockSearchOpen) return;
    const syncPos = () => {
      if (!dockSearchRef.current) return;
      const rect = dockSearchRef.current.getBoundingClientRect();
      const targetWidth = Math.min(Math.max(rect.width, 250), window.innerWidth - 24);
      const centerX = rect.left + rect.width / 2;
      const left = Math.max(12, Math.min(centerX - targetWidth / 2, window.innerWidth - targetWidth - 12));
      setDockSearchPos({
        bottom: Math.max(16, window.innerHeight - rect.top + 10),
        left,
        width: targetWidth,
      });
    };
    syncPos();
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        dockSearchRef.current &&
        !dockSearchRef.current.contains(target) &&
        (!dockSearchPortalRef.current || !dockSearchPortalRef.current.contains(target))
      ) {
        setDockSearchOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDockSearchOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    window.addEventListener('resize', syncPos);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
      window.removeEventListener('resize', syncPos);
    };
  }, [dockSearchOpen]);

  useEffect(() => jungleAudioEngine.subscribe(setAudioState), []);
  useEffect(() => subscribeVoicePersona(setVoicePersonaState), []);
  useEffect(() => subscribeSpeechSync((s) => setSpeechActive(s.active)), []);

  useEffect(() => {
    if (!audioState.sleepTimerEndMs) return;
    setSleepNowMs(Date.now());
    const id = window.setInterval(() => setSleepNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [audioState.sleepTimerEndMs]);

  const computeCoords = useCallback((id: DockMenuId): PopoverCoords | null => {
    if (id === 'none' || typeof window === 'undefined') return null;
    const trigger = btnRefs.current[id];
    if (!trigger) return null;
    const rect = trigger.getBoundingClientRect();
    const targetWidth = Math.min(window.innerWidth - 24, POPOVER_WIDTH_PX[id] || 300);
    const triggerCenterX = rect.left + rect.width / 2;
    const clampedLeft = Math.max(
      12,
      Math.min(triggerCenterX - targetWidth / 2, window.innerWidth - targetWidth - 12)
    );
    const caretX = Math.max(18, Math.min(triggerCenterX - clampedLeft, targetWidth - 18));
    return {
      bottom: Math.max(16, window.innerHeight - rect.top + 12),
      left: clampedLeft,
      caretX,
      width: targetWidth,
    };
  }, []);

  useLayoutEffect(() => {
    if (openMenu === 'none') {
      setCoords(null);
      return;
    }
    setCoords(computeCoords(openMenu));
    const onReflow = () => setCoords(computeCoords(openMenu));
    window.addEventListener('resize', onReflow);
    window.addEventListener('scroll', onReflow, true);
    return () => {
      window.removeEventListener('resize', onReflow);
      window.removeEventListener('scroll', onReflow, true);
    };
  }, [openMenu, computeCoords]);

  useEffect(() => {
    setSanctuaryOverlayOpen('dock-popover', openMenu !== 'none');
    if (openMenu !== 'themes') {
      setPreviewTheme(null);
    } else {
      setUnlockedThemes(getUnlockedSanctuaryThemes());
    }
    return () => {
      setSanctuaryOverlayOpen('dock-popover', false);
      setPreviewTheme(null);
    };
  }, [openMenu, setPreviewTheme]);

  useEffect(() => {
    if (openMenu === 'none') return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (barRef.current?.contains(target)) return;
      if (portalCardRef.current?.contains(target)) return;
      setOpenMenu('none');
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu('none');
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [openMenu]);

  const toggleMenu = (id: DockMenuId) => {
    // Open DM / Inbox and Guide directly as seamless slide-over drawers — no jarring intermediate popup.
    if (id === 'messages') {
      setOpenMenu('none');
      onOpenDm();
      return;
    }
    if (id === 'guide') {
      setOpenMenu('none');
      onOpenGuide();
      return;
    }
    setOpenMenu((prev) => (prev === id ? 'none' : id));
  };

  const toggleRain = () => {
    jungleAudioEngine.setAsmrPlaying(!audioState.asmrPlaying, activePortal);
  };

  const toggleSfx = () => {
    jungleAudioEngine.setSfxEnabled(!audioState.sfxEnabled);
  };

  const activeSoundscapeMeta =
    AMBIENT_SOUNDSCAPES.find((s) => s.id === audioState.activeSoundscape) ||
    AMBIENT_SOUNDSCAPES[AMBIENT_SOUNDSCAPES.length - 1];

  const labels = {
    traditionsHeader: t(lang, {
      th: 'สายธารปัญญา',
      ja: '聖なる伝統',
      ko: '신성한 전통',
      zh: '神聖傳統',
      vi: 'Truyền Thống',
      hi: 'पवित्र परंपराएँ',
      es: 'Tradiciones',
      en: 'Traditions',
    }),
    eightPaths: t(lang, {
      th: '8 แนวทาง',
      ja: '8つの道',
      ko: '8가지 길',
      zh: '8 大流派',
      vi: '8 Con Đường',
      hi: '8 मार्ग',
      es: '8 Sendas',
      en: '8 Paths',
    }),
    animals: t(lang, {
      th: 'สัตว์นำทาง',
      ja: '精霊アニマル',
      ko: '영적 동물',
      zh: '守護動物',
      vi: 'Linh Thú',
      hi: 'प्राणी साथी',
      es: 'Compañeros',
      en: 'Companions',
    }),
    rainforest: t(lang, {
      th: 'เสียงบรรยากาศ',
      ja: 'アンビエント音',
      ko: '환경 사운드',
      zh: '環境音景',
      vi: 'Âm Thanh Nền',
      hi: 'परिवेश ध्वनि',
      es: 'Ambience',
      en: 'Ambience',
    }),
    audio: t(lang, {
      th: 'เสียง',
      ja: '音量',
      ko: '소리',
      zh: '音量',
      vi: 'Âm lượng',
      hi: 'ध्वनि',
      es: 'Sonido',
      en: 'Sound',
    }),
    voice: t(lang, {
      th: 'เสียงพูด',
      ja: '音声',
      ko: '음성',
      zh: '語音',
      vi: 'Giọng nói',
      hi: 'वाणी',
      es: 'Voz',
      en: 'Voice',
    }),
    quickOracle: t(lang, {
      th: 'เปิดคำพยากรณ์ด่วน',
      ja: 'クイック占い',
      ko: '빠른 신탁',
      zh: '快速占卜',
      vi: 'Gợi ý nhanh',
      hi: 'त्वरित संकेत',
      es: 'Oráculo rápido',
      en: 'Quick Pick',
    }),
    messages: t(lang, {
      th: 'ข้อความ',
      ja: 'メッセージ',
      ko: '메시지',
      zh: '私訊',
      vi: 'Tin Nhắn',
      hi: 'संदेश',
      es: 'Mensajes',
      en: 'Messages',
    }),
    guide: t(lang, {
      th: 'คู่มือวิหาร',
      ja: 'ガイド',
      ko: '안내',
      zh: '聖殿指南',
      vi: 'Hướng Dẫn',
      hi: 'मार्गदर्शिका',
      es: 'Guía',
      en: 'Guide',
    }),
    chambers: t(lang, {
      th: 'ห้องทั้งหมด',
      ja: '全チャンバー',
      ko: '모든 공간',
      zh: '所有空間',
      vi: 'Các phòng',
      hi: 'सभी कक्ष',
      es: 'Cámaras',
      en: 'Chambers',
    }),
    rest: t(lang, {
      th: 'พักก่อน',
      ja: 'お休み',
      ko: '숨기기',
      zh: '休息',
      vi: 'Nghỉ',
      hi: 'छुपाएँ',
      es: 'Descansar',
      en: 'Rest',
    }),
    tabBird: t(lang, {
      th: 'นกประจำแท็บ',
      ja: 'タブの小鳥',
      ko: '탭 작은 새',
      zh: '頁籤飛鳥',
      vi: 'Chim Nhỏ',
      hi: 'टैब पक्षी',
      es: 'Ave del Menú',
      en: 'Tab Bird',
    }),
    robin: t(lang, {
      th: 'โรบิน',
      ja: 'コマドリ',
      ko: '울새',
      zh: '知更鳥',
      vi: 'Oanh',
      hi: 'रॉबिन',
      es: 'Petirrojo',
      en: 'Robin',
    }),
    mysticBird: t(lang, {
      th: 'วิหค',
      ja: '霊鳥',
      ko: '신비 새',
      zh: '靈鳥',
      vi: 'Linh Điểu',
      hi: 'दिव्य पक्षी',
      es: 'Mística',
      en: 'Mystic',
    }),
    off: t(lang, {
      th: 'ปิด',
      ja: 'オフ',
      ko: '끄기',
      zh: '關閉',
      vi: 'Tắt',
      hi: 'बंद',
      es: 'No',
      en: 'Off',
    }),
    volume: t(lang, {
      th: 'ระดับเสียง',
      ja: '音量',
      ko: '음량',
      zh: '音量',
      vi: 'Âm lượng',
      hi: 'ध्वनि स्तर',
      es: 'Volumen',
      en: 'Volume',
    }),
    tabPairing: t(lang, {
      th: 'ปรับเสียงตามแท็บอัตโนมัติ',
      ja: 'タブに自動連動',
      ko: '탭별 자동 전환',
      zh: '隨分頁自動切換',
      vi: 'Tự đổi theo mục',
      hi: 'टैब अनुसार ध्वनि',
      es: 'Emparejar con pestaña',
      en: 'Auto-match tabs',
    }),
    openFull: t(lang, {
      th: 'เปิดหน้าต่างเต็ม',
      ja: 'すべて開く',
      ko: '전체 열기',
      zh: '展開完整視窗',
      vi: 'Mở đầy đủ',
      hi: 'पूरा खोलें',
      es: 'Abrir completo',
      en: 'Open full view',
    }),
    chimes: t(lang, {
      th: 'เสียงกระดิ่ง',
      ja: 'チャイム',
      ko: '차임음',
      zh: '音效',
      vi: 'Chuông',
      hi: 'घंटी',
      es: 'Efectos',
      en: 'SFX Chimes',
    }),
  };

  const isLightDock = activeSanctuaryTheme.isLight;

  const dockBtnClass = (active: boolean) =>
    `group liquid-press relative inline-flex items-center justify-center w-6 h-6 p-0 rounded-full hover:scale-[1.05] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] shrink-0 border ${
      active
        ? isLightDock
          ? 'bg-[#6F8B5F]/20 text-[#231F20] border-[#6F8B5F]/65 shadow-[0_4px_12px_rgba(94,121,78,0.18)]'
          : 'bg-white/[0.18] text-white border-white/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_8px_24px_rgba(0,0,0,0.4)]'
        : isLightDock
          ? 'bg-[#FAF8F6]/75 text-[#342D2F] border-[#F2A7C3]/65 hover:text-[#231F20] hover:bg-[#F2A7C3]/25 hover:border-[#6F8B5F]/55'
          : 'bg-white/[0.05] text-white/80 border-white/[0.12] hover:text-white hover:bg-white/[0.12] hover:border-white/24 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
    }`;

  const renderPopoverBody = () => {
    switch (openMenu) {
      case 'traditions':
        return (
          <div className="space-y-2.5">
            <div className="px-1 flex items-center justify-between text-xs font-semibold text-[#F3DFB6]">
              <span>{labels.traditionsHeader}</span>
              <span className="text-[#B8A3A8] font-normal">{labels.eightPaths}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {TRADITION_ORDER.map((id) => {
                const trad = SACRED_TRADITIONS[id];
                const selected = activeTradition === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onSelectTradition(id);
                      setOpenMenu('none');
                    }}
                    className={`flex items-center gap-2 px-2.5 py-2 min-h-[40px] rounded-xl text-left transition-all ${
                      selected
                        ? isLightDock
                          ? 'bg-[#6F8B5F]/18 ring-1 ring-inset ring-[#6F8B5F]/65 text-[#231F20]'
                          : 'bg-[#9E0B22]/38 ring-1 ring-inset ring-[#D4AF6A]/70 text-[#F5ECE6]'
                        : isLightDock
                          ? 'bg-[#F7EFF2]/80 ring-1 ring-inset ring-[#F2A7C3]/55 text-[#342D2F] hover:bg-[#F2A7C3]/28'
                          : 'bg-white/[0.03] ring-1 ring-inset ring-white/[0.06] text-[#E6D9DC] hover:bg-[#9E0B22]/18 hover:ring-[#D4AF6A]/45'
                    }`}
                  >
                    <TraditionGuideSilhouette
                      tradition={id}
                      framed
                      accentColor={trad.colors.canvasAccent}
                      className="w-3.5 h-3.5 shrink-0"
                    />
                    <span className="text-xs font-semibold leading-snug">
                      {pickSacredText(trad.title, lang, false)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'themes': {
        const inspectedTheme = previewThemeId
          ? SANCTUARY_THEMES[previewThemeId]
          : activeSanctuaryTheme;
        const isPreviewing = Boolean(previewThemeId && previewThemeId !== activeSanctuaryThemeId);
        const unlockedCount = unlockedThemes.length;
        const totalThemes = SANCTUARY_THEME_ORDER.length;
        const isLightPanel = activeSanctuaryTheme.isLight;

        const handleSelectTheme = (id: SanctuaryThemeId) => {
          const item = SANCTUARY_THEMES[id];
          setPreviewTheme(null);
          setSanctuaryTheme(id);
          setUnlockedThemes(getUnlockedSanctuaryThemes());
          jungleAudioEngine.playThemeSwitchChime(item.chimeFreqs);
        };

        return (
          <div className="space-y-2.5">
            {/* Header + Collection Progress */}
            <div className="px-0.5 flex items-center justify-between gap-2">
              <span className={`text-[13px] font-semibold tracking-[-0.015em] ${isLightPanel ? 'text-[#231F20]' : 'text-white'}`}>
                {getSanctuaryThemesTitle(lang)}
              </span>
              <span className={`font-mono-tabular text-[11px] font-normal whitespace-nowrap ${isLightPanel ? 'text-[#61565A]' : 'text-white/60'}`}>
                {unlockedCount}/{totalThemes} attuned
              </span>
            </div>

            {/* Live "Preview Aura" Swatch Bar */}
            <div
              className="relative overflow-hidden rounded-2xl px-3 py-2.5 border transition-colors duration-200"
              style={{
                background: inspectedTheme.isLight
                  ? `linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(242, 167, 195, 0.24) 100%)`
                  : `linear-gradient(135deg, rgba(16, 13, 18, 0.88) 0%, ${inspectedTheme.ledHex}24 100%)`,
                borderColor: `${inspectedTheme.borderHex}88`,
                boxShadow: `inset 0 1px 0 ${inspectedTheme.ledSecondaryHex}33`,
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 top-0 h-[1.5px]"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, ${inspectedTheme.ledHex} 45%, ${inspectedTheme.ledSecondaryHex} 55%, transparent 100%)`,
                  boxShadow: `0 0 10px ${inspectedTheme.ledGlowRgba}`,
                }}
              />
              <div className="flex items-center gap-2.5">
                <KarmakuraLogoMark themeId={inspectedTheme.id} className="w-8 h-8 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`text-xs font-semibold truncate ${inspectedTheme.isLight ? 'text-[#231F20]' : 'text-white'}`}>
                      {inspectedTheme.name}
                    </span>
                    <span
                      className="text-[10px] font-medium shrink-0"
                      style={{ color: inspectedTheme.isLight ? '#C45B82' : inspectedTheme.ledSecondaryHex }}
                    >
                      · {isPreviewing ? 'Preview' : inspectedTheme.badgeLabel}
                    </span>
                  </div>
                  <div className={`text-[10.5px] truncate mt-0.5 ${inspectedTheme.isLight ? 'text-[#61565A]' : 'text-white/65'}`}>
                    {inspectedTheme.auraMood}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (isPreviewing) {
                      handleSelectTheme(inspectedTheme.id);
                    } else {
                      const curIdx = SANCTUARY_THEME_ORDER.indexOf(activeSanctuaryThemeId);
                      const nextId =
                        SANCTUARY_THEME_ORDER[(curIdx + 1) % SANCTUARY_THEME_ORDER.length];
                      setPreviewTheme(nextId);
                    }
                  }}
                  className="liquid-press shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap"
                  style={{
                    background: `${inspectedTheme.ledHex}24`,
                    borderColor: `${inspectedTheme.ledHex}66`,
                    color: inspectedTheme.isLight ? '#231F20' : inspectedTheme.ledSecondaryHex,
                  }}
                >
                  <Eye className="w-3 h-3 shrink-0" />
                  <span>{isPreviewing ? 'Apply' : 'Preview'}</span>
                </button>
              </div>
            </div>

            {/* 4 Handcrafted Bespoke Theme Cards (2x2 Grid) */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2"
              onMouseLeave={() => setPreviewTheme(null)}
            >
              {SANCTUARY_THEME_ORDER.map((id) => {
                const item = SANCTUARY_THEMES[id];
                const selected = activeSanctuaryThemeId === id;
                const isHoveredPreview = previewThemeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onMouseEnter={() => setPreviewTheme(id)}
                    onFocus={() => setPreviewTheme(id)}
                    onClick={() => handleSelectTheme(id)}
                    className="liquid-press group relative overflow-hidden flex items-center gap-2.5 px-2.5 py-2.5 rounded-2xl border transition-all duration-200 text-left"
                    style={{
                      background: item.isLight
                        ? 'linear-gradient(135deg, #FAF8F6 0%, #F4E9ED 100%)'
                        : selected
                          ? `linear-gradient(135deg, ${item.surfaceSecondaryHex} 0%, ${item.surfaceHex} 100%)`
                          : `linear-gradient(135deg, ${item.surfaceSecondaryHex}CC 0%, ${item.surfaceHex}E6 100%)`,
                      borderColor: selected
                        ? item.borderHex
                        : isHoveredPreview
                          ? `${item.borderHex}AA`
                          : `${item.borderHex}55`,
                      boxShadow: selected
                        ? `0 0 0 1px ${item.borderHex}55, 0 8px 20px rgba(0,0,0,0.24)`
                        : 'none',
                    }}
                  >
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-3 top-0 h-[1.5px]"
                        style={{
                          background: `linear-gradient(90deg, transparent, ${item.ledHex}, ${item.ledSecondaryHex}, transparent)`,
                        }}
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="relative w-8 h-8 rounded-xl shrink-0 flex items-center justify-center shadow-inner"
                      style={{
                        background: item.swatch,
                        boxShadow: `inset 0 0 0 1px ${item.borderHex}66`,
                      }}
                    >
                      <KarmakuraLogoMark themeId={id} className="w-7 h-7" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className="flex items-center justify-between gap-1 text-xs font-semibold leading-tight"
                        style={{ color: item.inkHex }}
                      >
                        <span className="truncate">{item.name}</span>
                        <span
                          className="text-[9.5px] font-semibold shrink-0"
                          style={{
                            color: selected
                              ? item.isLight
                                ? '#C45B82'
                                : item.ledSecondaryHex
                              : item.inkMutedHex,
                          }}
                        >
                          {selected ? 'Active' : item.badgeLabel}
                        </span>
                      </span>
                      <span
                        className="block text-[10.5px] leading-snug line-clamp-1 mt-0.5"
                        style={{ color: item.inkMutedHex }}
                      >
                        {item.tagline[lang] || item.tagline.en}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'animals': {
        const groundCount = companionSquad.groundIds.length;
        const birdCount = companionSquad.birdIds.length;

        const handleToggleGround = (id: ActiveGroundSpecies, companionId: string) => {
          toggleGround(id);
          // Keep legacy single-slot prop synced for any secondary listeners
          const willExist = !companionSquad.groundIds.includes(id);
          if (willExist) {
            onSelectAnimal(id, companionId);
          } else {
            const nextFirst = companionSquad.groundIds.find((g) => g !== id);
            if (!nextFirst) onSelectAnimal('none', 'none');
          }
        };

        const handleToggleBird = (id: ActiveBirdSpecies) => {
          toggleBird(id);
          const willExist = !companionSquad.birdIds.includes(id);
          if (willExist) {
            onSelectBird(id);
          } else {
            const nextFirst = companionSquad.birdIds.find((b) => b !== id);
            onSelectBird(nextFirst || 'none');
          }
        };

        return (
          <div className="space-y-3">
            <div className="px-0.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#F3DFB6]">
                  Active Squad
                </div>
                <div className="text-[10px] text-[#B8A3A8] font-mono-tabular">
                  {groundCount}/{maxGround} Ground · {birdCount}/{maxBird} Sky
                </div>
              </div>
              {groundCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearGround();
                    onSelectAnimal('none', 'none');
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-[#B8A3A8] hover:text-[#F5ECE6] bg-white/[0.04] hover:bg-white/[0.1] transition-colors"
                >
                  <EyeOff className="w-3 h-3" />
                  <span>{labels.rest}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {LIVING_ANIMAL_ROSTER.map((pet) => {
                const slotIdx = companionSquad.groundIds.indexOf(pet.id as ActiveGroundSpecies);
                const selected = slotIdx !== -1;
                return (
                  <button
                    key={pet.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleToggleGround(pet.id as ActiveGroundSpecies, pet.companionId)}
                    className={`relative flex items-center justify-between gap-1.5 px-2.5 py-2 min-h-[38px] rounded-xl text-left transition-colors ${
                      selected
                        ? 'bg-[#9E0B22]/38 ring-1 ring-inset ring-[#D4AF6A]/70 text-[#F5ECE6]'
                        : 'bg-white/[0.03] ring-1 ring-inset ring-white/[0.06] text-[#E6D9DC] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: pet.swatch }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold leading-snug truncate">
                        {pet.labels[lang]}
                      </span>
                    </span>
                    {selected && (
                      <span className="text-[9.5px] font-mono-tabular font-bold text-[#F3DFB6] shrink-0">
                        #{slotIdx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-2.5 border-t border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6D9DC]">
                  <Bird className="w-3.5 h-3.5 text-[#D4AF6A]" />
                  <span>
                    {t(lang, {
                      th: 'นกและสัตว์บิน',
                      ja: '飛翔する鳥',
                      ko: '하늘의 새',
                      zh: '飛翔靈鳥',
                      vi: 'Loài chim trời',
                      hi: 'उड़ने वाले पक्षी',
                      es: 'Aves del cielo',
                      en: 'Sky Birds',
                    })}
                  </span>
                </span>
                {birdCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearBirds();
                      onSelectBird('none');
                    }}
                    className="text-[10px] font-semibold text-[#B8A3A8] hover:text-[#F5ECE6]"
                  >
                    {labels.off}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'raven', label: 'Raven' },
                    { id: 'crow', label: 'Crow' },
                    { id: 'owl', label: 'Owl' },
                    { id: 'robin', label: labels.robin },
                    { id: 'mystic_bird', label: labels.mysticBird },
                    { id: 'dino_bird', label: 'Dino Bird' },
                  ] as { id: ActiveBirdSpecies; label: string }[]
                ).map((opt) => {
                  const slotIdx = companionSquad.birdIds.indexOf(opt.id);
                  const selected = slotIdx !== -1;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleToggleBird(opt.id)}
                      className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-full text-[11px] font-semibold transition-colors ${
                        selected
                          ? 'bg-[#9E0B22]/40 ring-1 ring-inset ring-[#D4AF6A]/65 text-[#F5ECE6]'
                          : 'bg-white/[0.04] text-[#B8A3A8] hover:text-[#F5ECE6] hover:bg-white/[0.08]'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {selected && (
                        <span className="text-[9px] font-mono-tabular text-[#F3DFB6]">
                          {slotIdx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      case 'ambience':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[#F3DFB6]">{labels.rainforest}</span>
              <span className="text-[11px] font-normal text-[#B8A3A8]">
                {activeSoundscapeMeta.labels[lang] || activeSoundscapeMeta.labels.en}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label={labels.rainforest}>
              {AMBIENT_SOUNDSCAPES.map((scene) => {
                const selected = audioState.activeSoundscape === scene.id;
                const sceneLabel = scene.labels[lang] || scene.labels.en;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={sceneLabel}
                    title={sceneLabel}
                    onClick={() => jungleAudioEngine.selectSoundscape(scene.id, { isManual: true })}
                    className={`flex items-center justify-center min-h-[42px] rounded-xl transition-all ${
                      selected
                        ? scene.id === 'mute'
                          ? 'bg-white/12 ring-1 ring-inset ring-[#C91834]/80 text-[#FFD8DF]'
                          : 'bg-[#9E0B22]/40 ring-1 ring-inset ring-[#D4AF6A]/70 text-[#F3DFB6]'
                        : 'bg-white/[0.03] ring-1 ring-inset ring-white/[0.06] text-[#B8A3A8] hover:text-[#F5ECE6] hover:bg-white/[0.08]'
                    }`}
                  >
                    <SoundscapeIcon id={scene.id} className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
            <div className="space-y-1.5 pt-2 border-t border-white/[0.08]">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 text-[#E6D9DC]">
                  <Moon className="w-3.5 h-3.5 text-[#D4AF6A]" />
                  <span>Sleep Fade-Out</span>
                </span>
                {audioState.sleepTimerEndMs && (
                  <span className="font-mono-tabular text-[#F3DFB6]">
                    {formatSleepRemaining(audioState.sleepTimerEndMs, sleepNowMs)}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => jungleAudioEngine.setSleepTimer(null, activePortal)}
                  className={`py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    audioState.sleepTimerMinutes === null
                      ? 'bg-[#9E0B22]/38 ring-1 ring-inset ring-[#D4AF6A]/65 text-[#F3DFB6]'
                      : 'bg-white/[0.04] text-[#B8A3A8] hover:text-[#F5ECE6]'
                  }`}
                >
                  {labels.off}
                </button>
                {SLEEP_TIMER_PRESETS.map((mins) => {
                  const active = audioState.sleepTimerMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => jungleAudioEngine.setSleepTimer(active ? null : mins, activePortal)}
                      className={`py-1 rounded-full text-[11px] font-mono-tabular font-semibold transition-colors ${
                        active
                          ? 'bg-[#9E0B22] ring-1 ring-inset ring-[#D4AF6A]/75 text-[#F5ECE6]'
                          : 'bg-white/[0.04] text-[#B8A3A8] hover:text-[#F5ECE6]'
                      }`}
                    >
                      {mins}m
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="button"
              onClick={() => jungleAudioEngine.setSoftTabPairing(!audioState.softTabPairing, activePortal)}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors ${
                audioState.softTabPairing && !audioState.manualOverride
                  ? 'bg-[#9E0B22]/30 ring-1 ring-inset ring-[#D4AF6A]/50 text-[#F3DFB6]'
                  : 'bg-white/[0.04] text-[#B8A3A8] hover:text-[#F5ECE6]'
              }`}
            >
              <span>{labels.tabPairing}</span>
              <span className="font-mono-tabular text-[10px] uppercase">
                {audioState.softTabPairing && !audioState.manualOverride ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        );

      case 'audio': {
        const activeTrackMeta =
          AMBIENT_SOUNDSCAPES.find((s) => s.id === audioState.activeSoundscape) ||
          AMBIENT_SOUNDSCAPES[0];
        return (
          <div className="space-y-3.5">
            {/* Audio Mini-Panel Header + Play / Pause / Stop / Master Mute */}
            <div className="space-y-2.5 p-2.5 rounded-2xl bg-white/[0.04] ring-1 ring-inset ring-white/10">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[#D4AF6A]/85">
                    {labels.audio}
                  </div>
                  <div className="text-xs font-semibold text-white truncate">
                    {activeTrackMeta.labels[lang] || activeTrackMeta.labels.en}
                  </div>
                </div>
                <div aria-hidden="true" className="flex items-end gap-[3px] h-4 px-1 shrink-0">
                  {[0.45, 0.9, 0.65, 1, 0.55].map((h, i) => (
                    <span
                      key={i}
                      style={{
                        height: audioState.asmrPlaying ? `${Math.round(h * 15)}px` : '3px',
                        animationDelay: `${i * 110}ms`,
                      }}
                      className={`w-[2.5px] rounded-full transition-all duration-300 ${
                        audioState.asmrPlaying
                          ? 'bg-[#D4AF6A] animate-pulse shadow-[0_0_6px_rgba(212,175,106,0.75)]'
                          : 'bg-white/25'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => jungleAudioEngine.setAsmrPlaying(!audioState.asmrPlaying, activePortal)}
                  aria-label={audioState.asmrPlaying ? 'Pause' : 'Play'}
                  className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold ring-1 ring-inset transition-all ${
                    audioState.asmrPlaying
                      ? 'bg-[#D4AF6A]/22 ring-[#D4AF6A]/65 text-[#F3DFB6]'
                      : 'bg-white/[0.06] ring-white/12 text-white hover:bg-white/[0.12]'
                  }`}
                >
                  {audioState.asmrPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{audioState.asmrPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    jungleAudioEngine.selectSoundscape('mute', { isManual: true });
                    stopSpeaking();
                  }}
                  aria-label="Stop all audio"
                  className="inline-flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold bg-white/[0.06] hover:bg-[#9E0B22]/35 ring-1 ring-inset ring-white/12 text-white/90 transition-colors"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
                <button
                  type="button"
                  onClick={toggleRain}
                  aria-label={audioState.asmrPlaying ? copy.soundOff : copy.soundOn}
                  className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold ring-1 ring-inset transition-colors ${
                    !audioState.asmrPlaying
                      ? 'bg-[#9E0B22]/45 ring-[#C91834]/70 text-[#FFD8DF]'
                      : 'bg-white/[0.06] ring-white/12 text-white/85 hover:bg-white/[0.12]'
                  }`}
                >
                  {audioState.asmrPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{audioState.asmrPlaying ? 'Mute' : 'Muted'}</span>
                </button>
              </div>

              {/* Compact Ambience / Track Selector */}
              <div className="grid grid-cols-4 gap-1 pt-0.5">
                {AMBIENT_SOUNDSCAPES.filter((s) => s.id !== 'mute').map((scene) => {
                  const isActive = audioState.activeSoundscape === scene.id;
                  const label = scene.labels[lang] || scene.labels.en;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      title={label}
                      aria-label={label}
                      onClick={() => jungleAudioEngine.selectSoundscape(scene.id, { isManual: true })}
                      className={`inline-flex items-center justify-center h-7 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-[#D4AF6A]/25 ring-1 ring-inset ring-[#D4AF6A]/65 text-[#F3DFB6]'
                          : 'bg-white/[0.04] hover:bg-white/[0.1] text-white/70 hover:text-white'
                      }`}
                    >
                      <SoundscapeIcon id={scene.id} className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Individual Volume Sliders: Ambient Temple Audio vs. SFX */}
            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#F5ECE6]">
                  <span>{labels.rainforest}</span>
                  <span className="font-mono-tabular text-[#F3DFB6]">
                    {Math.round(audioState.asmrVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(audioState.asmrVolume * 100)}
                  onChange={(e) => jungleAudioEngine.setAsmrVolume(Number(e.target.value) / 100)}
                  aria-label={labels.volume}
                  className="w-full accent-[#D4AF6A] cursor-pointer h-1.5"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#F5ECE6]">
                  <button
                    type="button"
                    onClick={toggleSfx}
                    className="inline-flex items-center gap-1.5 hover:text-[#F3DFB6] transition-colors"
                  >
                    <Bell className="w-3 h-3 text-[#D4AF6A]" />
                    <span>{labels.chimes}</span>
                    <span className="text-[10px] font-mono-tabular opacity-75">
                      ({audioState.sfxEnabled ? 'ON' : 'OFF'})
                    </span>
                  </button>
                  <span className="font-mono-tabular text-[#F3DFB6]">
                    {Math.round((audioState.sfxVolume ?? 0.5) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round((audioState.sfxVolume ?? 0.5) * 100)}
                  onChange={(e) => jungleAudioEngine.setSfxVolume(Number(e.target.value) / 100)}
                  aria-label={labels.chimes}
                  className="w-full accent-[#C91834] cursor-pointer h-1.5"
                />
              </div>
            </div>

            {/* Language-Matched Text-to-Speech Quick Bar (obeys no-repeat cookie) */}
            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/[0.08]">
              <div className="flex items-center gap-2 text-[11px] text-[#E6D9DC] min-w-0">
                <Headphones className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
                <span className="truncate font-semibold">{labels.voice}</span>
                <span className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded-md bg-white/[0.06] text-[#F3DFB6]">
                  {getSpeechLocaleForLang(lang)}
                </span>
              </div>
              {speechActive ? (
                <button
                  type="button"
                  onClick={() => stopSpeaking()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#9E0B22] ring-1 ring-inset ring-[#D4AF6A]/65 text-[11px] font-semibold text-[#F5ECE6]"
                >
                  <Square className="w-2.5 h-2.5 fill-current" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenMenu('voice')}
                  className="px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] ring-1 ring-inset ring-white/10 text-[11px] font-semibold text-[#F3DFB6] transition-colors"
                >
                  {voicePersona}
                </button>
              )}
            </div>
          </div>
        );
      }

      case 'voice':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#F3DFB6]">
              <span className="inline-flex items-center gap-2">
                <span>{labels.voice}</span>
                {speechActive && (
                  <span
                    aria-label="Speaking"
                    className="w-2.5 h-2.5 rounded-full bg-[#D4AF6A] shadow-[0_0_12px_rgba(212,175,106,0.95)] animate-ping"
                  />
                )}
              </span>
              <span className="font-mono-tabular text-[10px] text-[#B8A3A8]">
                {getSpeechLocaleForLang(lang)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'wizard', label: 'Deep Wizard' },
                  { id: 'oracle', label: 'Calm Oracle' },
                  { id: 'ghost', label: 'Whispering Ghost' },
                  { id: 'off', label: 'Off' },
                ] as { id: VoicePersona; label: string }[]
              ).map((p) => {
                const selected =
                  voicePersona === p.id ||
                  (p.id === 'oracle' && voicePersona === 'woman') ||
                  (p.id === 'wizard' && voicePersona === 'man');
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setVoicePersona(p.id)}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-semibold transition-colors ${
                      selected
                        ? isLightDock
                          ? 'bg-[#6F8B5F]/20 ring-1 ring-inset ring-[#6F8B5F]/65 text-[#231F20]'
                          : 'bg-[#9E0B22]/42 ring-1 ring-inset ring-[#D4AF6A]/65 text-[#F3DFB6]'
                        : isLightDock
                          ? 'bg-[#F7EFF2]/80 ring-1 ring-inset ring-[#F2A7C3]/55 text-[#342D2F] hover:text-[#231F20]'
                          : 'bg-white/[0.04] ring-1 ring-inset ring-white/[0.06] text-[#C8B4BA] hover:text-[#F5ECE6]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={voicePersona === 'off'}
                onClick={() => previewVoicePersona(voicePersona, lang)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full disabled:opacity-40 ring-1 ring-inset text-xs font-semibold transition-colors ${
                  isLightDock
                    ? 'bg-[#6F8B5F]/18 hover:bg-[#6F8B5F]/28 ring-[#6F8B5F]/55 text-[#231F20]'
                    : 'bg-[#D4AF6A]/18 hover:bg-[#D4AF6A]/28 ring-[#D4AF6A]/50 text-[#F3DFB6]'
                }`}
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Test Voice</span>
              </button>
              {speechActive && (
                <button
                  type="button"
                  onClick={() => stopSpeaking()}
                  title="Stop narration"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#9E0B22] ring-1 ring-inset ring-[#D4AF6A]/70 text-[#F5ECE6]"
                >
                  <Square className="w-3 h-3 fill-current" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectPortal?.('dream');
                setOpenMenu('none');
              }}
              className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full ring-1 ring-inset text-xs font-semibold transition-colors ${
                isLightDock
                  ? 'bg-[#F7EFF2]/85 hover:bg-[#F2A7C3]/28 ring-[#F2A7C3]/65 text-[#231F20]'
                  : 'bg-white/[0.05] hover:bg-[#9E0B22]/26 ring-white/[0.08] text-[#F5ECE6]'
              }`}
            >
              <Mic className={`w-3.5 h-3.5 text-[#D4AF6A] ${speechActive ? 'animate-pulse' : ''}`} />
              <span>Voice input</span>
            </button>
          </div>
        );

      case 'quick_oracle':
        return (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#F3DFB6]">{labels.quickOracle}</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(['tarot', 'dream', 'crystal', 'lottery', 'horoscope', 'ouija'] as PortalId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onSelectPortal?.(id);
                    setOpenMenu('none');
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors ${
                    activePortal === id
                      ? isLightDock
                        ? 'bg-[#6F8B5F]/20 ring-1 ring-inset ring-[#6F8B5F]/65 text-[#231F20]'
                        : 'bg-[#9E0B22]/38 ring-1 ring-inset ring-[#D4AF6A]/65 text-[#F5ECE6]'
                      : isLightDock
                        ? 'bg-[#F7EFF2]/80 ring-1 ring-inset ring-[#F2A7C3]/55 text-[#342D2F] hover:bg-[#F2A7C3]/28'
                        : 'bg-white/[0.03] ring-1 ring-inset ring-white/[0.06] text-[#E6D9DC] hover:bg-[#9E0B22]/18'
                  }`}
                >
                  <PortalVisualIcon portal={id} className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
                  <span className="truncate">{PORTALS[id].shortTitle[lang]}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case 'messages':
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#F3DFB6]">
              <span>{labels.messages}</span>
              {hasUnreadDm && <span className="w-1.5 h-1.5 rounded-full bg-[#C91834]" />}
            </div>
            <p className="text-xs text-[#D4C2C7] leading-relaxed">
              Quiet reflections and blessings from the Sanctuary Circle await.
            </p>
            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                onOpenDm();
              }}
              className="wax-seal-btn w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold"
            >
              <span>{labels.openFull}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        );

      case 'guide':
        return (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#F3DFB6]">{labels.guide}</div>
            <p className="text-xs text-[#D4C2C7] leading-relaxed">
              Explore chamber guides, privacy notes, and account controls.
            </p>
            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                onOpenGuide();
              }}
              className="wax-seal-btn w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold"
            >
              <span>{labels.openFull}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        );

      case 'chambers':
        return (
          <div className="space-y-2.5">
            <div className="px-0.5 flex items-center justify-between text-xs font-semibold text-[#F3DFB6]">
              <span>Karmakura</span>
              <span className="text-[#B8A3A8] font-normal">© {new Date().getFullYear()}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-[46vh] overflow-y-auto no-scrollbar">
              {PORTAL_ORDER.map((id) => (
                <a
                  key={id}
                  href={getPortalHref(id, lang)}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectPortal?.(id);
                      setOpenMenu('none');
                    }
                  }}
                  className={`flex items-center gap-2 px-2.5 py-2 min-h-[38px] rounded-xl text-left transition-colors ${
                    activePortal === id
                      ? 'bg-[#9E0B22]/38 ring-1 ring-inset ring-[#D4AF6A]/65 text-[#F5ECE6]'
                      : 'bg-white/[0.03] ring-1 ring-inset ring-white/[0.06] text-[#E6D9DC] hover:bg-[#9E0B22]/18'
                  }`}
                >
                  <PortalVisualIcon portal={id} className="w-3.5 h-3.5 shrink-0 text-[#D4AF6A]" />
                  <span className="text-xs font-semibold leading-snug">{PORTALS[id].shortTitle[lang]}</span>
                </a>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const dockedButtons: {
    id: DockMenuId;
    title: string;
    active: boolean;
    icon: React.ReactNode;
    badge?: string;
    mobilePrimary?: boolean;
  }[] = [
    { id: 'themes', title: t(lang, { th: 'ธีม', ja: 'テーマ', ko: '테마', zh: '主題', vi: 'Giao diện', hi: 'थीम', es: 'Temas', en: 'Themes' }), active: openMenu === 'themes', icon: <Palette className="w-[14px] h-[14px]" />, badge: activeSanctuaryTheme.id !== 'midnight_trench' ? 'gold' : undefined, mobilePrimary: true },
    { id: 'animals', title: labels.animals, active: openMenu === 'animals', icon: <PawPrint className="w-[14px] h-[14px]" />, mobilePrimary: true },
    { id: 'audio', title: labels.audio, active: openMenu === 'audio', icon: audioState.asmrPlaying ? <Volume2 className="w-[14px] h-[14px]" /> : <VolumeX className="w-[14px] h-[14px]" />, badge: audioState.asmrPlaying ? 'gold' : undefined, mobilePrimary: true },
    { id: 'voice', title: labels.voice, active: openMenu === 'voice' || speechActive, icon: speechActive ? <Headphones className="w-[14px] h-[14px] animate-pulse" /> : <Mic className="w-[14px] h-[14px]" /> },
    { id: 'quick_oracle', title: labels.quickOracle, active: openMenu === 'quick_oracle', icon: <Flame className="w-[14px] h-[14px]" />, mobilePrimary: true },
    { id: 'messages', title: labels.messages, active: openMenu === 'messages', icon: <MessageCircle className="w-[14px] h-[14px]" />, badge: hasUnreadDm ? 'crimson' : undefined, mobilePrimary: true },
  ];

  const leftDockButtons = dockedButtons.slice(0, 3);
  const rightDockButtons = dockedButtons.slice(3);

  const renderDockButton = (btn: (typeof dockedButtons)[number]) => (
    <button
      key={btn.id}
      data-dock-btn={btn.id}
      ref={(el) => {
        btnRefs.current[btn.id] = el;
      }}
      type="button"
      onClick={() => {
        setDockSearchOpen(false);
        toggleMenu(btn.id);
      }}
      aria-label={btn.title}
      aria-expanded={openMenu === btn.id}
      title={btn.title}
      className={`${btn.mobilePrimary ? 'inline-flex' : 'hidden md:inline-flex'} ${dockBtnClass(btn.active).replace('inline-flex ', '')}`}
    >
      <span className="transition-transform duration-200 group-hover:scale-110">{btn.icon}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none hidden sm:block z-50 absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full liquid-glass-sheet text-[11px] font-medium text-white whitespace-nowrap shadow-[0_6px_18px_rgba(0,0,0,0.45)] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-150"
      >
        {btn.title}
      </span>
      {btn.badge === 'gold' && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#F3DFB6] shadow-[0_0_6px_rgba(243,223,182,0.95)]"
        />
      )}
      {btn.badge === 'crimson' && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#E04864] shadow-[0_0_6px_rgba(224,72,100,0.95)]"
        />
      )}
    </button>
  );

  return (
    <>
      <footer
        ref={barRef}
        data-sanctuary-dock="docked"
        className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[96vw]"
      >
        <nav
          data-sanctuary-dock-pill="true"
          aria-label="Temple Controls"
          className={`pointer-events-auto relative inline-flex items-center justify-center gap-1.5 h-[34px] max-h-[34px] py-0 px-3 rounded-full backdrop-blur-xl border max-w-full overflow-visible ${
            isLightDock
              ? 'bg-[#FAF8F6]/92 border-[#F2A7C3]/80 text-[#231F20] shadow-[0_8px_24px_rgba(82,54,64,0.14),inset_0_1px_0_rgba(255,255,255,0.95)]'
              : 'bg-[#0E0D12]/80 border-white/[0.15] shadow-[0_8px_28px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,255,255,0.12)]'
          }`}
        >
          {/* Delicate hairline glow matching theme */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-[1px] rounded-full opacity-70"
            style={{
              background: isLightDock
                ? 'linear-gradient(90deg, transparent 0%, rgba(111,139,95,0.72) 50%, transparent 100%)'
                : 'linear-gradient(90deg, transparent 0%, rgba(212,175,106,0.72) 50%, transparent 100%)',
            }}
          />

          {leftDockButtons.map(renderDockButton)}

          {/* Centered Bottom-Dock Chamber Search Bar */}
          <div
            ref={dockSearchRef}
            className="relative flex items-center w-[clamp(124px,17vw,204px)] mx-1 shrink-0"
          >
            <Search
              aria-hidden="true"
              className={`w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none ${
                isLightDock ? 'text-[#5E794E]' : 'text-[#C9A25E]/85'
              }`}
            />
            <input
              type="text"
              value={dockSearch}
              onFocus={() => {
                setOpenMenu('none');
                setDockSearchOpen(true);
              }}
              onChange={(e) => {
                setDockSearch(e.target.value);
                setDockSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matchingDockChambers[0]) {
                  onSelectPortal?.(matchingDockChambers[0]);
                  setDockSearch('');
                  setDockSearchOpen(false);
                }
              }}
              placeholder={t(lang, {
                th: 'ค้นหา...',
                ja: '検索...',
                ko: '검색...',
                zh: '搜尋...',
                vi: 'Tìm...',
                hi: 'खोजें...',
                es: 'Buscar...',
                en: 'Search rooms…',
              })}
              aria-label="Search chambers"
              className={`w-full h-[24px] py-0 pl-7 pr-5 rounded-full border text-xs outline-none transition-colors ${
                isLightDock
                  ? 'bg-[#F7EFF2]/90 hover:bg-white focus:bg-white border-[#F2A7C3]/75 focus:border-[#6F8B5F]/65 text-[#231F20] placeholder:text-[#61565A]'
                  : 'bg-white/[0.06] hover:bg-white/[0.1] focus:bg-white/[0.12] border-white/[0.14] focus:border-[#C9A25E]/55 text-white placeholder:text-white/50'
              }`}
            />
            {dockSearch && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setDockSearch('')}
                className={`absolute right-2 top-1/2 -translate-y-1/2 ${
                  isLightDock ? 'text-[#61565A] hover:text-[#231F20]' : 'text-white/60 hover:text-white'
                }`}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {rightDockButtons.map(renderDockButton)}
        </nav>
      </footer>

      {typeof document !== 'undefined' &&
        dockSearchOpen &&
        createPortal(
          <div
            ref={dockSearchPortalRef}
            style={{
              position: 'fixed',
              bottom: `${dockSearchPos.bottom}px`,
              left: `${dockSearchPos.left}px`,
              width: `${dockSearchPos.width}px`,
              zIndex: 9999,
            }}
            className={`ios-spring-up p-2 rounded-2xl liquid-glass-sheet shadow-[0_24px_60px_rgba(0,0,0,0.28)] ${
              isLightDock ? 'text-[#231F20]' : 'text-[#F7F4F8]'
            }`}
          >
            {matchingDockChambers.length === 0 ? (
              <div className="px-3 py-2 text-xs text-white/65">No matching chamber</div>
            ) : (
              <div className="grid grid-cols-1 gap-0.5 max-h-60 overflow-y-auto no-scrollbar">
                {matchingDockChambers.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onSelectPortal?.(id);
                      setDockSearch('');
                      setDockSearchOpen(false);
                    }}
                    className={`liquid-press flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-left text-xs ${
                      activePortal === id
                        ? isLightDock
                          ? 'bg-[#6F8B5F]/18 text-[#231F20] border border-[#6F8B5F]/50'
                          : 'bg-[#C9A25E]/20 text-white border border-[#C9A25E]/40'
                        : isLightDock
                          ? 'text-[#342D2F] hover:bg-[#F2A7C3]/22 border border-transparent'
                          : 'text-white/80 hover:bg-white/[0.08] border border-transparent'
                    }`}
                  >
                    <PortalVisualIcon portal={id} className="w-3.5 h-3.5 text-[#F3DFB6] shrink-0" />
                    <span className="font-semibold truncate">{PORTALS[id].shortTitle[lang]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body
        )}

      {/* STRICT PORTAL FLOATING LIQUID GLASS SHEET: blur(36px), rounded-3xl, spring scale animation, anchored cleanly above bottom dock */}
      {typeof document !== 'undefined' &&
        openMenu !== 'none' &&
        coords &&
        createPortal(
          <div
            ref={portalCardRef}
            key={openMenu}
            role="dialog"
            aria-label={dockedButtons.find((b) => b.id === openMenu)?.title || 'Menu'}
            style={{
              position: 'fixed',
              bottom: `${coords.bottom}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
            }}
            className={`ios-spring-up z-[70] p-4 rounded-3xl liquid-glass-sheet overflow-visible ${
              isLightDock ? 'text-[#231F20]' : 'text-[#F7F4F8]'
            }`}
          >
            {/* Razor-sharp 1.5px LED micro-accent along top edge of active popover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-7 top-0 h-[1.5px] rounded-full transition-all duration-300"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${effectiveSanctuaryTheme.ledHex} 45%, ${effectiveSanctuaryTheme.ledSecondaryHex} 55%, transparent 100%)`,
                boxShadow: `0 0 10px ${effectiveSanctuaryTheme.ledGlowRgba}`,
              }}
            />
            {renderPopoverBody()}
            <span
              aria-hidden="true"
              style={{ left: `${coords.caretX - 6}px` }}
              className={`pointer-events-none absolute -bottom-[6px] w-3 h-3 rotate-45 backdrop-blur-2xl border-r border-b ${
                isLightDock
                  ? 'bg-[#FAF8F6]/95 border-[#F2A7C3]/80'
                  : 'bg-[#1B101B]/80 border-white/[0.16]'
              }`}
            />
          </div>,
          document.body
        )}
    </>
  );
};
