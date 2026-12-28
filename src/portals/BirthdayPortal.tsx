import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, ArrowRight, Check, ChevronDown, ChevronUp, Download, HeartHandshake, Share2, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GenderOption, Language, PortalId, SavedReading, UserProfile } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { buildDeepDobSynthesis, computeDobAstrology } from '../lib/astrology';
import { buildLifeChronicle } from '../lib/lifeChronicle';
import type { JourneyBirthdayData } from '../lib/journeyEngine';
import { TAROT_DECK } from '../data/tarotDeck';
import { CRYSTALS } from '../data/crystals';
import { playSanctuaryTone, speakText, stopSpeaking } from '../lib/soundAndVoice';
import { SacredGeometryFigure } from '../components/BrandVisuals';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { GoldenLifeChronicle } from '../components/GoldenLifeChronicle';
import { MysticTerm } from '../components/MysticTerm';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { ProgressiveReadingDeck } from '../components/ProgressiveReadingReveal';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { DobThreeColumnPicker } from '../components/DobThreeColumnPicker';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { KeepsakeGiftModal, KeepsakeTriggerButton } from '../components/KeepsakeGiftModal';
import { recordAnonymousTrendSignal } from '../lib/anonymousTrends';
import { renderBirthdayShareCard } from '../lib/birthdayCardCanvas';
import celestialObservatoryImg from '../assets/images/birth-chart-zodiac-constellation.jpg';

interface BirthdayPortalProps {
  lang: Language;
  profile: UserProfile;
  onUpdateDob: (dob: string, gender?: GenderOption) => void;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
  onNavigatePortal: (portal: PortalId) => void;
  onSeedLottery: (nums: string[]) => void;
  onJourneyCapture?: (data: JourneyBirthdayData) => void;
}

const GENDER_CHOICES: { id: GenderOption; label: Record<Language, string> }[] = [
  { id: 'female', label: { th: 'หญิง', ja: '女性', ko: '여성', zh: '女性', vi: 'Nữ', hi: 'महिला', es: 'Mujer', en: 'Female' } },
  { id: 'male', label: { th: 'ชาย', ja: '男性', ko: '남성', zh: '男性', vi: 'Nam', hi: 'पुरुष', es: 'Hombre', en: 'Male' } },
  { id: 'other', label: { th: 'อิสระ', ja: '自由', ko: '자유', zh: '自在', vi: 'Tự Do', hi: 'स्वतंत्र', es: 'Libre', en: 'Non-binary' } },
  { id: 'unspecified', label: { th: 'ไม่ระบุ', ja: '未設定', ko: '비공개', zh: '不指定', vi: 'Ẩn', hi: 'अन्य', es: 'Omitir', en: 'Private' } },
];

function reduceToSingleDigit(n: number): number {
  let v = Math.abs(n);
  while (v > 9) {
    v = String(v)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return v || 1;
}

export const BirthdayPortal: React.FC<BirthdayPortalProps> = ({
  lang,
  profile,
  onUpdateDob,
  onSaveReading,
  onConsumeDeepPass,
  onOpenPasses,
  onNavigatePortal,
  onSeedLottery,
  onJourneyCapture,
}) => {
  const copy = UI_COPY[lang];
  const [dobInput, setDobInput] = useState(profile.dob || '1994-05-14');
  const [genderInput, setGenderInput] = useState<GenderOption>(profile.gender || 'unspecified');
  const [dobDrawerOpen, setDobDrawerOpen] = useState<boolean>(() => !profile.dob);
  const [isStageFocused, setIsStageFocused] = useState<boolean>(() => Boolean(profile.dob));
  const [revealNonce, setRevealNonce] = useState(0);
  const [justSavedChronicle, setJustSavedChronicle] = useState(false);
  const [activeChartPanel, setActiveChartPanel] = useState<'all' | 'pillars' | 'allies'>('all');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [birthdayCardUrl, setBirthdayCardUrl] = useState<string | null>(null);
  const [keepsakeOpen, setKeepsakeOpen] = useState(false);

  useEffect(() => {
    if (profile.dob) setDobInput(profile.dob);
    if (profile.gender) setGenderInput(profile.gender);
  }, [profile.dob, profile.gender]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const blueprint = useMemo(() => {
    const astro = computeDobAstrology(dobInput);
    if (!astro) return null;

    const [yStr, mStr, dStr] = dobInput.split('-');
    const year = Number(yStr);
    const month = Number(mStr);
    const day = Number(dStr);

    let arcanaSum = year + month + day;
    while (arcanaSum > 21) {
      arcanaSum = String(arcanaSum)
        .split('')
        .reduce((acc, ch) => acc + Number(ch), 0);
    }
    const guardianCard = TAROT_DECK[arcanaSum % TAROT_DECK.length];

    const alignedCrystal =
      CRYSTALS[(astro.weekday.dayIndex + astro.lifePathNumber) % CRYSTALS.length];

    const currentYear = new Date().getFullYear();
    const personalYear = reduceToSingleDigit(currentYear + month + day);

    const birthLuckyNumbers = Array.from(
      new Set([
        String(day).padStart(2, '0'),
        String(astro.weekday.forceNumber).padStart(2, '0'),
        String(astro.lifePathNumber).padStart(2, '0'),
        guardianCard.luckyNumber,
        String(personalYear * 9).padStart(2, '0'),
      ])
    ).slice(0, 5);

    const supportiveSummary: Record<Language, string> = {
      th: `คุณเกิด${astro.weekday.name.th} (${astro.asianZodiac.name.th} · ${astro.element.th}) ราศี${astro.westernSign.name.th} โดยมีเลขรหัสชีวิต ${astro.lifePathNumber} จุดแข็งที่อบอุ่นของคุณคือ ${astro.weekday.trait.th} และ ${astro.asianZodiac.trait.th} ไพ่ประจำตัวของคุณคือ "${guardianCard.name.th}" คู่กับหิน "${alignedCrystal.name.th}" — ขอให้เชื่อมั่นในจังหวะของตัวเอง เพราะช่วงเวลานี้พลังปีส่วนตัวเลข ${personalYear} กำลังช่วยเปิดทางให้คุณเติบโตอย่างมั่นคง`,
      ja: `あなたは${astro.weekday.name.ja}・${astro.asianZodiac.name.ja}（${astro.element.ja}）・${astro.westernSign.name.ja}、運命数 ${astro.lifePathNumber} の持ち主です。本来の強みは「${astro.weekday.trait.ja}」。守護タロット「${guardianCard.name.ja}」と誕生石「${alignedCrystal.name.ja}」があなたの背中を優しく支えています。パーソナルイヤー ${personalYear} の追い風を信じて、自分の歩幅で前へ進んで大丈夫です。`,
      ko: `당신은 ${astro.weekday.name.ko}, ${astro.asianZodiac.name.ko}(${astro.element.ko}), ${astro.westernSign.name.ko}이며 수비 번호는 ${astro.lifePathNumber}입니다. 타고난 강점은 ${astro.weekday.trait.ko}. 수호 타로 ‘${guardianCard.name.ko}’와 어울리는 원석 ‘${alignedCrystal.name.ko}’가 당신의 기운을 든든히 받쳐주고 있습니다. 개인 연도 수비 ${personalYear}의 흐름 속에서 자신의 속도를 믿고 나아가세요.`,
      zh: `你出生於${astro.weekday.name.zh}，屬${astro.asianZodiac.name.zh}（${astro.element.zh}），太陽星座為${astro.westernSign.name.zh}，生命靈數 ${astro.lifePathNumber}。你與生俱來的溫柔優勢是「${astro.weekday.trait.zh}」。你的守護大阿爾克那為「${guardianCard.name.zh}」，相合開運礦石為「${alignedCrystal.name.zh}」。今年走入個人流年數 ${personalYear}，請安心相信自己的步調，每一步都在為你開展更穩固的祝福。`,
      vi: `Bạn sinh vào ${astro.weekday.name.vi}, tuổi ${astro.asianZodiac.name.vi} (${astro.element.vi}), cung ${astro.westernSign.name.vi} với Con số chủ đạo #${astro.lifePathNumber}. Thế mạnh tự nhiên của bạn là ${astro.weekday.trait.vi} Được nâng đỡ bởi lá bài hộ mệnh "${guardianCard.name.vi}" và viên đá "${alignedCrystal.name.vi}", Năm cá nhân số ${personalYear} khẳng định rằng từng bước đi chân thành sẽ đưa bạn tới bến bình an.`,
      hi: `आपका जन्म ${astro.weekday.name.hi} को ${astro.asianZodiac.name.hi} (${astro.element.hi}) और ${astro.westernSign.name.hi} में हुआ है, तथा आपका भाग्यांक #${astro.lifePathNumber} है। आपकी स्वाभाविक शक्ति है — ${astro.weekday.trait.hi}। आपके रक्षक टैरो कार्ड "${guardianCard.name.hi}" और सहयोगी रत्न "${alignedCrystal.name.hi}" के साथ व्यक्तिगत वर्ष #${personalYear} आपको शांत व स्थिर प्रगति का आशीर्वाद दे रहा है।`,
      es: `Naciste en ${astro.weekday.name.es}, bajo ${astro.asianZodiac.name.es} (${astro.element.es}) y ${astro.westernSign.name.es}, con Sendero de Vida #${astro.lifePathNumber}. Tu fortaleza natural es: ${astro.weekday.trait.es} Acompañado por tu Arcano Guardián (${guardianCard.name.es}) y ${alignedCrystal.name.es}, tu Año Personal #${personalYear} confirma que avanzar con calma y autenticidad abrirá caminos firmes para ti.`,
      en: `Born on a ${astro.weekday.name.en} in the year of the ${astro.asianZodiac.name.en} (${astro.element.en}) under ${astro.westernSign.name.en} with Life Path #${astro.lifePathNumber}, you naturally carry ${astro.weekday.trait.en.toLowerCase()} Supported by your Guardian Arcana (${guardianCard.name.en}) and ${alignedCrystal.name.en}, Personal Year ${personalYear} gently affirms that steady, authentic steps will carry you forward.`,
    };

    return {
      astro,
      guardianCard,
      alignedCrystal,
      personalYear,
      birthLuckyNumbers,
      supportiveSummary,
    };
  }, [dobInput]);

  const spokenText = blueprint
    ? `${blueprint.supportiveSummary[lang]} ${blueprint.astro.weekday.templeHint[lang]}`
    : '';

  const handleSaveBirthProfile = () => {
    onUpdateDob(dobInput, genderInput);
    setJustSavedChronicle(true);
    setDobDrawerOpen(false);
    setIsStageFocused(true);
    setRevealNonce((n) => n + 1);
    playSanctuaryTone('chime', profile.soundFx);
    recordAnonymousTrendSignal({ chamber: 'birthday' });
  };

  useEffect(() => {
    if (!onJourneyCapture || !dobInput) return;
    const chronicle = buildLifeChronicle(
      dobInput,
      genderInput,
      (profile.nickname || profile.name || '').trim(),
      lang
    );
    if (!chronicle) return;
    onJourneyCapture({
      dob: dobInput,
      ageLine: chronicle.ageLine,
      livingDays: chronicle.totalDaysLived,
      fullMoons: chronicle.fullMoonsWitnessed,
      archetypeTitle: chronicle.archetypeTitle,
      chapterLabel: chronicle.chapterLabel,
      weekday: chronicle.astro.weekday.name[lang],
      zodiac: chronicle.astro.westernSign.name[lang],
      element: chronicle.astro.element[lang],
      lifePathNumber: chronicle.astro.lifePathNumber,
    });
  }, [dobInput, genderInput, lang, onJourneyCapture, profile.name, profile.nickname]);

  const activeGenderLabel =
    GENDER_CHOICES.find((opt) => opt.id === genderInput)?.label[lang] ||
    GENDER_CHOICES[GENDER_CHOICES.length - 1].label[lang];

  const handleOpenBirthdayCard = () => {
    if (!blueprint) return;
    try {
      const url = renderBirthdayShareCard({
        dob: dobInput,
        weekdayName: blueprint.astro.weekday.name[lang],
        planetName: blueprint.astro.weekday.planet[lang],
        luckyColor: blueprint.astro.weekday.luckyColor[lang],
        colorHex: blueprint.astro.weekday.colorHex,
        asianZodiacName: blueprint.astro.asianZodiac.name[lang],
        elementName: blueprint.astro.element[lang],
        westernSymbol: blueprint.astro.westernSign.symbol,
        westernSignName: blueprint.astro.westernSign.name[lang],
        dateRange: blueprint.astro.westernSign.dateRange,
        lifePathNumber: blueprint.astro.lifePathNumber,
        personalYear: blueprint.personalYear,
        luckyHours: blueprint.astro.luckyHours,
        guardianCardName: blueprint.guardianCard.name[lang],
        alignedCrystalName: blueprint.alignedCrystal.name[lang],
        crystalColorHex: blueprint.alignedCrystal.colorHex,
        luckyNumbers: blueprint.birthLuckyNumbers,
        summary: blueprint.supportiveSummary[lang],
        templeHint: blueprint.astro.weekday.templeHint[lang],
        lang,
      });
      setBirthdayCardUrl(url);
    } catch {
      // Canvas unavailable
    }
  };

  const handleDownloadBirthdayCard = () => {
    if (!birthdayCardUrl) return;
    const link = document.createElement('a');
    link.href = birthdayCardUrl;
    link.download = `karmakura-birthday-${dobInput}.png`;
    link.click();
  };

  const handleShareBirthdayCard = async () => {
    if (!birthdayCardUrl || !blueprint) return;
    try {
      const res = await fetch(birthdayCardUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-birthday-${dobInput}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${blueprint.astro.westernSign.name[lang]} · ${blueprint.astro.asianZodiac.name[lang]}`,
          text: blueprint.supportiveSummary[lang],
          files: [file],
        });
        return;
      }
    } catch {
      // Fall back to direct PNG download
    }
    handleDownloadBirthdayCard();
  };

  return (
    <>
    <SpellPuffStage
      portalId="birthday"
      lang={lang}
      isCollapsed={isStageFocused}
      breadcrumbText={`${dobInput} · ${activeGenderLabel}`}
      onExpand={() => {
        setIsStageFocused(false);
        setDobDrawerOpen(true);
      }}
      extraBreadcrumbActions={
        blueprint ? (
          <button
            type="button"
            onClick={handleOpenBirthdayCard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B88A3B]/42 bg-[#FBF8F1]/96 dark:bg-[#151826]/95 text-xs font-semibold text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] min-h-[38px] whitespace-nowrap transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
            <span>
              {t(lang, { th: 'การ์ด', ja: 'カード', ko: '카드', zh: '分享卡', vi: 'Thẻ', hi: 'कार्ड', es: 'Tarjeta', en: 'Card' })}
            </span>
          </button>
        ) : undefined
      }
      setupContent={
        <>
          {/* Unified Dark Observatory Header Banner */}
          <PortalHeroBanner
            portal="birthday"
            lang={lang}
            profile={profile}
            imageSrc={celestialObservatoryImg}
          />

          {/* Shared Chamber Prompt Bar directly beneath the hero banner */}
          <ChamberPromptBar
            lang={lang}
            heading={t(lang, {
              th: 'เปิดดูรหัสวันเกิดส่วนใดดี?',
              ja: '誕生日の設計図のどこを見ますか？',
              ko: '생일 설계도의 어떤 부분을 살펴볼까요?',
              zh: '想探索生辰星盤的哪一章？',
              vi: 'Bạn muốn khám phá phần nào của bản đồ ngày sinh?',
              hi: 'अपनी जन्म कुंडली का कौन सा भाग देखना चाहेंगे?',
              es: '¿Qué parte de tu mapa natal deseas explorar?',
              en: 'Which layer of your birth cipher calls to you?',
            })}
            headingIcon={<Calendar className="w-4 h-4 text-[#C9A25E]" />}
            presets={[
              {
                id: 'all',
                label: t(lang, { th: 'ภาพรวมวันเกิดทั้งหมด', ja: '誕生チャート全体', ko: '전체 생일 차트', zh: '完整生辰星盤', vi: 'Toàn bộ bản đồ ngày sinh', hi: 'संपूर्ण जन्म मानचित्र', es: 'Mapa natal completo', en: 'Full Birth Blueprint' }),
                dotHex: '#C9A25E',
              },
              {
                id: 'pillars',
                label: t(lang, { th: '4 เสาหลักและธาตุประจำตัว', ja: '四柱と守護エレメント', ko: '4기둥과 수호 원소', zh: '四柱命盤與本命元素', vi: '4 Trụ & Nguyên Tố', hi: '4 स्तंभ और तत्व', es: 'Cuatro Pilares y Elemento', en: 'Four Pillars & Element' }),
                dotHex: '#818CF8',
              },
              {
                id: 'allies',
                label: t(lang, { th: 'สัญลักษณ์และผู้พิทักษ์ประจำวันเกิด', ja: '守護シンボルとカード', ko: '수호 상징과 아르카나', zh: '守護象徵與本命牌', vi: 'Biểu tượng & Lá bài hộ mệnh', hi: 'रक्षक प्रतीक और अर्काना', es: 'Aliados y Carta Guardiana', en: 'Guardian Allies & Arcana' }),
                dotHex: '#5AC4A8',
              },
              {
                id: 'edit_dob',
                label: t(lang, { th: 'เปลี่ยนวันเดือนปีเกิด', ja: '生年月日を変更する', ko: '생년월일 변경하기', zh: '更改出生日期', vi: 'Đổi ngày tháng năm sinh', hi: 'जन्मतिथि बदलें', es: 'Cambiar fecha de nacimiento', en: 'Edit Date of Birth' }),
                dotHex: '#E08A4B',
              },
              {
                id: 'share_card',
                label: t(lang, { th: 'สร้างการ์ดวันเกิดสำหรับแชร์', ja: 'バースデーカードを作成', ko: '생일 공유 카드 만들기', zh: '生成生辰分享卡', vi: 'Tạo thẻ ngày sinh', hi: 'बर्थडे शेयर कार्ड बनाएँ', es: 'Crear tarjeta natal', en: 'Open Birth Share Card' }),
                dotHex: '#E0687E',
              },
            ] as ChamberPromptPreset[]}
            activePresetId={dobDrawerOpen ? 'edit_dob' : activeChartPanel}
            onSelectPreset={(preset) => {
              if (preset.id === 'all' || preset.id === 'pillars' || preset.id === 'allies') {
                setActiveChartPanel(preset.id);
              } else if (preset.id === 'edit_dob') {
                setDobDrawerOpen(true);
              } else if (preset.id === 'share_card' && blueprint) {
                handleOpenBirthdayCard();
              }
            }}
            onSubmitText={(text) => {
              const iso = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
              if (iso) {
                setDobInput(iso[1]);
                onUpdateDob(iso[1], genderInput);
                setJustSavedChronicle(true);
                return;
              }
              const lower = text.toLowerCase();
              if (lower.includes('pillar') || lower.includes('4')) {
                setActiveChartPanel('pillars');
              } else if (lower.includes('all') || lower.includes('full')) {
                setActiveChartPanel('all');
              } else if (lower.includes('guard') || lower.includes('ally') || lower.includes('symbol')) {
                setActiveChartPanel('allies');
              } else if (lower.includes('card') || lower.includes('share')) {
                if (blueprint) handleOpenBirthdayCard();
              } else {
                setDobDrawerOpen(true);
              }
            }}
            presetButtonLabel={t(lang, {
              th: 'มุมมอง',
              ja: 'セクション',
              ko: '섹션',
              zh: '章節',
              vi: 'Mục xem',
              hi: 'अनुभाग',
              es: 'Capas',
              en: 'Layers',
            })}
            className="mb-3"
          />

      {/* Unified Quiet Inline DOB + Panel Control Bar */}
      <div className="rounded-xl bg-[#16120F]/86 backdrop-blur-xl border border-[#C9A25E]/22 overflow-hidden">
        <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[#4E5366] dark:text-[#C5BEB2] min-w-0">
            <span className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold text-[#181A22] dark:text-[#F5EFE6]">
              <Calendar className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A] shrink-0" />
              {dobInput}
            </span>
            <span aria-hidden="true" className="opacity-35">·</span>
            <span className="whitespace-normal leading-snug">{activeGenderLabel}</span>
            {justSavedChronicle && (
              <Check className="w-3.5 h-3.5 text-[#14532D] dark:text-[#86B8A8] shrink-0" />
            )}
            <button
              type="button"
              onClick={() => setDobDrawerOpen((prev) => !prev)}
              aria-expanded={dobDrawerOpen}
              aria-label={t(lang, { th: 'แก้ไขวันเกิด', ja: '生年月日を変更', ko: '생일 수정', zh: '編輯生日', vi: 'Sửa Ngày Sinh', hi: 'जन्मतिथि बदलें', es: 'Editar Fecha', en: 'Edit DOB' })}
              className="inline-flex items-center gap-1 px-2 h-7 rounded-lg text-[11px] font-semibold text-[#8A6D3B] dark:text-[#D4AF6A] hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
            >
              <SlidersHorizontal className="w-3 h-3" />
              {dobDrawerOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {blueprint && (
            <div
              role="tablist"
              aria-label="Birth chart panels"
              className="inline-flex flex-nowrap items-center p-0.5 rounded-lg bg-black/[0.04] dark:bg-white/[0.05] border border-black/8 dark:border-white/10 overflow-x-auto no-scrollbar max-w-full"
            >
              {(
                [
                  {
                    id: 'all',
                    label: t(lang, { th: 'ทั้งหมด', ja: '全体', ko: '전체', zh: '完整', vi: 'Tất cả', hi: 'पूर्ण', es: 'Todo', en: 'All' }),
                  },
                  {
                    id: 'pillars',
                    label: t(lang, { th: '4 เสาหลัก', ja: '4柱', ko: '4기둥', zh: '四柱', vi: '4 Trụ', hi: '4 स्तंभ', es: 'Pilares', en: 'Pillars' }),
                  },
                  {
                    id: 'allies',
                    label: t(lang, { th: 'สัญลักษณ์', ja: '守護', ko: '수호', zh: '守護', vi: 'Biểu tượng', hi: 'प्रतीक', es: 'Aliados', en: 'Allies' }),
                  },
                ] as const
              ).map((tab) => {
                const selected = activeChartPanel === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveChartPanel(tab.id)}
                    className={`relative px-2.5 h-7 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-[#181A22] text-[#FAF6EE] dark:bg-[#D4AF6A] dark:text-[#0E111D]'
                        : 'text-[#52576B] dark:text-[#A39D90] hover:text-[#141210] dark:hover:text-[#FAF6EE]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <AnimatePresence initial={false}>
          {dobDrawerOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-hidden border-t border-black/8 dark:border-white/10"
            >
              <div className="p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-3 bg-[#FAF7F2]/60 dark:bg-[#0C0F1A]/80">
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-2.5 w-full min-w-0">
                  <div className="w-full sm:w-[270px] max-w-full min-w-0">
                    <DobThreeColumnPicker
                      idPrefix="birthday-hub-dob"
                      value={dobInput}
                      lang={lang}
                      onChange={(nextDob) => {
                        setDobInput(nextDob);
                        setIsSaved(false);
                        setIsDeepUnlocked(false);
                        setJustSavedChronicle(false);
                      }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    {GENDER_CHOICES.map((opt) => {
                      const active = genderInput === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setGenderInput(opt.id);
                            setJustSavedChronicle(false);
                          }}
                          className={`px-2.5 h-9 text-xs font-semibold rounded-lg border transition-colors ${
                            active
                              ? 'bg-[#D4AF6A]/20 text-[#7A5413] dark:text-[#F5DFA9] border-[#D4AF6A]/60'
                              : 'border-black/10 dark:border-white/10 bg-transparent text-[#4E5366] dark:text-[#A39D90] hover:border-[#D4AF6A]/45'
                          }`}
                        >
                          {opt.label[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveBirthProfile}
                  className="inline-flex items-center justify-center gap-1.5 px-4 h-9 text-xs font-semibold rounded-lg bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] transition-colors whitespace-normal leading-snug shrink-0"
                >
                  {justSavedChronicle ? <Check className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>{copy.save}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
        </>
      }
      stageContent={
        isStageFocused && blueprint ? (
          <ChamberRevealStage
            revealKey={`birthday-${dobInput}-${revealNonce}`}
            variant="birthday"
            accentHex="#6366F1"
            lang={lang}
            heroVisual={
              <div className="relative flex flex-col items-center justify-center">
                <div
                  className="w-44 h-44 sm:w-52 sm:h-52 rounded-full flex flex-col items-center justify-center text-center p-4 border-2 border-[#818CF8]/60 bg-[#0D1024] text-[#F8F5EE] shadow-2xl"
                  style={{
                    boxShadow:
                      '0 0 44px rgba(99,102,241,0.42), inset 0 0 28px rgba(212,175,106,0.22)',
                  }}
                >
                  <span className="text-4xl sm:text-5xl leading-none text-[#F2D590]">
                    {blueprint.astro.westernSign.symbol}
                  </span>
                  <div className="mt-2 font-display text-lg sm:text-xl font-semibold text-white leading-tight">
                    {blueprint.astro.westernSign.name[lang]}
                  </div>
                  <div className="mt-1 text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#A5B4FC]">
                    LP #{blueprint.astro.lifePathNumber} · PY #{blueprint.personalYear}
                  </div>
                  <div className="mt-1 text-[11px] text-[#D4AF6A]">
                    {blueprint.astro.asianZodiac.name[lang]}
                  </div>
                </div>
              </div>
            }
            dockedVisual={
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border border-[#6366F1]/40 bg-[#6366F1]/10 dark:bg-[#14172E]">
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-lg bg-[#0D1024] text-[#F2D590] border border-[#818CF8]/50 shrink-0">
                  {blueprint.astro.westernSign.symbol}
                </span>
                <div className="min-w-0 text-left">
                  <div className="text-xs font-semibold text-[#181A22] dark:text-[#F8F5EE] leading-snug">
                    {blueprint.astro.westernSign.name[lang]} · {blueprint.astro.asianZodiac.name[lang]}
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[#4F46E5] dark:text-[#A5B4FC]">
                    LP #{blueprint.astro.lifePathNumber} · PY #{blueprint.personalYear}
                  </div>
                </div>
              </div>
            }
            eyebrow={`${dobInput} · ${blueprint.astro.weekday.name[lang]} · ${blueprint.astro.element[lang]}`}
            title={`${blueprint.astro.westernSign.symbol} ${blueprint.astro.westernSign.name[lang]} · ${blueprint.astro.asianZodiac.name[lang]}`}
            subtitle={`${blueprint.astro.weekday.planet[lang]} · ${blueprint.guardianCard.name[lang]} · ${blueprint.alignedCrystal.name[lang]}`}
            narrativeText={`${blueprint.supportiveSummary[lang]} ${blueprint.astro.weekday.templeHint[lang]} ${blueprint.astro.asianZodiac.harmony[lang]}`}
            onSpeechChange={setIsSpeaking}
            footerActions={
              <>
                <button
                  type="button"
                  onClick={handleOpenBirthdayCard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/10 text-[#6F511A] dark:text-[#F2D590] hover:bg-[#D4AF6A]/20 min-h-[38px] transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t(lang, { th: 'การ์ด 9:16', ja: 'カード', ko: '카드', zh: '分享卡', vi: 'Thẻ 9:16', hi: 'कार्ड', es: 'Tarjeta', en: '9:16 Card' })}
                  </span>
                </button>
                <KeepsakeTriggerButton
                  lang={lang}
                  variant="icon-pill"
                  onClick={() => setKeepsakeOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => {
                    onSaveReading({
                      portal: 'birthday',
                      title: `${dobInput} · ${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`,
                      summary: blueprint.supportiveSummary[lang],
                      hint: blueprint.astro.weekday.templeHint[lang],
                      numbers: blueprint.birthLuckyNumbers,
                      isDeep: isDeepUnlocked,
                    });
                    setIsSaved(true);
                  }}
                  disabled={isSaved}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border min-h-[38px] transition-colors ${
                    isSaved
                      ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'border-black/12 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.04] text-[#1D1B18] dark:text-[#F3ECE0] hover:border-[#6366F1]/55'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{isSaved ? copy.saved : copy.save}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSeedLottery(blueprint.birthLuckyNumbers)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-[#6366F1]/35 bg-[#6366F1]/10 text-[#3730A3] dark:text-[#C7D2FE] hover:bg-[#6366F1]/20 min-h-[38px] transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-mono-tabular">{blueprint.birthLuckyNumbers.slice(0, 3).join('·')}</span>
                </button>
              </>
            }
            drawerTitle={t(lang, {
              th: '4 เสาหลัก & พันธมิตรดวงเกิด',
              ja: '4柱・守護シンボルの詳細',
              ko: '4기둥 · 수호 상징 상세',
              zh: '四柱星盤與守護詳解',
              vi: '4 Trụ & Biểu Tượng Hộ Mệnh',
              hi: '4 स्तंभ व रक्षक विवरण',
              es: '4 Pilares y Aliados Natales',
              en: '4 Pillars & Natal Allies',
            })}
            drawerContent={
              <div className="space-y-5">
                <GoldenLifeChronicle
                  dob={dobInput}
                  gender={genderInput}
                  name={profile.nickname || profile.name}
                  lang={lang}
                  variant="hero"
                  autoSpeak={false}
                  celebrate={justSavedChronicle}
                />

                <div className="grid grid-cols-1 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] space-y-1">
                    <div className="text-xs text-stone-500 dark:text-stone-400">
                      <MysticTerm termId="birth_weekday" lang={lang}>
                        {blueprint.astro.weekday.name[lang]}
                      </MysticTerm>
                    </div>
                    <div className="font-display text-base font-bold text-stone-900 dark:text-stone-50">
                      {blueprint.astro.weekday.planet[lang]}
                    </div>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {blueprint.astro.weekday.luckyColor[lang]} · {blueprint.astro.weekday.luckyDirection[lang]} · {blueprint.astro.weekday.templeHint[lang]}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] space-y-1">
                    <div className="text-xs text-stone-500 dark:text-stone-400">
                      <MysticTerm termId="five_elements" lang={lang}>
                        {blueprint.astro.asianZodiac.name[lang]} · {blueprint.astro.element[lang]}
                      </MysticTerm>
                    </div>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {blueprint.astro.asianZodiac.harmony[lang]}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] space-y-1">
                    <div className="text-xs text-stone-500 dark:text-stone-400">
                      <MysticTerm termId="sun_sign" lang={lang}>
                        {blueprint.astro.westernSign.symbol} {blueprint.astro.westernSign.name[lang]}
                      </MysticTerm>
                    </div>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {blueprint.astro.westernSign.dateRange} · {blueprint.astro.westernSign.advice[lang]}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] space-y-1">
                    <div className="text-xs font-mono-tabular font-semibold text-[#1E3A8A] dark:text-[#F0CF85]">
                      #{blueprint.astro.lifePathNumber} · {blueprint.astro.luckyHours}
                    </div>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {blueprint.astro.weekday.dailyGuidance[lang]}
                    </p>
                  </div>
                </div>

                {/* Guardian Allies */}
                <div className="grid grid-cols-1 gap-3">
                  <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-semibold text-stone-900 dark:text-stone-50">
                        {blueprint.guardianCard.numeral} · {blueprint.guardianCard.name[lang]}
                      </span>
                      <SacredGeometryFigure
                        variant={blueprint.guardianCard.element}
                        className="w-7 h-7 text-[#1E3A8A] dark:text-[#C6A052] shrink-0"
                      />
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      {blueprint.guardianCard.actionHint[lang]}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigatePortal('tarot')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] dark:text-[#E5C878] hover:underline"
                    >
                      <span>{t(lang, { th: 'ไปที่ห้องไพ่ทาโรต์', ja: 'タロットへ', ko: '타로 열기', zh: '前往塔羅', vi: 'Mở Tarot', hi: 'टैरो खोलें', es: 'Ir a Tarot', en: 'Open Tarot' })}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-semibold text-stone-900 dark:text-stone-50">
                        {blueprint.alignedCrystal.name[lang]}
                      </span>
                      <span
                        className="w-6 h-6 rounded-full border border-stone-300 dark:border-stone-700 shrink-0"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${blueprint.alignedCrystal.accentHex}, ${blueprint.alignedCrystal.colorHex})`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      {blueprint.alignedCrystal.coreMessage[lang]}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigatePortal('crystal')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] dark:text-[#E5C878] hover:underline"
                    >
                      <span>{t(lang, { th: 'ไปที่ห้องคริสตัล', ja: 'クリスタルへ', ko: '크리스탈 열기', zh: '前往水晶', vi: 'Mở Đá Quý', hi: 'क्रिस्टल खोलें', es: 'Ir a Cristales', en: 'Open Crystals' })}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isDeepUnlocked && (
                  <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="text-xs font-semibold text-[#1E3A8A] dark:text-[#E5C878]">
                      {copy.deepInsightUnlocked}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      {buildDeepDobSynthesis(dobInput, lang, blueprint.guardianCard.name[lang])}
                    </p>
                  </div>
                )}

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
                      speakText(spokenText, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
                    }
                  }}
                  onSave={() => {
                    onSaveReading({
                      portal: 'birthday',
                      title: `${dobInput} · ${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`,
                      summary: blueprint.supportiveSummary[lang],
                      hint: blueprint.astro.weekday.templeHint[lang],
                      numbers: blueprint.birthLuckyNumbers,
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
                  moduleId="birthday"
                  lang={lang}
                  readingTitle={`${dobInput} · ${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`}
                  readingSummary={blueprint.supportiveSummary[lang]}
                  readingHighlight={`${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`}
                  numbers={blueprint.birthLuckyNumbers}
                />
              </div>
            }
          />
        ) : (
        <div className="space-y-4 sm:space-y-5">
          {/* ILLUMINATED GOLDEN-STROKE LIFE CHRONICLE BANNER & EMOTIONAL STORY */}
          {blueprint && (
        <GoldenLifeChronicle
          dob={dobInput}
          gender={genderInput}
          name={profile.nickname || profile.name}
          lang={lang}
          variant="hero"
          autoSpeak={false}
          celebrate={justSavedChronicle}
        />
      )}

      <AnimatePresence initial={false}>
        {blueprint && (
          <motion.div
            key={`${dobInput}-${activeChartPanel}`}
            initial={{ opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.99 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            {/* Empowering All-Sources Supportive Overview & 4 Natal Pillars Card */}
            {(activeChartPanel === 'all' || activeChartPanel === 'pillars') && (
              <div
                data-reading-anchor="true"
                className="p-5 sm:p-8 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 space-y-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-[#86B8A8]">
                      <HeartHandshake className="w-4 h-4 shrink-0" />
                      <span>
                        {t(lang, {
                          th: 'แผนที่พลังใจและจุดแข็งประจำวันเกิดของคุณ',
                          ja: '生年月日が示すあなたの強みと応援メッセージ',
                          ko: '생년월일이 전하는 당신만의 강점과 응원 리포트',
                          zh: '你的出生天賦總覽與溫柔指引',
                          vi: 'Bản Đồ Thế Mạnh & Nâng Đỡ Theo Ngày Sinh',
                          hi: 'आपकी जन्म-शक्ति और संबल मार्गदर्शिका',
                          es: 'Tus Fortalezas Natales y Guía de Apoyo',
                          en: 'Your Unified Birthday Strengths & Supportive Guide',
                        })}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-display font-semibold text-stone-900 dark:text-stone-50">
                      {blueprint.astro.weekday.name[lang]} · {blueprint.astro.asianZodiac.name[lang]} ·{' '}
                      {blueprint.astro.westernSign.symbol} {blueprint.astro.westernSign.name[lang]}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono-tabular font-semibold text-stone-700 dark:text-stone-200">
                    <MysticTerm termId="life_path" lang={lang}>
                      {t(lang, {
                        th: `เลขเส้นทางชีวิต #${blueprint.astro.lifePathNumber}`,
                        ja: `ライフパス #${blueprint.astro.lifePathNumber}`,
                        ko: `인생 수 #${blueprint.astro.lifePathNumber}`,
                        zh: `生命靈數 #${blueprint.astro.lifePathNumber}`,
                        vi: `Số Chủ Đạo #${blueprint.astro.lifePathNumber}`,
                        hi: `जीवन पथ #${blueprint.astro.lifePathNumber}`,
                        es: `Camino de Vida #${blueprint.astro.lifePathNumber}`,
                        en: `Life Path #${blueprint.astro.lifePathNumber}`,
                      })}
                    </MysticTerm>
                    <span aria-hidden="true">·</span>
                    <MysticTerm termId="personal_year" lang={lang}>
                      {t(lang, {
                        th: `ปีจร #${blueprint.personalYear}`,
                        ja: `個人年数 #${blueprint.personalYear}`,
                        ko: `올해 운수 #${blueprint.personalYear}`,
                        zh: `流年數 #${blueprint.personalYear}`,
                        vi: `Năm Cá Nhân #${blueprint.personalYear}`,
                        hi: `व्यक्तिगत वर्ष #${blueprint.personalYear}`,
                        es: `Año Personal #${blueprint.personalYear}`,
                        en: `Personal Year #${blueprint.personalYear}`,
                      })}
                    </MysticTerm>
                  </div>
                </div>

                <div className="text-base leading-relaxed text-slate-800 dark:text-slate-100 max-w-prose">
                  <TypewriterText
                    key={`${dobInput}-${lang}`}
                    text={blueprint.supportiveSummary[lang]}
                    lang={lang}
                    speedMs={44}
                    autoSpeak={false}
                    steadySlow
                    onSpeechChange={setIsSpeaking}
                  />
                </div>

                {/* Four Core Astrological Pillars: Step-by-Step Cards on Mobile, 4-Column Grid on Desktop */}
                <div className="pt-5 border-t border-stone-200 dark:border-stone-800">
                  <ProgressiveReadingDeck
                    lang={lang}
                    resetKey={dobInput}
                    desktopGridClass="md:grid-cols-2 lg:grid-cols-4"
                    items={[
                      {
                        id: 'weekday',
                        label: t(lang, {
                          th: '1. โหราศาสตร์วันเกิดไทย',
                          ja: '1. タイ曜日占星術',
                          ko: '1. 태국 요일성',
                          zh: '1. 泰國星期守護星',
                          vi: '1. Chiêm Tinh Ngày Sinh',
                          hi: '1. जन्म वार व ग्रह',
                          es: '1. Día y Planeta',
                          en: '1. Thai Weekday',
                        }),
                        content: (
                          <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] space-y-1.5 h-full">
                            <div className="text-xs text-stone-600 dark:text-stone-300">
                              <MysticTerm termId="birth_weekday" lang={lang}>
                                {t(lang, {
                                  th: '1. โหราศาสตร์วันเกิดไทย',
                                  ja: '1. タイ曜日占星術',
                                  ko: '1. 태국 요일성',
                                  zh: '1. 泰國星期守護星',
                                  vi: '1. Chiêm Tinh Ngày Sinh',
                                  hi: '1. जन्म वार व ग्रह',
                                  es: '1. Día y Planeta',
                                  en: '1. Thai Weekday',
                                })}
                              </MysticTerm>
                            </div>
                            <div className="font-display text-lg font-bold text-stone-900 dark:text-stone-50">
                              {blueprint.astro.weekday.planet[lang]}
                            </div>
                            <div className="flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-stone-200">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-stone-300 dark:border-stone-600 shrink-0"
                                style={{ backgroundColor: blueprint.astro.weekday.colorHex }}
                                aria-hidden="true"
                              />
                              <span className="whitespace-normal leading-snug">{blueprint.astro.weekday.luckyColor[lang]}</span>
                            </div>
                            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed pt-1">
                              {blueprint.astro.weekday.luckyDirection[lang]} · {blueprint.astro.weekday.templeHint[lang]}
                            </p>
                          </div>
                        ),
                      },
                      {
                        id: 'asian_zodiac',
                        label: t(lang, {
                          th: '2. ปีนักษัตรและ 5 ธาตุ',
                          ja: '2. 東洋十二支・五行',
                          ko: '2. 동양 띠 · 오행',
                          zh: '2. 生肖與五行',
                          vi: '2. Con Giáp & Ngũ Hành',
                          hi: '2. पूर्वी राशि व पंचतत्व',
                          es: '2. Zodíaco y Elementos',
                          en: '2. Asian Zodiac & Elements',
                        }),
                        content: (
                          <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] space-y-1.5 h-full">
                            <div className="text-xs text-stone-600 dark:text-stone-300">
                              <MysticTerm
                                termId={blueprint.astro.asianZodiac.index === 11 ? 'year_of_boar' : 'five_elements'}
                                lang={lang}
                              >
                                {t(lang, {
                                  th: '2. ปีนักษัตรและ 5 ธาตุ',
                                  ja: '2. 東洋十二支・五行',
                                  ko: '2. 동양 띠 · 오행',
                                  zh: '2. 生肖與五行',
                                  vi: '2. Con Giáp & Ngũ Hành',
                                  hi: '2. पूर्वी राशि व पंचतत्व',
                                  es: '2. Zodíaco y Elementos',
                                  en: '2. Asian Zodiac & Elements',
                                })}
                              </MysticTerm>
                            </div>
                            <div className="font-display text-lg font-bold text-stone-900 dark:text-stone-50">
                              {blueprint.astro.asianZodiac.name[lang]}
                            </div>
                            <div className="text-xs font-semibold text-[#1E3A8A] dark:text-[#F0CF85]">
                              {blueprint.astro.element[lang]}
                            </div>
                            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed pt-1">
                              {blueprint.astro.asianZodiac.harmony[lang]}
                            </p>
                          </div>
                        ),
                      },
                      {
                        id: 'sun_sign',
                        label: t(lang, {
                          th: '3. ราศีสุริยคติ',
                          ja: '3. 西洋太陽星座',
                          ko: '3. 태양 별자리',
                          zh: '3. 太陽星座',
                          vi: '3. Cung Hoàng Đạo',
                          hi: '3. सूर्य राशि',
                          es: '3. Signo Solar',
                          en: '3. Sun Sign',
                        }),
                        content: (
                          <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] space-y-1.5 h-full">
                            <div className="text-xs text-stone-600 dark:text-stone-300">
                              <MysticTerm termId="sun_sign" lang={lang}>
                                {t(lang, {
                                  th: '3. ราศีสุริยคติ',
                                  ja: '3. 西洋太陽星座',
                                  ko: '3. 태양 별자리',
                                  zh: '3. 太陽星座',
                                  vi: '3. Cung Hoàng Đạo',
                                  hi: '3. सूर्य राशि',
                                  es: '3. Signo Solar',
                                  en: '3. Sun Sign',
                                })}
                              </MysticTerm>
                            </div>
                            <div className="font-display text-lg font-bold text-stone-900 dark:text-stone-50">
                              {blueprint.astro.westernSign.symbol} {blueprint.astro.westernSign.name[lang]}
                            </div>
                            <div className="text-xs font-medium text-stone-600 dark:text-stone-300">
                              {blueprint.astro.westernSign.dateRange} · {blueprint.astro.westernSign.element[lang]}
                            </div>
                            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed pt-1">
                              {blueprint.astro.westernSign.advice[lang]}
                            </p>
                          </div>
                        ),
                      },
                      {
                        id: 'life_path',
                        label: t(lang, {
                          th: '4. รหัสชีวิตและเวลาทอง',
                          ja: '4. 運命数・好機時間',
                          ko: '4. 수비 · 길한 시간',
                          zh: '4. 生命靈數與吉時',
                          vi: '4. Số Chủ Đạo & Giờ Tốt',
                          hi: '4. भाग्यांक व शुभ समय',
                          es: '4. Sendero y Horas',
                          en: '4. Life Path & Hours',
                        }),
                        content: (
                          <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] space-y-1.5 h-full">
                            <div className="text-xs text-stone-600 dark:text-stone-300">
                              <MysticTerm termId="life_path" lang={lang}>
                                {t(lang, {
                                  th: '4. รหัสชีวิตและเวลาทอง',
                                  ja: '4. 運命数・好機時間',
                                  ko: '4. 수비 · 길한 시간',
                                  zh: '4. 生命靈數與吉時',
                                  vi: '4. Số Chủ Đạo & Giờ Tốt',
                                  hi: '4. भाग्यांक व शुभ समय',
                                  es: '4. Sendero y Horas',
                                  en: '4. Life Path & Hours',
                                })}
                              </MysticTerm>
                            </div>
                            <div className="font-mono-tabular text-lg font-bold text-[#1E3A8A] dark:text-[#F0CF85]">
                              #{blueprint.astro.lifePathNumber} · {blueprint.astro.luckyHours}
                            </div>
                            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed pt-1">
                              {blueprint.astro.weekday.dailyGuidance[lang]}
                            </p>
                          </div>
                        ),
                      },
                    ]}
                  />
                </div>

                <AnimatePresence initial={false}>
                  {isDeepUnlocked && (
                    <motion.div
                      key="birthday-deep-layer"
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
                          {buildDeepDobSynthesis(dobInput, lang, blueprint.guardianCard.name[lang])}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleOpenBirthdayCard}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#D4AF6A]/45 bg-[#D4AF6A]/10 text-[#6F511A] dark:text-[#F2D590] hover:bg-[#D4AF6A]/18 transition-colors min-h-[42px]"
                  >
                    <Share2 className="w-4 h-4 shrink-0" />
                    <span>
                      {t(lang, {
                        th: 'แชร์การ์ดดวงวันเกิด (9:16)',
                        ja: '誕生星座カードをシェア (9:16)',
                        ko: '탄생 별자리 카드 공유 (9:16)',
                        zh: '分享出生星盤卡 (9:16)',
                        vi: 'Chia sẻ thẻ ngày sinh (9:16)',
                        hi: 'जन्म कुंडली कार्ड शेयर करें (9:16)',
                        es: 'Compartir tarjeta natal (9:16)',
                        en: 'Share 9:16 Constellation Card',
                      })}
                    </span>
                  </button>
                  <KeepsakeTriggerButton lang={lang} onClick={() => setKeepsakeOpen(true)} />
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
                      speakText(spokenText, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
                    }
                  }}
                  onSave={() => {
                    onSaveReading({
                      portal: 'birthday',
                      title: `${dobInput} · ${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`,
                      summary: blueprint.supportiveSummary[lang],
                      hint: blueprint.astro.weekday.templeHint[lang],
                      numbers: blueprint.birthLuckyNumbers,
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
                  moduleId="birthday"
                  lang={lang}
                  readingTitle={`${dobInput} · ${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`}
                  readingSummary={blueprint.supportiveSummary[lang]}
                  readingHighlight={`${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`}
                  numbers={blueprint.birthLuckyNumbers}
                />
              </div>
            )}

            {/* Centralized Cross-Portal Supportive Cards (Tarot · Crystal · Lucky Numbers) */}
            {(activeChartPanel === 'all' || activeChartPanel === 'allies') && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Guardian Tarot Card */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="p-6 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs font-mono-tabular text-stone-600 dark:text-stone-300">
                        <MysticTerm termId="major_arcana" lang={lang}>
                          {t(lang, {
                            th: 'ไพ่ประจำใจ',
                            ja: '守護カード',
                            ko: '수호 카드',
                            zh: '守護塔羅',
                            vi: 'Lá bài hộ mệnh',
                            hi: 'रक्षक कार्ड',
                            es: 'Carta guardiana',
                            en: 'Guardian Arcana',
                          })}
                        </MysticTerm>{' '}
                        · {blueprint.guardianCard.numeral}
                      </div>
                      <SacredGeometryFigure
                        variant={blueprint.guardianCard.element}
                        className="w-9 h-9 text-[#1E3A8A] dark:text-[#C6A052] shrink-0"
                      />
                    </div>
                    <h3 className="text-xl font-display font-semibold text-stone-900 dark:text-stone-50">
                      {blueprint.guardianCard.name[lang]}
                    </h3>
                    <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                      {blueprint.guardianCard.actionHint[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigatePortal('tarot')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878] hover:underline underline-offset-4 self-start min-h-[36px]"
                  >
                    <span>
                      {t(lang, {
                        th: 'เปิดไพ่ขยายคำทำนาย',
                        ja: 'タロットで詳しく見る',
                        ko: '타로 포털에서 더 보기',
                        zh: '前往塔羅殿堂深入抽牌',
                        vi: 'Khám Phá Thêm Tại Cổng Tarot',
                        hi: 'टैरो पोर्टल में विस्तार से देखें',
                        es: 'Explorar en el Portal de Tarot',
                        en: 'Explore in Tarot Portal',
                      })}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>

                {/* Aligned Crystal Stone */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, delay: 0.13, ease: [0.22, 1, 0.36, 1] }}
                  className="p-6 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs font-mono-tabular text-stone-500 dark:text-stone-400">
                        {t(lang, {
                          th: 'หินพลังประจำวันเกิด',
                          ja: '共鳴クリスタル',
                          ko: '탄생 원석',
                          zh: '相合開運水晶',
                          vi: 'Đá Hộ Mệnh',
                          hi: 'सहयोगी रत्न',
                          es: 'Cristal Natal',
                          en: 'Aligned Crystal',
                        })}
                      </div>
                      <span
                        className="w-8 h-8 rounded-full border border-stone-300 dark:border-stone-700 shrink-0"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${blueprint.alignedCrystal.accentHex}, ${blueprint.alignedCrystal.colorHex})`,
                        }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="text-xl font-display font-semibold text-stone-900 dark:text-stone-50">
                      {blueprint.alignedCrystal.name[lang]}
                    </h3>
                    <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                      {blueprint.alignedCrystal.coreMessage[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigatePortal('crystal')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878] hover:underline underline-offset-4 self-start min-h-[36px]"
                  >
                    <span>
                      {t(lang, {
                        th: 'เสี่ยงทายหินเพิ่มเติม',
                        ja: 'クリスタル鑑定を開く',
                        ko: '크리스탈 리딩 열기',
                        zh: '前往開運水晶殿堂',
                        vi: 'Khám Phá Cổng Đá Phong Thủy',
                        hi: 'रत्न पोर्टल में और जानें',
                        es: 'Explorar en el Portal de Cristales',
                        en: 'Explore in Crystal Portal',
                      })}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>

                {/* Birth Lucky Number Harmony */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="p-6 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs font-mono-tabular text-stone-500 dark:text-stone-400">
                        {t(lang, {
                          th: 'เลขสมดุลประจำตัว',
                          ja: '調和ナンバー',
                          ko: '조화의 숫자',
                          zh: '本命和諧數',
                          vi: 'Con Số Hài Hòa',
                          hi: 'शुभ अंक',
                          es: 'Números Armónicos',
                          en: 'Harmony Numbers',
                        })}
                      </div>
                      <Sparkles className="w-5 h-5 text-[#1E3A8A] dark:text-[#C6A052] shrink-0" />
                    </div>
                    <h3 className="text-xl font-display font-semibold text-stone-900 dark:text-stone-50">
                      {copy.luckyNumbers}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {blueprint.birthLuckyNumbers.map((num, idx) => (
                        <motion.span
                          key={num}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.28, delay: 0.22 + idx * 0.05 }}
                          className="w-10 h-10 rounded-full font-mono-tabular text-sm font-semibold flex items-center justify-center bg-[#F7F4EE] dark:bg-[#141311] border border-stone-300 dark:border-stone-700 text-[#1E3A8A] dark:text-[#E5C878]"
                        >
                          {num}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSeedLottery(blueprint.birthLuckyNumbers)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878] hover:underline underline-offset-4 self-start min-h-[36px]"
                  >
                    <span>{copy.tryInLottery}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
        </div>
        )
      }
    />

    {birthdayCardUrl && blueprint && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Birth Constellation Share Card"
        onClick={() => setBirthdayCardUrl(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm rounded-2xl bg-[#121522] border border-[#D4AF6A]/45 p-4 shadow-2xl space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#F6EFE2]">
              {t(lang, {
                th: 'การ์ดดาวประจำวันเกิด (9:16)',
                ja: '誕生星座カード（9:16）',
                ko: '탄생 별자리 카드 (9:16)',
                zh: '出生星盤卡（9:16）',
                vi: 'Thẻ ngày sinh (9:16)',
                hi: 'जन्म कार्ड (9:16)',
                es: 'Tarjeta natal (9:16)',
                en: 'Constellation Card (9:16)',
              })}
            </span>
            <button
              type="button"
              onClick={() => setBirthdayCardUrl(null)}
              aria-label="Close birthday card"
              className="p-1.5 rounded-lg text-[#B5AEA1] hover:bg-white/10 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#090B12] max-h-[65dvh] flex items-center justify-center">
            <img
              src={birthdayCardUrl}
              alt={`${blueprint.astro.westernSign.name[lang]} constellation card`}
              className="w-full h-auto max-h-[65dvh] object-contain"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadBirthdayCard}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10 min-h-[42px]"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, { th: 'ดาวน์โหลด PNG', ja: 'PNG保存', ko: 'PNG 저장', zh: '下載 PNG', vi: 'Tải PNG', hi: 'PNG सहेजें', es: 'Descargar', en: 'Download PNG' })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleShareBirthdayCard()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] min-h-[42px]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, { th: 'แชร์สตอรี่', ja: 'シェア', ko: '공유하기', zh: '分享限動', vi: 'Chia sẻ', hi: 'शेयर करें', es: 'Compartir', en: 'Share Story' })}
              </span>
            </button>
          </div>
        </div>
      </div>
    )}

    {blueprint && (
      <KeepsakeGiftModal
        open={keepsakeOpen}
        onClose={() => setKeepsakeOpen(false)}
        lang={lang}
        profile={profile}
        seed={{
          chamber: 'birthday',
          chamberLabel: t(lang, {
            th: 'แผนที่ดวงวันเกิด',
            ja: 'バースデー星図',
            ko: '생일 별자리 설계도',
            zh: '生辰星盤密碼',
            vi: 'Bản Đồ Ngày Sinh',
            hi: 'जन्म कुंडली मानचित्र',
            es: 'Mapa Natal',
            en: 'Birthday Cipher',
          }),
          headline: `${blueprint.astro.westernSign.name[lang]} · ${blueprint.astro.asianZodiac.name[lang]}`,
          subtitle: `${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`,
          excerpt: blueprint.supportiveSummary[lang],
          guidance: blueprint.astro.weekday.templeHint[lang],
          accentHex: blueprint.astro.weekday.colorHex || '#C9A25E',
        }}
      />
    )}
    </>
  );
};
