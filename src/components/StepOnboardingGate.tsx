import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Cloud,
  Globe,
  Loader2,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { GenderOption, Language } from '../types';
import { SUPPORTED_LANGUAGES, t } from '../lib/i18n';
import { computeDobAstrology } from '../lib/astrology';
import { KarmakuraLogoMark } from './BrandVisuals';
import { getDaysInMonth, getSmartDefaultDob } from './DobThreeColumnPicker';
import gothicRavenArt from '../assets/images/gothic_raven_perch_1798441578958.jpg';
import oliveDoveArt from '../assets/images/olive_dove_sanctuary_1798462297989.jpg';

interface StepOnboardingGateProps {
  lang: Language;
  darkMode: boolean;
  initialName?: string;
  initialDob?: string;
  initialGender?: GenderOption;
  isGoogleAuth?: boolean;
  isAuthenticated?: boolean;
  authEmail?: string;
  authPhotoURL?: string;
  authBusy?: boolean;
  authError?: string | null;
  onSelectLanguage: (lang: Language) => void;
  onToggleDarkMode: () => void;
  onGoogleSignIn?: () => Promise<void>;
  onRequestEmailOtp?: (email: string) => Promise<{ ok: boolean; message?: string }>;
  onVerifyEmailOtp?: (email: string, code: string) => Promise<{ ok: boolean; message?: string }>;
  onContinueAsGuest?: () => void;
  onComplete: (payload: { name: string; dob: string; gender: GenderOption }) => void;
}

const MIN_YEAR = 1920;

const SHORT_MONTHS: Record<Language, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
  ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  ko: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
  zh: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  vi: ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'],
  hi: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नवं', 'दिस'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
};

const GENDER_OPTIONS: { id: GenderOption; label: Record<Language, string> }[] = [
  { id: 'female', label: { th: 'หญิง', ja: '女性', ko: '여성', zh: '女性', vi: 'Nữ', hi: 'महिला', es: 'Mujer', en: 'Female' } },
  { id: 'male', label: { th: 'ชาย', ja: '男性', ko: '남성', zh: '男性', vi: 'Nam', hi: 'पुरुष', es: 'Hombre', en: 'Male' } },
  { id: 'other', label: { th: 'อิสระ', ja: '自由', ko: '자유', zh: '自在', vi: 'Tự do', hi: 'स्वतंत्र', es: 'Libre', en: 'Non-binary' } },
  { id: 'unspecified', label: { th: 'กลาง', ja: '中立', ko: '중립', zh: '中性', vi: 'Trung lập', hi: 'तटस्थ', es: 'Neutral', en: 'Neutral' } },
];

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.2-4.8 9.2-7.3 0-.5-.1-.9-.1-1.3H12z"
    />
    <path
      fill="#34A853"
      d="M3.5 7.4l3.2 2.3C7.5 7.6 9.6 6 12 6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 8.3 2.4 5.1 4.5 3.5 7.4z"
    />
    <path
      fill="#FBBC05"
      d="M12 21.6c2.6 0 4.8-.9 6.4-2.3l-3-2.5c-.8.6-1.9 1.1-3.4 1.1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5C4.8 19.4 8.1 21.6 12 21.6z"
    />
    <path
      fill="#4285F4"
      d="M21.2 14.3c0-.5-.1-.9-.1-1.3H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l3 2.5c1.8-1.6 2.8-4.1 2.8-8z"
    />
  </svg>
);

function parseDob(iso: string): { year: number; month: number; day: number } {
  const currentYear = new Date().getFullYear();
  const fallbackYear = currentYear - 25;
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec((iso || '').trim());
  if (!m) return { year: fallbackYear, month: 6, day: 15 };
  const year = Math.min(currentYear, Math.max(MIN_YEAR, Number(m[1]) || fallbackYear));
  const month = Math.min(12, Math.max(1, Number(m[2]) || 6));
  const maxDay = getDaysInMonth(year, month);
  const day = Math.min(maxDay, Math.max(1, Number(m[3]) || 15));
  return { year, month, day };
}

function buildDob(year: number, month: number, day: number): string {
  const maxDay = getDaysInMonth(year, month);
  const safeDay = Math.min(maxDay, Math.max(1, day));
  return `${year}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

export const StepOnboardingGate: React.FC<StepOnboardingGateProps> = ({
  lang,
  darkMode,
  initialName = '',
  initialDob = '',
  initialGender = 'unspecified',
  isGoogleAuth = false,
  isAuthenticated = false,
  authEmail = '',
  authPhotoURL = '',
  authBusy = false,
  authError = null,
  onSelectLanguage,
  onToggleDarkMode,
  onGoogleSignIn,
  onRequestEmailOtp,
  onVerifyEmailOtp,
  onContinueAsGuest,
  onComplete,
}) => {
  const signedIn = Boolean(isAuthenticated || isGoogleAuth);
  const [name, setName] = useState(initialName);
  const [dob, setDob] = useState(() => initialDob || getSmartDefaultDob());
  const [gender, setGender] = useState<GenderOption>(initialGender);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [visualLoadError, setVisualLoadError] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState<string | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const prevSignedInRef = useRef(signedIn);

  // Auto-fill profile fields immediately when Google / Email OTP auth resolves
  useEffect(() => {
    if (initialName && (!name.trim() || (signedIn && !prevSignedInRef.current))) {
      setName(initialName);
    }
    if (initialDob) {
      setDob(initialDob);
    }
    if (initialGender && initialGender !== 'unspecified') {
      setGender(initialGender);
    }
    prevSignedInRef.current = signedIn;
  }, [signedIn, initialName, initialDob, initialGender, name]);

  useEffect(() => {
    setVisualLoadError(false);
  }, [darkMode]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [langMenuOpen]);

  const currentYear = new Date().getFullYear();
  const years = useMemo(() => {
    const out: number[] = [];
    for (let y = currentYear; y >= MIN_YEAR; y -= 1) out.push(y);
    return out;
  }, [currentYear]);

  const { year, month, day } = useMemo(() => parseDob(dob), [dob]);
  const days = useMemo(
    () => Array.from({ length: getDaysInMonth(year, month) }, (_, idx) => idx + 1),
    [year, month]
  );
  const monthLabels = SHORT_MONTHS[lang] || SHORT_MONTHS.en;

  const trimmedName = name.trim();
  const dobAstro = useMemo(() => (dob ? computeDobAstrology(dob) : null), [dob]);
  const activeLangMeta =
    SUPPORTED_LANGUAGES.find((item) => item.code === lang) || SUPPORTED_LANGUAGES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      name: trimmedName,
      dob: dob || '',
      gender,
    });
  };

  const handleTempSkip = () => {
    if (signedIn) {
      onComplete({
        name: trimmedName || initialName,
        dob: initialDob || '',
        gender,
      });
      return;
    }
    if (onContinueAsGuest) {
      onContinueAsGuest();
    } else {
      onComplete({ name: trimmedName, dob: '', gender: 'unspecified' });
    }
  };

  const footerCopy = signedIn
    ? t(lang, {
        th: 'ซิงค์อย่างปลอดภัยกับบัญชี Karmakura ของคุณแล้ว',
        ja: 'あなたの Karmakura アカウントに安全に同期されます。',
        ko: 'Karmakura 계정에 안전하게 동기화됩니다.',
        zh: '已安全同步至你的 Karmakura 帳號。',
        vi: 'Đã đồng bộ an toàn với tài khoản Karmakura của bạn.',
        hi: 'आपके Karmakura खाते से सुरक्षित रूप से सिंक किया गया।',
        es: 'Sincronizado de forma segura con tu cuenta de Karmakura.',
        en: 'Synced securely to your Karmakura account.',
      })
    : t(lang, {
        th: 'บันทึกไว้ในเครื่องแบบผู้เยี่ยมชม · เข้าสู่ระบบได้ทุกเมื่อเพื่อซิงค์ข้ามอุปกรณ์',
        ja: 'ゲストとしてこの端末に保存 · いつでもサインインして同期できます',
        ko: '게스트로 로컬에 저장됨 · 언제든 로그인하여 기기 간 동기화하세요',
        zh: '以訪客身分儲存在本機 · 隨時登入即可跨裝置同步',
        vi: 'Lưu cục bộ dạng Khách · Đăng nhập bất cứ lúc nào để đồng bộ',
        hi: 'अतिथि के रूप में स्थानीय सहेजा गया · सिंक के लिए कभी भी साइन इन करें',
        es: 'Guardado localmente como invitado · Inicia sesión cuando quieras para sincronizar',
        en: 'Saved locally as Guest · Sign in anytime to sync across devices.',
      });

  const selectClass =
    'w-full h-10 px-2.5 rounded-xl text-xs sm:text-sm font-medium bg-[#FAF7F1] dark:bg-[#0B0E18] border border-black/15 dark:border-[#D4AF6A]/30 text-[#141210] dark:text-[#FAF6EE] focus:outline-none focus:border-[#B88A3B] dark:focus:border-[#D4AF6A] transition-colors cursor-pointer';

  return (
    <div className="h-[100dvh] w-screen overflow-y-auto overflow-x-hidden flex flex-col justify-between bg-[#F4EFE6] text-[#141210] dark:bg-[#070910] dark:text-[#FAF6EE] transition-colors duration-300 relative">
      {/* Ambient Sanctuary Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[#D4AF6A]/14 dark:bg-[#D4AF6A]/10 blur-3xl" />
        <div className="absolute bottom-[-160px] left-[-120px] w-[460px] h-[360px] rounded-full bg-[#8A6D3B]/10 dark:bg-[#3B1824]/25 blur-3xl" />
        <div className="absolute bottom-[-140px] right-[-100px] w-[440px] h-[340px] rounded-full bg-[#C9A86A]/10 dark:bg-[#1E2749]/25 blur-3xl" />
      </div>

      {/* Compact Top Bar */}
      <header className="relative z-20 shrink-0 w-full max-w-md lg:max-w-[940px] mx-auto px-4 sm:px-6 pt-3.5 pb-1 flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2 shrink-0">
          <KarmakuraLogoMark className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
          <span className="text-base sm:text-lg font-display font-semibold tracking-tight text-[#1A1C24] dark:text-[#F5DFA9] whitespace-nowrap">
            Karmakura
          </span>
        </div>

        <div className="flex items-center gap-1.5 relative" ref={langMenuRef}>
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-black/10 dark:border-white/12 bg-white/75 dark:bg-[#121625]/85 text-[#262936] dark:text-[#E5DDD0] hover:border-[#D4AF6A]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            aria-expanded={langMenuOpen}
            aria-label="Language"
            className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-white/75 dark:bg-[#121625]/85 text-xs font-semibold text-[#262936] dark:text-[#E5DDD0] hover:border-[#D4AF6A]/60 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
          >
            <Globe className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A]" />
            <span>{activeLangMeta.shortLabel}</span>
          </button>

          {langMenuOpen && (
            <div className="absolute right-0 top-11 w-44 p-1.5 rounded-2xl bg-[#FBF8F2] dark:bg-[#121625] border border-black/10 dark:border-[#D4AF6A]/30 shadow-2xl z-30 grid grid-cols-1 gap-0.5">
              {SUPPORTED_LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    onSelectLanguage(item.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${
                    lang === item.code
                      ? 'bg-[#D4AF6A] text-[#0E111D]'
                      : 'text-[#2A2D3B] dark:text-[#E5DDD0] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <span>{item.nativeLabel}</span>
                  <span className="opacity-70 text-[10px]">{item.shortLabel}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* One-Page Zero-Scroll Landing Card */}
      <main className="relative z-10 flex-1 min-h-0 flex items-center justify-center px-3.5 sm:px-6 py-2 sm:py-3">
        <div className="w-full max-w-md lg:max-w-[920px] rounded-[26px] overflow-hidden bg-white/92 dark:bg-[#101422]/92 backdrop-blur-2xl border border-black/10 dark:border-[#D4AF6A]/22 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.45)] lg:grid lg:grid-cols-12 lg:items-stretch">
          {/* Desktop Left Column: Raven (Dark) / Olive Dove (Light) Sanctuary Visual */}
          <aside
            aria-label={darkMode ? 'Raven of the Sanctuary' : 'Olive Dove Sanctuary'}
            className={`hidden lg:flex lg:col-span-5 relative overflow-hidden flex-col justify-between p-7 ${
              darkMode
                ? 'bg-[#101422]'
                : 'bg-[#ECE4D6] border-r border-black/10'
            }`}
          >
            {!visualLoadError ? (
              darkMode ? (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_45%_46%,rgba(212,175,106,0.18),rgba(122,22,42,0.10)_40%,transparent_70%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      maskImage:
                        'linear-gradient(to right, rgba(0,0,0,0.85) 0%, #000 18%, #000 58%, rgba(0,0,0,0.28) 82%, transparent 98%)',
                      WebkitMaskImage:
                        'linear-gradient(to right, rgba(0,0,0,0.85) 0%, #000 18%, #000 58%, rgba(0,0,0,0.28) 82%, transparent 98%)',
                    }}
                  >
                    <img
                      src={gothicRavenArt}
                      alt="The Raven of the Sanctuary perched in quiet twilight"
                      referrerPolicy="no-referrer"
                      onError={() => setVisualLoadError(true)}
                      className="absolute inset-0 w-full h-full object-cover object-[48%_44%] mix-blend-screen opacity-90 scale-[1.03] select-none pointer-events-none"
                      style={{
                        maskImage:
                          'radial-gradient(ellipse 72% 66% at 46% 50%, #000 32%, rgba(0,0,0,0.48) 62%, transparent 92%)',
                        WebkitMaskImage:
                          'radial-gradient(ellipse 72% 66% at 46% 50%, #000 32%, rgba(0,0,0,0.48) 62%, transparent 92%)',
                      }}
                    />
                  </div>
                  {/* Soft obsidian top & bottom vignette dissolving into card frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#101422] via-transparent via-28% to-[#0B0E19]/95"
                  />
                  {/* Soft obsidian right-edge dissolve eliminating any vertical seam */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#101422] via-[#101422]/60 via-20% to-transparent"
                  />
                  {/* Gentle left-edge framing vignette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0C101C]/70 via-transparent via-16% to-transparent"
                  />
                </>
              ) : (
                <>
                  <img
                    src={oliveDoveArt}
                    alt="White olive dove perched inside a sunlit gilded marble sanctuary"
                    referrerPolicy="no-referrer"
                    onError={() => setVisualLoadError(true)}
                    className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B1610]/85 via-[#1B1610]/20 to-[#1B1610]/15"
                  />
                </>
              )
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#14192B] via-[#0D101B] to-[#1E1912]"
              />
            )}

            <div className="relative z-10">
              <span className="text-xs font-medium tracking-wide text-[#F4E6C8]/85">
                {darkMode
                  ? t(lang, {
                      th: 'ศาลาแห่งราตรี',
                      ja: '静寂の聖域',
                      ko: '고독한 성소',
                      zh: '夜幕聖殿',
                      vi: 'Thánh điện tĩnh lặng',
                      hi: 'रात्रि अभयारण्य',
                      es: 'Santuario nocturno',
                      en: 'Nocturnal Sanctuary',
                    })
                  : t(lang, {
                      th: 'ศาลารุ่งอรุณ',
                      ja: '黎明の聖域',
                      ko: '새벽의 성소',
                      zh: '晨曦聖殿',
                      vi: 'Thánh điện bình minh',
                      hi: 'प्रभात अभयारण्य',
                      es: 'Santuario del alba',
                      en: 'Morning Sanctuary',
                    })}
              </span>
            </div>

            <div className="relative z-10 space-y-2.5 pt-32">
              <p className="text-2xl font-display font-semibold leading-snug tracking-tight text-[#FAF6EE] [text-wrap:balance]">
                {darkMode
                  ? t(lang, {
                      th: 'ความสงบก่อนคำทำนายจะเผยความจริง',
                      ja: '兆しが語る前の、静かな時間。',
                      ko: '징조가 열리기 전의 고요한 숨결.',
                      zh: '預兆顯現之前，先回到沉靜。',
                      vi: 'Sự tĩnh lặng trước khi điềm báo hé mở.',
                      hi: 'संकेत खुलने से पहले की शांत घड़ी।',
                      es: 'La quietud antes de que hable el presagio.',
                      en: 'Stillness before the omen speaks.',
                    })
                  : t(lang, {
                      th: 'ความสงบในใจคือจุดเริ่มต้นของความกระจ่าง',
                      ja: '穏やかな心が、確かな視界をひらく。',
                      ko: '고요한 평온이 선명한 길을 엽니다.',
                      zh: '內心的澄明，先於一切答案。',
                      vi: 'Bình yên mở lối cho sự sáng tỏ.',
                      hi: 'शांति ही स्पष्टता का पहला द्वार है।',
                      es: 'La paz precede a la claridad.',
                      en: 'Peace precedes every clear answer.',
                    })}
              </p>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#E8DFCE]/80">
                <span>
                  {t(lang, {
                    th: 'ไพ่ทาโรต์',
                    ja: 'タロット',
                    ko: '타로',
                    zh: '塔羅',
                    vi: 'Tarot',
                    hi: 'टैरो',
                    es: 'Tarot',
                    en: 'Tarot',
                  })}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t(lang, {
                    th: 'ดวงชะตาวันเกิด',
                    ja: '生誕チャート',
                    ko: '탄생 차트',
                    zh: '生辰命盤',
                    vi: 'Bản đồ ngày sinh',
                    hi: 'जन्म कुंडली',
                    es: 'Carta natal',
                    en: 'Natal Chart',
                  })}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t(lang, {
                    th: 'ปัญญาประจำวัน',
                    ja: '日々の叡智',
                    ko: '오늘의 지혜',
                    zh: '每日箴言',
                    vi: 'Trí tuệ mỗi ngày',
                    hi: 'दैनिक ज्ञान',
                    es: 'Sabiduría diaria',
                    en: 'Daily Wisdom',
                  })}
                </span>
              </div>
            </div>
          </aside>

          {/* Right Column (Full width on mobile): Everything cleanly on ONE single zero-scroll page */}
          <section className="lg:col-span-7 p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-3.5">
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Compact Heading */}
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight leading-tight text-[#141210] dark:text-[#FAF6EE] [text-wrap:balance]">
                  {t(lang, {
                    th: 'ยินดีต้อนรับสู่ Karmakura',
                    ja: 'Karmakura へようこそ',
                    ko: 'Karmakura에 오신 것을 환영해요',
                    zh: '歡迎來到 Karmakura',
                    vi: 'Chào mừng đến với Karmakura',
                    hi: 'Karmakura में आपका स्वागत है',
                    es: 'Bienvenido a Karmakura',
                    en: 'Welcome to Karmakura',
                  })}
                </h1>
                <p className="text-xs sm:text-sm text-[#4E5366] dark:text-[#C5BEB2] leading-snug">
                  {signedIn
                    ? t(lang, {
                        th: 'ซิงค์บัญชีแล้ว ยืนยันข้อมูลหรือข้ามไปก่อนได้เลย',
                        ja: 'アカウント連携済み。内容を確認するか、あとで設定できます。',
                        ko: '계정이 연결되었습니다. 정보를 확인하거나 잠시 건너뛸 수 있어요.',
                        zh: '帳號已連線，確認資料或先略過即可進入。',
                        vi: 'Tài khoản đã kết nối. Xác nhận thông tin hoặc bỏ qua tạm thời.',
                        hi: 'खाता जुड़ गया है। विवरण जांचें या अभी स्किप करें।',
                        es: 'Cuenta conectada. Confirma tus datos o omite por ahora.',
                        en: 'Account connected. Confirm your details or skip for now.',
                      })
                    : t(lang, {
                        th: 'เชื่อมต่อ Google เพื่อกรอกอัตโนมัติ กรอกเอง หรือข้ามไปก่อนได้',
                        ja: 'Google で自動入力するか、手動で入力・スキップして始められます。',
                        ko: 'Google로 자동 입력하거나 직접 입력 · 건너뛰고 바로 시작하세요.',
                        zh: '透過 Google 自動帶入、手動填寫，或先略過直接進入。',
                        vi: 'Kết nối Google để tự động điền, nhập thủ công hoặc bỏ qua tạm thời.',
                        hi: 'Google से ऑटो-फ़िल करें, स्वयं भरें या अभी के लिए छोड़ें।',
                        es: 'Conecta Google para autocompletar, rellena manualmente u omite por ahora.',
                        en: 'Sign in with Google to auto-fill, enter manually, or skip for now.',
                      })}
                </p>
              </div>

              {/* Promoted Dark-Glass Google Sign-In / Connected Account Row */}
              {signedIn ? (
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FAF7F1] dark:bg-white/[0.04] border border-[#B88A3B]/35 dark:border-[#D4AF6A]/35">
                  {authPhotoURL ? (
                    <img
                      src={authPhotoURL}
                      alt={trimmedName || authEmail || 'Account avatar'}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-[#D4AF6A]/50 shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#D4AF6A]/20 text-[#8A6D3B] dark:text-[#D4AF6A] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#141210] dark:text-[#FAF6EE] truncate">
                      {authEmail || 'Karmakura Account'}
                    </p>
                    <p className="text-[11px] text-[#5B6073] dark:text-[#A9A39A] truncate">
                      {t(lang, {
                        th: 'สร้างและซิงค์โปรไฟล์อัตโนมัติเรียบร้อยแล้ว',
                        ja: 'プロフィールを自動作成・同期しました',
                        ko: '프로필이 자동 생성 및 동기화되었습니다',
                        zh: '已自動建立並同步個人檔案',
                        vi: 'Hồ sơ đã được tự động tạo và đồng bộ',
                        hi: 'प्रोफ़ाइल अपने-आप बन गई और सिंक हो गई',
                        es: 'Perfil creado y sincronizado automáticamente',
                        en: 'Profile ready & synced automatically',
                      })}
                    </p>
                  </div>
                </div>
              ) : (
                onGoogleSignIn && (
                  <div className="space-y-2">
                    <div className="flex items-stretch gap-2">
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => void onGoogleSignIn()}
                        className="flex-1 min-h-[42px] px-4 py-2 rounded-xl border border-black/15 dark:border-[#C9A25E]/40 bg-[#FAF7F1] hover:bg-[#F2ECE0] dark:bg-[#171310]/90 dark:hover:bg-[#211B16] text-[#141210] dark:text-[#F3ECE0] text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A25E]"
                      >
                        {authBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin text-[#C9A25E] shrink-0" />
                        ) : (
                          <GoogleMark className="w-4 h-4 shrink-0" />
                        )}
                        <span className="whitespace-nowrap">
                          {t(lang, {
                            th: 'ดำเนินการต่อด้วย Google',
                            ja: 'Google で続行',
                            ko: 'Google로 계속하기',
                            zh: '使用 Google 繼續',
                            vi: 'Tiếp tục với Google',
                            hi: 'Google के साथ जारी रखें',
                            es: 'Continuar con Google',
                            en: 'Continue with Google',
                          })}
                        </span>
                      </button>

                      {onRequestEmailOtp && onVerifyEmailOtp && (
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => {
                            setOtpOpen((v) => !v);
                            setOtpFeedback(null);
                          }}
                          aria-expanded={otpOpen}
                          className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A25E] ${
                            otpOpen
                              ? 'border-[#C9A25E]/55 bg-[#C9A25E]/14 text-[#8A6D3B] dark:text-[#EAD5A7]'
                              : 'border-black/12 dark:border-white/14 bg-black/[0.03] dark:bg-white/[0.04] text-[#4E5366] dark:text-[#C5BEB2] hover:text-[#141210] dark:hover:text-[#F3ECE0]'
                          }`}
                        >
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {t(lang, {
                              th: 'รหัสอีเมล',
                              ja: 'メール認証',
                              ko: '이메일 코드',
                              zh: '信箱驗證',
                              vi: 'Mã Email',
                              hi: 'ईमेल कोड',
                              es: 'Código',
                              en: 'Email OTP',
                            })}
                          </span>
                        </button>
                      )}
                    </div>

                    {authError && (
                      <div
                        role="status"
                        className="rounded-xl px-3 py-2 bg-amber-950/35 border border-[#C9A25E]/30 text-[11.5px] text-amber-800 dark:text-[#EAD5A7] flex flex-wrap items-center justify-between gap-2 leading-snug"
                      >
                        <span className="min-w-0 flex-1">{authError}</span>
                        {onContinueAsGuest && (
                          <button
                            type="button"
                            onClick={onContinueAsGuest}
                            className="shrink-0 underline underline-offset-2 font-semibold text-[#8A6D3B] dark:text-[#F3DFB6] hover:opacity-85"
                          >
                            {t(lang, {
                              th: 'เข้าแบบผู้เยี่ยมชม',
                              ja: 'ゲストで入る',
                              ko: '게스트로 입장',
                              zh: '訪客進入',
                              vi: 'Vào dạng Khách',
                              hi: 'अतिथि प्रवेश',
                              es: 'Entrar como invitado',
                              en: 'Continue as Guest',
                            })}
                          </button>
                        )}
                      </div>
                    )}

                    {otpOpen && onRequestEmailOtp && onVerifyEmailOtp && (
                      <div className="rounded-xl p-2.5 bg-[#FAF7F1] dark:bg-[#12100E]/85 border border-black/10 dark:border-[#C9A25E]/28 space-y-2">
                        {!otpSent ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="email"
                              inputMode="email"
                              autoComplete="email"
                              value={otpEmail}
                              onChange={(e) => {
                                setOtpEmail(e.target.value);
                                setOtpFeedback(null);
                              }}
                              placeholder="name@example.com"
                              aria-label="Email address"
                              className="flex-1 min-w-0 h-9 px-3 rounded-lg text-xs font-medium bg-white dark:bg-[#1A1512] border border-black/12 dark:border-[#C9A25E]/25 text-[#141210] dark:text-[#F3ECE0] placeholder:text-[#7A7E8F] dark:placeholder:text-[#8E867B] focus:outline-none focus:border-[#C9A25E]"
                            />
                            <button
                              type="button"
                              disabled={authBusy || !otpEmail.trim()}
                              onClick={async () => {
                                const res = await onRequestEmailOtp(otpEmail);
                                if (res.ok) {
                                  setOtpSent(true);
                                  setOtpFeedback(null);
                                } else {
                                  setOtpFeedback(res.message || null);
                                }
                              }}
                              className="h-9 px-3 rounded-lg bg-[#C9A25E]/20 hover:bg-[#C9A25E]/30 border border-[#C9A25E]/40 text-[11.5px] font-semibold text-[#6F511A] dark:text-[#EAD5A7] disabled:opacity-50 whitespace-nowrap transition-colors"
                            >
                              {t(lang, {
                                th: 'ส่งรหัส',
                                ja: '送信',
                                ko: '코드 전송',
                                zh: '寄送驗證碼',
                                vi: 'Gửi mã',
                                hi: 'कोड भेजें',
                                es: 'Enviar',
                                en: 'Send Code',
                              })}
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              inputMode="numeric"
                              autoComplete="one-time-code"
                              maxLength={6}
                              value={otpCode}
                              onChange={(e) => {
                                setOtpCode(e.target.value.replace(/\D+/g, '').slice(0, 6));
                                setOtpFeedback(null);
                              }}
                              placeholder="6-digit code"
                              aria-label="6-digit verification code"
                              className="flex-1 min-w-0 h-9 px-3 rounded-lg text-xs font-mono-tabular tracking-[0.2em] font-semibold bg-white dark:bg-[#1A1512] border border-black/12 dark:border-[#C9A25E]/25 text-[#141210] dark:text-[#F3ECE0] placeholder:tracking-normal placeholder:font-sans placeholder:text-[#7A7E8F] dark:placeholder:text-[#8E867B] focus:outline-none focus:border-[#C9A25E]"
                            />
                            <button
                              type="button"
                              disabled={authBusy || otpCode.length !== 6}
                              onClick={async () => {
                                const res = await onVerifyEmailOtp(otpEmail, otpCode);
                                if (res.ok) {
                                  setOtpOpen(false);
                                  setOtpSent(false);
                                  setOtpCode('');
                                  setOtpFeedback(null);
                                } else {
                                  setOtpFeedback(res.message || null);
                                }
                              }}
                              className="h-9 px-3 rounded-lg bg-[#C9A25E] text-[#12100E] text-[11.5px] font-bold disabled:opacity-50 whitespace-nowrap transition-opacity"
                            >
                              {t(lang, {
                                th: 'ยืนยัน',
                                ja: '確認',
                                ko: '확인',
                                zh: '驗證',
                                vi: 'Xác nhận',
                                hi: 'सत्यापित करें',
                                es: 'Verificar',
                                en: 'Verify',
                              })}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOtpSent(false);
                                setOtpCode('');
                                setOtpFeedback(null);
                              }}
                              className="h-9 px-2 text-[11px] text-[#6B6F82] dark:text-[#9FA5B8] hover:text-[#141210] dark:hover:text-[#F3ECE0]"
                            >
                              {t(lang, {
                                th: 'เปลี่ยน',
                                ja: '戻る',
                                ko: '변경',
                                zh: '返回',
                                vi: 'Đổi',
                                hi: 'बदलें',
                                es: 'Atrás',
                                en: 'Back',
                              })}
                            </button>
                          </div>
                        )}
                        {otpFeedback && (
                          <p className="text-[11px] text-amber-700 dark:text-[#EAD5A7] leading-snug" role="status">
                            {otpFeedback}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-3" aria-hidden="true">
                      <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />
                      <span className="text-[11px] font-medium text-[#6B6F82] dark:text-[#8E93A8] whitespace-nowrap">
                        {t(lang, {
                          th: 'หรือกรอกข้อมูลเอง',
                          ja: 'または手動で入力',
                          ko: '또는 직접 입력',
                          zh: '或手動填寫',
                          vi: 'hoặc nhập thủ công',
                          hi: 'या स्वयं भरें',
                          es: 'o completa manualmente',
                          en: 'or enter manually',
                        })}
                      </span>
                      <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />
                    </div>
                  </div>
                )
              )}

              {/* Compact Manual Fields: Name + Inline Birth Date + Energy */}
              <div className="space-y-3">
                {/* Name */}
                <div className="space-y-1">
                  <label
                    htmlFor="onboarding-name"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#4E5366] dark:text-[#D9C7A3]"
                  >
                    <User className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A]" />
                    <span>
                      {t(lang, {
                        th: 'ชื่อ หรือ ชื่อเล่น',
                        ja: 'お名前・ニックネーム',
                        ko: '이름 또는 닉네임',
                        zh: '名字或暱稱',
                        vi: 'Tên hoặc biệt danh',
                        hi: 'नाम या निकनेम',
                        es: 'Nombre o apodo',
                        en: 'Name or nickname',
                      })}
                    </span>
                  </label>
                  <input
                    id="onboarding-name"
                    type="text"
                    autoComplete="given-name"
                    maxLength={60}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t(lang, {
                      th: 'เช่น เมย์, นนท์, จันทร์เจ้า...',
                      ja: '例：ユキ、レン、ソラ...',
                      ko: '예: 하늘, 민, 루나...',
                      zh: '例如：小光、晴晴、月影...',
                      vi: 'Ví dụ: An, Minh, Linh...',
                      hi: 'जैसे: आरव, मीरा, तारा...',
                      es: 'Ej.: Luna, Mateo, Sol...',
                      en: 'e.g., Maya, Kai, Luna...',
                    })}
                    className="w-full h-10 px-3.5 rounded-xl text-sm font-medium bg-[#FAF7F1] dark:bg-[#0B0E18] border border-black/15 dark:border-[#D4AF6A]/30 text-[#141210] dark:text-[#FAF6EE] placeholder:text-[#7A7E8F] dark:placeholder:text-[#787F96] focus:outline-none focus:border-[#B88A3B] dark:focus:border-[#D4AF6A] transition-colors"
                  />
                </div>

                {/* Single-Row Inline Birth Date Picker */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E5366] dark:text-[#D9C7A3]">
                      <Calendar className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A]" />
                      <span>
                        {t(lang, {
                          th: 'วันเดือนปีเกิด',
                          ja: '生年月日',
                          ko: '생년월일',
                          zh: '出生日期',
                          vi: 'Ngày sinh',
                          hi: 'जन्म तिथि',
                          es: 'Fecha de nacimiento',
                          en: 'Date of birth',
                        })}
                      </span>
                    </span>
                    {dobAstro && (
                      <span className="text-[11px] font-medium text-[#8A6D3B] dark:text-[#E8C97E] truncate tabular-nums">
                        {dobAstro.westernSign.name[lang]} · {dobAstro.asianZodiac.name[lang]} · #{dobAstro.lifePathNumber}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <select
                      aria-label="Day"
                      value={day}
                      onChange={(e) => setDob(buildDob(year, month, Number(e.target.value)))}
                      className={selectClass}
                    >
                      {days.map((d) => (
                        <option key={d} value={d} className="bg-[#101422] text-[#FAF6EE]">
                          {d}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Month"
                      value={month}
                      onChange={(e) => setDob(buildDob(year, Number(e.target.value), day))}
                      className={selectClass}
                    >
                      {monthLabels.map((label, idx) => (
                        <option key={label} value={idx + 1} className="bg-[#101422] text-[#FAF6EE]">
                          {label}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Year"
                      value={year}
                      onChange={(e) => setDob(buildDob(Number(e.target.value), month, day))}
                      className={selectClass}
                    >
                      {years.map((y) => (
                        <option key={y} value={y} className="bg-[#101422] text-[#FAF6EE]">
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Compact Optional Energy Selector (neutral styling; solid gold reserved exclusively for primary CTA) */}
                <div className="grid grid-cols-4 gap-1.5 pt-0.5" role="group" aria-label="Personal energy">
                  {GENDER_OPTIONS.map((opt) => {
                    const isSelected = gender === opt.id;
                    const isNeutral = opt.id === 'unspecified';
                    const activeClasses = isNeutral
                      ? 'bg-black/[0.06] dark:bg-white/[0.08] border-black/22 dark:border-white/24 text-[#262936] dark:text-[#DFD8CC]'
                      : 'bg-[#D4AF6A]/14 dark:bg-[#D4AF6A]/16 border-[#B88A3B]/65 dark:border-[#D4AF6A]/70 text-[#6B4D18] dark:text-[#F5DFA9]';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setGender(opt.id)}
                        className={`h-9 px-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/70 ${
                          isSelected
                            ? activeClasses
                            : 'border-black/10 dark:border-white/12 text-[#5B6073] dark:text-[#9FA5B8] hover:border-black/20 dark:hover:border-white/22 hover:text-[#141210] dark:hover:text-[#E5DDD0]'
                        }`}
                      >
                        {opt.label[lang]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA + Temporary Skip Action Row */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#181A22] dark:bg-[#D4AF6A] text-[#FAF6EE] dark:text-[#0E111D] text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
                >
                  <span>
                    {t(lang, {
                      th: 'เข้าสู่ศาลา Karmakura',
                      ja: 'Karmakura に入る',
                      ko: 'Karmakura 입장하기',
                      zh: '進入 Karmakura',
                      vi: 'Vào Điện Karmakura',
                      hi: 'Karmakura में प्रवेश करें',
                      es: 'Entrar al Santuario',
                      en: 'Enter Sanctuary',
                    })}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={handleTempSkip}
                  className="min-h-[40px] sm:min-h-[44px] px-4 py-2 rounded-xl border border-transparent hover:border-black/10 dark:hover:border-white/12 text-xs font-semibold text-[#5C6073] dark:text-[#A3A8BD] hover:text-[#141210] dark:hover:text-[#FAF6EE] transition-colors whitespace-nowrap"
                >
                  {t(lang, {
                    th: 'ข้ามไปก่อน',
                    ja: '今はスキップ',
                    ko: '지금은 건너뛰기',
                    zh: '暫時略過',
                    vi: 'Bỏ qua tạm thời',
                    hi: 'अभी के लिए छोड़ें',
                    es: 'Omitir por ahora',
                    en: 'Skip for now',
                  })}
                </button>
              </div>
            </form>

            {/* Dynamic Auth-Aware Sync Footer */}
            <div className="pt-2.5 border-t border-black/[0.07] dark:border-white/[0.08] text-[11px] text-[#5E6275] dark:text-[#969BB0]">
              <p className="inline-flex items-center gap-1.5 leading-snug">
                {signedIn && <Cloud className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A] shrink-0" />}
                <span>{footerCopy}</span>
              </p>
            </div>
          </section>
        </div>
      </main>

      <div className="h-2 shrink-0" aria-hidden="true" />
    </div>
  );
};
