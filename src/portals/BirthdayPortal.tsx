import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  Download,
  HeartHandshake,
  Layers,
  Loader2,
  RefreshCw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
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
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';
import {
  AiRequestError,
  CustomCipherReadingResponse,
  requestCustomCipherReading,
} from '../lib/karmakuraAiClient';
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
  const { theme } = useSanctuaryTheme();
  const isLight = theme.isLight;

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

  const [cipherPrompt, setCipherPrompt] = useState('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [aiReading, setAiReading] = useState<CustomCipherReadingResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);

  const cancelCipherAi = useCallback(() => {
    if (aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (profile.dob) setDobInput(profile.dob);
    if (profile.gender) setGenderInput(profile.gender);
  }, [profile.dob, profile.gender]);

  useEffect(() => {
    return () => {
      cancelCipherAi();
      stopSpeaking();
    };
  }, [cancelCipherAi]);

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

  const runCustomCipherAi = useCallback(
    async (questionText: string) => {
      if (!blueprint) return;
      const cleaned = questionText.trim();
      if (!cleaned) return;

      cancelCipherAi();
      const controller = new AbortController();
      aiAbortRef.current = controller;

      setCustomQuestion(cleaned);
      setAiStatus('loading');
      setAiError(null);
      setAiReading(null);
      setDobDrawerOpen(false);
      setIsStageFocused(true);
      setIsSaved(false);
      setRevealNonce((n) => n + 1);

      try {
        const res = await requestCustomCipherReading(
          {
            question: cleaned,
            dob: dobInput,
            weekday: blueprint.astro.weekday.name[lang],
            asianZodiac: blueprint.astro.asianZodiac.name[lang],
            westernSign: blueprint.astro.westernSign.name[lang],
            element: blueprint.astro.element[lang],
            lifePathNumber: blueprint.astro.lifePathNumber,
            personalYear: blueprint.personalYear,
            guardianCard: blueprint.guardianCard.name[lang],
            alignedCrystal: blueprint.alignedCrystal.name[lang],
            lang,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        setAiReading(res);
        setAiStatus('ready');
        playSanctuaryTone('chime', profile.soundFx);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const msg =
          err instanceof AiRequestError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Unable to decode your cipher question right now.';
        setAiError(msg);
        setAiStatus('error');
      }
    },
    [blueprint, cancelCipherAi, dobInput, lang, profile.soundFx]
  );

  const spokenText = useMemo(() => {
    if (aiStatus === 'ready' && aiReading) {
      return `${aiReading.headline}. ${aiReading.narrative} ${aiReading.guidance}`;
    }
    return blueprint
      ? `${blueprint.supportiveSummary[lang]} ${blueprint.astro.weekday.templeHint[lang]}`
      : '';
  }, [aiReading, aiStatus, blueprint, lang]);

  const handleSaveBirthProfile = () => {
    cancelCipherAi();
    setAiStatus('idle');
    setAiReading(null);
    setAiError(null);
    setCustomQuestion('');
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
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold min-h-[38px] whitespace-nowrap transition-colors ${
              isLight
                ? 'border-[#6F8B5F]/35 bg-[#FAF8F6]/96 text-[#231F20] hover:border-[#5E794E]'
                : 'border-[#B88A3B]/42 bg-[#151826]/95 text-[#F6EFE2] hover:border-[#B88A3B]'
            }`}
          >
            <Share2 className={`w-3.5 h-3.5 ${isLight ? 'text-[#5E794E]' : 'text-[#E8C574]'}`} />
            <span>
              {t(lang, { th: 'การ์ด', ja: 'カード', ko: '카드', zh: '分享卡', vi: 'Thẻ', hi: 'कार्ड', es: 'Tarjeta', en: 'Card' })}
            </span>
          </button>
        ) : undefined
      }
      setupContent={
        <div className="space-y-2.5">
          {/* Unified Observatory Header Banner */}
          <PortalHeroBanner
            portal="birthday"
            lang={lang}
            profile={profile}
            imageSrc={celestialObservatoryImg}
            compact
          />

          {/* Shared Chamber Prompt Bar directly beneath the compact hero banner */}
          <ChamberPromptBar
            lang={lang}
            hideHeader
            showInlineTypewriter
            openOnFocus
            busy={aiStatus === 'loading'}
            heading={t(lang, {
              th: 'เปิดดูรหัสวันเกิดหรือถามคำถามเฉพาะตัว',
              ja: '誕生日の設計図を開く・パーソナル質問',
              ko: '생일 설계도 또는 개인 맞춤 질문',
              zh: '探索生辰密碼或向星盤提問',
              vi: 'Khám phá bản đồ ngày sinh hoặc hỏi riêng',
              hi: 'अपनी जन्म कुंडली देखें या प्रश्न पूछें',
              es: 'Explora tu mapa natal o haz una consulta',
              en: 'Decode your birth cipher or ask a personal question',
            })}
            headingIcon={<Calendar className="w-4 h-4 text-[#C9A25E]" />}
            value={cipherPrompt}
            onValueChange={setCipherPrompt}
            placeholder={t(lang, {
              th: 'ถามรหัสชีวิต ปีจร หรือเลือกวันเกิด / 4 เสาหลัก...',
              ja: '今年のテーマや強みを質問、または生年月日・4柱を選択...',
              ko: '생일 암호 질문을 입력하거나 생년월일 · 4기둥을 선택하세요...',
              zh: '詢問流年或天賦密碼，或切換生日與四柱圖層...',
              vi: 'Hỏi về con số chủ đạo hoặc chọn ngày sinh / 4 trụ...',
              hi: 'अपना जीवन प्रश्न पूछें या जन्म तिथि व 4 स्तंभ चुनें...',
              es: 'Pregunta por tu ciclo natal o edita fecha y pilares...',
              en: 'Ask about your Personal Year, strengths, or switch DOB & Layers...',
            })}
            submitLabel={t(lang, {
              th: 'ถอดรหัส',
              ja: '解読する',
              ko: '해독하기',
              zh: '解碼指引',
              vi: 'Giải mã',
              hi: 'डिकोड',
              es: 'Decodificar',
              en: 'Decode',
            })}
            submitIcon={<Sparkles className="w-3.5 h-3.5" />}
            presets={[
              {
                id: 'edit_dob',
                group: 'mode',
                selected: dobDrawerOpen,
                label: t(lang, {
                  th: `แก้ไขอายุ/วันเกิด (${dobInput} · ${activeGenderLabel})`,
                  ja: `生年月日・性別を変更 (${dobInput} · ${activeGenderLabel})`,
                  ko: `생년월일·성별 수정 (${dobInput} · ${activeGenderLabel})`,
                  zh: `編輯生辰資料 (${dobInput} · ${activeGenderLabel})`,
                  vi: `Đổi ngày sinh (${dobInput} · ${activeGenderLabel})`,
                  hi: `जन्मतिथि बदलें (${dobInput} · ${activeGenderLabel})`,
                  es: `Editar fecha (${dobInput} · ${activeGenderLabel})`,
                  en: `Edit Birth Date & Gender (${dobInput} · ${activeGenderLabel})`,
                }),
                badge: t(lang, { th: 'วันเกิด', ja: '設定', ko: '설정', zh: '資料', vi: 'DOB', hi: 'तिथि', es: 'Fecha', en: 'DOB' }),
                icon: <SlidersHorizontal className="w-3.5 h-3.5 text-[#C9A25E]" />,
              },
              {
                id: 'all',
                group: 'mode',
                selected: activeChartPanel === 'all' && !dobDrawerOpen,
                label: t(lang, { th: 'ภาพรวมวันเกิดทั้งหมด', ja: '誕生チャート全体', ko: '전체 생일 차트', zh: '完整生辰星盤', vi: 'Toàn bộ bản đồ ngày sinh', hi: 'संपूर्ण जन्म मानचित्र', es: 'Mapa natal completo', en: 'Full Birth Blueprint' }),
                badge: t(lang, { th: 'มุมมอง', ja: '表示', ko: '보기', zh: '圖層', vi: 'Xem', hi: 'दृश्य', es: 'Vista', en: 'View' }),
                dotHex: '#C9A25E',
              },
              {
                id: 'pillars',
                group: 'mode',
                selected: activeChartPanel === 'pillars',
                label: t(lang, { th: '4 เสาหลักและธาตุประจำตัว', ja: '四柱と守護エレメント', ko: '4기둥과 수호 원소', zh: '四柱命盤與本命元素', vi: '4 Trụ & Nguyên Tố', hi: '4 स्तंभ और तत्व', es: 'Cuatro Pilares y Elemento', en: 'Four Pillars & Element' }),
                badge: t(lang, { th: 'มุมมอง', ja: '表示', ko: '보기', zh: '圖層', vi: 'Xem', hi: 'दृश्य', es: 'Vista', en: 'View' }),
                dotHex: '#818CF8',
              },
              {
                id: 'allies',
                group: 'mode',
                selected: activeChartPanel === 'allies',
                label: t(lang, { th: 'สัญลักษณ์และผู้พิทักษ์ประจำวันเกิด', ja: '守護シンボルとカード', ko: '수호 상징과 아르카나', zh: '守護象徵與本命牌', vi: 'Biểu tượng & Lá bài hộ mệnh', hi: 'रक्षक प्रतीक और अर्काना', es: 'Aliados y Carta Guardiana', en: 'Guardian Allies & Arcana' }),
                badge: t(lang, { th: 'มุมมอง', ja: '表示', ko: '보기', zh: '圖層', vi: 'Xem', hi: 'दृश्य', es: 'Vista', en: 'View' }),
                dotHex: '#5AC4A8',
              },
              {
                id: 'share_card',
                group: 'mode',
                label: t(lang, { th: 'สร้างการ์ดวันเกิดสำหรับแชร์ (9:16)', ja: 'バースデーカードを作成 (9:16)', ko: '생일 공유 카드 만들기 (9:16)', zh: '生成生辰分享卡 (9:16)', vi: 'Tạo thẻ ngày sinh (9:16)', hi: 'बर्थडे शेयर कार्ड बनाएँ', es: 'Crear tarjeta natal', en: 'Open 9:16 Share Card' }),
                icon: <Share2 className="w-3.5 h-3.5 text-[#E0687E]" />,
              },
              ...(blueprint
                ? [
                    {
                      id: 'ai_personal_year',
                      group: 'preset' as const,
                      label: t(lang, {
                        th: `ปีส่วนตัวเลข #${blueprint.personalYear} ของฉันควรโฟกัสอะไรในปีนี้?`,
                        ja: `パーソナルイヤー #${blueprint.personalYear} で今年大切にすべき流れは？`,
                        ko: `올해 개인 연도 수비 #${blueprint.personalYear}에서 집중할 핵심은?`,
                        zh: `我的個人流年數 #${blueprint.personalYear} 今年最適合聚焦什麼方向？`,
                        vi: `Năm cá nhân #${blueprint.personalYear} năm nay nên tập trung điều gì?`,
                        hi: `मेरा व्यक्तिगत वर्ष #${blueprint.personalYear} इस वर्ष किस दिशा पर केंद्रित है?`,
                        es: `¿Qué debo priorizar en mi Año Personal #${blueprint.personalYear}?`,
                        en: `What should I focus on during Personal Year #${blueprint.personalYear}?`,
                      }),
                      description: `${blueprint.astro.westernSign.symbol} ${blueprint.astro.westernSign.name[lang]} · #${blueprint.astro.lifePathNumber}`,
                      dotHex: '#C9A25E',
                    },
                    {
                      id: 'ai_guardian_synergy',
                      group: 'preset' as const,
                      label: t(lang, {
                        th: `ไพ่ ${blueprint.guardianCard.name.th} กับหิน ${blueprint.alignedCrystal.name.th} ช่วยเสริมจุดแข็งฉันอย่างไร?`,
                        ja: `守護カード「${blueprint.guardianCard.name.ja}」と誕生石「${blueprint.alignedCrystal.name.ja}」の活かし方は？`,
                        ko: `수호 타로 ‘${blueprint.guardianCard.name.ko}’와 원석 ‘${blueprint.alignedCrystal.name.ko}’의 조화 조언은?`,
                        zh: `守護牌「${blueprint.guardianCard.name.zh}」與本命石「${blueprint.alignedCrystal.name.zh}」如何放大我的優勢？`,
                        vi: `Lá bài ${blueprint.guardianCard.name.vi} và đá ${blueprint.alignedCrystal.name.vi} nâng đỡ tôi thế nào?`,
                        hi: `${blueprint.guardianCard.name.hi} और ${blueprint.alignedCrystal.name.hi} मेरी शक्ति को कैसे बढ़ाते हैं?`,
                        es: `¿Cómo me ayudan ${blueprint.guardianCard.name.es} y ${blueprint.alignedCrystal.name.es} hoy?`,
                        en: `How do ${blueprint.guardianCard.name.en} and ${blueprint.alignedCrystal.name.en} amplify my gifts?`,
                      }),
                      description: blueprint.guardianCard.numeral,
                      dotHex: blueprint.alignedCrystal.colorHex,
                    },
                    {
                      id: 'ai_life_path',
                      group: 'preset' as const,
                      label: t(lang, {
                        th: `จุดแข็งที่ซ่อนอยู่ของเลขชีวิต #${blueprint.astro.lifePathNumber} และ${blueprint.astro.weekday.name.th}`,
                        ja: `ライフパス #${blueprint.astro.lifePathNumber} と${blueprint.astro.weekday.name.ja}の隠れた才能とは？`,
                        ko: `라이프 패스 #${blueprint.astro.lifePathNumber}와 ${blueprint.astro.weekday.name.ko}의 숨은 강점은?`,
                        zh: `生命靈數 #${blueprint.astro.lifePathNumber} 與${blueprint.astro.weekday.name.zh}隱藏的優勢與盲點`,
                        vi: `Thế mạnh tiềm ẩn của Số chủ đạo #${blueprint.astro.lifePathNumber} & ${blueprint.astro.weekday.name.vi}`,
                        hi: `भाग्यांक #${blueprint.astro.lifePathNumber} और ${blueprint.astro.weekday.name.hi} की छिपी शक्तियाँ`,
                        es: `Fortalezas ocultas de mi Sendero #${blueprint.astro.lifePathNumber} y ${blueprint.astro.weekday.name.es}`,
                        en: `Hidden strengths & blind spots of Life Path #${blueprint.astro.lifePathNumber} (${blueprint.astro.weekday.name.en})`,
                      }),
                      description: blueprint.astro.element[lang],
                      dotHex: blueprint.astro.weekday.colorHex,
                    },
                  ]
                : []),
            ] as ChamberPromptPreset[]}
            activePresetId={dobDrawerOpen ? 'edit_dob' : activeChartPanel}
            onSelectPreset={(preset) => {
              if (preset.id === 'all' || preset.id === 'pillars' || preset.id === 'allies') {
                setActiveChartPanel(preset.id);
                setDobDrawerOpen(false);
                if (preset.id !== 'all') setIsStageFocused(false);
              } else if (preset.id === 'edit_dob') {
                setDobDrawerOpen((v) => !v);
              } else if (preset.id === 'share_card' && blueprint) {
                handleOpenBirthdayCard();
              } else if (preset.id.startsWith('ai_')) {
                setCipherPrompt(preset.label);
                void runCustomCipherAi(preset.label);
              }
            }}
            onSubmitText={(text) => {
              const trimmed = text.trim();
              if (!trimmed) return;
              const iso = trimmed.match(/\b(\d{4}-\d{2}-\d{2})\b/);
              if (iso) {
                setDobInput(iso[1]);
                onUpdateDob(iso[1], genderInput);
                setJustSavedChronicle(true);
                setDobDrawerOpen(false);
                setIsStageFocused(true);
                setRevealNonce((n) => n + 1);
                return;
              }
              void runCustomCipherAi(trimmed);
            }}
            presetButtonLabel={`${dobInput} · ${activeGenderLabel}`}
          />

          <AnimatePresence initial={false}>
            {dobDrawerOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={`overflow-hidden rounded-xl border ${
                  isLight
                    ? 'bg-[#FAF8F6]/94 border-[#6F8B5F]/30 text-[#231F20]'
                    : 'bg-[#0C0F1A]/90 border-[#C9A25E]/28 text-[#FAF6EE]'
                }`}
              >
                <div className="p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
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
                                ? isLight
                                  ? 'bg-[#5E794E]/15 text-[#231F20] border-[#5E794E]/55'
                                  : 'bg-[#D4AF6A]/20 text-[#F5DFA9] border-[#D4AF6A]/60'
                                : isLight
                                  ? 'border-[#6F8B5F]/25 bg-transparent text-[#61565A] hover:border-[#5E794E]/45'
                                  : 'border-white/12 bg-transparent text-[#B8A99A] hover:border-[#D4AF6A]/45'
                            }`}
                          >
                            {opt.label[lang]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleSaveBirthProfile}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 h-9 text-xs font-semibold rounded-lg transition-colors whitespace-normal leading-snug shrink-0 ${
                        isLight
                          ? 'bg-[#5E794E] text-[#FAF8F6] hover:bg-[#4E6740]'
                          : 'bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282]'
                      }`}
                    >
                      {justSavedChronicle ? <Check className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                      <span>{copy.save}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDobDrawerOpen(false)}
                      aria-label="Close DOB editor"
                      className={`p-2 rounded-lg transition-colors ${
                        isLight ? 'text-[#61565A] hover:bg-black/5' : 'text-[#B8A99A] hover:bg-white/10'
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      }
      stageContent={
        isStageFocused && blueprint ? (
          <ChamberRevealStage
            revealKey={`birthday-${dobInput}-${aiStatus}-${revealNonce}`}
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
              <div
                className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border ${
                  isLight
                    ? 'border-[#6F8B5F]/35 bg-[#EFECE8]'
                    : 'border-[#6366F1]/40 bg-[#14172E]'
                }`}
              >
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-lg bg-[#0D1024] text-[#F2D590] border border-[#818CF8]/50 shrink-0">
                  {blueprint.astro.westernSign.symbol}
                </span>
                <div className="min-w-0 text-left">
                  <div className={`text-xs font-semibold leading-snug ${isLight ? 'text-[#231F20]' : 'text-[#F8F5EE]'}`}>
                    {blueprint.astro.westernSign.name[lang]} · {blueprint.astro.asianZodiac.name[lang]}
                  </div>
                  <div className={`text-[11px] font-mono-tabular ${isLight ? 'text-[#5E794E]' : 'text-[#A5B4FC]'}`}>
                    LP #{blueprint.astro.lifePathNumber} · PY #{blueprint.personalYear}
                  </div>
                </div>
              </div>
            }
            eyebrow={`${dobInput} · ${blueprint.astro.weekday.name[lang]} · ${blueprint.astro.element[lang]}`}
            title={
              aiStatus === 'ready' && aiReading
                ? aiReading.headline
                : `${blueprint.astro.westernSign.symbol} ${blueprint.astro.westernSign.name[lang]} · ${blueprint.astro.asianZodiac.name[lang]}`
            }
            subtitle={
              customQuestion
                ? `“${customQuestion}”`
                : `${blueprint.astro.weekday.planet[lang]} · ${blueprint.guardianCard.name[lang]} · ${blueprint.alignedCrystal.name[lang]}`
            }
            narrativeText={
              aiStatus === 'ready' && aiReading
                ? `${aiReading.narrative} ${aiReading.guidance}`
                : `${blueprint.supportiveSummary[lang]} ${blueprint.astro.weekday.templeHint[lang]} ${blueprint.astro.asianZodiac.harmony[lang]}`
            }
            stageControls={
              aiStatus !== 'idle' ? (
                <div className="w-full space-y-2 pt-1">
                  {aiStatus === 'loading' && (
                    <div
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                        isLight
                          ? 'border-[#6F8B5F]/35 bg-[#EFECE8] text-[#231F20]'
                          : 'border-[#C9A25E]/30 bg-white/[0.04] text-[#EADBC0]'
                      }`}
                    >
                      <Loader2 className={`w-3.5 h-3.5 animate-spin ${isLight ? 'text-[#5E794E]' : 'text-[#C9A25E]'}`} />
                      <span>
                        {t(lang, {
                          th: 'กำลังถอดรหัสวันเกิดเฉพาะตัวของคุณ...',
                          ja: '誕生設計図から個別の答えを解読中...',
                          ko: '생일 설계도에서 맞춤 답을 해독하고 있어요...',
                          zh: '正在依生辰命盤為您深度解碼...',
                          vi: 'Đang giải mã lá số ngày sinh cho câu hỏi của bạn...',
                          hi: 'आपकी जन्म कुंडली से व्यक्तिगत उत्तर डिकोड हो रहा है...',
                          es: 'Decodificando tu consulta natal...',
                          en: 'Decoding your personal cipher response...',
                        })}
                      </span>
                    </div>
                  )}
                  {aiStatus === 'error' && aiError && (
                    <div
                      role="alert"
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                        isLight
                          ? 'border-red-500/40 bg-red-500/10 text-red-900'
                          : 'border-red-400/40 bg-red-950/50 text-red-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                        <span className="truncate sm:whitespace-normal">{aiError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void runCustomCipherAi(customQuestion)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          isLight
                            ? 'bg-[#5E794E] text-[#FAF8F6] hover:bg-[#4E6740]'
                            : 'bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282]'
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{t(lang, { th: 'ลองใหม่', ja: '再試行', ko: '다시 시도', zh: '重試', vi: 'Thử lại', hi: 'पुनः प्रयास', es: 'Reintentar', en: 'Retry' })}</span>
                      </button>
                    </div>
                  )}
                  {aiStatus === 'ready' && aiReading && (
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAiStatus('idle');
                          setAiReading(null);
                          setCustomQuestion('');
                        }}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          isLight
                            ? 'border-[#6F8B5F]/35 bg-[#EFECE8] text-[#231F20] hover:border-[#5E794E]'
                            : 'border-white/15 bg-white/[0.05] text-[#C8C0B4] hover:border-[#C9A25E]/40'
                        }`}
                      >
                        <Layers className="w-3 h-3" />
                        <span>
                          {t(lang, {
                            th: 'กลับสู่ภาพรวมวันเกิด',
                            ja: '誕生チャート全体に戻る',
                            ko: '기본 생일 설계도로 돌아가기',
                            zh: '返回完整生辰總覽',
                            vi: 'Về tổng quan ngày sinh',
                            hi: 'जन्म मानचित्र पर लौटें',
                            es: 'Volver al mapa natal',
                            en: 'Show Base Birth Cipher',
                          })}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              ) : undefined
            }
            onSpeechChange={setIsSpeaking}
            footerActions={
              <>
                <button
                  type="button"
                  onClick={handleOpenBirthdayCard}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border min-h-[38px] transition-colors ${
                    isLight
                      ? 'border-[#6F8B5F]/40 bg-[#5E794E]/10 text-[#231F20] hover:bg-[#5E794E]/18'
                      : 'border-[#D4AF6A]/45 bg-[#D4AF6A]/10 text-[#F2D590] hover:bg-[#D4AF6A]/20'
                  }`}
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
                      title:
                        aiStatus === 'ready' && aiReading
                          ? `${dobInput} · ${aiReading.headline}`
                          : `${dobInput} · ${blueprint.astro.weekday.name[lang]} · ${blueprint.guardianCard.name[lang]}`,
                      summary:
                        aiStatus === 'ready' && aiReading
                          ? aiReading.narrative
                          : blueprint.supportiveSummary[lang],
                      hint:
                        aiStatus === 'ready' && aiReading
                          ? aiReading.guidance
                          : blueprint.astro.weekday.templeHint[lang],
                      numbers: blueprint.birthLuckyNumbers,
                      isDeep: isDeepUnlocked,
                    });
                    setIsSaved(true);
                  }}
                  disabled={isSaved}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border min-h-[38px] transition-colors ${
                    isSaved
                      ? isLight
                        ? 'border-emerald-600/40 bg-emerald-600/12 text-emerald-800'
                        : 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300'
                      : isLight
                        ? 'border-[#6F8B5F]/30 bg-[#EFECE8] text-[#231F20] hover:border-[#5E794E]'
                        : 'border-white/15 bg-white/[0.04] text-[#F3ECE0] hover:border-[#6366F1]/55'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{isSaved ? copy.saved : copy.save}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSeedLottery(blueprint.birthLuckyNumbers)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border min-h-[38px] transition-colors ${
                    isLight
                      ? 'border-[#6F8B5F]/35 bg-[#5E794E]/10 text-[#231F20] hover:bg-[#5E794E]/20'
                      : 'border-[#6366F1]/35 bg-[#6366F1]/10 text-[#C7D2FE] hover:bg-[#6366F1]/20'
                  }`}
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
        <div className="space-y-4">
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

          {blueprint && aiStatus !== 'idle' && (
            <div
              className={`rounded-xl border p-4 sm:p-5 space-y-2.5 ${
                isLight
                  ? 'bg-[#FAF8F6] border-[#6F8B5F]/35 text-[#231F20]'
                  : 'bg-[#191816] border-[#C9A25E]/35 text-[#F6EFE2]'
              }`}
            >
              {aiStatus === 'loading' && (
                <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                  <Loader2 className={`w-4 h-4 animate-spin shrink-0 ${isLight ? 'text-[#5E794E]' : 'text-[#C9A25E]'}`} />
                  <span>
                    {t(lang, {
                      th: 'กำลังถอดรหัสวันเกิดเฉพาะตัวของคุณ...',
                      ja: '誕生設計図から個別の答えを解読中...',
                      ko: '생일 설계도에서 맞춤 답을 해독하고 있어요...',
                      zh: '正在依生辰命盤為您深度解碼...',
                      vi: 'Đang giải mã lá số ngày sinh cho câu hỏi của bạn...',
                      hi: 'आपकी जन्म कुंडली से व्यक्तिगत उत्तर डिकोड हो रहा है...',
                      es: 'Decodificando tu consulta natal...',
                      en: 'Decoding your personal cipher response...',
                    })}
                  </span>
                </div>
              )}

              {aiStatus === 'error' && aiError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span className="whitespace-normal">{aiError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void runCustomCipherAi(customQuestion)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isLight
                        ? 'bg-[#5E794E] text-[#FAF8F6] hover:bg-[#4E6740]'
                        : 'bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282]'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t(lang, { th: 'ลองใหม่', ja: '再試行', ko: '다시 시도', zh: '重試', vi: 'Thử lại', hi: 'पुनः प्रयास', es: 'Reintentar', en: 'Retry' })}</span>
                  </button>
                </div>
              )}

              {aiStatus === 'ready' && aiReading && (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      {customQuestion && (
                        <div className={`text-[11px] font-medium ${isLight ? 'text-[#61565A]' : 'text-[#B8A99A]'}`}>
                          “{customQuestion}”
                        </div>
                      )}
                      <h3 className={`text-lg font-display font-semibold ${isLight ? 'text-[#231F20]' : 'text-[#F6EFE2]'}`}>
                        {aiReading.headline}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAiStatus('idle');
                        setAiReading(null);
                        setCustomQuestion('');
                      }}
                      className={`px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors ${
                        isLight
                          ? 'border-[#6F8B5F]/30 text-[#61565A] hover:text-[#231F20]'
                          : 'border-white/15 text-[#B8A99A] hover:text-white'
                      }`}
                    >
                      {t(lang, { th: 'ล้างคำตอบ', ja: 'クリア', ko: '닫기', zh: '清除', vi: 'Xóa', hi: 'साफ करें', es: 'Cerrar', en: 'Clear' })}
                    </button>
                  </div>
                  <p className={`text-sm leading-relaxed ${isLight ? 'text-[#231F20]' : 'text-[#EAE2D3]'}`}>
                    {aiReading.narrative}
                  </p>
                  <p className={`text-xs font-medium leading-relaxed ${isLight ? 'text-[#5E794E]' : 'text-[#D4AF6A]'}`}>
                    {aiReading.guidance}
                  </p>
                </>
              )}
            </div>
          )}

      <AnimatePresence initial={false}>
        {blueprint && (
          <motion.div
            key={`${dobInput}-${activeChartPanel}`}
            initial={{ opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.99 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {/* Empowering All-Sources Supportive Overview & 4 Natal Pillars Card */}
            {(activeChartPanel === 'all' || activeChartPanel === 'pillars') && (
              <div
                data-reading-anchor="true"
                className={`p-5 sm:p-6 rounded-xl border space-y-5 ${
                  isLight
                    ? 'bg-[#FAF8F6] border-[#6F8B5F]/28 text-[#231F20]'
                    : 'bg-[#191816] border-stone-800 text-[#F6EFE2]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${isLight ? 'text-[#5E794E]' : 'text-[#86B8A8]'}`}>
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
                    <h2 className={`text-2xl sm:text-3xl font-display font-semibold ${isLight ? 'text-[#231F20]' : 'text-stone-50'}`}>
                      {blueprint.astro.weekday.name[lang]} · {blueprint.astro.asianZodiac.name[lang]} ·{' '}
                      {blueprint.astro.westernSign.symbol} {blueprint.astro.westernSign.name[lang]}
                    </h2>
                  </div>

                  <div className={`flex items-center gap-2 text-xs font-mono-tabular font-semibold ${isLight ? 'text-[#61565A]' : 'text-stone-200'}`}>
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

                <div className={`text-base leading-relaxed max-w-prose ${isLight ? 'text-[#231F20]' : 'text-slate-100'}`}>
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
                <div className={`pt-4 border-t ${isLight ? 'border-[#6F8B5F]/22' : 'border-stone-800'}`}>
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
                          <div className={`p-4 rounded-xl space-y-1.5 h-full border ${isLight ? 'bg-[#EFECE8] border-[#6F8B5F]/20' : 'bg-[#141311] border-white/5'}`}>
                            <div className={`text-xs ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                            <div className={`font-display text-lg font-bold ${isLight ? 'text-[#231F20]' : 'text-stone-50'}`}>
                              {blueprint.astro.weekday.planet[lang]}
                            </div>
                            <div className={`flex items-center gap-2 text-xs font-medium ${isLight ? 'text-[#231F20]' : 'text-stone-200'}`}>
                              <span
                                className={`w-3.5 h-3.5 rounded-full border shrink-0 ${isLight ? 'border-[#6F8B5F]/40' : 'border-stone-600'}`}
                                style={{ backgroundColor: blueprint.astro.weekday.colorHex }}
                                aria-hidden="true"
                              />
                              <span className="whitespace-normal leading-snug">{blueprint.astro.weekday.luckyColor[lang]}</span>
                            </div>
                            <p className={`text-xs leading-relaxed pt-1 ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                          <div className={`p-4 rounded-xl space-y-1.5 h-full border ${isLight ? 'bg-[#EFECE8] border-[#6F8B5F]/20' : 'bg-[#141311] border-white/5'}`}>
                            <div className={`text-xs ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                            <div className={`font-display text-lg font-bold ${isLight ? 'text-[#231F20]' : 'text-stone-50'}`}>
                              {blueprint.astro.asianZodiac.name[lang]}
                            </div>
                            <div className={`text-xs font-semibold ${isLight ? 'text-[#5E794E]' : 'text-[#F0CF85]'}`}>
                              {blueprint.astro.element[lang]}
                            </div>
                            <p className={`text-xs leading-relaxed pt-1 ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                          <div className={`p-4 rounded-xl space-y-1.5 h-full border ${isLight ? 'bg-[#EFECE8] border-[#6F8B5F]/20' : 'bg-[#141311] border-white/5'}`}>
                            <div className={`text-xs ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                            <div className={`font-display text-lg font-bold ${isLight ? 'text-[#231F20]' : 'text-stone-50'}`}>
                              {blueprint.astro.westernSign.symbol} {blueprint.astro.westernSign.name[lang]}
                            </div>
                            <div className={`text-xs font-medium ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
                              {blueprint.astro.westernSign.dateRange} · {blueprint.astro.westernSign.element[lang]}
                            </div>
                            <p className={`text-xs leading-relaxed pt-1 ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                          <div className={`p-4 rounded-xl space-y-1.5 h-full border ${isLight ? 'bg-[#EFECE8] border-[#6F8B5F]/20' : 'bg-[#141311] border-white/5'}`}>
                            <div className={`text-xs ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                            <div className={`font-mono-tabular text-lg font-bold ${isLight ? 'text-[#5E794E]' : 'text-[#F0CF85]'}`}>
                              #{blueprint.astro.lifePathNumber} · {blueprint.astro.luckyHours}
                            </div>
                            <p className={`text-xs leading-relaxed pt-1 ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                      <div className={`p-5 rounded-lg border space-y-2 ${isLight ? 'bg-[#EFECE8] border-[#6F8B5F]/28' : 'bg-[#141311] border-stone-800'}`}>
                        <div className={`text-xs font-medium ${isLight ? 'text-[#5E794E]' : 'text-[#E5C878]'}`}>
                          {copy.deepInsightUnlocked}
                        </div>
                        <p className={`text-sm leading-relaxed ${isLight ? 'text-[#231F20]' : 'text-stone-300'}`}>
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
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border transition-colors min-h-[42px] ${
                      isLight
                        ? 'border-[#6F8B5F]/40 bg-[#5E794E]/10 text-[#231F20] hover:bg-[#5E794E]/18'
                        : 'border-[#D4AF6A]/45 bg-[#D4AF6A]/10 text-[#F2D590] hover:bg-[#D4AF6A]/18'
                    }`}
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
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
                {/* Guardian Tarot Card */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className={`p-5 rounded-xl border flex flex-col justify-between gap-4 ${
                    isLight
                      ? 'bg-[#FAF8F6] border-[#6F8B5F]/28 text-[#231F20]'
                      : 'bg-[#191816] border-stone-800 text-[#F6EFE2]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className={`text-xs font-mono-tabular ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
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
                        className={`w-9 h-9 shrink-0 ${isLight ? 'text-[#5E794E]' : 'text-[#C6A052]'}`}
                      />
                    </div>
                    <h3 className={`text-xl font-display font-semibold ${isLight ? 'text-[#231F20]' : 'text-stone-50'}`}>
                      {blueprint.guardianCard.name[lang]}
                    </h3>
                    <p className={`text-sm leading-relaxed ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
                      {blueprint.guardianCard.actionHint[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigatePortal('tarot')}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium hover:underline underline-offset-4 self-start min-h-[36px] ${
                      isLight ? 'text-[#5E794E]' : 'text-[#E5C878]'
                    }`}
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
                  className={`p-5 rounded-xl border flex flex-col justify-between gap-4 ${
                    isLight
                      ? 'bg-[#FAF8F6] border-[#6F8B5F]/28 text-[#231F20]'
                      : 'bg-[#191816] border-stone-800 text-[#F6EFE2]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className={`text-xs font-mono-tabular ${isLight ? 'text-[#61565A]' : 'text-stone-400'}`}>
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
                        className={`w-8 h-8 rounded-full border shrink-0 ${isLight ? 'border-[#6F8B5F]/35' : 'border-stone-700'}`}
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${blueprint.alignedCrystal.accentHex}, ${blueprint.alignedCrystal.colorHex})`,
                        }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className={`text-xl font-display font-semibold ${isLight ? 'text-[#231F20]' : 'text-stone-50'}`}>
                      {blueprint.alignedCrystal.name[lang]}
                    </h3>
                    <p className={`text-sm leading-relaxed ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
                      {blueprint.alignedCrystal.coreMessage[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigatePortal('crystal')}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium hover:underline underline-offset-4 self-start min-h-[36px] ${
                      isLight ? 'text-[#5E794E]' : 'text-[#E5C878]'
                    }`}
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
                  className={`p-5 rounded-xl border flex flex-col justify-between gap-4 ${
                    isLight
                      ? 'bg-[#FAF8F6] border-[#6F8B5F]/28 text-[#231F20]'
                      : 'bg-[#191816] border-stone-800 text-[#F6EFE2]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className={`text-xs font-mono-tabular ${isLight ? 'text-[#61565A]' : 'text-stone-400'}`}>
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
                      <Sparkles className={`w-5 h-5 shrink-0 ${isLight ? 'text-[#5E794E]' : 'text-[#C6A052]'}`} />
                    </div>
                    <h3 className={`text-xl font-display font-semibold ${isLight ? 'text-[#231F20]' : 'text-stone-50'}`}>
                      {copy.luckyNumbers}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {blueprint.birthLuckyNumbers.map((num, idx) => (
                        <motion.span
                          key={num}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.28, delay: 0.22 + idx * 0.05 }}
                          className={`w-10 h-10 rounded-full font-mono-tabular text-sm font-semibold flex items-center justify-center border ${
                            isLight
                              ? 'bg-[#EFECE8] border-[#6F8B5F]/35 text-[#5E794E]'
                              : 'bg-[#141311] border-stone-700 text-[#E5C878]'
                          }`}
                        >
                          {num}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSeedLottery(blueprint.birthLuckyNumbers)}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium hover:underline underline-offset-4 self-start min-h-[36px] ${
                      isLight ? 'text-[#5E794E]' : 'text-[#E5C878]'
                    }`}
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
          className={`relative w-full max-w-sm rounded-2xl border p-4 shadow-2xl space-y-3 ${
            isLight
              ? 'bg-[#FAF8F6] border-[#6F8B5F]/45 text-[#231F20]'
              : 'bg-[#121522] border-[#D4AF6A]/45 text-[#F6EFE2]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className={`text-sm font-semibold ${isLight ? 'text-[#231F20]' : 'text-[#F6EFE2]'}`}>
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
              className={`p-1.5 rounded-lg min-h-[36px] min-w-[36px] inline-flex items-center justify-center ${
                isLight ? 'text-[#61565A] hover:bg-black/5' : 'text-[#B5AEA1] hover:bg-white/10'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div
            className={`rounded-xl overflow-hidden border max-h-[65dvh] flex items-center justify-center ${
              isLight ? 'border-[#6F8B5F]/30 bg-[#EFECE8]' : 'border-[#D4AF6A]/30 bg-[#090B12]'
            }`}
          >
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
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border min-h-[42px] ${
                isLight
                  ? 'border-[#6F8B5F]/40 bg-[#EFECE8] text-[#231F20] hover:bg-[#E5E0DA]'
                  : 'border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10'
              }`}
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, { th: 'ดาวน์โหลด PNG', ja: 'PNG保存', ko: 'PNG 저장', zh: '下載 PNG', vi: 'Tải PNG', hi: 'PNG सहेजें', es: 'Descargar', en: 'Download PNG' })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleShareBirthdayCard()}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl min-h-[42px] ${
                isLight
                  ? 'bg-[#5E794E] text-[#FAF8F6] hover:bg-[#4E6740]'
                  : 'bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282]'
              }`}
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
