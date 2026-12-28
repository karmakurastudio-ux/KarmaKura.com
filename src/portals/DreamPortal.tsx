import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Sun, Compass, AlertTriangle, HeartHandshake, Loader2, Moon, RefreshCw, Sparkles, X, Share2, Download } from 'lucide-react';
import { DreamCategory, DreamEntry, ElementAffinity, Language, LifeTopic, LocalizedText, SavedReading, UserProfile } from '../types';
import { DREAM_BOOK } from '../data/dreamBook';
import { t, UI_COPY } from '../lib/i18n';
import { buildDeepDobSynthesis } from '../lib/astrology';
import { playSanctuaryTone, speakText, stopSpeaking, subscribeSpeechSync } from '../lib/soundAndVoice';
import { rankDreamMatches } from '../lib/dreamVoiceSearch';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { ProgressiveReadingDeck } from '../components/ProgressiveReadingReveal';
import { renderDreamShareCard } from '../lib/dreamCardCanvas';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';
import {
  AiRequestError,
  CustomDreamReading,
  requestCustomDreamReading,
} from '../lib/karmakuraAiClient';
import type { JourneyDreamData } from '../lib/journeyEngine';
import dreamMoonlightSeaImg from '../assets/images/dream-interpretation-moonlight-sea.jpg';

interface DreamPortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
  onSeedLottery: (nums: string[]) => void;
  onResonanceSignal?: (signal: { symbol: string; element?: ElementAffinity; topic?: LifeTopic }) => void;
  onJourneyCapture?: (data: JourneyDreamData) => void;
}

const CATEGORIES: { id: DreamCategory; label: Record<Language, string> }[] = [
  { id: 'all', label: { th: 'ทั้งหมด', ja: 'すべて', ko: '전체', zh: '全部夢兆', vi: 'Tất Cả', hi: 'सभी स्वप्न', es: 'Todos', en: 'All Symbols' } },
  { id: 'animals_myth', label: { th: 'สัตว์และตำนาน', ja: '動物・龍蛇', ko: '동물 · 신화', zh: '神獸・蛇龍', vi: 'Động Vật · Rồng Rắn', hi: 'पशु व नाग-प्रतीक', es: 'Animales y Mitos', en: 'Animals & Myth' } },
  { id: 'wealth_fortune', label: { th: 'ทรัพย์และโชค', ja: '金運・家', ko: '재물 · 집', zh: '財富・家宅', vi: 'Tài Lộc · Nhà Cửa', hi: 'धन व गृह', es: 'Riqueza y Hogar', en: 'Wealth & Home' } },
  { id: 'water_nature', label: { th: 'น้ำและธรรมชาติ', ja: '水・自然', ko: '물 · 자연', zh: '水域・自然', vi: 'Nước · Thiên Nhiên', hi: 'जल व प्रकृति', es: 'Agua y Naturaleza', en: 'Water & Nature' } },
  { id: 'spirit_temple', label: { th: 'วัดและดวงดาว', ja: '神社・月星', ko: '사찰 · 달별', zh: '寺廟・日月', vi: 'Chùa · Trăng Sao', hi: 'मंदिर व चंद्र-तारे', es: 'Templo y Cielo', en: 'Temple & Sky' } },
  { id: 'body_mind', label: { th: 'ร่างกายและจิตใจ', ja: '身体・飛翔', ko: '신체 · 비행', zh: '身心・飛翔', vi: 'Cơ Thể · Bay Lượn', hi: 'शरीर व मन', es: 'Cuerpo y Mente', en: 'Body & Mind' } },
  { id: 'love_life', label: { th: 'ความรักและเดินทาง', ja: '恋愛・旅', ko: '사랑 · 여행', zh: '感情・旅程', vi: 'Tình Yêu · Hành Trình', hi: 'प्रेम व यात्रा', es: 'Amor y Viajes', en: 'Love & Travel' } },
];

function toLocalizedDreamField(text: string): LocalizedText {
  return {
    th: text,
    ja: text,
    ko: text,
    zh: text,
    vi: text,
    hi: text,
    es: text,
    en: text,
  };
}

function buildDreamEntryFromAi(dream: CustomDreamReading, prompt: string): DreamEntry {
  const mappedOmen: DreamEntry['omen'] =
    dream.omen === 'auspicious'
      ? 'auspicious'
      : dream.omen === 'transformative'
        ? 'transformative'
        : 'caution';
  const normalizedNumbers =
    dream.luckyNumbers && dream.luckyNumbers.length > 0
      ? dream.luckyNumbers.slice(0, 4)
      : ['09', '18', '27'];
  return {
    id: `custom-ai-${Date.now()}`,
    category: 'spirit_temple',
    omen: mappedOmen,
    title: toLocalizedDreamField(dream.title || prompt),
    keywords: prompt.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6),
    meaning: toLocalizedDreamField(dream.meaning),
    gentleSubconscious: toLocalizedDreamField(dream.gentleSubconscious),
    hopeReinforcement: toLocalizedDreamField(dream.hopeReinforcement),
    practicalAdvice: toLocalizedDreamField(dream.practicalAdvice),
    deepReflection: toLocalizedDreamField(dream.hopeReinforcement),
    luckyNumbers: normalizedNumbers,
    symbolType: 'moon',
  };
}

export const DreamPortal: React.FC<DreamPortalProps> = ({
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
  const { theme } = useSanctuaryTheme();
  const isLight = theme.isLight;

  const [category, setCategory] = useState<DreamCategory>('all');
  const [query, setQuery] = useState('');
  const [explainStyle, setExplainStyle] = useState<'gentle' | 'classic'>('gentle');
  const [selected, setSelected] = useState<DreamEntry>(DREAM_BOOK[0]);
  const [isStageFocused, setIsStageFocused] = useState(false);
  const [revealNonce, setRevealNonce] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [dreamCardUrl, setDreamCardUrl] = useState<string | null>(null);
  const [customDreamStatus, setCustomDreamStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [customDreamPrompt, setCustomDreamPrompt] = useState('');
  const [customDreamError, setCustomDreamError] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);

  const dreamPresets = useMemo<ChamberPromptPreset[]>(
    () => [
      {
        id: 'mode_style_gentle',
        group: 'mode',
        selected: explainStyle === 'gentle',
        label: t(lang, {
          th: 'เข้าใจง่าย · จิตใต้สำนึก',
          ja: 'やさしい深層心理',
          ko: '쉬운 무의식 · 위로',
          zh: '白話暖心・潛意識',
          vi: 'Dễ Hiểu · Tiềm Thức',
          hi: 'सरल व अवचेतन अर्थ',
          es: 'Simple y Reconfortante',
          en: 'Simple & Supportive',
        }),
        description: t(lang, {
          th: 'คำอธิบายอบอุ่น เข้าใจง่ายเหมือนเพื่อนปลอบใจ',
          ja: '心を守るやさしい心理メッセージで読み解く',
          ko: '마음을 다독이는 따뜻한 심리 해석',
          zh: '用溫柔白話解析潛意識想傳達的支持',
          vi: 'Giải mã tiềm thức bằng lời khuyên ấm áp',
          hi: 'मन को शांत करने वाली सरल व्याख्या',
          es: 'Explicación psicológica cálida y clara',
          en: 'Gentle, supportive subconscious interpretation',
        }),
        badge: t(lang, { th: 'สไตล์', ja: '解釈', ko: '스타일', zh: '視角', vi: 'Kiểu', hi: 'शैली', es: 'Estilo', en: 'Style' }),
        dotHex: '#64A99A',
      },
      {
        id: 'mode_style_classic',
        group: 'mode',
        selected: explainStyle === 'classic',
        label: t(lang, {
          th: 'ตำราโบราณ',
          ja: '伝統夢辞典',
          ko: '전통 해몽서',
          zh: '周公解夢典籍',
          vi: 'Sổ Mơ Truyền Thống',
          hi: 'पारंपरिक स्वप्न शास्त्र',
          es: 'Libro Tradicional',
          en: 'Classic Book',
        }),
        description: t(lang, {
          th: 'อ้างอิงความหมายลางสังหรณ์และเลขศาสตร์โบราณ',
          ja: '東洋の伝統夢占いに基づく象徴解釈',
          ko: '동양 전통 해몽서의 상징 풀이',
          zh: '依傳統象徵與古籍徵兆解讀',
          vi: 'Luận giải theo sổ mơ cổ truyền',
          hi: 'पारंपरिक प्रतीक व स्वप्न शास्त्र दृष्टिकोण',
          es: 'Interpretación clásica de símbolos oníricos',
          en: 'Traditional symbolic dream lore view',
        }),
        badge: t(lang, { th: 'สไตล์', ja: '解釈', ko: '스타일', zh: '視角', vi: 'Kiểu', hi: 'शैली', es: 'Estilo', en: 'Style' }),
        dotHex: '#D4AF6A',
      },
      ...CATEGORIES.map((cat) => ({
        id: `mode_cat_${cat.id}`,
        group: 'mode' as const,
        selected: category === cat.id,
        label: cat.label[lang],
        badge: t(lang, { th: 'หมวดหมู่', ja: '分類', ko: '분류', zh: '分類', vi: 'Nhóm', hi: 'श्रेणी', es: 'Filtro', en: 'Category' }),
        dotHex: '#7DD3FC',
      })),
      ...DREAM_BOOK.slice(0, 12).map((entry) => ({
        id: entry.id,
        group: 'preset' as const,
        selected: customDreamStatus !== 'loading' && customDreamStatus !== 'error' && selected.id === entry.id,
        label: entry.title[lang],
        hint: entry.luckyNumbers.slice(0, 2).join(' · '),
        dotHex:
          entry.omen === 'auspicious'
            ? '#64A99A'
            : entry.omen === 'transformative'
              ? '#7DD3FC'
              : '#D4AF6A',
      })),
    ],
    [category, customDreamStatus, explainStyle, lang, selected.id]
  );

  const filtered = useMemo(() => {
    const baseEntries =
      category === 'all' ? DREAM_BOOK : DREAM_BOOK.filter((item) => item.category === category);
    if (!query.trim()) return baseEntries;
    return rankDreamMatches(query, lang, baseEntries).map((m) => m.entry);
  }, [category, query, lang]);

  const cancelCustomDreamAi = useCallback(() => {
    if (aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
    }
  }, []);

  const handleSelect = useCallback(
    (entry: DreamEntry, fromAi = false) => {
      if (!fromAi) {
        cancelCustomDreamAi();
        setCustomDreamStatus('idle');
        setCustomDreamError(null);
      }
      stopSpeaking();
      setIsSpeaking(false);
      playSanctuaryTone('chime', profile.soundFx);
      setSelected(entry);
      setIsStageFocused(true);
      setRevealNonce((n) => n + 1);
      setIsSaved(false);
      setIsDeepUnlocked(false);
      onResonanceSignal?.({
        symbol: entry.title[lang],
        element: entry.category === 'water_nature' ? 'water' : entry.category === 'wealth_fortune' ? 'earth' : 'air',
        topic:
          entry.category === 'wealth_fortune'
            ? 'financial'
            : entry.category === 'love_life'
            ? 'relationship'
            : undefined,
      });
      onJourneyCapture?.({
        symbolTitle: entry.title[lang],
        omenLabel:
          entry.omen === 'auspicious'
            ? t(lang, {
                th: 'นิมิตมงคล',
                ja: '吉兆',
                ko: '길몽',
                zh: '吉祥夢兆',
                vi: 'Điềm Lành',
                hi: 'शुभ संकेत',
                es: 'Buen Augurio',
                en: 'Auspicious Sign',
              })
            : t(lang, {
                th: 'สัญญาณเตือนใจ',
                ja: '静かな気づき',
                ko: '성찰의 징조',
                zh: '靜心啟示',
                vi: 'Lời Nhắc Nhẹ',
                hi: 'सचेत संकेत',
                es: 'Señal Reflexiva',
                en: 'Reflective Sign',
              }),
        summary: entry.meaning[lang],
        luckyNumbers: entry.luckyNumbers.slice(0, 4),
      });
    },
    [cancelCustomDreamAi, lang, onJourneyCapture, onResonanceSignal, profile.soundFx]
  );

  const runCustomDreamAi = useCallback(
    async (dreamText: string, style: 'gentle' | 'classic') => {
      const cleaned = dreamText.trim();
      if (!cleaned) return;

      cancelCustomDreamAi();
      const controller = new AbortController();
      aiAbortRef.current = controller;

      setCustomDreamPrompt(cleaned);
      setCustomDreamStatus('loading');
      setCustomDreamError(null);
      setIsStageFocused(true);

      try {
        const res = await requestCustomDreamReading(
          {
            prompt: cleaned,
            explainStyle: style,
            dob: profile.dob,
            lang,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        const entry = buildDreamEntryFromAi(res.dream, cleaned);
        setCustomDreamStatus('ready');
        handleSelect(entry, true);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message =
          err instanceof AiRequestError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Unable to interpret this dream right now. Please retry.';
        setCustomDreamError(message);
        setCustomDreamStatus('error');
        setIsStageFocused(true);
      }
    },
    [cancelCustomDreamAi, handleSelect, lang, profile.dob]
  );

  const handleSubmitDreamPrompt = useCallback(
    (raw: string) => {
      const cleaned = raw.trim();
      if (!cleaned) return;
      setQuery(cleaned);
      const exactBookMatch = DREAM_BOOK.find(
        (entry) => entry.title[lang].trim().toLowerCase() === cleaned.toLowerCase()
      );
      if (exactBookMatch) {
        handleSelect(exactBookMatch);
        return;
      }
      void runCustomDreamAi(cleaned, explainStyle);
    },
    [explainStyle, handleSelect, lang, runCustomDreamAi]
  );

  // Keep Listen / Stop Voice state accurately synced with active TTS playback
  useEffect(() => {
    return subscribeSpeechSync((sync) => {
      if (!sync.active) {
        setIsSpeaking(false);
      }
    });
  }, []);

  const handleExplainCustomDream = () => {
    if (!query.trim()) return;
    void runCustomDreamAi(query.trim(), explainStyle);
  };

  const primaryNarrative =
    explainStyle === 'gentle'
      ? selected.gentleSubconscious[lang]
      : selected.meaning[lang];

  const spokenSummary = useMemo(() => {
    return `${selected.title[lang]}. ${primaryNarrative} ${selected.hopeReinforcement[lang]} ${selected.practicalAdvice[lang]}`;
  }, [selected, primaryNarrative, lang]);

  useEffect(() => {
    return () => {
      cancelCustomDreamAi();
      stopSpeaking();
    };
  }, [cancelCustomDreamAi]);

  const omenLabel = (omen: DreamEntry['omen']) => {
    if (omen === 'auspicious') {
      return {
        text: t(lang, {
          th: 'ฝันมงคล · เสริมพลังใจ',
          ja: '吉夢・前向きなサイン',
          ko: '길몽 · 든든한 응원',
          zh: '大吉之兆・暖心祝福',
          vi: 'Điềm Lành · Tiếp Thêm Sức Mạnh',
          hi: 'शुभ स्वप्न · सकारात्मक संकेत',
          es: 'Auspicioso y Alentador',
          en: 'Auspicious & Uplifting',
        }),
        Icon: Sun,
        colorClass: 'text-[#14532D] dark:text-[#86B8A8]',
      };
    }
    if (omen === 'transformative') {
      return {
        text: t(lang, {
          th: 'ฝันแห่งการเติบโต',
          ja: '成長と転機の夢',
          ko: '성장과 전환의 꿈',
          zh: '成長蛻變之夢',
          vi: 'Giấc Mơ Chuyển Mình & Trưởng Thành',
          hi: 'परिवर्तन व प्रगति का संकेत',
          es: 'Crecimiento y Renovación',
          en: 'Growth & Renewal',
        }),
        Icon: Compass,
        colorClass: 'text-[#1E3A8A] dark:text-[#93C5FD]',
      };
    }
    return {
      text: t(lang, {
        th: 'ฝันห่วงใย · พักใจให้สบาย',
        ja: '優しい気づき・休養サイン',
        ko: '따뜻한 돌봄 신호',
        zh: '溫柔提醒・好好照顧自己',
        vi: 'Lời Nhắc Dịu Dàng · Hãy Nghỉ Ngơi',
        hi: 'कोमल देखभाल व विश्राम संकेत',
        es: 'Recordatorio Suave de Cuidado',
        en: 'Gentle Care Reminder',
      }),
      Icon: AlertTriangle,
      colorClass: 'text-[#9A3412] dark:text-[#FDBA74]',
    };
  };

  const activeOmen = omenLabel(selected.omen);
  const OmenIcon = activeOmen.Icon;

  const handleOpenDreamCard = () => {
    try {
      const url = renderDreamShareCard({
        title: selected.title[lang],
        omenText: activeOmen.text,
        narrative: primaryNarrative,
        advice: selected.practicalAdvice[lang],
        luckyNumbers: selected.luckyNumbers,
        lang,
      });
      setDreamCardUrl(url);
    } catch {
      // Canvas unavailable
    }
  };

  const handleDownloadDreamCard = () => {
    if (!dreamCardUrl) return;
    const link = document.createElement('a');
    link.href = dreamCardUrl;
    link.download = `karmakura-dream-${selected.id}.png`;
    link.click();
  };

  const handleShareDreamCard = async () => {
    if (!dreamCardUrl) return;
    try {
      const res = await fetch(dreamCardUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-dream-${selected.id}.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: selected.title[lang],
          text: selected.practicalAdvice[lang],
          files: [file],
        });
        return;
      }
    } catch {
      // Fallback to download
    }
    handleDownloadDreamCard();
  };

  return (
    <>
    <SpellPuffStage
      portalId="dream"
      lang={lang}
      isCollapsed={isStageFocused}
      breadcrumbText={selected.title[lang]}
      onExpand={() => setIsStageFocused(false)}
      extraBreadcrumbActions={
        <button
          type="button"
          onClick={handleOpenDreamCard}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold min-h-[38px] whitespace-nowrap transition-colors ${
            isLight
              ? 'border-[#6F8B5F]/35 bg-[#FAF8F6]/96 text-[#231F20] hover:border-[#5E794E]'
              : 'border-[#B88A3B]/42 bg-[#151826]/95 text-[#F6EFE2] hover:border-[#B88A3B]'
          }`}
        >
          <Share2 className={`w-3.5 h-3.5 ${isLight ? 'text-[#5E794E]' : 'text-[#E8C574]'}`} />
          <span className="hidden sm:inline">
            {t(lang, { th: 'การ์ดแชร์', ja: 'シェア', ko: '카드 공유', zh: '分享夢卡', vi: 'Chia sẻ', hi: 'शेयर कार्ड', es: 'Tarjeta', en: 'Share Card' })}
          </span>
        </button>
      }
      setupContent={
        <div className="space-y-2.5">
          <PortalHeroBanner
            portal="dream"
            lang={lang}
            profile={profile}
            imageSrc={dreamMoonlightSeaImg}
            compact
          />

          <ChamberPromptBar
            lang={lang}
            hideHeader
            showInlineTypewriter
            openOnFocus
            busy={customDreamStatus === 'loading'}
            heading={t(lang, {
              th: 'เมื่อคืนคุณฝันเห็นอะไร?',
              ja: '昨夜、どんな夢を見ましたか？',
              ko: '어젯밤 어떤 꿈을 꾸셨나요?',
              zh: '昨晚你夢見了什麼景象？',
              vi: 'Đêm qua bạn đã mơ thấy điều gì?',
              hi: 'आपने अपने सपने में क्या देखा?',
              es: '¿Qué soñaste anoche?',
              en: 'What appeared in your dream?',
            })}
            presets={dreamPresets}
            activePresetId={selected.id}
            presetButtonLabel={
              CATEGORIES.find((cat) => cat.id === category)?.label[lang] || 'Symbols'
            }
            submitLabel={t(lang, {
              th: 'ทำนายฝัน',
              ja: '夢を解読',
              ko: '꿈 해몽',
              zh: '解夢',
              vi: 'Giải Mơ',
              hi: 'व्याख्या',
              es: 'Interpretar',
              en: 'Interpret',
            })}
            submitIcon={<Moon className="w-3.5 h-3.5" />}
            value={query}
            onValueChange={setQuery}
            placeholder={t(lang, {
              th: 'เล่าความฝันของคุณ หรือเลือกสไตล์และหมวดหมู่...',
              ja: '夢の内容を入力、または解釈スタイルや分類を選択...',
              ko: '꿈 내용을 입력하거나 해석 스타일 · 분류를 선택하세요...',
              zh: '輸入你的夢境內容，或選擇解夢視角與分類...',
              vi: 'Kể giấc mơ của bạn hoặc chọn phong cách giải mã...',
              hi: 'अपना सपना लिखें या शैली व श्रेणी चुनें...',
              es: 'Describe tu sueño o elige estilo y categoría...',
              en: 'Describe your dream or choose Style, Category & Symbol...',
            })}
            onSelectPreset={(preset) => {
              if (preset.id === 'mode_style_gentle') {
                setExplainStyle('gentle');
              } else if (preset.id === 'mode_style_classic') {
                setExplainStyle('classic');
              } else if (preset.id.startsWith('mode_cat_')) {
                const nextCat = preset.id.replace('mode_cat_', '') as DreamCategory;
                setCategory(nextCat);
                setIsStageFocused(false);
              } else {
                const entry = DREAM_BOOK.find((d) => d.id === preset.id);
                if (entry) {
                  setQuery(entry.title[lang]);
                  handleSelect(entry);
                }
              }
            }}
            onSubmitText={handleSubmitDreamPrompt}
          />
        </div>
      }
      stageContent={
        isStageFocused && customDreamStatus === 'loading' ? (
          <div
            className={`p-8 rounded-3xl border text-center space-y-3 ${
              isLight
                ? 'bg-[#FAF8F6]/94 border-[#6F8B5F]/28 text-[#231F20]'
                : 'bg-[#12070A]/60 border-[#38BDF8]/30 text-[#F5ECE6]'
            }`}
          >
            <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#38BDF8]" />
            <div className="font-display text-lg font-semibold">
              {t(lang, {
                th: 'กำลังถอดรหัสความหมายจากความฝันของคุณ...',
                ja: 'あなたの夢に込められた象徴を読み解いています...',
                ko: '꿈속에 담긴 상징을 정성껏 해석하고 있습니다...',
                zh: '正在為你的夢境編織溫柔解讀...',
                vi: 'Đang giải mã thông điệp từ giấc mơ của bạn...',
                hi: 'आपके स्वप्न के संकेत पढ़े जा रहे हैं...',
                es: 'Interpretando las imágenes de tu sueño...',
                en: 'Interpreting the symbols in your dream...',
              })}
            </div>
            <p className={`text-xs ${isLight ? 'text-[#61565A]' : 'text-[#C5BEB2]'}`}>
              “{customDreamPrompt}”
            </p>
          </div>
        ) : isStageFocused && customDreamStatus === 'error' ? (
          <div
            className={`p-6 rounded-3xl border space-y-4 ${
              isLight
                ? 'bg-[#FAF8F6]/96 border-rose-400/50 text-[#231F20]'
                : 'bg-[#190B0E]/85 border-rose-500/40 text-[#F5ECE6]'
            }`}
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <div className="text-sm font-semibold">
                  {t(lang, {
                    th: 'ไม่สามารถตีความความฝันได้ในขณะนี้',
                    ja: '現在この夢を解読できませんでした',
                    ko: '지금 이 꿈을 해석하지 못했습니다',
                    zh: '暫時無法連線解析此夢境',
                    vi: 'Hiện chưa thể giải mã giấc mơ này',
                    hi: 'अभी इस स्वप्न की व्याख्या नहीं हो सकी',
                    es: 'No pudimos interpretar este sueño ahora',
                    en: 'Could not interpret this dream right now',
                  })}
                </div>
                <p className={`text-xs ${isLight ? 'text-[#61565A]' : 'text-[#D6C9BA]'}`}>
                  {customDreamError}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void runCustomDreamAi(customDreamPrompt, explainStyle)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isLight ? 'bg-[#5E794E] text-[#FAF8F6]' : 'bg-[#C9A25E] text-[#12100E]'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomDreamStatus('idle');
                  setCustomDreamError(null);
                  setIsStageFocused(false);
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  isLight
                    ? 'border-black/15 text-[#231F20] hover:bg-black/5'
                    : 'border-white/15 text-[#EAE1D5] hover:bg-white/10'
                }`}
              >
                <span>
                  {t(lang, {
                    th: 'ดูคลังสัญลักษณ์ความฝัน',
                    ja: '夢辞典に戻る',
                    ko: '꿈 사전 보기',
                    zh: '瀏覽夢境詞典',
                    vi: 'Xem từ điển giấc mơ',
                    hi: 'स्वप्न सूची देखें',
                    es: 'Ver diccionario',
                    en: 'Browse Symbols',
                  })}
                </span>
              </button>
            </div>
          </div>
        ) : isStageFocused ? (
          <ChamberRevealStage
            revealKey={`dream-${revealNonce}-${selected.id}-${explainStyle}`}
            variant="dream"
            accentHex="#38BDF8"
            lang={lang}
            eyebrow={
              <span className={`inline-flex items-center gap-1.5 ${activeOmen.colorClass}`}>
                <OmenIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{activeOmen.text}</span>
              </span>
            }
            title={selected.title[lang]}
            subtitle={`${copy.luckyNumbers}: ${selected.luckyNumbers.join(' · ')}`}
            narrativeText={`${primaryNarrative} ${selected.hopeReinforcement[lang]} ${selected.practicalAdvice[lang]}`}
            onSpeechChange={setIsSpeaking}
            heroVisual={
              <div className="relative w-[225px] sm:w-[265px] aspect-[3/4] rounded-2xl overflow-hidden border border-[#38BDF8]/55 shadow-[0_24px_64px_rgba(14,165,233,0.3)] flex flex-col justify-between p-4 text-[#FAF6EE]">
                <img
                  src={dreamMoonlightSeaImg}
                  alt={`${selected.title[lang]} dream interpretation symbol`}
                  width={900}
                  height={1200}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060C18]/92 via-[#0A1428]/52 to-[#060C18]/45" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/12 backdrop-blur-xs border border-white/25">
                    <OmenIcon className="w-4 h-4 text-[#7DD3FC]" />
                  </span>
                  <span className="font-mono-tabular text-sm font-bold tracking-widest px-2.5 py-1 rounded-lg bg-[#0A1428]/75 border border-[#7DD3FC]/45 text-[#BAE6FD]">
                    {selected.luckyNumbers.slice(0, 2).join(' · ')}
                  </span>
                </div>
                <div className="relative z-10 space-y-1 text-left">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#7DD3FC]">
                    {activeOmen.text}
                  </div>
                  <div className="font-display text-2xl font-bold leading-tight">
                    {selected.title[lang]}
                  </div>
                </div>
              </div>
            }
            dockedVisual={
              <div className="relative w-[78px] h-[98px] lg:w-[205px] lg:h-[268px] rounded-xl overflow-hidden border border-[#38BDF8]/50 shadow-lg flex flex-col justify-between p-2 lg:p-3.5 text-[#FAF6EE]">
                <img
                  src={dreamMoonlightSeaImg}
                  alt={selected.title[lang]}
                  width={600}
                  height={800}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060C18]/92 via-[#0A1428]/45 to-[#060C18]/40" />
                <div className="relative z-10 flex justify-end">
                  <span className="font-mono-tabular text-[10px] lg:text-xs font-bold px-1.5 py-0.5 rounded bg-[#0A1428]/80 border border-[#7DD3FC]/45 text-[#BAE6FD]">
                    {selected.luckyNumbers.slice(0, 2).join(' · ')}
                  </span>
                </div>
                <div className="relative z-10 hidden lg:block">
                  <div className="font-display text-lg font-bold leading-tight">
                    {selected.title[lang]}
                  </div>
                </div>
              </div>
            }
            footerActions={
              <>
                <button
                  type="button"
                  onClick={() => setExplainStyle((s) => (s === 'gentle' ? 'classic' : 'gentle'))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-black/12 dark:border-white/15 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                >
                  <span>
                    {explainStyle === 'gentle'
                      ? t(lang, { th: 'มุมมองตำราโบราณ', ja: '伝統解釈へ', ko: '전통 해몽 보기', zh: '傳統解夢', vi: 'Sổ Mơ Cổ', hi: 'पारंपरिक अर्थ', es: 'Vista Clásica', en: 'Classic View' })
                      : t(lang, { th: 'จิตใต้สำนึก', ja: 'やさしい心理', ko: '쉬운 위로', zh: '潛意識版', vi: 'Tiềm Thức', hi: 'सरल अर्थ', es: 'Vista Suave', en: 'Gentle View' })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onSeedLottery(selected.luckyNumbers)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-[#38BDF8]/45 text-xs font-bold text-[#0369A1] dark:text-[#7DD3FC] hover:bg-[#38BDF8]/12 transition-colors"
                >
                  <span className="font-mono-tabular">{selected.luckyNumbers.slice(0, 3).join(' · ')}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSaveReading({
                      portal: 'dream',
                      title: selected.title[lang],
                      summary: primaryNarrative,
                      hint: selected.practicalAdvice[lang],
                      numbers: selected.luckyNumbers,
                      isDeep: isDeepUnlocked,
                    });
                    setIsSaved(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border text-xs font-bold transition-colors ${
                    isSaved
                      ? 'bg-[#64A99A]/20 border-[#64A99A] text-[#14532D] dark:text-[#9BE3D3]'
                      : 'border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/8'
                  }`}
                >
                  <span>{isSaved ? copy.saved : copy.saveReading}</span>
                </button>
              </>
            }
            drawerTitle={selected.title[lang]}
            drawerContent={
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14532D] dark:text-[#86B8A8]">
                    <HeartHandshake className="w-4 h-4 shrink-0" />
                    <span>{t(lang, { th: 'ข่าวดีและกำลังใจ', ja: '希望と応援', ko: '희망과 응원', zh: '希望與力量', vi: 'Hy Vọng & Sức Mạnh', hi: 'आशा और शक्ति', es: 'Esperanza y Fuerza', en: 'Hope & Strength' })}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{selected.hopeReinforcement[lang]}</p>
                </div>

                <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 space-y-1.5">
                  <div className="text-xs font-bold opacity-75">
                    {explainStyle === 'gentle'
                      ? t(lang, { th: 'ตำราโบราณ', ja: '伝統夢辞典', ko: '전통 해몽', zh: '傳統周公解夢', vi: 'Sổ Mơ Cổ Truyền', hi: 'पारंपरिक अर्थ', es: 'Significado Tradicional', en: 'Traditional Meaning' })
                      : t(lang, { th: 'จิตใต้สำนึก', ja: '深層心理', ko: '무의식 메시지', zh: '白話潛意識', vi: 'Tiềm Thức', hi: 'अवचेतन संदेश', es: 'Subconsciente', en: 'Subconscious View' })}
                  </div>
                  <p className="text-sm leading-relaxed">
                    {explainStyle === 'gentle' ? selected.meaning[lang] : selected.gentleSubconscious[lang]}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 space-y-2">
                  <div className="text-xs font-bold text-[#8A6D3B] dark:text-[#E8C574]">{copy.luckyNumbers}</div>
                  <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-lg font-bold text-[#1E3A8A] dark:text-[#E5C878]">
                    {selected.luckyNumbers.map((num) => (
                      <span key={num}>{num}</span>
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed pt-1">{selected.practicalAdvice[lang]}</p>
                </div>

                {isDeepUnlocked && (
                  <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="text-xs font-bold text-[#1E3A8A] dark:text-[#E5C878]">
                      {copy.deepInsightUnlocked}
                    </div>
                    <p className="text-sm leading-relaxed">{selected.deepReflection[lang]}</p>
                    <p className="text-sm leading-relaxed">
                      {buildDeepDobSynthesis(profile.dob, lang, selected.title[lang])}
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
                      speakText(spokenSummary, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
                    }
                  }}
                  onSave={() => {
                    onSaveReading({
                      portal: 'dream',
                      title: selected.title[lang],
                      summary: primaryNarrative,
                      hint: selected.practicalAdvice[lang],
                      numbers: selected.luckyNumbers,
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
                  moduleId="dream"
                  lang={lang}
                  readingTitle={selected.title[lang]}
                  readingSummary={primaryNarrative}
                  readingHighlight={selected.title[lang]}
                  numbers={selected.luckyNumbers}
                />
              </div>
            }
          />
        ) : (
      /* Responsive Split: Symbol List + Heartfelt Subconscious & Traditional Explainer */
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start min-w-0 min-h-0">
        <div className="lg:col-span-4 min-w-0 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[260px] sm:max-h-[320px] lg:max-h-[480px] overflow-y-auto chamber-scrollbar pr-1">
          {filtered.length === 0 ? (
            <div
              className={`sm:col-span-2 lg:col-span-1 p-5 rounded-xl border space-y-3 ${
                isLight
                  ? 'border-[#6F8B5F]/28 bg-[#FAF8F6]/90 text-[#231F20]'
                  : 'border-stone-800 bg-[#191816] text-stone-200'
              }`}
            >
              <p className={`text-sm ${isLight ? 'text-[#61565A]' : 'text-stone-300'}`}>
                {t(lang, {
                  th: `ยังไม่มี "${query}" ในตำราพื้นฐาน แต่ให้ผู้ช่วย AI ถอดรหัสความหมายความฝันของคุณได้ทันที`,
                  ja: `「${query}」は基本辞典にありませんが、今の夢に合わせた深い解釈をすぐにお届けできます。`,
                  ko: `“${query}”은 기본 사전에 없지만, AI가 이 꿈의 상징과 메시지를 바로 해석해 드릴 수 있어요.`,
                  zh: `基礎夢典暫無「${query}」，但能立即為你的真實夢境生成專屬解析。`,
                  vi: `"${query}" chưa có trong danh mục nhanh, nhưng có thể giải mã giấc mơ riêng của bạn ngay lập tức.`,
                  hi: `"${query}" त्वरित सूची में नहीं है, पर हम आपके सपने की व्यक्तिगत व्याख्या अभी दे सकते हैं।`,
                  es: `"${query}" no está en la lista rápida, pero podemos interpretar tu sueño personalizado al instante.`,
                  en: `"${query}" isn't in the quick list, but we can interpret your custom dream right away.`,
                })}
              </p>
              <button
                type="button"
                onClick={handleExplainCustomDream}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg min-h-[42px] transition-colors ${
                  isLight ? 'bg-[#5E794E] text-[#FAF8F6] hover:bg-[#4E6740]' : 'bg-[#C6A052] text-[#121110]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {t(lang, {
                    th: 'ตีความความฝันนี้ทันที',
                    ja: 'この夢を解釈する',
                    ko: '이 꿈 해석하기',
                    zh: '立即解讀此夢',
                    vi: 'Giải mã giấc mơ này',
                    hi: 'इस स्वप्न की व्याख्या देखें',
                    es: 'Interpretar este sueño',
                    en: 'Interpret This Dream',
                  })}
                </span>
              </button>
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors min-h-[54px] ${
                    isLight
                      ? isSelected
                        ? 'bg-[#FAF8F6] border-[#5E794E] shadow-xs'
                        : 'bg-[#FAF8F6]/55 border-[#6F8B5F]/20 hover:bg-[#FAF8F6]'
                      : isSelected
                        ? 'bg-[#1E1C1A] border-[#C6A052]'
                        : 'bg-transparent border-stone-800 hover:bg-[#191816]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className={`font-medium text-sm sm:text-base ${isLight ? 'text-[#231F20]' : 'text-stone-100'}`}>
                      {item.title[lang]}
                    </span>
                    <span className={`font-mono-tabular text-xs shrink-0 ${isLight ? 'text-[#61565A]' : 'text-stone-400'}`}>
                      {item.luckyNumbers.slice(0, 2).join(' · ')}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div
          className={`lg:col-span-8 p-5 sm:p-7 rounded-2xl border space-y-5 min-w-0 min-h-0 ${
            isLight
              ? 'bg-[#FAF8F6]/94 border-[#6F8B5F]/26 text-[#231F20]'
              : 'bg-[#191816] border-stone-800 text-stone-100'
          }`}
        >
          <div className="space-y-2">
            <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${activeOmen.colorClass}`}>
              <OmenIcon className="w-4 h-4 shrink-0" />
              <span>{activeOmen.text}</span>
              <span className="opacity-45" aria-hidden="true">·</span>
              <span className={`font-normal ${isLight ? 'text-[#61565A]' : 'text-stone-400'}`}>
                {explainStyle === 'gentle'
                  ? t(lang, {
                      th: 'ภาษาเข้าใจง่าย อบอุ่นใจ',
                      ja: '10歳にもわかる優しい解説',
                      ko: '10살에게 말하듯 쉬운 위로',
                      zh: '像跟孩子說話般溫柔易懂',
                      vi: 'Ngôn Ngữ Gần Gũi, Ấm Áp',
                      hi: 'बच्चे को समझाने जैसी सरल व स्नेहिल भाषा',
                      es: 'Explicación Clara y Cálida',
                      en: 'Plain & Heart-Friendly View',
                    })
                  : t(lang, {
                      th: 'ตำราทำนายฝันดั้งเดิม',
                      ja: '東洋の伝統解釈',
                      ko: '동양 전통 해몽',
                      zh: '東方傳統周公解夢',
                      vi: 'Giải Mơ Theo Cổ Học',
                      hi: 'पारंपरिक स्वप्न शास्त्र',
                      es: 'Visión Tradicional',
                      en: 'Traditional Lore View',
                    })}
              </span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-display font-semibold ${isLight ? 'text-[#231F20]' : 'text-stone-50'}`}>
              {selected.title[lang]}
            </h2>
          </div>

          {/* Primary Gentle Subconscious or Classic Explanation with Typewriter Animation */}
          <div className={`text-base leading-relaxed max-w-prose ${isLight ? 'text-[#231F20]' : 'text-slate-100'}`}>
            <TypewriterText
              key={`${selected.id}-${explainStyle}-${lang}`}
              text={primaryNarrative}
              lang={lang}
              speedMs={44}
              autoSpeak={false}
              steadySlow
              onSpeechChange={setIsSpeaking}
            />
          </div>

          {/* Progressive Bite-Sized Insights on Mobile; Structured Layout on Desktop */}
          <ProgressiveReadingDeck
            lang={lang}
            resetKey={`${selected.id}-${explainStyle}`}
            desktopGridClass="md:grid-cols-3"
            items={[
              {
                id: 'hope',
                label: t(lang, {
                  th: 'ข่าวดีและกำลังใจ',
                  ja: '希望と応援',
                  ko: '희망과 마음의 응원',
                  zh: '希望與內在力量',
                  vi: 'Hy Vọng & Sức Mạnh',
                  hi: 'आशा और शक्ति',
                  es: 'Esperanza y Fuerza',
                  en: 'Hope & Strength',
                }),
                content: (
                  <div className="p-4 sm:p-5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200/90 dark:border-stone-800 space-y-2 h-full">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-[#86B8A8]">
                      <HeartHandshake className="w-4 h-4 shrink-0" />
                      <span>
                        {t(lang, {
                          th: 'ข่าวดีและกำลังใจจากจิตใต้สำนึกของคุณ',
                          ja: '心があなたに届けたい希望と応援',
                          ko: '이 꿈이 전하는 희망과 마음의 응원',
                          zh: '這個夢帶給你的希望與內在力量',
                          vi: 'Lý Do Giấc Mơ Này Tiếp Thêm Hy Vọng Cho Bạn',
                          hi: 'यह सपना आपको आशा और शक्ति क्यों देता है',
                          es: 'Por Qué Este Sueño Te Da Esperanza y Fuerza',
                          en: 'Why This Gives You Hope & Strength',
                        })}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      {selected.hopeReinforcement[lang]}
                    </p>
                  </div>
                ),
              },
              {
                id: 'complementary',
                label:
                  explainStyle === 'gentle'
                    ? t(lang, {
                        th: 'มุมมองตำราโบราณ',
                        ja: '伝統夢辞典の意味',
                        ko: '전통 해몽서 해석',
                        zh: '傳統周公解夢',
                        vi: 'Sổ Mơ Cổ Truyền',
                        hi: 'पारंपरिक अर्थ',
                        es: 'Significado Tradicional',
                        en: 'Traditional Meaning',
                      })
                    : t(lang, {
                        th: 'ความหมายจิตใต้สำนึก',
                        ja: '深層心理メッセージ',
                        ko: '무의식 메시지',
                        zh: '白話潛意識訊息',
                        vi: 'Thông Điệp Tiềm Thức',
                        hi: 'अवचेतन संदेश',
                        es: 'Mensaje Subconsciente',
                        en: 'Subconscious Meaning',
                      }),
                content: (
                  <div className="p-4 sm:p-5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200/90 dark:border-stone-800 space-y-1.5 text-sm text-stone-600 dark:text-stone-400 h-full">
                    <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                      {explainStyle === 'gentle'
                        ? t(lang, {
                            th: 'มุมมองตามตำราทำนายฝันโบราณ',
                            ja: '伝統夢辞典での意味',
                            ko: '전통 해몽서 해석',
                            zh: '傳統周公解夢觀點',
                            vi: 'Ý Nghĩa Theo Sổ Mơ Cổ Truyền',
                            hi: 'पारंपरिक सांस्कृतिक अर्थ',
                            es: 'Significado Tradicional',
                            en: 'Traditional Cultural Meaning',
                          })
                        : t(lang, {
                            th: 'ความหมายเชิงจิตใต้สำนึกแบบเข้าใจง่าย',
                            ja: 'やさしい深層心理メッセージ',
                            ko: '쉽게 풀어본 무의식 메시지',
                            zh: '白話潛意識暖心訊息',
                            vi: 'Thông Điệp Tiềm Thức Dễ Hiểu',
                            hi: 'सरल अवचेतन संदेश',
                            es: 'Mensaje Subconsciente Simple',
                            en: 'Simple Subconscious Meaning',
                          })}
                    </div>
                    <p className="leading-relaxed text-stone-700 dark:text-stone-300">
                      {explainStyle === 'gentle'
                        ? selected.meaning[lang]
                        : selected.gentleSubconscious[lang]}
                    </p>
                  </div>
                ),
              },
              {
                id: 'step_and_numbers',
                label: t(lang, {
                  th: 'ก้าวเล็กๆ และเลขนำโชค',
                  ja: '今日の一歩・幸運数',
                  ko: '작은 실천 · 행운 숫자',
                  zh: '暖心行動與幸運數字',
                  vi: 'Bước Nhỏ & Số May Mắn',
                  hi: 'कोमल कदम व शुभ अंक',
                  es: 'Paso Amable y Números',
                  en: 'Kind Step & Numbers',
                }),
                content: (
                  <div className="p-4 sm:p-5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200/90 dark:border-stone-800 space-y-3 h-full">
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                        {t(lang, {
                          th: 'ก้าวเล็กๆ ที่อ่อนโยนสำหรับวันนี้',
                          ja: '今日できるやさしい一歩',
                          ko: '오늘 실천할 작은 한 걸음',
                          zh: '今天給自己的一個溫柔小行動',
                          vi: 'Một Bước Nhỏ Dịu Dàng Cho Hôm Nay',
                          hi: 'आज के लिए एक कोमल कदम',
                          es: 'Un Paso Amable para Hoy',
                          en: 'One Kind Step Today',
                        })}
                      </div>
                      <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                        {selected.practicalAdvice[lang]}
                      </p>
                    </div>
                    <div className="space-y-1.5 pt-2 border-t border-stone-200/80 dark:border-stone-800">
                      <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                        {copy.luckyNumbers}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-lg font-semibold text-[#1E3A8A] dark:text-[#E5C878]">
                        {selected.luckyNumbers.map((num) => (
                          <span key={num}>{num}</span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSeedLottery(selected.luckyNumbers)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700 dark:text-stone-300 hover:text-[#1E3A8A] dark:hover:text-[#E5C878] underline underline-offset-4 pt-0.5"
                      >
                        <span>{copy.tryInLottery}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ),
              },
            ]}
          />

          {isDeepUnlocked && (
            <div className="p-5 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
              <div className="text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
                {copy.deepInsightUnlocked}
              </div>
              <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                {selected.deepReflection[lang]}
              </p>
              <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                {buildDeepDobSynthesis(profile.dob, lang, selected.title[lang])}
              </p>
            </div>
          )}

          <div>
            <button
              type="button"
              onClick={handleOpenDreamCard}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-[#B88A3B]/45 bg-[#FDF9F0] dark:bg-[#1B1813] text-[#7A5413] dark:text-[#F0D08A] hover:border-[#B88A3B] transition-colors whitespace-nowrap min-h-[42px]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'สร้างการ์ดความฝัน 9:16',
                  ja: '9:16 夢占いカードを作成',
                  ko: '9:16 꿈 해몽 카드 만들기',
                  zh: '產生 9:16 夢境分享卡',
                  vi: 'Tạo thẻ giấc mơ 9:16',
                  hi: '9:16 स्वप्न कार्ड बनाएँ',
                  es: 'Crear tarjeta de sueño 9:16',
                  en: 'Share 9:16 Dream Card',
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
                portal: 'dream',
                title: selected.title[lang],
                summary: `${selected.gentleSubconscious[lang]} ${selected.hopeReinforcement[lang]}`,
                hint: selected.practicalAdvice[lang],
                numbers: selected.luckyNumbers,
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
            moduleId="dream"
            lang={lang}
            readingTitle={selected.title[lang]}
            readingSummary={`${selected.gentleSubconscious[lang]} ${selected.hopeReinforcement[lang]}`}
            readingHighlight={selected.title[lang]}
            numbers={selected.luckyNumbers}
          />
        </div>
      </div>
        )
      }
    />

    {dreamCardUrl && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Dream Reflection Share Card"
        onClick={() => setDreamCardUrl(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full max-w-sm rounded-2xl border p-4 shadow-2xl space-y-3 ${
            isLight
              ? 'bg-[#FAF8F6] border-[#6F8B5F]/35 text-[#231F20]'
              : 'bg-[#121522] border-[#D4AF6A]/45 text-[#F6EFE2]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">
              {t(lang, {
                th: 'การ์ดความฝัน (9:16)',
                ja: '夢占いカード（9:16）',
                ko: '꿈 해몽 카드 (9:16)',
                zh: '夢境分享卡（9:16）',
                vi: 'Thẻ giấc mơ (9:16)',
                hi: 'स्वप्न कार्ड (9:16)',
                es: 'Tarjeta de sueño (9:16)',
                en: 'Dream Card (9:16)',
              })}
            </span>
            <button
              type="button"
              onClick={() => setDreamCardUrl(null)}
              aria-label="Close dream card"
              className={`p-1.5 rounded-lg min-h-[36px] min-w-[36px] inline-flex items-center justify-center ${
                isLight ? 'text-[#61565A] hover:bg-black/5' : 'text-[#B5AEA1] hover:bg-white/10'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#090B12] max-h-[65dvh] flex items-center justify-center">
            <img
              src={dreamCardUrl}
              alt={`${selected.title[lang]} dream card`}
              className="w-full h-auto max-h-[65dvh] object-contain"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadDreamCard}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border min-h-[42px] ${
                isLight
                  ? 'border-[#6F8B5F]/35 bg-[#EFECE8] text-[#231F20] hover:bg-[#E7E2DC]'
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
              onClick={() => void handleShareDreamCard()}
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
    </>
  );
};
