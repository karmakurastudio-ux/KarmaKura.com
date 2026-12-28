import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Dices,
  Flame,
  Gem,
  Mic,
  MicOff,
  Moon,
  Send,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { GenderOption, Language, PortalId, UserProfile } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { TAROT_DECK } from '../data/tarotDeck';
import { CRYSTALS } from '../data/crystals';
import { DREAM_BOOK, createGentleCustomDream } from '../data/dreamBook';
import {
  pickSacredText,
  SACRED_TRADITIONS,
  SacredTraditionId,
  SACRED_VERSES,
} from '../data/sacredWisdomData';
import { buildLifeChronicle } from '../lib/lifeChronicle';
import { stopSpeaking } from '../lib/soundAndVoice';
import {
  BrowserSpeechRecognition,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
} from '../lib/dreamVoiceSearch';
import { TraditionGuideSilhouette } from './TraditionGuideSilhouette';
import { InlinePlayButton } from './InlinePlayButton';

interface SmartOracleBarProps {
  lang: Language;
  profile: UserProfile;
  onSaveDobAndGender: (dob: string, gender: GenderOption) => void;
  onSelectPortal: (portal: PortalId) => void;
  onSeedLottery: (nums: string[]) => void;
  resultPortalEl?: HTMLElement | null;
}

type CueTone = 'gold' | 'crimson' | 'moonlight' | 'emerald';

interface SmartOutput {
  kind: 'tarot' | 'ouija' | 'lucky' | 'crystal' | 'dream' | 'wisdom' | 'chronicle';
  cue: CueTone;
  badge: string;
  title: string;
  goldenLine?: string;
  body: string;
  numbers?: string[];
  traditionId?: SacredTraditionId;
  targetPortal: PortalId;
}

interface RitualState {
  kind: SmartOutput['kind'];
  cue: CueTone;
  token: number;
}

interface OracleSuggestion {
  id: 'tarot' | 'ouija' | 'lucky' | 'crystal' | 'dream' | 'wisdom' | 'chronicle';
  label: string;
  description: string;
  dotHex: string;
  icon: React.ReactNode;
}

const RITUAL_DELAY_MS = 500;

const CUE_OUTPUT_FRAME: Record<CueTone, string> = {
  gold: 'border-[#D4AF6A]/50 shadow-[0_0_28px_-10px_rgba(212,175,106,0.34)]',
  crimson: 'border-[#E04864]/50 shadow-[0_0_28px_-10px_rgba(201,24,52,0.38)]',
  moonlight: 'border-[#9CB8E6]/45 shadow-[0_0_28px_-10px_rgba(140,176,236,0.32)]',
  emerald: 'border-[#4FC4A4]/45 shadow-[0_0_28px_-10px_rgba(79,196,164,0.32)]',
};

const CUE_BADGE_TEXT: Record<CueTone, string> = {
  gold: 'text-[#F3DFB6]',
  crimson: 'text-[#FFB3C0]',
  moonlight: 'text-[#C8DCFA]',
  emerald: 'text-[#93E8D0]',
};

const CUE_SHIMMER_GRADIENT: Record<CueTone, string> = {
  gold: 'from-transparent via-[#F3DFB6]/28 to-transparent',
  crimson: 'from-transparent via-[#E04864]/32 to-transparent',
  moonlight: 'from-transparent via-[#9CB8E6]/28 to-transparent',
  emerald: 'from-transparent via-[#4FC4A4]/28 to-transparent',
};

const SPIRIT_SIGNS: { code: Record<Language, string>; msg: Record<Language, string> }[] = [
  {
    code: {
      th: 'ใช่ · เปิดทางเร็ววัน',
      ja: 'はい・追い風到来',
      ko: '예 · 곧 열립니다',
      zh: '是・順風將至',
      vi: 'CÓ · SẮP MỞ LỐI',
      hi: 'हाँ · शीघ्र शुभ संकेत',
      es: 'SÍ · MUY PRONTO',
      en: 'YES · OPENING SOON',
    },
    msg: {
      th: 'สัญญาณเปิดรับอย่างนุ่มนวล สิ่งที่คุณตั้งจิตไว้กำลังสุกงอมและพร้อมเผยทางในเร็ววัน',
      ja: '穏やかな追い風が吹いています。問いかけたことは近いうちに静かに開かれます。',
      ko: '부드러운 순풍이 불고 있습니다. 마음에 품은 일이 머지않아 열릴 징조입니다.',
      zh: '溫柔的順風已起，你心中牽掛之事即將迎來明朗轉機。',
      vi: 'Luồng gió thuận đang mở lối; điều bạn hỏi sắp âm thầm chín muồi.',
      hi: 'शुभ संकेत खुल रहे हैं — आपका प्रश्न शीघ्र ही सकारात्मक मोड़ लेगा।',
      es: 'Viento sereno a favor: lo que preguntas está madurando y se abrirá pronto.',
      en: 'A clear opening is forming quietly—stay ready for the first subtle green light.',
    },
  },
  {
    code: {
      th: 'เชื่อใจ · สงบมั่นคง',
      ja: '直感を信じて',
      ko: '신뢰 · 고요한 직감',
      zh: '信任・靜心直覺',
      vi: 'TIN TƯỞNG · BÌNH TÂM',
      hi: 'विश्वास · शांत अंतर्ज्ञान',
      es: 'CONFÍA · SERENIDAD',
      en: 'TRUST · CALM INSTINCT',
    },
    msg: {
      th: 'คำตอบแรกที่แวบขึ้นอย่างสงบในใจคุณคือคำตอบที่แท้จริง เชื่อมั่นในจังหวะของตัวเองได้เลย',
      ja: '最初に胸に浮かんだ静かな直感こそが答えです。自分の歩幅を信じてください。',
      ko: '처음 마음속에 떠오른 고요한 직감이 맞습니다. 스스로를 믿고 나아가세요.',
      zh: '你內心浮現的第一道平靜直覺已經說出答案，請安心信任自己。',
      vi: 'Trực giác bình tĩnh đầu tiên trong lòng bạn đã đúng rồi—hãy tin vào nhịp của mình.',
      hi: 'आपके मन का पहला शांत संकेत ही सत्य है — स्वयं पर पूरा विश्वास रखें।',
      es: 'Tu primer instinto sereno ya guarda la respuesta; confía en tu propio ritmo.',
      en: 'Your very first calm instinct already holds the truth—trust your steady pace.',
    },
  },
  {
    code: {
      th: 'รอจังหวะ · 7 วัน',
      ja: '静観・7日の間',
      ko: '기다림 · 7일의 여백',
      zh: '靜候・七日明朗',
      vi: 'CHỜ NHỊP · 7 NGÀY',
      hi: 'धैर्य · 7 दिन प्रतीक्षा',
      es: 'ESPERA · 7 DÍAS',
      en: 'PAUSE · 7 DAYS',
    },
    msg: {
      th: 'ยังไม่จำเป็นต้องรีบตัดสินใจ ให้เวลาอีกสักสัปดาห์แล้วชิ้นส่วนสำคัญจะปรากฏชัดเจนเอง',
      ja: '今は急がず一週間ほど様子を見ると、欠けていたピースが自然に揃います。',
      ko: '서두르기보다 일주일 정도 지켜보면 부족했던 조각이 자연스럽게 맞춰집니다.',
      zh: '不必急於此刻下定論，靜候七天，最後一塊關鍵訊息會自然到位。',
      vi: 'Chưa cần vội lúc này; hãy chờ khoảng 7 ngày để mảnh ghép còn thiếu lộ diện.',
      hi: 'अभी जल्दबाज़ी न करें; सात दिन में एक महत्वपूर्ण बात स्पष्ट हो जाएगी।',
      es: 'No te apresures hoy; dale siete días para que llegue el detalle que falta.',
      en: 'Give this seven quiet days to settle—one helpful piece of clarity is still arriving.',
    },
  },
  {
    code: {
      th: 'ปล่อยวาง · เริ่มใหม่',
      ja: '手放し・再生の時',
      ko: '내려놓음 · 새 출발',
      zh: '放下・煥然新生',
      vi: 'BUÔNG BỎ · KHỞI MỚI',
      hi: 'त्याग · नवीन आरंभ',
      es: 'SOLTAR · RENACER',
      en: 'RELEASE · RENEW',
    },
    msg: {
      th: 'การปล่อยวางสิ่งที่ไม่สบายใจในวันนี้ จะเปิดพื้นที่ให้โอกาสที่ดีและเบาสบายกว่าเดิมเข้ามาแทน',
      ja: '重荷をそっと手放すことで、よりふさわしい新しい流れが舞い込みます。',
      ko: '무거운 집착을 내려놓을 때 더 가볍고 좋은 길이 열립니다.',
      zh: '輕輕放下眼前的勉強，更契合你的好運與空間就會隨之展開。',
      vi: 'Buông bỏ áp lực cũ hôm nay sẽ mở ra khoảng trống cho một hành trình nhẹ nhàng hơn.',
      hi: 'पुराना बोझ छोड़ने से एक नया, हल्का और अधिक शुभ मार्ग खुल जाएगा।',
      es: 'Soltar esta carga abrirá espacio para una oportunidad mucho más liviana y sabia.',
      en: 'Releasing what feels forced makes immediate room for a wiser, lighter door to open.',
    },
  },
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  return reduced;
}

export const SmartOracleBar: React.FC<SmartOracleBarProps> = ({
  lang,
  profile,
  onSaveDobAndGender,
  onSelectPortal,
  onSeedLottery,
  resultPortalEl,
}) => {
  const copy = UI_COPY[lang];
  const reducedMotion = usePrefersReducedMotion();

  const [query, setQuery] = useState('');
  const [activePresetId, setActivePresetId] = useState<OracleSuggestion['id']>('tarot');
  const [output, setOutput] = useState<SmartOutput | null>(null);
  const [ritual, setRitual] = useState<RitualState | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  // Typewriter cycling state
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [typePhase, setTypePhase] = useState<'typing' | 'pausing' | 'clearing'>('typing');

  const rootRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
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
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setIsFocused(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [dropdownOpen]);

  const triggerRitual = (
    kind: SmartOutput['kind'],
    cue: CueTone,
    resolveOutput: () => SmartOutput
  ) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    stopSpeaking();
    setOutput(null);
    setRitual({ kind, cue, token: Date.now() });
    if (resultPortalEl) {
      window.requestAnimationFrame(() => {
        resultPortalEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setRitual(null);
      setOutput(resolveOutput());
      if (resultPortalEl) {
        window.requestAnimationFrame(() => {
          resultPortalEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
    }, RITUAL_DELAY_MS);
  };

  const runTarotDraw = () => {
    triggerRitual('tarot', 'crimson', () => {
      const card = TAROT_DECK[Math.floor(Math.random() * TAROT_DECK.length)];
      const reversed = Math.random() < 0.22;
      const orientationLabel = reversed
        ? t(lang, {
            th: 'กลับหัว',
            ja: '逆位置',
            ko: '역방향',
            zh: '逆位',
            vi: 'Ngược',
            hi: 'उल्टा',
            es: 'Invertida',
            en: 'Reversed',
          })
        : t(lang, {
            th: 'ตั้งตรง',
            ja: '正位置',
            ko: '정방향',
            zh: '正位',
            vi: 'Xuôi',
            hi: 'सीधा',
            es: 'Al Derecho',
            en: 'Upright',
          });
      return {
        kind: 'tarot',
        cue: 'crimson',
        badge: `${card.numeral} · ${orientationLabel}`,
        title: card.name[lang],
        body: reversed ? card.reversedMeaning[lang] : card.uprightMeaning[lang],
        goldenLine: card.actionHint[lang],
        numbers: [card.luckyNumber],
        targetPortal: 'tarot',
      };
    });
  };

  const runSpiritYesNo = (promptText = '') => {
    triggerRitual('ouija', 'crimson', () => {
      const seed =
        promptText.trim().split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
        Math.floor(Math.random() * SPIRIT_SIGNS.length);
      const chosen = SPIRIT_SIGNS[seed % SPIRIT_SIGNS.length];
      return {
        kind: 'ouija',
        cue: 'crimson',
        badge: t(lang, {
          th: 'สัญญาณจิต',
          ja: 'スピリットサイン',
          ko: '영혼의 신호',
          zh: '靈訊啟示',
          vi: 'Tín Hiệu Tâm Linh',
          hi: 'आत्मिक संकेत',
          es: 'Señal del Espíritu',
          en: 'Spirit Sign',
        }),
        title: chosen.code[lang],
        body: chosen.msg[lang],
        targetPortal: 'ouija',
      };
    });
  };

  const runLuckySeed = () => {
    triggerRitual('lucky', 'gold', () => {
      const today = new Date();
      const dobSum = (profile.dob || '1994-05-14')
        .replace(/-/g, '')
        .split('')
        .reduce((acc, ch) => acc + (Number(ch) || 0), 0);
      const base =
        today.getDate() + (today.getMonth() + 1) * 3 + dobSum + Math.floor(Math.random() * 17);
      const nums = Array.from(
        new Set([
          String(((base * 3) % 89) + 10),
          String(((base * 7 + 11) % 89) + 10),
          String(((base * 11 + 5) % 89) + 10),
          String(((base * 13 + 19) % 89) + 10),
          String(((base * 17 + 23) % 89) + 10),
        ])
      ).slice(0, 5);
      return {
        kind: 'lucky',
        cue: 'gold',
        badge: copy.luckyNumbers,
        title: nums.join(' · '),
        body: t(lang, {
          th: 'ชุดเลขสมดุลจากรหัสวันเกิดและจังหวะพลังงานวันนี้',
          ja: '誕生の響きと今日の流れから紡いだ調和ナンバー。',
          ko: '생일의 울림과 오늘의 흐름을 엮은 행운의 숫자.',
          zh: '融合生日印記與今日節奏的和諧幸運數。',
          vi: 'Dãy số hài hòa từ dấu ấn ngày sinh và nhịp hôm nay.',
          hi: 'जन्म ऊर्जा और आज के संयोग से बने शुभ अंक।',
          es: 'Secuencia armónica de tu fecha natal y el pulso de hoy.',
          en: 'Harmonic digits tuned from your birth resonance and today’s rhythm.',
        }),
        numbers: nums,
        targetPortal: 'lottery',
      };
    });
  };

  const runCrystalMatch = () => {
    triggerRitual('crystal', 'emerald', () => {
      const stone = CRYSTALS[Math.floor(Math.random() * CRYSTALS.length)];
      return {
        kind: 'crystal',
        cue: 'emerald',
        badge: stone.chakra[lang],
        title: stone.name[lang],
        body: stone.coreMessage[lang],
        goldenLine: stone.actionGuidance[lang],
        targetPortal: 'crystal',
      };
    });
  };

  const runDreamDecode = (promptText = '') => {
    triggerRitual('dream', 'moonlight', () => {
      const raw = promptText.trim();
      const lower = raw.toLowerCase();
      const matchedDream = raw
        ? DREAM_BOOK.find(
            (entry) =>
              entry.keywords.some((k) => lower.includes(k.toLowerCase())) ||
              entry.title[lang].toLowerCase().includes(lower)
          ) || createGentleCustomDream(raw, lang)
        : DREAM_BOOK[Math.floor(Math.random() * DREAM_BOOK.length)];
      return {
        kind: 'dream',
        cue: 'moonlight',
        badge: t(lang, {
          th: 'นิมิตแห่งเงา',
          ja: '夢の象徴',
          ko: '꿈의 상징',
          zh: '夢境象徵',
          vi: 'Biểu Tượng Giấc Mơ',
          hi: 'स्वप्न संकेत',
          es: 'Eco del Sueño',
          en: 'Shadow Omen',
        }),
        title: matchedDream.title[lang],
        body: matchedDream.gentleSubconscious[lang],
        goldenLine: matchedDream.hopeReinforcement[lang],
        numbers: matchedDream.luckyNumbers,
        targetPortal: 'dream',
      };
    });
  };

  const runSacredVerse = () => {
    triggerRitual('wisdom', 'gold', () => {
      const verse = SACRED_VERSES[Math.floor(Math.random() * SACRED_VERSES.length)];
      const trad = SACRED_TRADITIONS[verse.tradition];
      return {
        kind: 'wisdom',
        cue: 'gold',
        badge: pickSacredText(trad.title, lang, false),
        title: pickSacredText(verse.citation, lang, false),
        goldenLine: `“${pickSacredText(verse.quote, lang, false)}”`,
        body: pickSacredText(verse.mentorReflection, lang, false),
        traditionId: verse.tradition,
        targetPortal: 'wisdom',
      };
    });
  };

  const runChroniclePreview = (dobInput?: string) => {
    const targetDob = dobInput || profile.dob || '1994-05-14';
    const chron = buildLifeChronicle(
      targetDob,
      profile.gender || 'unspecified',
      profile.nickname || profile.name,
      lang
    );
    if (!chron) {
      runTarotDraw();
      return;
    }
    if (dobInput) {
      onSaveDobAndGender(dobInput, profile.gender || 'unspecified');
    }
    triggerRitual('chronicle', 'gold', () => ({
      kind: 'chronicle',
      cue: 'gold',
      badge: chron.chapterLabel,
      title: chron.ageLine,
      goldenLine: chron.goldenRibbonLine,
      body: chron.emotionalStory,
      targetPortal: 'birthday',
    }));
  };

  const submitSmartText = (inputRaw: string) => {
    setDropdownOpen(false);
    const raw = inputRaw.trim();
    if (!raw) {
      runTarotDraw();
      return;
    }

    // 1. Smart Date Detection (YYYY-MM-DD) -> Instant Golden Chronicle
    const isoMatch = raw.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    if (isoMatch) {
      setQuery('');
      runChroniclePreview(isoMatch[1]);
      return;
    }

    // 2. Question Detection -> Spirit Sign
    if (
      raw.includes('?') ||
      raw.includes('？') ||
      /^(should|will|is|am|can|do|does|ไหม|หรือ)/i.test(raw)
    ) {
      runSpiritYesNo(raw);
      return;
    }

    // 3. Dream Symbol Match
    runDreamDecode(raw);
  };

  const renderRitualIcon = (kind: SmartOutput['kind'], cue: CueTone) => {
    const colorClass = CUE_BADGE_TEXT[cue];
    switch (kind) {
      case 'ouija':
        return <Flame className={`w-5 h-5 ${colorClass} ritual-sigil-spin`} />;
      case 'lucky':
        return <Dices className={`w-5 h-5 ${colorClass} ritual-sigil-spin`} />;
      case 'crystal':
        return <Gem className={`w-5 h-5 ${colorClass} ritual-sigil-spin`} />;
      case 'dream':
        return <Moon className={`w-5 h-5 ${colorClass} ritual-sigil-spin`} />;
      case 'wisdom':
        return <BookOpen className={`w-5 h-5 ${colorClass} ritual-sigil-spin`} />;
      default:
        return <Sparkles className={`w-5 h-5 ${colorClass} ritual-sigil-spin`} />;
    }
  };

  const suggestions: OracleSuggestion[] = [
    {
      id: 'tarot',
      label: t(lang, {
        th: 'เปิดไพ่สะท้อนวันนี้',
        ja: '今日のタロットを引く',
        ko: '오늘의 타로 한 장',
        zh: '抽取今日塔羅牌',
        vi: 'Rút lá bài hôm nay',
        hi: 'आज का टैरो कार्ड चुनें',
        es: 'Saca tu carta del día',
        en: 'Draw a tarot card',
      }),
      description: t(lang, {
        th: 'เผยพลังงานหลักและคำแนะนำสั้นๆ สำหรับวันนี้',
        ja: '今の流れを映す1枚と短い指針を受け取ります。',
        ko: '오늘의 흐름을 비추는 한 장과 짧은 조언을 보여줍니다.',
        zh: '以一張牌映照今日能量與簡明行動指引。',
        vi: 'Hé lộ năng lượng chính và lời nhắc nhẹ nhàng cho hôm nay.',
        hi: 'आज की मुख्य ऊर्जा और एक शांत सुझाव दिखाता है।',
        es: 'Refleja la energía central de tu día con un guía breve.',
        en: 'Reflects the energy around your day with one calm takeaway.',
      }),
      dotHex: '#E0687E',
      icon: <Sparkles className="w-4 h-4 text-[#E0687E] shrink-0" />,
    },
    {
      id: 'ouija',
      label: t(lang, {
        th: 'ถามคำถามใช่หรือไม่',
        ja: 'イエス／ノーを問う',
        ko: '예 / 아니오 질문하기',
        zh: '詢問是非指引',
        vi: 'Hỏi câu Có / Không',
        hi: 'हाँ या नहीं प्रश्न पूछें',
        es: 'Pregunta de Sí o No',
        en: 'Ask a yes or no question',
      }),
      description: t(lang, {
        th: 'รับสัญญาณตอบกลับสั้นตรงประเด็นเพื่อคลายความลังเล',
        ja: '迷いを静めるための直感的なサインを受け取ります。',
        ko: '망설임을 덜어주는 간결한 신호를 전합니다.',
        zh: '獲得簡潔明確的直覺回應，幫助釐清猶豫。',
        vi: 'Nhận một tín hiệu ngắn gọn giúp bạn bớt phân vân.',
        hi: 'असमंजस दूर करने के लिए सीधा और शांत संकेत देता है।',
        es: 'Ofrece una señal directa para despejar la duda.',
        en: 'Gives a direct intuitive sign to steady a tough decision.',
      }),
      dotHex: '#E0687E',
      icon: <Flame className="w-4 h-4 text-[#E0687E] shrink-0" />,
    },
    {
      id: 'lucky',
      label: t(lang, {
        th: 'สร้างเลขนำโชควันนี้',
        ja: '今日の調和ナンバー',
        ko: '오늘의 행운 숫자 생성',
        zh: '產生今日幸運數字',
        vi: 'Tạo dãy số hôm nay',
        hi: 'आज के शुभ अंक बनाएँ',
        es: 'Genera tus cifras de hoy',
        en: "Generate today's digits",
      }),
      description: t(lang, {
        th: 'คำนวณชุดตัวเลขสมดุลจากวันเกิดและจังหวะวันนี้',
        ja: '誕生日と今日の波長から調和する5桁を算出します。',
        ko: '생일과 오늘의 리듬으로 조화로운 숫자를 만듭니다.',
        zh: '依生日印記與今日節奏調和出五組數字。',
        vi: 'Phối dãy số hài hòa từ ngày sinh và nhịp năng lượng hôm nay.',
        hi: 'जन्मतिथि और आज के संयोग से संतुलित अंक तैयार करता है।',
        es: 'Combina tu fecha natal con el pulso numérico del día.',
        en: 'Blends your birth date with today’s rhythm into five digits.',
      }),
      dotHex: '#D4AF6A',
      icon: <Dices className="w-4 h-4 text-[#D4AF6A] shrink-0" />,
    },
    {
      id: 'crystal',
      label: t(lang, {
        th: 'จับคู่หินบำบัดใจ',
        ja: '心を整える石を選ぶ',
        ko: '마음을 잡는 크리스탈',
        zh: '配對心靈錨石',
        vi: 'Chọn viên đá tĩnh tâm',
        hi: 'संतुलन का रत्न खोजें',
        es: 'Encuentra tu cristal guía',
        en: 'Match a grounding stone',
      }),
      description: t(lang, {
        th: 'แนะนำคริสตัลหนึ่งชิ้นเพื่อช่วยตั้งสมาธิและผ่อนคลาย',
        ja: '集中と安らぎを助ける天然石をひとつ紹介します。',
        ko: '집중과 평온을 돕는 원석 하나를 추천합니다.',
        zh: '推薦一顆安定心神與專注力的晶石。',
        vi: 'Gợi ý một loại đá giúp bạn giữ vững sự tập trung và bình an.',
        hi: 'मन की शांति और एकाग्रता के लिए एक रत्न सुझाता है।',
        es: 'Recomienda una piedra para serenar y enfocar tu mente.',
        en: 'Pairs you with one crystal to steady your mood and focus.',
      }),
      dotHex: '#5AC4A8',
      icon: <Gem className="w-4 h-4 text-[#5AC4A8] shrink-0" />,
    },
    {
      id: 'dream',
      label: t(lang, {
        th: 'ตีความสัญลักษณ์ความฝัน',
        ja: '夢の象徴を読み解く',
        ko: '꿈의 상징 해독하기',
        zh: '解讀夢境象徵',
        vi: 'Giải mã biểu tượng giấc mơ',
        hi: 'स्वप्न प्रतीक का अर्थ जानें',
        es: 'Descifra un símbolo soñado',
        en: 'Decode a dream symbol',
      }),
      description: t(lang, {
        th: 'ถอดรหัสภาพจำในฝันให้เข้าใจความรู้สึกเบื้องลึก',
        ja: '夢の印象から心の奥のメッセージを紐解きます。',
        ko: '꿈속 장면이 품은 무의식의 의미를 풀이합니다.',
        zh: '解析夢中畫面背後的潛意識與柔和啟示。',
        vi: 'Diễn giải hình ảnh trong mơ thành thông điệp dịu dàng.',
        hi: 'सपने में दिखे चिन्ह के पीछे का शांत अर्थ समझें।',
        es: 'Traduce una imagen onírica en un mensaje claro y sereno.',
        en: 'Translates a dream image or feeling into clear meaning.',
      }),
      dotHex: '#9CB8E6',
      icon: <Moon className="w-4 h-4 text-[#9CB8E6] shrink-0" />,
    },
    {
      id: 'wisdom',
      label: t(lang, {
        th: 'อ่านโศลกภูมิปัญญา',
        ja: '聖なる言葉をひらく',
        ko: '오늘의 지혜 구절',
        zh: '聆聽智慧聖言',
        vi: 'Đọc câu kinh tĩnh lặng',
        hi: 'एक पवित्र वचन पढ़ें',
        es: 'Lee un verso sagrado',
        en: 'Receive a sacred verse',
      }),
      description: t(lang, {
        th: 'คัดสรรข้อคิดเงียบๆ จากคลังภูมิปัญญาทั่วโลก',
        ja: '世界の伝統から静かな教えをひとつ届けます。',
        ko: '세계의 지혜 전통에서 고요한 한 구절을 꺼냅니다.',
        zh: '從世界智慧典籍中擷取一段靜心指引。',
        vi: 'Chọn một lời dạy sâu lắng từ các truyền thống thế giới.',
        hi: 'विश्व की परंपराओं से एक शांत प्रेरणादायक वचन लाता है।',
        es: 'Comparte una cita serena de tradiciones de todo el mundo.',
        en: 'Surfaces one quiet teaching from world wisdom traditions.',
      }),
      dotHex: '#D4AF6A',
      icon: <BookOpen className="w-4 h-4 text-[#D4AF6A] shrink-0" />,
    },
    {
      id: 'chronicle',
      label: t(lang, {
        th: 'อ่านรหัสวันเกิด (YYYY-MM-DD)',
        ja: '誕生日を読み解く (YYYY-MM-DD)',
        ko: '생일 연대기 보기 (YYYY-MM-DD)',
        zh: '解讀出生密碼 (YYYY-MM-DD)',
        vi: 'Xem dấu ấn ngày sinh (YYYY-MM-DD)',
        hi: 'जन्मतिथि चक्र देखें (YYYY-MM-DD)',
        es: 'Lee tu fecha natal (YYYY-MM-DD)',
        en: 'Read your birth date (YYYY-MM-DD)',
      }),
      description: t(lang, {
        th: 'สรุปบทชีวิตและช่วงจังหวะของคุณจากวันเกิด',
        ja: '生年月日から今の人生の章と物語を描きます。',
        ko: '생년월일을 바탕으로 현재의 인생 챕터를 정리합니다.',
        zh: '依出生日期描繪你當下的人生篇章與故事。',
        vi: 'Phác họa chương sống hiện tại dựa trên ngày sinh của bạn.',
        hi: 'आपकी जन्मतिथि से जीवन के वर्तमान अध्याय को पढ़ता है।',
        es: 'Resume tu etapa actual a partir de tu fecha de nacimiento.',
        en: 'Unlocks your current life chapter from a birth date.',
      }),
      dotHex: '#D4AF6A',
      icon: <Calendar className="w-4 h-4 text-[#D4AF6A] shrink-0" />,
    },
  ];

  // Order typewriter phrases starting with the currently active preset
  const activeIdx = Math.max(
    0,
    suggestions.findIndex((item) => item.id === activePresetId)
  );
  const currentSuggestion = suggestions[(activeIdx + phraseIdx) % suggestions.length];
  const fullTypewriterLine = `${currentSuggestion.label} — ${currentSuggestion.description}`;

  const pauseTypewriter =
    reducedMotion || isFocused || dropdownOpen || query.length > 0 || isListening;

  useEffect(() => {
    if (pauseTypewriter) return;

    let delay = 34;
    if (typePhase === 'typing') {
      if (typedText.length < fullTypewriterLine.length) {
        delay = 28;
        const id = window.setTimeout(() => {
          setTypedText(fullTypewriterLine.slice(0, typedText.length + 1));
        }, delay);
        return () => window.clearTimeout(id);
      }
      const id = window.setTimeout(() => setTypePhase('pausing'), 1750);
      return () => window.clearTimeout(id);
    }

    if (typePhase === 'pausing') {
      const id = window.setTimeout(() => setTypePhase('clearing'), 260);
      return () => window.clearTimeout(id);
    }

    // clearing phase
    if (typedText.length > 0) {
      const id = window.setTimeout(() => {
        setTypedText((prev) => prev.slice(0, Math.max(0, prev.length - 3)));
      }, 14);
      return () => window.clearTimeout(id);
    }

    const id = window.setTimeout(() => {
      setPhraseIdx((idx) => (idx + 1) % suggestions.length);
      setTypePhase('typing');
    }, 240);
    return () => window.clearTimeout(id);
  }, [pauseTypewriter, typePhase, typedText, fullTypewriterLine, suggestions.length]);

  const handleSelectSuggestion = (item: OracleSuggestion) => {
    setActivePresetId(item.id);
    setDropdownOpen(false);
    setIsFocused(false);
    setVoiceNote(null);
    inputRef.current?.blur();

    switch (item.id) {
      case 'tarot':
        runTarotDraw();
        break;
      case 'ouija':
        runSpiritYesNo(query);
        break;
      case 'lucky':
        runLuckySeed();
        break;
      case 'crystal':
        runCrystalMatch();
        break;
      case 'dream':
        runDreamDecode(query);
        break;
      case 'wisdom':
        runSacredVerse();
        break;
      case 'chronicle':
        runChroniclePreview(profile.dob || '1994-05-14');
        break;
      default:
        runTarotDraw();
    }
  };

  const handleShuffle = () => {
    const pool = suggestions.filter((item) => item.id !== activePresetId);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || suggestions[0];
    handleSelectSuggestion(chosen);
  };

  const handleToggleMic = () => {
    setVoiceNote(null);
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setVoiceNote(
        t(lang, {
          th: 'เบราว์เซอร์นี้ไม่รองรับการพิมพ์ด้วยเสียง',
          ja: 'このブラウザは音声入力に対応していません。',
          ko: '이 브라우저는 음성 입력을 지원하지 않습니다.',
          zh: '此瀏覽器不支援語音輸入。',
          vi: 'Trình duyệt này chưa hỗ trợ nhập giọng nói.',
          hi: 'यह ब्राउज़र वॉइस इनपुट का समर्थन नहीं करता।',
          es: 'Este navegador no admite dictado por voz.',
          en: 'Voice input is unavailable in this browser.',
        })
      );
      return;
    }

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
      if (transcript.trim()) {
        setQuery(transcript.trim());
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      recognitionRef.current = null;
      setVoiceNote(
        t(lang, {
          th: 'ไม่สามารถรับเสียงได้ กรุณาลองพิมพ์แทน',
          ja: '音声を聞き取れませんでした。',
          ko: '음성을 인식하지 못했습니다.',
          zh: '未能辨識語音，請改用文字輸入。',
          vi: 'Chưa nghe rõ giọng nói, bạn có thể gõ trực tiếp.',
          hi: 'आवाज़ स्पष्ट नहीं मिली, कृपया टाइप करें।',
          es: 'No se pudo captar la voz; prueba escribiendo.',
          en: 'Could not hear clearly — try typing instead.',
        })
      );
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

  const ghostLine = reducedMotion
    ? `${currentSuggestion.label} — ${currentSuggestion.description}`
    : typedText;

  const resultNode =
    ritual || output ? (
      <div className="space-y-3">
        {/* 0.5s Tactile Ritual Reveal State (Shimmer Sweep + Sigil Spin) */}
        {ritual && (
          <div
            key={ritual.token}
            aria-live="polite"
            className={`relative overflow-hidden rounded-[22px] p-5 liquid-glass border ${CUE_OUTPUT_FRAME[ritual.cue]} flex items-center justify-center gap-3 min-h-[96px]`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${CUE_SHIMMER_GRADIENT[ritual.cue]} ritual-shimmer-sweep`}
            />
            <div className="relative z-10 inline-flex items-center gap-2.5">
              {renderRitualIcon(ritual.kind, ritual.cue)}
              <span
                className={`text-xs sm:text-sm font-semibold tracking-[-0.01em] ${CUE_BADGE_TEXT[ritual.cue]}`}
              >
                {t(lang, {
                  th: 'กำลังเปิดผนึก...',
                  ja: '封印を解く...',
                  ko: '봉인을 여는 중...',
                  zh: '正在啟封...',
                  vi: 'Đang khai ấn...',
                  hi: 'संकेत खुल रहा...',
                  es: 'Desvelando...',
                  en: 'Unsealing...',
                })}
              </span>
            </div>
          </div>
        )}

        {/* Neat Smart Output Card (Tactile Card-Unseal Reveal) */}
        {output && !ritual && (
          <div
            className={`ritual-card-unseal rounded-[22px] p-[clamp(1rem,1.8vw,1.35rem)] liquid-glass border ${CUE_OUTPUT_FRAME[output.cue]} space-y-3`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div
                  className={`inline-flex items-center gap-2 text-xs font-medium ${CUE_BADGE_TEXT[output.cue]}`}
                >
                  {output.traditionId && (
                    <TraditionGuideSilhouette
                      tradition={output.traditionId}
                      framed
                      accentColor={SACRED_TRADITIONS[output.traditionId].colors.primary}
                      className="w-3.5 h-3.5"
                    />
                  )}
                  <span>{output.badge}</span>
                </div>
                <h3 className="text-[clamp(1.2rem,2vw,1.5rem)] font-bold tracking-[-0.025em] gold-stroke-display">
                  {output.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setOutput(null);
                }}
                aria-label="Clear output"
                className="p-1.5 rounded-lg text-[#B8A3A8] hover:text-[#F5ECE6] hover:bg-white/8 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {output.goldenLine && (
              <p className="text-sm font-semibold gold-stroke-line leading-relaxed">
                {output.goldenLine}
              </p>
            )}

            <div className="flow-root">
              <InlinePlayButton
                text={`${output.title}. ${output.goldenLine ? `${output.goldenLine}. ` : ''}${output.body}`}
                matchProbe={output.body}
                lang={lang}
              />
              <p className="text-sm sm:text-base text-[#F5ECE6] leading-relaxed whitespace-normal">
                {output.body}
              </p>
            </div>

            {output.numbers && output.numbers.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {output.numbers.map((num) => (
                  <span
                    key={num}
                    className="px-2.5 py-1 rounded-lg font-mono-tabular text-xs font-bold border border-[#D4AF6A]/55 bg-[#D4AF6A]/15 text-[#F3DFB6]"
                  >
                    {num}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-end gap-2">
              <div className="flex items-center gap-2">
                {output.kind === 'lucky' && output.numbers && (
                  <button
                    type="button"
                    onClick={() => onSeedLottery(output.numbers!)}
                    className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#F3DFB6] hover:bg-[#D4AF6A]/14 hover:scale-[1.03] transition-all"
                  >
                    <span>
                      {t(lang, {
                        th: 'รับเลขวันนี้',
                        ja: '数字を使う',
                        ko: '숫자 받기',
                        zh: '帶入幸運數',
                        vi: 'Nhận Dãy Số',
                        hi: 'अंक सहेजें',
                        es: 'Usar Cifras',
                        en: 'Claim Digits',
                      })}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 cue-arrow-anim" />
                  </button>
                )}
                {output.kind !== 'lucky' && (
                  <button
                    type="button"
                    onClick={() => onSelectPortal(output.targetPortal)}
                    className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${CUE_BADGE_TEXT[output.cue]} hover:bg-white/[0.06] hover:scale-[1.03] transition-all`}
                  >
                    <Calendar className="w-3.5 h-3.5 cue-icon-anim" />
                    <span>{copy.openPortal}</span>
                    <ArrowRight className="w-3.5 h-3.5 cue-arrow-anim" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    ) : null;

  return (
    <section ref={rootRef} className="relative z-20 space-y-2">
      {/* Single All-in-One Unified Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSmartText(query);
        }}
        className="relative w-full"
      >
        <div
          className={`liquid-glass rounded-[clamp(16px,2vw,22px)] border transition-all duration-200 px-[clamp(0.65rem,1.25vw,1rem)] py-[clamp(0.35rem,0.6vw,0.5rem)] min-h-[clamp(50px,5.2vw,60px)] flex items-center gap-[clamp(0.4rem,0.9vw,0.75rem)] ${
            isFocused || dropdownOpen
              ? 'border-[#D4AF6A]/60 shadow-[0_0_0_1px_rgba(212,175,106,0.22),0_14px_34px_-16px_rgba(212,175,106,0.45)]'
              : 'border-white/12 hover:border-[#D4AF6A]/35'
          }`}
        >
          <Sparkles
            className="w-[clamp(16px,1.4vw,18px)] h-[clamp(16px,1.4vw,18px)] text-[#D4AF6A] shrink-0"
            aria-hidden="true"
          />

          {/* Input + Animated Typewriter Ghost Overlay */}
          <div className="relative flex-1 min-w-0 flex items-center">
            {!query && !isListening && !isFocused && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center overflow-hidden select-none"
              >
                <span className="truncate text-[clamp(0.8rem,1.08vw,0.96rem)] text-white/65">
                  {ghostLine}
                  {!reducedMotion && (
                    <span className="inline-block w-[1.5px] h-[1.05em] ml-0.5 align-middle bg-[#D4AF6A]/85 animate-pulse" />
                  )}
                </span>
              </div>
            )}

            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (voiceNote) setVoiceNote(null);
              }}
              onFocus={() => {
                setIsFocused(true);
                setDropdownOpen(true);
              }}
              onClick={() => {
                setIsFocused(true);
                setDropdownOpen(true);
              }}
              onBlur={() => {
                setIsFocused(false);
              }}
              placeholder={
                isListening
                  ? t(lang, {
                      th: 'กำลังฟังเสียงของคุณ...',
                      ja: '聴き取っています...',
                      ko: '듣고 있습니다...',
                      zh: '正在聆聽...',
                      vi: 'Đang lắng nghe...',
                      hi: 'सुन रहे हैं...',
                      es: 'Escuchando...',
                      en: 'Listening...',
                    })
                  : isFocused
                  ? t(lang, {
                      th: 'พิมพ์คำถาม ความฝัน หรือ YYYY-MM-DD',
                      ja: '質問・夢・YYYY-MM-DD を入力',
                      ko: '질문, 꿈, YYYY-MM-DD 입력',
                      zh: '輸入問題、夢境或 YYYY-MM-DD',
                      vi: 'Nhập câu hỏi, giấc mơ hoặc YYYY-MM-DD',
                      hi: 'प्रश्न, सपना या YYYY-MM-DD लिखें',
                      es: 'Pregunta, sueño o YYYY-MM-DD',
                      en: 'Ask a question, dream symbol, or YYYY-MM-DD',
                    })
                  : ''
              }
              aria-label={t(lang, {
                th: 'ช่องคำถามหรือเลือกคำทำนาย',
                ja: '質問またはリーディング入力',
                ko: '질문 또는 리딩 입력',
                zh: '輸入問題或選擇啟示',
                vi: 'Ô nhập câu hỏi hoặc gợi ý',
                hi: 'प्रश्न या संकेत इनपुट',
                es: 'Entrada de pregunta o lectura',
                en: 'Sanctuary prompt input',
              })}
              className="w-full bg-transparent text-[clamp(0.84rem,1.1vw,0.98rem)] text-white placeholder:text-white/45 focus:outline-none py-1.5 min-w-0"
            />
          </div>

          {/* Right-Edge Unified Controls: Clear, Shuffle, Mic, Reveal */}
          <div className="flex items-center gap-[clamp(0.25rem,0.55vw,0.45rem)] shrink-0">
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear input"
                className="inline-flex items-center justify-center w-[clamp(30px,2.8vw,34px)] h-[clamp(30px,2.8vw,34px)] rounded-xl text-white/60 hover:text-white hover:bg-white/[0.08] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleShuffle}
              title={t(lang, {
                th: 'สุ่มคำทำนาย',
                ja: 'ランダムに引く',
                ko: '무작위 추천',
                zh: '隨機抽一項',
                vi: 'Chọn ngẫu nhiên',
                hi: 'कोई भी चुनें',
                es: 'Al azar',
                en: 'Shuffle suggestion',
              })}
              aria-label="Shuffle suggestion"
              className="liquid-press inline-flex items-center justify-center w-[clamp(34px,3.2vw,38px)] h-[clamp(34px,3.2vw,38px)] rounded-xl text-white/75 hover:text-[#F3DFB6] hover:bg-white/[0.08] transition-colors"
            >
              <Shuffle className="w-[clamp(15px,1.3vw,17px)] h-[clamp(15px,1.3vw,17px)]" />
            </button>

            <button
              type="button"
              onClick={handleToggleMic}
              title={t(lang, {
                th: 'พูดด้วยเสียง',
                ja: '音声入力',
                ko: '음성 입력',
                zh: '語音輸入',
                vi: 'Nhập bằng giọng nói',
                hi: 'आवाज़ से लिखें',
                es: 'Dictar por voz',
                en: 'Voice input',
              })}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              aria-pressed={isListening}
              className={`liquid-press inline-flex items-center justify-center w-[clamp(34px,3.2vw,38px)] h-[clamp(34px,3.2vw,38px)] rounded-xl transition-colors ${
                isListening
                  ? 'bg-[#E04864]/25 text-[#FFB3C0] ring-1 ring-[#E04864]/50 animate-pulse'
                  : 'text-white/75 hover:text-[#F3DFB6] hover:bg-white/[0.08]'
              }`}
            >
              {isListening ? (
                <MicOff className="w-[clamp(15px,1.3vw,17px)] h-[clamp(15px,1.3vw,17px)]" />
              ) : (
                <Mic className="w-[clamp(15px,1.3vw,17px)] h-[clamp(15px,1.3vw,17px)]" />
              )}
            </button>

            <button
              type="submit"
              className="group liquid-press inline-flex items-center justify-center gap-1.5 px-[clamp(0.7rem,1.4vw,1.1rem)] h-[clamp(34px,3.2vw,40px)] text-[clamp(0.76rem,0.95vw,0.86rem)] font-semibold rounded-xl bg-gradient-to-b from-[#DFBE7B] to-[#C4964B] text-[#14100C] shadow-[0_8px_22px_-10px_rgba(201,162,94,0.65)] hover:brightness-105 transition-all whitespace-nowrap shrink-0"
            >
              <Send className="w-[clamp(13px,1.15vw,15px)] h-[clamp(13px,1.15vw,15px)] shrink-0" />
              <span className="hidden sm:inline">
                {t(lang, {
                  th: 'เปิดเผย',
                  ja: '明かす',
                  ko: '열어보기',
                  zh: '揭示',
                  vi: 'Hé Lộ',
                  hi: 'प्रकट करें',
                  es: 'Revelar',
                  en: 'Reveal',
                })}
              </span>
            </button>
          </div>
        </div>

        {/* Curated Focus Dropdown Menu (Prompt Title + 1-Line Explanation) */}
        {dropdownOpen && (
          <div
            role="listbox"
            aria-label="Curated suggestions"
            className="liquid-glass-sheet absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl border border-white/15 p-2 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.75)] max-h-[min(60vh,390px)] overflow-y-auto"
          >
            <ul className="space-y-1">
              {suggestions.map((item) => {
                const isActive = item.id === activePresetId;
                return (
                  <li key={item.id} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectSuggestion(item)}
                      className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                        isActive
                          ? 'bg-[#D4AF6A]/14 border border-[#D4AF6A]/35'
                          : 'border border-transparent hover:bg-white/[0.06]'
                      }`}
                    >
                      <span
                        className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 shrink-0"
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1 space-y-0.5">
                        <span className="flex items-center gap-2 text-[clamp(0.82rem,0.98vw,0.9rem)] font-semibold text-white leading-snug">
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="block text-[clamp(0.72rem,0.86vw,0.78rem)] text-white/65 leading-snug">
                          {item.description}
                        </span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 mt-2 text-white/40 shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </form>

      {voiceNote && (
        <p className="text-xs text-[#FFB3C0] px-1" role="status">
          {voiceNote}
        </p>
      )}

      {resultPortalEl ? (resultNode ? createPortal(resultNode, resultPortalEl) : null) : resultNode}
    </section>
  );
};
