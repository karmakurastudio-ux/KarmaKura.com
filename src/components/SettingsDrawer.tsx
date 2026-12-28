import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Download,
  Eye,
  EyeOff,
  Feather,
  Globe,
  LogIn,
  LogOut,
  MessageCircle,
  Moon,
  Palette,
  Play,
  RotateCcw,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
  Volume2,
  X,
} from 'lucide-react';
import { Language, TextScale, UserProfile } from '../types';
import { AVATARS, SUPPORTED_LANGUAGES, t, UI_COPY } from '../lib/i18n';
import {
  AMBIENT_SOUNDSCAPES,
  formatSleepRemaining,
  jungleAudioEngine,
  JungleAudioState,
  SLEEP_TIMER_PRESETS,
} from '../lib/jungleAudioEngine';
import {
  getVoiceEnginePreference,
  getVoicePersona,
  getVoiceSpeed,
  setVoiceEnginePreference,
  setVoicePersona,
  setVoiceSpeed,
  subscribeVoiceEnginePreference,
  subscribeVoicePersona,
  subscribeVoiceSpeed,
  VoiceEnginePreference,
  VoicePersona,
  VoiceSpeed,
} from '../lib/soundAndVoice';
import { AvatarBadge, KarmakuraLogoMark } from './BrandVisuals';
import { getSmartDefaultDob } from './DobThreeColumnPicker';
import { computeDobAstrology } from '../lib/astrology';
import type { Companion3DKind } from './SanctuaryCompanion3D';
import {
  LIVING_ANIMAL_ROSTER,
  mapCompanionIdToLivingAnimal,
} from './LivingSanctuaryAnimals';
import {
  getSanctuaryThemesTitle,
  getUnlockedSanctuaryThemes,
  SANCTUARY_THEME_ORDER,
  SANCTUARY_THEMES,
  useSanctuaryTheme,
} from '../lib/sanctuaryThemes';
import { PrivateSanctuaryModal } from './PrivateSanctuaryModal';
import { ChatStyleMode, useChatStyle } from '../lib/chatStyleStore';
import {
  clearAnonymousTrendArchive,
  downloadAnonymousTrendJson,
  getAnonymousTrendSummaryStats,
  isAnonymousTrendsOptedIn,
  setAnonymousTrendsOptIn,
  subscribeAnonymousTrendsOptIn,
} from '../lib/anonymousTrends';

export type SettingsSection = 'profile' | 'voice' | 'sanctuary';

interface SettingsDrawerProps {
  open: boolean;
  initialSection?: SettingsSection;
  lang: Language;
  profile: UserProfile;
  googlePhotoURL?: string;
  preferCustomAvatar?: boolean;
  historyCount: number;
  darkMode: boolean;
  textScale: TextScale;
  voiceAutoRead: boolean;
  spellPuffEnabled: boolean;
  reducedMotion: boolean;
  companion: Companion3DKind;
  isGoogleAuth: boolean;
  authBusy: boolean;
  authError: string | null;
  isAdmin: boolean;
  onClose: () => void;
  onSelectLanguage: (lang: Language) => void;
  onToggleDarkMode: () => void;
  onSelectTextScale: (scale: TextScale) => void;
  onToggleVoiceAutoRead: () => void;
  onToggleSpellPuff: () => void;
  onToggleReducedMotion: () => void;
  onSelectCompanion: (kind: Companion3DKind) => void;
  onUpdateProfileDetails: (updates: {
    name: string;
    dob: string;
    gender: UserProfile['gender'];
  }) => void;
  onSelectAvatar: (avatarId: string) => void;
  onUseGooglePhoto?: () => void;
  onOpenJournal: () => void;
  onStartJourney: () => void;
  onReplayWelcome: () => void;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onResetOnboarding: () => void;
  onOpenAdminStudio: () => void;
  onTogglePersonalization?: () => void;
  onDownloadData?: () => void;
  onDeleteAccount?: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  initialSection,
  lang,
  profile,
  googlePhotoURL,
  preferCustomAvatar = false,
  historyCount,
  darkMode,
  textScale,
  spellPuffEnabled,
  reducedMotion,
  companion,
  isGoogleAuth,
  authBusy,
  authError,
  isAdmin,
  onClose,
  onSelectLanguage,
  onToggleDarkMode,
  onSelectTextScale,
  onToggleSpellPuff,
  onToggleReducedMotion,
  onSelectCompanion,
  onUpdateProfileDetails,
  onSelectAvatar,
  onUseGooglePhoto,
  onOpenJournal,
  onStartJourney,
  onReplayWelcome,
  onGoogleSignIn,
  onGoogleSignOut,
  onResetOnboarding,
  onOpenAdminStudio,
  onTogglePersonalization,
  onDownloadData,
  onDeleteAccount,
}) => {
  const [section, setSection] = useState<SettingsSection>(initialSection || 'profile');
  const [googlePhotoFailed, setGooglePhotoFailed] = useState(false);
  const [audioState, setAudioState] = useState<JungleAudioState>(() => jungleAudioEngine.getState());
  const [sleepNowMs, setSleepNowMs] = useState(() => Date.now());
  const [voicePersona, setPersonaState] = useState<VoicePersona>(() => getVoicePersona());
  const [voiceSpeed, setSpeedState] = useState<VoiceSpeed>(() => getVoiceSpeed());
  const [voiceEnginePref, setEnginePrefState] = useState<VoiceEnginePreference>(() =>
    getVoiceEnginePreference()
  );

  const [draftName, setDraftName] = useState(profile.nickname || profile.name || '');
  const [draftDob, setDraftDob] = useState(() => profile.dob || getSmartDefaultDob());
  const [draftGender, setDraftGender] = useState<UserProfile['gender']>(
    profile.gender || 'unspecified'
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [privateSanctuaryOpen, setPrivateSanctuaryOpen] = useState(false);
  const [anonTrendsOptIn, setAnonTrendsOptInState] = useState<boolean>(() =>
    isAnonymousTrendsOptedIn()
  );
  const [trendStatsVersion, setTrendStatsVersion] = useState(0);
  const {
    themeId: activeSanctuaryThemeId,
    effectiveTheme: effectiveSanctuaryTheme,
    previewThemeId,
    setTheme: setSanctuaryTheme,
    setPreviewTheme,
  } = useSanctuaryTheme();

  useEffect(() => {
    setGooglePhotoFailed(false);
  }, [googlePhotoURL]);

  useEffect(() => {
    if (open) {
      if (initialSection) setSection(initialSection);
      setDraftName(profile.nickname || profile.name || '');
      setDraftDob(profile.dob || getSmartDefaultDob());
      setDraftGender(profile.gender || 'unspecified');
      setSavedNotice(false);
    } else {
      setPreviewTheme(null);
    }
  }, [open, initialSection, profile.nickname, profile.name, profile.dob, profile.gender, setPreviewTheme]);

  const [chatStyle, setChatStyle] = useChatStyle();

  useEffect(() => {
    const unsubAudio = jungleAudioEngine.subscribe(setAudioState);
    const unsubPersona = subscribeVoicePersona(setPersonaState);
    const unsubSpeed = subscribeVoiceSpeed(setSpeedState);
    const unsubEnginePref = subscribeVoiceEnginePreference(setEnginePrefState);
    const unsubAnonTrends = subscribeAnonymousTrendsOptIn(setAnonTrendsOptInState);
    return () => {
      unsubAudio();
      unsubPersona();
      unsubSpeed();
      unsubEnginePref();
      unsubAnonTrends();
    };
  }, []);

  useEffect(() => {
    if (!open || !audioState.sleepTimerEndMs) return;
    setSleepNowMs(Date.now());
    const id = window.setInterval(() => setSleepNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [open, audioState.sleepTimerEndMs]);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!open) return null;
  const copy = UI_COPY[lang];
  const activeAnimal = mapCompanionIdToLivingAnimal(companion);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfileDetails({
      name: draftName.trim(),
      dob: draftDob,
      gender: draftGender,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const tabs: { id: SettingsSection; label: string }[] = [
    {
      id: 'profile',
      label: t(lang, {
        th: 'โปรไฟล์',
        ja: 'プロフィール',
        ko: '프로필',
        zh: '個人檔案',
        vi: 'Hồ sơ',
        hi: 'प्रोफ़ाइल',
        es: 'Perfil',
        en: 'Profile',
      }),
    },
    {
      id: 'voice',
      label: t(lang, {
        th: 'เสียงและการอ่าน',
        ja: '音声と文字',
        ko: '음성 · 읽기',
        zh: '語音與閱讀',
        vi: 'Giọng & Đọc',
        hi: 'वाणी व पठन',
        es: 'Voz y Lectura',
        en: 'Voice & Reading',
      }),
    },
    {
      id: 'sanctuary',
      label: t(lang, {
        th: 'พื้นที่สงบ',
        ja: '環境と設定',
        ko: '성소 환경',
        zh: '聖殿環境',
        vi: 'Không gian',
        hi: 'साधना कक्ष',
        es: 'Santuario',
        en: 'Sanctuary',
      }),
    },
  ];

  const personaChoices: { id: VoicePersona; label: string }[] = [
    {
      id: 'woman',
      label: t(lang, {
        th: 'หญิงอบอุ่น',
        ja: '女性',
        ko: '여성',
        zh: '女聲',
        vi: 'Nữ dịu',
        hi: 'महिला',
        es: 'Femenina',
        en: 'Warm Female',
      }),
    },
    {
      id: 'man',
      label: t(lang, {
        th: 'ชายนุ่มลึก',
        ja: '男性',
        ko: '남성',
        zh: '男聲',
        vi: 'Nam trầm',
        hi: 'पुरुष',
        es: 'Masculina',
        en: 'Calm Male',
      }),
    },
    {
      id: 'wizard',
      label: t(lang, {
        th: 'ปราชญ์โบราณ',
        ja: '賢者',
        ko: '현자',
        zh: '智者',
        vi: 'Hiền giả',
        hi: 'ऋषि',
        es: 'Sabio',
        en: 'Elder Sage',
      }),
    },
  ];

  const speedChoices: { id: VoiceSpeed; label: string }[] = [
    {
      id: 'slow',
      label: t(lang, {
        th: 'ช้าสงบ',
        ja: 'ゆっくり',
        ko: '천천히',
        zh: '舒緩',
        vi: 'Chậm rãi',
        hi: 'धीमी',
        es: 'Lenta',
        en: 'Slow',
      }),
    },
    {
      id: 'natural',
      label: t(lang, {
        th: 'ธรรมชาติ',
        ja: '自然',
        ko: '자연스럽게',
        zh: '自然',
        vi: 'Tự nhiên',
        hi: 'स्वाभाविक',
        es: 'Natural',
        en: 'Natural',
      }),
    },
    {
      id: 'brisk',
      label: t(lang, {
        th: 'กระชับ',
        ja: 'やや速め',
        ko: '경쾌하게',
        zh: '輕快',
        vi: 'Nhanh nhẹ',
        hi: 'तेज़',
        es: 'Ágil',
        en: 'Brisk',
      }),
    },
  ];

  const showGoogleAvatarSlot = Boolean(googlePhotoURL && !googlePhotoFailed);
  const imageAvatars = AVATARS.filter((av) => av.imageSrc);
  const balancedAvatars = (() => {
    if (!showGoogleAvatarSlot) return imageAvatars.slice(0, 8);
    const base = imageAvatars.slice(0, 7);
    if (profile.avatarId && !base.some((a) => a.id === profile.avatarId)) {
      const activeAv = imageAvatars.find((a) => a.id === profile.avatarId);
      if (activeAv) {
        return [...base.slice(0, 6), activeAv];
      }
    }
    return base;
  })();

  const signOutLabel = t(lang, {
    th: 'ออกจากระบบ',
    ja: 'サインアウト',
    ko: '로그아웃',
    zh: '登出',
    vi: 'Đăng xuất',
    hi: 'साइन आउट',
    es: 'Cerrar sesión',
    en: 'Sign Out',
  });

  const renderTabIcon = (id: SettingsSection) => {
    switch (id) {
      case 'voice':
        return <Volume2 className="w-4 h-4" />;
      case 'sanctuary':
        return <Sparkles className="w-4 h-4" />;
      default:
        return <UserRound className="w-4 h-4" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#070504]/76 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sanctuary Settings"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-[400px] max-h-[86dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[#14110E]/94 backdrop-blur-2xl backdrop-saturate-150 border border-[#C9A25E]/24 ring-1 ring-inset ring-white/[0.06] text-[#F3ECE0] shadow-[0_28px_80px_rgba(0,0,0,0.86)] overflow-hidden"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] z-20 transition-all duration-300"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${effectiveSanctuaryTheme.ledHex} 45%, ${effectiveSanctuaryTheme.ledSecondaryHex} 55%, transparent 100%)`,
            boxShadow: `0 0 10px ${effectiveSanctuaryTheme.ledGlowRgba}`,
          }}
        />
        {/* Compact Icon Tab Header + Close Button */}
        <div className="px-4 pt-3 pb-2 border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5" role="tablist" aria-label="Settings sections">
            {tabs.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={tab.label}
                  title={tab.label}
                  onClick={() => setSection(tab.id)}
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-all ${
                    active
                      ? 'bg-[#C9A25E]/18 text-[#F5E3BC] border-[#C9A25E]/55 shadow-[0_0_14px_-4px_rgba(201,162,94,0.55),inset_0_1px_0_rgba(234,213,167,0.2)]'
                      : 'border-white/[0.08] bg-white/[0.03] text-[#B5A796] hover:text-[#F3ECE0] hover:bg-white/[0.07]'
                  }`}
                >
                  {renderTabIcon(tab.id)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            title={copy.close}
            className="w-8 h-8 rounded-xl text-[#B5A796] hover:text-[#F3DFB6] hover:bg-white/[0.08] inline-flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Compact Body */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 chamber-scrollbar">
          {section === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-3">
              {/* Row 1: Name Input (with User icon inside) + Gender Glyph Buttons (⚧ ♀ ♂) */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <UserRound
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-[#C9A25E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    aria-label={t(lang, {
                      th: 'ชื่อของคุณ',
                      ja: 'お名前',
                      ko: '이름',
                      zh: '您的名字',
                      vi: 'Tên của bạn',
                      hi: 'आपका नाम',
                      es: 'Tu nombre',
                      en: 'Your Name',
                    })}
                    placeholder={t(lang, {
                      th: 'ชื่อ',
                      ja: '名前',
                      ko: '이름',
                      zh: '名字',
                      vi: 'Tên',
                      hi: 'नाम',
                      es: 'Nombre',
                      en: 'Name',
                    })}
                    className="w-full h-9 pl-8 pr-2.5 rounded-xl border border-[#C9A25E]/22 bg-white/[0.04] text-xs font-medium text-[#F3ECE0] placeholder:text-[#8E8275] focus:outline-none focus:border-[#C9A25E]/60 transition-colors"
                  />
                </div>

                <div className="inline-flex items-center gap-1 shrink-0" role="group" aria-label="Gender">
                  {(
                    [
                      {
                        id: 'unspecified',
                        glyph: '⚧',
                        label: t(lang, {
                          th: 'ไม่ระบุ',
                          ja: '指定なし',
                          ko: '중립',
                          zh: '不指定',
                          vi: 'Khác',
                          hi: 'अन्य',
                          es: 'Neutro',
                          en: 'Neutral',
                        }),
                      },
                      {
                        id: 'female',
                        glyph: '♀',
                        label: t(lang, {
                          th: 'หญิง',
                          ja: '女性',
                          ko: '여성',
                          zh: '女',
                          vi: 'Nữ',
                          hi: 'महिला',
                          es: 'Femenino',
                          en: 'Female',
                        }),
                      },
                      {
                        id: 'male',
                        glyph: '♂',
                        label: t(lang, {
                          th: 'ชาย',
                          ja: '男性',
                          ko: '남성',
                          zh: '男',
                          vi: 'Nam',
                          hi: 'पुरुष',
                          es: 'Masculino',
                          en: 'Male',
                        }),
                      },
                    ] as { id: UserProfile['gender']; glyph: string; label: string }[]
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      aria-label={g.label}
                      aria-pressed={draftGender === g.id}
                      title={g.label}
                      onClick={() => setDraftGender(g.id)}
                      className={`w-9 h-9 rounded-xl border text-sm font-semibold inline-flex items-center justify-center transition-colors ${
                        draftGender === g.id
                          ? 'border-[#C9A25E]/60 bg-[#C9A25E]/20 text-[#F5E3BC]'
                          : 'border-white/[0.10] bg-white/[0.03] text-[#BFB3A4] hover:bg-white/[0.08] hover:text-[#F3ECE0]'
                      }`}
                    >
                      {g.glyph}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 2: Single Compact Date Input + Astrology Chip */}
              <div className="flex items-center gap-2 min-w-0">
                <div className="relative flex-1 min-w-[142px]">
                  <Calendar
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-[#C9A25E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="date"
                    value={draftDob}
                    onChange={(e) => {
                      if (e.target.value) setDraftDob(e.target.value);
                    }}
                    aria-label={t(lang, {
                      th: 'วันเดือนปีเกิด',
                      ja: '生年月日',
                      ko: '생년월일',
                      zh: '出生日期',
                      vi: 'Ngày sinh',
                      hi: 'जन्म तिथि',
                      es: 'Fecha de nacimiento',
                      en: 'Date of Birth',
                    })}
                    className="w-full h-9 pl-8 pr-2 rounded-xl border border-[#C9A25E]/22 bg-white/[0.04] text-xs font-mono-tabular text-[#F3ECE0] focus:outline-none focus:border-[#C9A25E]/60 transition-colors [color-scheme:dark]"
                  />
                </div>
                {(() => {
                  const dobAstro = draftDob ? computeDobAstrology(draftDob) : null;
                  if (!dobAstro) return null;
                  return (
                    <span
                      title={`${dobAstro.westernSign.name[lang]} · ${dobAstro.asianZodiac.name[lang]} · #${dobAstro.lifePathNumber}`}
                      className="h-9 px-2.5 rounded-xl bg-[#C9A25E]/12 text-[11px] font-medium text-[#EAD5A7] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="w-3 h-3 shrink-0 text-[#C9A25E]" />
                      <span>
                        {dobAstro.westernSign.name[lang]} · {dobAstro.asianZodiac.name[lang]} · #{dobAstro.lifePathNumber}
                      </span>
                    </span>
                  );
                })()}
              </div>

              {/* Row 3: Single Tight Circular Avatar Strip (no heading) */}
              <div className="flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {showGoogleAvatarSlot && (
                  <button
                    type="button"
                    onClick={() => onUseGooglePhoto?.()}
                    aria-label={t(lang, {
                      th: 'ใช้รูปโปรไฟล์ Google',
                      ja: 'Googleのプロフィール写真を使う',
                      ko: 'Google 프로필 사진 사용',
                      zh: '使用 Google 大頭貼',
                      vi: 'Dùng ảnh Google',
                      hi: 'Google फ़ोटो चुनें',
                      es: 'Usar foto de Google',
                      en: 'Use Google photo',
                    })}
                    title="Google"
                    className={`relative w-9 h-9 shrink-0 rounded-full overflow-hidden bg-[#1E1914] transition-all hover:scale-105 ${
                      !preferCustomAvatar
                        ? 'ring-[1.5px] ring-[#C9A25E] ring-offset-2 ring-offset-[#14110E] opacity-100'
                        : 'border border-white/15 opacity-75 hover:opacity-100 hover:border-[#C9A25E]/45'
                    }`}
                  >
                    <img
                      src={googlePhotoURL}
                      alt={profile.nickname || profile.name || 'Google profile'}
                      loading="eager"
                      decoding="sync"
                      referrerPolicy="no-referrer"
                      onError={() => setGooglePhotoFailed(true)}
                      className="w-full h-full block object-cover"
                    />
                  </button>
                )}
                {balancedAvatars.map((av) => {
                  const usingGoogle = Boolean(showGoogleAvatarSlot && !preferCustomAvatar);
                  const selected = !usingGoogle && profile.avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => onSelectAvatar(av.id)}
                      aria-label={av.label[lang]}
                      title={av.label[lang]}
                      className={`relative w-9 h-9 shrink-0 rounded-full overflow-hidden bg-[#1E1914] transition-all hover:scale-105 ${
                        selected
                          ? 'ring-[1.5px] ring-[#C9A25E] ring-offset-2 ring-offset-[#14110E] opacity-100'
                          : 'border border-white/15 opacity-80 hover:opacity-100 hover:border-[#C9A25E]/45'
                      }`}
                    >
                      <AvatarBadge
                        avatarId={av.id}
                        size="md"
                        className="w-full h-full !rounded-full border-0"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Row 4: Compact Icon Actions + Chat Style Toggle */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="submit"
                    aria-label={
                      savedNotice
                        ? t(lang, {
                            th: 'บันทึกแล้ว',
                            ja: '保存しました',
                            ko: '저장됨',
                            zh: '已儲存',
                            vi: 'Đã lưu',
                            hi: 'सहेजा गया',
                            es: 'Guardado',
                            en: 'Saved',
                          })
                        : t(lang, {
                            th: 'บันทึกข้อมูล',
                            ja: '保存',
                            ko: '저장',
                            zh: '儲存設定',
                            vi: 'Lưu',
                            hi: 'सहेजें',
                            es: 'Guardar',
                            en: 'Save Details',
                          })
                    }
                    title={
                      savedNotice
                        ? t(lang, {
                            th: 'บันทึกแล้ว',
                            ja: '保存しました',
                            ko: '저장됨',
                            zh: '已儲存',
                            vi: 'Đã lưu',
                            hi: 'सहेजा गया',
                            es: 'Guardado',
                            en: 'Saved',
                          })
                        : t(lang, {
                            th: 'บันทึกข้อมูล',
                            ja: '保存',
                            ko: '저장',
                            zh: '儲存設定',
                            vi: 'Lưu',
                            hi: 'सहेजें',
                            es: 'Guardar',
                            en: 'Save Details',
                          })
                    }
                    className={`h-9 w-9 rounded-xl inline-flex items-center justify-center transition-colors ${
                      savedNotice
                        ? 'bg-emerald-500/90 text-[#0B1410]'
                        : 'bg-[#C9A25E] hover:bg-[#D5B06D] text-[#12100E]'
                    }`}
                  >
                    <Check className="w-4 h-4" strokeWidth={2.5} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenJournal();
                    }}
                    aria-label={copy.savedHistory}
                    title={copy.savedHistory}
                    className="h-9 px-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-[#F3ECE0] inline-flex items-center gap-1 transition-colors"
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#C9A25E]" />
                    <span className="font-mono-tabular text-[11px] text-[#EAD5A7]">
                      {historyCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={isGoogleAuth ? onGoogleSignOut : onGoogleSignIn}
                    aria-label={isGoogleAuth ? signOutLabel : copy.signIn}
                    title={isGoogleAuth ? signOutLabel : copy.signIn}
                    className="h-9 w-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-[#E6DDD0] inline-flex items-center justify-center transition-colors disabled:opacity-50"
                  >
                    {isGoogleAuth ? (
                      <LogOut className="w-3.5 h-3.5 text-[#C9A25E]" />
                    ) : (
                      <LogIn className="w-3.5 h-3.5 text-[#C9A25E]" />
                    )}
                  </button>
                </div>

                {/* Chat Style Icon + iOS / Android Pill */}
                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <MessageCircle
                    className="w-3.5 h-3.5 text-[#C9A25E]/90"
                    aria-hidden="true"
                  />
                  <div
                    role="tablist"
                    aria-label="Chat Style"
                    className="inline-flex items-center p-0.5 rounded-full bg-white/[0.08]"
                  >
                    {(['ios', 'android'] as ChatStyleMode[]).map((mode) => {
                      const active = chatStyle === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setChatStyle(mode)}
                          style={{
                            backgroundColor: active
                              ? mode === 'ios'
                                ? '#007AFF'
                                : '#0F766E'
                              : 'transparent',
                            color: active ? '#FFFFFF' : '#C5B8A8',
                          }}
                          className="px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors"
                        >
                          {mode === 'ios' ? 'iOS' : 'Android'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {authError && (
                <p className="text-[11px] text-rose-400 px-0.5">{authError}</p>
              )}

              {/* Row 5: Quiet Icon Footer Controls */}
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartJourney();
                  }}
                  aria-label={t(lang, {
                    th: 'เริ่มการเดินทาง',
                    ja: 'ガイド旅',
                    ko: '가이드 여정',
                    zh: '引導旅程',
                    vi: 'Hành trình',
                    hi: 'यात्रा शुरू',
                    es: 'Viaje guiado',
                    en: 'Guided Journey',
                  })}
                  title={t(lang, {
                    th: 'เริ่มการเดินทาง',
                    ja: 'ガイド旅',
                    ko: '가이드 여정',
                    zh: '引導旅程',
                    vi: 'Hành trình',
                    hi: 'यात्रा शुरू',
                    es: 'Viaje guiado',
                    en: 'Guided Journey',
                  })}
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#BFB3A4] hover:text-[#F5E3BC] hover:bg-white/[0.06] transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReplayWelcome();
                  }}
                  aria-label={t(lang, {
                    th: 'ชมบทนำอีกครั้ง',
                    ja: '紹介を再再生',
                    ko: '환영 다시보기',
                    zh: '重播序幕',
                    vi: 'Xem lại mở đầu',
                    hi: 'स्वागत देखें',
                    es: 'Ver intro',
                    en: 'Replay Intro',
                  })}
                  title={t(lang, {
                    th: 'ชมบทนำอีกครั้ง',
                    ja: '紹介を再再生',
                    ko: '환영 다시보기',
                    zh: '重播序幕',
                    vi: 'Xem lại mở đầu',
                    hi: 'स्वागत देखें',
                    es: 'Ver intro',
                    en: 'Replay Intro',
                  })}
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#BFB3A4] hover:text-[#F5E3BC] hover:bg-white/[0.06] transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onResetOnboarding();
                  }}
                  aria-label={t(lang, {
                    th: 'เริ่มต้อนรับใหม่',
                    ja: '最初からやり直す',
                    ko: '환영 화면 다시',
                    zh: '重設迎賓',
                    vi: 'Đặt lại mở đầu',
                    hi: 'फिर से शुरू करें',
                    es: 'Reiniciar inicio',
                    en: 'Restart Welcome',
                  })}
                  title={t(lang, {
                    th: 'เริ่มต้อนรับใหม่',
                    ja: '最初からやり直す',
                    ko: '환영 화면 다시',
                    zh: '重設迎賓',
                    vi: 'Đặt lại mở đầu',
                    hi: 'फिर से शुरू करें',
                    es: 'Reiniciar inicio',
                    en: 'Restart Welcome',
                  })}
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#BFB3A4] hover:text-[#F5E3BC] hover:bg-white/[0.06] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          {section === 'voice' && (
            <>
              {/* Voice Persona */}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5B8A8]">
                  <Volume2 className="w-3.5 h-3.5 text-[#C9A25E]" />
                  <span>
                    {t(lang, {
                      th: 'เสียงอ่านคำทำนาย',
                      ja: '朗読ボイス',
                      ko: '낭독 목소리',
                      zh: '朗讀聲音',
                      vi: 'Giọng đọc',
                      hi: 'पठन स्वर',
                      es: 'Voz de lectura',
                      en: 'Reading Voice',
                    })}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {personaChoices.map((p) => {
                    const selected = voicePersona === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setVoicePersona(p.id)}
                        className={`py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-[#C9A25E]/55 bg-[#C9A25E]/18 text-[#F5E3BC]'
                            : 'border-white/[0.10] bg-[#1B1612]/72 text-[#D5CCC0] hover:border-[#C9A25E]/35 hover:bg-white/[0.06]'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Voice Pace */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#C5B8A8]">
                  {t(lang, {
                    th: 'จังหวะการอ่าน',
                    ja: '読み上げの速さ',
                    ko: '낭독 속도',
                    zh: '朗讀語速',
                    vi: 'Nhịp đọc',
                    hi: 'पठन गति',
                    es: 'Ritmo de voz',
                    en: 'Reading Pace',
                  })}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {speedChoices.map((sp) => {
                    const selected = voiceSpeed === sp.id;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setVoiceSpeed(sp.id)}
                        className={`py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-[#C9A25E]/55 bg-[#C9A25E]/18 text-[#F5E3BC]'
                            : 'border-white/[0.10] bg-[#1B1612]/72 text-[#D5CCC0] hover:border-[#C9A25E]/35 hover:bg-white/[0.06]'
                        }`}
                      >
                        {sp.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Voice Engine Preference */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#C5B8A8]">
                  {t(lang, {
                    th: 'ระบบเสียงอ่าน',
                    ja: '音声エンジン',
                    ko: '음성 엔진',
                    zh: '語音引擎',
                    vi: 'Nguồn giọng đọc',
                    hi: 'वॉइस इंजन',
                    es: 'Motor de voz',
                    en: 'Voice Engine',
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'browser_first' as VoiceEnginePreference,
                        label: t(lang, {
                          th: 'เสียงทันที (อุปกรณ์)',
                          ja: '即時ボイス（端末）',
                          ko: '즉시 음성(기기)',
                          zh: '即時語音（裝置）',
                          vi: 'Giọng tức thì',
                          hi: 'त्वरित आवाज़',
                          es: 'Voz instantánea',
                          en: 'Instant Voice',
                        }),
                      },
                      {
                        id: 'neural_first' as VoiceEnginePreference,
                        label: t(lang, {
                          th: 'เสียงประสาท (สำรองอัตโนมัติ)',
                          ja: 'ニューラル（自動切替）',
                          ko: '뉴럴 음성(자동 전환)',
                          zh: '神經語音（自動備援）',
                          vi: 'Giọng neural (tự dự phòng)',
                          hi: 'न्यूरल आवाज़ (फॉलबैक)',
                          es: 'Voz neural (respaldo)',
                          en: 'Neural Voice',
                        }),
                      },
                    ] as const
                  ).map((opt) => {
                    const selected = voiceEnginePref === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setVoiceEnginePreference(opt.id)}
                        className={`py-2.5 px-2.5 rounded-xl border text-xs font-semibold whitespace-normal leading-snug transition-colors ${
                          selected
                            ? 'border-[#C9A25E]/55 bg-[#C9A25E]/18 text-[#F5E3BC]'
                            : 'border-white/[0.10] bg-[#1B1612]/72 text-[#D5CCC0] hover:border-[#C9A25E]/35 hover:bg-white/[0.06]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#A99D8E] leading-snug whitespace-normal">
                  {t(lang, {
                    th: 'เสียงทันทีเริ่มอ่านได้เลยโดยไม่จำกัดจำนวนครั้ง โหมดเสียงประสาทจะสลับกลับอัตโนมัติหากระบบหนาแน่น',
                    ja: '即時ボイスは待機・制限なしで再生。ニューラルは混雑時に端末音声へ自動切替します。',
                    ko: '즉시 음성은 지연·제한 없이 재생되며, 뉴럴 모드는 혼잡 시 자동으로 기기 음성으로 전환됩니다.',
                    zh: '即時語音免等待且無次數限制；神經語音若忙碌會自動切換回裝置語音。',
                    vi: 'Giọng tức thì phát ngay không giới hạn; chế độ neural tự chuyển về giọng máy nếu bận.',
                    hi: 'त्वरित आवाज़ बिना किसी सीमा के तुरंत चलती है; व्यस्त होने पर न्यूरल अपने आप इस पर लौट आता है।',
                    es: 'La voz instantánea funciona al momento sin límites; Neural vuelve a ella automáticamente si está ocupada.',
                    en: 'Instant uses your device voice with zero limits; Neural falls back automatically if busy.',
                  })}
                </p>
              </div>

              {/* Text Size */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#C5B8A8]">
                  {t(lang, {
                    th: 'ขนาดตัวอักษร',
                    ja: '文字サイズ',
                    ko: '글자 크기',
                    zh: '閱讀字級',
                    vi: 'Cỡ chữ',
                    hi: 'अक्षर आकार',
                    es: 'Tamaño del texto',
                    en: 'Text Size',
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'standard',
                        badge: 'A',
                        label: t(lang, {
                          th: 'ปกติ',
                          ja: '標準',
                          ko: '보통',
                          zh: '標準',
                          vi: 'Thường',
                          hi: 'सामान्य',
                          es: 'Normal',
                          en: 'Normal',
                        }),
                      },
                      {
                        id: 'large',
                        badge: 'A+',
                        label: t(lang, {
                          th: 'ใหญ่',
                          ja: '大きめ',
                          ko: '크게',
                          zh: '大字',
                          vi: 'Lớn',
                          hi: 'बड़ा',
                          es: 'Grande',
                          en: 'Large',
                        }),
                      },
                    ] as { id: TextScale; badge: string; label: string }[]
                  ).map((opt) => {
                    const isSelected =
                      opt.id === 'large'
                        ? textScale === 'large' || textScale === 'comfort'
                        : textScale === 'standard';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelectTextScale(opt.id)}
                        className={`py-2.5 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                          isSelected
                            ? 'border-[#C9A25E]/55 bg-[#C9A25E]/18 text-[#F5E3BC]'
                            : 'border-white/[0.10] bg-[#1B1612]/72 text-[#D5CCC0] hover:border-[#C9A25E]/35 hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="font-mono-tabular">{opt.badge}</span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ambient Soundscape & Sleep Timer */}
              <div className="p-3.5 rounded-xl border border-[#C9A25E]/18 bg-[#1B1612]/72 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5B8A8]">
                    <Clock className="w-3.5 h-3.5 text-[#C9A25E]" />
                    <span>
                      {t(lang, {
                        th: 'เสียงบรรยากาศและตั้งเวลาปิด',
                        ja: '環境音＆スリープタイマー',
                        ko: '배경 사운드 & 수면 타이머',
                        zh: '環境音景與睡眠定時',
                        vi: 'Âm thanh nền & Hẹn giờ',
                        hi: 'परिवेश ध्वनि व टाइमर',
                        es: 'Ambiente y temporizador',
                        en: 'Ambience & Sleep Timer',
                      })}
                    </span>
                  </div>
                  {audioState.sleepTimerEndMs && (
                    <span className="font-mono-tabular text-xs font-semibold text-[#EAD5A7]">
                      {formatSleepRemaining(audioState.sleepTimerEndMs, sleepNowMs)}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {AMBIENT_SOUNDSCAPES.map((scene) => {
                    const selected = audioState.activeSoundscape === scene.id;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => jungleAudioEngine.selectSoundscape(scene.id, { isManual: true })}
                        className={`px-2 py-2 rounded-lg border text-xs font-semibold whitespace-normal leading-snug transition-colors min-h-[38px] ${
                          selected
                            ? 'border-[#C9A25E]/55 bg-[#C9A25E]/18 text-[#F5E3BC]'
                            : 'border-white/[0.09] bg-[#110E0B]/75 text-[#C5B8A8] hover:border-[#C9A25E]/35 hover:text-[#F3ECE0]'
                        }`}
                      >
                        {scene.labels[lang] || scene.labels.en}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  <Volume2 className="w-4 h-4 text-[#C9A25E] shrink-0" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(audioState.asmrVolume * 100)}
                    onChange={(e) => jungleAudioEngine.setAsmrVolume(Number(e.target.value) / 100)}
                    aria-label="Ambient volume"
                    className="flex-1 accent-[#C9A25E] h-1.5 cursor-pointer"
                  />
                  <span className="font-mono-tabular text-xs text-[#C5B8A8] w-9 text-right">
                    {Math.round(audioState.asmrVolume * 100)}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
                  <span className="text-xs font-medium text-[#C5B8A8]">
                    {t(lang, {
                      th: 'ค่อยๆ เบาเสียง',
                      ja: 'フェードアウト',
                      ko: '서서히 끄기',
                      zh: '溫柔漸弱',
                      vi: 'Tắt dần',
                      hi: 'धीरे-धीरे बंद',
                      es: 'Desvanecer',
                      en: 'Fade-out timer',
                    })}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => jungleAudioEngine.setSleepTimer(null)}
                      aria-pressed={audioState.sleepTimerMinutes === null}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold min-h-[32px] transition-colors ${
                        audioState.sleepTimerMinutes === null
                          ? 'border-[#C9A25E]/55 bg-[#C9A25E]/18 text-[#F5E3BC]'
                          : 'border-white/[0.10] bg-white/[0.03] text-[#BFB3A4]'
                      }`}
                    >
                      {t(lang, { th: 'ปิด', ja: 'オフ', ko: '끔', zh: '關', vi: 'Tắt', hi: 'बंद', es: 'No', en: 'Off' })}
                    </button>
                    {SLEEP_TIMER_PRESETS.map((mins) => {
                      const active = audioState.sleepTimerMinutes === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => jungleAudioEngine.setSleepTimer(active ? null : mins)}
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono-tabular font-semibold min-h-[32px] transition-colors ${
                            active
                              ? 'border-[#C9A25E]/55 bg-[#C9A25E]/22 text-[#F5E3BC]'
                              : 'border-white/[0.10] bg-white/[0.03] text-[#BFB3A4]'
                          }`}
                        >
                          {mins}m
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {section === 'sanctuary' && (
            <>
              {/* Theme, Soft Chimes, Calm Motion */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className="p-3 rounded-xl border border-white/[0.10] bg-[#1B1612]/72 hover:border-[#C9A25E]/40 transition-colors flex items-center gap-2.5 text-left"
                >
                  {darkMode ? (
                    <Sun className="w-4 h-4 text-[#C9A25E] shrink-0" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#C9A25E] shrink-0" />
                  )}
                  <span className="text-[13px] font-semibold text-[#F3ECE0] whitespace-normal leading-snug">
                    {darkMode ? copy.lightMode : copy.darkMode}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={spellPuffEnabled}
                  onClick={onToggleSpellPuff}
                  className={`p-3 rounded-xl border transition-colors flex items-center gap-2.5 text-left ${
                    spellPuffEnabled
                      ? 'border-[#C9A25E]/50 bg-[#C9A25E]/14'
                      : 'border-white/[0.10] bg-[#1B1612]/72'
                  }`}
                >
                  <Sparkles
                    className={`w-4 h-4 shrink-0 ${
                      spellPuffEnabled ? 'text-[#C9A25E]' : 'text-[#8E8275]'
                    }`}
                  />
                  <span className="text-[13px] font-semibold text-[#F3ECE0] whitespace-normal leading-snug">
                    {t(lang, {
                      th: 'เสียงระฆังลม',
                      ja: '優しい鈴音',
                      ko: '바람 종소리',
                      zh: '輕柔風鈴',
                      vi: 'Chuông gió dịu',
                      hi: 'मृदु झंकार',
                      es: 'Campanas suaves',
                      en: 'Soft Chimes',
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={reducedMotion}
                  onClick={onToggleReducedMotion}
                  className={`p-3 rounded-xl border transition-colors flex items-center gap-2.5 text-left ${
                    reducedMotion
                      ? 'border-[#6D8F82]/60 bg-[#6D8F82]/16'
                      : 'border-white/[0.10] bg-[#1B1612]/72'
                  }`}
                >
                  <Feather
                    className={`w-4 h-4 shrink-0 ${
                      reducedMotion ? 'text-[#8CD4C4]' : 'text-[#8E8275]'
                    }`}
                  />
                  <span className="text-[13px] font-semibold text-[#181A22] dark:text-[#F2EDE2] whitespace-normal leading-snug">
                    {t(lang, {
                      th: 'นิ่งสงบ',
                      ja: '穏やか表示',
                      ko: '차분한 화면',
                      zh: '舒緩動態',
                      vi: 'Dịu mắt',
                      hi: 'शांत दृश्य',
                      es: 'Calma visual',
                      en: 'Calm Motion',
                    })}
                  </span>
                </button>
              </div>

              {/* Sanctuary Themes (4 Handcrafted Bespoke Worlds) */}
              <div className="space-y-2.5 pt-1" onMouseLeave={() => setPreviewTheme(null)}>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF6A]">
                    <Palette className="w-3.5 h-3.5" />
                    <span>{getSanctuaryThemesTitle(lang)}</span>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[#B8A3A8]">
                    {getUnlockedSanctuaryThemes().length}/{SANCTUARY_THEME_ORDER.length} ·{' '}
                    {effectiveSanctuaryTheme.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SANCTUARY_THEME_ORDER.map((id) => {
                    const item = SANCTUARY_THEMES[id];
                    const selected = activeSanctuaryThemeId === id;
                    const previewing = previewThemeId === id;
                    return (
                      <div
                        key={id}
                        onMouseEnter={() => setPreviewTheme(id)}
                        className="relative overflow-hidden rounded-xl border transition-all flex items-center gap-2 p-2.5"
                        style={{
                          borderColor: selected
                            ? item.borderHex
                            : previewing
                              ? `${item.borderHex}AA`
                              : `${item.borderHex}55`,
                          background: item.isLight
                            ? 'linear-gradient(135deg, #FAF8F6 0%, #F4E9ED 100%)'
                            : `linear-gradient(135deg, ${item.surfaceSecondaryHex} 0%, ${item.surfaceHex} 100%)`,
                        }}
                      >
                        {(selected || previewing) && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-3 top-0 h-[1.5px]"
                            style={{
                              background: `linear-gradient(90deg, transparent, ${item.ledHex}, ${item.ledSecondaryHex}, transparent)`,
                            }}
                          />
                        )}
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setPreviewTheme(null);
                            setSanctuaryTheme(id);
                            jungleAudioEngine.playThemeSwitchChime(item.chimeFreqs);
                          }}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                        >
                          <span
                            aria-hidden="true"
                            className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center shadow-inner"
                            style={{
                              background: item.swatch,
                              boxShadow: `inset 0 0 0 1px ${item.borderHex}66`,
                            }}
                          >
                            <KarmakuraLogoMark themeId={id} className="w-6 h-6" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div
                              className="text-xs font-semibold leading-tight flex items-center justify-between gap-1"
                              style={{ color: item.inkHex }}
                            >
                              <span className="truncate">{item.name}</span>
                              {selected && (
                                <Check
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: item.isLight ? '#C45B82' : item.ledSecondaryHex }}
                                />
                              )}
                            </div>
                            <div
                              className="text-[10.5px] leading-snug line-clamp-1 mt-0.5"
                              style={{ color: item.inkMutedHex }}
                            >
                              {item.tagline[lang] || item.tagline.en}
                            </div>
                          </div>
                        </button>
                        {!selected && (
                          <button
                            type="button"
                            aria-label={`Preview ${item.name} aura`}
                            title={`Preview ${item.name} aura`}
                            onClick={() => setPreviewTheme(previewing ? null : id)}
                            className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Language */}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1]">
                  <Globe className="w-3.5 h-3.5 text-[#D4AF6A]" />
                  <span>
                    {t(lang, {
                      th: 'ภาษา',
                      ja: '言語',
                      ko: '언어',
                      zh: '語言',
                      vi: 'Ngôn ngữ',
                      hi: 'भाषा',
                      es: 'Idioma',
                      en: 'Language',
                    })}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SUPPORTED_LANGUAGES.map((item) => {
                    const selected = item.code === lang;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => onSelectLanguage(item.code)}
                        className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between gap-1.5 min-h-[38px] transition-colors ${
                          selected
                            ? 'border-[#C9A25E]/55 bg-[#C9A25E]/16 text-[#F5E3BC]'
                            : 'border-white/[0.10] bg-[#1B1612]/72 text-[#D5CCC0] hover:border-[#C9A25E]/35'
                        }`}
                      >
                        <span className="text-[13px] whitespace-normal leading-snug text-left">{item.nativeLabel}</span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#C9A25E]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spirit Animal Companions */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#EAD5A7]">
                  {t(lang, {
                    th: 'สัตว์นำทางเคียงข้างคุณ',
                    ja: '精霊アニマル',
                    ko: '영적 동반자',
                    zh: '守護夥伴',
                    vi: 'Linh thú đồng hành',
                    hi: 'मार्गदर्शक प्राणी',
                    es: 'Compañeros',
                    en: 'Spirit Companions',
                  })}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {LIVING_ANIMAL_ROSTER.map((pet) => {
                    const selected = activeAnimal === pet.id;
                    return (
                      <button
                        key={pet.id}
                        type="button"
                        onClick={() => onSelectCompanion(pet.companionId)}
                        className={`p-2.5 rounded-xl border text-left transition-colors flex items-center gap-2 ${
                          selected
                            ? 'border-[#C9A25E]/55 bg-[#C9A25E]/16 text-[#F5E3BC]'
                            : 'border-white/[0.10] bg-[#1B1612]/72 text-[#D5CCC0] hover:border-[#C9A25E]/35'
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
                    onClick={() => onSelectCompanion('none')}
                    className={`p-2.5 rounded-xl border text-left transition-colors flex items-center gap-2 ${
                      activeAnimal === 'none'
                        ? 'border-[#C9A25E]/55 bg-[#C9A25E]/16 text-[#F5E3BC]'
                        : 'border-white/[0.10] bg-[#1B1612]/72 text-[#A99D8E]'
                    }`}
                  >
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-xs font-semibold">
                      {t(lang, {
                        th: 'พักไว้ก่อน',
                        ja: 'お休み',
                        ko: '숨기기',
                        zh: '休息',
                        vi: 'Nghỉ ngơi',
                        hi: 'छुपाएँ',
                        es: 'Descansar',
                        en: 'Rest',
                      })}
                    </span>
                  </button>
                </div>
              </div>

              {/* Subtle Private Sanctuary Bespoke Concierge Entry (Zero pricing on main chambers) */}
              <div className="pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setPrivateSanctuaryOpen(true)}
                  className="group w-full p-3.5 rounded-xl border border-[#C9A25E]/22 bg-[#1A1511]/75 hover:border-[#C9A25E]/50 hover:bg-[#C9A25E]/[0.08] transition-colors flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Crown className="w-4 h-4 text-[#C9A25E] shrink-0 mt-0.5" />
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[13px] font-semibold text-[#F5E3BC]">
                        {t(lang, {
                          th: 'Private Sanctuary · งานสั่งทำพิเศษและผู้ดูแลส่วนตัว',
                          ja: 'Private Sanctuary · 特注制作とプライベート相談',
                          ko: 'Private Sanctuary · 비스포크 커미션 · 컨시어지',
                          zh: 'Private Sanctuary · 專屬訂製與私人禮賓',
                          vi: 'Private Sanctuary · Chế Tác & Tư Vấn Riêng',
                          hi: 'Private Sanctuary · विशेष व्यक्तिगत सेवा',
                          es: 'Private Sanctuary · Comisiones y Concierge',
                          en: 'Private Sanctuary',
                        })}
                      </div>
                      <div className="text-[11px] text-[#B5A796] leading-snug">
                        {t(lang, {
                          th: 'หนังสือแผนที่ดวงชะตาเย็บกี่ การปรึกษาสดส่วนตัว และงานแกะสลักแร่โดยช่างฝีมือ',
                          ja: '手製本の出生チャート書籍、個別対面リーディング、刻印鉱石の特注制作。',
                          ko: '수제 출생 차트 북, 1:1 라이브 리딩, 맞춤 각인 원석 커미션 안내.',
                          zh: '手工精裝本命星盤典籍、一對一真人私密諮詢與天然原礦刻字訂製。',
                          vi: 'Sách bản đồ sao đóng bìa thủ công, đọc bài riêng trực tiếp và chế tác khoáng thạch.',
                          hi: 'कस्टम जन्म-कुंडली ग्रंथ, निजी लाइव सत्र व उत्कीर्ण रत्न निर्माण।',
                          es: 'Libros de carta natal a medida, lecturas privadas en vivo y talismanes grabados.',
                          en: 'Bespoke bound natal books, private live readings & engraved crystal commissions.',
                        })}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#C9A25E]/70 group-hover:text-[#F5E3BC] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              </div>

              {/* Privacy, Data Export & Account Deletion (GDPR) */}
              <div className="pt-3 border-t border-white/[0.08] space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EAD5A7]">
                  <Shield className="w-3.5 h-3.5 text-[#C9A25E]" />
                  <span>
                    {t(lang, {
                      th: 'ความเป็นส่วนตัวและข้อมูลของคุณ (GDPR)',
                      ja: 'プライバシーとデータ管理 (GDPR)',
                      ko: '개인정보 및 데이터 관리 (GDPR)',
                      zh: '隱私設定與資料管理 (GDPR)',
                      vi: 'Quyền riêng tư & Dữ liệu (GDPR)',
                      hi: 'गोपनीयता व डेटा नियंत्रण (GDPR)',
                      es: 'Privacidad y Datos (GDPR)',
                      en: 'Privacy & Data Controls (GDPR)',
                    })}
                  </span>
                </div>

                {onTogglePersonalization && (
                  <button
                    type="button"
                    aria-pressed={profile.personalizationConsent !== false}
                    onClick={onTogglePersonalization}
                    className={`w-full p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 text-left ${
                      profile.personalizationConsent !== false
                        ? 'border-[#C9A25E]/50 bg-[#C9A25E]/12'
                        : 'border-white/[0.10] bg-[#1B1612]/72'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[13px] font-semibold text-[#F5ECE6]">
                        {t(lang, {
                          th: 'ปรับคำทำนายให้เหมาะกับคุณ',
                          ja: 'パーソナライズされた案内',
                          ko: '맞춤형 안내 및 로컬 기억',
                          zh: '個人化指引與本機記憶',
                          vi: 'Gợi ý cá nhân hóa',
                          hi: 'व्यक्तिगत मार्गदर्शन',
                          es: 'Personalización local',
                          en: 'Personalized Guidance & Local Memory',
                        })}
                      </div>
                      <div className="text-[11px] text-[#B8A3A8] leading-snug">
                        {t(lang, {
                          th: 'จดจำสัญลักษณ์และหัวข้อที่คุณเลือกไว้ในเครื่องนี้เท่านั้น',
                          ja: '選んだ象徴やテーマをこの端末内にのみ保存します。',
                          ko: '선택한 상징과 주제를 이 기기 안에만 안전하게 기억합니다.',
                          zh: '僅在此裝置記住您選擇的符號與主題。',
                          vi: 'Chỉ lưu giữ biểu tượng và chủ đề trên thiết bị này.',
                          hi: 'केवल इस डिवाइस पर आपकी चुनी हुई थीम सहेजता है।',
                          es: 'Recuerda tus símbolos y temas solo en este dispositivo.',
                          en: 'Remembers your chosen themes and symbols on this device.',
                        })}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        profile.personalizationConsent !== false
                          ? 'bg-[#D4AF6A]/25 text-[#F3DFB6]'
                          : 'bg-white/10 text-[#B8A3A8]'
                      }`}
                    >
                      {profile.personalizationConsent !== false ? 'ON' : 'OFF'}
                    </span>
                  </button>
                )}

                {/* Strictly Opt-In Anonymous Aggregate Trend Insights (Zero PII) */}
                <div className="rounded-xl border border-white/[0.10] bg-[#1B1612]/72 overflow-hidden">
                  <button
                    type="button"
                    aria-pressed={anonTrendsOptIn}
                    onClick={() => {
                      const next = !anonTrendsOptIn;
                      setAnonymousTrendsOptIn(next);
                      setAnonTrendsOptInState(next);
                      setTrendStatsVersion((v) => v + 1);
                    }}
                    className={`w-full p-3 transition-colors flex items-center justify-between gap-3 text-left ${
                      anonTrendsOptIn ? 'bg-[#C9A25E]/10' : ''
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[13px] font-semibold text-[#F5ECE6] inline-flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5 text-[#C9A25E] shrink-0" />
                        <span>
                          {t(lang, {
                            th: 'ร่วมแบ่งปันสถิติเทรนด์รวมแบบไม่ระบุตัวตน (ไม่บังคับ)',
                            ja: '匿名・季節トレンド統計への協力（任意・オプトイン）',
                            ko: '익명 시즌 트렌드 통계 참여 (선택 · 비식별)',
                            zh: '自願參與匿名季節趨勢統計（零個資）',
                            vi: 'Đóng góp xu hướng ẩn danh theo mùa (tùy chọn)',
                            hi: 'अनाम मौसमी रुझान योगदान (वैकल्पिक)',
                            es: 'Tendencias estacionales anónimas (opcional)',
                            en: 'Anonymous Seasonal Trend Insights (Opt-In)',
                          })}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#B8A3A8] leading-snug">
                        {t(lang, {
                          th: 'เก็บเฉพาะผลรวมหมวดอารมณ์และหินมงคลตามภูมิภาคและฤดูกาล ไม่มีชื่อ อีเมล หรือข้อมูลระบุตัวตน',
                          ja: '地域・季節ごとの傾向（気分や天然石の集計値）のみ記録。個人識別情報は一切含みません。',
                          ko: '지역·계절별 기분 및 원석 선택 집계만 저장하며 개인 식별 정보는 전혀 수집하지 않습니다.',
                          zh: '僅統計大區域與季節之熱門心情與水晶偏好總數，絕不蒐集任何個人識別資訊。',
                          vi: 'Chỉ tổng hợp xu hướng tâm trạng và khoáng thạch theo vùng & mùa, hoàn toàn không lưu danh tính.',
                          hi: 'केवल क्षेत्र व मौसम के अनुसार समग्र रुझान गिनती सहेजता है — कोई व्यक्तिगत पहचान नहीं।',
                          es: 'Solo recopila recuentos agregados por macro-región y estación; cero identificadores personales.',
                          en: 'Aggregates top moods and mineral picks by macro-region and season only—zero personal identifiers.',
                        })}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        anonTrendsOptIn
                          ? 'bg-[#D4AF6A]/25 text-[#F3DFB6]'
                          : 'bg-white/10 text-[#B8A3A8]'
                      }`}
                    >
                      {anonTrendsOptIn ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  {(() => {
                    void trendStatsVersion;
                    const stats = getAnonymousTrendSummaryStats();
                    if (!anonTrendsOptIn && stats.totalSignals === 0) return null;
                    return (
                      <div className="px-3 py-2 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A99D8E]">
                        <span className="font-mono-tabular">
                          {stats.currentBucketKey} · {stats.totalSignals}{' '}
                          {t(lang, {
                            th: 'สัญญาณรวม',
                            ja: '件集計',
                            ko: '건 집계',
                            zh: '筆匿名彙總',
                            vi: 'tín hiệu',
                            hi: 'संकेत',
                            es: 'señales',
                            en: 'aggregated',
                          })}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => downloadAnonymousTrendJson()}
                            className="text-[#EAD5A7] hover:underline underline-offset-2 font-medium"
                          >
                            JSON
                          </button>
                          {stats.totalSignals > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                clearAnonymousTrendArchive();
                                setTrendStatsVersion((v) => v + 1);
                              }}
                              className="text-[#C5B8A8] hover:text-[#F5CBD2] font-medium"
                            >
                              {t(lang, {
                                th: 'ล้าง',
                                ja: '消去',
                                ko: '초기화',
                                zh: '清除',
                                vi: 'Xóa',
                                hi: 'साफ़ करें',
                                es: 'Borrar',
                                en: 'Clear',
                              })}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {onDownloadData && (
                    <button
                      type="button"
                      onClick={onDownloadData}
                      className="p-2.5 rounded-xl border border-white/12 bg-white/[0.04] hover:border-[#D4AF6A]/60 hover:bg-[#D4AF6A]/12 text-[#F5ECE6] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors min-h-[42px]"
                    >
                      <Download className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
                      <span>
                        {t(lang, {
                          th: 'ดาวน์โหลดข้อมูลของฉัน',
                          ja: 'データをダウンロード',
                          ko: '내 데이터 다운로드',
                          zh: '下載我的資料',
                          vi: 'Tải xuống dữ liệu',
                          hi: 'मेरा डेटा डाउनलोड करें',
                          es: 'Descargar mis datos',
                          en: 'Download My Data',
                        })}
                      </span>
                    </button>
                  )}

                  {onDeleteAccount && !confirmDeleteOpen && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteOpen(true)}
                      className="p-2.5 rounded-xl border border-[#C91834]/45 bg-[#9E0B22]/16 hover:bg-[#9E0B22]/32 text-[#F5CBD2] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors min-h-[42px]"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {t(lang, {
                          th: 'ลบบัญชีและข้อมูลทั้งหมด',
                          ja: 'アカウント・全データ削除',
                          ko: '계정 및 데이터 삭제',
                          zh: '刪除帳號與所有資料',
                          vi: 'Xóa tài khoản & dữ liệu',
                          hi: 'खाता व डेटा हटाएँ',
                          es: 'Eliminar cuenta',
                          en: 'Delete Account',
                        })}
                      </span>
                    </button>
                  )}
                </div>

                {onDeleteAccount && confirmDeleteOpen && (
                  <div className="p-3 rounded-xl border border-[#C91834]/65 bg-[#3A0812]/65 space-y-2.5">
                    <p className="text-xs text-[#F8DADF] leading-relaxed">
                      {t(lang, {
                        th: 'ยืนยันการลบข้อมูลทั้งหมดในเครื่องนี้และออกจากระบบใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้',
                        ja: 'この端末内のプロフィールと履歴をすべて削除し、ログアウトしますか？この操作は取り消せません。',
                        ko: '이 기기의 모든 프로필과 기록을 삭제하고 로그아웃하시겠습니까? 되돌릴 수 없습니다.',
                        zh: '確定要清除此裝置的所有資料並登出嗎？此操作無法復原。',
                        vi: 'Bạn chắc chắn muốn xóa toàn bộ dữ liệu trên thiết bị này và đăng xuất? Không thể hoàn tác.',
                        hi: 'क्या आप इस डिवाइस का सारा डेटा हटाकर साइन आउट करना चाहते हैं? इसे पूर्ववत नहीं किया जा सकता।',
                        es: '¿Seguro que deseas borrar todos tus datos locales y cerrar sesión? Esta acción no se puede deshacer.',
                        en: 'Are you sure you want to delete all local profile data, readings, and sign out? This cannot be undone.',
                      })}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteOpen(false);
                          onClose();
                          onDeleteAccount();
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#9E0B22] hover:bg-[#C91834] text-white text-xs font-semibold transition-colors"
                      >
                        {t(lang, {
                          th: 'ยืนยันลบข้อมูล',
                          ja: '削除を確定',
                          ko: '삭제 확인',
                          zh: '確認刪除',
                          vi: 'Xác nhận xóa',
                          hi: 'हटाने की पुष्टि करें',
                          es: 'Confirmar eliminación',
                          en: 'Confirm Delete',
                        })}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteOpen(false)}
                        className="py-2 px-3 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-[#E8D8DC] text-xs font-semibold transition-colors"
                      >
                        {t(lang, {
                          th: 'ยกเลิก',
                          ja: 'キャンセル',
                          ko: '취소',
                          zh: '取消',
                          vi: 'Hủy',
                          hi: 'रद्द करें',
                          es: 'Cancelar',
                          en: 'Cancel',
                        })}
                      </button>
                    </div>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-[#B8A3A8]/90">
                  {t(lang, {
                    th: 'ข้อสงวนสิทธิ์เพื่อความบันเทิง: คำพยากรณ์ ดวงชะตา และตัวเลขนำโชคใน Karmakura จัดทำขึ้นเพื่อความบันเทิงและการทบทวนใจอย่างมีสติเท่านั้น มิใช่คำแนะนำทางการแพทย์ กฎหมาย หรือการเงิน',
                    ja: '免責事項（エンターテインメント目的）: Karmakuraの占い・ホロスコープ・ラッキーナンバーは、心の内省とエンターテインメントを目的としており、医療・法律・金融上の助言ではありません。',
                    ko: '엔터테인먼트 안내: Karmakura의 운세, 별자리, 행운 숫자는 즐거움과 성찰을 위한 것이며 의료·법률·재무 조언이 아닙니다.',
                    zh: '娛樂免責聲明：Karmakura 的占卜、星座與幸運數字僅供娛樂與正念自省之用，不構成醫療、法律或財務建議。',
                    vi: 'Miễn trừ giải trí: Các bài đọc, tử vi và con số may mắn trên Karmakura chỉ mang tính giải trí và chiêm nghiệm, không phải lời khuyên y tế, pháp lý hay tài chính.',
                    hi: 'मनोरंजन अस्वीकरण: Karmakura के रीडिंग, राशिफल और लकी नंबर केवल मनोरंजन व आत्म-चिंतन हेतु हैं, ये चिकित्सकीय, कानूनी या वित्तीय सलाह नहीं हैं।',
                    es: 'Aviso de entretenimiento: Las lecturas, horóscopos y números de Karmakura son solo para entretenimiento y reflexión personal; no constituyen asesoramiento médico, legal ni financiero.',
                    en: 'Entertainment Disclaimer: Karmakura readings, horoscopes, and lucky numbers are provided for entertainment and mindful reflection only, and do not constitute medical, legal, or financial advice.',
                  })}
                </p>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdminStudio();
                  }}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#D4AF6A]/40 bg-[#D4AF6A]/10 text-[#7A5B1F] dark:text-[#F0CF85] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#D4AF6A]/18 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>3D Companion Studio</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <PrivateSanctuaryModal
        open={privateSanctuaryOpen}
        onClose={() => setPrivateSanctuaryOpen(false)}
        lang={lang}
        profile={profile}
      />
    </div>
  );
};
