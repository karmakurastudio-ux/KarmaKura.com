import React, { useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, ChevronDown, Compass, Gem, HeartHandshake, MessageCircle, Sparkles } from 'lucide-react';
import { GenderOption, Language, LifeTopic, PortalId, UserProfile } from '../types';
import { PORTALS, t, UI_COPY } from '../lib/i18n';
import { SITUATION_CRYSTAL_PRESETS } from '../data/crystals';
import { computeDobAstrology } from '../lib/astrology';
import { LiveOccasionGreeting } from '../lib/occasionEngine';
import { EmpowermentLogEntry } from '../lib/firebase';
import { ResilientMedia, SacredGeometryFigure } from '../components/BrandVisuals';
import { InlinePlayButton } from '../components/InlinePlayButton';
import { SelfEmpowermentStudio } from '../components/SelfEmpowermentStudio';
import { QuestCompletionPayload, SoulResonanceQuest } from '../components/SoulResonanceQuest';
import { WelcomeOnboarding } from '../components/WelcomeOnboarding';
import { PortalVisualIcon } from '../components/PortalVisualIcon';
import { GoldenLifeChronicle } from '../components/GoldenLifeChronicle';
import { SmartOracleBar } from '../components/SmartOracleBar';
import type { Companion3DKind } from '../components/SanctuaryCompanion3D';
import { PORTAL_THEMES } from '../lib/portalTheme';
import { getPortalHref } from '../lib/seoRoutes';
import heroSanctuaryImg from '../assets/images/karmakura-sanctuary-hero.jpg';

interface SanctuaryHomeProps {
  lang: Language;
  profile: UserProfile;
  occasion: LiveOccasionGreeting;
  isGoogleAuth: boolean;
  authBusy: boolean;
  companion: Companion3DKind;
  justLoggedIn: boolean;
  showFirstVisit: boolean;
  onDismissFirstVisit: () => void;
  onDismissPostLogin: () => void;
  onSelectAvatar: (avatarId: string) => void;
  onSelectCompanion: (kind: Companion3DKind) => void;
  onGoogleSignIn: () => Promise<void>;
  onCompleteQuest: (payload: QuestCompletionPayload) => void;
  empowermentLogs: EmpowermentLogEntry[];
  onSaveEmpowermentLog: (entry: Omit<EmpowermentLogEntry, 'id' | 'createdAt'>) => void;
  onSaveDobAndGender: (dob: string, gender: GenderOption) => void;
  onSeedLottery: (nums: string[]) => void;
  onSelectPortal: (portal: PortalId) => void;
  onOpenProfile: () => void;
  onDailyCheckIn: (topic: LifeTopic) => void;
  onQuickSituationCrystal: (topic: LifeTopic) => void;
  onQuickSituationCommunity: (topic: LifeTopic) => void;
}

const SUB_PORTALS: { id: Exclude<PortalId, 'home'>; figure: 'lotus' | 'moon' | 'star' | 'earth' | 'fire' | 'air' }[] = [
  { id: 'birthday', figure: 'star' },
  { id: 'meridian', figure: 'moon' },
  { id: 'tarot', figure: 'lotus' },
  { id: 'wisdom', figure: 'lotus' },
  { id: 'dream', figure: 'moon' },
  { id: 'lottery', figure: 'star' },
  { id: 'crystal', figure: 'earth' },
  { id: 'horoscope', figure: 'fire' },
  { id: 'ouija', figure: 'air' },
  { id: 'archetype', figure: 'star' },
  { id: 'holistic', figure: 'lotus' },
  { id: 'community', figure: 'lotus' },
];

const QUICK_GENDERS: { id: GenderOption; label: Record<Language, string> }[] = [
  { id: 'female', label: { th: 'หญิง', ja: '女性', ko: '여성', zh: '女性', vi: 'Nữ', hi: 'महिला', es: 'Mujer', en: 'Female' } },
  { id: 'male', label: { th: 'ชาย', ja: '男性', ko: '남성', zh: '男性', vi: 'Nam', hi: 'पुरुष', es: 'Hombre', en: 'Male' } },
  { id: 'other', label: { th: 'อิสระ', ja: '自由', ko: '자유', zh: '自在', vi: 'Tự Do', hi: 'स्वतंत्र', es: 'Libre', en: 'Non-binary' } },
  { id: 'unspecified', label: { th: 'ไม่ระบุ', ja: '未設定', ko: '비공개', zh: '不指定', vi: 'Ẩn', hi: 'अन्य', es: 'Omitir', en: 'Private' } },
];

const DAILY_RITUAL_CHAMBERS: Exclude<PortalId, 'home' | 'community'>[] = [
  'tarot',
  'crystal',
  'dream',
  'wisdom',
  'horoscope',
  'birthday',
  'meridian',
  'lottery',
  'ouija',
  'archetype',
];

type PracticeTabId = 'checkin' | 'path' | 'practice' | 'birthday';

export const SanctuaryHome: React.FC<SanctuaryHomeProps> = ({
  lang,
  profile,
  occasion,
  isGoogleAuth,
  authBusy,
  companion,
  justLoggedIn,
  showFirstVisit,
  onDismissFirstVisit,
  onDismissPostLogin,
  onSelectAvatar,
  onSelectCompanion,
  onGoogleSignIn,
  onCompleteQuest,
  empowermentLogs,
  onSaveEmpowermentLog,
  onSaveDobAndGender,
  onSeedLottery,
  onSelectPortal,
  onOpenProfile,
  onDailyCheckIn,
  onQuickSituationCrystal,
  onQuickSituationCommunity,
}) => {
  const copy = UI_COPY[lang];
  const [practiceTab, setPracticeTab] = useState<PracticeTabId>('checkin');
  const [editingChronicle, setEditingChronicle] = useState(false);
  const [quickDob, setQuickDob] = useState(profile.dob || '1994-05-14');
  const [quickGender, setQuickGender] = useState<GenderOption>(profile.gender || 'unspecified');
  const [justIlluminated, setJustIlluminated] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [showAllChambersMobile, setShowAllChambersMobile] = useState(false);

  const astro = computeDobAstrology(profile.dob);
  const selectedTopic: LifeTopic = profile.focusTopic || 'peace';
  const activeSituation =
    SITUATION_CRYSTAL_PRESETS.find((p) => p.id === selectedTopic) || SITUATION_CRYSTAL_PRESETS[4];
  const todayStr = new Date().toISOString().slice(0, 10);
  const checkedInToday = profile.lastCheckInDate === todayStr;
  const nowDate = new Date();
  const dayOfYear = Math.floor(
    (nowDate.getTime() - new Date(nowDate.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const dailyChamber = DAILY_RITUAL_CHAMBERS[dayOfYear % DAILY_RITUAL_CHAMBERS.length];
  const dailyChamberMeta = PORTALS[dailyChamber];
  const dailyStreak = profile.checkInStreak || 0;

  const welcomeSpeech = astro
    ? `${occasion.greetingLine}. ${occasion.blessingNote}. ${astro.weekday.name[lang]} ${astro.westernSign.name[lang]}. ${astro.weekday.dailyGuidance[lang]}`
    : `${occasion.greetingLine}. ${occasion.blessingNote}. ${PORTALS.home.tagline[lang]}`;

  const guestLabel = t(lang, {
    th: 'ผู้เยี่ยมชม',
    ja: 'ゲスト',
    ko: '게스트',
    zh: '訪客',
    vi: 'Khách',
    hi: 'अतिथि',
    es: 'Invitado',
    en: 'Guest',
  });

  const handleSaveQuickChronicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickDob) return;
    onSaveDobAndGender(quickDob, quickGender);
    setEditingChronicle(false);
    setJustIlluminated(true);
  };

  return (
    <div className="space-y-7 sm:space-y-10">
      {/* First-Visit Welcome & Post-Login Celebration */}
      <WelcomeOnboarding
        lang={lang}
        profile={profile}
        isGoogleAuth={isGoogleAuth}
        authBusy={authBusy}
        companion={companion}
        justLoggedIn={justLoggedIn}
        showFirstVisit={showFirstVisit}
        onDismissFirstVisit={onDismissFirstVisit}
        onDismissPostLogin={onDismissPostLogin}
        onSelectAvatar={onSelectAvatar}
        onSelectTopic={onDailyCheckIn}
        onSelectCompanion={onSelectCompanion}
        onGoogleSignIn={onGoogleSignIn}
        onSelectPortal={onSelectPortal}
      />

      {/* TIER 1: Visual-First Atmospheric Sanctuary Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-black/10 dark:border-[#D4AF6A]/24 bg-[#090B14] min-h-[210px] sm:min-h-[250px] flex items-end">
        <ResilientMedia
          src={heroSanctuaryImg}
          alt="Karmakura Sanctuary atmospheric twilight temple hall for Tarot, Birth Chart, Dream, and Crystal readings"
          fallbackTitle="Karmakura"
          width={1376}
          height={768}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080A12]/96 via-[#090B14]/65 to-[#090B14]/25"
        />

        <div className="relative z-10 w-full p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wider uppercase text-[#E8C97E]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF6A]" aria-hidden="true" />
              <span>{occasion.greetingLine}</span>
              {astro && (
                <>
                  <span aria-hidden="true" className="opacity-45">·</span>
                  <span className="opacity-85">
                    {astro.westernSign.symbol} {astro.asianZodiac.name[lang]}
                  </span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-display font-semibold tracking-tight leading-tight text-[#FFF7EA]">
              {t(lang, {
                th: 'เข้าสู่พื้นที่แห่งความสงบ',
                ja: '静寂の聖域へ',
                ko: '고요한 성소로',
                zh: '步入靜謐聖殿',
                vi: 'Bước Vào Không Gian Tĩnh Lặng',
                hi: 'शांत अभयारण्य में प्रवेश',
                es: 'Entra al Santuario',
                en: 'Enter the Sanctuary',
              })}
            </h1>

            <div className="flow-root">
              <InlinePlayButton
                text={welcomeSpeech}
                lang={lang}
                steadySlow
                observatoryDark
                className="mt-0.5"
              />
              <p className="text-[13px] sm:text-sm italic text-[#DCD3C4]/90 whitespace-normal leading-snug">
                {t(lang, {
                  th: 'สะท้อนใจเงียบๆ ผ่านสัญลักษณ์และดวงดาว',
                  ja: '星と象徴が映す、静かな内省の時間。',
                  ko: '별과 상징이 비추는 조용한 내면의 거울.',
                  zh: '以星象與符號，映照內心的微光。',
                  vi: 'Lắng nghe trực giác qua biểu tượng và vì sao.',
                  hi: 'प्रतीकों और नक्षत्रों में शांत आत्म-मंथन।',
                  es: 'Reflejos serenos entre símbolos y estrellas.',
                  en: 'Quiet mirrors of symbol, star, and self.',
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={getPortalHref('birthday', lang)}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onSelectPortal('birthday');
                }
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] sm:text-sm font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] transition-colors whitespace-normal leading-snug min-h-[40px]"
            >
              <PortalVisualIcon portal="birthday" className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'รหัสวันเกิด',
                  ja: '誕生の物語',
                  ko: '생일 차트',
                  zh: '生日印記',
                  vi: 'Ngày Sinh',
                  hi: 'जन्म कुंडली',
                  es: 'Carta Natal',
                  en: 'Birth Cipher',
                })}
              </span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </a>

            <a
              href={getPortalHref(dailyChamber, lang)}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  if (!checkedInToday) onDailyCheckIn(selectedTopic);
                  onSelectPortal(dailyChamber);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 bg-black/40 backdrop-blur-xs hover:border-[#D4AF6A]/55 text-[13px] font-medium text-[#EFE7D8] transition-colors whitespace-normal leading-snug min-h-[40px]"
            >
              {checkedInToday ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#86B8A8] shrink-0" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF6A] shrink-0" aria-hidden="true" />
              )}
              <span>{dailyChamberMeta.shortTitle[lang]}</span>
              {dailyStreak > 0 && (
                <span className="font-mono-tabular text-[11px] text-[#E8C97E]">{dailyStreak}d</span>
              )}
            </a>
          </div>
        </div>
      </section>

      {/* TIER 2: UNIFIED SMART INPUT → INSTANT OUTPUT HUB */}
      <SmartOracleBar
        lang={lang}
        profile={profile}
        onSaveDobAndGender={(dob, gender) => {
          onSaveDobAndGender(dob, gender);
          setEditingChronicle(false);
          setJustIlluminated(true);
        }}
        onSelectPortal={onSelectPortal}
        onSeedLottery={onSeedLottery}
      />

      {/* TIER 3: Visual-First Chamber Tiles */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-display font-semibold text-[#181A22] dark:text-[#F5EFE6]">
            {t(lang, {
              th: 'ห้องแห่งสัญลักษณ์',
              ja: '聖なる部屋',
              ko: '성소의 방',
              zh: '聖殿空間',
              vi: 'Các Không Gian',
              hi: 'पावन कक्ष',
              es: 'Cámaras',
              en: 'Chambers',
            })}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {SUB_PORTALS.map((entry, idx) => {
            const meta = PORTALS[entry.id];
            const theme = PORTAL_THEMES[entry.id];
            const hiddenOnMobile = !showAllChambersMobile && idx >= 6;
            return (
              <a
                key={entry.id}
                href={getPortalHref(entry.id, lang)}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectPortal(entry.id);
                  }
                }}
                className={`${
                  hiddenOnMobile ? 'hidden sm:flex' : 'flex'
                } group relative overflow-hidden text-left p-3.5 sm:p-4 rounded-2xl bg-white/85 dark:bg-[#101422]/90 border border-black/8 dark:border-white/10 hover:border-[#D4AF6A]/50 flex-col justify-between gap-3 transition-all`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] text-[#8A6D3B] dark:text-[#F0CF85] shrink-0"
                    style={{ boxShadow: `inset 0 0 0 1px ${theme.swatchStyle}33` }}
                  >
                    <PortalVisualIcon portal={entry.id} className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  </span>
                  <SacredGeometryFigure
                    variant={entry.figure}
                    className="w-6 h-6 opacity-45 group-hover:opacity-85 transition-opacity shrink-0"
                  />
                </div>

                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-start gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5"
                      style={{ background: theme.swatchStyle }}
                      aria-hidden="true"
                    />
                    <h3 className="text-[13px] sm:text-base font-display font-semibold text-[#141210] dark:text-[#FAF6EE] whitespace-normal leading-snug">
                      {meta.shortTitle[lang]}
                    </h3>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Mobile progressive reveal button */}
        <div className="sm:hidden pt-0.5 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAllChambersMobile((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[38px] rounded-xl border border-black/10 dark:border-white/12 bg-black/[0.03] dark:bg-white/[0.04] text-xs font-semibold text-[#6E5422] dark:text-[#E8C97E] hover:border-[#D4AF6A]/55 transition-colors"
          >
            <span>
              {showAllChambersMobile
                ? t(lang, {
                    th: 'ย่อรายการ',
                    ja: '閉じる',
                    ko: '접기',
                    zh: '收合',
                    vi: 'Thu gọn',
                    hi: 'कम दिखाएँ',
                    es: 'Menos',
                    en: 'Show Less',
                  })
                : t(lang, {
                    th: `ดูทั้งหมด (${SUB_PORTALS.length})`,
                    ja: `すべて表示 (${SUB_PORTALS.length})`,
                    ko: `전체 보기 (${SUB_PORTALS.length})`,
                    zh: `全部 (${SUB_PORTALS.length})`,
                    vi: `Tất cả (${SUB_PORTALS.length})`,
                    hi: `सभी (${SUB_PORTALS.length})`,
                    es: `Ver todos (${SUB_PORTALS.length})`,
                    en: `All ${SUB_PORTALS.length}`,
                  })}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                showAllChambersMobile ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </section>

      {/* TIER 4: Quiet Collapsible Drawer for Golden Life Chronicle & Daily Practice */}
      <section className="rounded-2xl bg-white/80 dark:bg-[#111524] border border-black/10 dark:border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => setPracticeOpen((open) => !open)}
          aria-expanded={practiceOpen}
          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-[#8A6D3B] dark:text-[#D4AF6A] shrink-0" />
            <div className="min-w-0">
              <div className="text-[13px] sm:text-base font-display font-semibold text-[#181A22] dark:text-[#F2EDE2] whitespace-normal leading-snug">
                {t(lang, {
                  th: 'เส้นทางชีวิตสีทอง & การฝึกใจประจำวัน',
                  ja: '黄金のライフクロニクル＆毎日の内省',
                  ko: '황금 인생 연대기 & 오늘의 마음 수련',
                  zh: '金色生命紀事與每日靜心練習',
                  vi: 'Biên Niên Ánh Vàng & Thực Hành Mỗi Ngày',
                  hi: 'स्वर्णिम जीवन-कथा व दैनिक साधना',
                  es: 'Crónica Dorada y Práctica Diaria',
                  en: 'Life Chronicle & Daily Practice',
                })}
              </div>
              <div className="text-xs text-[#64687B] dark:text-[#A39D90] whitespace-normal leading-snug mt-0.5">
                {t(lang, {
                  th: 'เช็กอินใจ · เส้นทางจิตวิญญาณ · วันเกิดสีทอง',
                  ja: 'チェックイン・魂のパス・誕生日の物語',
                  ko: '마음 체크인 · 영혼의 길 · 생일 이야기',
                  zh: '每日簽到・靈魂路徑・生日故事',
                  vi: 'Điểm danh · Hành trình · Câu chuyện ngày sinh',
                  hi: 'चेक-इन · आत्मिक पथ · जन्म कथा',
                  es: 'Check-in · Senda · Historia natal',
                  en: 'Check-in · Soul Path · Birthday Story',
                })}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {(profile.checkInStreak || 0) > 0 && (
              <span className="text-xs font-mono-tabular font-semibold text-[#8A6D3B] dark:text-[#D4AF6A]">
                {profile.checkInStreak}d{checkedInToday ? ' · ✓' : ''}
              </span>
            )}
            <ChevronDown
              className={`w-4 h-4 text-[#64687B] dark:text-[#A39D90] transition-transform duration-300 ${
                practiceOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {practiceOpen && (
          <div className="px-4 sm:px-6 pb-6 pt-2 space-y-5 border-t border-black/8 dark:border-white/10">
      {/* Illuminated Golden-Stroke Life Chronicle or Quick DOB Setup */}
      {profile.dob && !editingChronicle ? (
        <GoldenLifeChronicle
          dob={profile.dob}
          gender={profile.gender}
          name={profile.nickname || profile.name}
          lang={lang}
          variant="hero"
          autoSpeak={false}
          celebrate={justIlluminated}
          onEditClick={() => {
            setQuickDob(profile.dob);
            setQuickGender(profile.gender || 'unspecified');
            setEditingChronicle(true);
          }}
        />
      ) : (
        <form
          onSubmit={handleSaveQuickChronicle}
          className="gold-chronicle-card rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8A6D3B] dark:text-[#D4AF6A]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {t(lang, {
                    th: 'บันทึกวันเกิดและเพศเพื่อเปิดเส้นทางชีวิตสีทอง',
                    ja: '誕生日と性別を登録して黄金のライフクロニクルを開く',
                    ko: '생일과 성별을 저장해 황금 인생 연대기를 열어보세요',
                    zh: '設定生日與性別，綻放你的金色生命紀事',
                    vi: 'Lưu Ngày Sinh & Giới Tính Để Khai Mở Biên Niên Ánh Vàng',
                    hi: 'अपनी स्वर्णिम जीवन-कथा के लिए जन्म तिथि और ऊर्जा चुनें',
                    es: 'Guarda tu Nacimiento y Género para Iluminar tu Crónica Dorada',
                    en: 'Set Your Date of Birth & Gender to Illuminate Your Golden Life Chronicle',
                  })}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#5A5F72] dark:text-[#B5AEA1]">
                {t(lang, {
                  th: 'คำนวณอายุจริงแบบ ปี · เดือน · วัน พร้อมจำนวนรุ่งอรุณ พระจันทร์เต็มดวง และเรื่องราวให้กำลังใจเฉพาะตัว',
                  ja: '年・月・日の正確な歩み、迎えた朝陽と満月、あなただけの物語を黄金の書体で描きます。',
                  ko: '살아온 년 · 월 · 일과 새벽, 보름달, 그리고 당신만의 깊은 이야기를 황금빛으로 펼쳐 드립니다.',
                  zh: '精準呈現你的年・月・日、見證過的晨曦與滿月，以及獻給你的金色療癒故事。',
                  vi: 'Tính chính xác năm · tháng · ngày đã sống, số bình minh, trăng tròn và câu chuyện dành riêng cho bạn.',
                  hi: 'सटीक वर्ष · माह · दिन, सूर्योदय, पूर्णिमा और आपकी व्यक्तिगत भावनात्मक कहानी।',
                  es: 'Descubre tus años, meses y días exactos, amaneceres vividos, lunas llenas y tu historia personal en trazo dorado.',
                  en: 'Reveals your exact years, months & days lived, sunrises, full moons, and a personal story attuned to your chapter.',
                })}
              </p>
            </div>
            {profile.dob && (
              <button
                type="button"
                onClick={() => setEditingChronicle(false)}
                className="text-xs font-semibold text-[#686D7E] dark:text-[#A39D90] hover:underline"
              >
                {copy.close}
              </button>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#8A6D3B] dark:text-[#D4AF6A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                value={quickDob}
                onChange={(e) => setQuickDob(e.target.value)}
                aria-label="Date of birth"
                className="pl-9 pr-3 py-2.5 text-sm font-mono-tabular rounded-xl bg-white/90 dark:bg-[#090B12] border border-[#D4AF6A]/40 text-[#181A22] dark:text-[#F2EDE2] min-h-[44px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_GENDERS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setQuickGender(g.id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors min-h-[44px] ${
                    quickGender === g.id
                      ? 'bg-[#D4AF6A] text-[#0E111D] border-[#D4AF6A]'
                      : 'border-black/10 dark:border-white/15 bg-white/70 dark:bg-[#090B12] text-[#4E5366] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/60'
                  }`}
                >
                  {g.label[lang]}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="md:ml-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] sm:text-sm font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] transition-colors whitespace-normal leading-snug min-h-[44px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {t(lang, {
                  th: 'เปิดเรื่องราวสีทอง',
                  ja: '黄金の物語を開く',
                  ko: '황금 이야기 열기',
                  zh: '綻放金色紀事',
                  vi: 'Khai Mở Câu Chuyện',
                  hi: 'स्वर्णिम कथा खोलें',
                  es: 'Iluminar Mi Historia',
                  en: 'Illuminate My Story',
                })}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Tabbed Daily Reflection & Practice Chamber */}
      <div className="pt-2 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/8 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: 'checkin',
                  icon: <HeartHandshake className="w-4 h-4" />,
                  label: t(lang, {
                    th: 'เช็กอินใจ',
                    ja: '心のチェックイン',
                    ko: '마음 체크인',
                    zh: '每日簽到',
                    vi: 'Cảm Xúc',
                    hi: 'मन चेक-इन',
                    es: 'Check-In',
                    en: 'Daily Check-In',
                  }),
                },
                {
                  id: 'path',
                  icon: <Compass className="w-4 h-4" />,
                  label: t(lang, {
                    th: 'เส้นทางจิตวิญญาณ',
                    ja: '魂のパス',
                    ko: '영혼의 길',
                    zh: '靈魂路徑',
                    vi: 'Hành Trình',
                    hi: 'आत्मिक पथ',
                    es: 'Senda',
                    en: 'Soul Path',
                  }),
                },
                {
                  id: 'practice',
                  icon: <Sparkles className="w-4 h-4" />,
                  label: t(lang, {
                    th: 'ฝึกพลังใจ',
                    ja: '静かな実践',
                    ko: '내면 수련',
                    zh: '靜心練習',
                    vi: 'Thực Hành',
                    hi: 'साधना',
                    es: 'Práctica',
                    en: 'Inner Practice',
                  }),
                },
                {
                  id: 'birthday',
                  icon: <PortalVisualIcon portal="birthday" className="w-4 h-4" />,
                  label: t(lang, {
                    th: 'ดวงวันเกิด',
                    ja: '誕生日',
                    ko: '생일',
                    zh: '生日印記',
                    vi: 'Ngày Sinh',
                    hi: 'जन्मदिन',
                    es: 'Cumpleaños',
                    en: 'Birthday Anchor',
                  }),
                },
              ] as { id: PracticeTabId; icon: React.ReactNode; label: string }[]
            ).map((tab) => {
              const active = practiceTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPracticeTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors min-h-[44px] ${
                    active
                      ? 'bg-[#D4AF6A] text-[#0E111D] border-[#D4AF6A]'
                      : 'border-black/10 dark:border-white/10 text-[#4E5366] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/50'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {(profile.checkInStreak || 0) > 0 && (
            <div className="text-xs font-mono-tabular text-[#8A6D3B] dark:text-[#D4AF6A]">
              {profile.checkInStreak}d {checkedInToday ? '· ✓' : ''}
            </div>
          )}
        </div>

        {practiceTab === 'checkin' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2.5">
              {SITUATION_CRYSTAL_PRESETS.map((preset) => {
                const active = selectedTopic === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onDailyCheckIn(preset.id)}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors min-h-[44px] ${
                      active
                        ? 'bg-[#D4AF6A]/18 text-[#181A22] dark:text-[#F2EDE2] border-[#D4AF6A]'
                        : 'border-black/10 dark:border-white/10 text-[#4E5366] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/50'
                    }`}
                  >
                    {preset.label[lang]}
                  </button>
                );
              })}
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-[#F6F2EA] dark:bg-[#0D111E] border border-black/8 dark:border-white/8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-[#8A6D3B] dark:text-[#D4AF6A]">
                  {activeSituation.label[lang]} · “{activeSituation.affirmation[lang]}”
                </div>
                <p className="sanctuary-prose text-[#3F4354] dark:text-[#D5CFC2]">
                  {activeSituation.empathyMessage[lang]}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onQuickSituationCrystal(activeSituation.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] sm:text-sm font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] transition-colors whitespace-normal leading-snug min-h-[44px]"
                >
                  <Gem className="w-4 h-4 shrink-0" />
                  <span>{PORTALS.crystal.shortTitle[lang]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onQuickSituationCommunity(activeSituation.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] sm:text-sm font-semibold rounded-xl border border-black/12 dark:border-white/14 text-[#3F4354] dark:text-[#D5CFC2] hover:border-[#D4AF6A]/60 transition-colors whitespace-normal leading-snug min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{PORTALS.community.shortTitle[lang]}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {practiceTab === 'path' && (
          <SoulResonanceQuest
            lang={lang}
            profile={profile}
            isGoogleAuth={isGoogleAuth}
            authBusy={authBusy}
            onGoogleSignIn={onGoogleSignIn}
            onCompleteQuest={onCompleteQuest}
            onSelectPortal={onSelectPortal}
          />
        )}

        {practiceTab === 'practice' && (
          <SelfEmpowermentStudio
            lang={lang}
            focusTopic={selectedTopic}
            soundFx={profile.soundFx}
            logs={empowermentLogs}
            onSaveLog={onSaveEmpowermentLog}
          />
        )}

        {practiceTab === 'birthday' && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="text-xs font-bold text-[#7A5B1F] dark:text-[#F0CF85]">
                {astro ? `${profile.nickname || profile.name || guestLabel} · ${profile.dob}` : copy.dobAccuracyNote}
              </div>
              <div className="text-sm sm:text-base font-medium text-[#181A22] dark:text-[#F2EDE2]">
                {astro
                  ? `${astro.weekday.name[lang]} · ${astro.asianZodiac.name[lang]} (${astro.element[lang]}) · ${astro.westernSign.symbol} ${astro.westernSign.name[lang]} · #${astro.lifePathNumber}`
                  : copy.dobAccuracyNote}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onSelectPortal('birthday')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] transition-colors whitespace-normal leading-snug min-h-[42px]"
              >
                <PortalVisualIcon portal="birthday" className="w-4 h-4 shrink-0" />
                <span>{PORTALS.birthday.shortTitle[lang]}</span>
              </button>
              <button
                type="button"
                onClick={onOpenProfile}
                className="px-3.5 py-2 text-[13px] font-semibold rounded-xl border border-black/12 dark:border-white/14 text-[#3F4354] dark:text-[#D5CFC2] hover:border-[#D4AF6A]/60 transition-colors whitespace-normal leading-snug min-h-[42px]"
              >
                {astro ? copy.profile : copy.signIn}
              </button>
            </div>
          </div>
        )}
      </div>
          </div>
        )}
      </section>
    </div>
  );
};
