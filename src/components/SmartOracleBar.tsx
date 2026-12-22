import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Dices,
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

interface SmartOutput {
  kind: 'tarot' | 'ouija' | 'lucky' | 'crystal' | 'dream' | 'wisdom' | 'chronicle';
  badge: string;
  title: string;
  goldenLine?: string;
  body: string;
  numbers?: string[];
  traditionId?: SacredTraditionId;
  targetPortal: PortalId;
}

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

  const runTarotDraw = () => {
    const card = TAROT_DECK[Math.floor(Math.random() * TAROT_DECK.length)];
    const reversed = Math.random() < 0.22;
    const orientationLabel = reversed
      ? t(lang, {
          th: 'กลับหัว',
          ja: '逆位置',
          ko: '역방향',
          zh: '逆位',
          vi: 'Ngược',
          hi: 'उल्टा (Reversed)',
          es: 'Invertida',
          en: 'Reversed',
        })
      : t(lang, {
          th: 'ตั้งตรง',
          ja: '正位置',
          ko: '정방향',
          zh: '正位',
          vi: 'Xuôi',
          hi: 'सीधा (Upright)',
          es: 'Al Derecho',
          en: 'Upright',
        });
    setOutput({
      kind: 'tarot',
      badge: `${card.numeral} · ${orientationLabel}`,
      title: card.name[lang],
      body: reversed ? card.reversedMeaning[lang] : card.uprightMeaning[lang],
      goldenLine: card.actionHint[lang],
      numbers: [card.luckyNumber],
      targetPortal: 'tarot',
    });
  };

  const runSpiritYesNo = (promptText = '') => {
    const seed =
      promptText.trim().split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
      Math.floor(Math.random() * SPIRIT_SIGNS.length);
    const chosen = SPIRIT_SIGNS[seed % SPIRIT_SIGNS.length];
    setOutput({
      kind: 'ouija',
      badge: t(lang, {
        th: 'กระดานสัญญาณจิต',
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
    });
  };

  const runLuckySeed = () => {
    const today = new Date();
    const dobSum = (profile.dob || '1994-05-14')
      .replace(/-/g, '')
      .split('')
      .reduce((acc, ch) => acc + (Number(ch) || 0), 0);
    const base = today.getDate() + (today.getMonth() + 1) * 3 + dobSum + Math.floor(Math.random() * 17);
    const nums = Array.from(
      new Set([
        String(((base * 3) % 89) + 10),
        String(((base * 7 + 11) % 89) + 10),
        String(((base * 11 + 5) % 89) + 10),
        String(((base * 13 + 19) % 89) + 10),
        String(((base * 17 + 23) % 89) + 10),
      ])
    ).slice(0, 5);
    setOutput({
      kind: 'lucky',
      badge: copy.luckyNumbers,
      title: nums.join(' · '),
      body: t(lang, {
        th: 'ชุดเลขสมดุลที่ผสานวันเกิดของคุณกับจังหวะพลังงานวันนี้ — แตะเพื่อส่งต่อไปยังห้องเลขมงคลได้เลย',
        ja: 'あなたの誕生日と今日の流れから導いた調和ナンバーです。ロトの部屋へそのまま送れます。',
        ko: '생일과 오늘의 흐름을 조화롭게 엮은 행운의 숫자입니다.',
        zh: '融合你生日能量與今日節奏的和諧幸運數，可一鍵帶入幸運號殿堂。',
        vi: 'Dãy số hài hòa kết hợp ngày sinh của bạn và năng lượng hôm nay.',
        hi: 'आपकी जन्म ऊर्जा और आज के शुभ संयोग से बने संतुलित अंक।',
        es: 'Secuencia armónica combinando tu fecha natal con el pulso de hoy.',
        en: 'Harmonic digits tuned from your birth resonance and today’s calendar rhythm.',
      }),
      numbers: nums,
      targetPortal: 'lottery',
    });
  };

  const runCrystalMatch = () => {
    const stone = CRYSTALS[Math.floor(Math.random() * CRYSTALS.length)];
    setOutput({
      kind: 'crystal',
      badge: stone.chakra[lang],
      title: stone.name[lang],
      body: stone.coreMessage[lang],
      goldenLine: stone.actionGuidance[lang],
      targetPortal: 'crystal',
    });
  };

  const runSacredVerse = () => {
    const verse = SACRED_VERSES[Math.floor(Math.random() * SACRED_VERSES.length)];
    const trad = SACRED_TRADITIONS[verse.tradition];
    setOutput({
      kind: 'wisdom',
      badge: pickSacredText(trad.title, lang, false),
      title: pickSacredText(verse.citation, lang, false),
      goldenLine: `“${pickSacredText(verse.quote, lang, false)}”`,
      body: pickSacredText(verse.mentorReflection, lang, false),
      traditionId: verse.tradition,
      targetPortal: 'wisdom',
    });
  };

  const handleSmartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = query.trim();
    if (!raw) {
      runTarotDraw();
      return;
    }

    stopSpeaking();

    // 1. Smart Date Detection (YYYY-MM-DD) -> Instant Golden Chronicle + Offer Save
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
        setOutput({
          kind: 'chronicle',
          badge: chron.chapterLabel,
          title: chron.ageLine,
          goldenLine: chron.goldenRibbonLine,
          body: chron.emotionalStory,
          targetPortal: 'birthday',
        });
        setQuery('');
        return;
      }
    }

    // 2. Question Detection -> Spirit Sign
    if (raw.includes('?') || raw.includes('？') || /^(should|will|is|am|can|do|does|ไหม|หรือ)/i.test(raw)) {
      runSpiritYesNo(raw);
      return;
    }

    // 3. Dream Keyword Match -> Instant Dream Interpretation
    const lower = raw.toLowerCase();
    const matchedDream = DREAM_BOOK.find(
      (entry) =>
        entry.keywords.some((k) => lower.includes(k.toLowerCase())) ||
        entry.title[lang].toLowerCase().includes(lower)
    );
    const dream = matchedDream || createGentleCustomDream(raw, lang);
    setOutput({
      kind: 'dream',
      badge: t(lang, {
        th: 'ทำนายฝันและสัญลักษณ์',
        ja: '夢・象徴リーディング',
        ko: '꿈 · 상징 해석',
        zh: '夢境與象徵解析',
        vi: 'Giải Mã Giấc Mơ',
        hi: 'स्वप्न संकेत',
        es: 'Lectura de Sueño',
        en: 'Dream & Symbol Insight',
      }),
      title: dream.title[lang],
      body: dream.gentleSubconscious[lang],
      goldenLine: dream.hopeReinforcement[lang],
      numbers: dream.luckyNumbers,
      targetPortal: 'dream',
    });
  };

  return (
    <section className="rounded-2xl bg-white/85 dark:bg-[#111524] border border-black/10 dark:border-[#D4AF6A]/28 p-4 sm:p-6 space-y-4">
      {/* Unified Smart Input Row */}
      <form onSubmit={handleSmartSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Sparkles className="w-4 h-4 text-[#8A6D3B] dark:text-[#D4AF6A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, {
              th: 'พิมพ์คำถาม (?) ความฝัน วันเกิด (YYYY-MM-DD) หรือแตะเครื่องมือด้านล่าง...',
              ja: '質問(?)・夢のキーワード・誕生日(YYYY-MM-DD)を入力、または下をタップ...',
              ko: '질문(?), 꿈 키워드, 생일(YYYY-MM-DD) 입력 또는 아래 원탭 도구 선택...',
              zh: '輸入問題(?)、夢境關鍵字、生日(YYYY-MM-DD)，或點選下方即時神諭...',
              vi: 'Nhập câu hỏi (?), giấc mơ, ngày sinh (YYYY-MM-DD) hoặc chạm công cụ bên dưới...',
              hi: 'प्रश्न (?), स्वप्न शब्द, जन्म तिथि (YYYY-MM-DD) लिखें या नीचे टैप करें...',
              es: 'Escribe una pregunta (?), un sueño, tu fecha (YYYY-MM-DD) o toca abajo...',
              en: 'Ask a question (?), type a dream symbol, enter a birthday (YYYY-MM-DD), or tap a quick oracle...',
            })}
            className="w-full pl-10 pr-4 py-3 text-sm sm:text-base rounded-xl bg-[#F6F2EA] dark:bg-[#090B12] border border-black/10 dark:border-white/12 text-[#181A22] dark:text-[#F2EDE2] placeholder:text-[#7E8294] focus:outline-none focus:border-[#D4AF6A] min-h-[48px]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] transition-colors whitespace-nowrap min-h-[48px] shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>
            {t(lang, {
              th: 'รับคำตอบทันที',
              ja: '今すぐ受け取る',
              ko: '바로 보기',
              zh: '即時啟示',
              vi: 'Xem Ngay',
              hi: 'उत्तर पाएं',
              es: 'Revelar',
              en: 'Reveal',
            })}
          </span>
        </button>
      </form>

      {/* Clean Single-Row Smart Mini-Game & Service Shortcuts with Smooth Hover Enlargement */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={runTarotDraw}
          className="visual-cue-hover inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-black/12 dark:border-white/15 bg-[#F6F2EA] dark:bg-[#0D111E] text-[#1C1F2B] dark:text-[#F5EFE2] hover:border-[#D4AF6A] hover:text-[#7B5D22] dark:hover:text-[#F5DC9C] min-h-[44px]"
        >
          <Sparkles className="w-4 h-4 text-[#C69B4B] dark:text-[#E8C987]" />
          <span>
            {t(lang, {
              th: 'เปิดไพ่ 1 ใบ',
              ja: '1枚タロット',
              ko: '원카드 타로',
              zh: '單張塔羅',
              vi: 'Rút 1 Lá Tarot',
              hi: '1-कार्ड टैरो',
              es: 'Tarot 1 Carta',
              en: '1-Card Tarot',
            })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => runSpiritYesNo(query)}
          className="visual-cue-hover inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-black/12 dark:border-white/15 bg-[#F6F2EA] dark:bg-[#0D111E] text-[#1C1F2B] dark:text-[#F5EFE2] hover:border-[#D4AF6A] hover:text-[#7B5D22] dark:hover:text-[#F5DC9C] min-h-[44px]"
        >
          <Moon className="w-4 h-4 text-[#8B6EC9] dark:text-[#B99FF0]" />
          <span>
            {t(lang, {
              th: 'ถามใช่ / ไม่ใช่',
              ja: 'スピリットYes/No',
              ko: '영혼 예/아니오',
              zh: '靈訊是非問卜',
              vi: 'Hỏi Có / Không',
              hi: 'हाँ / नहीं संकेत',
              es: 'Oráculo Sí / No',
              en: 'Spirit Yes/No',
            })}
          </span>
        </button>

        <button
          type="button"
          onClick={runLuckySeed}
          className="visual-cue-hover inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-black/12 dark:border-white/15 bg-[#F6F2EA] dark:bg-[#0D111E] text-[#1C1F2B] dark:text-[#F5EFE2] hover:border-[#D4AF6A] hover:text-[#7B5D22] dark:hover:text-[#F5DC9C] min-h-[44px]"
        >
          <Dices className="w-4 h-4 text-[#4C9A8B] dark:text-[#79C7B7]" />
          <span>
            {t(lang, {
              th: 'ชุดเลขมงคล',
              ja: '幸運ナンバー',
              ko: '행운 숫자 뽑기',
              zh: '開運幸運數',
              vi: 'Số May Mắn',
              hi: 'शुभ अंक बीज',
              es: 'Números de Suerte',
              en: 'Lucky Numbers',
            })}
          </span>
        </button>

        <button
          type="button"
          onClick={runCrystalMatch}
          className="visual-cue-hover inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-black/12 dark:border-white/15 bg-[#F6F2EA] dark:bg-[#0D111E] text-[#1C1F2B] dark:text-[#F5EFE2] hover:border-[#D4AF6A] hover:text-[#7B5D22] dark:hover:text-[#F5DC9C] min-h-[44px]"
        >
          <Gem className="w-4 h-4 text-[#B86E87] dark:text-[#E5A3B8]" />
          <span>
            {t(lang, {
              th: 'หินนำโชค',
              ja: '共鳴クリスタル',
              ko: '오늘의 원석',
              zh: '契合水晶',
              vi: 'Chọn Đá Hợp Mệnh',
              hi: 'रत्न मिलान',
              es: 'Cristal del Día',
              en: 'Crystal Match',
            })}
          </span>
        </button>

        <button
          type="button"
          onClick={runSacredVerse}
          className="visual-cue-hover inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-black/12 dark:border-white/15 bg-[#F6F2EA] dark:bg-[#0D111E] text-[#1C1F2B] dark:text-[#F5EFE2] hover:border-[#D4AF6A] hover:text-[#7B5D22] dark:hover:text-[#F5DC9C] min-h-[44px]"
        >
          <BookOpen className="w-4 h-4 text-[#C69B4B] dark:text-[#E8C987]" />
          <span>
            {t(lang, {
              th: 'ข้อธรรมประจำใจ',
              ja: '聖なる一言',
              ko: '오늘의 성구',
              zh: '智慧聖言',
              vi: 'Câu Kinh Hôm Nay',
              hi: 'पवित्र वचन',
              es: 'Verso Sagrado',
              en: 'Sacred Verse',
            })}
          </span>
        </button>
      </div>

      {/* Neat Inline Smart Output Card */}
      {output && (
        <div className="portal-stage-enter rounded-xl p-4 sm:p-5 bg-[#F6F2EA] dark:bg-[#0B0E18] border border-[#D4AF6A]/40 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#8A6D3B] dark:text-[#D4AF6A]">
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
              <h3 className="text-xl sm:text-2xl font-display font-bold gold-stroke-display">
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
              className="p-1.5 rounded-lg text-[#686D7E] hover:text-[#181A22] dark:text-[#989286] dark:hover:text-[#F2EDE2]"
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
            <p className="text-sm sm:text-base text-[#2C2F3A] dark:text-[#E5DFD3] leading-relaxed whitespace-normal">
              {output.body}
            </p>
          </div>

          {output.numbers && output.numbers.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {output.numbers.map((num) => (
                <span
                  key={num}
                  className="px-2.5 py-1 rounded-lg font-mono-tabular text-xs font-bold border border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#8A6D3B] dark:text-[#F0CF85]"
                >
                  {num}
                </span>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-black/8 dark:border-white/10 flex flex-wrap items-center justify-end gap-2">
            <div className="flex items-center gap-2">
              {output.kind === 'lucky' && output.numbers && (
                <button
                  type="button"
                  onClick={() => onSeedLottery(output.numbers!)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A6D3B] dark:text-[#E8C987] hover:underline underline-offset-4"
                >
                  <span>{copy.tryInLottery}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {output.kind !== 'lucky' && (
                <button
                  type="button"
                  onClick={() => onSelectPortal(output.targetPortal)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A6D3B] dark:text-[#E8C987] hover:underline underline-offset-4"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{copy.openPortal}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
