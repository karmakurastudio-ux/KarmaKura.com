import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Bird,
  BookOpen,
  Clock,
  CloudRain,
  EyeOff,
  Flame,
  MessageCircle,
  Moon,
  Orbit,
  PawPrint,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { Language, PortalId } from '../types';
import { t, UI_COPY } from '../lib/i18n';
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
  AMBIENT_SOUNDSCAPES,
  AmbientSoundscapeId,
  formatSleepRemaining,
  jungleAudioEngine,
  JungleAudioState,
  SLEEP_TIMER_PRESETS,
} from '../lib/jungleAudioEngine';
import { subscribeReadingStage } from '../lib/readingStageStore';
import { TraditionGuideSilhouette } from './TraditionGuideSilhouette';

interface SanctuarySubBarProps {
  lang: Language;
  activePortal: PortalId;
  activeTradition: SacredTraditionId;
  onSelectTradition: (id: SacredTraditionId) => void;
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

/**
 * Neat docked bottom sub-bar housing secondary sanctuary tools.
 * Every visual cue enlarges smoothly on hover and expands its bold localized label
 * so navigation is effortless and 100% matched to the active language.
 */
export const SanctuarySubBar: React.FC<SanctuarySubBarProps> = ({
  lang,
  activePortal,
  activeTradition,
  onSelectTradition,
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
  const [openMenu, setOpenMenu] = useState<'none' | 'traditions' | 'animals' | 'ambience'>('none');
  const [audioState, setAudioState] = useState<JungleAudioState>(() => jungleAudioEngine.getState());
  const [readingStageActive, setReadingStageActive] = useState(false);
  const [dockHovered, setDockHovered] = useState(false);
  const [dockTappedOpen, setDockTappedOpen] = useState(false);
  const [sleepNowMs, setSleepNowMs] = useState(() => Date.now());
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return jungleAudioEngine.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    if (!audioState.sleepTimerEndMs) return;
    setSleepNowMs(Date.now());
    const id = window.setInterval(() => setSleepNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [audioState.sleepTimerEndMs]);

  useEffect(() => {
    return subscribeReadingStage((active) => {
      setReadingStageActive(active);
      if (active) {
        setDockTappedOpen(false);
      }
    });
  }, []);

  useEffect(() => {
    if (openMenu === 'none' && !dockTappedOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
        setDockTappedOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu('none');
        setDockTappedOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [openMenu, dockTappedOpen]);

  const isShrunk = readingStageActive && !dockHovered && !dockTappedOpen && openMenu === 'none';

  const toggleRain = () => {
    jungleAudioEngine.setAsmrPlaying(!audioState.asmrPlaying, activePortal);
  };

  const toggleSfx = () => {
    jungleAudioEngine.setSfxEnabled(!audioState.sfxEnabled);
  };

  const activeSoundscapeMeta =
    AMBIENT_SOUNDSCAPES.find((s) => s.id === audioState.activeSoundscape) ||
    AMBIENT_SOUNDSCAPES[AMBIENT_SOUNDSCAPES.length - 1];
  const isMeridian = activePortal === 'meridian';

  const labels = {
    traditions: t(lang, {
      th: 'ปัญญา 8 สาย',
      ja: '聖なる教え',
      ko: '8대 지혜',
      zh: '八門智慧',
      vi: '8 Truyền Thống',
      hi: 'पावन ज्ञान',
      es: 'Sabiduría',
      en: 'Traditions',
    }),
    traditionsHeader: t(lang, {
      th: 'สายธารปัญญาและเทพารักษ์',
      ja: '聖なる伝統と守護尊',
      ko: '신성한 전통 · 수호',
      zh: '神聖傳統與守護神祇',
      vi: 'Truyền Thống & Thần Hộ Mệnh',
      hi: 'पवित्र परंपराएँ व देव',
      es: 'Tradiciones y Deidades',
      en: 'Sacred Traditions & Deities',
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
    theme: darkMode ? copy.lightMode : copy.darkMode,
    settings: t(lang, {
      th: 'ตั้งค่า',
      ja: '設定',
      ko: '설정',
      zh: '設定',
      vi: 'Cài Đặt',
      hi: 'सेटिंग्स',
      es: 'Ajustes',
      en: 'Settings',
    }),
    studio: t(lang, {
      th: 'สตูดิโอ 3D',
      ja: '3Dスタジオ',
      ko: '3D 스튜디오',
      zh: '3D 工作室',
      vi: 'Xưởng 3D',
      hi: '3D स्टूडियो',
      es: 'Estudio 3D',
      en: '3D Studio',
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
      th: 'นกโรบิน',
      ja: 'コマドリ',
      ko: '울새',
      zh: '知更鳥',
      vi: 'Chim Oanh',
      hi: 'रॉबिन',
      es: 'Petirrojo',
      en: 'Robin',
    }),
    mysticBird: t(lang, {
      th: 'นกวิหค',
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
    rainforest: t(lang, {
      th: 'เสียงบรรยากาศ',
      ja: 'アンビエント音',
      ko: '환경 사운드',
      zh: '環境音景',
      vi: 'Âm Thanh Nền',
      hi: 'परिवेश ध्वनि',
      es: 'Ambiente',
      en: 'Ambience',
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
      ja: 'タブに合わせて自動切替',
      ko: '탭별 사운드 자동 전환',
      zh: '隨分頁自動切換音景',
      vi: 'Tự đổi theo từng mục',
      hi: 'टैब के अनुसार स्वतः ध्वनि',
      es: 'Emparejar con pestaña',
      en: 'Auto-match tabs',
    }),
  };

  const iconBtnBase =
    'group inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2.5 hover:px-3.5 focus-visible:px-3.5 rounded-xl transition-all duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] shrink-0';

  const expandingLabel =
    'overflow-hidden whitespace-nowrap text-xs font-bold max-w-0 opacity-0 ml-0 group-hover:max-w-[110px] group-hover:opacity-100 group-hover:ml-1.5 group-focus-visible:max-w-[110px] group-focus-visible:opacity-100 group-focus-visible:ml-1.5 transition-all duration-200';

  return (
    <div
      ref={barRef}
      onMouseEnter={() => setDockHovered(true)}
      onMouseLeave={() => setDockHovered(false)}
      className={`fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 flex flex-col pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isShrunk
          ? 'right-3 items-end max-w-[calc(100vw-24px)]'
          : 'left-1/2 -translate-x-1/2 items-center max-w-[calc(100vw-16px)]'
      }`}
    >
      {/* Upward Popover: 8 Sacred Traditions / God Types */}
      {openMenu === 'traditions' && (
        <div
          role="dialog"
          aria-label={labels.traditionsHeader}
          style={{
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
          className="pointer-events-auto mb-2.5 w-[min(92vw,356px)] p-3.5 rounded-2xl bg-[#F6F2EA]/97 dark:bg-[#111524]/97 border border-[#D4AF6A]/40 shadow-2xl space-y-2.5"
        >
          <div className="px-1.5 flex items-center justify-between text-xs font-bold tracking-wide text-[#7A5B1F] dark:text-[#F3D895]">
            <span>{labels.traditionsHeader}</span>
            <span>{labels.eightPaths}</span>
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
                  className={`visual-cue-hover flex items-center gap-2 px-2.5 py-2 min-h-[44px] rounded-xl border text-left ${
                    selected
                      ? 'bg-[#D4AF6A]/20 border-[#D4AF6A] text-[#141210] dark:text-[#FAF6EE]'
                      : 'border-black/12 dark:border-white/12 text-[#262936] dark:text-[#E5DDD0] hover:border-[#D4AF6A]/65 hover:bg-black/5 dark:hover:bg-white/6'
                  }`}
                >
                  <TraditionGuideSilhouette
                    tradition={id}
                    framed
                    accentColor={trad.colors.canvasAccent}
                    className="w-3.5 h-3.5 shrink-0"
                  />
                  <span className="text-[13px] font-bold whitespace-normal leading-snug">
                    {pickSacredText(trad.title, lang, false)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Upward Popover: All Spirit Animals + Songbird + Ambience */}
      {openMenu === 'animals' && (
        <div
          role="dialog"
          aria-label={labels.animals}
          style={{
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
          className="pointer-events-auto mb-2.5 w-[min(92vw,360px)] p-3.5 rounded-2xl bg-[#F6F2EA]/97 dark:bg-[#111524]/97 border border-[#D4AF6A]/40 shadow-2xl space-y-3"
        >
          <div className="px-1 flex items-center justify-between text-xs font-bold tracking-wide text-[#7A5B1F] dark:text-[#F3D895]">
            <span>{labels.animals}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleRain}
                aria-label={labels.rainforest}
                title={labels.rainforest}
                className={`visual-cue-hover w-8 h-8 rounded-lg inline-flex items-center justify-center border ${
                  audioState.asmrPlaying
                    ? 'bg-[#64A99A]/22 border-[#64A99A] text-[#1F6A5D] dark:text-[#9BE3D3]'
                    : 'border-black/12 dark:border-white/15 text-[#4A4E5E] dark:text-[#C5BEB0]'
                }`}
              >
                <SoundscapeIcon id={audioState.activeSoundscape} className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleSfx}
                aria-label={audioState.sfxEnabled ? copy.soundOn : copy.soundOff}
                title={audioState.sfxEnabled ? copy.soundOn : copy.soundOff}
                className={`visual-cue-hover w-8 h-8 rounded-lg inline-flex items-center justify-center border ${
                  audioState.sfxEnabled
                    ? 'bg-[#D4AF6A]/20 border-[#D4AF6A] text-[#7A5B1F] dark:text-[#F3D895]'
                    : 'border-black/12 dark:border-white/15 text-[#4A4E5E] dark:text-[#C5BEB0]'
                }`}
              >
                {audioState.sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {LIVING_ANIMAL_ROSTER.map((pet) => {
              const selected = activeAnimal === pet.id;
              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => onSelectAnimal(pet.id, pet.companionId)}
                  className={`visual-cue-hover flex items-center gap-1.5 px-2.5 py-2 min-h-[42px] rounded-xl border text-left ${
                    selected
                      ? 'bg-[#D4AF6A]/22 border-[#D4AF6A] text-[#141210] dark:text-[#FAF6EE]'
                      : 'border-black/12 dark:border-white/12 text-[#262936] dark:text-[#E5DDD0] hover:border-[#D4AF6A]/60'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: pet.swatch }}
                    aria-hidden="true"
                  />
                  <span className="text-[13px] font-bold whitespace-normal leading-snug">{pet.labels[lang]}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onSelectAnimal('none', 'none')}
              className={`visual-cue-hover flex items-center gap-1.5 px-2.5 py-2 min-h-[42px] rounded-xl border text-left ${
                activeAnimal === 'none'
                  ? 'bg-black/10 dark:bg-white/15 border-[#D4AF6A]/70 text-[#141210] dark:text-[#FAF6EE]'
                  : 'border-black/12 dark:border-white/12 text-[#4A4E5E] dark:text-[#C5BEB0] hover:border-[#D4AF6A]/50'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[13px] font-bold whitespace-normal leading-snug">{labels.rest}</span>
            </button>
          </div>

          {/* Tab Songbird Strip */}
          <div className="pt-2.5 border-t border-black/10 dark:border-white/12 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3A352E] dark:text-[#DDD4C3]">
              <Bird className="w-4 h-4 text-[#C69B4B] dark:text-[#F0CF85]" />
              <span>{labels.tabBird}</span>
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'robin', label: labels.robin },
                  { id: 'mystic_bird', label: labels.mysticBird },
                  { id: 'none', label: labels.off },
                ] as { id: LivingBirdKind; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectBird(opt.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all hover:scale-105 ${
                    birdKind === opt.id
                      ? 'bg-[#D4AF6A]/22 border-[#D4AF6A] text-[#141210] dark:text-[#FAF6EE]'
                      : 'border-black/12 dark:border-white/15 text-[#4A4E5E] dark:text-[#C5BEB0]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Upward Popover: 8 Procedural Web Audio Ambient Soundscapes (Icon-Only Chips + Master Volume Slider) */}
      {openMenu === 'ambience' && (
        <div
          role="dialog"
          aria-label={labels.rainforest}
          style={{
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
          className={`pointer-events-auto mb-2.5 w-[min(92vw,312px)] p-3.5 rounded-2xl border shadow-2xl space-y-3 ${
            isMeridian
              ? 'bg-[#120A14]/96 border-[#C83E4D]/45 text-[#F6ECE1]'
              : 'bg-[#F6F2EA]/97 dark:bg-[#111524]/97 border-[#D4AF6A]/40 text-[#1E212B] dark:text-[#F4EEE4]'
          }`}
        >
          <div className="px-0.5 flex items-center justify-between gap-2 text-xs font-bold tracking-wide">
            <span className={isMeridian ? 'text-[#F3D895]' : 'text-[#7A5B1F] dark:text-[#F3D895]'}>
              {labels.rainforest}
            </span>
            <span className="text-xs font-medium whitespace-normal leading-snug text-right opacity-85">
              {activeSoundscapeMeta.labels[lang] || activeSoundscapeMeta.labels.en}
            </span>
          </div>

          {/* 8 Switchable Soundscape Icon-Only Chips */}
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
                  className={`visual-cue-hover flex items-center justify-center min-h-[44px] rounded-xl border transition-all ${
                    selected
                      ? scene.id === 'mute'
                        ? isMeridian
                          ? 'bg-[#2A1520] border-[#C83E4D] text-[#FFD8DF]'
                          : 'bg-black/10 dark:bg-white/15 border-[#D4AF6A]/80 text-[#141210] dark:text-[#FAF6EE]'
                        : isMeridian
                          ? 'bg-[#C83E4D]/30 border-[#D4AF6A] text-[#F8E2AF]'
                          : 'bg-[#D4AF6A]/24 border-[#D4AF6A] text-[#7A5B1F] dark:text-[#F5DFA9]'
                      : isMeridian
                        ? 'border-white/14 text-[#CFC2B6] hover:border-[#D4AF6A]/60 hover:bg-white/8'
                        : 'border-black/12 dark:border-white/14 text-[#3A3E4E] dark:text-[#D5CEC0] hover:border-[#D4AF6A]/65 hover:bg-black/5 dark:hover:bg-white/8'
                  }`}
                >
                  <SoundscapeIcon id={scene.id} className="w-5 h-5" />
                </button>
              );
            })}
          </div>

          {/* Master Volume Slider */}
          <div className="space-y-1.5 pt-1 border-t border-black/10 dark:border-white/12">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 opacity-85">
                <Volume2 className="w-3.5 h-3.5" />
                <span>{labels.volume}</span>
              </span>
              <span className="font-mono-tabular opacity-80">
                {Math.round(audioState.asmrVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audioState.asmrVolume * 100)}
              onChange={(e) => {
                const nextVol = Number(e.target.value) / 100;
                jungleAudioEngine.setAsmrVolume(nextVol);
              }}
              aria-label={labels.volume}
              className="w-full accent-[#C69B4B] cursor-pointer h-2"
            />
          </div>

          {/* Sleep Fade-Out Timer (Off · 15m · 30m · 60m) */}
          <div className="space-y-1.5 pt-1 border-t border-black/10 dark:border-white/12">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 opacity-85">
                <Moon className="w-3.5 h-3.5" />
                <span>
                  {t(lang, {
                    th: 'ตั้งเวลาค่อยๆ ปิดเสียง',
                    ja: 'スリープフェード',
                    ko: '수면 페이드 타이머',
                    zh: '睡眠漸弱定時',
                    vi: 'Hẹn giờ tắt dịu',
                    hi: 'स्लीप फ़ेड टाइमर',
                    es: 'Temporizador suave',
                    en: 'Sleep Fade-Out',
                  })}
                </span>
              </span>
              {audioState.sleepTimerEndMs && (
                <span className="font-mono-tabular text-[11px] text-[#8A6D3B] dark:text-[#F3D895]">
                  {formatSleepRemaining(audioState.sleepTimerEndMs, sleepNowMs)}
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => jungleAudioEngine.setSleepTimer(null, activePortal)}
                aria-pressed={audioState.sleepTimerMinutes === null}
                className={`py-1.5 rounded-lg border text-[11px] font-semibold transition-colors min-h-[34px] ${
                  audioState.sleepTimerMinutes === null
                    ? isMeridian
                      ? 'bg-[#C83E4D]/25 border-[#D4AF6A]/65 text-[#F7DFAC]'
                      : 'bg-[#D4AF6A]/20 border-[#D4AF6A]/75 text-[#6F4F15] dark:text-[#F3D895]'
                    : isMeridian
                      ? 'border-white/12 text-[#C8B9AE] hover:bg-white/6'
                      : 'border-black/10 dark:border-white/12 text-[#4E5366] dark:text-[#C5BEB2] hover:bg-black/5 dark:hover:bg-white/6'
                }`}
              >
                {t(lang, { th: 'ปิด', ja: 'オフ', ko: '끔', zh: '關閉', vi: 'Tắt', hi: 'बंद', es: 'No', en: 'Off' })}
              </button>
              {SLEEP_TIMER_PRESETS.map((mins) => {
                const active = audioState.sleepTimerMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => jungleAudioEngine.setSleepTimer(active ? null : mins, activePortal)}
                    aria-pressed={active}
                    className={`py-1.5 rounded-lg border text-[11px] font-mono-tabular font-semibold transition-colors min-h-[34px] ${
                      active
                        ? isMeridian
                          ? 'bg-[#C83E4D]/30 border-[#D4AF6A] text-[#FFF1CF]'
                          : 'bg-[#D4AF6A] border-[#D4AF6A] text-[#0E111D]'
                        : isMeridian
                          ? 'border-white/12 text-[#C8B9AE] hover:bg-white/6'
                          : 'border-black/10 dark:border-white/12 text-[#4E5366] dark:text-[#C5BEB2] hover:bg-black/5 dark:hover:bg-white/6'
                    }`}
                  >
                    {mins}m
                  </button>
                );
              })}
            </div>
          </div>

          {/* Soft Tab Pairing Opt-In Toggle */}
          <button
            type="button"
            onClick={() => jungleAudioEngine.setSoftTabPairing(!audioState.softTabPairing, activePortal)}
            aria-pressed={audioState.softTabPairing && !audioState.manualOverride}
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl border text-[11px] font-semibold transition-colors ${
              audioState.softTabPairing && !audioState.manualOverride
                ? isMeridian
                  ? 'bg-[#C83E4D]/22 border-[#D4AF6A]/60 text-[#F7DFAC]'
                  : 'bg-[#D4AF6A]/18 border-[#D4AF6A]/70 text-[#6F4F15] dark:text-[#F3D895]'
                : isMeridian
                  ? 'border-white/12 text-[#C8B9AE] hover:bg-white/6'
                  : 'border-black/10 dark:border-white/12 text-[#4E5366] dark:text-[#C5BEB2] hover:bg-black/5 dark:hover:bg-white/6'
            }`}
          >
            <span>{labels.tabPairing}</span>
            <span className="font-mono-tabular text-[10px] uppercase">
              {audioState.softTabPairing && !audioState.manualOverride ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      )}

      {/* Auto-Shrunk Compact Corner Pill during Active Reading Stage (hover or tap expands back to full dock) */}
      {isShrunk ? (
        <div
          data-sanctuary-dock="shrunk"
          style={{
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
          }}
          className={`pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full border shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-all duration-300 ${
            isMeridian
              ? 'bg-[#120A14]/78 border-[#C83E4D]/45 text-[#F6DFB0]'
              : 'bg-[#F6F2EA]/82 dark:bg-[#111524]/82 border-black/14 dark:border-[#D4AF6A]/38 text-[#1C1917] dark:text-[#F6EFE2]'
          }`}
        >
          <button
            type="button"
            onClick={() => setDockTappedOpen(true)}
            aria-label={t(lang, {
              th: 'ขยายแถบเครื่องมือเสียงและบรรยากาศ',
              ja: 'サウンドドックを展開',
              ko: '사운드 독 펼치기',
              zh: '展開音效工具列',
              vi: 'Mở rộng thanh âm thanh',
              hi: 'साउंड डॉक खोलें',
              es: 'Expandir barra ambiental',
              en: 'Expand ambient dock',
            })}
            title={`${activeSoundscapeMeta.labels[lang] || activeSoundscapeMeta.labels.en} — ${labels.settings}`}
            className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
              audioState.asmrPlaying
                ? isMeridian
                  ? 'bg-[#C83E4D]/28 text-[#F7DFAC]'
                  : 'bg-[#D4AF6A]/24 text-[#7A5B1F] dark:text-[#F3D895]'
                : 'hover:bg-black/6 dark:hover:bg-white/10'
            }`}
          >
            <SoundscapeIcon id={audioState.activeSoundscape} className="w-[18px] h-[18px]" />
            {audioState.asmrPlaying && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#64A99A]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleRain();
            }}
            aria-label={
              audioState.asmrPlaying
                ? t(lang, {
                    th: 'ปิดเสียงบรรยากาศ',
                    ja: '環境音をミュート',
                    ko: '배경음 음소거',
                    zh: '靜音背景音景',
                    vi: 'Tắt tiếng nền',
                    hi: 'म्यूट करें',
                    es: 'Silenciar ambiente',
                    en: 'Mute ambient sound',
                  })
                : t(lang, {
                    th: 'เปิดเสียงบรรยากาศ',
                    ja: '環境音を再生',
                    ko: '배경음 켜기',
                    zh: '開啟背景音景',
                    vi: 'Bật tiếng nền',
                    hi: 'ध्वनि चालू करें',
                    es: 'Activar ambiente',
                    en: 'Unmute ambient sound',
                  })
            }
            title={
              audioState.asmrPlaying
                ? t(lang, { th: 'ปิดเสียง', ja: 'ミュート', ko: '음소거', zh: '靜音', vi: 'Tắt tiếng', hi: 'म्यूट', es: 'Silenciar', en: 'Mute' })
                : t(lang, { th: 'เปิดเสียง', ja: '再生', ko: '켜기', zh: '開啟', vi: 'Bật tiếng', hi: 'चालू करें', es: 'Activar', en: 'Unmute' })
            }
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
              audioState.asmrPlaying
                ? isMeridian
                  ? 'text-[#E8C97E] hover:bg-white/10'
                  : 'text-[#6F4F15] dark:text-[#E8C97E] hover:bg-black/6 dark:hover:bg-white/10'
                : isMeridian
                  ? 'text-[#C8B9AE] hover:bg-white/10'
                  : 'text-stone-500 dark:text-stone-400 hover:bg-black/6 dark:hover:bg-white/10'
            }`}
          >
            {audioState.asmrPlaying ? (
              <Volume2 className="w-[17px] h-[17px]" />
            ) : (
              <VolumeX className="w-[17px] h-[17px]" />
            )}
          </button>
        </div>
      ) : (
      /* Sleek Centered Docked Bottom Sub-Bar (Enlarges & Reveals Bold Label on Hover) */
      <nav
        data-sanctuary-dock="true"
        aria-label={labels.settings}
        style={{
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
        className={`pointer-events-auto flex items-center gap-1 px-2 py-1 min-h-[52px] max-w-[calc(100vw-16px)] overflow-x-auto no-scrollbar rounded-2xl border shadow-[0_12px_34px_rgba(0,0,0,0.34)] transition-colors duration-300 ${
          isMeridian
            ? 'bg-[#120A14]/94 border-[#C83E4D]/40'
            : 'bg-[#F6F2EA]/95 dark:bg-[#111524]/95 border-black/12 dark:border-[#D4AF6A]/35'
        }`}
      >
        {/* 1. Sacred Guides / God Types */}
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'traditions' ? 'none' : 'traditions'))}
          aria-label={labels.traditionsHeader}
          aria-expanded={openMenu === 'traditions'}
          title={labels.traditionsHeader}
          className={`${iconBtnBase} ${
            openMenu === 'traditions'
              ? 'bg-[#D4AF6A]/22 text-[#7A5B1F] dark:text-[#F3D895]'
              : isMeridian
                ? 'text-[#E5D8CC] hover:text-[#FFF8EE] hover:bg-white/10'
                : 'text-[#2B2F3E] dark:text-[#E5DDD0] hover:text-[#141210] dark:hover:text-[#FAF6EE] hover:bg-black/6 dark:hover:bg-white/10'
          }`}
        >
          <Sparkles className="w-[18px] h-[18px] shrink-0 group-hover:scale-110 transition-transform" />
          <span className={expandingLabel}>{labels.traditions}</span>
        </button>

        {/* 2. Spirit Animals & Bird */}
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'animals' ? 'none' : 'animals'))}
          aria-label={labels.animals}
          aria-expanded={openMenu === 'animals'}
          title={labels.animals}
          className={`${iconBtnBase} ${
            openMenu === 'animals'
              ? 'bg-[#D4AF6A]/22 text-[#7A5B1F] dark:text-[#F3D895]'
              : isMeridian
                ? 'text-[#E5D8CC] hover:text-[#FFF8EE] hover:bg-white/10'
                : 'text-[#2B2F3E] dark:text-[#E5DDD0] hover:text-[#141210] dark:hover:text-[#FAF6EE] hover:bg-black/6 dark:hover:bg-white/10'
          }`}
        >
          <PawPrint className="w-[18px] h-[18px] shrink-0 group-hover:scale-110 transition-transform" />
          <span className={expandingLabel}>{labels.animals}</span>
        </button>

        {/* 3. Ambient Soundscapes (8 Procedural Web Audio Scenes + Master Volume) */}
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'ambience' ? 'none' : 'ambience'))}
          aria-label={`${labels.rainforest}: ${activeSoundscapeMeta.labels[lang] || activeSoundscapeMeta.labels.en}`}
          aria-expanded={openMenu === 'ambience'}
          title={`${labels.rainforest} — ${activeSoundscapeMeta.labels[lang] || activeSoundscapeMeta.labels.en}`}
          className={`${iconBtnBase} relative ${
            openMenu === 'ambience' || audioState.asmrPlaying
              ? isMeridian
                ? 'bg-[#C83E4D]/28 text-[#F7DFAC]'
                : 'bg-[#D4AF6A]/22 text-[#7A5B1F] dark:text-[#F3D895]'
              : isMeridian
                ? 'text-[#E5D8CC] hover:text-[#FFF8EE] hover:bg-white/10'
                : 'text-[#2B2F3E] dark:text-[#E5DDD0] hover:text-[#141210] dark:hover:text-[#FAF6EE] hover:bg-black/6 dark:hover:bg-white/10'
          }`}
        >
          <SoundscapeIcon
            id={audioState.activeSoundscape}
            className="w-[18px] h-[18px] shrink-0 group-hover:scale-110 transition-transform"
          />
          <span className={expandingLabel}>{labels.rainforest}</span>
          {audioState.asmrPlaying && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#64A99A] shadow-[0_0_8px_rgba(100,169,154,0.9)]"
            />
          )}
        </button>

        <span aria-hidden="true" className="w-px h-5 bg-black/12 dark:bg-white/15 mx-0.5" />

        {/* 3. Direct Messages */}
        <button
          type="button"
          onClick={onOpenDm}
          aria-label={labels.messages}
          title={labels.messages}
          className={`${iconBtnBase} relative text-[#2B2F3E] dark:text-[#E5DDD0] hover:text-[#141210] dark:hover:text-[#FAF6EE] hover:bg-black/6 dark:hover:bg-white/10`}
        >
          <MessageCircle className="w-[18px] h-[18px] shrink-0 group-hover:scale-110 transition-transform" />
          <span className={expandingLabel}>{labels.messages}</span>
          {hasUnreadDm && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D4AF6A] shadow-[0_0_8px_rgba(212,175,106,0.95)]"
            />
          )}
        </button>

        {/* 4. Sanctuary Guide */}
        <button
          type="button"
          onClick={onOpenGuide}
          aria-label={labels.guide}
          title={labels.guide}
          className={`${iconBtnBase} text-[#2B2F3E] dark:text-[#E5DDD0] hover:text-[#141210] dark:hover:text-[#FAF6EE] hover:bg-black/6 dark:hover:bg-white/10`}
        >
          <BookOpen className="w-[18px] h-[18px] shrink-0 group-hover:scale-110 transition-transform" />
          <span className={expandingLabel}>{labels.guide}</span>
        </button>
      </nav>
      )}
    </div>
  );
};
