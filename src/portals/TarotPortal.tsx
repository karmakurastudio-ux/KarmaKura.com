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
import { SacredGeometryFigure } from '../components/BrandVisuals';
import { TarotDeckCardBack, TarotDeckCardFace } from '../components/TarotDeckCardArtwork';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { CollapsibleInsightSection } from '../components/ProgressiveReadingReveal';
import { renderTarotShareCard } from '../lib/tarotCardCanvas';
import tarotBannerDarkImg from '../assets/images/tarot_banner_dark_1797755524331.jpg';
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
  const [setupOverrideOpen, setSetupOverrideOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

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
      playSanctuaryTone('chime', profile.soundFx);
      const leadCard = nextDrawn[nextDrawn.length - 1]?.card;
      if (leadCard) {
        onResonanceSignal?.({
          symbol: leadCard.name[lang],
          element: leadCard.element,
          topic:
            topic === 'love'
              ? 'relationship'
              : topic === 'career'
              ? 'work'
              : topic === 'wealth'
              ? 'financial'
              : undefined,
        });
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
    setIsSaved(false);
    const leadCard = nextDrawn[0]?.card;
    if (leadCard) {
      onResonanceSignal?.({
        symbol: leadCard.name[lang],
        element: leadCard.element,
        topic:
          topic === 'love'
            ? 'relationship'
            : topic === 'career'
            ? 'work'
            : topic === 'wealth'
            ? 'financial'
            : undefined,
      });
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
        <div className="space-y-4">
          <PortalHeroBanner
            portal="tarot"
            lang={lang}
            profile={profile}
            imageSrc={tarotBannerDarkImg}
          />
          {/* Control Bar: Spread + Topic + Instant Draw */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-200 dark:border-stone-800">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EBE6DF] dark:bg-[#1E1C1A]" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={spreadSize === 1}
              onClick={() => reshuffle(1)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                spreadSize === 1
                  ? 'bg-white dark:bg-[#2C2926] text-stone-900 dark:text-stone-50 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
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
              className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                spreadSize === 3
                  ? 'bg-white dark:bg-[#2C2926] text-stone-900 dark:text-stone-50 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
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
            className="inline-flex items-center p-1 rounded-lg bg-[#EBE6DF] dark:bg-[#1E1C1A]"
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
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                    active
                      ? deckId === 'gothic'
                        ? 'bg-[#17111C] text-[#F2E6D8] border border-[#962D40]/60 shadow-xs'
                        : deckId === 'cute'
                          ? 'bg-[#FFF5F9] text-[#5B3B62] border border-[#E7B5CA] shadow-xs'
                          : 'bg-white dark:bg-[#2C2926] text-stone-900 dark:text-stone-50 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  <DeckIcon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active && deckId === 'gothic'
                        ? 'text-[#D65A6D]'
                        : active && deckId === 'cute'
                          ? 'text-[#D97EA3]'
                          : ''
                    }`}
                  />
                  <span>{TAROT_DECK_THEMES[deckId].label[lang]}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TOPICS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTopic(item.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                  topic === item.id
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#C6A052] dark:bg-[#C6A052] dark:text-[#121110]'
                    : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {item.label[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={quickAutoDraw}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] dark:hover:bg-[#D4B46A] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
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
              className="inline-flex items-center justify-center p-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[44px] min-w-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      </div>
      }
      stageContent={
        <div className="space-y-6">
          {/* Interactive Swipe / Click / Keyboard Deck Fan with Smooth Enter/Exit (Scoped Gothic Card-Stage Only) */}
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

      {/* Revealed Reading Stage with 3D Card-Turn & Reading Panel Enter/Exit */}
      <AnimatePresence initial={false}>
        {drawn.length > 0 && activeDrawn && (
          <motion.div
            key={`reading-stage-${spreadSize}-${shuffleNonce}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14, scale: 0.985 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start min-w-0 min-h-0"
          >
            {/* Left: Card Visual Showcase with 3D Flip Reveal & Scoped Gothic Stage Framing */}
            <div
              className={`${
                spreadSize === 3 ? 'lg:col-span-6' : 'lg:col-span-4'
              } space-y-4 min-w-0 min-h-0 perspective-1200 transition-colors duration-300 ${
                isGothicStage
                  ? 'rounded-2xl p-4 sm:p-5 bg-gradient-to-b from-[#140E18] via-[#0D0911] to-[#120C15] border border-[#8A293B]/45 shadow-xl'
                  : ''
              }`}
            >
              <div
                className={`grid gap-4 ${
                  spreadSize === 3
                    ? 'grid-cols-1 sm:grid-cols-3 max-w-sm sm:max-w-none mx-auto lg:max-w-none'
                    : 'grid-cols-1 max-w-xs mx-auto lg:mx-0'
                }`}
              >
                <AnimatePresence mode="popLayout">
                  {Array.from({ length: spreadSize }).map((_, idx) => {
                    const item = drawn[idx];
                    if (!item) {
                      return (
                        <TarotCardBackSlot
                          key={`undrawn-slot-${spreadSize}-${idx}`}
                          deck={deckTheme}
                          slotNumber={idx + 1}
                          positionLabel={spreadSize === 3 ? SPREAD_POSITIONS[idx][lang] : undefined}
                          tapHint={t(lang, {
                            th: 'แตะเพื่อเปิดไพ่ใบนี้',
                            ja: 'タップして引く',
                            ko: '탭하여 카드 뽑기',
                            zh: '輕點翻開此牌',
                            vi: 'Chạm để mở lá bài',
                            hi: 'कार्ड खोलने हेतु टैप करें',
                            es: 'Toca para revelar',
                            en: 'Tap to draw card',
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

                    const selected = idx === activeCardIdx;
                    return (
                      <motion.button
                        key={item.card.id}
                        layout
                        type="button"
                        initial={{ opacity: 0, y: 26, rotateY: -86, scale: 0.88 }}
                        animate={{
                          opacity: selected ? 1 : 0.84,
                          y: 0,
                          rotateY: 0,
                          scale: selected ? 1.015 : 0.985,
                        }}
                        exit={{ opacity: 0, y: -18, rotateY: 72, scale: 0.9 }}
                        whileHover={{ y: -4, opacity: 1 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{
                          duration: 0.52,
                          delay: idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        onClick={() => {
                          if (idx !== activeCardIdx) {
                            stopSpeaking();
                            setActiveCardIdx(idx);
                          }
                        }}
                        style={{ transformStyle: 'preserve-3d' }}
                        className={`group relative text-left rounded-xl overflow-hidden border transition-shadow duration-200 ${
                          selected
                            ? deckTheme === 'gothic'
                              ? 'border-[#C73A4E] ring-1 ring-[#C73A4E]/55 shadow-lg shadow-[#C73A4E]/20'
                              : deckTheme === 'cute'
                                ? 'border-[#E198B8] ring-1 ring-[#E198B8]/50 shadow-lg'
                                : 'border-[#1E3A8A] dark:border-[#C6A052] ring-1 ring-[#1E3A8A]/40 dark:ring-[#C6A052]/50 shadow-lg'
                            : deckTheme === 'gothic'
                              ? 'border-[#6A2433]/50 hover:shadow-md'
                              : 'border-stone-200 dark:border-stone-800 hover:shadow-md'
                        }`}
                      >
                        <TarotDeckCardFace
                          deck={deckTheme}
                          card={item.card}
                          reversed={item.reversed}
                          lang={lang}
                          positionLabel={spreadSize === 3 ? SPREAD_POSITIONS[idx][lang] : undefined}
                        />
                        {/* Soft ethereal light sweep as the card reveals */}
                        <motion.div
                          aria-hidden="true"
                          initial={{ opacity: 0.65, x: '-110%' }}
                          animate={{ opacity: 0, x: '120%' }}
                          transition={{ duration: 0.85, delay: 0.14 + idx * 0.08, ease: 'easeOut' }}
                          className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent ${
                            deckTheme === 'gothic'
                              ? 'via-[#C73A4E]/35'
                              : deckTheme === 'cute'
                                ? 'via-white/60'
                                : 'via-[#E5C878]/45'
                          } to-transparent -skew-x-12`}
                        />
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* Right: Editorial Written Interpretation & Voice Talk-Back with Cross-Fade */}
            <div
              data-reading-anchor="true"
              className={`${
                spreadSize === 3 ? 'lg:col-span-6' : 'lg:col-span-8'
              } min-w-0 min-h-0 p-6 sm:p-8 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 overflow-hidden`}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={`${activeDrawn.card.id}-${activeDrawn.reversed}-${activeCardIdx}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="text-xs text-stone-500 dark:text-stone-400">
                        <span>Arcana {activeDrawn.card.numeral}</span>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {activeDrawn.reversed
                            ? t(lang, { th: 'ไพ่หัวกลับ', ja: '逆位置', ko: '역방향', zh: '逆位牌', vi: 'Lá Ngược', hi: 'उल्टा कार्ड', es: 'Carta Invertida', en: 'Reversed' })
                            : t(lang, { th: 'ไพ่หัวตั้ง', ja: '正位置', ko: '정방향', zh: '正位牌', vi: 'Lá Xuôi', hi: 'सीधा कार्ड', es: 'Carta al Derecho', en: 'Upright' })}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{activeDrawn.card.planet}</span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-display font-semibold text-stone-900 dark:text-stone-50">
                        {activeDrawn.card.name[lang]}
                      </h2>
                      <p className="text-sm text-[#1E3A8A] dark:text-[#E5C878]">
                        {activeDrawn.reversed
                          ? activeDrawn.card.reversedKeywords[lang]
                          : activeDrawn.card.uprightKeywords[lang]}
                      </p>
                    </div>
                    <SacredGeometryFigure
                      variant={activeDrawn.card.element}
                      className="w-12 h-12 text-[#1E3A8A] dark:text-[#C6A052] shrink-0"
                    />
                  </div>

                  <div className="space-y-4 text-base leading-relaxed text-stone-700 dark:text-stone-300 max-w-prose">
                    <TypewriterText
                      key={`${activeDrawn.card.id}-${activeDrawn.reversed}-${lang}`}
                      text={
                        activeDrawn.reversed
                          ? activeDrawn.card.reversedMeaning[lang]
                          : activeDrawn.card.uprightMeaning[lang]
                      }
                      lang={lang}
                    />
                  </div>

                  {/* Key Action Hint & Connected Lucky Digits — Progressive Reveal on Mobile */}
                  <CollapsibleInsightSection
                    lang={lang}
                    title={`${copy.yourHint} · ${copy.luckyNumbers}`}
                    preview={activeDrawn.card.actionHint[lang]}
                    className="pt-2"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 md:pt-5 md:border-t border-stone-200 dark:border-stone-800">
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                          {copy.yourHint}
                        </div>
                        <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                          {activeDrawn.card.actionHint[lang]}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                          {copy.luckyNumbers}
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 font-mono-tabular text-lg font-semibold text-[#1E3A8A] dark:text-[#E5C878]">
                            {luckySeedNumbers.map((n, i) => (
                              <span key={`${n}-${i}`}>{n}</span>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => onSeedLottery(luckySeedNumbers)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-[#E5C878] underline underline-offset-4 whitespace-nowrap"
                          >
                            <span>{copy.tryInLottery}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </CollapsibleInsightSection>

                  {/* Optional Deep Tailored DOB Layer */}
                  <AnimatePresence initial={false}>
                    {isDeepUnlocked && (
                      <motion.div
                        key="tarot-deep-layer"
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
                            {activeDrawn.card.deepLayer[lang]}
                          </p>
                          <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300 pt-1">
                            {buildDeepDobSynthesis(profile.dob, lang, activeDrawn.card.name[lang])}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-3">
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
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={shareCardBusy}
                        onClick={() => void handleOpenTarotShareCard()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-[#B88A3B]/40 text-[#7A5413] dark:text-[#E8C97E] hover:bg-[#D4AF6A]/12 transition-colors min-h-[38px] disabled:opacity-50"
                      >
                        <Share2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {shareCardBusy
                            ? '...'
                            : t(lang, {
                                th: 'สร้างการ์ดแชร์ 9:16',
                                ja: '9:16 シェアカード',
                                ko: '9:16 공유 카드',
                                zh: '生成 9:16 分享卡',
                                vi: 'Thẻ Chia Sẻ 9:16',
                                hi: '9:16 शेयर कार्ड',
                                es: 'Tarjeta 9:16',
                                en: 'Share 9:16 Card',
                              })}
                        </span>
                      </button>
                    </div>
                  </div>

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
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
        </div>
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
    </>
  );
};
