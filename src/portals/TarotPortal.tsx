import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Shuffle, ChevronLeft, ChevronRight, ArrowRight, Sparkles, BookOpen, Skull, Download, Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ElementAffinity, Language, LifeTopic, SavedReading, TarotCardData, UserProfile } from '../types';
import { TAROT_DECK } from '../data/tarotDeck';
import { t, UI_COPY } from '../lib/i18n';
import { buildDeepDobSynthesis } from '../lib/astrology';
import { playSanctuaryTone, speakText, stopSpeaking, subscribeSpeechSync } from '../lib/soundAndVoice';
import {
  readSavedTarotDeckTheme,
  saveTarotDeckTheme,
  TAROT_DECK_ORDER,
  TAROT_DECK_THEMES,
  TarotDeckTheme,
} from '../lib/tarotDeckManifest';
import { TarotDeckCardBack, TarotDeckCardFace } from '../components/TarotDeckCardArtwork';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { KeepsakeGiftModal, KeepsakeTriggerButton } from '../components/KeepsakeGiftModal';
import { recordAnonymousTrendSignal } from '../lib/anonymousTrends';
import { renderTarotShareCard } from '../lib/tarotCardCanvas';
import tarotBannerDarkImg from '../assets/images/tarot-reading-sanctuary-banner.jpg';
import type { JourneyTarotData } from '../lib/journeyEngine';

interface DrawnCard {
  card: TarotCardData;
  reversed: boolean;
  positionIndex: number;
}

interface TarotPortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
  onSeedLottery: (nums: string[]) => void;
  onResonanceSignal?: (signal: { symbol: string; element?: ElementAffinity; topic?: LifeTopic }) => void;
  onJourneyCapture?: (data: JourneyTarotData) => void;
}

const TOPICS: { id: 'general' | 'love' | 'career' | 'wealth'; label: Record<Language, string> }[] = [
  { id: 'general', label: { th: 'ภาพรวมชีวิต', ja: '総合運', ko: '오늘의 종합', zh: '今日綜合', vi: 'Tổng Quan', hi: 'दैनिक स्पष्टता', es: 'Claridad Diaria', en: 'Daily Clarity' } },
  { id: 'love', label: { th: 'ความรัก', ja: '恋愛・対人', ko: '애정 · 인연', zh: '感情桃花', vi: 'Tình Yêu', hi: 'प्रेम व रिश्ते', es: 'Amor y Vínculos', en: 'Love & Bonds' } },
  { id: 'career', label: { th: 'การงาน', ja: '仕事・目標', ko: '일 · 커리어', zh: '事業工作', vi: 'Sự Nghiệp', hi: 'करियर व कर्म', es: 'Trabajo y Meta', en: 'Career & Craft' } },
  { id: 'wealth', label: { th: 'การเงิน', ja: '金運・豊かさ', ko: '재물 · 기회', zh: '財運豐盛', vi: 'Tài Lộc', hi: 'धन व समृद्धि', es: 'Riqueza y Flujo', en: 'Wealth & Flow' } },
];

const SPREAD_POSITIONS: Record<Language, string>[] = [
  { th: 'รากฐาน / อดีต', ja: '過去・背景', ko: '과거 · 배경', zh: '過去・根基', vi: 'Quá Khứ · Nền Tảng', hi: 'अतीत / आधार', es: 'Pasado / Raíz', en: 'Past / Root' },
  { th: 'พลังงานปัจจุบัน', ja: '現在の核心', ko: '현재의 핵심', zh: '現在・核心', vi: 'Hiện Tại · Trọng Tâm', hi: 'वर्तमान ऊर्जा', es: 'Presente Central', en: 'Present Core' },
  { th: 'ทิศทางข้างหน้า', ja: '未来・指針', ko: '미래 · 방향', zh: '未來・指引', vi: 'Tương Lai · Định Hướng', hi: 'आगामी पथ', es: 'Camino Emergente', en: 'Emerging Path' },
];

/**
 * Ornate deck-aware Tarot card-back placeholder for undrawn spread slots
 * so no spread slot ever renders blank or collapsed.
 */
const TarotCardBackSlot: React.FC<{
  deck: TarotDeckTheme;
  slotNumber: number;
  positionLabel?: string;
  tapHint: string;
  onDrawSlot: () => void;
}> = ({ deck, slotNumber, positionLabel, tapHint, onDrawSlot }) => (
  <button
    type="button"
    onClick={onDrawSlot}
    className="group relative w-full aspect-[3/4] rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all text-left min-h-[160px]"
  >
    <TarotDeckCardBack
      deck={deck}
      slotNumber={slotNumber}
      positionLabel={positionLabel}
      tapHint={tapHint}
    />
  </button>
);

export const TarotPortal: React.FC<TarotPortalProps> = ({
  lang,
  profile,
  onSaveReading,
  onConsumeDeepPass,
  onOpenPasses,
  onSeedLottery,
  onResonanceSignal,
  onJourneyCapture,
}) => {
  const copy = UI_COPY[lang];
  const [spreadSize, setSpreadSize] = useState<1 | 3>(1);
  const [deckTheme, setDeckTheme] = useState<TarotDeckTheme>(() => readSavedTarotDeckTheme());
  const [topic, setTopic] = useState<(typeof TOPICS)[number]['id']>('general');
  const [deckOrder, setDeckOrder] = useState<number[]>(() =>
    TAROT_DECK.map((c) => c.id).sort(() => Math.random() - 0.5)
  );
  const [focusedIdx, setFocusedIdx] = useState(5);
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [shuffleNonce, setShuffleNonce] = useState(0);
  const [dealNonce, setDealNonce] = useState(0);
  const [setupOverrideOpen, setSetupOverrideOpen] = useState(false);
  const [tarotPrompt, setTarotPrompt] = useState('');
  const [keepsakeOpen, setKeepsakeOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const tarotPresets = useMemo<ChamberPromptPreset[]>(
    () =>
      TOPICS.map((item) => ({
        id: item.id,
        label: item.label[lang],
        dotHex:
          item.id === 'love'
            ? '#E39BB9'
            : item.id === 'career'
              ? '#8BB4E8'
              : item.id === 'wealth'
                ? '#D4AF6A'
                : '#C9A25E',
      })),
    [lang]
  );

  const inferTarotTopicFromText = (raw: string): (typeof TOPICS)[number]['id'] => {
    const q = raw.toLowerCase();
    if (/(love|heart|partner|crush|relationship|รัก|恋|사랑|愛|感|tình|प्रेम|amor)/i.test(q)) {
      return 'love';
    }
    if (/(work|job|career|boss|craft|project|งาน|仕事|일|事業|việc|करियर|trabajo)/i.test(q)) {
      return 'career';
    }
    if (/(money|wealth|finance|debt|rich|เงิน|金|재물|財|tiền|धन|dinero)/i.test(q)) {
      return 'wealth';
    }
    return 'general';
  };

  const isComplete = drawn.length === spreadSize;
  const activeDrawn = drawn[activeCardIdx] || drawn[0];
  const isGothicStage = deckTheme === 'gothic';
  const isStageFocused = isComplete && !setupOverrideOpen;

  const handleSelectDeckTheme = (nextDeck: TarotDeckTheme) => {
    setDeckTheme(nextDeck);
    saveTarotDeckTheme(nextDeck);
  };

  useEffect(() => {
    return subscribeSpeechSync((sync) => {
      setIsSpeaking(sync.active);
    });
  }, []);

  useEffect(() => {
    if (!onJourneyCapture || !activeDrawn) return;
    onJourneyCapture({
      cardName: activeDrawn.card.name[lang],
      romanNumeral: activeDrawn.card.numeral,
      reversed: activeDrawn.reversed,
      deckTheme,
      summary: activeDrawn.reversed
        ? activeDrawn.card.reversedMeaning[lang]
        : activeDrawn.card.uprightMeaning[lang],
      actionHint: activeDrawn.card.actionHint[lang],
    });
  }, [activeDrawn, deckTheme, lang, onJourneyCapture]);

  const reshuffle = (newSpread?: 1 | 3) => {
    stopSpeaking();
    setIsSpeaking(false);
    playSanctuaryTone('card', profile.soundFx);
    if (newSpread) setSpreadSize(newSpread);
    setDeckOrder(TAROT_DECK.map((c) => c.id).sort(() => Math.random() - 0.5));
    setDrawn([]);
    setActiveCardIdx(0);
    setIsSaved(false);
    setIsDeepUnlocked(false);
    setFocusedIdx(5);
    setShuffleNonce((n) => n + 1);
  };

  const pickCardByDeckIndex = (idx: number) => {
    if (isComplete) return;
    const cardId = deckOrder[idx];
    if (drawn.some((d) => d.card.id === cardId)) return;
    const found = TAROT_DECK.find((c) => c.id === cardId);
    if (!found) return;

    playSanctuaryTone('card', profile.soundFx);
    const reversed = Math.random() < 0.28;
    const nextDrawn = [...drawn, { card: found, reversed, positionIndex: drawn.length }];
    setDrawn(nextDrawn);
    setActiveCardIdx(nextDrawn.length - 1);
    setIsSaved(false);

    if (nextDrawn.length === spreadSize) {
      setSetupOverrideOpen(false);
      setDealNonce((n) => n + 1);
      playSanctuaryTone('chime', profile.soundFx);
      const leadCard = nextDrawn[nextDrawn.length - 1]?.card;
      if (leadCard) {
        const mappedTopic: LifeTopic | undefined =
          topic === 'love'
            ? 'relationship'
            : topic === 'career'
            ? 'work'
            : topic === 'wealth'
            ? 'financial'
            : 'peace';
        onResonanceSignal?.({
          symbol: leadCard.name[lang],
          element: leadCard.element,
          topic: mappedTopic,
        });
        recordAnonymousTrendSignal({ chamber: 'tarot', moodTopic: mappedTopic });
      }
    }
  };

  const quickAutoDraw = () => {
    const remainingCount = spreadSize - drawn.length;
    if (remainingCount <= 0) {
      reshuffle();
      return;
    }
    const available = deckOrder.filter((id) => !drawn.some((d) => d.card.id === id));
    const additions: DrawnCard[] = [];
    for (let i = 0; i < remainingCount; i++) {
      const randIndex = Math.floor(Math.random() * available.length);
      const [pickedId] = available.splice(randIndex, 1);
      const found = TAROT_DECK.find((c) => c.id === pickedId);
      if (found) {
        additions.push({
          card: found,
          reversed: Math.random() < 0.28,
          positionIndex: drawn.length + i,
        });
      }
    }
    playSanctuaryTone('chime', profile.soundFx);
    const nextDrawn = [...drawn, ...additions];
    setDrawn(nextDrawn);
    setActiveCardIdx(0);
    setSetupOverrideOpen(false);
    setDealNonce((n) => n + 1);
    setIsSaved(false);
    const leadCard = nextDrawn[0]?.card;
    if (leadCard) {
      const mappedTopic: LifeTopic | undefined =
        topic === 'love'
          ? 'relationship'
          : topic === 'career'
          ? 'work'
          : topic === 'wealth'
          ? 'financial'
          : 'peace';
      onResonanceSignal?.({
        symbol: leadCard.name[lang],
        element: leadCard.element,
        topic: mappedTopic,
      });
      recordAnonymousTrendSignal({ chamber: 'tarot', moodTopic: mappedTopic });
    }
  };

  const spokenSummary = useMemo(() => {
    if (!activeDrawn) return '';
    const orientLabel = activeDrawn.reversed
      ? t(lang, { th: 'หัวกลับ', ja: '逆位置', ko: '역방향', zh: '逆位', vi: 'Ngược', hi: 'उल्टा', es: 'Invertida', en: 'Reversed' })
      : t(lang, { th: 'หัวตั้ง', ja: '正位置', ko: '정방향', zh: '正位', vi: 'Xuôi', hi: 'सीधा', es: 'Al Derecho', en: 'Upright' });
    const meaning = activeDrawn.reversed
      ? activeDrawn.card.reversedMeaning[lang]
      : activeDrawn.card.uprightMeaning[lang];
    const hint = activeDrawn.card.actionHint[lang];
    return `${activeDrawn.card.name[lang]} (${orientLabel}). ${meaning} ${copy.yourHint}: ${hint}`;
  }, [activeDrawn, lang, copy.yourHint]);

  // Stop any active narration on unmount; never auto-play TTS without an explicit user tap
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Keyboard navigation within deck
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (!isComplete) {
        if (e.key === 'ArrowUp' || e.key === 'w') {
          e.preventDefault();
          setFocusedIdx((p) => (p - 1 + deckOrder.length) % deckOrder.length);
        } else if (e.key === 'ArrowDown' || e.key === 's') {
          e.preventDefault();
          setFocusedIdx((p) => (p + 1) % deckOrder.length);
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          pickCardByDeckIndex(focusedIdx);
        }
      } else if (e.key.toLowerCase() === 'v') {
        e.preventDefault();
        if (isSpeaking) {
          stopSpeaking();
          setIsSpeaking(false);
        } else if (spokenSummary) {
          speakText(spokenSummary, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else if (spokenSummary) {
      speakText(spokenSummary, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
    }
  };

  const handleSave = () => {
    if (!activeDrawn) return;
    const titles = drawn.map((d) => `${d.card.numeral} ${d.card.name[lang]}`).join(' · ');
    const meaning = activeDrawn.reversed
      ? activeDrawn.card.reversedMeaning[lang]
      : activeDrawn.card.uprightMeaning[lang];
    onSaveReading({
      portal: 'tarot',
      title: titles,
      summary: meaning,
      hint: activeDrawn.card.actionHint[lang],
      numbers: drawn.map((d) => d.card.luckyNumber),
      isDeep: isDeepUnlocked,
    });
    setIsSaved(true);
  };

  const handleUnlockDeep = () => {
    if (onConsumeDeepPass()) {
      playSanctuaryTone('bell', profile.soundFx);
      setIsDeepUnlocked(true);
    }
  };

  const luckySeedNumbers = useMemo(() => drawn.map((d) => d.card.luckyNumber), [drawn]);

  const spreadBreadcrumb =
    spreadSize === 1
      ? t(lang, {
          th: 'เปิด 1 ใบ',
          ja: '1枚引き',
          ko: '1장 원카드',
          zh: '單張占卜',
          vi: 'Rút 1 Lá',
          hi: '1 कार्ड',
          es: '1 Carta',
          en: '1-Card Quick',
        })
      : t(lang, {
          th: 'เปิด 3 ใบ',
          ja: '3枚スプレッド',
          ko: '3장 스프레드',
          zh: '三牌陣',
          vi: 'Trải 3 Lá',
          hi: '3-कार्ड स्प्रेड',
          es: 'Tirada 3 Cartas',
          en: '3-Card Spread',
        });

  const deckBreadcrumb = TAROT_DECK_THEMES[deckTheme].label[lang];
  const [shareCardUrl, setShareCardUrl] = useState<string | null>(null);
  const [shareCardBusy, setShareCardBusy] = useState(false);

  const handleOpenTarotShareCard = async () => {
    if (!activeDrawn || shareCardBusy) return;
    setShareCardBusy(true);
    try {
      const orientationLabel = activeDrawn.reversed
        ? t(lang, { th: 'ไพ่หัวกลับ', ja: '逆位置', ko: '역방향', zh: '逆位牌', vi: 'Lá Ngược', hi: 'उल्टा कार्ड', es: 'Invertida', en: 'Reversed' })
        : t(lang, { th: 'ไพ่หัวตั้ง', ja: '正位置', ko: '정방향', zh: '正位牌', vi: 'Lá Xuôi', hi: 'सीधा कार्ड', es: 'Al Derecho', en: 'Upright' });
      const positionLabel =
        spreadSize === 3
          ? [
              t(lang, { th: 'อดีต', ja: '過去', ko: '과거', zh: '過去', vi: 'Quá Khứ', hi: 'अतीत', es: 'Pasado', en: 'Past' }),
              t(lang, { th: 'ปัจจุบัน', ja: '現在', ko: '현재', zh: '現在', vi: 'Hiện Tại', hi: 'वर्तमान', es: 'Presente', en: 'Present' }),
              t(lang, { th: 'อนาคต', ja: '未来', ko: '미래', zh: '未來', vi: 'Tương Lai', hi: 'भविष्य', es: 'Futuro', en: 'Future' }),
            ][activeDrawn.positionIndex]
          : undefined;
      const dataUrl = await renderTarotShareCard({
        card: activeDrawn.card,
        reversed: activeDrawn.reversed,
        deck: deckTheme,
        lang,
        orientationLabel,
        positionLabel,
      });
      if (dataUrl) setShareCardUrl(dataUrl);
    } finally {
      setShareCardBusy(false);
    }
  };

  const handleDownloadTarotCard = () => {
    if (!shareCardUrl || !activeDrawn) return;
    const link = document.createElement('a');
    link.href = shareCardUrl;
    link.download = `karmakura-tarot-${deckTheme}-${activeDrawn.card.id}.png`;
    link.click();
  };

  const handleNativeShareTarotCard = async () => {
    if (!shareCardUrl || !activeDrawn) return;
    try {
      const res = await fetch(shareCardUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-tarot-${activeDrawn.card.id}.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${activeDrawn.card.name[lang]} · Karmakura Tarot`,
          text: `${activeDrawn.card.name[lang]} — Karmakura.com`,
          files: [file],
        });
        return;
      }
    } catch {
      // fall through to download
    }
    handleDownloadTarotCard();
  };

  return (
    <>
    <SpellPuffStage
      portalId="tarot"
      lang={lang}
      isCollapsed={isStageFocused}
      breadcrumbText={`${spreadBreadcrumb} · ${deckBreadcrumb}`}
      onExpand={() => setSetupOverrideOpen(true)}
      extraBreadcrumbActions={
        <button
          type="button"
          onClick={() => reshuffle()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-stone-300 dark:border-stone-700 bg-white/80 dark:bg-[#1B1917] text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[38px]"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>{copy.reset}</span>
        </button>
      }
      setupContent={
        <div>
          <PortalHeroBanner
            portal="tarot"
            lang={lang}
            profile={profile}
            imageSrc={tarotBannerDarkImg}
          />
          <div className="space-y-3 pb-4 border-b border-white/[0.08]">
            <ChamberPromptBar
              lang={lang}
              heading={t(lang, {
                th: 'วันนี้คุณอยากเปิดไพ่ถามเรื่องใด?',
                ja: '今日のタロットで何を知りたいですか？',
                ko: '오늘 타로에게 어떤 질문을 묻고 싶나요?',
                zh: '今天想請塔羅為哪件事指引方向？',
                vi: 'Hôm nay bạn muốn trải bài Tarot về điều gì?',
                hi: 'आज आप टैरो से किस विषय पर मार्गदर्शन चाहते हैं?',
                es: '¿Sobre qué tema deseas consultar el Tarot hoy?',
                en: 'What question brings you to the Tarot today?',
              })}
              presets={tarotPresets}
              activePresetId={topic}
              value={tarotPrompt}
              onValueChange={setTarotPrompt}
              onSelectPreset={(preset) => {
                setTopic(preset.id as (typeof TOPICS)[number]['id']);
              }}
              onSubmitText={(text) => {
                setTarotPrompt(text);
                setTopic(inferTarotTopicFromText(text));
                quickAutoDraw();
              }}
            />

            {/* Control Bar: Spread + Deck + Instant Draw */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center p-1 rounded-xl bg-[#16120F]/90 border border-white/[0.10]" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={spreadSize === 1}
                    onClick={() => reshuffle(1)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                      spreadSize === 1
                        ? 'bg-[#C9A25E]/20 border border-[#C9A25E]/40 text-[#F3DFB6]'
                        : 'text-[#B8A99A] hover:text-[#F3ECE0]'
                    }`}
                  >
                    {t(lang, {
                      th: 'เปิด 1 ใบ (ด่วน)',
                      ja: '1枚引き（クイック）',
                      ko: '1장 원카드',
                      zh: '單張快速占卜',
                      vi: 'Rút 1 Lá (Nhanh)',
                      hi: '1-कार्ड त्वरित',
                      es: '1 Carta Rápida',
                      en: '1-Card Quick',
                    })}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={spreadSize === 3}
                    onClick={() => reshuffle(3)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                      spreadSize === 3
                        ? 'bg-[#C9A25E]/20 border border-[#C9A25E]/40 text-[#F3DFB6]'
                        : 'text-[#B8A99A] hover:text-[#F3ECE0]'
                    }`}
                  >
                    {t(lang, {
                      th: 'เปิด 3 ใบ (อดีต·ปัจจุบัน·อนาคต)',
                      ja: '3枚引き（過去・現在・未来）',
                      ko: '3장 (과거·현재·미래)',
                      zh: '三張牌陣（過去・現在・未來）',
                      vi: 'Trải 3 Lá (Quá Khứ · Hiện Tại · Tương Lai)',
                      hi: '3-कार्ड पठन (अतीत·वर्तमान·भविष्य)',
                      es: 'Tirada de 3 Cartas',
                      en: '3-Card Spread',
                    })}
                  </button>
                </div>

                {/* Compact 3-Option Deck Switcher right beside Spread Controls */}
                <div
                  className="inline-flex items-center p-1 rounded-xl bg-[#16120F]/90 border border-white/[0.10]"
                  role="radiogroup"
                  aria-label={t(lang, {
                    th: 'เลือกสไตล์สำรับไพ่ทาโรต์',
                    ja: 'タロットデッキスタイル',
                    ko: '타로 덱 스타일',
                    zh: '塔羅牌組風格',
                    vi: 'Phong cách bộ bài Tarot',
                    hi: 'टैरो डेक शैली',
                    es: 'Estilo de mazo de Tarot',
                    en: 'Tarot Deck Style',
                  })}
                >
                  {TAROT_DECK_ORDER.map((deckId) => {
                    const active = deckTheme === deckId;
                    const DeckIcon =
                      deckId === 'cute' ? Sparkles : deckId === 'gothic' ? Skull : BookOpen;
                    return (
                      <button
                        key={deckId}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleSelectDeckTheme(deckId)}
                        title={TAROT_DECK_THEMES[deckId].artDirectionSummary}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                          active
                            ? deckId === 'gothic'
                              ? 'bg-[#26151D] text-[#F2E6D8] border border-[#962D40]/60'
                              : deckId === 'cute'
                                ? 'bg-[#2A1D2B] text-[#F5D6E4] border border-[#E7B5CA]/45'
                                : 'bg-[#C9A25E]/20 text-[#F3DFB6] border border-[#C9A25E]/40'
                            : 'text-[#B8A99A] hover:text-[#F3ECE0]'
                        }`}
                      >
                        <DeckIcon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            active && deckId === 'gothic'
                              ? 'text-[#D65A6D]'
                              : active && deckId === 'cute'
                                ? 'text-[#E59AB8]'
                                : ''
                          }`}
                        />
                        <span>{TAROT_DECK_THEMES[deckId].label[lang]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={quickAutoDraw}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#C9A25E] text-[#12100E] hover:bg-[#D5B16E] transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>
                    {isComplete
                      ? copy.reset
                      : t(lang, {
                          th: 'เลือกไพ่อัตโนมัติ',
                          ja: '直感で引く',
                          ko: '자동으로 뽑기',
                          zh: '直覺抽牌',
                          vi: 'Rút Bài Tự Động',
                          hi: 'कार्ड चुनें',
                          es: 'Sacar Carta',
                          en: 'Draw Card',
                        })}
                  </span>
                </button>
                {drawn.length > 0 && (
                  <button
                    type="button"
                    onClick={() => reshuffle()}
                    aria-label={copy.reset}
                    className="inline-flex items-center justify-center p-2.5 rounded-xl border border-white/[0.12] bg-[#16120F]/85 text-[#EAE1D5] hover:border-[#C9A25E]/50 transition-colors min-h-[42px] min-w-[42px]"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      }
      stageContent={
        isStageFocused && activeDrawn ? (
          <ChamberRevealStage
            revealKey={`tarot-${dealNonce}-${activeDrawn.card.id}-${activeCardIdx}`}
            variant="tarot"
            accentHex={deckTheme === 'gothic' ? '#C73A4E' : '#A855F7'}
            lang={lang}
            darkSurface={isGothicStage}
            eyebrow={
              <>
                <span>Arcana {activeDrawn.card.numeral}</span>
                <span aria-hidden="true"> · </span>
                <span>
                  {activeDrawn.reversed
                    ? t(lang, { th: 'ไพ่หัวกลับ', ja: '逆位置', ko: '역방향', zh: '逆位牌', vi: 'Lá Ngược', hi: 'उल्टा कार्ड', es: 'Carta Invertida', en: 'Reversed' })
                    : t(lang, { th: 'ไพ่หัวตั้ง', ja: '正位置', ko: '정방향', zh: '正位牌', vi: 'Lá Xuôi', hi: 'सीधा कार्ड', es: 'Carta al Derecho', en: 'Upright' })}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{activeDrawn.card.planet}</span>
              </>
            }
            title={activeDrawn.card.name[lang]}
            subtitle={
              activeDrawn.reversed
                ? activeDrawn.card.reversedKeywords[lang]
                : activeDrawn.card.uprightKeywords[lang]
            }
            narrativeText={`${
              activeDrawn.reversed
                ? activeDrawn.card.reversedMeaning[lang]
                : activeDrawn.card.uprightMeaning[lang]
            } ${activeDrawn.card.actionHint[lang]}`}
            onSpeechChange={setIsSpeaking}
            heroVisual={
              <div className="w-[200px] sm:w-[235px] lg:w-[255px] rounded-2xl overflow-hidden border border-[#D4AF6A]/60 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                <TarotDeckCardFace
                  deck={deckTheme}
                  card={activeDrawn.card}
                  reversed={activeDrawn.reversed}
                  lang={lang}
                  positionLabel={spreadSize === 3 ? SPREAD_POSITIONS[activeCardIdx][lang] : undefined}
                />
              </div>
            }
            dockedVisual={
              <div className="w-[74px] sm:w-[86px] lg:w-[196px] xl:w-[216px] rounded-xl overflow-hidden border border-[#D4AF6A]/55 shadow-lg">
                <TarotDeckCardFace
                  deck={deckTheme}
                  card={activeDrawn.card}
                  reversed={activeDrawn.reversed}
                  lang={lang}
                  positionLabel={spreadSize === 3 ? SPREAD_POSITIONS[activeCardIdx][lang] : undefined}
                />
              </div>
            }
            dockedExtra={
              spreadSize === 3 ? (
                <div className="inline-flex items-center gap-1.5 flex-wrap justify-center">
                  {drawn.map((item, idx) => {
                    const selected = idx === activeCardIdx;
                    return (
                      <button
                        key={item.card.id}
                        type="button"
                        onClick={() => {
                          if (idx !== activeCardIdx) {
                            stopSpeaking();
                            setActiveCardIdx(idx);
                            setDealNonce((n) => n + 1);
                          }
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors min-h-[34px] ${
                          selected
                            ? 'bg-[#A855F7]/22 border-[#A855F7] text-[#581C87] dark:text-[#E9D5FF]'
                            : 'border-black/12 dark:border-white/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        {idx + 1}. {SPREAD_POSITIONS[idx][lang].split('·')[0].trim()}
                      </button>
                    );
                  })}
                </div>
              ) : undefined
            }
            footerActions={
              <>
                <button
                  type="button"
                  onClick={() => reshuffle()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-black/12 dark:border-white/15 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.reset}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border text-xs font-bold transition-colors ${
                    isSaved
                      ? 'bg-[#64A99A]/20 border-[#64A99A] text-[#14532D] dark:text-[#9BE3D3]'
                      : 'border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/8'
                  }`}
                >
                  <span>{isSaved ? copy.saved : copy.saveReading}</span>
                </button>
                <button
                  type="button"
                  disabled={shareCardBusy}
                  onClick={() => void handleOpenTarotShareCard()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-[#B88A3B]/45 text-xs font-bold text-[#7A5413] dark:text-[#E8C97E] hover:bg-[#D4AF6A]/12 transition-colors disabled:opacity-50"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{shareCardBusy ? '...' : '9:16'}</span>
                </button>
                <KeepsakeTriggerButton
                  lang={lang}
                  variant="icon-pill"
                  onClick={() => setKeepsakeOpen(true)}
                />
              </>
            }
            drawerTitle={`${activeDrawn.card.name[lang]} · ${copy.yourHint}`}
            drawerContent={
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#8A6D3B] dark:text-[#E8C574]">
                    {copy.yourHint}
                  </div>
                  <p className="text-sm leading-relaxed">{activeDrawn.card.actionHint[lang]}</p>
                </div>

                <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#8A6D3B] dark:text-[#E8C574]">
                    {copy.luckyNumbers}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 font-mono-tabular text-lg font-bold text-[#1E3A8A] dark:text-[#E5C878]">
                      {luckySeedNumbers.map((n, i) => (
                        <span key={`${n}-${i}`}>{n}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSeedLottery(luckySeedNumbers)}
                      className="inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4"
                    >
                      <span>{copy.tryInLottery}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isDeepUnlocked && (
                  <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="text-xs font-bold text-[#1E3A8A] dark:text-[#E5C878]">
                      {copy.deepInsightUnlocked}
                    </div>
                    <p className="text-sm leading-relaxed">{activeDrawn.card.deepLayer[lang]}</p>
                    <p className="text-sm leading-relaxed pt-1">
                      {buildDeepDobSynthesis(profile.dob, lang, activeDrawn.card.name[lang])}
                    </p>
                  </div>
                )}

                <ReadingActionsBar
                  lang={lang}
                  isSpeaking={isSpeaking}
                  isSaved={isSaved}
                  isDeepUnlocked={isDeepUnlocked}
                  deepPasses={profile.deepPasses}
                  onToggleSpeak={handleToggleSpeak}
                  onSave={handleSave}
                  onUnlockDeep={handleUnlockDeep}
                  onOpenPasses={onOpenPasses}
                />

                <ArchetypeLensBox
                  moduleId="tarot"
                  lang={lang}
                  readingTitle={`${activeDrawn.card.name[lang]}${activeDrawn.reversed ? ' (R)' : ''}`}
                  readingSummary={
                    activeDrawn.reversed
                      ? activeDrawn.card.reversedMeaning[lang]
                      : activeDrawn.card.uprightMeaning[lang]
                  }
                  readingHighlight={activeDrawn.card.name[lang]}
                  numbers={luckySeedNumbers}
                />
              </div>
            }
          />
        ) : (
        <div className="space-y-5">
          {/* Interactive Swipe / Click / Keyboard Deck Fan */}
          <AnimatePresence initial={false}>
            {!isComplete && (
              <motion.div
                key={`deck-${spreadSize}-${shuffleNonce}`}
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.96 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className={`space-y-4 transition-colors duration-300 ${
                  isGothicStage
                    ? 'rounded-2xl p-4 sm:p-6 bg-gradient-to-b from-[#140E18] via-[#0D0911] to-[#120C15] border border-[#8A293B]/40 shadow-xl text-[#EAE0D2]'
                    : ''
                }`}
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return;
                  const delta = e.changedTouches[0].clientX - touchStartX.current;
                  touchStartX.current = null;
                  if (Math.abs(delta) > 30) {
                    setFocusedIdx((p) =>
                      delta < 0 ? (p + 2) % deckOrder.length : (p - 2 + deckOrder.length) % deckOrder.length
                    );
                  }
                }}
              >
                <div
                  className={`flex items-center justify-between text-sm ${
                    isGothicStage ? 'text-[#D6C9BA]' : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  <p className="text-xs font-semibold tracking-wide">
                    {t(lang, {
                      th: `เลือกไพ่ใบที่ ${drawn.length + 1} / ${spreadSize}`,
                      ja: `カード ${drawn.length + 1} / ${spreadSize}`,
                      ko: `카드 ${drawn.length + 1} / ${spreadSize}`,
                      zh: `第 ${drawn.length + 1} / ${spreadSize} 張牌`,
                      vi: `Lá bài ${drawn.length + 1} / ${spreadSize}`,
                      hi: `कार्ड ${drawn.length + 1} / ${spreadSize}`,
                      es: `Carta ${drawn.length + 1} / ${spreadSize}`,
                      en: `Draw card ${drawn.length + 1} of ${spreadSize}`,
                    })}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Previous cards"
                      onClick={() => setFocusedIdx((p) => (p - 1 + deckOrder.length) % deckOrder.length)}
                      className={`p-2 rounded-lg border min-h-[44px] min-w-[44px] inline-flex items-center justify-center transition-colors ${
                        isGothicStage
                          ? 'border-[#8A293B]/50 text-[#EDE3D5] hover:bg-[#241522]'
                          : 'border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next cards"
                      onClick={() => setFocusedIdx((p) => (p + 1) % deckOrder.length)}
                      className={`p-2 rounded-lg border min-h-[44px] min-w-[44px] inline-flex items-center justify-center transition-colors ${
                        isGothicStage
                          ? 'border-[#8A293B]/50 text-[#EDE3D5] hover:bg-[#241522]'
                          : 'border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-4 px-2">
                  {deckOrder.map((cardId, idx) => {
                    const alreadyPicked = drawn.some((d) => d.card.id === cardId);
                    const isFocused = idx === focusedIdx;
                    return (
                      <motion.button
                        key={cardId}
                        type="button"
                        disabled={alreadyPicked}
                        initial={{ opacity: 0, y: 18, rotate: -2 }}
                        animate={{
                          opacity: alreadyPicked ? 0.22 : 1,
                          y: alreadyPicked ? 4 : isFocused ? -8 : 0,
                          scale: alreadyPicked ? 0.93 : isFocused ? 1.03 : 1,
                          rotate: 0,
                        }}
                        whileHover={alreadyPicked ? undefined : { y: -10, scale: 1.04 }}
                        whileTap={alreadyPicked ? undefined : { scale: 0.95 }}
                        transition={{
                          duration: 0.34,
                          delay: Math.min(idx * 0.015, 0.22),
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        onClick={() => {
                          setFocusedIdx(idx);
                          pickCardByDeckIndex(idx);
                        }}
                        className={`relative shrink-0 w-24 sm:w-28 aspect-[2/3] rounded-xl overflow-hidden transition-shadow duration-200 focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                          alreadyPicked
                            ? 'cursor-default'
                            : isFocused
                              ? deckTheme === 'gothic'
                                ? 'ring-2 ring-[#C73A4E] shadow-lg shadow-[#C73A4E]/20'
                                : deckTheme === 'cute'
                                  ? 'ring-2 ring-[#E39BB9] shadow-lg'
                                  : 'ring-2 ring-[#C6A052] shadow-lg'
                              : 'shadow-sm'
                        }`}
                      >
                        <TarotDeckCardBack deck={deckTheme} slotNumber={idx + 1} compact />
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mid-spread progress preview when picking 3 cards one by one */}
          {drawn.length > 0 && !isComplete && (
            <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
              {Array.from({ length: spreadSize }).map((_, idx) => {
                const item = drawn[idx];
                if (!item) {
                  return (
                    <TarotCardBackSlot
                      key={`undrawn-slot-${spreadSize}-${idx}`}
                      deck={deckTheme}
                      slotNumber={idx + 1}
                      positionLabel={SPREAD_POSITIONS[idx][lang]}
                      tapHint={t(lang, {
                        th: 'แตะเพื่อเปิดไพ่ใบนี้',
                        ja: 'タップして引く',
                        ko: '탭하여 카드 뽑기',
                        zh: '輕點翻開此牌',
                        vi: 'Chạm để mở lá bài',
                        hi: 'कार्ड खोलने हेतु टैप करें',
                        es: 'Toca para revelar',
                        en: 'Tap to draw',
                      })}
                      onDrawSlot={() => {
                        const nextAvailableIdx = deckOrder.findIndex(
                          (id) => !drawn.some((d) => d.card.id === id)
                        );
                        if (nextAvailableIdx >= 0) pickCardByDeckIndex(nextAvailableIdx);
                      }}
                    />
                  );
                }
                return (
                  <div key={item.card.id} className="rounded-xl overflow-hidden border border-[#D4AF6A]/45">
                    <TarotDeckCardFace
                      deck={deckTheme}
                      card={item.card}
                      reversed={item.reversed}
                      lang={lang}
                      positionLabel={SPREAD_POSITIONS[idx][lang]}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
        )
      }
    />

    {shareCardUrl && activeDrawn && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tarot 9:16 Share Card"
        className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      >
        <div className="w-full max-w-md rounded-3xl bg-[#FBF9F5] dark:bg-[#191715] border border-stone-200 dark:border-stone-800 shadow-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-stone-900 dark:text-stone-50 whitespace-normal leading-snug">
                {activeDrawn.card.name[lang]}
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {TAROT_DECK_THEMES[deckTheme].label[lang]} · 9:16
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShareCardUrl(null)}
              aria-label="Close share card"
              className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex justify-center">
            <img
              src={shareCardUrl}
              alt={`${activeDrawn.card.name[lang]} 9:16 share card`}
              className="max-h-[58vh] w-auto rounded-2xl shadow-lg border border-stone-200 dark:border-stone-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadTarotCard}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[42px]"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, { th: 'ดาวน์โหลด', ja: '保存', ko: '저장', zh: '下載 PNG', vi: 'Tải PNG', hi: 'डाउनलोड', es: 'Descargar', en: 'Download PNG' })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleNativeShareTarotCard()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110] hover:opacity-95 transition-opacity min-h-[42px]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, { th: 'แชร์เลย', ja: 'シェア', ko: '공유하기', zh: '立即分享', vi: 'Chia sẻ', hi: 'शेयर करें', es: 'Compartir', en: 'Share Story' })}
              </span>
            </button>
          </div>
        </div>
      </div>
    )}

    {activeDrawn && (
      <KeepsakeGiftModal
        open={keepsakeOpen}
        onClose={() => setKeepsakeOpen(false)}
        lang={lang}
        profile={profile}
        seed={{
          chamber: 'tarot',
          chamberLabel: t(lang, {
            th: 'ห้องไพ่ทาโรต์',
            ja: 'タロット神殿',
            ko: '타로 챔버',
            zh: '塔羅聖殿',
            vi: 'Đền Bài Tarot',
            hi: 'टैरो कक्ष',
            es: 'Cámara del Tarot',
            en: 'Tarot Sanctuary',
          }),
          headline: `${activeDrawn.card.numeral} · ${activeDrawn.card.name[lang]}`,
          subtitle: activeDrawn.reversed
            ? activeDrawn.card.reversedKeywords[lang]
            : activeDrawn.card.uprightKeywords[lang],
          excerpt: activeDrawn.reversed
            ? activeDrawn.card.reversedMeaning[lang]
            : activeDrawn.card.uprightMeaning[lang],
          guidance: activeDrawn.card.actionHint[lang],
          accentHex: '#C9A25E',
        }}
      />
    )}
    </>
  );
};
