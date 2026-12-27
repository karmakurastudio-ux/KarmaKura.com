import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowRight, Sun, Compass, AlertTriangle, HeartHandshake, Sparkles, Mic, MicOff, X, Share2, Download } from 'lucide-react';
import { DreamCategory, DreamEntry, ElementAffinity, Language, LifeTopic, SavedReading, UserProfile } from '../types';
import { createGentleCustomDream, DREAM_BOOK } from '../data/dreamBook';
import { t, UI_COPY } from '../lib/i18n';
import { buildDeepDobSynthesis } from '../lib/astrology';
import { playSanctuaryTone, speakText, stopSpeaking, subscribeSpeechSync } from '../lib/soundAndVoice';
import {
  BrowserSpeechRecognition,
  createSpeechRecognition,
  findBestSpokenDreamMatch,
  isSpeechRecognitionSupported,
  rankDreamMatches,
} from '../lib/dreamVoiceSearch';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { ProgressiveReadingDeck } from '../components/ProgressiveReadingReveal';
import { renderDreamShareCard } from '../lib/dreamCardCanvas';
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

  // Voice-to-text dream search state (gracefully hidden when unsupported)
  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const latestTranscriptsRef = useRef<string[]>([]);
  const speechCommittedRef = useRef(false);

  const filtered = useMemo(() => {
    const baseEntries =
      category === 'all' ? DREAM_BOOK : DREAM_BOOK.filter((item) => item.category === category);
    if (!query.trim()) return baseEntries;
    return rankDreamMatches(query, lang, baseEntries).map((m) => m.entry);
  }, [category, query, lang]);

  const handleSelect = useCallback(
    (entry: DreamEntry) => {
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
    [lang, onJourneyCapture, onResonanceSignal, profile.soundFx]
  );

  const applySpokenTranscript = useCallback(
    (transcripts: string[]) => {
      const cleaned = transcripts.map((item) => item.trim()).filter(Boolean);
      if (cleaned.length === 0) return;

      const { transcript, bestMatch } = findBestSpokenDreamMatch(cleaned, lang, DREAM_BOOK);
      if (!transcript) return;

      setQuery(transcript);
      setVoiceNotice(null);

      if (bestMatch) {
        if (category !== 'all' && bestMatch.entry.category !== category) {
          setCategory('all');
        }
        handleSelect(bestMatch.entry);
      } else {
        const customEntry = createGentleCustomDream(transcript, lang);
        setExplainStyle('gentle');
        handleSelect(customEntry);
      }
    },
    [category, handleSelect, lang]
  );

  const stopVoiceListening = useCallback(() => {
    const active = recognitionRef.current;
    if (active) {
      try {
        active.stop();
      } catch {
        // ignore stop errors on already-ended sessions
      }
    }
    setIsListening(false);
  }, []);

  const handleToggleVoiceSearch = useCallback(() => {
    if (!speechSupported) return;

    if (isListening) {
      stopVoiceListening();
      return;
    }

    // Stop any active TTS narration so the microphone doesn't pick up playback
    stopSpeaking();
    setIsSpeaking(false);
    setVoiceNotice(null);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    const recognition = createSpeechRecognition(lang);
    if (!recognition) return;

    recognitionRef.current = recognition;
    latestTranscriptsRef.current = [];
    speechCommittedRef.current = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const altBuckets: string[] = [];
      let hasFinal = false;

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) hasFinal = true;
        const maxAlt = Math.min(result.length, 3);
        for (let a = 0; a < maxAlt; a++) {
          const piece = result[a]?.transcript || '';
          altBuckets[a] = `${altBuckets[a] || ''} ${piece}`.trim();
        }
      }

      const primary = altBuckets[0] || '';
      if (primary) {
        latestTranscriptsRef.current = altBuckets.filter(Boolean);
        setQuery(primary);
      }

      if (hasFinal && !speechCommittedRef.current && latestTranscriptsRef.current.length > 0) {
        speechCommittedRef.current = true;
        applySpokenTranscript(latestTranscriptsRef.current);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'aborted') return;

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceNotice(
          t(lang, {
            th: 'ไม่สามารถเข้าถึงไมโครโฟนได้ คุณสามารถพิมพ์คำค้นความฝันแทนได้ตามปกติ',
            ja: 'マイクへのアクセスが許可されていません。このまま文字入力で検索できます。',
            ko: '마이크 권한이 허용되지 않았습니다. 평소처럼 직접 입력해 검색해 주세요.',
            zh: '無法使用麥克風，您仍可直接輸入夢境關鍵字查詢。',
            vi: 'Chưa cấp quyền micro. Bạn vẫn có thể gõ giấc mơ bình thường.',
            hi: 'माइक्रोफ़ोन की अनुमति नहीं मिली। आप सामान्य रूप से टाइप करके खोज सकते हैं।',
            es: 'No se pudo usar el micrófono. Puedes escribir tu sueño normalmente.',
            en: 'Microphone permission was blocked. You can still type your dream normally.',
          })
        );
      } else if (event.error === 'no-speech') {
        setVoiceNotice(
          t(lang, {
            th: 'ยังไม่ได้ยินเสียงพูด ลองแตะไมโครโฟนอีกครั้งหรือพิมพ์คำค้นได้เลย',
            ja: '音声が聞き取れませんでした。もう一度マイクを押すか文字で入力してください。',
            ko: '음성이 감지되지 않았습니다. 다시 시도하거나 직접 입력해 주세요.',
            zh: '未偵測到語音，請再輕點麥克風一次或直接輸入。',
            vi: 'Chưa nghe thấy giọng nói. Hãy thử chạm lại micro hoặc gõ từ khóa.',
            hi: 'कोई आवाज़ सुनाई नहीं दी। दोबारा कोशिश करें या सीधे टाइप करें।',
            es: 'No se detectó voz. Inténtalo de nuevo o escribe tu sueño.',
            en: 'No speech detected. Tap the mic to try again, or type your dream.',
          })
        );
      } else {
        setVoiceNotice(
          t(lang, {
            th: 'ระบบรับเสียงไม่พร้อมใช้งานชั่วคราว กรุณาพิมพ์คำค้นแทน',
            ja: '音声入力を一時的に利用できません。文字入力をお使いください。',
            ko: '음성 인식을 잠시 사용할 수 없습니다. 직접 입력해 주세요.',
            zh: '語音辨識暫時無法使用，請直接輸入文字搜尋。',
            vi: 'Nhận diện giọng nói tạm gián đoạn. Bạn hãy gõ từ khóa nhé.',
            hi: 'वॉइस खोज अभी उपलब्ध नहीं है। कृपया टाइप करके खोजें।',
            es: 'El dictado por voz no estuvo disponible. Puedes escribir normalmente.',
            en: 'Voice input is unavailable right now. Please type your dream instead.',
          })
        );
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
      if (!speechCommittedRef.current && latestTranscriptsRef.current.length > 0) {
        speechCommittedRef.current = true;
        applySpokenTranscript(latestTranscriptsRef.current);
      }
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
      recognitionRef.current = null;
    }
  }, [applySpokenTranscript, isListening, lang, speechSupported, stopVoiceListening]);

  // Stop active voice capture if language changes so locale always stays synced
  useEffect(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
      setIsListening(false);
    }
    setVoiceNotice(null);
  }, [lang]);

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
    const customEntry = createGentleCustomDream(query.trim(), lang);
    setExplainStyle('gentle');
    handleSelect(customEntry);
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
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      stopSpeaking();
    };
  }, []);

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
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B88A3B]/42 bg-[#FBF8F1]/96 dark:bg-[#151826]/95 text-xs font-semibold text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] min-h-[38px] whitespace-nowrap transition-colors"
        >
          <Share2 className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
          <span className="hidden sm:inline">
            {t(lang, { th: 'การ์ดแชร์', ja: 'シェア', ko: '카드 공유', zh: '分享夢卡', vi: 'Chia sẻ', hi: 'शेयर कार्ड', es: 'Tarjeta', en: 'Share Card' })}
          </span>
        </button>
      }
      setupContent={
        <>
          {/* Unified Dark Moonlit Dream Lagoon Header Banner */}
          <PortalHeroBanner
            portal="dream"
            lang={lang}
            profile={profile}
            imageSrc={dreamMoonlightSeaImg}
          />

      {/* Low-friction Search, Custom Dream Support & Mode Switch */}
      <div className="space-y-4 pb-6 border-b border-stone-200 dark:border-stone-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5 flex-1 max-w-2xl">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-stone-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (voiceNotice) setVoiceNotice(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && query.trim()) {
                      e.preventDefault();
                      if (filtered.length > 0) {
                        handleSelect(filtered[0]);
                      } else {
                        handleExplainCustomDream();
                      }
                    }
                  }}
                  placeholder={t(lang, {
                    th: 'พิมพ์หรือกดไมค์เล่าสิ่งที่ฝัน เช่น งู ทอง น้ำ ฟันหลุด...',
                    ja: '夢を入力またはマイクで話す（例：蛇、金、海、歯）...',
                    ko: '꿈을 입력하거나 마이크로 말해보세요 (예: 뱀, 황금, 바다, 이빨)...',
                    zh: '輸入或點擊麥克風說出夢境（如：蛇、黃金、大海、掉牙）...',
                    vi: 'Nhập hoặc nhấn micro kể giấc mơ (vd: rắn, vàng, nước, rụng răng)...',
                    hi: 'सपना लिखें या माइक से बोलें (जैसे: साँप, सोना, पानी, दाँत)...',
                    es: 'Escribe o dicta tu sueño (ej.: serpiente, oro, agua, dientes)...',
                    en: 'Type or speak a dream (e.g., snake, teeth, flying, lost key)...',
                  })}
                  className={`w-full ps-10 ${
                    speechSupported
                      ? query && !isListening
                        ? 'pe-20'
                        : 'pe-12'
                      : query
                        ? 'pe-10'
                        : 'pe-4'
                  } py-3 text-sm rounded-lg bg-white dark:bg-[#191816] border ${
                    isListening
                      ? 'border-[#C6A052] ring-2 ring-[#D4AF6A]/35'
                      : 'border-stone-300 dark:border-stone-700'
                  } text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#C6A052] min-h-[44px] transition-colors`}
                />

                <div className="absolute end-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {query && !isListening && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setVoiceNotice(null);
                      }}
                      aria-label={t(lang, {
                        th: 'ล้างคำค้นหา',
                        ja: '検索をクリア',
                        ko: '검색어 지우기',
                        zh: '清除搜尋',
                        vi: 'Xóa tìm kiếm',
                        hi: 'खोज साफ़ करें',
                        es: 'Limpiar búsqueda',
                        en: 'Clear search',
                      })}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {speechSupported && (
                    <button
                      type="button"
                      onClick={handleToggleVoiceSearch}
                      aria-pressed={isListening}
                      aria-label={
                        isListening
                          ? t(lang, {
                              th: 'หยุดฟังเสียง',
                              ja: '音声入力を停止',
                              ko: '음성 인식 중지',
                              zh: '停止語音輸入',
                              vi: 'Dừng nghe giọng nói',
                              hi: 'सुनना बंद करें',
                              es: 'Detener dictado',
                              en: 'Stop voice input',
                            })
                          : t(lang, {
                              th: 'พูดเล่าความฝันด้วยเสียง',
                              ja: '声で夢を検索',
                              ko: '음성으로 꿈 검색',
                              zh: '語音說出夢境',
                              vi: 'Nói để tìm giấc mơ',
                              hi: 'बोलकर सपना खोजें',
                              es: 'Hablar para buscar tu sueño',
                              en: 'Speak your dream',
                            })
                      }
                      title={
                        isListening
                          ? t(lang, {
                              th: 'กำลังฟัง… แตะเพื่อหยุด',
                              ja: '聞き取り中… タップで停止',
                              ko: '듣는 중… 탭하여 중지',
                              zh: '正在聆聽… 輕點停止',
                              vi: 'Đang nghe… chạm để dừng',
                              hi: 'सुन रहे हैं… रोकने के लिए टैप करें',
                              es: 'Escuchando… toca para detener',
                              en: 'Listening… tap to stop',
                            })
                          : t(lang, {
                              th: 'พูดเล่าความฝัน',
                              ja: 'マイクで夢を話す',
                              ko: '마이크로 꿈 말하기',
                              zh: '點擊麥克風說出夢境',
                              vi: 'Chạm micro để kể giấc mơ',
                              hi: 'अपना सपना बोलें',
                              es: 'Hablar tu sueño',
                              en: 'Speak your dream',
                            })
                      }
                      className={`relative inline-flex items-center justify-center w-9 h-9 rounded-md transition-colors ${
                        isListening
                          ? 'bg-[#D4AF6A]/25 text-[#8A6D3B] dark:bg-[#C6A052]/25 dark:text-[#F3D895] ring-1 ring-[#C6A052]'
                          : 'text-stone-500 hover:text-[#8A6D3B] hover:bg-[#D4AF6A]/15 dark:text-stone-400 dark:hover:text-[#E5C878] dark:hover:bg-[#C6A052]/15'
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="w-4 h-4" />
                          <span
                            aria-hidden="true"
                            className="absolute top-1 end-1 w-2 h-2 rounded-full bg-[#C6A052] animate-ping"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-1 end-1 w-2 h-2 rounded-full bg-[#B58938]"
                          />
                        </>
                      ) : (
                        <Mic className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {query.trim() && (
                <button
                  type="button"
                  onClick={handleExplainCustomDream}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>
                    {t(lang, {
                      th: 'อธิบายฝันนี้แบบเข้าใจง่าย',
                      ja: 'この夢を優しく読み解く',
                      ko: '이 꿈을 따뜻하게 풀어보기',
                      zh: '溫柔白話解讀此夢',
                      vi: 'Giải Mơ Nhẹ Nhàng',
                      hi: 'सरल व स्नेहपूर्ण व्याख्या',
                      es: 'Explicar con Calma',
                      en: 'Explain Gently',
                    })}
                  </span>
                </button>
              )}
            </div>

            {(isListening || voiceNotice) && (
              <div
                aria-live="polite"
                className={`text-xs px-1 flex items-center gap-1.5 ${
                  isListening
                    ? 'text-[#8A6D3B] dark:text-[#E5C878] font-medium'
                    : 'text-stone-500 dark:text-stone-400'
                }`}
              >
                {isListening ? (
                  <>
                    <span className="inline-block w-2 h-2 rounded-full bg-[#C6A052] animate-pulse shrink-0" />
                    <span>
                      {t(lang, {
                        th: 'กำลังฟังความฝันของคุณ… พูดได้เลย (เช่น ฝันเห็นงู ทอง หรือน้ำใส)',
                        ja: '聞き取り中です… 見た夢を話してください（例：蛇、金、海など）',
                        ko: '듣고 있습니다… 꿈 이야기를 말씀해 주세요 (예: 뱀, 황금, 바다)',
                        zh: '正在聆聽… 請說出你的夢境（例如：蛇、黃金、大海）',
                        vi: 'Đang lắng nghe… hãy kể giấc mơ của bạn (vd: rắn, vàng, nước)',
                        hi: 'सुन रहे हैं… अपना सपना बोलें (जैसे: साँप, सोना, पानी)',
                        es: 'Escuchando… cuenta tu sueño (ej.: serpiente, oro, agua)',
                        en: 'Listening… speak your dream (e.g., snake, golden water, flying)',
                      })}
                    </span>
                  </>
                ) : (
                  <span>{voiceNotice}</span>
                )}
              </div>
            )}
          </div>

          {/* Reading Perspective Toggle: Simple Subconscious (10yo-friendly) vs Traditional Book */}
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EBE6DF] dark:bg-[#1E1C1A] self-start shrink-0">
            <button
              type="button"
              onClick={() => setExplainStyle('gentle')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[40px] ${
                explainStyle === 'gentle'
                  ? 'bg-white dark:bg-[#2C2926] text-stone-900 dark:text-stone-50 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {t(lang, {
                th: 'เข้าใจง่าย · จิตใต้สำนึก',
                ja: 'やさしい深層心理',
                ko: '쉬운 무의식 · 위로',
                zh: '白話暖心・潛意識',
                vi: 'Dễ Hiểu · Tiềm Thức',
                hi: 'सरल व अवचेतन अर्थ',
                es: 'Simple y Reconfortante',
                en: 'Simple & Supportive',
              })}
            </button>
            <button
              type="button"
              onClick={() => setExplainStyle('classic')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[40px] ${
                explainStyle === 'classic'
                  ? 'bg-white dark:bg-[#2C2926] text-stone-900 dark:text-stone-50 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {t(lang, {
                th: 'ตำราโบราณ',
                ja: '伝統夢辞典',
                ko: '전통 해몽서',
                zh: '周公解夢典籍',
                vi: 'Sổ Mơ Truyền Thống',
                hi: 'पारंपरिक स्वप्न शास्त्र',
                es: 'Libro Tradicional',
                en: 'Classic Book',
              })}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                category === cat.id
                  ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#C6A052] dark:bg-[#C6A052] dark:text-[#121110]'
                  : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {cat.label[lang]}
            </button>
          ))}
        </div>
      </div>
        </>
      }
      stageContent={
        isStageFocused ? (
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start min-w-0 min-h-0">
        <div className="lg:col-span-4 min-w-0 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 max-h-[280px] sm:max-h-[340px] lg:max-h-[540px] overflow-y-auto chamber-scrollbar pr-1">
          {filtered.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-1 p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-[#191816] space-y-3">
              <p className="text-sm text-stone-600 dark:text-stone-300">
                {t(lang, {
                  th: `ยังไม่มี "${query}" ในตำราพื้นฐาน แต่คุณสามารถให้ระบบช่วยถอดรหัสความหมายเชิงจิตใต้สำนึกแบบอบอุ่นได้ทันที`,
                  ja: `「${query}」は基本辞典にありませんが、今の気持ちに寄り添うやさしい深層解釈をすぐにお届けできます。`,
                  ko: `“${query}”은 기본 사전에 없지만, 마음을 따뜻하게 다독이는 무의식 해석을 바로 받아보실 수 있어요.`,
                  zh: `基礎夢典暫無「${query}」，但我們能立即為你解析背後的潛意識暖心訊息。`,
                  vi: `"${query}" chưa có trong danh mục nhanh, nhưng chúng tôi có thể giải mã ý nghĩa tiềm thức đầy khích lệ ngay cho bạn.`,
                  hi: `"${query}" त्वरित सूची में नहीं है, पर हम तुरंत इसके गहरे अवचेतन व संबल भरे अर्थ बता सकते हैं।`,
                  es: `"${query}" no está en la lista rápida, pero podemos interpretar su mensaje subconsciente con calidez al instante.`,
                  en: `"${query}" isn't in the quick list, but we can gently reflect on its subconscious meaning right away.`,
                })}
              </p>
              <button
                type="button"
                onClick={handleExplainCustomDream}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110] min-h-[42px]"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {t(lang, {
                    th: 'รับคำอธิบายเสริมพลังใจ',
                    ja: 'やさしい解釈を見る',
                    ko: '따뜻한 해석 보기',
                    zh: '查看暖心夢境解析',
                    vi: 'Nhận Lời Giải Khích Lệ',
                    hi: 'उत्साहवर्धक व्याख्या देखें',
                    es: 'Ver Mensaje Alentador',
                    en: 'Get Encouraging Insight',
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
                  className={`w-full text-left p-4 rounded-xl border transition-colors min-h-[60px] ${
                    isSelected
                      ? 'bg-white dark:bg-[#1E1C1A] border-[#1E3A8A] dark:border-[#C6A052]'
                      : 'bg-transparent border-stone-200 dark:border-stone-800 hover:bg-white/70 dark:hover:bg-[#191816]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-sm sm:text-base text-stone-900 dark:text-stone-100">
                      {item.title[lang]}
                    </span>
                    <span className="font-mono-tabular text-xs text-stone-500 dark:text-stone-400 shrink-0">
                      {item.luckyNumbers.slice(0, 2).join(' · ')}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div
          className="lg:col-span-8 p-5 sm:p-8 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 space-y-6 min-w-0 min-h-0"
        >
          <div className="space-y-2">
            <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${activeOmen.colorClass}`}>
              <OmenIcon className="w-4 h-4 shrink-0" />
              <span>{activeOmen.text}</span>
              <span className="text-stone-400" aria-hidden="true">·</span>
              <span className="text-stone-500 dark:text-stone-400 font-normal">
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
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-stone-900 dark:text-stone-50">
              {selected.title[lang]}
            </h2>
          </div>

          {/* Primary Gentle Subconscious or Classic Explanation with Typewriter Animation */}
          <div className="text-base leading-relaxed text-slate-800 dark:text-slate-100 max-w-prose">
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
          className="relative w-full max-w-sm rounded-2xl bg-[#121522] border border-[#D4AF6A]/45 p-4 shadow-2xl space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#F6EFE2]">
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
              className="p-1.5 rounded-lg text-[#B5AEA1] hover:bg-white/10 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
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
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10 min-h-[42px]"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, { th: 'ดาวน์โหลด PNG', ja: 'PNG保存', ko: 'PNG 저장', zh: '下載 PNG', vi: 'Tải PNG', hi: 'PNG सहेजें', es: 'Descargar', en: 'Download PNG' })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleShareDreamCard()}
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
    </>
  );
};
