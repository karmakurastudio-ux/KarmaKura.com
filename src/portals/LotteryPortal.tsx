import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dices, Calendar, Moon, Share2, Download, X, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Language, SavedReading, UserProfile } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { buildDeepDobSynthesis, computeDobAstrology } from '../lib/astrology';
import { playSanctuaryTone, speakText, stopSpeaking, subscribeSpeechSync } from '../lib/soundAndVoice';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { renderLotteryTicketCard } from '../lib/lotteryCardCanvas';
import lotteryBannerDarkImg from '../assets/images/lucky-lottery-numbers-banner.jpg';
import type { JourneyLotteryData } from '../lib/journeyEngine';

type LotteryRegion =
  | 'en_powerball'
  | 'th_glo'
  | 'jp_loto6'
  | 'kr_lotto645'
  | 'tw_hk_649'
  | 'vn_xoso'
  | 'es_primitiva';

interface LotteryResult {
  region: LotteryRegion;
  mainNumbers: string[];
  bonusNumbers: string[];
  sumTotal: number;
  oddCount: number;
  evenCount: number;
  numerologyRoot: number;
  usedDob: boolean;
}

interface LotteryPortalProps {
  lang: Language;
  profile: UserProfile;
  seededNumbers: string[];
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
  onJourneyCapture?: (data: JourneyLotteryData) => void;
}

const MANUAL_REGION_STORAGE_KEY = 'karmakura_lottery_manual_region_v1';

const REGION_ORDER: LotteryRegion[] = [
  'en_powerball',
  'th_glo',
  'jp_loto6',
  'kr_lotto645',
  'tw_hk_649',
  'vn_xoso',
  'es_primitiva',
];

const REGION_META: Record<
  LotteryRegion,
  {
    emblem: string;
    label: Record<Language, string>;
    spokenName: Record<Language, string>;
    formatNote: Record<Language, string>;
    maxNum: number;
    pickCount?: number;
    bonusMax?: number;
    isSixDigit?: boolean;
  }
> = {
  en_powerball: {
    emblem: '✦',
    maxNum: 69,
    pickCount: 5,
    bonusMax: 26,
    label: {
      th: 'Powerball',
      ja: 'Powerball',
      ko: 'Powerball',
      zh: 'Powerball',
      vi: 'Powerball',
      hi: 'Powerball',
      es: 'Powerball',
      en: 'Powerball',
    },
    spokenName: {
      th: 'พาวเวอร์บอล สหรัฐอเมริกา',
      ja: 'アメリカ パワーボール',
      ko: '미국 파워볼',
      zh: '美國威力球',
      vi: 'Powerball Hoa Kỳ',
      hi: 'यूएस पावरबॉल',
      es: 'Powerball de Estados Unidos',
      en: 'US Powerball',
    },
    formatNote: {
      th: '5 เลขหลัก · 1 บอลทอง',
      ja: '5数字 · 1パワーボール',
      ko: '5 본번호 · 1 파워볼',
      zh: '5 主碼 · 1 黃金球',
      vi: '5 số chính · 1 bóng vàng',
      hi: '5 मुख्य · 1 गोल्डन बॉल',
      es: '5 bolas · 1 dorada',
      en: '5 spheres · 1 golden ball',
    },
  },
  th_glo: {
    emblem: '◈',
    maxNum: 9,
    isSixDigit: true,
    label: {
      th: 'สลากไทย GLO',
      ja: 'タイ GLO',
      ko: '태국 GLO',
      zh: '泰國 GLO',
      vi: 'Thái GLO',
      hi: 'थाई GLO',
      es: 'Thai GLO',
      en: 'Thai GLO',
    },
    spokenName: {
      th: 'สลากกินแบ่งรัฐบาลไทย จีแอลโอ',
      ja: 'タイ宝くじ ジーエルオー',
      ko: '태국 복권 지엘오',
      zh: '泰國政府彩券',
      vi: 'Xổ số Thái Lan GLO',
      hi: 'थाईलैंड जीएलओ लॉटरी',
      es: 'Lotería de Tailandia GLO',
      en: 'Thailand GLO Lottery',
    },
    formatNote: {
      th: '6 หลัก · หน้า 3 · ท้าย 3 · 2 ตัว',
      ja: '6桁 · 前3 · 下3 · 下2',
      ko: '6자리 · 앞3 · 뒤3 · 끝2',
      zh: '6 碼 · 前3 · 後3 · 後2',
      vi: '6 số · Đầu 3 · Cuối 3 · 2',
      hi: '6 अंक · प्रथम 3 · अंतिम 2',
      es: '6 cifras · 3 y 2 dígitos',
      en: '6 digits · front 3 · last 2',
    },
  },
  jp_loto6: {
    emblem: '◉',
    maxNum: 43,
    label: {
      th: 'Loto 6',
      ja: 'ロト6',
      ko: 'Loto 6',
      zh: '日本 Loto 6',
      vi: 'Loto 6',
      hi: 'Loto 6',
      es: 'Loto 6',
      en: 'Loto 6',
    },
    spokenName: {
      th: 'ลอโต้ซิกซ์ ญี่ปุ่น',
      ja: '日本 ロトシックス',
      ko: '일본 로토 식스',
      zh: '日本樂透六號',
      vi: 'Loto 6 Nhật Bản',
      hi: 'जापान लोटो सिक्स',
      es: 'Loto 6 de Japón',
      en: 'Japan Loto 6',
    },
    formatNote: {
      th: '6 เลข · 1 โบนัส',
      ja: '本数字6 · ボーナス1',
      ko: '6 본번호 · 보너스 1',
      zh: '6 正碼 · 1 特別號',
      vi: '6 số · 1 thưởng',
      hi: '6 अंक · 1 बोनस',
      es: '6 números · 1 extra',
      en: '6 spheres · 1 bonus',
    },
  },
  kr_lotto645: {
    emblem: '❖',
    maxNum: 45,
    label: {
      th: 'Lotto 6/45',
      ja: 'ロト 6/45',
      ko: '로또 6/45',
      zh: '韓國 6/45',
      vi: 'Lotto 6/45',
      hi: 'Lotto 6/45',
      es: 'Lotto 6/45',
      en: 'Lotto 6/45',
    },
    spokenName: {
      th: 'ลอตโต้หกสี่ห้า เกาหลีใต้',
      ja: '韓国 ロト645',
      ko: '한국 로또 육사오',
      zh: '韓國樂透六四五',
      vi: 'Lotto 6 trên 45 Hàn Quốc',
      hi: 'कोरिया लोटो छह बटा पैंतालीस',
      es: 'Lotto 6 de 45 de Corea',
      en: 'Korea Lotto 6 45',
    },
    formatNote: {
      th: '6 เลข · 1 โบนัส',
      ja: '本数字6 · ボーナス1',
      ko: '6 본번호 · 보너스 1',
      zh: '6 正碼 · 1 特別號',
      vi: '6 số · 1 thưởng',
      hi: '6 अंक · 1 बोनस',
      es: '6 números · 1 bonus',
      en: '6 spheres · 1 bonus',
    },
  },
  tw_hk_649: {
    emblem: '✧',
    maxNum: 49,
    label: {
      th: 'Mark Six',
      ja: 'Mark Six',
      ko: 'Mark Six',
      zh: '大樂透 · 六合彩',
      vi: 'Mark Six',
      hi: 'Mark Six',
      es: 'Mark Six',
      en: 'Mark Six',
    },
    spokenName: {
      th: 'มาร์กซิกซ์ ไต้หวันและฮ่องกง',
      ja: '台湾大楽透・香港マークシックス',
      ko: '대만 홍콩 마크식스',
      zh: '台灣大樂透與香港六合彩',
      vi: 'Mark Six Đài Loan và Hồng Kông',
      hi: 'ताइवान और हांगकांग मार्क सिक्स',
      es: 'Mark Six de Taiwán y Hong Kong',
      en: 'Taiwan and Hong Kong Mark Six',
    },
    formatNote: {
      th: '6 เลข · 1 พิเศษ',
      ja: '6数字 · 特別1',
      ko: '6 본번호 · 특별 1',
      zh: '6 正碼 · 1 特別號',
      vi: '6 số · 1 đặc biệt',
      hi: '6 अंक · 1 विशेष',
      es: '6 números · 1 especial',
      en: '6 spheres · 1 special',
    },
  },
  vn_xoso: {
    emblem: '◎',
    maxNum: 9,
    isSixDigit: true,
    label: {
      th: 'Xổ số',
      ja: 'Xổ số',
      ko: 'Xổ số',
      zh: '越南 Xổ số',
      vi: 'Xổ Số',
      hi: 'Xổ số',
      es: 'Xổ số',
      en: 'Xổ số',
    },
    spokenName: {
      th: 'สลากเวียดนาม โซโส',
      ja: 'ベトナム宝くじ ソソ',
      ko: '베트남 소소 복권',
      zh: '越南傳統彩券',
      vi: 'Xổ Số Kiến Thiết Việt Nam',
      hi: 'वियतनाम सो सो लॉटरी',
      es: 'Lotería de Vietnam Xo So',
      en: 'Vietnam Xo So Lottery',
    },
    formatNote: {
      th: '6 หลัก · หน้า 3 · ท้าย 2',
      ja: '6桁 · 前3 · 下2',
      ko: '6자리 · 앞3 · 끝2',
      zh: '6 碼 · 前3 · 後2',
      vi: '6 số · 3 đầu · 2 cuối',
      hi: '6 अंक · प्रथम 3 · अंतिम 2',
      es: '6 cifras · 3 y 2 dígitos',
      en: '6 digits · front 3 · last 2',
    },
  },
  es_primitiva: {
    emblem: '◇',
    maxNum: 56,
    label: {
      th: 'Primitiva',
      ja: 'Primitiva',
      ko: 'Primitiva',
      zh: 'Primitiva',
      vi: 'Primitiva',
      hi: 'Primitiva',
      es: 'La Primitiva',
      en: 'Primitiva',
    },
    spokenName: {
      th: 'ลา พริมิติวา และ เมลาเต้',
      ja: 'ラ・プリミティバ、メラーテ',
      ko: '라 프리리티바 멜라테',
      zh: '西班牙原始樂透與墨西哥梅拉特彩券',
      vi: 'La Primitiva và Melate',
      hi: 'ला प्रिमिटिवा और मेलाते',
      es: 'La Primitiva y Melate',
      en: 'La Primitiva and Melate',
    },
    formatNote: {
      th: '6 เลข · 1 เสริม',
      ja: '6数字 · 追加1',
      ko: '6 본번호 · 보너스 1',
      zh: '6 正碼 · 1 附加號',
      vi: '6 số · 1 phụ',
      hi: '6 अंक · 1 अतिरिक्त',
      es: '6 números · 1 adicional',
      en: '6 spheres · 1 bonus',
    },
  },
};

function isValidLotteryRegion(value: string | null): value is LotteryRegion {
  return value !== null && REGION_ORDER.includes(value as LotteryRegion);
}

function readManualLotteryRegion(): LotteryRegion | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(MANUAL_REGION_STORAGE_KEY);
    return isValidLotteryRegion(saved) ? saved : null;
  } catch {
    return null;
  }
}

function saveManualLotteryRegion(region: LotteryRegion): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MANUAL_REGION_STORAGE_KEY, region);
  } catch {
    // ignore storage quota errors
  }
}

function defaultRegionForLang(lang: Language): LotteryRegion {
  switch (lang) {
    case 'th':
      return 'th_glo';
    case 'ja':
      return 'jp_loto6';
    case 'ko':
      return 'kr_lotto645';
    case 'zh':
    case 'hi':
      return 'tw_hk_649';
    case 'vi':
      return 'vn_xoso';
    case 'es':
      return 'es_primitiva';
    case 'en':
    default:
      return 'en_powerball';
  }
}

function buildLotteryRationale(
  result: LotteryResult,
  lang: Language,
  dob: string
): string {
  const meta = REGION_META[result.region];
  const astro = result.usedDob && dob ? computeDobAstrology(dob) : null;
  const { sumTotal, oddCount, evenCount, numerologyRoot: root } = result;

  if (meta.isSixDigit) {
    return t(lang, {
      th: astro
        ? `คำนวณจากกำลังวัน${astro.weekday.name.th} (เลข ${astro.weekday.forceNumber}) และเลขรหัสชีวิต ${astro.lifePathNumber} ได้ผลรวมธาตุเลข ${root} สมดุลคี่ ${oddCount} คู่ ${evenCount}`
        : `สุ่มด้วยสมดุลเลขคี่ ${oddCount} ตัว และเลขคู่ ${evenCount} ตัว รหัสผลรวม ${root} เพื่อความบันเทิงและการวางแผนอย่างมีสติ`,
      ja: astro
        ? `${astro.weekday.name.ja}の力数と運命数${astro.lifePathNumber}を組み込み、ルート数${root}（奇数${oddCount}・偶数${evenCount}）で整えました。`
        : `奇数${oddCount}・偶数${evenCount}、数秘ルート${root}の調和セットです。`,
      ko: astro
        ? `${astro.weekday.name.ko} 기운과 수비 ${astro.lifePathNumber}을 반영한 루트 수 ${root} (홀수 ${oddCount} · 짝수 ${evenCount}) 조합입니다.`
        : `홀수 ${oddCount}개 · 짝수 ${evenCount}개, 합계 루트 ${root}의 균형 조합입니다.`,
      zh: astro
        ? `結合${astro.weekday.name.zh}力數與生命靈數 ${astro.lifePathNumber}，收斂至靈數根值 ${root}（奇數 ${oddCount}：偶數 ${evenCount}）。`
        : `以奇數 ${oddCount}、偶數 ${evenCount} 與靈數根值 ${root} 平衡演算，提供理性參考。`,
      vi: astro
        ? `Kết hợp ${astro.weekday.name.vi} và Con số chủ đạo ${astro.lifePathNumber}, hội tụ về số gốc ${root} (${oddCount} lẻ : ${evenCount} chẵn).`
        : `Bộ số cân bằng ${oddCount} lẻ và ${evenCount} chẵn, hội tụ số gốc thần số học ${root}.`,
      hi: astro
        ? `${astro.weekday.name.hi} और भाग्यांक ${astro.lifePathNumber} के संयोग से मूलांक ${root} (${oddCount} विषम : ${evenCount} सम) तैयार हुआ।`
        : `${oddCount} विषम व ${evenCount} सम अंकों के संतुलन के साथ मूलांक ${root} का शुभ सेट।`,
      es: astro
        ? `Anclado con ${astro.weekday.name.es} y tu Sendero de Vida ${astro.lifePathNumber}, armonizando en la raíz numerológica ${root}.`
        : `Combinación equilibrada de ${oddCount} impares y ${evenCount} pares hacia la raíz ${root}.`,
      en: astro
        ? `Anchored with ${astro.weekday.name.en} force (${astro.weekday.forceNumber}) and Life Path ${astro.lifePathNumber}, harmonizing to root ${root}.`
        : `Balanced with ${oddCount} odd and ${evenCount} even digits converging to numerology root ${root}.`,
    });
  }

  return t(lang, {
    th: `ผลรวมชุดเลขเท่ากับ ${sumTotal} (อัตราคี่ ${oddCount} : คู่ ${evenCount}) รหัสสมดุล ${root}${
      astro ? ` ผสานเลขประจำตัวจากวันเกิด (${astro.lifePathNumber})` : ''
    }`,
    ja: `合計値 ${sumTotal}（奇数 ${oddCount}：偶数 ${evenCount}）、数秘ルート ${root}。${
      astro ? `誕生数 ${astro.lifePathNumber} と曜日力を調和させました。` : '全体の高低バランスを整えた組み合わせです。'
    }`,
    ko: `총합 ${sumTotal} (홀수 ${oddCount} : 짝수 ${evenCount}), 수비 루트 ${root}. ${
      astro ? `생년월일 수비(${astro.lifePathNumber})와 요일 기운이 반영되었습니다.` : '고저 균형을 고려한 조합입니다.'
    }`,
    zh: `總和 ${sumTotal}（奇數 ${oddCount}：偶數 ${evenCount}），靈數根值 ${root}。${
      astro ? `已融入你的生命靈數 ${astro.lifePathNumber} 與出生守護數。` : '兼顧大小區間平衡的幸運組合。'
    }`,
    vi: `Tổng bộ số ${sumTotal} (${oddCount} lẻ : ${evenCount} chẵn), số gốc ${root}.${
      astro ? ` Đã lồng ghép Con số chủ đạo ${astro.lifePathNumber} theo ngày sinh của bạn.` : ' Phân bổ hài hòa giữa dải số cao và thấp.'
    }`,
    hi: `कुल योग ${sumTotal} (${oddCount} विषम : ${evenCount} सम), मूलांक ${root}।${
      astro ? ` इसमें आपका भाग्यांक ${astro.lifePathNumber} भी समाहित है।` : ' उच्च व निम्न अंकों का संतुलित संयोजन।'
    }`,
    es: `Suma total ${sumTotal} (${oddCount} impares / ${evenCount} pares), raíz numerológica ${root}.${
      astro ? ` Armonizado con tu Sendero de Vida ${astro.lifePathNumber}.` : ' Selección equilibrada entre números bajos y altos.'
    }`,
    en: `Set sum ${sumTotal} (${oddCount} odd / ${evenCount} even), numerology root ${root}.${
      astro ? ` Anchored with your Life Path ${astro.lifePathNumber} and ${astro.weekday.name.en} force.` : ''
    }`,
  });
}

function generateLotterySet(
  region: LotteryRegion,
  useDob: boolean,
  dob: string,
  seededNumbers: string[]
): LotteryResult {
  const meta = REGION_META[region];
  const astro = useDob ? computeDobAstrology(dob) : null;
  const seedNums = seededNumbers
    .map((s) => parseInt(s, 10))
    .filter((n) => !Number.isNaN(n));

  if (meta.isSixDigit) {
    const digits: number[] = [];
    const anchorDigit = astro ? astro.lifePathNumber % 10 : Math.floor(Math.random() * 10);
    const weekdayDigit = astro ? astro.weekday.forceNumber % 10 : Math.floor(Math.random() * 10);
    const dreamDigit = seedNums.length > 0 ? seedNums[0] % 10 : Math.floor(Math.random() * 10);

    digits.push(
      Math.floor(Math.random() * 10),
      weekdayDigit,
      Math.floor(Math.random() * 10),
      dreamDigit,
      Math.floor(Math.random() * 10),
      anchorDigit
    );

    const sixDigit = digits.join('');
    const frontThree = sixDigit.slice(0, 3);
    const backThree = sixDigit.slice(3, 6);
    const backTwo = sixDigit.slice(4, 6);
    const sumTotal = digits.reduce((a, b) => a + b, 0);
    const oddCount = digits.filter((d) => d % 2 === 1).length;
    const root = ((sumTotal - 1) % 9) + 1;

    return {
      region,
      mainNumbers: digits.map(String),
      bonusNumbers: [frontThree, backThree, backTwo],
      sumTotal,
      oddCount,
      evenCount: 6 - oddCount,
      numerologyRoot: root,
      usedDob: Boolean(astro),
    };
  }

  // Ball-draw formats (Powerball 5+1, 1..43, 1..45, 1..49, 1..56)
  const maxNum = meta.maxNum;
  const pickCount = meta.pickCount ?? 6;
  const bonusMax = meta.bonusMax ?? maxNum;
  const pool = new Set<number>();

  if (astro) {
    const lpCandidate = Math.max(1, Math.min(maxNum, astro.lifePathNumber));
    pool.add(lpCandidate);
    const forceCandidate = Math.max(1, Math.min(maxNum, astro.weekday.forceNumber));
    pool.add(forceCandidate);
  }
  for (const s of seedNums) {
    if (s >= 1 && s <= maxNum && pool.size < Math.min(3, pickCount)) {
      pool.add(s);
    }
  }

  let attempts = 0;
  while (pool.size < pickCount && attempts < 250) {
    attempts++;
    const candidate = 1 + Math.floor(Math.random() * maxNum);
    pool.add(candidate);
  }

  const sorted = Array.from(pool).sort((a, b) => a - b);
  let bonus = 1 + Math.floor(Math.random() * bonusMax);
  if (!meta.bonusMax) {
    while (pool.has(bonus)) {
      bonus = 1 + (bonus % bonusMax);
    }
  }

  const sumTotal = sorted.reduce((a, b) => a + b, 0);
  const oddCount = sorted.filter((n) => n % 2 === 1).length;
  const evenCount = pickCount - oddCount;
  const root = ((sumTotal - 1) % 9) + 1;

  return {
    region,
    mainNumbers: sorted.map((n) => String(n).padStart(2, '0')),
    bonusNumbers: [String(bonus).padStart(2, '0')],
    sumTotal,
    oddCount,
    evenCount,
    numerologyRoot: root,
    usedDob: Boolean(astro),
  };
}

export const LotteryPortal: React.FC<LotteryPortalProps> = ({
  lang,
  profile,
  seededNumbers,
  onSaveReading,
  onConsumeDeepPass,
  onOpenPasses,
  onJourneyCapture,
}) => {
  const copy = UI_COPY[lang];
  const [manualRegion, setManualRegion] = useState<LotteryRegion | null>(() => readManualLotteryRegion());
  const [region, setRegion] = useState<LotteryRegion>(
    () => readManualLotteryRegion() ?? defaultRegionForLang(lang)
  );
  const [useDob, setUseDob] = useState(Boolean(profile.dob));
  const [useDreamSeed, setUseDreamSeed] = useState(seededNumbers.length > 0);
  const [result, setResult] = useState<LotteryResult>(() =>
    generateLotterySet(
      readManualLotteryRegion() ?? defaultRegionForLang(lang),
      Boolean(profile.dob),
      profile.dob,
      seededNumbers
    )
  );
  const [isRolling, setIsRolling] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [isStageFocused, setIsStageFocused] = useState(false);
  const [revealNonce, setRevealNonce] = useState(0);
  const [ticketShareUrl, setTicketShareUrl] = useState<string | null>(null);
  const [lotteryPrompt, setLotteryPrompt] = useState('');
  const prevLangRef = useRef<Language>(lang);

  const marketPresets = useMemo<ChamberPromptPreset[]>(
    () =>
      REGION_ORDER.map((r) => ({
        id: r,
        label: `${REGION_META[r].emblem} ${REGION_META[r].label[lang]}`,
        hint: REGION_META[r].formatNote[lang],
        dotHex: '#C9A25E',
      })),
    [lang]
  );

  // Language and lottery market are independent:
  // Only soft-default to the closest matching market when the user has NOT manually picked one.
  // If they manually chose a market, preserve it and re-localize labels/rationale/TTS automatically.
  useEffect(() => {
    if (prevLangRef.current === lang) return;
    prevLangRef.current = lang;

    stopSpeaking();
    setIsSpeaking(false);

    if (manualRegion === null) {
      const nextRegion = defaultRegionForLang(lang);
      setRegion(nextRegion);
      setResult(
        generateLotterySet(
          nextRegion,
          useDob,
          profile.dob,
          useDreamSeed ? seededNumbers : []
        )
      );
    }
  }, [lang, manualRegion, profile.dob, seededNumbers, useDob, useDreamSeed]);

  const rollNumbers = (nextRegion = region, nextDob = useDob, nextDream = useDreamSeed) => {
    stopSpeaking();
    setIsSpeaking(false);
    playSanctuaryTone('chime', profile.soundFx);
    setIsRolling(true);
    setIsSaved(false);
    setIsDeepUnlocked(false);

    window.setTimeout(() => {
      const next = generateLotterySet(
        nextRegion,
        nextDob,
        profile.dob,
        nextDream ? seededNumbers : []
      );
      setResult(next);
      setIsRolling(false);
      setIsStageFocused(true);
      setRevealNonce((n) => n + 1);
      onJourneyCapture?.({
        marketLabel: REGION_META[next.region].label[lang],
        numbers: next.mainNumbers,
        bonusNumbers: next.bonusNumbers,
        rationale: buildLotteryRationale(next, lang, profile.dob),
      });
    }, 220);
  };

  const handleSelectRegion = (nextRegion: LotteryRegion) => {
    setManualRegion(nextRegion);
    saveManualLotteryRegion(nextRegion);
    setRegion(nextRegion);
    rollNumbers(nextRegion, useDob, useDreamSeed);
  };

  useEffect(() => {
    if (seededNumbers.length > 0) {
      setUseDreamSeed(true);
      setResult(generateLotterySet(region, useDob, profile.dob, seededNumbers));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seededNumbers]);

  useEffect(() => {
    return subscribeSpeechSync((sync) => {
      if (!sync.active) {
        setIsSpeaking(false);
      }
    });
  }, []);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const isSixDigit = Boolean(REGION_META[result.region].isSixDigit);

  const rationale = useMemo(
    () => buildLotteryRationale(result, lang, profile.dob),
    [result, lang, profile.dob]
  );

  // Strictly localized TTS narration in the active language while referencing the official market naturally
  const spokenText = useMemo(() => {
    const marketSpoken = REGION_META[result.region].spokenName[lang];
    const numbersPhrase = isSixDigit
      ? t(lang, {
          th: `เลข 6 ตัว ${result.mainNumbers.join(' ')}, เลขท้าย 2 ตัว ${result.bonusNumbers[2]}`,
          ja: `6桁番号 ${result.mainNumbers.join(' ')}、下2桁 ${result.bonusNumbers[2]}`,
          ko: `6자리 번호 ${result.mainNumbers.join(' ')}, 끝 2자리 ${result.bonusNumbers[2]}`,
          zh: `六碼號碼 ${result.mainNumbers.join(' ')}，後二碼 ${result.bonusNumbers[2]}`,
          vi: `Bộ 6 số ${result.mainNumbers.join(' ')}, hai số cuối ${result.bonusNumbers[2]}`,
          hi: `छह अंक ${result.mainNumbers.join(' ')}, अंतिम दो अंक ${result.bonusNumbers[2]}`,
          es: `Número de seis cifras ${result.mainNumbers.join(' ')}, últimas dos cifras ${result.bonusNumbers[2]}`,
          en: `Six-digit set ${result.mainNumbers.join(' ')}, last two digits ${result.bonusNumbers[2]}`,
        })
      : t(lang, {
          th: `ชุดเลขหลัก ${result.mainNumbers.join(', ')} และเลขโบนัส ${result.bonusNumbers[0]}`,
          ja: `本数字 ${result.mainNumbers.join('、')}、ボーナス数字 ${result.bonusNumbers[0]}`,
          ko: `본번호 ${result.mainNumbers.join(', ')}, 보너스 번호 ${result.bonusNumbers[0]}`,
          zh: `主號碼 ${result.mainNumbers.join('、')}，特別號 ${result.bonusNumbers[0]}`,
          vi: `Các số chính ${result.mainNumbers.join(', ')} và số đặc biệt ${result.bonusNumbers[0]}`,
          hi: `मुख्य अंक ${result.mainNumbers.join(', ')} और बोनस अंक ${result.bonusNumbers[0]}`,
          es: `Números principales ${result.mainNumbers.join(', ')} y bola extra ${result.bonusNumbers[0]}`,
          en: `Main numbers ${result.mainNumbers.join(', ')}, plus bonus ball ${result.bonusNumbers[0]}`,
        });

    return `${marketSpoken}. ${numbersPhrase}. ${rationale}`;
  }, [result, lang, isSixDigit, rationale]);

  const handleOpenTicketShare = () => {
    try {
      const dataUrl = renderLotteryTicketCard({
        marketLabel: REGION_META[result.region].label[lang],
        mainNumbers: result.mainNumbers,
        bonusNumbers: result.bonusNumbers,
        isSixDigit,
        sumTotal: result.sumTotal,
        oddCount: result.oddCount,
        evenCount: result.evenCount,
        numerologyRoot: result.numerologyRoot,
        rationale,
        lang,
        dob: useDob && profile.dob ? profile.dob : undefined,
      });
      setTicketShareUrl(dataUrl);
    } catch {
      // Canvas unavailable
    }
  };

  const handleDownloadTicket = () => {
    if (!ticketShareUrl) return;
    const link = document.createElement('a');
    link.href = ticketShareUrl;
    link.download = `karmakura-lucky-ticket-${result.region}.png`;
    link.click();
  };

  const handleShareTicketStory = async () => {
    if (!ticketShareUrl) return;
    try {
      const res = await fetch(ticketShareUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-lucky-ticket-${result.region}.png`, {
        type: 'image/png',
      });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: REGION_META[result.region].label[lang],
          text: isSixDigit
            ? result.mainNumbers.join('')
            : [...result.mainNumbers, `+${result.bonusNumbers[0]}`].join(' · '),
          files: [file],
        });
        return;
      }
    } catch {
      // Fall through to PNG download
    }
    handleDownloadTicket();
  };

  return (
    <>
    <SpellPuffStage
      portalId="lottery"
      lang={lang}
      isCollapsed={isStageFocused}
      breadcrumbText={`${REGION_META[result.region].label[lang]}${
        useDob && profile.dob ? ` · ${profile.dob}` : ''
      }`}
      onExpand={() => setIsStageFocused(false)}
      extraBreadcrumbActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleOpenTicketShare}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-full border border-[#B88A3B]/45 bg-[#FBF8F1]/95 dark:bg-[#151826]/95 text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] transition-colors whitespace-nowrap min-h-[40px]"
          >
            <Share2 className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
            <span className="hidden sm:inline">
              {t(lang, {
                th: 'ตั๋วแชร์',
                ja: 'チケット',
                ko: '티켓 공유',
                zh: '分享票券',
                vi: 'Chia sẻ vé',
                hi: 'टिकट शेयर',
                es: 'Boleto',
                en: 'Ticket',
              })}
            </span>
          </button>
          <button
            type="button"
            onClick={() => rollNumbers()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] dark:hover:bg-[#D4B46A] transition-colors whitespace-nowrap min-h-[40px]"
          >
            <Dices className="w-3.5 h-3.5" />
            <span>
              {t(lang, {
                th: 'สุ่มเลขใหม่',
                ja: '再生成',
                ko: '다시 뽑기',
                zh: '重新生成',
                vi: 'Tạo lại',
                hi: 'पुनः बनाएँ',
                es: 'Generar',
                en: 'Roll Again',
              })}
            </span>
          </button>
        </div>
      }
      setupContent={
        <div>
          <PortalHeroBanner
            portal="lottery"
            lang={lang}
            profile={profile}
            imageSrc={lotteryBannerDarkImg}
          />
          <div className="space-y-3 pb-4 border-b border-white/[0.08]">
            <ChamberPromptBar
              lang={lang}
              heading={t(lang, {
                th: 'เลือกตลาดเลขมงคลหรือพิมพ์เลขนำโชคในใจ',
                ja: '市場を選ぶか、気になる数字を入力してください',
                ko: '원하는 추첨 시장을 고르거나 행운 숫자를 적어보세요',
                zh: '選擇彩券市場或輸入你心中的幸運關鍵詞',
                vi: 'Chọn kỳ quay hoặc nhập con số bạn đang nghĩ đến',
                hi: 'लॉटरी बाज़ार चुनें या अपने मन के अंक लिखें',
                es: 'Elige un sorteo o escribe tu intención numérica',
                en: 'Which draw market or lucky seed calls to you?',
              })}
              presets={marketPresets}
              activePresetId={region}
              value={lotteryPrompt}
              onValueChange={setLotteryPrompt}
              disabled={isRolling}
              onSelectPreset={(preset) => {
                handleSelectRegion(preset.id as LotteryRegion);
              }}
              onSubmitText={(text) => {
                setLotteryPrompt(text);
                const q = text.toLowerCase();
                const matchedMarket = REGION_ORDER.find(
                  (r) =>
                    REGION_META[r].label[lang].toLowerCase().includes(q) ||
                    REGION_META[r].label.en.toLowerCase().includes(q) ||
                    REGION_META[r].spokenName[lang].toLowerCase().includes(q)
                );
                if (matchedMarket) {
                  handleSelectRegion(matchedMarket);
                } else {
                  rollNumbers(region, useDob, useDreamSeed);
                }
              }}
            />

            {/* Harmonic Seed Toggles & Primary Draw Action */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {profile.dob && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = !useDob;
                      setUseDob(next);
                      rollNumbers(region, next, useDreamSeed);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                      useDob
                        ? 'border-[#C9A25E]/55 bg-[#C9A25E]/16 text-[#F5DFA9]'
                        : 'border-white/[0.10] bg-[#16120F]/80 text-[#A39D90]'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="font-mono-tabular">{profile.dob}</span>
                  </button>
                )}

                {seededNumbers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = !useDreamSeed;
                      setUseDreamSeed(next);
                      rollNumbers(region, useDob, next);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                      useDreamSeed
                        ? 'border-[#C9A25E]/55 bg-[#C9A25E]/16 text-[#F5DFA9]'
                        : 'border-white/[0.10] bg-[#16120F]/80 text-[#A39D90]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span className="font-mono-tabular">{seededNumbers.slice(0, 3).join('·')}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => rollNumbers()}
                className="inline-flex items-center gap-1.5 px-4 h-10 text-xs font-semibold rounded-xl bg-[#C9A25E] text-[#12100E] hover:bg-[#D5B16E] transition-colors whitespace-nowrap shrink-0"
              >
                <Dices className="w-4 h-4" />
                <span>
                  {t(lang, {
                    th: 'สุ่มเลข',
                    ja: '生成',
                    ko: '생성',
                    zh: '生成',
                    vi: 'Tạo số',
                    hi: 'अंक बनाएँ',
                    es: 'Generar',
                    en: 'Draw Numbers',
                  })}
                </span>
              </button>
            </div>
          </div>
        </div>
      }
      stageContent={
        isStageFocused ? (
          <ChamberRevealStage
            revealKey={`lottery-${result.region}-${result.mainNumbers.join('')}-${revealNonce}`}
            variant="lottery"
            accentHex="#6366F1"
            lang={lang}
            heroVisual={
              <div className="flex flex-col items-center justify-center gap-4 px-3">
                <div className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#818CF8]">
                  {REGION_META[result.region].label[lang]}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                  {result.mainNumbers.map((num, idx) => (
                    <motion.div
                      key={`${num}-${idx}-${revealNonce}`}
                      initial={{ opacity: 0, scale: 0.25, y: 24 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 22,
                        delay: idx * 0.11,
                      }}
                      className={`font-mono-tabular font-bold flex items-center justify-center shadow-lg ${
                        isSixDigit
                          ? 'w-12 h-14 sm:w-14 sm:h-16 rounded-xl text-2xl bg-[#11152B] border border-[#818CF8]/60 text-[#FFF5DD]'
                          : 'w-13 h-13 sm:w-15 sm:h-15 rounded-full text-xl sm:text-2xl bg-gradient-to-br from-[#6366F1] to-[#3730A3] text-white border border-white/25'
                      }`}
                      style={{ boxShadow: '0 0 20px rgba(99,102,241,0.42)' }}
                    >
                      {num}
                    </motion.div>
                  ))}
                  {!isSixDigit && (
                    <motion.div
                      key={`bonus-${result.bonusNumbers[0]}-${revealNonce}`}
                      initial={{ opacity: 0, scale: 0.25, y: 24 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 20,
                        delay: result.mainNumbers.length * 0.11 + 0.08,
                      }}
                      className="w-13 h-13 sm:w-15 sm:h-15 rounded-full font-mono-tabular text-xl sm:text-2xl font-bold flex items-center justify-center bg-gradient-to-br from-[#E8C574] to-[#B88A3B] text-[#0E111D] border border-white/40"
                      style={{ boxShadow: '0 0 24px rgba(212,175,106,0.55)' }}
                    >
                      {result.bonusNumbers[0]}
                    </motion.div>
                  )}
                </div>
              </div>
            }
            dockedVisual={
              <div className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#6366F1]/40 bg-[#6366F1]/10 dark:bg-[#14172E]">
                {result.mainNumbers.map((num, idx) => (
                  <span
                    key={`pill-${num}-${idx}`}
                    className={`font-mono-tabular text-xs font-bold flex items-center justify-center ${
                      isSixDigit
                        ? 'w-7 h-7 rounded-md bg-[#11152B] text-[#FFF4D6] border border-[#818CF8]/45'
                        : 'w-7 h-7 rounded-full bg-[#4F46E5] text-white'
                    }`}
                  >
                    {num}
                  </span>
                ))}
                {!isSixDigit && (
                  <>
                    <span className="text-[11px] font-mono-tabular text-[#818CF8] px-0.5">+</span>
                    <span className="w-7 h-7 rounded-full font-mono-tabular text-xs font-bold flex items-center justify-center bg-[#D4AF6A] text-[#0E111D]">
                      {result.bonusNumbers[0]}
                    </span>
                  </>
                )}
              </div>
            }
            eyebrow={`${REGION_META[result.region].emblem} ${REGION_META[result.region].formatNote[lang]}`}
            title={REGION_META[result.region].label[lang]}
            subtitle={`Sum ${result.sumTotal} · ${result.oddCount}/${result.evenCount} Odd/Even · Root #${result.numerologyRoot}`}
            narrativeText={rationale}
            onSpeechChange={setIsSpeaking}
            footerActions={
              <>
                <button
                  type="button"
                  onClick={() => rollNumbers()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-[#4F46E5] dark:bg-[#D4AF6A] text-white dark:text-[#0E111D] hover:opacity-95 min-h-[38px] transition-opacity"
                >
                  <Dices className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t(lang, { th: 'สุ่มใหม่', ja: '再生成', ko: '다시 뽑기', zh: '重新生成', vi: 'Tạo lại', hi: 'पुनः', es: 'Generar', en: 'Roll Again' })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenTicketShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/10 text-[#6F511A] dark:text-[#F2D590] hover:bg-[#D4AF6A]/20 min-h-[38px] transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t(lang, { th: 'ตั๋ว 9:16', ja: 'チケット', ko: '티켓', zh: '分享票券', vi: 'Vé 9:16', hi: 'टिकट', es: 'Boleto', en: '9:16 Ticket' })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSaveReading({
                      portal: 'lottery',
                      title: REGION_META[result.region].label[lang],
                      summary: rationale,
                      numbers: isSixDigit
                        ? [result.mainNumbers.join(''), result.bonusNumbers[2]]
                        : [...result.mainNumbers, `+${result.bonusNumbers[0]}`],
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
              </>
            }
            drawerTitle={t(lang, {
              th: 'สถิติเลข & รายละเอียด',
              ja: '数字分析・詳細',
              ko: '번호 분석 · 상세',
              zh: '號碼分析與詳情',
              vi: 'Phân Tích & Chi Tiết',
              hi: 'अंक विश्लेषण व विवरण',
              es: 'Análisis y Detalles',
              en: 'Number Breakdown & Synthesis',
            })}
            drawerContent={
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 text-center">
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">Sum</div>
                    <div className="font-mono-tabular text-lg font-bold text-stone-900 dark:text-stone-50">{result.sumTotal}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 text-center">
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">Odd / Even</div>
                    <div className="font-mono-tabular text-lg font-bold text-stone-900 dark:text-stone-50">{result.oddCount}/{result.evenCount}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 text-center">
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">Root</div>
                    <div className="font-mono-tabular text-lg font-bold text-[#1E3A8A] dark:text-[#E5C878]">#{result.numerologyRoot}</div>
                  </div>
                </div>

                {isSixDigit && (
                  <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800">
                    <div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        {t(lang, { th: 'หน้า 3 ตัว', ja: '前3桁', ko: '앞 3자리', zh: '前3碼', vi: '3 Đầu', hi: 'प्रथम 3', es: 'Primeras 3', en: 'Front 3' })}
                      </div>
                      <div className="font-mono-tabular text-xl font-bold mt-0.5">{result.bonusNumbers[0]}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        {t(lang, { th: 'ท้าย 3 ตัว', ja: '下3桁', ko: '뒤 3자리', zh: '後3碼', vi: '3 Cuối', hi: 'अंतिम 3', es: 'Últimas 3', en: 'Back 3' })}
                      </div>
                      <div className="font-mono-tabular text-xl font-bold mt-0.5">{result.bonusNumbers[1]}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        {t(lang, { th: 'ท้าย 2 ตัว', ja: '下2桁', ko: '뒤 2자리', zh: '後2碼', vi: '2 Cuối', hi: 'अंतिम 2', es: 'Últimas 2', en: 'Last 2' })}
                      </div>
                      <div className="font-mono-tabular text-xl font-bold text-[#1E3A8A] dark:text-[#E5C878] mt-0.5">{result.bonusNumbers[2]}</div>
                    </div>
                  </div>
                )}

                {isDeepUnlocked && (
                  <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="text-xs font-semibold text-[#1E3A8A] dark:text-[#E5C878]">
                      {copy.deepInsightUnlocked}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      {buildDeepDobSynthesis(profile.dob, lang, REGION_META[result.region].label[lang])}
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
                      portal: 'lottery',
                      title: REGION_META[result.region].label[lang],
                      summary: rationale,
                      numbers: isSixDigit
                        ? [result.mainNumbers.join(''), result.bonusNumbers[2]]
                        : [...result.mainNumbers, `+${result.bonusNumbers[0]}`],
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
                  moduleId="lottery"
                  lang={lang}
                  readingTitle={REGION_META[result.region].label[lang]}
                  readingSummary={rationale}
                  readingHighlight={isSixDigit ? result.mainNumbers.join('') : result.mainNumbers.join('-')}
                  numbers={
                    isSixDigit
                      ? [result.mainNumbers.join(''), result.bonusNumbers[2]]
                      : [...result.mainNumbers, `+${result.bonusNumbers[0]}`]
                  }
                />
              </div>
            }
          />
        ) : (
        /* Main Number Showcase Card */
        <div
          className="p-6 sm:p-10 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 space-y-8"
        >
        <div className="space-y-1">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            {REGION_META[result.region].formatNote[lang]}
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-stone-900 dark:text-stone-50">
            {REGION_META[result.region].label[lang]}
          </h2>
        </div>

        {/* Number Balls / Digits Display */}
        <div
          className={`flex flex-wrap items-center gap-3 sm:gap-4 transition-opacity duration-200 ${
            isRolling ? 'opacity-30 scale-98' : 'opacity-100 scale-100'
          }`}
        >
          {result.mainNumbers.map((num, idx) => (
            <div
              key={`${num}-${idx}`}
              className={`font-mono-tabular font-semibold flex items-center justify-center border ${
                isSixDigit
                  ? 'w-14 h-16 sm:w-16 sm:h-20 rounded-xl text-2xl sm:text-3xl bg-[#F7F4EE] dark:bg-[#141311] border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-50'
                  : 'w-14 h-14 sm:w-16 sm:h-16 rounded-full text-xl sm:text-2xl bg-[#1E3A8A] dark:bg-[#C6A052] border-transparent text-white dark:text-[#121110]'
              }`}
            >
              {num}
            </div>
          ))}

          {!isSixDigit && (
            <>
              <span className="text-stone-400 text-lg font-mono-tabular px-1">+</span>
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full font-mono-tabular text-xl sm:text-2xl font-semibold flex items-center justify-center border-2 border-[#9A3412] dark:border-[#E5C878] text-[#9A3412] dark:text-[#E5C878]">
                {result.bonusNumbers[0]}
              </div>
            </>
          )}
        </div>

        {/* Six-Digit Sub-Breakdown (Thai GLO & Vietnam Xổ số: Front 3 / Back 3 / Last 2) */}
        {isSixDigit && (
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-stone-200 dark:border-stone-800 max-w-lg">
            <div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {t(lang, {
                  th: 'เลขหน้า 3 ตัว',
                  ja: '前3桁',
                  ko: '앞 3자리',
                  zh: '前3碼',
                  vi: '3 Số Đầu',
                  hi: 'प्रथम 3 अंक',
                  es: 'Primeras 3',
                  en: 'Front 3',
                })}
              </div>
              <div className="font-mono-tabular text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
                {result.bonusNumbers[0]}
              </div>
            </div>
            <div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {t(lang, {
                  th: 'เลขท้าย 3 ตัว',
                  ja: '下3桁',
                  ko: '뒤 3자리',
                  zh: '後3碼',
                  vi: '3 Số Cuối',
                  hi: 'अंतिम 3 अंक',
                  es: 'Últimas 3',
                  en: 'Back 3',
                })}
              </div>
              <div className="font-mono-tabular text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
                {result.bonusNumbers[1]}
              </div>
            </div>
            <div>
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {t(lang, {
                  th: 'เลขท้าย 2 ตัว',
                  ja: '下2桁',
                  ko: '뒤 2자리',
                  zh: '後2碼',
                  vi: '2 Số Cuối (Đề)',
                  hi: 'अंतिम 2 अंक',
                  es: 'Últimas 2',
                  en: 'Last 2',
                })}
              </div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#1E3A8A] dark:text-[#E5C878] mt-1">
                {result.bonusNumbers[2]}
              </div>
            </div>
          </div>
        )}

        {/* Clean Focused Square-Text Reading */}
        <div className="pt-2 text-sm leading-relaxed text-[#3A3E4E] dark:text-[#CFC8BC] max-w-prose">
          <TypewriterText
            key={`${result.region}-${result.mainNumbers.join('-')}-${lang}`}
            text={rationale}
            spokenText={spokenText}
            lang={lang}
            speedMs={32}
            autoSpeak={profile.voiceAutoRead}
            steadySlow
            onSpeechChange={setIsSpeaking}
          />
        </div>

        {isDeepUnlocked && (
          <div className="p-5 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
            <div className="text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
              {copy.deepInsightUnlocked}
            </div>
            <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
              {buildDeepDobSynthesis(profile.dob, lang, REGION_META[result.region].label[lang])}
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleOpenTicketShare}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-[#B88A3B]/45 bg-[#FDF9F0] dark:bg-[#1B1813] text-[#7A5413] dark:text-[#F0D08A] hover:border-[#B88A3B] transition-colors whitespace-nowrap min-h-[42px]"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>
              {t(lang, {
                th: 'สร้างตั๋วเลขมงคล 9:16',
                ja: '9:16 開運チケットを作成',
                ko: '9:16 행운 티켓 카드 만들기',
                zh: '產生 9:16 幸運票券分享卡',
                vi: 'Tạo thẻ vé số may mắn 9:16',
                hi: '9:16 शुभ टिकट कार्ड बनाएँ',
                es: 'Crear boleto 9:16 para compartir',
                en: 'Share 9:16 Fortune Ticket',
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
              speakText(spokenText, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
            }
          }}
          onSave={() => {
            onSaveReading({
              portal: 'lottery',
              title: REGION_META[result.region].label[lang],
              summary: rationale,
              numbers: isSixDigit
                ? [result.mainNumbers.join(''), result.bonusNumbers[2]]
                : [...result.mainNumbers, `+${result.bonusNumbers[0]}`],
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
          moduleId="lottery"
          lang={lang}
          readingTitle={REGION_META[result.region].label[lang]}
          readingSummary={rationale}
          readingHighlight={
            isSixDigit
              ? result.mainNumbers.join('')
              : result.mainNumbers.join('-')
          }
          numbers={
            isSixDigit
              ? [result.mainNumbers.join(''), result.bonusNumbers[2]]
              : [...result.mainNumbers, `+${result.bonusNumbers[0]}`]
          }
        />
        </div>
        )
      }
    />

    {ticketShareUrl && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Lucky Numbers Share Ticket"
        onClick={() => setTicketShareUrl(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm rounded-2xl bg-[#121522] border border-[#D4AF6A]/45 p-4 shadow-2xl space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#F6EFE2]">
              {t(lang, {
                th: 'ตั๋วเลขมงคลสำหรับแชร์ (9:16)',
                ja: 'シェア用 開運チケット（9:16）',
                ko: '공유용 행운 티켓 (9:16)',
                zh: '分享用幸運票券（9:16）',
                vi: 'Vé số chia sẻ (9:16)',
                hi: 'शेयर हेतु शुभ टिकट (9:16)',
                es: 'Boleto de la suerte (9:16)',
                en: 'Fortune Ticket (9:16)',
              })}
            </span>
            <button
              type="button"
              onClick={() => setTicketShareUrl(null)}
              aria-label="Close share ticket"
              className="p-1.5 rounded-lg text-[#B5AEA1] hover:bg-white/10 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#090B12] max-h-[65dvh] flex items-center justify-center">
            <img
              src={ticketShareUrl}
              alt={`${REGION_META[result.region].label[lang]} fortune ticket`}
              className="w-full h-auto max-h-[65dvh] object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadTicket}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10 min-h-[42px]"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'ดาวน์โหลด PNG',
                  ja: 'PNGを保存',
                  ko: 'PNG 저장',
                  zh: '下載 PNG',
                  vi: 'Tải PNG',
                  hi: 'PNG सहेजें',
                  es: 'Descargar',
                  en: 'Download PNG',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleShareTicketStory()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] min-h-[42px]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'แชร์สตอรี่',
                  ja: 'シェア',
                  ko: '공유하기',
                  zh: '分享限動',
                  vi: 'Chia sẻ',
                  hi: 'शेयर करें',
                  es: 'Compartir',
                  en: 'Share Story',
                })}
              </span>
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
