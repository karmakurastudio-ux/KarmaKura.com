import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Globe, Loader2, Moon, Sparkles, Sun, User } from 'lucide-react';
import { GenderOption, Language } from '../types';
import { SUPPORTED_LANGUAGES, t } from '../lib/i18n';
import { computeDobAstrology } from '../lib/astrology';
import { KarmakuraLogoMark } from './BrandVisuals';
import { DobThreeColumnPicker, getSmartDefaultDob } from './DobThreeColumnPicker';

interface StepOnboardingGateProps {
  lang: Language;
  darkMode: boolean;
  initialName?: string;
  initialDob?: string;
  initialGender?: GenderOption;
  isGoogleAuth?: boolean;
  authBusy?: boolean;
  authError?: string | null;
  onSelectLanguage: (lang: Language) => void;
  onToggleDarkMode: () => void;
  onGoogleSignIn?: () => Promise<void>;
  onComplete: (payload: { name: string; dob: string; gender: GenderOption }) => void;
}

const GENDER_OPTIONS: { id: GenderOption; label: Record<Language, string> }[] = [
  { id: 'female', label: { th: 'หญิง', ja: '女性', ko: '여성', zh: '女性', vi: 'Nữ', hi: 'महिला', es: 'Mujer', en: 'Female' } },
  { id: 'male', label: { th: 'ชาย', ja: '男性', ko: '남성', zh: '男性', vi: 'Nam', hi: 'पुरुष', es: 'Hombre', en: 'Male' } },
  { id: 'other', label: { th: 'อิสระ', ja: '自由', ko: '자유', zh: '自在', vi: 'Tự do', hi: 'स्वतंत्र', es: 'Libre', en: 'Non-binary' } },
  { id: 'unspecified', label: { th: 'ไม่ระบุ', ja: '未設定', ko: '비공개', zh: '略過', vi: 'Ẩn', hi: 'निजी', es: 'Omitir', en: 'Skip' } },
];

export const StepOnboardingGate: React.FC<StepOnboardingGateProps> = ({
  lang,
  darkMode,
  initialName = '',
  initialDob = '',
  initialGender = 'unspecified',
  isGoogleAuth = false,
  authBusy = false,
  authError = null,
  onSelectLanguage,
  onToggleDarkMode,
  onGoogleSignIn,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(initialName);
  const [dob, setDob] = useState(() => initialDob || getSmartDefaultDob());
  const [gender, setGender] = useState<GenderOption>(initialGender);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const trimmedName = name.trim();
  const dobAstro = useMemo(() => (dob ? computeDobAstrology(dob) : null), [dob]);
  const activeLangMeta =
    SUPPORTED_LANGUAGES.find((item) => item.code === lang) || SUPPORTED_LANGUAGES[0];

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedName) return;
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedName || !dob) return;
    onComplete({
      name: trimmedName,
      dob,
      gender,
    });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[#F6F2EA] text-[#141210] dark:bg-[#090B12] dark:text-[#FAF6EE] transition-colors duration-300 relative overflow-x-hidden">
      {/* Subtle atmospheric aura — purely ambient, zero clutter */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[520px] h-[340px] rounded-full bg-[#D4AF6A]/14 dark:bg-[#D4AF6A]/10 blur-3xl" />
        <div className="absolute bottom-[-120px] right-[-80px] w-[360px] h-[300px] rounded-full bg-[#8A6D3B]/10 dark:bg-[#4F46E5]/10 blur-3xl" />
      </div>

      {/* Minimal Top Bar: Brand Mark + Compact Theme & Language Switcher */}
      <header className="relative z-20 w-full max-w-lg mx-auto px-4 pt-5 pb-2 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5">
          <KarmakuraLogoMark className="w-9 h-9 shrink-0" />
          <span className="text-xl font-display font-semibold tracking-tight text-[#1A1C24] dark:text-[#F5DFA9]">
            Karmakura
          </span>
        </div>

        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Light mode' : 'Dark mode'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-black/10 dark:border-white/15 bg-white/70 dark:bg-[#141826]/80 text-[#262936] dark:text-[#E5DDD0] hover:border-[#D4AF6A]/60 transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            aria-expanded={langMenuOpen}
            aria-label="Language"
            className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-black/10 dark:border-white/15 bg-white/70 dark:bg-[#141826]/80 text-xs font-semibold text-[#262936] dark:text-[#E5DDD0] hover:border-[#D4AF6A]/60 transition-colors whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A]" />
            <span>{activeLangMeta.shortLabel}</span>
          </button>

          {langMenuOpen && (
            <div className="absolute right-0 top-12 w-44 p-1.5 rounded-2xl bg-[#FBF8F2] dark:bg-[#121625] border border-black/10 dark:border-[#D4AF6A]/30 shadow-2xl z-30 grid grid-cols-1 gap-0.5">
              {SUPPORTED_LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    onSelectLanguage(item.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${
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

      {/* Center Single-Screen Focused Step Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-6">
        <div className="w-full max-w-md rounded-3xl bg-white/88 dark:bg-[#121626]/92 border border-black/10 dark:border-[#D4AF6A]/25 shadow-2xl p-6 sm:p-8 space-y-6">
          {/* Clean 2-step indicator */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#8A6D3B] dark:text-[#D4AF6A]">
              {t(lang, {
                th: `ขั้นตอนที่ ${step} จาก 2`,
                ja: `ステップ ${step} / 2`,
                ko: `단계 ${step} / 2`,
                zh: `第 ${step} 步，共 2 步`,
                vi: `Bước ${step} / 2`,
                hi: `चरण ${step} / 2`,
                es: `Paso ${step} de 2`,
                en: `Step ${step} of 2`,
              })}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step === 1 ? 'w-7 bg-[#B88A3B] dark:bg-[#D4AF6A]' : 'w-3 bg-[#B88A3B]/45 dark:bg-[#D4AF6A]/45'
                }`}
              />
              <span
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step === 2 ? 'w-7 bg-[#B88A3B] dark:bg-[#D4AF6A]' : 'w-3 bg-black/15 dark:bg-white/15'
                }`}
              />
            </div>
          </div>

          {step === 1 ? (
            <form onSubmit={handleStep1Submit} className="space-y-6">
              <div className="space-y-2.5">
                <h1 className="text-3xl sm:text-4xl font-display font-semibold tracking-tight leading-tight text-[#141210] dark:text-[#FAF6EE]">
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
                <p className="text-sm sm:text-base text-[#4E5366] dark:text-[#C5BEB2] leading-relaxed">
                  {t(lang, {
                    th: 'เริ่มทีละก้าวอย่างสบายใจ ให้เราเรียกชื่อคุณว่าอะไรดี?',
                    ja: 'まずは一歩ずつ。鑑定でお呼びするお名前を教えてください。',
                    ko: '천천히 한 걸음씩 시작해요. 어떤 이름으로 불러드릴까요?',
                    zh: '一步一步輕鬆展開。請問我們該怎麼稱呼你？',
                    vi: 'Hãy bắt đầu thật nhẹ nhàng từng bước. Bạn muốn được gọi bằng tên gì?',
                    hi: 'आइए एक-एक कदम शुरू करें। हम आपको किस नाम से बुलाएँ?',
                    es: 'Empecemos paso a paso. ¿Cómo te gustaría que te llamemos?',
                    en: 'Let’s begin one calm step at a time. What should we call you?',
                  })}
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="onboarding-name"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#4E5366] dark:text-[#D9C7A3]"
                >
                  <User className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A]" />
                  <span>
                    {t(lang, {
                      th: 'ชื่อ หรือ ชื่อเล่นของคุณ',
                      ja: 'お名前・ニックネーム',
                      ko: '이름 또는 닉네임',
                      zh: '你的名字或暱稱',
                      vi: 'Tên hoặc biệt danh của bạn',
                      hi: 'आपका नाम या निकनेम',
                      es: 'Tu nombre o apodo',
                      en: 'Your name or nickname',
                    })}
                  </span>
                </label>
                <input
                  id="onboarding-name"
                  type="text"
                  autoComplete="given-name"
                  maxLength={60}
                  required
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
                  className="w-full h-12 px-4 rounded-xl text-base font-medium bg-[#FAF7F1] dark:bg-[#0B0E18] border border-black/15 dark:border-[#D4AF6A]/35 text-[#141210] dark:text-[#FAF6EE] placeholder:text-[#7A7E8F] dark:placeholder:text-[#787F96] focus:outline-none focus:border-[#B88A3B] dark:focus:border-[#D4AF6A]"
                />
              </div>

              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  disabled={!trimmedName}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#181A22] dark:bg-[#D4AF6A] text-[#FAF6EE] dark:text-[#0E111D] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                >
                  <span>
                    {t(lang, {
                      th: 'ถัดไป · วันเกิดของคุณ',
                      ja: '次へ · 生年月日を入力',
                      ko: '다음 · 생년월일 입력',
                      zh: '下一步 · 輸入生日',
                      vi: 'Tiếp theo · Ngày sinh của bạn',
                      hi: 'आगे बढ़ें · जन्म तिथि',
                      es: 'Siguiente · Fecha de nacimiento',
                      en: 'Continue · Birth Date',
                    })}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                {onGoogleSignIn && !isGoogleAuth && (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void onGoogleSignIn()}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-black/12 dark:border-white/15 bg-transparent hover:bg-black/5 dark:hover:bg-white/8 text-xs font-semibold text-[#4E5366] dark:text-[#C5BEB2] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {authBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    <span>
                      {t(lang, {
                        th: 'มีบัญชีแล้ว? เข้าสู่ระบบด้วย Google',
                        ja: 'アカウントをお持ちですか？Googleで続行',
                        ko: '기존 계정이 있나요? Google로 계속하기',
                        zh: '已有帳號？透過 Google 登入',
                        vi: 'Đã có tài khoản? Tiếp tục bằng Google',
                        hi: 'पहले से खाता है? Google से जुड़ें',
                        es: '¿Ya tienes cuenta? Continuar con Google',
                        en: 'Returning seeker? Sign in with Google',
                      })}
                    </span>
                  </button>
                )}

                {authError && (
                  <p className="text-xs text-red-700 dark:text-red-400 text-center" role="alert">
                    {authError}
                  </p>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleStep2Submit} className="space-y-5">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight leading-tight text-[#141210] dark:text-[#FAF6EE]">
                  {t(lang, {
                    th: `ยินดีที่ได้รู้จัก, ${trimmedName}`,
                    ja: `ようこそ、${trimmedName}さん`,
                    ko: `반가워요, ${trimmedName}님`,
                    zh: `很高興認識你，${trimmedName}`,
                    vi: `Rất vui được gặp ${trimmedName}`,
                    hi: `नमस्ते, ${trimmedName}`,
                    es: `Qué gusto, ${trimmedName}`,
                    en: `Nice to meet you, ${trimmedName}`,
                  })}
                </h1>
                <p className="text-sm text-[#4E5366] dark:text-[#C5BEB2] leading-relaxed">
                  {t(lang, {
                    th: 'วันเกิดของคุณจะช่วยปรับจังหวะคำทำนายให้ตรงกับคุณ',
                    ja: '生年月日があなたのリーディングを静かに整えます。',
                    ko: '생년월일이 당신만의 리딩을 맞추어 줍니다.',
                    zh: '出生日期將為你對齊專屬的解讀。',
                    vi: 'Ngày sinh giúp căn chỉnh lời giải dành riêng cho bạn.',
                    hi: 'आपकी जन्म तिथि आपके पठन को संरेखित करती है।',
                    es: 'Tu fecha de nacimiento alinea tu lectura.',
                    en: 'Your birth date aligns your reading.',
                  })}
                </p>
              </div>

              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4E5366] dark:text-[#D9C7A3]">
                  <Calendar className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A]" />
                  <span>
                    {t(lang, {
                      th: 'วันเดือนปีเกิด',
                      ja: '生年月日',
                      ko: '생년월일',
                      zh: '出生年月日',
                      vi: 'Ngày tháng năm sinh',
                      hi: 'जन्म तिथि',
                      es: 'Fecha de nacimiento',
                      en: 'Date of Birth',
                    })}
                  </span>
                </div>
                <DobThreeColumnPicker
                  idPrefix="onboarding-dob"
                  value={dob}
                  lang={lang}
                  onChange={setDob}
                />
                {dobAstro && (
                  <p className="text-xs font-medium text-[#8A6D3B] dark:text-[#E8C97E] flex items-center gap-1.5 pt-1">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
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
                )}
              </div>

              {/* Optional Quick Energy / Gender Selection */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#5A5F72] dark:text-[#A39D90]">
                  {t(lang, {
                    th: 'พลังประจำตัว (ไม่บังคับ)',
                    ja: 'エネルギー区分（任意）',
                    ko: '성별 에너지 (선택)',
                    zh: '能量屬性（選填）',
                    vi: 'Năng lượng cá nhân (Tùy chọn)',
                    hi: 'ऊर्जा विकल्प (वैकल्पिक)',
                    es: 'Energía personal (Opcional)',
                    en: 'Personal energy (Optional)',
                  })}
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {GENDER_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGender(opt.id)}
                      className={`min-h-[42px] px-2 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                        gender === opt.id
                          ? 'bg-[#D4AF6A] text-[#0E111D] border-[#D4AF6A]'
                          : 'border-black/12 dark:border-white/14 text-[#4E5366] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/60'
                      }`}
                    >
                      {opt.label[lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[48px] px-4 rounded-xl border border-black/12 dark:border-white/15 text-sm font-semibold text-[#4E5366] dark:text-[#C5BEB2] hover:bg-black/5 dark:hover:bg-white/8 inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>
                    {t(lang, {
                      th: 'ย้อนกลับ',
                      ja: '戻る',
                      ko: '이전',
                      zh: '返回',
                      vi: 'Quay lại',
                      hi: 'पीछे',
                      es: 'Atrás',
                      en: 'Back',
                    })}
                  </span>
                </button>

                <button
                  type="submit"
                  disabled={!dob}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#181A22] dark:bg-[#D4AF6A] text-[#FAF6EE] dark:text-[#0E111D] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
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
              </div>
            </form>
          )}
        </div>
      </main>

      {/* Calm Footer Privacy Reassurance */}
      <footer className="relative z-10 max-w-md mx-auto px-4 pb-6 pt-2 text-center">
        <p className="text-[11px] text-[#6B6F82] dark:text-[#8F93A6]">
          {t(lang, {
            th: 'บันทึกไว้บนอุปกรณ์ของคุณเท่านั้น แก้ไขได้ทุกเมื่อในการตั้งค่า',
            ja: 'この端末にのみ保存され、設定からいつでも変更できます。',
            ko: '이 기기에만 안전하게 저장되며 설정에서 언제든 바꿀 수 있어요.',
            zh: '僅保存在你的裝置上，隨時可在設定中修改。',
            vi: 'Lưu riêng trên thiết bị của bạn. Có thể chỉnh sửa bất cứ lúc nào trong Cài đặt.',
            hi: 'केवल आपके डिवाइस पर सुरक्षित। सेटिंग्स से कभी भी बदलें।',
            es: 'Guardado en tu dispositivo. Puedes editarlo cuando quieras en Ajustes.',
            en: 'Saved privately on your device. Edit anytime in Settings.',
          })}
        </p>
      </footer>
    </div>
  );
};
