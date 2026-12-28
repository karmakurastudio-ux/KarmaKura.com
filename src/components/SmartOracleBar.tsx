import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Dices,
  Flame,
  Gem,
  Moon,
  Send,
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
import { TraditionGuideSilhouette } from './TraditionGuideSilhouette';
import { InlinePlayButton } from './InlinePlayButton';

interface SmartOracleBarProps {
  lang: Language;
  profile: UserProfile;
  onSaveDobAndGender: (dob: string, gender: GenderOption) => void;
  onSelectPortal: (portal: PortalId) => void;
  onSeedLottery: (nums: string[]) => void;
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

export const SmartOracleBar: React.FC<SmartOracleBarProps> = ({
  lang,
  profile,
  onSaveDobAndGender,
  onSelectPortal,
  onSeedLottery,
}) => {
  const copy = UI_COPY[lang];
  const [query, setQuery] = useState('');
  const [output, setOutput] = useState<SmartOutput | null>(null);
  const [ritual, setRitual] = useState<RitualState | null>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rotatingPlaceholders = [
    t(lang, {
      th: 'กระซิบคำถามในใจ...',
      ja: '問いをささやく...',
      ko: '질문을 속삭여 보세요...',
      zh: '輕聲低語疑問...',
      vi: 'Thì thầm một câu hỏi...',
      hi: 'अपना प्रश्न फुसफुसाएँ...',
      es: 'Susurra una pregunta...',
      en: 'Whisper a question...',
    }),
    t(lang, {
      th: 'เปิดไพ่ลางสังหรณ์วันนี้...',
      ja: '今日の予兆を引く...',
      ko: '오늘의 징조를 뽑아보세요...',
      zh: '抽取今日預兆...',
      vi: 'Rút một điềm báo cho hôm nay...',
      hi: 'आज का शकुन चुनें...',
      es: 'Saca un presagio para hoy...',
      en: 'Pull a Tarot omen for today...',
    }),
    t(lang, {
      th: 'ถอดรหัสความฝันเมื่อคืน...',
      ja: '昨夜の夢を読み解く...',
      ko: '어젯밤 꿈의 의미를 물어보세요...',
      zh: '解讀昨晚的夢境...',
      vi: 'Giải mã giấc mơ đêm qua...',
      hi: 'रात के सपने का अर्थ जानें...',
      es: 'Descifra el sueño de anoche...',
      en: 'Decode last night’s dream...',
    }),
    t(lang, {
      th: 'รับเลขมงคลหรือหินยึดใจ...',
      ja: '今日の数字や守護石を探す...',
      ko: '오늘의 행운 숫자나 수호석 찾기...',
      zh: '領取今日數字或心靈錨石...',
      vi: 'Nhận số may mắn hoặc đá hộ mệnh...',
      hi: 'आज के शुभ अंक या रत्न जानें...',
      es: 'Encuentra tus cifras o cristal de hoy...',
      en: 'Claim today’s digits or crystal anchor...',
    }),
  ];

  useEffect(() => {
    if (query.trim().length > 0) return;
    const id = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % rotatingPlaceholders.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [query, rotatingPlaceholders.length]);

  useEffect(() => {
    if (!suggestionsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSuggestionsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSuggestionsOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [suggestionsOpen]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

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
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setRitual(null);
      setOutput(resolveOutput());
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

  const handleSmartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = query.trim();
    if (!raw) {
      runTarotDraw();
      return;
    }

    // 1. Smart Date Detection (YYYY-MM-DD) -> Instant Golden Chronicle
    const isoMatch = raw.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    if (isoMatch) {
      const dob = isoMatch[1];
      const chron = buildLifeChronicle(
        dob,
        profile.gender || 'unspecified',
        profile.nickname || profile.name,
        lang
      );
      if (chron) {
        onSaveDobAndGender(dob, profile.gender || 'unspecified');
        setQuery('');
        triggerRitual('chronicle', 'gold', () => ({
          kind: 'chronicle',
          cue: 'gold',
          badge: chron.chapterLabel,
          title: chron.ageLine,
          goldenLine: chron.goldenRibbonLine,
          body: chron.emotionalStory,
          targetPortal: 'birthday',
        }));
        return;
      }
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

  const activeKind = ritual?.kind || output?.kind || null;
  void activeKind;

  const quickSuggestions: {
    id: string;
    label: string;
    hint: string;
    icon: React.ReactNode;
    onSelect: () => void;
  }[] = [
    {
      id: 'tarot',
      label: t(lang, {
        th: 'เปิดลางสังหรณ์',
        ja: '予兆を引く',
        ko: '징조를 뽑다',
        zh: '抽取預兆',
        vi: 'Rút Điềm Báo',
        hi: 'शकुन चुनें',
        es: 'Saca Tu Presagio',
        en: 'Pull Your Omen',
      }),
      hint: 'Tarot',
      icon: <Sparkles className="w-4 h-4 text-[#E0687E] shrink-0" />,
      onSelect: () => runTarotDraw(),
    },
    {
      id: 'ouija',
      label: t(lang, {
        th: 'กล้าถามไหม · ใช่หรือไม่',
        ja: 'あえて問う・イエス／ノー',
        ko: '감히 물어보기 · 예/아니오',
        zh: '敢於叩問・是非指引',
        vi: 'Dám Hỏi Không · Có / Không',
        hi: 'पूछने का साहस · हाँ / नहीं',
        es: 'Atrévete a Preguntar · Sí / No',
        en: 'Dare to Ask · Yes or No',
      }),
      hint: 'Spirit Sign',
      icon: <Flame className="w-4 h-4 text-[#E0687E] shrink-0" />,
      onSelect: () => runSpiritYesNo(query),
    },
    {
      id: 'lucky',
      label: t(lang, {
        th: 'รับเลขวันนี้',
        ja: '今日の数字',
        ko: '오늘의 숫자',
        zh: '領取今日數字',
        vi: 'Nhận Số Hôm Nay',
        hi: 'आज के अंक',
        es: 'Cifras de Hoy',
        en: "Claim Today's Digits",
      }),
      hint: 'Lucky Seed',
      icon: <Dices className="w-4 h-4 text-[#D4AF6A] shrink-0" />,
      onSelect: () => runLuckySeed(),
    },
    {
      id: 'crystal',
      label: t(lang, {
        th: 'ค้นหาหินยึดใจ',
        ja: '心の錨を探す',
        ko: '마음의 닻 찾기',
        zh: '尋找心靈錨石',
        vi: 'Tìm Viên Đá Neo',
        hi: 'अपना रत्न पाएँ',
        es: 'Encuentra Tu Ancla',
        en: 'Find Your Anchor',
      }),
      hint: 'Crystal',
      icon: <Gem className="w-4 h-4 text-[#5AC4A8] shrink-0" />,
      onSelect: () => runCrystalMatch(),
    },
    {
      id: 'dream',
      label: t(lang, {
        th: 'ถอดรหัสเงาฝัน',
        ja: '影を読み解く',
        ko: '그림자 해독',
        zh: '解讀幽影夢境',
        vi: 'Giải Mã Bóng Tối',
        hi: 'छाया का अर्थ',
        es: 'Descifra la Sombra',
        en: 'Decode the Shadow',
      }),
      hint: 'Dream',
      icon: <Moon className="w-4 h-4 text-[#9CB8E6] shrink-0" />,
      onSelect: () => runDreamDecode(query),
    },
    {
      id: 'wisdom',
      label: t(lang, {
        th: 'โศลกศักดิ์สิทธิ์',
        ja: '聖なる一言',
        ko: '오늘의 성구',
        zh: '智慧聖言',
        vi: 'Lời Kinh Hôm Nay',
        hi: 'पवित्र वचन',
        es: 'Verso Sagrado',
        en: 'Sacred Verse',
      }),
      hint: 'Scripture',
      icon: <BookOpen className="w-4 h-4 text-[#D4AF6A] shrink-0" />,
      onSelect: () => runSacredVerse(),
    },
  ];

  const normalizedQuery = query.trim().toLowerCase();
  const filteredSuggestions = normalizedQuery
    ? quickSuggestions.filter(
        (item) =>
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.hint.toLowerCase().includes(normalizedQuery)
      )
    : quickSuggestions;
  const visibleSuggestions = filteredSuggestions.length > 0 ? filteredSuggestions : quickSuggestions;

  return (
    <section
      ref={containerRef}
      className="relative z-20 rounded-[24px] sm:rounded-[26px] liquid-glass p-3 sm:p-5 space-y-3"
    >
      {/* Unified Single-Row Smart Input + Predictive Suggestions Dropdown */}
      <div className="relative">
        <form
          onSubmit={(e) => {
            setSuggestionsOpen(false);
            handleSmartSubmit(e);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1 min-w-0">
            <Sparkles className="w-4 h-4 text-[#E8C987]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => setSuggestionsOpen(true)}
              onClick={() => setSuggestionsOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSuggestionsOpen(true);
              }}
              placeholder={rotatingPlaceholders[placeholderIndex]}
              aria-expanded={suggestionsOpen}
              aria-autocomplete="list"
              className="w-full pl-10 pr-3.5 py-2.5 sm:py-3 text-sm sm:text-[15px] rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] text-white placeholder:text-white/45 focus:outline-none focus:border-[#E04864]/65 focus:bg-white/[0.09] focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_24px_rgba(201,24,52,0.22)] transition-all min-h-[44px] sm:min-h-[48px]"
            />
          </div>
          <button
            type="submit"
            aria-label={t(lang, {
              th: 'เปิดเผย',
              ja: '明かす',
              ko: '열어보기',
              zh: '揭示',
              vi: 'Hé Lộ',
              hi: 'प्रकट करें',
              es: 'Revelar',
              en: 'Reveal',
            })}
            className="group liquid-press cue-reveal-crimson inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold rounded-2xl whitespace-nowrap min-h-[44px] sm:min-h-[48px] shrink-0"
          >
            <Send className="w-4 h-4 text-[#FFD6DC] cue-icon-anim shrink-0" />
            <span className="hidden xs:inline sm:inline">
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
        </form>

        {/* Google-Style Predictive Quick-Select Dropdown on Focus */}
        {suggestionsOpen && (
          <div
            role="listbox"
            className="ios-spring-up absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl liquid-glass-sheet p-1.5 border border-white/[0.14] shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
          >
            <div className="px-3 py-1.5 text-[11px] font-medium text-white/55">
              {t(lang, {
                th: 'คำถามและสัญญาณยอดนิยม',
                ja: '人気のリーディング',
                ko: '추천 리딩 바로가기',
                zh: '熱門占卜提示',
                vi: 'Gợi ý phổ biến',
                hi: 'लोकप्रिय संकेत',
                es: 'Lecturas sugeridas',
                en: 'Trending readings',
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5">
              {visibleSuggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  onClick={() => {
                    setQuery(item.label);
                    setSuggestionsOpen(false);
                    item.onSelect();
                  }}
                  className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm text-white/88 hover:bg-white/[0.09] hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    <span className="font-medium truncate">{item.label}</span>
                  </span>
                  <span className="text-[11px] text-white/45 shrink-0">{item.hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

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

      {/* Neat Inline Smart Output Card (Tactile Card-Unseal Reveal) */}
      {output && !ritual && (
        <div
          className={`ritual-card-unseal rounded-[22px] p-4 sm:p-5 liquid-glass border ${CUE_OUTPUT_FRAME[output.cue]} space-y-3`}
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
              <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] gold-stroke-display">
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
    </section>
  );
};
