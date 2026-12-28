import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Gem, Loader2, Mic, MicOff, MessageCircle, RotateCcw, Share2, Shuffle, Download, Sparkles, X } from 'lucide-react';
import { CrystalStone, ElementAffinity, Language, LifeTopic, SavedReading, UserProfile } from '../types';
import { CRYSTALS, SITUATION_CRYSTAL_PRESETS, SituationCrystalPreset } from '../data/crystals';
import { t, UI_COPY } from '../lib/i18n';
import { buildDeepDobSynthesis } from '../lib/astrology';
import { playSanctuaryTone, speakText, stopSpeaking } from '../lib/soundAndVoice';
import {
  BrowserSpeechRecognition,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
} from '../lib/dreamVoiceSearch';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { CollapsibleInsightSection } from '../components/ProgressiveReadingReveal';
import { KeepsakeGiftModal, KeepsakeTriggerButton } from '../components/KeepsakeGiftModal';
import { AcquireMineralLink } from '../components/AcquireMineralLink';
import { getMineralDropForCrystal } from '../lib/curatedMineralAffiliates';
import { recordAnonymousTrendSignal } from '../lib/anonymousTrends';
import { renderCrystalShareCard } from '../lib/crystalCardCanvas';
import {
  CrystalImageState,
  evictCachedCrystalImage,
  readCachedCrystalImage,
  requestCrystalImage,
} from '../lib/crystalImageCache';
import crystalAltarImg from '../assets/images/healing-crystal-stones-altar.jpg';

interface CrystalPortalProps {
  lang: Language;
  profile: UserProfile;
  initialSituationTopic?: LifeTopic | null;
  onClearInitialSituation?: () => void;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
  onShareToCommunity?: (topic: LifeTopic, crystalName: string) => void;
  onResonanceSignal?: (signal: { symbol: string; element?: ElementAffinity; topic?: LifeTopic }) => void;
}

const CAST_ROLES: Record<Language, string>[] = [
  { th: 'พลังงานหลัก (Core)', ja: '中心の気（コア）', ko: '핵심 기운', zh: '核心守護石', vi: 'Đá Nền Tảng', hi: 'मुख्य सहायक रत्न', es: 'Piedra Central', en: 'Core Support' },
  { th: 'หินช่วยปลอบใจ (Ease)', ja: '心の支え', ko: '마음 진정', zh: '溫柔撫慰石', vi: 'Đá Xoa Dịu', hi: 'मानसिक शांति रत्न', es: 'Calma Suave', en: 'Gentle Balance' },
  { th: 'หินแห่งก้าวต่อไป (Action)', ja: '行動の鍵', ko: '실천 열쇠', zh: '行動開運石', vi: 'Đá Hành Động', hi: 'कदम व कर्म रत्न', es: 'Piedra de Acción', en: 'Action Stone' },
];

export const CrystalPortal: React.FC<CrystalPortalProps> = ({
  lang,
  profile,
  initialSituationTopic,
  onClearInitialSituation,
  onSaveReading,
  onConsumeDeepPass,
  onOpenPasses,
  onShareToCommunity,
  onResonanceSignal,
}) => {
  const copy = UI_COPY[lang];
  const [activePreset, setActivePreset] = useState<SituationCrystalPreset | null>(null);
  const [castCount, setCastCount] = useState<1 | 3>(3);
  const [castStones, setCastStones] = useState<CrystalStone[]>([
    CRYSTALS[0],
    CRYSTALS[3],
    CRYSTALS[2],
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isCasting, setIsCasting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [isStageFocused, setIsStageFocused] = useState(false);
  const [revealNonce, setRevealNonce] = useState(0);
  const [cardShareUrl, setCardShareUrl] = useState<string | null>(null);
  const [keepsakeOpen, setKeepsakeOpen] = useState(false);

  // Unified Crystal Input Bar state
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [typePhase, setTypePhase] = useState<'typing' | 'pausing' | 'clearing'>('typing');
  const [reducedMotion, setReducedMotion] = useState(false);
  const barRootRef = useRef<HTMLDivElement | null>(null);
  const barInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const activeStone = castStones[activeIdx] || castStones[0];
  const activeMineralDrop = useMemo(
    () => getMineralDropForCrystal(activeStone.id),
    [activeStone.id]
  );

  // Explicit per-mineral generated specimen photograph state (idle | loading | ready | error)
  const [imageState, setImageState] = useState<CrystalImageState>(() => {
    const cached = readCachedCrystalImage(activeStone.id);
    if (cached) {
      return { status: 'ready', src: cached, error: null, cached: true };
    }
    return { status: 'idle', src: null, error: null };
  });
  const [imageRetryNonce, setImageRetryNonce] = useState(0);
  const lastRetryNonceRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const stoneId = activeStone.id;
    const stoneNameEn = activeStone.name.en;
    const stoneFormula = activeStone.mineral;
    const stoneColor = activeStone.colorHex;
    const forceRefresh = imageRetryNonce !== lastRetryNonceRef.current;
    lastRetryNonceRef.current = imageRetryNonce;

    if (!forceRefresh) {
      const cached = readCachedCrystalImage(stoneId);
      if (cached) {
        setImageState({ status: 'ready', src: cached, error: null, cached: true });
        return () => {
          cancelled = true;
        };
      }
    }

    setImageState({ status: 'loading', src: null, error: null });

    requestCrystalImage({
      mineralId: stoneId,
      mineralName: stoneNameEn,
      mineralFormula: stoneFormula,
      colorHint: stoneColor,
      forceRefresh,
    })
      .then((res) => {
        if (cancelled) return;
        setImageState({
          status: 'ready',
          src: res.imageUrl,
          error: null,
          cached: res.cached,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to generate crystal specimen photograph.';
        setImageState({
          status: 'error',
          src: null,
          error: message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [activeStone.id, activeStone.name.en, activeStone.mineral, activeStone.colorHex, imageRetryNonce]);

  const handleRetryCrystalImage = () => {
    evictCachedCrystalImage(activeStone.id);
    setImageRetryNonce((n) => n + 1);
  };

  const handleCrystalImgDecodeError = () => {
    evictCachedCrystalImage(activeStone.id);
    setImageState({
      status: 'error',
      src: null,
      error: t(lang, {
        th: 'ไม่สามารถแสดงภาพตัวอย่างแร่ได้ กรุณาลองใหม่',
        ja: '鉱物標本の写真を読み込めませんでした。再試行してください。',
        ko: '광물 표본 사진을 불러오지 못했습니다. 다시 시도해 주세요.',
        zh: '無法載入礦石標本照片，請重試。',
        vi: 'Không thể tải ảnh mẫu khoáng vật. Vui lòng thử lại.',
        hi: 'खनिज नमूने की तस्वीर लोड नहीं हो सकी। कृपया पुनः प्रयास करें।',
        es: 'No se pudo cargar la foto del mineral. Reintenta.',
        en: 'Could not display the crystal specimen photo. Please retry.',
      }),
    });
  };

  const renderCrystalPhotoSlot = (options: {
    containerClassName: string;
    overlay?: React.ReactNode;
    compact?: boolean;
  }) => {
    const isLoading = imageState.status === 'idle' || imageState.status === 'loading';
    const isReady = imageState.status === 'ready' && Boolean(imageState.src);
    const isError = imageState.status === 'error';

    return (
      <div
        className={`relative overflow-hidden bg-[#111215] ${options.containerClassName}`}
        data-crystal-image-status={imageState.status}
        data-crystal-mineral={activeStone.id}
      >
        {isReady && imageState.src && (
          <img
            src={imageState.src}
            alt={`${activeStone.name[lang]} (${activeStone.mineral}) macro mineral specimen photograph`}
            referrerPolicy="no-referrer"
            onError={handleCrystalImgDecodeError}
            className="w-full h-full object-cover"
          />
        )}

        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center bg-gradient-to-br from-[#191B20] via-[#121317] to-[#0D0E11] text-stone-200"
          >
            <Loader2 className="w-6 h-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
            <div className="space-y-0.5 max-w-[260px]">
              <div className="text-xs font-semibold text-white/90 truncate">
                {activeStone.name[lang]}
              </div>
              <div className="text-[11px] text-white/60 leading-snug">
                {t(lang, {
                  th: 'กำลังสร้างภาพถ่ายมาโครของแร่...',
                  ja: '鉱物マクロ写真を生成中…',
                  ko: '광물 매크로 사진 생성 중…',
                  zh: '正在生成礦石微距寫真…',
                  vi: 'Đang tạo ảnh macro khoáng vật…',
                  hi: 'खनिज मैक्रो फोटो तैयार हो रही है…',
                  es: 'Generando foto macro del mineral…',
                  en: 'Generating macro mineral specimen…',
                })}
              </div>
            </div>
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 p-4 text-center bg-gradient-to-br from-[#1C1616] via-[#151213] to-[#0E0D0E] text-stone-200"
          >
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
            <div className="space-y-0.5 max-w-[280px]">
              <div className="text-xs font-semibold text-white/95">
                {activeStone.name[lang]}
              </div>
              <p
                className={`text-[11px] text-stone-300/90 leading-snug ${
                  options.compact ? 'line-clamp-2' : 'line-clamp-3'
                }`}
              >
                {imageState.error}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetryCrystalImage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF6A] text-[#14100C] text-[11px] font-semibold hover:brightness-105 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t(lang, {
                  th: 'ลองใหม่',
                  ja: '再試行',
                  ko: '다시 시도',
                  zh: '重試',
                  vi: 'Thử lại',
                  hi: 'पुनः प्रयास',
                  es: 'Reintentar',
                  en: 'Retry Photo',
                })}
              </span>
            </button>
          </div>
        )}

        {!isError && options.overlay}
      </div>
    );
  };

  const applySituationPreset = (preset: SituationCrystalPreset) => {
    stopSpeaking();
    setIsSpeaking(false);
    playSanctuaryTone('crystal', profile.soundFx);
    const matched = preset.stoneIds
      .map((id) => CRYSTALS.find((c) => c.id === id))
      .filter((c): c is CrystalStone => Boolean(c));
    setActivePreset(preset);
    setCastCount(3);
    setCastStones(matched);
    setActiveIdx(0);
    setIsSaved(false);
    setIsDeepUnlocked(false);
    setIsStageFocused(true);
    setRevealNonce((n) => n + 1);
    if (matched[0]) {
      onResonanceSignal?.({ symbol: matched[0].name[lang], element: 'earth', topic: preset.id });
      recordAnonymousTrendSignal({
        chamber: 'crystal',
        moodTopic: preset.id,
        mineralId: matched[0].id,
      });
    }
  };

  useEffect(() => {
    if (!initialSituationTopic) return;
    const preset = SITUATION_CRYSTAL_PRESETS.find((p) => p.id === initialSituationTopic);
    if (preset) {
      applySituationPreset(preset);
    }
    onClearInitialSituation?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSituationTopic]);

  const performCast = (count: 1 | 3 = castCount) => {
    stopSpeaking();
    setIsSpeaking(false);
    playSanctuaryTone('crystal', profile.soundFx);
    setActivePreset(null);
    setCastCount(count);
    setIsCasting(true);
    setIsSaved(false);
    setIsDeepUnlocked(false);

    window.setTimeout(() => {
      const shuffled = [...CRYSTALS].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, count);
      setCastStones(picked);
      setActiveIdx(0);
      setIsCasting(false);
      setIsStageFocused(true);
      setRevealNonce((n) => n + 1);
      if (picked[0]) {
        onResonanceSignal?.({ symbol: picked[0].name[lang], element: 'earth' });
        recordAnonymousTrendSignal({ chamber: 'crystal', mineralId: picked[0].id });
      }
    }, 240);
  };

  const selectSpecificStone = (stone: CrystalStone) => {
    stopSpeaking();
    setIsSpeaking(false);
    playSanctuaryTone('crystal', profile.soundFx);
    setActivePreset(null);
    setCastCount(1);
    setCastStones([stone]);
    setActiveIdx(0);
    setIsSaved(false);
    setIsDeepUnlocked(false);
    setIsStageFocused(true);
    setRevealNonce((n) => n + 1);
    onResonanceSignal?.({ symbol: stone.name[lang], element: 'earth' });
    recordAnonymousTrendSignal({ chamber: 'crystal', mineralId: stone.id });
  };

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const activeParagraph = useMemo(() => {
    if (activePreset) {
      return `${activePreset.empathyMessage[lang]} ${activeStone.coreMessage[lang]}`;
    }
    if (castCount === 1 || activeIdx === 0) return activeStone.coreMessage[lang];
    if (activeIdx === 1) return activeStone.hiddenBlock[lang];
    return activeStone.actionGuidance[lang];
  }, [activePreset, activeStone, castCount, activeIdx, lang]);

  const spokenText = activePreset
    ? `${activePreset.label[lang]}. ${activeParagraph} ${activePreset.groundingStep[lang]} ${activePreset.affirmation[lang]}`
    : `${activeStone.name[lang]}. ${activeParagraph} ${activeStone.actionGuidance[lang]}`;

  const breadcrumbLabel = activePreset
    ? activePreset.label[lang]
    : `${activeStone.name[lang]}${castCount === 3 ? ' · 3' : ''}`;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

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
    };
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (barRootRef.current && !barRootRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setIsFocused(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        barInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [dropdownOpen]);

  type CrystalSuggestion = {
    id: string;
    label: string;
    description: string;
    dotHexes: string[];
    run: () => void;
  };

  const crystalSuggestions: CrystalSuggestion[] = useMemo(() => {
    const modeItems: CrystalSuggestion[] = [
      {
        id: 'cast_1',
        label: t(lang, {
          th: 'เสี่ยงทาย 1 ก้อน',
          ja: '1石リーディング',
          ko: '원석 1개 뽑기',
          zh: '單石直覺占卜',
          vi: 'Rút 1 Viên Đá',
          hi: '1-रत्न चयन',
          es: '1 Cristal',
          en: '1-Stone Cast',
        }),
        description: t(lang, {
          th: 'จับคู่หินนำทางหนึ่งก้อนเพื่อคำตอบที่เรียบง่ายทันที',
          ja: '今のあなたに必要な一石を直感で引き当てます。',
          ko: '지금 마음을 비추는 원석 한 개를 바로 뽑습니다.',
          zh: '抽取一顆最貼近此刻心境的單石指引。',
          vi: 'Rút một viên đá duy nhất cho lời nhắc ngắn gọn.',
          hi: 'तुरंत स्पष्टता के लिए एक मार्गदर्शक रत्न चुनें।',
          es: 'Saca una sola piedra para una guía clara e inmediata.',
          en: 'Draw one grounding stone for immediate clarity.',
        }),
        dotHexes: ['#C9A25E'],
        run: () => performCast(1),
      },
      {
        id: 'spread_3',
        label: t(lang, {
          th: 'เสี่ยงทาย 3 ก้อน',
          ja: '3石キャスト',
          ko: '3개 원석 캐스팅',
          zh: '三石陣法占卜',
          vi: 'Gieo 3 Viên Đá',
          hi: '3-रत्न हृदय मार्गदर्शन',
          es: 'Tirada de 3 Cristales',
          en: '3-Crystal Heart Spread',
        }),
        description: t(lang, {
          th: 'เปิดไพ่หินสามก้อน: แกนหลัก ความอ่อนโยน และก้าวต่อไป',
          ja: '中心・癒やし・行動の3石で心の流れを読み解きます。',
          ko: '핵심, 진정, 실천의 3개 원석으로 마음을 살핍니다.',
          zh: '以核心、撫慰、行動三石解析此刻心緒。',
          vi: 'Ba viên đá đại diện nền tảng, xoa dịu và hành động.',
          hi: 'मुख्य आधार, शांति और अगला कदम दिखाने वाले 3 रत्न।',
          es: 'Tres piedras: sostén central, calma y siguiente paso.',
          en: 'Core support, gentle balance, and next action trio.',
        }),
        dotHexes: ['#C9A25E', '#64A99A', '#9CB8E6'],
        run: () => performCast(3),
      },
      {
        id: 'cast_now',
        label: t(lang, {
          th: 'โยนหินเสี่ยงทายสุ่ม',
          ja: '石をキャストする',
          ko: '원석 캐스팅하기',
          zh: '擲石占卜',
          vi: 'Gieo Đá Ngẫu Nhiên',
          hi: 'रत्न चुनें',
          es: 'Lanzar Cristales',
          en: 'Cast Stones',
        }),
        description: t(lang, {
          th: 'สับและสุ่มหินชุดใหม่ตามจังหวะปัจจุบันของคุณ',
          ja: '今の波長に合わせて新しく石をランダムに投げます。',
          ko: '현재 흐름에 맞춰 새로운 원석을 무작위로 뽑습니다.',
          zh: '重新隨機擲出與你此刻共振的礦石組合。',
          vi: 'Gieo lại bộ đá ngẫu nhiên theo nhịp hiện tại.',
          hi: 'अपनी वर्तमान ऊर्जा के अनुसार नए रत्न चुनें।',
          es: 'Lanza al azar un nuevo grupo de minerales.',
          en: 'Shuffle and cast a fresh random crystal reading.',
        }),
        dotHexes: ['#E0687E', '#D4AF6A'],
        run: () => performCast(castCount),
      },
    ];

    const presetItems: CrystalSuggestion[] = SITUATION_CRYSTAL_PRESETS.map((preset) => ({
      id: `preset_${preset.id}`,
      label: preset.label[lang],
      description: preset.affirmation[lang],
      dotHexes: preset.stoneIds
        .map((sid) => CRYSTALS.find((c) => c.id === sid)?.accentHex)
        .filter((hex): hex is string => Boolean(hex)),
      run: () => applySituationPreset(preset),
    }));

    return [...modeItems, ...presetItems];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, castCount]);

  const activeSuggestion = crystalSuggestions[phraseIdx % crystalSuggestions.length];
  const fullTypewriterLine = activeSuggestion
    ? `${activeSuggestion.label} — ${activeSuggestion.description}`
    : 'What is on your heart today?';
  const pauseTypewriter =
    reducedMotion || isFocused || dropdownOpen || query.length > 0 || isListening;

  useEffect(() => {
    if (pauseTypewriter) return;
    if (typePhase === 'typing') {
      if (typedText.length < fullTypewriterLine.length) {
        const id = window.setTimeout(() => {
          setTypedText(fullTypewriterLine.slice(0, typedText.length + 1));
        }, 28);
        return () => window.clearTimeout(id);
      }
      const id = window.setTimeout(() => setTypePhase('pausing'), 1700);
      return () => window.clearTimeout(id);
    }
    if (typePhase === 'pausing') {
      const id = window.setTimeout(() => setTypePhase('clearing'), 240);
      return () => window.clearTimeout(id);
    }
    if (typedText.length > 0) {
      const id = window.setTimeout(() => {
        setTypedText((prev) => prev.slice(0, Math.max(0, prev.length - 3)));
      }, 14);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => {
      setPhraseIdx((idx) => (idx + 1) % crystalSuggestions.length);
      setTypePhase('typing');
    }, 220);
    return () => window.clearTimeout(id);
  }, [pauseTypewriter, typePhase, typedText, fullTypewriterLine, crystalSuggestions.length]);

  const handleToggleCrystalMic = () => {
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }
    if (!isSpeechRecognitionSupported()) return;
    const recognition = createSpeechRecognition(lang);
    if (!recognition) return;
    recognitionRef.current = recognition;
    setDropdownOpen(false);
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript || '';
      }
      if (transcript.trim()) setQuery(transcript.trim());
    };
    recognition.onerror = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      recognitionRef.current = null;
    }
  };

  const handleCrystalFreeformPrompt = (text: string) => {
    const q = text.toLowerCase();
    const keywordMap: { id: LifeTopic; re: RegExp }[] = [
      { id: 'family', re: /family|home|parent|mom|dad|sister|brother|house|ครอบครัว|บ้าน|家族|가족|家庭|gia đình/i },
      { id: 'work', re: /work|job|boss|career|burnout|stress|office|งาน|เหนื่อย|仕事|직장|職場|công việc/i },
      { id: 'financial', re: /money|finance|debt|bill|pay|wealth|income|เงิน|การเงิน|お金|재정|財務|tài chính/i },
      { id: 'relationship', re: /love|heart|partner|crush|breakup|relation|friend|รัก|ความสัมพันธ์|恋|연애|感情|tình cảm/i },
      { id: 'peace', re: /sleep|anx|overthink|mind|calm|rest|peace|tired|คิดมาก|นอน|眠|불면|失眠|mất ngủ/i },
    ];
    const matchedKey = keywordMap.find((k) => k.re.test(q));
    if (matchedKey) {
      const preset = SITUATION_CRYSTAL_PRESETS.find((p) => p.id === matchedKey.id);
      if (preset) {
        applySituationPreset(preset);
        return;
      }
    }
    const labelMatch = SITUATION_CRYSTAL_PRESETS.find((p) =>
      p.label[lang].toLowerCase().includes(q) || q.includes(p.label[lang].toLowerCase())
    );
    if (labelMatch) {
      applySituationPreset(labelMatch);
      return;
    }
    if (/1\s*-?\s*stone|single|one/i.test(q)) {
      performCast(1);
      return;
    }
    performCast(3);
  };

  const ghostLine = reducedMotion ? fullTypewriterLine : typedText;

  const setupContent = (
    <div className="space-y-2.5">
      <PortalHeroBanner
        portal="crystal"
        lang={lang}
        profile={profile}
        imageSrc={crystalAltarImg}
        compact
      />

      {/* Unified All-in-One Input Bar (Heart Prompt + Presets + 1-Stone / 3-Crystal / Cast Stones) */}
      <div ref={barRootRef} className="relative z-30">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDropdownOpen(false);
            setIsFocused(false);
            if (query.trim()) {
              handleCrystalFreeformPrompt(query.trim());
              setQuery('');
            } else {
              performCast(castCount);
            }
          }}
          className="relative w-full"
        >
          <div
            className={`liquid-glass rounded-[18px] border transition-all duration-200 px-3 sm:px-3.5 py-1.5 min-h-[46px] flex items-center gap-2 ${
              isFocused || dropdownOpen
                ? 'border-[#D4AF6A]/60 shadow-[0_0_0_1px_rgba(212,175,106,0.22),0_12px_28px_-14px_rgba(212,175,106,0.45)]'
                : 'border-white/12 hover:border-[#D4AF6A]/35'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#D4AF6A] shrink-0" aria-hidden="true" />

            <div className="relative flex-1 min-w-0 flex items-center">
              {!query && !isListening && !isFocused && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center overflow-hidden select-none"
                >
                  <span className="truncate text-[clamp(0.78rem,1.02vw,0.9rem)] text-white/65">
                    {ghostLine}
                    {!reducedMotion && (
                      <span className="inline-block w-[1.5px] h-[1.05em] ml-0.5 align-middle bg-[#D4AF6A]/85 animate-pulse" />
                    )}
                  </span>
                </div>
              )}

              <input
                ref={barInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  setIsFocused(true);
                  setDropdownOpen(true);
                }}
                onClick={() => {
                  setIsFocused(true);
                  setDropdownOpen(true);
                }}
                onBlur={() => setIsFocused(false)}
                placeholder={
                  isListening
                    ? 'Listening...'
                    : isFocused
                      ? t(lang, {
                          th: 'วันนี้ใจของคุณถือเรื่องอะไร? หรือเลือกด้านล่าง',
                          ja: '心にある想い、または下から選択',
                          ko: '마음속 이야기나 아래 옵션을 선택하세요',
                          zh: '說出心事，或從下方選擇占卜方式',
                          vi: 'Nhập điều bạn bận tâm hoặc chọn bên dưới',
                          hi: 'अपने मन की बात लिखें या नीचे चुनें',
                          es: '¿Qué guarda tu corazón? O elige abajo',
                          en: 'What is on your heart today? Or pick below',
                        })
                      : ''
                }
                aria-label="Crystal prompt, presets, and cast options"
                className="w-full bg-transparent text-[clamp(0.82rem,1.05vw,0.94rem)] text-white placeholder:text-white/45 focus:outline-none py-1 min-w-0"
              />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    barInputRef.current?.focus();
                  }}
                  aria-label="Clear input"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white/60 hover:text-white hover:bg-white/[0.08] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const chosen =
                    crystalSuggestions[Math.floor(Math.random() * crystalSuggestions.length)];
                  chosen?.run();
                }}
                title="Shuffle cast"
                aria-label="Shuffle crystal cast"
                className="liquid-press inline-flex items-center justify-center w-8 h-8 rounded-lg text-white/75 hover:text-[#F3DFB6] hover:bg-white/[0.08] transition-colors"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleCrystalMic}
                title="Voice input"
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                aria-pressed={isListening}
                className={`liquid-press inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
                  isListening
                    ? 'bg-[#E04864]/25 text-[#FFB3C0] ring-1 ring-[#E04864]/50 animate-pulse'
                    : 'text-white/75 hover:text-[#F3DFB6] hover:bg-white/[0.08]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                type="submit"
                className="liquid-press inline-flex items-center justify-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg bg-gradient-to-b from-[#DFBE7B] to-[#C4964B] text-[#14100C] hover:brightness-105 transition-all whitespace-nowrap shrink-0"
              >
                <Gem className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {t(lang, {
                    th: 'โยนหิน',
                    ja: 'キャスト',
                    ko: '캐스팅',
                    zh: '擲石',
                    vi: 'Gieo Đá',
                    hi: 'चुनें',
                    es: 'Lanzar',
                    en: 'Cast',
                  })}
                </span>
              </button>
            </div>
          </div>

          {dropdownOpen && (
            <div
              role="listbox"
              aria-label="Crystal spread modes and heart presets"
              className="liquid-glass-sheet absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl border border-white/15 p-1.5 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.78)] max-h-[min(56vh,360px)] overflow-y-auto"
            >
              <ul className="space-y-0.5">
                {crystalSuggestions.map((item) => {
                  const isActive =
                    (item.id === 'cast_1' && !activePreset && castCount === 1) ||
                    (item.id === 'spread_3' && !activePreset && castCount === 3) ||
                    (activePreset && item.id === `preset_${activePreset.id}`);
                  return (
                    <li key={item.id} role="option" aria-selected={Boolean(isActive)}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setDropdownOpen(false);
                          setIsFocused(false);
                          barInputRef.current?.blur();
                          item.run();
                        }}
                        className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors ${
                          isActive
                            ? 'bg-[#D4AF6A]/16 border border-[#D4AF6A]/35'
                            : 'border border-transparent hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="mt-1.5 inline-flex items-center -space-x-1 shrink-0" aria-hidden="true">
                          {item.dotHexes.slice(0, 3).map((hex, i) => (
                            <span
                              key={`${item.id}-dot-${i}`}
                              className="w-2.5 h-2.5 rounded-full ring-1 ring-black/40"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12.5px] font-semibold text-white leading-snug truncate">
                            {item.label}
                          </span>
                          <span className="block text-[11px] text-white/62 leading-snug line-clamp-1">
                            {item.description}
                          </span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 mt-1 text-white/35 shrink-0" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </form>
      </div>

      {/* Compact Mineral Selector Strip (single tight glanceable row) */}
      <div className="grid grid-cols-4 lg:grid-cols-8 gap-1.5">
        {CRYSTALS.map((stone) => (
          <button
            key={stone.id}
            type="button"
            onClick={() => selectSpecificStone(stone)}
            className={`px-2 py-1.5 rounded-lg border text-left transition-colors flex items-center gap-1.5 min-w-0 ${
              activeStone.id === stone.id
                ? 'border-[#1E3A8A] dark:border-[#C6A052] bg-white dark:bg-[#1E1C1A]'
                : 'border-stone-200 dark:border-stone-800 hover:bg-white/70 dark:hover:bg-[#191816]'
            }`}
          >
            <span
              className="block w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${stone.accentHex}, ${stone.colorHex})`,
              }}
              aria-hidden="true"
            />
            <span className="block text-[11px] font-medium text-stone-800 dark:text-stone-200 truncate leading-tight">
              {stone.name[lang]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  const stageContent = isStageFocused ? (
    <ChamberRevealStage
      revealKey={`crystal-${revealNonce}-${activeStone.id}-${activeIdx}`}
      variant="crystal"
      accentHex={activeStone.accentHex || '#38BDF8'}
      lang={lang}
      eyebrow={
        <>
          <span>{activePreset ? activePreset.label[lang] : CAST_ROLES[activeIdx][lang]}</span>
          <span aria-hidden="true"> · </span>
          <span>{activeStone.chakra[lang]}</span>
        </>
      }
      title={activeStone.name[lang]}
      subtitle={activeStone.essence[lang]}
      narrativeText={
        activePreset
          ? `${activeParagraph} "${activePreset.affirmation[lang]}" ${activePreset.groundingStep[lang]}`
          : `${activeParagraph} ${activeStone.actionGuidance[lang]}`
      }
      playBowlChime
      onSpeechChange={setIsSpeaking}
      heroVisual={
        <div className="flex flex-col items-center text-center gap-3">
          <div
            className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-2 border-white/40 shadow-[0_0_52px_rgba(56,189,248,0.45)] flex items-center justify-center relative overflow-hidden bg-[#121317]"
            data-crystal-image-status={imageState.status}
          >
            {imageState.status === 'ready' && imageState.src ? (
              <img
                src={imageState.src}
                alt={`${activeStone.name[lang]} (${activeStone.mineral}) macro mineral specimen`}
                referrerPolicy="no-referrer"
                onError={handleCrystalImgDecodeError}
                className="w-full h-full object-cover"
              />
            ) : imageState.status === 'error' ? (
              <button
                type="button"
                onClick={handleRetryCrystalImage}
                className="flex flex-col items-center justify-center gap-1 p-3 text-center text-white/90 hover:text-white transition-colors"
                aria-label="Retry crystal specimen photograph"
              >
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                <span className="text-[11px] font-semibold">
                  {t(lang, {
                    th: 'ลองใหม่',
                    ja: '再試行',
                    ko: '재시도',
                    zh: '重試',
                    vi: 'Thử lại',
                    hi: 'पुनः प्रयास',
                    es: 'Reintentar',
                    en: 'Retry',
                  })}
                </span>
              </button>
            ) : (
              <div className="flex flex-col items-center justify-center gap-1.5 text-white/75">
                <Loader2 className="w-6 h-6 animate-spin text-[#D4AF6A]" aria-hidden="true" />
                <span className="text-[10px] font-medium px-2">
                  {activeStone.mineral}
                </span>
              </div>
            )}
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest opacity-75">
              {activeStone.mineral} · {activeStone.planet[lang]}
            </div>
            <div className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
              {activeStone.name[lang]}
            </div>
          </div>
        </div>
      }
      dockedVisual={
        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border border-black/10 dark:border-white/14 bg-black/[0.03] dark:bg-white/[0.05]">
          <span
            className="w-8 h-8 rounded-full border border-white/30 shrink-0 shadow-inner"
            style={{
              background: `radial-gradient(circle at 32% 28%, ${activeStone.accentHex}, ${activeStone.colorHex})`,
            }}
            aria-hidden="true"
          />
          <div className="min-w-0 leading-snug">
            <div className="text-xs font-bold whitespace-normal">{activeStone.mineral}</div>
            <div className="text-[11px] opacity-75 whitespace-normal">{activeStone.planet[lang]}</div>
          </div>
        </div>
      }
      dockedExtra={
        castCount === 3 ? (
          <div className="inline-flex items-center gap-1.5 flex-wrap">
            {castStones.map((stone, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={`${stone.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (idx !== activeIdx) {
                      stopSpeaking();
                      setActiveIdx(idx);
                      setRevealNonce((n) => n + 1);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold min-h-[34px] transition-colors ${
                    selected
                      ? 'bg-[#38BDF8]/18 border-[#38BDF8] text-[#0C4A6E] dark:text-[#BAE6FD]'
                      : 'border-black/10 dark:border-white/12 opacity-75 hover:opacity-100'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${stone.accentHex}, ${stone.colorHex})`,
                    }}
                  />
                  <span>{stone.name[lang]}</span>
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
            onClick={() => performCast(castCount)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-black/12 dark:border-white/15 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.reset}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveReading({
                portal: 'crystal',
                title: activePreset
                  ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
                  : castStones.map((s) => s.name[lang]).join(' · '),
                summary: activeParagraph,
                hint: activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang],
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
          <button
            type="button"
            onClick={handleOpenCrystalCard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-[#B88A3B]/45 text-xs font-bold text-[#7A5413] dark:text-[#E8C97E] hover:bg-[#D4AF6A]/12 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>9:16</span>
          </button>
          <KeepsakeTriggerButton
            lang={lang}
            variant="icon-pill"
            onClick={() => setKeepsakeOpen(true)}
          />
        </>
      }
      drawerTitle={activeStone.name[lang]}
      drawerContent={
        <div className="space-y-4">
          {renderCrystalPhotoSlot({
            containerClassName: 'rounded-xl border border-black/10 dark:border-white/12 aspect-[16/10]',
            compact: true,
          })}

          {activePreset && (
            <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
              <div className="text-xs font-bold text-[#14532D] dark:text-[#86B8A8]">
                {activePreset.label[lang]}
              </div>
              <p className="font-display text-lg italic leading-snug">
                “{activePreset.affirmation[lang]}”
              </p>
              <p className="text-sm opacity-85 leading-relaxed">{activePreset.groundingStep[lang]}</p>
              {onShareToCommunity && (
                <button
                  type="button"
                  onClick={() => onShareToCommunity(activePreset.id, activeStone.name[lang])}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#E5C878] hover:underline underline-offset-4"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{t(lang, { th: 'พูดคุยขอกำลังใจในวงแบ่งปัน', ja: '共感サークルで分かち合う', ko: '공감 서클에서 나누기', zh: '前往暖心圈分享', vi: 'Chia sẻ tại Vòng Tròn', hi: 'समुदाय में साझा करें', es: 'Compartir en el Círculo', en: 'Share in Support Circle' })}</span>
                </button>
              )}
            </div>
          )}

          <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 space-y-1.5">
            <div className="text-xs font-bold text-[#8A6D3B] dark:text-[#E8C574]">{copy.yourHint}</div>
            <p className="text-sm leading-relaxed">{activeStone.actionGuidance[lang]}</p>
          </div>

          {isDeepUnlocked && (
            <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
              <div className="text-xs font-bold text-[#1E3A8A] dark:text-[#E5C878]">
                {copy.deepInsightUnlocked}
              </div>
              <p className="text-sm leading-relaxed">{activeStone.deepRitual[lang]}</p>
              <p className="text-sm leading-relaxed">
                {buildDeepDobSynthesis(profile.dob, lang, activeStone.name[lang])}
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
                portal: 'crystal',
                title: activePreset
                  ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
                  : castStones.map((s) => s.name[lang]).join(' · '),
                summary: activeParagraph,
                hint: activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang],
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
            moduleId="crystal"
            lang={lang}
            readingTitle={
              activePreset
                ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
                : castStones.map((s) => s.name[lang]).join(' · ')
            }
            readingSummary={activeParagraph}
            readingHighlight={activeStone.name[lang]}
          />

          <AcquireMineralLink drop={activeMineralDrop} lang={lang} />
        </div>
      }
    />
  ) : (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-3.5 lg:gap-4"
    >
      <div className="lg:col-span-5 flex flex-col gap-2.5 min-w-0">
        {renderCrystalPhotoSlot({
          containerClassName: `rounded-xl border border-stone-200 dark:border-stone-800 ${
            isStageFocused
              ? 'aspect-[16/10] sm:aspect-[4/3] max-h-[28vh] lg:max-h-[34vh]'
              : 'aspect-[16/10] max-h-[30dvh]'
          }`,
          compact: true,
          overlay: (
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-3 sm:p-4 text-[#FBF9F5] pointer-events-none">
              <div className="text-[11px] opacity-85 whitespace-normal leading-snug">
                {activePreset ? activePreset.label[lang] : `${activeStone.mineral} · ${activeStone.planet[lang]}`}
              </div>
              <div className="font-display text-lg sm:text-xl font-semibold leading-tight">
                {activeStone.name[lang]}
              </div>
            </div>
          ),
        })}

        <div
          className={`grid gap-1.5 transition-opacity duration-200 ${
            castCount === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'
          } ${isCasting ? 'opacity-30' : 'opacity-100'}`}
        >
          {castStones.map((stone, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={`${stone.id}-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`p-2 rounded-lg border text-left transition-colors min-w-0 ${
                  isSelected
                    ? 'bg-white dark:bg-[#1E1C1A] border-[#1E3A8A] dark:border-[#C6A052]'
                    : 'bg-transparent border-stone-200 dark:border-stone-800 hover:bg-white/60 dark:hover:bg-[#191816]'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${stone.accentHex}, ${stone.colorHex})`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="text-[10px] text-stone-500 dark:text-stone-400 truncate leading-snug">
                    {CAST_ROLES[idx][lang]}
                  </span>
                </div>
                <div className="text-[12px] font-medium text-stone-900 dark:text-stone-100 truncate leading-snug">
                  {stone.name[lang]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="lg:col-span-7 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 flex flex-col justify-between min-w-0 p-3.5 sm:p-4 space-y-2.5"
      >
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2.5">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] text-stone-500 dark:text-stone-400 whitespace-normal leading-snug">
                <span>{activePreset ? activePreset.label[lang] : CAST_ROLES[activeIdx][lang]}</span>
                <span aria-hidden="true"> · </span>
                <span>{activeStone.chakra[lang]}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-semibold text-stone-900 dark:text-stone-50 leading-tight">
                {activeStone.name[lang]}
              </h2>
              <p className="text-xs text-[#1E3A8A] dark:text-[#E5C878]">
                {activeStone.essence[lang]}
              </p>
            </div>
            <div
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-stone-200 dark:border-stone-700 shrink-0"
              style={{
                background: `radial-gradient(circle at 32% 28%, ${activeStone.accentHex}, ${activeStone.colorHex})`,
              }}
              aria-hidden="true"
            />
          </div>

          <div className="text-slate-800 dark:text-slate-100">
            <TypewriterText
              key={`${activePreset?.id || 'cast'}-${activeStone.id}-${activeIdx}-${lang}`}
              text={activeParagraph}
              lang={lang}
              speedMs={44}
              autoSpeak={false}
              steadySlow
              onSpeechChange={setIsSpeaking}
            />
          </div>

          <CollapsibleInsightSection
            lang={lang}
            title={t(lang, {
              th: 'คำยืนยันพลังใจและแนวทางปฏิบัติ',
              ja: 'アファメーションと実践ヒント',
              ko: '긍정 확언 · 실천 가이드',
              zh: '安心祝福句與行動指引',
              vi: 'Lời Khẳng Định & Hướng Dẫn Thực Hành',
              hi: 'संकल्प वाक्य और व्यावहारिक मार्गदर्शन',
              es: 'Afirmación y Guía Práctica',
              en: 'Calming Affirmation & Action Guidance',
            })}
            preview={activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang]}
          >
            <div className="space-y-3">
              {activePreset && (
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-1.5">
                  <div className="text-xs font-medium text-[#14532D] dark:text-[#86B8A8]">
                    {t(lang, {
                      th: 'ประโยคเสริมพลังใจสำหรับคุณตอนนี้',
                      ja: '今のあなたへの支えの言葉',
                      ko: '지금 당신을 위한 따뜻한 확언',
                      zh: '此刻獻給你的安心祝福句',
                      vi: 'Lời Khẳng Định Bình An Cho Bạn Lúc Này',
                      hi: 'अभी के लिए आपका शांत संकल्प वाक्य',
                      es: 'Tu Afirmación de Calma',
                      en: 'Your Calming Affirmation',
                    })}
                  </div>
                  <p className="font-display text-lg sm:text-xl italic text-stone-900 dark:text-stone-100 leading-snug">
                    “{activePreset.affirmation[lang]}”
                  </p>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    {activePreset.groundingStep[lang]}
                  </p>
                  {onShareToCommunity && (
                    <button
                      type="button"
                      onClick={() => onShareToCommunity(activePreset.id, activeStone.name[lang])}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878] hover:underline underline-offset-4 pt-0.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>
                        {t(lang, {
                          th: 'พูดคุยขอกำลังใจเรื่องนี้ในลานถาม-ตอบ',
                          ja: 'この悩みを相談広場で分かち合う',
                          ko: '이 주제로 나눔 광장에서 위로·조언 구하기',
                          zh: '帶著這份心情到暖心問答圈交流',
                          vi: 'Chia Sẻ Chủ Đề Này Tại Vòng Tròn Hỏi Đáp',
                          hi: 'इस विषय पर समुदाय में सहयोग व विचार साझा करें',
                          es: 'Compartir o preguntar en el Círculo de Apoyo',
                          en: 'Ask or share this topic in the Support Circle',
                        })}
                      </span>
                    </button>
                  )}
                </div>
              )}

              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-1">
                <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                  {copy.yourHint}
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                  {activeStone.actionGuidance[lang]}
                </p>
              </div>
            </div>
          </CollapsibleInsightSection>

          {isDeepUnlocked && (
            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-1.5">
              <div className="text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
                {copy.deepInsightUnlocked}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                {activeStone.deepRitual[lang]}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                {buildDeepDobSynthesis(profile.dob, lang, activeStone.name[lang])}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenCrystalCard}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-[13px] sm:text-sm font-semibold rounded-xl border border-[#B88A3B]/45 bg-[#FDF9F0] dark:bg-[#1B1813] text-[#7A5413] dark:text-[#F0D08A] hover:border-[#B88A3B] transition-colors whitespace-normal leading-snug min-h-[42px]"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>
              {t(lang, {
                th: 'สร้างการ์ดหินมงคล 9:16',
                ja: '9:16 天然石カードを作成',
                ko: '9:16 원석 카드 만들기',
                zh: '產生 9:16 守護水晶卡',
                vi: 'Tạo thẻ đá chữa lành 9:16',
                hi: '9:16 रत्न कार्ड बनाएँ',
                es: 'Crear tarjeta de cristal 9:16',
                en: 'Share 9:16 Crystal Card',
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
              portal: 'crystal',
              title: activePreset
                ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
                : castStones.map((s) => s.name[lang]).join(' · '),
              summary: activeParagraph,
              hint: activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang],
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
          moduleId="crystal"
          lang={lang}
          readingTitle={
            activePreset
              ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
              : castStones.map((s) => s.name[lang]).join(' · ')
          }
          readingSummary={activeParagraph}
          readingHighlight={activeStone.name[lang]}
        />

        <AcquireMineralLink drop={activeMineralDrop} lang={lang} />
      </div>
    </div>
  );

  function handleOpenCrystalCard() {
    try {
      const url = renderCrystalShareCard({
        activeStone,
        castStones,
        presetLabel: activePreset?.label[lang],
        affirmation: activePreset?.affirmation[lang],
        message: activeParagraph,
        guidance: activeStone.actionGuidance[lang],
        lang,
      });
      setCardShareUrl(url);
    } catch {
      // Canvas unavailable
    }
  }

  const handleDownloadCrystalCard = () => {
    if (!cardShareUrl) return;
    const link = document.createElement('a');
    link.href = cardShareUrl;
    link.download = `karmakura-crystal-${activeStone.id}.png`;
    link.click();
  };

  const handleShareCrystalCard = async () => {
    if (!cardShareUrl) return;
    try {
      const res = await fetch(cardShareUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-crystal-${activeStone.id}.png`, {
        type: 'image/png',
      });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: activeStone.name[lang],
          text: activePreset?.affirmation[lang] || activeStone.essence[lang],
          files: [file],
        });
        return;
      }
    } catch {
      // Fallback to download
    }
    handleDownloadCrystalCard();
  };

  return (
    <>
      <SpellPuffStage
        portalId="crystal"
        lang={lang}
        isCollapsed={isStageFocused}
        breadcrumbText={breadcrumbLabel}
        onExpand={() => setIsStageFocused(false)}
        extraBreadcrumbActions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleOpenCrystalCard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B88A3B]/42 bg-[#FBF8F1]/96 dark:bg-[#151826]/95 text-xs font-semibold text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] min-h-[38px] whitespace-nowrap transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
              <span className="hidden sm:inline">
                {t(lang, {
                  th: 'แชร์',
                  ja: 'シェア',
                  ko: '공유',
                  zh: '分享',
                  vi: 'Chia sẻ',
                  hi: 'शेयर',
                  es: 'Compartir',
                  en: 'Card',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => performCast(castCount)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B88A3B]/42 bg-[#FBF8F1]/96 dark:bg-[#151826]/95 text-xs font-semibold text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] min-h-[38px] whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
              <span>
                {t(lang, {
                  th: 'โยนใหม่',
                  ja: '引き直す',
                  ko: '다시 뽑기',
                  zh: '重新占卜',
                  vi: 'Gieo lại',
                  hi: 'फिर चुनें',
                  es: 'Relanzar',
                  en: 'Cast Again',
                })}
              </span>
            </button>
          </div>
        }
        setupContent={setupContent}
        stageContent={stageContent}
      />

      {cardShareUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Crystal Sanctuary Share Card"
          onClick={() => setCardShareUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl bg-[#121522] border border-[#D4AF6A]/45 p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#F6EFE2]">
                {t(lang, {
                  th: 'การ์ดหินมงคล (9:16)',
                  ja: '天然石カード（9:16）',
                  ko: '원석 카드 (9:16)',
                  zh: '守護水晶卡（9:16）',
                  vi: 'Thẻ đá chữa lành (9:16)',
                  hi: 'रत्न कार्ड (9:16)',
                  es: 'Tarjeta de cristal (9:16)',
                  en: 'Crystal Card (9:16)',
                })}
              </span>
              <button
                type="button"
                onClick={() => setCardShareUrl(null)}
                aria-label="Close crystal card"
                className="p-1.5 rounded-lg text-[#B5AEA1] hover:bg-white/10 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#090B12] max-h-[65dvh] flex items-center justify-center">
              <img
                src={cardShareUrl}
                alt={`${activeStone.name[lang]} crystal card`}
                className="w-full h-auto max-h-[65dvh] object-contain"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadCrystalCard}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10 min-h-[42px]"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {t(lang, { th: 'ดาวน์โหลด PNG', ja: 'PNG保存', ko: 'PNG 저장', zh: '下載 PNG', vi: 'Tải PNG', hi: 'PNG सहेजें', es: 'Descargar', en: 'Download PNG' })}
                </span>
              </button>
              <button
                type="button"
                onClick={() => void handleShareCrystalCard()}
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

      <KeepsakeGiftModal
        open={keepsakeOpen}
        onClose={() => setKeepsakeOpen(false)}
        lang={lang}
        profile={profile}
        seed={{
          chamber: 'crystal',
          chamberLabel: t(lang, {
            th: 'วิหารคริสตัล',
            ja: 'クリスタル神殿',
            ko: '크리스탈 챔버',
            zh: '水晶能量殿',
            vi: 'Đền Khoáng Thạch',
            hi: 'रत्न कक्ष',
            es: 'Cámara de Cristales',
            en: 'Crystal Sanctuary',
          }),
          headline: activeStone.name[lang],
          subtitle: activePreset ? activePreset.label[lang] : activeStone.essence[lang],
          excerpt: activeParagraph,
          guidance: activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang],
          accentHex: activeStone.accentHex || '#C9A25E',
        }}
      />
    </>
  );
};
