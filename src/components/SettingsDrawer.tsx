import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  Calendar,
  Check,
  Clock,
  Compass,
  Download,
  EyeOff,
  Feather,
  Globe,
  LogIn,
  LogOut,
  Moon,
  Palette,
  PlayCircle,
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
import { AvatarBadge } from './BrandVisuals';
import { DobThreeColumnPicker, getSmartDefaultDob } from './DobThreeColumnPicker';
import { computeDobAstrology } from '../lib/astrology';
import type { Companion3DKind } from './SanctuaryCompanion3D';
import {
  LIVING_ANIMAL_ROSTER,
  mapCompanionIdToLivingAnimal,
} from './LivingSanctuaryAnimals';
import {
  getSanctuaryThemesTitle,
  SANCTUARY_THEME_ORDER,
  SANCTUARY_THEMES,
  useSanctuaryTheme,
} from '../lib/sanctuaryThemes';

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
  const { themeId: activeSanctuaryThemeId, setTheme: setSanctuaryTheme } = useSanctuaryTheme();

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
    }
  }, [open, initialSection, profile.nickname, profile.name, profile.dob, profile.gender]);

  useEffect(() => {
    const unsubAudio = jungleAudioEngine.subscribe(setAudioState);
    const unsubPersona = subscribeVoicePersona(setPersonaState);
    const unsubSpeed = subscribeVoiceSpeed(setSpeedState);
    const unsubEnginePref = subscribeVoiceEnginePreference(setEnginePrefState);
    return () => {
      unsubAudio();
      unsubPersona();
      unsubSpeed();
      unsubEnginePref();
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

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#060203]/72 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sanctuary Settings"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[88dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[#12070A]/82 backdrop-blur-2xl backdrop-saturate-150 border border-white/12 ring-1 ring-inset ring-white/8 text-[#F5ECE6] shadow-[0_24px_70px_rgba(0,0,0,0.88),0_0_30px_-10px_rgba(180,20,45,0.28)] overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <h2 className="text-lg font-display font-semibold text-[#F5ECE6]">
            {t(lang, {
              th: 'ตั้งค่า',
              ja: '設定',
              ko: '설정',
              zh: '設定',
              vi: 'Cài đặt',
              hi: 'सेटिंग्स',
              es: 'Ajustes',
              en: 'Settings',
            })}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-xl text-[#B8A3A8] hover:text-[#F3DFB6] hover:bg-white/10 min-h-[38px] min-w-[38px] inline-flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Switcher */}
        <div className="px-5 pt-3 pb-1 shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10">
            {tabs.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSection(tab.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#181A22] text-[#F6F2EA] dark:bg-[#D4AF6A] dark:text-[#0E111D]'
                      : 'text-[#5A5F72] dark:text-[#B8B1A4] hover:text-[#181A22] dark:hover:text-[#F2EDE2]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {section === 'profile' && (
            <>
              {/* Profile & Birth Date Form */}
              <form
                onSubmit={handleSaveProfile}
                className="p-4 rounded-xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#171C2E]/90 space-y-3.5"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1] inline-flex items-center gap-1.5">
                    <UserRound className="w-3.5 h-3.5 text-[#D4AF6A]" />
                    <span>
                      {t(lang, {
                        th: 'ชื่อของคุณ',
                        ja: 'お名前',
                        ko: '이름',
                        zh: '您的名字',
                        vi: 'Tên của bạn',
                        hi: 'आपका नाम',
                        es: 'Tu nombre',
                        en: 'Your Name',
                      })}
                    </span>
                  </label>
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder={t(lang, {
                      th: 'ชื่อหรือชื่อเล่น',
                      ja: 'お名前・ニックネーム',
                      ko: '이름 또는 닉네임',
                      zh: '名字或暱稱',
                      vi: 'Tên hoặc biệt danh',
                      hi: 'नाम या उपनाम',
                      es: 'Nombre o apodo',
                      en: 'Name or nickname',
                    })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/12 dark:border-white/14 bg-[#FAF7F0] dark:bg-[#0D101B] text-sm font-medium text-[#181A22] dark:text-[#F2EDE2] focus:outline-none focus:border-[#D4AF6A]"
                  />
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1] inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#D4AF6A]" />
                    <span>
                      {t(lang, {
                        th: 'วันเดือนปีเกิด',
                        ja: '生年月日',
                        ko: '생년월일',
                        zh: '出生日期',
                        vi: 'Ngày sinh',
                        hi: 'जन्म तिथि',
                        es: 'Fecha de nacimiento',
                        en: 'Date of Birth',
                      })}
                    </span>
                  </div>
                  <DobThreeColumnPicker
                    idPrefix="settings-dob"
                    value={draftDob}
                    lang={lang}
                    onChange={setDraftDob}
                  />
                  {(() => {
                    const dobAstro = draftDob ? computeDobAstrology(draftDob) : null;
                    if (!dobAstro) return null;
                    return (
                      <p className="text-xs font-medium text-[#8A6D3B] dark:text-[#E8C97E] flex items-start gap-1.5 pt-0.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="whitespace-normal leading-snug">
                          {dobAstro.westernSign.name[lang]} · {dobAstro.asianZodiac.name[lang]} ·{' '}
                          {t(lang, {
                            th: `เลขชีวิต ${dobAstro.lifePathNumber}`,
                            ja: `ライフパス ${dobAstro.lifePathNumber}`,
                            ko: `생명수 ${dobAstro.lifePathNumber}`,
                            zh: `生命靈數 ${dobAstro.lifePathNumber}`,
                            vi: `Con số chủ đạo ${dobAstro.lifePathNumber}`,
                            hi: `जीवन पथ ${dobAstro.lifePathNumber}`,
                            es: `Camino de vida ${dobAstro.lifePathNumber}`,
                            en: `Life Path ${dobAstro.lifePathNumber}`,
                          })}
                        </span>
                      </p>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      {
                        id: 'unspecified',
                        label: t(lang, {
                          th: 'ไม่ระบุ',
                          ja: '指定なし',
                          ko: '선택 안 함',
                          zh: '不指定',
                          vi: 'Không chọn',
                          hi: 'अनिर्दिष्ट',
                          es: 'Sin especificar',
                          en: 'Neutral',
                        }),
                      },
                      {
                        id: 'female',
                        label: t(lang, {
                          th: 'หญิง',
                          ja: '女性',
                          ko: '여성',
                          zh: '女性',
                          vi: 'Nữ',
                          hi: 'महिला',
                          es: 'Mujer',
                          en: 'Female',
                        }),
                      },
                      {
                        id: 'male',
                        label: t(lang, {
                          th: 'ชาย',
                          ja: '男性',
                          ko: '남성',
                          zh: '男性',
                          vi: 'Nam',
                          hi: 'पुरुष',
                          es: 'Hombre',
                          en: 'Male',
                        }),
                      },
                    ] as { id: UserProfile['gender']; label: string }[]
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setDraftGender(g.id)}
                      className={`py-2 rounded-lg border text-xs font-semibold transition-colors ${
                        draftGender === g.id
                          ? 'border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#181A22] dark:text-[#F5DFA9]'
                          : 'border-black/10 dark:border-white/12 text-[#5A5F72] dark:text-[#B5AEA1]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#181A22] dark:bg-[#D4AF6A] text-[#F6F2EA] dark:text-[#0E111D] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-92 transition-opacity"
                >
                  {savedNotice ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>
                        {t(lang, {
                          th: 'บันทึกแล้ว',
                          ja: '保存しました',
                          ko: '저장됨',
                          zh: '已儲存',
                          vi: 'Đã lưu',
                          hi: 'सहेजा गया',
                          es: 'Guardado',
                          en: 'Saved',
                        })}
                      </span>
                    </>
                  ) : (
                    <span>
                      {t(lang, {
                        th: 'บันทึกข้อมูล',
                        ja: 'プロフィールを保存',
                        ko: '변경 사항 저장',
                        zh: '儲存設定',
                        vi: 'Lưu thay đổi',
                        hi: 'सहेजें',
                        es: 'Guardar cambios',
                        en: 'Save Details',
                      })}
                    </span>
                  )}
                </button>
              </form>

              {/* Avatar Picker (Google Photo Sync + Mystical Emblems) */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1]">
                  {t(lang, {
                    th: 'รูปโปรไฟล์ & สัญลักษณ์ประจำตัว',
                    ja: 'プロフィール画像・アバター',
                    ko: '프로필 사진 · 아바타',
                    zh: '個人頭像與徽章',
                    vi: 'Ảnh đại diện & Biểu tượng',
                    hi: 'प्रोफ़ाइल चित्र व प्रतीक',
                    es: 'Avatar y Emblema',
                    en: 'Avatar & Emblem',
                  })}
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {googlePhotoURL && !googlePhotoFailed && (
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
                      className={`relative aspect-square rounded-full overflow-hidden border-2 transition-transform hover:scale-105 ${
                        !preferCustomAvatar
                          ? 'border-[#D4AF6A] shadow-[0_0_12px_rgba(212,175,106,0.4)]'
                          : 'border-black/15 dark:border-white/20 opacity-85 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={googlePhotoURL}
                        alt={profile.nickname || profile.name || 'Google profile'}
                        referrerPolicy="no-referrer"
                        onError={() => setGooglePhotoFailed(true)}
                        className="w-full h-full object-cover"
                      />
                      {!preferCustomAvatar && (
                        <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-[#D4AF6A] text-[#0E111D] flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  )}
                  {AVATARS.filter((av) => av.imageSrc).map((av) => {
                    const usingGoogle = Boolean(googlePhotoURL && !googlePhotoFailed && !preferCustomAvatar);
                    const selected = !usingGoogle && profile.avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => onSelectAvatar(av.id)}
                        aria-label={av.label[lang]}
                        title={av.label[lang]}
                        className={`relative aspect-square rounded-full overflow-hidden border-2 transition-transform hover:scale-105 ${
                          selected
                            ? 'border-[#D4AF6A] shadow-[0_0_12px_rgba(212,175,106,0.4)]'
                            : 'border-black/10 dark:border-white/15 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <AvatarBadge avatarId={av.id} size="md" className="w-full h-full !rounded-full border-0" />
                        {selected && (
                          <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-[#D4AF6A] text-[#0E111D] flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Utilities: Journal, Guided Journey, Replay Intro, Account Sync, Reset */}
              <div className="space-y-2 pt-1 border-t border-black/8 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenJournal();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-white/75 dark:bg-[#171C2E] hover:border-[#D4AF6A]/60 text-xs font-semibold text-[#181A22] dark:text-[#F2EDE2] flex items-center justify-between transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <BookMarked className="w-4 h-4 text-[#D4AF6A]" />
                    <span>{copy.savedHistory}</span>
                  </span>
                  {historyCount > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-[#D4AF6A]/20 text-[#8A6D3B] dark:text-[#F0CF85] font-mono-tabular text-[11px] font-bold">
                      {historyCount}
                    </span>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartJourney();
                    }}
                    className="py-2.5 px-2.5 rounded-xl border border-[#D4AF6A]/40 bg-[#D4AF6A]/10 text-[#7A5413] dark:text-[#F0CF85] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#D4AF6A]/18 transition-colors text-center"
                  >
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-normal leading-snug">
                      {t(lang, {
                        th: 'เริ่มการเดินทาง',
                        ja: 'ガイド旅',
                        ko: '가이드 여정',
                        zh: '引導旅程',
                        vi: 'Hành trình',
                        hi: 'यात्रा शुरू',
                        es: 'Viaje guiado',
                        en: 'Guided Journey',
                      })}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onReplayWelcome();
                    }}
                    className="py-2.5 px-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-white/75 dark:bg-[#171C2E] text-[#3F4354] dark:text-[#D5CEC0] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:border-[#D4AF6A]/45 transition-colors text-center"
                  >
                    <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-normal leading-snug">
                      {t(lang, {
                        th: 'ชมบทนำอีกครั้ง',
                        ja: '紹介を再再生',
                        ko: '환영 다시보기',
                        zh: '重播序幕',
                        vi: 'Xem lại mở đầu',
                        hi: 'स्वागत देखें',
                        es: 'Ver intro',
                        en: 'Replay Intro',
                      })}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={isGoogleAuth ? onGoogleSignOut : onGoogleSignIn}
                    className="py-2.5 px-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-white/75 dark:bg-[#171C2E] text-[#3F4354] dark:text-[#D5CEC0] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:border-[#D4AF6A]/45 transition-colors disabled:opacity-50 text-center"
                  >
                    {isGoogleAuth ? (
                      <>
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        <span className="whitespace-normal leading-snug">{copy.signOut}</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-3.5 h-3.5 shrink-0" />
                        <span className="whitespace-normal leading-snug">{copy.signIn}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onResetOnboarding();
                    }}
                    className="py-2.5 px-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-white/75 dark:bg-[#171C2E] text-[#64687B] dark:text-[#A39D90] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:border-[#D4AF6A]/45 transition-colors text-center"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-normal leading-snug">
                      {t(lang, {
                        th: 'เริ่มต้อนรับใหม่',
                        ja: '最初からやり直す',
                        ko: '환영 화면 다시',
                        zh: '重設迎賓',
                        vi: 'Đặt lại mở đầu',
                        hi: 'फिर से शुरू करें',
                        es: 'Reiniciar inicio',
                        en: 'Restart Welcome',
                      })}
                    </span>
                  </button>
                </div>

                {authError && (
                  <p className="text-xs text-rose-500 dark:text-rose-400 px-1">{authError}</p>
                )}
              </div>
            </>
          )}

          {section === 'voice' && (
            <>
              {/* Voice Persona */}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1]">
                  <Volume2 className="w-3.5 h-3.5 text-[#D4AF6A]" />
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
                            ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#0E111D]'
                            : 'border-black/10 dark:border-white/12 bg-white/80 dark:bg-[#171C2E] text-[#3F4354] dark:text-[#D5CEC0] hover:border-[#D4AF6A]/45'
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
                <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1]">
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
                            ? 'border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#181A22] dark:text-[#F5DFA9]'
                            : 'border-black/10 dark:border-white/12 bg-white/80 dark:bg-[#171C2E] text-[#3F4354] dark:text-[#D5CEC0] hover:border-[#D4AF6A]/45'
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
                <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1]">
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
                            ? 'border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#181A22] dark:text-[#F5DFA9]'
                            : 'border-black/10 dark:border-white/12 bg-white/80 dark:bg-[#171C2E] text-[#3F4354] dark:text-[#D5CEC0] hover:border-[#D4AF6A]/45'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#6B6F82] dark:text-[#9D978A] leading-snug whitespace-normal">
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
                <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1]">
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
                            ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#0E111D]'
                            : 'border-black/12 dark:border-white/15 bg-white/80 dark:bg-[#171C2E] text-[#262936] dark:text-[#E5DDD0]'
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
              <div className="p-3.5 rounded-xl border border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#171C2E]/85 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5F72] dark:text-[#B5AEA1]">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF6A]" />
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
                    <span className="font-mono-tabular text-xs font-semibold text-[#8A6D3B] dark:text-[#F0CF85]">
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
                            ? 'border-[#D4AF6A] bg-[#D4AF6A]/18 text-[#181A22] dark:text-[#F5DFA9]'
                            : 'border-black/10 dark:border-white/10 bg-white/70 dark:bg-[#111524] text-[#4E5366] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/50'
                        }`}
                      >
                        {scene.labels[lang] || scene.labels.en}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  <Volume2 className="w-4 h-4 text-[#8A6D3B] dark:text-[#D4AF6A] shrink-0" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(audioState.asmrVolume * 100)}
                    onChange={(e) => jungleAudioEngine.setAsmrVolume(Number(e.target.value) / 100)}
                    aria-label="Ambient volume"
                    className="flex-1 accent-[#D4AF6A] h-1.5 cursor-pointer"
                  />
                  <span className="font-mono-tabular text-xs text-[#5A5F72] dark:text-[#B5AEA1] w-9 text-right">
                    {Math.round(audioState.asmrVolume * 100)}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/8 dark:border-white/10">
                  <span className="text-xs font-medium text-[#5A5F72] dark:text-[#B5AEA1]">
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
                          ? 'border-[#D4AF6A] bg-[#D4AF6A]/18 text-[#181A22] dark:text-[#F5DFA9]'
                          : 'border-black/10 dark:border-white/10 text-[#5A5F72] dark:text-[#B5AEA1]'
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
                              ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#0E111D]'
                              : 'border-black/10 dark:border-white/10 text-[#5A5F72] dark:text-[#B5AEA1]'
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
                  className="p-3 rounded-xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#171C2E] hover:border-[#D4AF6A]/60 transition-colors flex items-center gap-2.5 text-left"
                >
                  {darkMode ? (
                    <Sun className="w-4 h-4 text-[#D4AF6A] shrink-0" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#6B549E] shrink-0" />
                  )}
                  <span className="text-[13px] font-semibold text-[#181A22] dark:text-[#F2EDE2] whitespace-normal leading-snug">
                    {darkMode ? copy.lightMode : copy.darkMode}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={spellPuffEnabled}
                  onClick={onToggleSpellPuff}
                  className={`p-3 rounded-xl border transition-colors flex items-center gap-2.5 text-left ${
                    spellPuffEnabled
                      ? 'border-[#D4AF6A]/70 bg-[#D4AF6A]/15 dark:bg-[#D4AF6A]/12'
                      : 'border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#171C2E]'
                  }`}
                >
                  <Sparkles
                    className={`w-4 h-4 shrink-0 ${
                      spellPuffEnabled
                        ? 'text-[#8A6D3B] dark:text-[#D4AF6A]'
                        : 'text-[#64687B] dark:text-[#7E8294]'
                    }`}
                  />
                  <span className="text-[13px] font-semibold text-[#181A22] dark:text-[#F2EDE2] whitespace-normal leading-snug">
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
                      ? 'border-[#64A99A]/70 bg-[#64A99A]/15 dark:bg-[#64A99A]/14'
                      : 'border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#171C2E]'
                  }`}
                >
                  <Feather
                    className={`w-4 h-4 shrink-0 ${
                      reducedMotion
                        ? 'text-[#14532D] dark:text-[#8CD4C4]'
                        : 'text-[#64687B] dark:text-[#7E8294]'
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

              {/* Sanctuary Themes (Obsidian Blood Default + 8 Midnight / Horror Themes) */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF6A]">
                    <Palette className="w-3.5 h-3.5" />
                    <span>{getSanctuaryThemesTitle(lang)}</span>
                  </div>
                  <span className="text-[11px] text-[#B8A3A8]">
                    {SANCTUARY_THEMES[activeSanctuaryThemeId].name}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SANCTUARY_THEME_ORDER.map((id) => {
                    const item = SANCTUARY_THEMES[id];
                    const selected = activeSanctuaryThemeId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSanctuaryTheme(id)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                          selected
                            ? 'border-[#D4AF6A] bg-[#9E0B22]/24 ring-1 ring-inset ring-[#D4AF6A]/40'
                            : 'border-white/10 bg-white/[0.03] hover:border-[#D4AF6A]/45 hover:bg-white/[0.06]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="w-7 h-7 rounded-lg shrink-0 ring-1 ring-white/20 shadow-inner"
                          style={{ background: item.swatch }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#F5ECE6] leading-tight flex items-center justify-between gap-1">
                            <span className="truncate">{item.name}</span>
                            {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#D4AF6A]" />}
                          </div>
                          <div className="text-[10.5px] text-[#B8A3A8] leading-snug line-clamp-1 mt-0.5">
                            {item.tagline[lang] || item.tagline.en}
                          </div>
                        </div>
                      </button>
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
                            ? 'border-[#D4AF6A] bg-[#D4AF6A]/16 text-[#181A22] dark:text-[#E8C987]'
                            : 'border-black/10 dark:border-white/10 bg-white/70 dark:bg-[#171C2E] text-[#3F4354] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/45'
                        }`}
                      >
                        <span className="text-[13px] whitespace-normal leading-snug text-left">{item.nativeLabel}</span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#D4AF6A]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spirit Animal Companions */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#8A6D3B] dark:text-[#D4AF6A]">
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
                            ? 'border-[#D4AF6A] bg-[#D4AF6A]/16 text-[#181A22] dark:text-[#F2EDE2]'
                            : 'border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#171C2E] text-[#3F4354] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/45'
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
                        ? 'border-[#D4AF6A]/70 bg-black/10 dark:bg-white/15 text-[#181A22] dark:text-[#F2EDE2]'
                        : 'border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#171C2E] text-[#64687B] dark:text-[#A39D90]'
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

              {/* Privacy, Data Export & Account Deletion (GDPR) */}
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF6A]">
                  <Shield className="w-3.5 h-3.5" />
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
                        ? 'border-[#D4AF6A]/65 bg-[#D4AF6A]/12'
                        : 'border-white/10 bg-[#171C2E]/80'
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
    </div>
  );
};
