import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calendar, Check, Compass, Download, Pencil, Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Language, SavedReading, UserProfile } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import {
  buildDeepDobSynthesis,
  computeDobAstrology,
  THAI_WEEKDAYS,
  WESTERN_SIGNS,
} from '../lib/astrology';
import { playSanctuaryTone, speakText, stopSpeaking } from '../lib/soundAndVoice';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { BirthConstellationChart } from '../components/BirthConstellationChart';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { ProgressiveReadingDeck } from '../components/ProgressiveReadingReveal';
import { renderHoroscopeSkyCard } from '../lib/horoscopeCardCanvas';
import { ZodiacCrest } from '../components/ZodiacCrest';
import zodiacBannerImg from '../assets/images/birth-chart-zodiac-constellation.jpg';

interface HoroscopePortalProps {
  lang: Language;
  profile: UserProfile;
  onUpdateDob: (dob: string) => void;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
}

export const HoroscopePortal: React.FC<HoroscopePortalProps> = ({
  lang,
  profile,
  onUpdateDob,
  onSaveReading,
  onConsumeDeepPass,
  onOpenPasses,
}) => {
  const copy = UI_COPY[lang];
  const [dobInput, setDobInput] = useState(profile.dob || '1994-05-14');
  const [manualWeekday, setManualWeekday] = useState<number | null>(null);
  const [manualSignId, setManualSignId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [isStageFocused, setIsStageFocused] = useState(() => Boolean(profile.dob));
  const [stageView, setStageView] = useState<'reading' | 'chart'>('reading');
  const [editingDob, setEditingDob] = useState(false);
  const [skyCardUrl, setSkyCardUrl] = useState<string | null>(null);

  useEffect(() => {
    if (profile.dob) {
      setDobInput(profile.dob);
      setManualWeekday(null);
      setManualSignId(null);
    }
  }, [profile.dob]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const astro = useMemo(() => computeDobAstrology(dobInput), [dobInput]);

  const activeWeekday =
    manualWeekday !== null
      ? THAI_WEEKDAYS[manualWeekday]
      : astro?.weekday || THAI_WEEKDAYS[0];

  const activeWestern =
    manualSignId !== null
      ? WESTERN_SIGNS.find((s) => s.id === manualSignId) || WESTERN_SIGNS[0]
      : astro?.westernSign || WESTERN_SIGNS[1];

  const signPresets = useMemo<ChamberPromptPreset[]>(
    () =>
      WESTERN_SIGNS.map((sign) => ({
        id: sign.id,
        label: `${sign.symbol} ${sign.name[lang]}`,
        hint: sign.dateRange,
        dotHex: '#C9A25E',
      })),
    [lang]
  );

  const spokenSummary = `${activeWeekday.name[lang]}, ${activeWestern.name[lang]}. ${activeWeekday.dailyGuidance[lang]} ${activeWestern.advice[lang]}`;

  const handleOpenSkyCard = () => {
    try {
      const dataUrl = renderHoroscopeSkyCard({
        signSymbol: activeWestern.symbol,
        signName: activeWestern.name[lang],
        signDateRange: activeWestern.dateRange,
        weekdayName: activeWeekday.name[lang],
        dailyGuidance: activeWeekday.dailyGuidance[lang],
        zodiacAdvice: activeWestern.advice[lang],
        mindfulPractice: activeWeekday.templeHint[lang],
        lang,
      });
      setSkyCardUrl(dataUrl);
    } catch {
      // Canvas unavailable
    }
  };

  const handleDownloadSkyCard = () => {
    if (!skyCardUrl) return;
    const link = document.createElement('a');
    link.href = skyCardUrl;
    link.download = `karmakura-sky-card-${activeWestern.id}.png`;
    link.click();
  };

  const handleShareSkyCard = async () => {
    if (!skyCardUrl) return;
    try {
      const res = await fetch(skyCardUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-sky-card-${activeWestern.id}.png`, {
        type: 'image/png',
      });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${activeWestern.symbol} ${activeWestern.name[lang]}`,
          text: activeWeekday.dailyGuidance[lang],
          files: [file],
        });
        return;
      }
    } catch {
      // Fallback to download
    }
    handleDownloadSkyCard();
  };

  return (
    <>
    <SpellPuffStage
      portalId="horoscope"
      lang={lang}
      isCollapsed={isStageFocused}
      breadcrumbText={`${activeWeekday.name[lang]} · ${activeWestern.symbol} ${activeWestern.name[lang]}`}
      onExpand={() => setIsStageFocused(false)}
      extraBreadcrumbActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleOpenSkyCard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-[#B88A3B]/45 bg-[#FBF8F1]/95 dark:bg-[#151826]/95 text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] transition-colors min-h-[34px] whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574] shrink-0" />
            <span className="hidden sm:inline">
              {t(lang, {
                th: 'การ์ดแชร์',
                ja: 'シェア',
                ko: '카드 공유',
                zh: '分享星卡',
                vi: 'Chia sẻ',
                hi: 'शेयर कार्ड',
                es: 'Tarjeta',
                en: 'Sky Card',
              })}
            </span>
          </button>
          <div className="inline-flex items-center p-0.5 rounded-full border border-stone-300/80 dark:border-stone-700 bg-white/80 dark:bg-[#151826]/90">
          <button
            type="button"
            onClick={() => setStageView('reading')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors min-h-[32px] ${
              stageView === 'reading'
                ? 'bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110]'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t(lang, {
                th: 'คำทำนาย',
                ja: '鑑定',
                ko: '운세',
                zh: '運勢',
                vi: 'Luận giải',
                hi: 'राशिफल',
                es: 'Lectura',
                en: 'Reading',
              })}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setStageView('chart')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors min-h-[32px] ${
              stageView === 'chart'
                ? 'bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110]'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t(lang, {
                th: 'ผังดาว',
                ja: 'ホロスコープ',
                ko: '별자리 차트',
                zh: '星盤',
                vi: 'Bản đồ sao',
                hi: 'कुंडली चक्र',
                es: 'Carta',
                en: 'Chart',
              })}
            </span>
          </button>
        </div>
        </div>
      }
      setupContent={
        <div>
          {/* Unified Dark Celestial Zodiac Banner */}
          <PortalHeroBanner
            portal="horoscope"
            lang={lang}
            profile={profile}
            imageSrc={zodiacBannerImg}
          />

          <div className="space-y-3 pb-4 border-b border-white/[0.08]">
            <ChamberPromptBar
              lang={lang}
              heading={t(lang, {
                th: 'เลือกหรือค้นหาราศีและดาวประจำตัวของคุณ',
                ja: 'あなたの星座を選んで運勢を見る',
                ko: '어떤 별자리의 오늘 운세를 볼까요?',
                zh: '選擇或搜尋你的星座今日指引',
                vi: 'Chọn hoặc tìm cung hoàng đạo của bạn',
                hi: 'अपनी राशि चुनें या खोजें',
                es: 'Elige o busca tu signo zodiacal',
                en: 'Which zodiac sign shall we read today?',
              })}
              presets={signPresets}
              activePresetId={activeWestern.id}
              onSelectPreset={(preset) => {
                setManualSignId(preset.id);
                setIsSaved(false);
                setIsStageFocused(true);
                setStageView('reading');
                playSanctuaryTone('card', profile.soundFx);
              }}
              onSubmitText={(text) => {
                const q = text.toLowerCase();
                const found = WESTERN_SIGNS.find(
                  (s) =>
                    s.id.toLowerCase().includes(q) ||
                    s.name[lang].toLowerCase().includes(q) ||
                    s.name.en.toLowerCase().includes(q)
                );
                if (found) {
                  setManualSignId(found.id);
                  setIsSaved(false);
                  setIsStageFocused(true);
                  setStageView('reading');
                  playSanctuaryTone('card', profile.soundFx);
                } else {
                  setIsStageFocused(true);
                  setStageView('reading');
                }
              }}
            />

            {/* Inline DOB Strip + Reading/Chart Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#16120F]/85 border border-white/[0.10]">
              {editingDob ? (
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-[#C9A25E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="horoscope-dob"
                      type="date"
                      value={dobInput}
                      onChange={(e) => {
                        setDobInput(e.target.value);
                        setManualWeekday(null);
                        setManualSignId(null);
                        setIsSaved(false);
                      }}
                      className="pl-8 pr-2.5 py-1.5 text-xs font-mono-tabular rounded-lg bg-[#110E0C] border border-[#C9A25E]/35 text-[#FAF6EE] min-h-[34px] [color-scheme:dark]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateDob(dobInput);
                      setEditingDob(false);
                      setIsStageFocused(true);
                      setStageView('reading');
                      playSanctuaryTone('chime', profile.soundFx);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#C9A25E] text-[#12100E] hover:bg-[#D5B16E] transition-colors min-h-[34px]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{copy.save}</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0 text-xs">
                  <Calendar className="w-3.5 h-3.5 text-[#C9A25E] shrink-0" />
                  <span className="font-mono-tabular font-semibold text-[#F5EFE6]">
                    {dobInput}
                  </span>
                  <span aria-hidden="true" className="opacity-35">·</span>
                  <span className="text-[#C5BEB2] whitespace-normal leading-snug">
                    {activeWestern.symbol} {activeWestern.name[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingDob(true)}
                    aria-label={t(lang, { th: 'แก้ไชวันเกิด', ja: '生年月日を変更', ko: '생일 수정', zh: '更改生日', vi: 'Đổi ngày sinh', hi: 'जन्म तिथि बदलें', es: 'Cambiar fecha', en: 'Edit birth date' })}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#C9A25E] hover:bg-white/10 transition-colors shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="inline-flex items-center p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.10] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setStageView('reading');
                    setIsStageFocused(true);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 h-7 text-[11px] font-semibold rounded-md transition-colors ${
                    stageView === 'reading'
                      ? 'bg-[#C9A25E] text-[#12100E]'
                      : 'text-[#A39D90] hover:text-[#F3ECE0]'
                  }`}
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{t(lang, { th: 'คำทำนาย', ja: '鑑定', ko: '운세', zh: '運勢', vi: 'Luận giải', hi: 'राशिफल', es: 'Lectura', en: 'Reading' })}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStageView('chart');
                    setIsStageFocused(true);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 h-7 text-[11px] font-semibold rounded-md transition-colors ${
                    stageView === 'chart'
                      ? 'bg-[#C9A25E] text-[#12100E]'
                      : 'text-[#A39D90] hover:text-[#F3ECE0]'
                  }`}
                >
                  <Compass className="w-3 h-3" />
                  <span>{t(lang, { th: 'ผังดาว', ja: '星盤', ko: '차트', zh: '星盤', vi: 'Bản đồ', hi: 'चक्र', es: 'Carta', en: 'Chart' })}</span>
                </button>
              </div>
            </div>

            {/* Quiet 1-Tap Weekday Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {THAI_WEEKDAYS.map((day) => {
                const active = day.dayIndex === activeWeekday.dayIndex;
                return (
                  <button
                    key={day.dayIndex}
                    type="button"
                    onClick={() => {
                      setManualWeekday(day.dayIndex);
                      setIsSaved(false);
                      setIsStageFocused(true);
                      setStageView('reading');
                      playSanctuaryTone('card', profile.soundFx);
                    }}
                    className={`px-2.5 h-8 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#C9A25E]/60 bg-[#C9A25E]/18 text-[#F5DFA9]'
                        : 'border-white/[0.10] bg-transparent text-[#A39D90] hover:border-[#C9A25E]/40'
                    }`}
                  >
                    {day.name[lang].replace('生まれ', '').replace(' 출생', '')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      }
      stageContent={
        <div className={`space-y-3 ${isStageFocused ? 'max-w-5xl mx-auto w-full' : ''}`}>
          {/* Compact Low-Padding Visual Sign Strip (keeps primary reading above the fold) */}
          <AnimatePresence initial={false}>
            {astro && (
              <motion.div
                key={`metrics-${dobInput}-${activeWeekday.dayIndex}-${activeWestern.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2.5"
              >
                <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl bg-white/80 dark:bg-[#111522]/85 border border-black/8 dark:border-white/10 min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-[#6A6F82] dark:text-[#8E94A8] whitespace-normal leading-snug">
                    {activeWeekday.planet[lang]}
                  </div>
                  <div className="font-display text-[13px] sm:text-sm font-semibold text-[#141210] dark:text-[#FAF6EE] whitespace-normal leading-snug mt-0.5">
                    {activeWeekday.name[lang]}
                  </div>
                </div>

                <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl bg-white/80 dark:bg-[#111522]/85 border border-black/8 dark:border-white/10 min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-[#6A6F82] dark:text-[#8E94A8] whitespace-normal leading-snug">
                    {astro.element[lang]}
                  </div>
                  <div className="font-display text-[13px] sm:text-sm font-semibold text-[#141210] dark:text-[#FAF6EE] whitespace-normal leading-snug mt-0.5">
                    {astro.asianZodiac.name[lang]}
                  </div>
                </div>

                <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl bg-white/80 dark:bg-[#111522]/85 border border-black/8 dark:border-white/10 min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-[#6A6F82] dark:text-[#8E94A8] whitespace-normal leading-snug">
                    {activeWestern.element[lang]}
                  </div>
                  <div className="font-display text-[13px] sm:text-sm font-semibold text-[#141210] dark:text-[#FAF6EE] whitespace-normal leading-snug mt-0.5">
                    {activeWestern.symbol} {activeWestern.name[lang]}
                  </div>
                </div>

                <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl bg-white/80 dark:bg-[#111522]/85 border border-black/8 dark:border-white/10 min-w-0">
                  <div className="text-[10px] font-mono-tabular text-[#6A6F82] dark:text-[#8E94A8] whitespace-normal leading-snug">
                    {astro.luckyHours}
                  </div>
                  <div className="font-mono-tabular text-[13px] sm:text-sm font-semibold text-[#8A6D3B] dark:text-[#E5C878] mt-0.5">
                    #{astro.lifePathNumber}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

      {/* Interactive D3 Constellation Wheel (shown in Chart view when focused, or inline in setup) */}
      {(!isStageFocused || stageView === 'chart') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <BirthConstellationChart
            lang={lang}
            dob={dobInput}
            activeSignId={activeWestern.id}
            soundFx={profile.soundFx}
            onSelectSign={(signId) => {
              setManualSignId(signId);
              setIsSaved(false);
              setIsStageFocused(true);
            }}
          />
        </motion.div>
      )}

      {/* Detailed Reading Card (shown in Reading view when focused, or inline in setup) */}
      {(!isStageFocused || stageView === 'reading') && (
      <div
        data-reading-anchor="true"
        className="relative p-5 sm:p-6 lg:p-7 rounded-3xl bg-[#12070A]/54 backdrop-blur-2xl ring-1 ring-inset ring-white/[0.08] overflow-hidden shadow-[0_22px_54px_-22px_rgba(0,0,0,0.9)]"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={`horoscope-reading-${activeWeekday.dayIndex}-${activeWestern.id}-${dobInput}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <ZodiacCrest
                  signId={activeWestern.id}
                  symbol={activeWestern.symbol}
                  size="lg"
                />
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-[#D4AF6A] font-semibold tracking-wide">
                    {activeWeekday.name[lang]} · {activeWestern.name[lang]} · {activeWestern.element[lang]}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#F5ECE6] leading-tight">
                    {t(lang, {
                      th: 'คำพยากรณ์ประจำวันของคุณ',
                      ja: '本日の総合リーディング',
                      ko: '오늘의 맞춤 운세',
                      zh: '今日專屬綜合運勢',
                      vi: 'Luận Giải Tổng Hợp Hôm Nay',
                      hi: 'आज का एकीकृत राशिफल',
                      es: 'Lectura Integrada de Hoy',
                      en: 'Today’s Integrated Reading',
                    })}
                  </h2>
                  <p className="text-xs text-[#B8A3A8] font-mono-tabular">
                    {activeWestern.dateRange}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-stone-600 dark:text-stone-300">
                <span
                  className="w-4 h-4 rounded-full border border-stone-300 dark:border-stone-600 shrink-0"
                  style={{ backgroundColor: activeWeekday.colorHex }}
                  aria-hidden="true"
                />
                <span>{activeWeekday.luckyColor[lang]}</span>
                <span aria-hidden="true">·</span>
                <span>{activeWeekday.luckyDirection[lang]}</span>
              </div>
            </div>

            <div className="text-base leading-relaxed text-slate-800 dark:text-slate-100 max-w-prose">
              <TypewriterText
                key={`${activeWeekday.dayIndex}-${activeWestern.id}-${lang}`}
                text={`${activeWeekday.dailyGuidance[lang]} ${activeWestern.advice[lang]}`}
                lang={lang}
                speedMs={44}
                autoSpeak={false}
                steadySlow
                onSpeechChange={setIsSpeaking}
              />
            </div>

            <div className="pt-5 border-t border-stone-200 dark:border-stone-800">
              <ProgressiveReadingDeck
                lang={lang}
                resetKey={`${activeWeekday.dayIndex}-${activeWestern.id}`}
                desktopGridClass="md:grid-cols-3"
                items={[
                  {
                    id: 'love',
                    label: t(lang, { th: 'ความรักและความสัมพันธ์', ja: '恋愛・対人運', ko: '애정 · 관계운', zh: '感情與人際', vi: 'Tình Yêu & Kết Nối', hi: 'प्रेम व संबंध', es: 'Amor y Vínculos', en: 'Love & Connection' }),
                    content: (
                      <div className="p-3.5 md:p-0 rounded-xl md:rounded-none bg-[#F7F4EE] md:bg-transparent dark:bg-[#141311] md:dark:bg-transparent space-y-1.5">
                        <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                          {t(lang, { th: 'ความรักและความสัมพันธ์', ja: '恋愛・対人運', ko: '애정 · 관계운', zh: '感情與人際', vi: 'Tình Yêu & Kết Nối', hi: 'प्रेम व संबंध', es: 'Amor y Vínculos', en: 'Love & Connection' })}
                        </div>
                        <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                          {activeWestern.love[lang]}
                        </p>
                      </div>
                    ),
                  },
                  {
                    id: 'work',
                    label: t(lang, { th: 'การงานและเป้าหมาย', ja: '仕事・学業運', ko: '직업 · 학업운', zh: '事業與目標', vi: 'Công Việc & Mục Tiêu', hi: 'कार्य व लक्ष्य', es: 'Trabajo y Propósito', en: 'Work & Craft' }),
                    content: (
                      <div className="p-3.5 md:p-0 rounded-xl md:rounded-none bg-[#F7F4EE] md:bg-transparent dark:bg-[#141311] md:dark:bg-transparent space-y-1.5">
                        <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                          {t(lang, { th: 'การงานและเป้าหมาย', ja: '仕事・学業運', ko: '직업 · 학업운', zh: '事業與目標', vi: 'Công Việc & Mục Tiêu', hi: 'कार्य व लक्ष्य', es: 'Trabajo y Propósito', en: 'Work & Craft' })}
                        </div>
                        <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                          {activeWestern.work[lang]}
                        </p>
                      </div>
                    ),
                  },
                  {
                    id: 'fortune',
                    label: t(lang, { th: 'การเงินและโชคลาภ', ja: '金運・豊かさ', ko: '재물 · 기회운', zh: '財運與豐盛', vi: 'Tài Lộc & Vận May', hi: 'धन व सौभाग्य', es: 'Fortuna y Flujo', en: 'Fortune & Flow' }),
                    content: (
                      <div className="p-3.5 md:p-0 rounded-xl md:rounded-none bg-[#F7F4EE] md:bg-transparent dark:bg-[#141311] md:dark:bg-transparent space-y-1.5">
                        <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                          {t(lang, { th: 'การเงินและโชคลาภ', ja: '金運・豊かさ', ko: '재물 · 기회운', zh: '財運與豐盛', vi: 'Tài Lộc & Vận May', hi: 'धन व सौभाग्य', es: 'Fortuna y Flujo', en: 'Fortune & Flow' })}
                        </div>
                        <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                          {activeWestern.fortune[lang]}
                        </p>
                      </div>
                    ),
                  },
                ]}
              />
            </div>

            <div className="pt-4 border-t border-stone-200 dark:border-stone-800 text-sm text-stone-600 dark:text-stone-400">
              <span className="font-medium text-stone-800 dark:text-stone-200">
                {t(lang, {
                  th: 'เคล็ดลับเสริมบุญประจำวัน: ',
                  ja: '開運の心がけ：',
                  ko: '오늘의 길한 실천: ',
                  zh: '今日開運小習慣：',
                  vi: 'Thực Hành Cát Lành Hôm Nay: ',
                  hi: 'आज का शुभ अभ्यास: ',
                  es: 'Práctica Consciente: ',
                  en: 'Mindful Practice: ',
                })}
              </span>
              {activeWeekday.templeHint[lang]}
            </div>

            <AnimatePresence initial={false}>
              {isDeepUnlocked && (
                <motion.div
                  key="horoscope-deep-layer"
                  initial={{ opacity: 0, height: 0, y: 8 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -6 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="p-5 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
                      {copy.deepInsightUnlocked}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      {astro
                        ? `${astro.asianZodiac.name[lang]} — ${astro.asianZodiac.trait[lang]} (${astro.asianZodiac.harmony[lang]})`
                        : ''}
                    </p>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      {buildDeepDobSynthesis(dobInput, lang, activeWestern.name[lang])}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <button
                type="button"
                onClick={handleOpenSkyCard}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-[#B88A3B]/45 bg-[#FDF9F0] dark:bg-[#1B1813] text-[#7A5413] dark:text-[#F0D08A] hover:border-[#B88A3B] transition-colors whitespace-nowrap min-h-[42px]"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>
                  {t(lang, {
                    th: 'สร้างการ์ดดวงดาวประจำวัน 9:16',
                    ja: '9:16 星空カードを作成',
                    ko: '9:16 오늘의 별자리 카드 만들기',
                    zh: '產生 9:16 今日星空分享卡',
                    vi: 'Tạo thẻ bầu trời 9:16',
                    hi: '9:16 दैनिक आकाश कार्ड बनाएँ',
                    es: 'Crear tarjeta astral 9:16',
                    en: 'Share 9:16 Daily Sky Card',
                  })}
                </span>
              </button>
            </div>

            <ReadingActionsBar
              lang={lang}
              isSpeaking={isSpeaking}
              isSaved={isSaved}
              isDeepUnlocked={isDeepUnlocked}
              deepPasses={profile.deepPasses}
              onToggleSpeak={() => {
                if (isSpeaking) {
                  stopSpeaking();
                  setIsSpeaking(false);
                } else {
                  speakText(spokenSummary, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
                }
              }}
              onSave={() => {
                onSaveReading({
                  portal: 'horoscope',
                  title: `${activeWeekday.name[lang]} · ${activeWestern.name[lang]}`,
                  summary: `${activeWeekday.dailyGuidance[lang]} ${activeWestern.advice[lang]}`,
                  hint: activeWeekday.templeHint[lang],
                  isDeep: isDeepUnlocked,
                });
                setIsSaved(true);
              }}
              onUnlockDeep={() => {
                if (onConsumeDeepPass()) {
                  playSanctuaryTone('bell', profile.soundFx);
                  setIsDeepUnlocked(true);
                }
              }}
              onOpenPasses={onOpenPasses}
            />

            <ArchetypeLensBox
              moduleId="horoscope"
              lang={lang}
              readingTitle={`${activeWeekday.name[lang]} · ${activeWestern.name[lang]}`}
              readingSummary={`${activeWeekday.dailyGuidance[lang]} ${activeWestern.advice[lang]}`}
              readingHighlight={`${activeWeekday.name[lang]} · ${activeWestern.name[lang]}`}
            />
          </motion.div>
        </AnimatePresence>
      </div>
      )}
        </div>
      }
    />

    {skyCardUrl && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Horoscope Daily Sky Card"
        onClick={() => setSkyCardUrl(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm rounded-2xl bg-[#121522] border border-[#D4AF6A]/45 p-4 shadow-2xl space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#F6EFE2]">
              {t(lang, {
                th: 'การ์ดดวงดาวประจำวัน (9:16)',
                ja: '今日の星空カード（9:16）',
                ko: '오늘의 별자리 카드 (9:16)',
                zh: '今日星空分享卡（9:16）',
                vi: 'Thẻ bầu trời hôm nay (9:16)',
                hi: 'दैनिक आकाश कार्ड (9:16)',
                es: 'Tarjeta del cielo diario (9:16)',
                en: 'Daily Sky Card (9:16)',
              })}
            </span>
            <button
              type="button"
              onClick={() => setSkyCardUrl(null)}
              aria-label="Close sky card"
              className="p-1.5 rounded-lg text-[#B5AEA1] hover:bg-white/10 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#090B12] max-h-[65dvh] flex items-center justify-center">
            <img
              src={skyCardUrl}
              alt={`${activeWestern.name[lang]} daily sky card`}
              className="w-full h-auto max-h-[65dvh] object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadSkyCard}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10 min-h-[42px]"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'ดาวน์โหลด PNG',
                  ja: 'PNGを保存',
                  ko: 'PNG 저장',
                  zh: '下載 PNG',
                  vi: 'Tải PNG',
                  hi: 'PNG सहेजें',
                  es: 'Descargar',
                  en: 'Download PNG',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleShareSkyCard()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] min-h-[42px]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'แชร์สตอรี่',
                  ja: 'シェア',
                  ko: '공유하기',
                  zh: '分享限動',
                  vi: 'Chia sẻ',
                  hi: 'शेयर करें',
                  es: 'Compartir',
                  en: 'Share Story',
                })}
              </span>
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
