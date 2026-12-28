import React, { useEffect, useState } from 'react';
import { X, LogOut, Sparkles, Cloud, Loader2, Compass, PlayCircle, RotateCcw } from 'lucide-react';
import { GenderOption, Language, LifeTopic, SavedReading, TextScale, UserProfile } from '../types';
import { AVATARS, t, UI_COPY } from '../lib/i18n';
import { computeDobAstrology } from '../lib/astrology';
import { AvatarBadge } from './BrandVisuals';
import { GoldenLifeChronicle } from './GoldenLifeChronicle';
import { UnifiedJournalPanel } from './UnifiedJournalPanel';
import { DobThreeColumnPicker } from './DobThreeColumnPicker';

interface ProfileModalProps {
  open: boolean;
  initialTab?: 'account' | 'journal';
  lang: Language;
  profile: UserProfile;
  history: SavedReading[];
  isGoogleAuth: boolean;
  googleUserEmail?: string;
  authBusy: boolean;
  authError: string | null;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onClose: () => void;
  onSaveProfile: (next: UserProfile) => void;
  onDeleteReading: (readingId: string) => void;
  onClearHistory: () => void;
  onImportReadings?: (entries: SavedReading[]) => number;
  onOpenPasses: () => void;
  onReplayWelcome?: () => void;
  onStartJourney?: () => void;
  onResetOnboarding?: () => void;
}

const FOCUS_TOPICS: { id: LifeTopic; label: Record<Language, string> }[] = [
  { id: 'family', label: { th: 'ครอบครัว', ja: '家族', ko: '가족', zh: '家庭', vi: 'Gia Đình', hi: 'परिवार', es: 'Familia', en: 'Family' } },
  { id: 'work', label: { th: 'การงาน', ja: '仕事', ko: '직장 · 일', zh: '工作事業', vi: 'Công Việc', hi: 'करियर / काम', es: 'Trabajo', en: 'Work' } },
  { id: 'financial', label: { th: 'การเงิน', ja: 'お金・生活', ko: '재정', zh: '財務金錢', vi: 'Tài Chính', hi: 'धन / वित्त', es: 'Finanzas', en: 'Financial' } },
  { id: 'relationship', label: { th: 'ความรัก', ja: '恋愛・関係', ko: '연애 · 관계', zh: '感情關係', vi: 'Tình Cảm', hi: 'प्रेम / रिश्ते', es: 'Relación', en: 'Relationship' } },
  { id: 'peace', label: { th: 'พักใจ', ja: '心の休息', ko: '마음 휴식', zh: '心靈平靜', vi: 'Bình An', hi: 'मन की शांति', es: 'Paz Interior', en: 'Inner Peace' } },
];

const TEXT_SCALES: { id: TextScale; badge: string; label: Record<Language, string> }[] = [
  { id: 'standard', badge: 'A', label: { th: 'สบายตา', ja: '標準', ko: '편안함', zh: '標準舒適', vi: 'Vừa Mắt', hi: 'सामान्य', es: 'Cómodo', en: 'Comfort' } },
  { id: 'comfort', badge: 'A+', label: { th: 'ใหญ่อ่านง่าย', ja: '大きめ', ko: '크게', zh: '放大好讀', vi: 'Chữ Lớn', hi: 'बड़ा', es: 'Grande', en: 'Large' } },
  { id: 'large', badge: 'A++', label: { th: 'ใหญ่พิเศษ', ja: '特大', ko: '아주 크게', zh: '特大護眼', vi: 'Rất Lớn', hi: 'अति बड़ा', es: 'Muy Grande', en: 'Extra Large' } },
];

const GoogleGMark: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  initialTab = 'account',
  lang,
  profile,
  history,
  isGoogleAuth,
  googleUserEmail,
  authBusy,
  authError,
  onGoogleSignIn,
  onGoogleSignOut,
  onClose,
  onSaveProfile,
  onDeleteReading,
  onClearHistory,
  onImportReadings,
  onOpenPasses,
  onReplayWelcome,
  onStartJourney,
  onResetOnboarding,
}) => {
  const copy = UI_COPY[lang];
  const [tab, setTab] = useState<'account' | 'journal'>('account');
  const [name, setName] = useState(profile.name);
  const [nickname, setNickname] = useState(profile.nickname || '');
  const [email, setEmail] = useState(profile.email);
  const [bio, setBio] = useState(profile.bio || '');
  const [dob, setDob] = useState(profile.dob);
  const [birthTime, setBirthTime] = useState(profile.birthTime);
  const [gender, setGender] = useState<GenderOption>(profile.gender || 'unspecified');
  const [avatarId, setAvatarId] = useState(profile.avatarId);
  const [focusTopic, setFocusTopic] = useState<LifeTopic>(profile.focusTopic || 'peace');
  const [textScale, setTextScale] = useState<TextScale>(profile.textScale || 'standard');

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setName(profile.name);
    setNickname(profile.nickname || '');
    setEmail(profile.email);
    setBio(profile.bio || '');
    setDob(profile.dob);
    setBirthTime(profile.birthTime);
    setGender(profile.gender || 'unspecified');
    setAvatarId(profile.avatarId);
    setFocusTopic(profile.focusTopic || 'peace');
    setTextScale(profile.textScale || 'standard');
  }, [open, initialTab, profile]);

  if (!open) return null;

  const astro = computeDobAstrology(dob);

  const defaultDisplayName = t(lang, {
    th: 'ผู้แสวงหาความกระจ่าง',
    ja: '旅人',
    ko: '마음 여행자',
    zh: '旅人',
    vi: 'Người Tìm Đường',
    hi: 'साधक',
    es: 'Buscador',
    en: 'Seeker',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      signedIn: Boolean(isGoogleAuth && googleUserEmail),
      name: name.trim() || defaultDisplayName,
      nickname: nickname.trim().slice(0, 40),
      email: (googleUserEmail || email).trim(),
      bio: bio.trim(),
      dob,
      birthTime,
      gender,
      avatarId,
      focusTopic,
      textScale,
      voiceAutoRead: false,
      soundFx: false,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#060203]/72 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={copy.profile}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto chamber-scrollbar rounded-2xl bg-[#12070A]/82 backdrop-blur-2xl backdrop-saturate-150 border border-white/12 ring-1 ring-inset ring-white/8 text-[#F5ECE6] shadow-[0_24px_70px_rgba(0,0,0,0.88),0_0_30px_-10px_rgba(180,20,45,0.28)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            {isGoogleAuth && profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.name || copy.profile}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-xl object-cover border border-[#D4AF6A]/60 shrink-0"
              />
            ) : (
              <AvatarBadge avatarId={avatarId} size="md" />
            )}
            <div className="min-w-0">
              <h2 className="text-xl font-display font-bold text-[#F5ECE6] whitespace-normal leading-snug">
                {profile.signedIn && (profile.nickname || profile.name)
                  ? profile.nickname
                    ? `${profile.nickname}${profile.name && profile.name !== profile.nickname ? ` (${profile.name})` : ''}`
                    : profile.name
                  : copy.signIn}
              </h2>
              <p className="text-xs text-[#B8A3A8] flex flex-wrap items-center gap-x-2">
                <span>
                  {copy.deepPassLabel}: <span className="font-mono-tabular font-semibold">{profile.deepPasses}</span>
                </span>
                {(profile.checkInStreak || 0) > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#1E3A8A] dark:text-[#E5C878] font-medium">
                      <Sparkles className="w-3 h-3" />
                      {t(lang, {
                        th: `เช็กอินใจต่อเนื่อง ${profile.checkInStreak} วัน`,
                        ja: `心のチェックイン ${profile.checkInStreak}日連続`,
                        ko: `마음 체크인 ${profile.checkInStreak}일 연속`,
                        zh: `連續暖心簽到 ${profile.checkInStreak} 天`,
                        vi: `Chuỗi điểm danh ${profile.checkInStreak} ngày`,
                        hi: `${profile.checkInStreak} दिन लगातार चेक-इन`,
                        es: `Racha de ${profile.checkInStreak} días`,
                        en: `${profile.checkInStreak}-day check-in streak`,
                      })}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 min-h-[40px] min-w-[40px] inline-flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs + Quick Journey / Replay Welcome Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('account')}
              className={`px-3.5 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-normal leading-snug min-h-[40px] ${
                tab === 'account'
                  ? 'bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110]'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800'
              }`}
            >
              {t(lang, {
                th: 'ตั้งค่าโปรไฟล์และวันเกิด',
                ja: 'プロフィール・生年月日',
                ko: '프로필 · 생년월일 설정',
                zh: '個人檔案與生日設定',
                vi: 'Hồ Sơ & Ngày Sinh',
                hi: 'प्रोफ़ाइल और जन्म विवरण',
                es: 'Perfil y Nacimiento',
                en: 'Profile & Birth Settings',
              })}
            </button>
            <button
              type="button"
              onClick={() => setTab('journal')}
              className={`px-3.5 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-normal leading-snug min-h-[40px] ${
                tab === 'journal'
                  ? 'bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110]'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800'
              }`}
            >
              {copy.savedHistory} ({history.length})
            </button>
          </div>

          {(onStartJourney || onReplayWelcome) && (
            <div className="flex items-center gap-1.5">
              {onStartJourney && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartJourney();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#B88A3B]/45 text-[#7A5413] dark:text-[#E8C97E] hover:bg-[#D4AF6A]/12 transition-colors min-h-[36px]"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t(lang, {
                      th: 'เริ่มเส้นทางนำทาง',
                      ja: 'ガイド旅を始める',
                      ko: '가이드 여정 시작',
                      zh: '開始引導旅程',
                      vi: 'Bắt Đầu Hành Trình',
                      hi: 'मार्गदर्शित यात्रा',
                      es: 'Iniciar Viaje',
                      en: 'Start Journey',
                    })}
                  </span>
                </button>
              )}
              {onReplayWelcome && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReplayWelcome();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors min-h-[36px]"
                >
                  <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t(lang, {
                      th: 'ชมวิดีโอต้อนรับซ้ำ',
                      ja: '紹介を再再生',
                      ko: '환영 영상 다시 보기',
                      zh: '重播歡迎導覽',
                      vi: 'Xem lại giới thiệu',
                      hi: 'स्वागत परिचय फिर देखें',
                      es: 'Repetir bienvenida',
                      en: 'Replay Welcome',
                    })}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {tab === 'account' ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Google Sign-In & Cloud Sync Card */}
            <div className="p-4 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 space-y-3">
              {isGoogleAuth ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-[#86B8A8]">
                      <Cloud className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {t(lang, {
                          th: 'เชื่อมต่อบัญชี Google และซิงก์ข้อมูลบนคลาวด์แล้ว',
                          ja: 'Google アカウントでクラウド同期中',
                          ko: 'Google 계정으로 클라우드 동기화 연결됨',
                          zh: '已連結 Google 帳號並同步雲端紀錄',
                          vi: 'Đã kết nối Google và đồng bộ đám mây',
                          hi: 'Google खाते से क्लाउड सिंक सक्रिय है',
                          es: 'Sincronizado en la nube con tu cuenta de Google',
                          en: 'Connected with Google · Cloud sync active',
                        })}
                      </span>
                    </div>
                    {googleUserEmail && (
                      <p className="text-xs text-stone-500 dark:text-stone-400 break-all leading-snug">
                        {googleUserEmail}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void onGoogleSignOut()}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[40px] shrink-0"
                  >
                    {authBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
                    <span>
                      {t(lang, {
                        th: 'ออกจากระบบ Google',
                        ja: 'Google からログアウト',
                        ko: 'Google 로그아웃',
                        zh: '登出 Google 帳號',
                        vi: 'Đăng xuất Google',
                        hi: 'Google से साइन आउट',
                        es: 'Cerrar sesión de Google',
                        en: 'Sign out of Google',
                      })}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium text-stone-900 dark:text-stone-100">
                      {t(lang, {
                        th: 'เข้าสู่ระบบด้วย Google เพื่อเก็บเรื่องราววันเกิดและบันทึกความทรงจำไว้กับคุณ',
                        ja: 'Google でログインして、誕生日ストーリーとお気に入り記録を大切に保存',
                        ko: 'Google 로그인으로 내 생일 이야기와 소중한 기록을 이어 보세요',
                        zh: '使用 Google 登入，隨時保留你的生日物語、頭像與暖心收藏',
                        vi: 'Đăng nhập bằng Google để lưu giữ câu chuyện ngày sinh và nhật ký của bạn',
                        hi: 'अपनी जन्म कहानी, अवतार और सहेजे संदेश सुरक्षित रखने के लिए Google से जुड़ें',
                        es: 'Inicia sesión con Google para guardar tu Historia Natal, avatar y recuerdos',
                        en: 'Sign in with Google to keep your Birthday Story, avatar, and keepsakes with you',
                      })}
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {t(lang, {
                        th: 'เข้าถึงพื้นที่ส่วนตัวได้ทุกเครื่อง หรือจะเริ่มต้นใช้งานฟรีทันทีโดยไม่ล็อกอินก็ได้',
                        ja: 'どの端末からでもすぐ続きから楽しめます（ログインなしでも無料で利用可能）',
                        ko: '어느 기기에서나 편하게 이어 볼 수 있어요 (로그인 없이도 모두 무료)',
                        zh: '手機與電腦都能溫柔銜接；不登入也能免費體驗所有空間',
                        vi: 'Mở lại không gian riêng trên mọi thiết bị, hoặc tiếp tục khám phá miễn phí ngay',
                        hi: 'हर डिवाइस पर आपका शांत संसार तैयार रहेगा, या बिना लॉगिन के निःशुल्क जारी रखें',
                        es: 'Tu espacio te espera en cualquier dispositivo, o sigue gratis sin cuenta',
                        en: 'Private to you on every visit, or keep exploring everything freely without signing in',
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void onGoogleSignIn()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg bg-white dark:bg-[#24221F] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-[#2E2B27] shadow-xs transition-colors whitespace-nowrap min-h-[44px] shrink-0"
                  >
                    {authBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleGMark />}
                    <span>
                      {t(lang, {
                        th: 'ดำเนินการต่อด้วย Google',
                        ja: 'Google で続行',
                        ko: 'Google로 계속하기',
                        zh: '透過 Google 繼續',
                        vi: 'Tiếp tục với Google',
                        hi: 'Google के साथ जारी रखें',
                        es: 'Continuar con Google',
                        en: 'Continue with Google',
                      })}
                    </span>
                  </button>
                </div>
              )}

              {authError && (
                <p className="text-xs text-red-700 dark:text-red-400" role="alert">
                  {authError}
                </p>
              )}
            </div>

            {/* Avatar Picker — Cinema & Story Character Portraits + Classic Seals */}
            <div className="space-y-3.5">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-teal-800 dark:text-teal-300">
                  {t(lang, {
                    th: 'อวาตาร์ตัวละครแฟนตาซีและโลกภาพยนตร์ (แนะนำ)',
                    ja: '物語＆映画インスパイア・キャラクターアバター',
                    ko: '판타지 · 영화 감성 캐릭터 아바타 (추천)',
                    zh: '奇幻故事與電影靈感角色頭像（精選推薦）',
                    vi: 'Ảnh Đại Diện Nhân Vật Điện Ảnh & Cổ Tích',
                    hi: 'कहानी और फ़िल्म-प्रेरित कैरेक्टर अवतार',
                    es: 'Avatares de Personajes de Cine y Fantasía',
                    en: 'Story & Cinema-Inspired Character Avatars',
                  })}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {AVATARS.filter((av) => av.category === 'story').map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatarId(av.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-colors ${
                        avatarId === av.id
                          ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/30'
                          : 'border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-[#191816] hover:border-teal-400/70'
                      }`}
                    >
                      <AvatarBadge avatarId={av.id} size="md" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-stone-900 dark:text-stone-100 whitespace-normal leading-snug">
                          {av.label[lang]}
                        </div>
                        {av.inspiration && (
                          <div className="text-[11px] text-stone-500 dark:text-stone-400 whitespace-normal leading-snug mt-0.5">
                            {av.inspiration[lang]}
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-stone-500 dark:text-stone-400">
                  {t(lang, {
                    th: 'หรือเลือกสัญลักษณ์มงคลคลาสสิก',
                    ja: 'クラシックな幸運シンボル',
                    ko: '클래식 상징 심볼',
                    zh: '或是經典幸運象徵',
                    vi: 'Hoặc Biểu Tượng Cổ Điển',
                    hi: 'या क्लासिक शुभ प्रतीक चुनें',
                    es: 'O elige un Símbolo Clásico',
                    en: 'Or Classic Symbolic Seals',
                  })}
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {AVATARS.filter((av) => av.category !== 'story').map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatarId(av.id)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-colors text-center ${
                        avatarId === av.id
                          ? 'border-teal-600 dark:border-teal-400 bg-white dark:bg-[#1E1C1A]'
                          : 'border-stone-200 dark:border-stone-800 hover:bg-white/60 dark:hover:bg-[#191816]'
                      }`}
                    >
                      <AvatarBadge avatarId={av.id} size="sm" />
                      <span className="text-[11px] text-stone-700 dark:text-stone-300 whitespace-normal leading-snug">
                        {av.label[lang]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="profile-name" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {t(lang, {
                    th: 'ชื่อจริง / ชื่อเต็ม',
                    ja: 'お名前（フルネーム）',
                    ko: '이름 (성명)',
                    zh: '姓名／全名',
                    vi: 'Họ và Tên',
                    hi: 'पूरा नाम',
                    es: 'Nombre Completo',
                    en: 'Full Name',
                  })}
                </label>
                <input
                  id="profile-name"
                  type="text"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={defaultDisplayName}
                  className="w-full px-3.5 py-2.5 text-sm font-medium rounded-lg bg-white dark:bg-[#191816] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-nickname" className="block text-xs font-semibold text-[#8A6D3B] dark:text-[#F0CF85]">
                  {t(lang, {
                    th: 'ชื่อเล่น (ชื่อที่ให้ Karmakura เรียกคุณ)',
                    ja: 'ニックネーム（呼び名）',
                    ko: '닉네임 (별명 · 호칭)',
                    zh: '暱稱（你想被稱呼的名字）',
                    vi: 'Biệt Danh (Tên Gọi Thân Mật)',
                    hi: 'उपनाम / निकनेम (प्रिय नाम)',
                    es: 'Apodo (Cómo quieres que te llamemos)',
                    en: 'Nickname (What Karmakura Calls You)',
                  })}
                </label>
                <input
                  id="profile-nickname"
                  type="text"
                  maxLength={40}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={t(lang, {
                    th: 'เช่น เมย์, นนท์, จันทร์เจ้า...',
                    ja: '例：ユキ、レン、ソラ...',
                    ko: '예: 하늘, 민, 루나...',
                    zh: '例如：小光、晴晴、月影...',
                    vi: 'Ví dụ: An, Minh, Linh...',
                    hi: 'जैसे: आरव, मीरा, तारा...',
                    es: 'Ej.: Sol, Leo, Luna...',
                    en: 'e.g., Kai, Luna, Maya...',
                  })}
                  className="w-full px-3.5 py-2.5 text-sm font-medium rounded-lg bg-white dark:bg-[#191816] border border-[#D4AF6A]/55 text-stone-900 dark:text-stone-100 min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="profile-email" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {t(lang, {
                    th: 'อีเมล (ไม่บังคับ)',
                    ja: 'メールアドレス（任意）',
                    ko: '이메일 (선택)',
                    zh: '電子郵件（選填）',
                    vi: 'Email (Tùy Chọn)',
                    hi: 'ईमेल (वैकल्पिक)',
                    es: 'Correo (Opcional)',
                    en: 'Email (Optional)',
                  })}
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={googleUserEmail || email}
                  disabled={isGoogleAuth}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#191816] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 disabled:opacity-70 min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5 min-w-0 sm:col-span-2">
                <div className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                  {t(lang, {
                    th: 'วันเดือนปีเกิด',
                    ja: '生年月日',
                    ko: '생년월일',
                    zh: '出生年月日',
                    vi: 'Ngày Sinh',
                    hi: 'जन्म तिथि',
                    es: 'Fecha de Nacimiento',
                    en: 'Date of Birth',
                  })}
                </div>
                <DobThreeColumnPicker
                  idPrefix="profile-dob"
                  value={dob}
                  lang={lang}
                  onChange={setDob}
                />
                {(() => {
                  const preview = dob ? computeDobAstrology(dob) : null;
                  if (!preview) return null;
                  return (
                    <p className="text-xs font-medium text-[#8A6D3B] dark:text-[#E8C97E] flex items-start gap-1.5 pt-0.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="whitespace-normal leading-snug">
                        {preview.westernSign.name[lang]} · {preview.asianZodiac.name[lang]} ·{' '}
                        {t(lang, {
                          th: `เลขชีวิต ${preview.lifePathNumber}`,
                          ja: `ライフパス ${preview.lifePathNumber}`,
                          ko: `생명수 ${preview.lifePathNumber}`,
                          zh: `生命靈數 ${preview.lifePathNumber}`,
                          vi: `Con số chủ đạo ${preview.lifePathNumber}`,
                          hi: `जीवन पथ ${preview.lifePathNumber}`,
                          es: `Camino de vida ${preview.lifePathNumber}`,
                          en: `Life Path ${preview.lifePathNumber}`,
                        })}
                      </span>
                    </p>
                  );
                })()}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-time" className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                  {t(lang, {
                    th: 'เวลาเกิด (ไม่บังคับ)',
                    ja: '出生時刻（任意）',
                    ko: '출생 시간 (선택)',
                    zh: '出生時辰（選填）',
                    vi: 'Giờ Sinh (Tùy Chọn)',
                    hi: 'जन्म समय (वैकल्पिक)',
                    es: 'Hora de Nacimiento (Opcional)',
                    en: 'Birth Time (Optional)',
                  })}
                </label>
                <input
                  id="profile-time"
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-lg bg-white dark:bg-[#191816] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
                />
              </div>
            </div>

            {/* Gender Energy Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'เพศ / พลังประจำตัว (ปรับแต่งเรื่องราวชีวิตสีทองของคุณ)',
                  ja: '性別・エネルギー（あなたの黄金のライフストーリーを調律）',
                  ko: '성별 · 에너지 (나만의 황금 인생 이야기에 반영)',
                  zh: '性別與能量（打造專屬金色生命紀事）',
                  vi: 'Giới Tính / Năng Lượng (Cá nhân hóa câu chuyện vàng của bạn)',
                  hi: 'लिंग / ऊर्जा (आपकी स्वर्णिम जीवन-कथा के लिए)',
                  es: 'Género / Energía (Eleva tu Crónica Dorada)',
                  en: 'Gender Energy (Personalizes Your Golden Life Chronicle)',
                })}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'female', label: { th: 'หญิง', ja: '女性', ko: '여성', zh: '女性', vi: 'Nữ', hi: 'महिला', es: 'Mujer', en: 'Female' } },
                    { id: 'male', label: { th: 'ชาย', ja: '男性', ko: '남성', zh: '男性', vi: 'Nam', hi: 'पुरुष', es: 'Hombre', en: 'Male' } },
                    { id: 'other', label: { th: 'อิสระ', ja: '自由', ko: '자유', zh: '自在', vi: 'Tự Do', hi: 'स्वतंत्र', es: 'Libre', en: 'Non-binary' } },
                    { id: 'unspecified', label: { th: 'ไม่ระบุ', ja: '未設定', ko: '비공개', zh: '不指定', vi: 'Ẩn', hi: 'अन्य', es: 'Omitir', en: 'Private' } },
                  ] as { id: GenderOption; label: Record<Language, string> }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGender(opt.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors min-h-[42px] ${
                      gender === opt.id
                        ? 'bg-[#D4AF6A] text-[#0E111D] border-[#D4AF6A]'
                        : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-[#D4AF6A]/60'
                    }`}
                  >
                    {opt.label[lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* Personal Intention / Bio */}
            <div className="space-y-1.5">
              <label htmlFor="profile-bio" className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'คำตั้งใจหรือข้อความให้กำลังใจตัวเอง (ไม่บังคับ)',
                  ja: '今の気持ち・自分へのやさしい一言（任意）',
                  ko: '요즘 나의 마음 메모 / 다짐 (선택)',
                  zh: '給自己的暖心小語或近期祈願（選填）',
                  vi: 'Lời Nhắn Nhủ Tích Cực Cho Bản Thân (Tùy Chọn)',
                  hi: 'स्वयं के लिए शुभ संकल्प / संदेश (वैकल्पिक)',
                  es: 'Intención Personal o Nota para Ti (Opcional)',
                  en: 'Personal Intention / Note to Self (Optional)',
                })}
              </label>
              <textarea
                id="profile-bio"
                rows={2}
                maxLength={180}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t(lang, {
                  th: 'เช่น ค่อยๆ ก้าวทีละวัน เดี๋ยวทุกอย่างจะคลี่คลาย',
                  ja: '例：焦らず一歩ずつ、自分のペースを大切に過ごす',
                  ko: '예: 조급해하지 않고 하루에 한 걸음씩 편안하게 나아가기',
                  zh: '例如：不急不慌，一天穩穩走好一小步，好事會慢慢靠近。',
                  vi: 'Ví dụ: Mỗi ngày một bước bình tĩnh, mọi nút thắt rồi sẽ mở.',
                  hi: 'जैसे: हर दिन शांत भाव से एक कदम आगे बढ़ाना।',
                  es: 'Ej.: Un paso tranquilo a la vez; la claridad llega cada día.',
                  en: 'e.g., One calm step at a time—clarity grows each day.',
                })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#191816] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 resize-none"
              />
            </div>

            {/* Current Life Focus */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'เรื่องที่คุณอยากให้ Karmakura ช่วยดูแลใจมากที่สุดช่วงนี้',
                  ja: 'いま一番サポートしてほしいテーマ',
                  ko: '요즘 가장 마음을 돌보고 싶은 주제',
                  zh: '最近最需要溫柔陪伴與指引的人生面向',
                  vi: 'Chủ Đề Bạn Muốn Được Nâng Đỡ Nhất Lúc Này',
                  hi: 'अभी जीवन का कौन-सा क्षेत्र सबसे अधिक सहयोग चाहता है?',
                  es: 'Área de Vida Donde Quieres Más Apoyo Hoy',
                  en: 'Current Life Area You Want Extra Support With',
                })}
              </label>
              <div className="flex flex-wrap gap-2">
                {FOCUS_TOPICS.map((topicItem) => (
                  <button
                    key={topicItem.id}
                    type="button"
                    onClick={() => setFocusTopic(topicItem.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors min-h-[40px] ${
                      focusTopic === topicItem.id
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] dark:bg-[#C6A052] dark:text-[#121110] dark:border-[#C6A052]'
                        : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    {topicItem.label[lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* Adaptive Reading Text Size */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'ขนาดตัวอักษรคำทำนาย (อ่านสบายตาพร้อมไฮไลต์ตามเสียง)',
                  ja: '鑑定テキストの文字サイズ（音声ハイライト対応）',
                  ko: '풀이 글자 크기 (음성 하이라이트 함께 적용)',
                  zh: '占卜文字大小（同步語音逐句高亮）',
                  vi: 'Cỡ Chữ Lời Giải (Tô Sáng Đồng Bộ Giọng Đọc)',
                  hi: 'पठन फ़ॉन्ट आकार (आवाज़ के साथ वाक्य हाइलाइट)',
                  es: 'Tamaño de Texto (Con Resaltado de Voz)',
                  en: 'Reading Text Size (With Synchronized Voice Highlight)',
                })}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {TEXT_SCALES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setTextScale(s.id)}
                    className={`px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors min-h-[44px] flex items-center justify-center gap-2 ${
                      textScale === s.id
                        ? 'border-[#1E3A8A] bg-white dark:bg-[#1E1C1A] text-[#1E3A8A] dark:border-[#C6A052] dark:text-[#E5C878]'
                        : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:bg-white/60 dark:hover:bg-[#191816]'
                    }`}
                  >
                    <span className="font-mono-tabular font-semibold">{s.badge}</span>
                    <span>{s.label[lang]}</span>
                  </button>
                ))}
              </div>
            </div>

            {astro && (
              <GoldenLifeChronicle
                dob={dob}
                gender={gender}
                name={nickname.trim() || name.trim()}
                lang={lang}
                variant="ribbon"
              />
            )}

            {/* Preferences & Reset Onboarding */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPasses();
                }}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[40px]"
              >
                {copy.getPasses} ({profile.deepPasses})
              </button>

              {onResetOnboarding && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onResetOnboarding();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-amber-500/40 text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 transition-colors min-h-[40px]"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t(lang, {
                      th: 'เริ่มตั้งค่าเริ่มต้นใหม่ (ชื่อและวันเกิด)',
                      ja: '初期設定をやり直す（名前・生年月日）',
                      ko: '초기 설정 다시 하기 (이름 · 생년월일)',
                      zh: '重新進行新手設定（姓名與生日）',
                      vi: 'Đặt lại thiết lập ban đầu (Tên & Ngày sinh)',
                      hi: 'शुरुआती सेटअप रीसेट करें (नाम और जन्म तिथि)',
                      es: 'Restablecer bienvenida (Nombre y Nacimiento)',
                      en: 'Reset Welcome Setup (Name & DOB)',
                    })}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-stone-200 dark:border-stone-800 gap-3">
              {profile.signedIn && !isGoogleAuth ? (
                <button
                  type="button"
                  onClick={() => {
                    onSaveProfile({
                      ...profile,
                      signedIn: false,
                      name: '',
                      email: '',
                    });
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>
                    {t(lang, {
                      th: 'ออกจากโปรไฟล์นี้',
                      ja: 'ローカル設定をクリア',
                      ko: '로컬 프로필 해제',
                      zh: '登出本機檔案',
                      vi: 'Đăng Xuất',
                      hi: 'साइन आउट',
                      es: 'Cerrar Perfil',
                      en: 'Sign Out',
                    })}
                  </span>
                </button>
              ) : (
                <span className="text-xs text-stone-500">
                  {isGoogleAuth
                    ? t(lang, {
                        th: 'ข้อมูลจะถูกบันทึกไปยังคลาวด์ส่วนตัวของคุณโดยอัตโนมัติ',
                        ja: '変更はプライベートクラウドへ自動保存されます',
                        ko: '변경 사항이 내 개인 클라우드에 자동 저장됩니다',
                        zh: '變更將自動同步至你的個人雲端帳戶',
                        vi: 'Thay đổi sẽ tự động lưu lên đám mây riêng của bạn',
                        hi: 'बदलाव आपके निजी क्लाउड खाते में स्वतः सहेजे जाएँगे',
                        es: 'Los cambios se guardan automáticamente en tu nube privada',
                        en: 'Changes sync automatically to your private cloud account',
                      })
                    : t(lang, {
                        th: 'บันทึกข้อมูลปลอดภัยบนเบราว์เซอร์ของคุณ',
                        ja: '設定はこのブラウザに安全に保存されます',
                        ko: '설정은 이 브라우저에 안전하게 저장됩니다',
                        zh: '設定已安全保存在你的裝置中',
                        vi: 'Lưu an toàn ngay trên thiết bị của bạn',
                        hi: 'आपकी सेटिंग्स आपके डिवाइस पर सुरक्षित रहती हैं',
                        es: 'Guardado de forma segura en tu dispositivo',
                        en: 'Saved locally to your device',
                      })}
                </span>
              )}

              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] transition-colors min-h-[44px] shrink-0"
              >
                {t(lang, {
                  th: 'บันทึกโปรไฟล์',
                  ja: '設定を保存',
                  ko: '프로필 저장',
                  zh: '儲存個人檔案',
                  vi: 'Lưu Hồ Sơ',
                  hi: 'प्रोफ़ाइल सहेजें',
                  es: 'Guardar Perfil',
                  en: 'Save Profile',
                })}
              </button>
            </div>
          </form>
        ) : (
          <UnifiedJournalPanel
            lang={lang}
            history={history}
            onDeleteReading={onDeleteReading}
            onClearHistory={onClearHistory}
            onImportReadings={onImportReadings}
          />
        )}
      </div>
    </div>
  );
};
