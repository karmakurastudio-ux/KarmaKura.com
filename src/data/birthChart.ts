import { LocalizedText } from '../types';
import { WESTERN_SIGNS, WesternSignInfo } from '../lib/astrology';

export type ElementKey = 'fire' | 'earth' | 'air' | 'water';

export type AspectType = 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition';

export interface ConstellationStar {
  id: string;
  /** Offset along the 30-degree sign arc in range [0.10 .. 0.90] */
  u: number;
  /** Radial offset across the constellation band in range [0.15 .. 0.85] */
  v: number;
  /** Visual brightness / magnitude weight 1..3 */
  mag: number;
  name?: string;
}

export interface ZodiacConstellationPattern {
  signId: string;
  element: ElementKey;
  stars: ConstellationStar[];
  edges: [number, number][];
  starClusterName: LocalizedText;
}

export interface NatalBody {
  id: string;
  symbol: string;
  name: LocalizedText;
  role: LocalizedText;
  longitude: number; // 0..360 ecliptic degrees
  signIndex: number; // 0..11
  sign: WesternSignInfo;
  degreeInSign: number; // 0..30
  house: number; // 1..12
  element: ElementKey;
  colorLight: string;
  colorDark: string;
  retrograde: boolean;
}

export interface NatalAspect {
  id: string;
  bodyA: string;
  bodyB: string;
  type: AspectType;
  symbol: string;
  angle: number;
  orb: number;
  harmony: 'harmonious' | 'dynamic' | 'fusion';
  label: LocalizedText;
  meaning: LocalizedText;
}

export interface BirthChartData {
  dob: string;
  birthTime: string;
  ascendantLongitude: number;
  ascendantSign: WesternSignInfo;
  midheavenLongitude: number;
  bodies: NatalBody[];
  aspects: NatalAspect[];
  elements: Record<ElementKey, number>;
  dominantElement: ElementKey;
}

const SIGN_ELEMENTS: ElementKey[] = [
  'fire',  // aries
  'earth', // taurus
  'air',   // gemini
  'water', // cancer
  'fire',  // leo
  'earth', // virgo
  'air',   // libra
  'water', // scorpio
  'fire',  // sagittarius
  'earth', // capricorn
  'air',   // aquarius
  'water', // pisces
];

export const ELEMENT_LABELS: Record<ElementKey, LocalizedText> = {
  fire: { th: 'ไฟ', ja: '火', ko: '불', zh: '火象', vi: 'Lửa', hi: 'अग्नि', es: 'Fuego', en: 'Fire' },
  earth: { th: 'ดิน', ja: '地', ko: '흙', zh: '土象', vi: 'Đất', hi: 'पृथ्वी', es: 'Tierra', en: 'Earth' },
  air: { th: 'ลม', ja: '風', ko: '바람', zh: '風象', vi: 'Khí', hi: 'वायु', es: 'Aire', en: 'Air' },
  water: { th: 'น้ำ', ja: '水', ko: '물', zh: '水象', vi: 'Nước', hi: 'जल', es: 'Agua', en: 'Water' },
};

export const ZODIAC_CONSTELLATIONS: ZodiacConstellationPattern[] = [
  {
    signId: 'aries',
    element: 'fire',
    starClusterName: { th: 'กลุ่มดาวแกะ (Hamal)', ja: '牡羊座（ハマル）', ko: '양자리 성군 (하말)', zh: '白羊星群（婁宿三）', vi: 'Chòm sao Bạch Dương', hi: 'मेष नक्षत्र (हमाल)', es: 'Constelación de Aries', en: 'Aries · Hamal Arc' },
    stars: [
      { id: 'ari-0', u: 0.22, v: 0.62, mag: 3, name: 'Hamal' },
      { id: 'ari-1', u: 0.44, v: 0.48, mag: 2.3, name: 'Sheratan' },
      { id: 'ari-2', u: 0.58, v: 0.34, mag: 1.8, name: 'Mesarthim' },
      { id: 'ari-3', u: 0.78, v: 0.56, mag: 2.1, name: 'Botein' },
    ],
    edges: [[0, 1], [1, 2], [1, 3]],
  },
  {
    signId: 'taurus',
    element: 'earth',
    starClusterName: { th: 'กลุ่มดาววัว (Aldebaran)', ja: '牡牛座（アルデバラン）', ko: '황소자리 성군 (알데바란)', zh: '金牛星群（畢宿五）', vi: 'Chòm sao Kim Ngưu', hi: 'वृषभ नक्षत्र (रोहिणी)', es: 'Constelación de Tauro', en: 'Taurus · Hyades V' },
    stars: [
      { id: 'tau-0', u: 0.18, v: 0.74, mag: 2.4, name: 'Elnath' },
      { id: 'tau-1', u: 0.42, v: 0.56, mag: 3, name: 'Aldebaran' },
      { id: 'tau-2', u: 0.56, v: 0.34, mag: 1.9, name: 'Prima Hyadum' },
      { id: 'tau-3', u: 0.72, v: 0.52, mag: 2.1, name: 'Ain' },
      { id: 'tau-4', u: 0.84, v: 0.72, mag: 2.5, name: 'Pleiades' },
      { id: 'tau-5', u: 0.34, v: 0.28, mag: 1.7, name: 'Tianguan' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]],
  },
  {
    signId: 'gemini',
    element: 'air',
    starClusterName: { th: 'กลุ่มดาวคนคู่ (Castor & Pollux)', ja: '双子座（カストル＆ポルックス）', ko: '쌍둥이자리 (카스토르·폴룩스)', zh: '雙子星群（北河二・北河三）', vi: 'Chòm sao Song Tử', hi: 'मिथुन नक्षत्र (पुनर्वसु)', es: 'Constelación de Géminis', en: 'Gemini · Castor & Pollux' },
    stars: [
      { id: 'gem-0', u: 0.24, v: 0.76, mag: 2.8, name: 'Castor' },
      { id: 'gem-1', u: 0.44, v: 0.74, mag: 3, name: 'Pollux' },
      { id: 'gem-2', u: 0.28, v: 0.48, mag: 1.9, name: 'Mebsuta' },
      { id: 'gem-3', u: 0.52, v: 0.50, mag: 2.0, name: 'Wasat' },
      { id: 'gem-4', u: 0.34, v: 0.24, mag: 2.2, name: 'Tejat' },
      { id: 'gem-5', u: 0.72, v: 0.28, mag: 2.5, name: 'Alhena' },
    ],
    edges: [[0, 1], [0, 2], [2, 4], [1, 3], [3, 5], [2, 3]],
  },
  {
    signId: 'cancer',
    element: 'water',
    starClusterName: { th: 'กลุ่มดาวปู (Beehive)', ja: '蟹座（プレセペ）', ko: '게자리 성군 (프레세페)', zh: '巨蟹星群（鬼宿星團）', vi: 'Chòm sao Cự Giải', hi: 'कर्क नक्षत्र (पुष्य)', es: 'Constelación de Cáncer', en: 'Cancer · Praesepe' },
    stars: [
      { id: 'can-0', u: 0.50, v: 0.80, mag: 2.2, name: 'Iota' },
      { id: 'can-1', u: 0.48, v: 0.52, mag: 2.8, name: 'Asellus' },
      { id: 'can-2', u: 0.26, v: 0.28, mag: 2.3, name: 'Altarf' },
      { id: 'can-3', u: 0.76, v: 0.30, mag: 2.1, name: 'Acubens' },
    ],
    edges: [[0, 1], [1, 2], [1, 3]],
  },
  {
    signId: 'leo',
    element: 'fire',
    starClusterName: { th: 'กลุ่มดาวสิงโต (Regulus)', ja: '獅子座（レグルス）', ko: '사자자리 성군 (레굴루스)', zh: '獅子星群（軒轅十四）', vi: 'Chòm sao Sư Tử', hi: 'सिंह नक्षत्र (मघा)', es: 'Constelación de Leo', en: 'Leo · The Sickle' },
    stars: [
      { id: 'leo-0', u: 0.20, v: 0.64, mag: 2.0, name: 'Rasalas' },
      { id: 'leo-1', u: 0.32, v: 0.78, mag: 2.2, name: 'Algieba' },
      { id: 'leo-2', u: 0.46, v: 0.62, mag: 2.5, name: 'Adhafera' },
      { id: 'leo-3', u: 0.38, v: 0.36, mag: 3, name: 'Regulus' },
      { id: 'leo-4', u: 0.66, v: 0.54, mag: 2.1, name: 'Zosma' },
      { id: 'leo-5', u: 0.82, v: 0.34, mag: 2.7, name: 'Denebola' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [3, 5]],
  },
  {
    signId: 'virgo',
    element: 'earth',
    starClusterName: { th: 'กลุ่มดาวหญิงสาว (Spica)', ja: '乙女座（スピカ）', ko: '처녀자리 성군 (스피카)', zh: '處女星群（角宿一）', vi: 'Chòm sao Xử Nữ', hi: 'कन्या नक्षत्र (चित्रा)', es: 'Constelación de Virgo', en: 'Virgo · Spica Crown' },
    stars: [
      { id: 'vir-0', u: 0.20, v: 0.70, mag: 2.2, name: 'Vindemiatrix' },
      { id: 'vir-1', u: 0.40, v: 0.56, mag: 2.4, name: 'Porrima' },
      { id: 'vir-2', u: 0.62, v: 0.64, mag: 2.0, name: 'Auva' },
      { id: 'vir-3', u: 0.56, v: 0.30, mag: 3, name: 'Spica' },
      { id: 'vir-4', u: 0.82, v: 0.42, mag: 1.9, name: 'Heze' },
    ],
    edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]],
  },
  {
    signId: 'libra',
    element: 'air',
    starClusterName: { th: 'กลุ่มดาวคันชั่ง (Zubeneschamali)', ja: '天秤座（ズベン・エス・カマリ）', ko: '천칭자리 성군 (주벤)', zh: '天秤星群（氐宿）', vi: 'Chòm sao Thiên Bình', hi: 'तुला नक्षत्र (विशाखा)', es: 'Constelación de Libra', en: 'Libra · Scales' },
    stars: [
      { id: 'lib-0', u: 0.50, v: 0.78, mag: 2.7, name: 'Zubeneschamali' },
      { id: 'lib-1', u: 0.26, v: 0.50, mag: 2.6, name: 'Zubenelgenubi' },
      { id: 'lib-2', u: 0.74, v: 0.52, mag: 2.1, name: 'Zubenelhakrabi' },
      { id: 'lib-3', u: 0.38, v: 0.24, mag: 1.9, name: 'Brachium' },
      { id: 'lib-4', u: 0.68, v: 0.26, mag: 1.8, name: 'Zubenelakribi' },
    ],
    edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]],
  },
  {
    signId: 'scorpio',
    element: 'water',
    starClusterName: { th: 'กลุ่มดาวแมงป่อง (Antares)', ja: '蠍座（アンタレス）', ko: '전갈자리 성군 (안타레스)', zh: '天蠍星群（心宿二）', vi: 'Chòm sao Bọ Cạp', hi: 'वृश्चिक नक्षत्र (ज्येष्ठा)', es: 'Constelación de Escorpio', en: 'Scorpius · Antares Tail' },
    stars: [
      { id: 'sco-0', u: 0.20, v: 0.74, mag: 2.3, name: 'Graffias' },
      { id: 'sco-1', u: 0.28, v: 0.58, mag: 2.4, name: 'Dschubba' },
      { id: 'sco-2', u: 0.44, v: 0.56, mag: 3, name: 'Antares' },
      { id: 'sco-3', u: 0.58, v: 0.42, mag: 2.2, name: 'Larawag' },
      { id: 'sco-4', u: 0.72, v: 0.26, mag: 2.4, name: 'Sargas' },
      { id: 'sco-5', u: 0.84, v: 0.40, mag: 2.7, name: 'Shaula' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
  },
  {
    signId: 'sagittarius',
    element: 'fire',
    starClusterName: { th: 'กลุ่มดาวคนยิงธนู (Kaus Australis)', ja: '射手座（カウス・アウストラリス）', ko: '사수자리 성군 (카우스)', zh: '射手星群（南斗六星）', vi: 'Chòm sao Nhân Mã', hi: 'धनु नक्षत्र (मूला)', es: 'Constelación de Sagitario', en: 'Sagittarius · Teapot' },
    stars: [
      { id: 'sag-0', u: 0.22, v: 0.50, mag: 2.4, name: 'Alnasl' },
      { id: 'sag-1', u: 0.42, v: 0.72, mag: 2.3, name: 'Kaus Borealis' },
      { id: 'sag-2', u: 0.44, v: 0.34, mag: 2.8, name: 'Kaus Australis' },
      { id: 'sag-3', u: 0.68, v: 0.64, mag: 2.6, name: 'Nunki' },
      { id: 'sag-4', u: 0.72, v: 0.34, mag: 2.3, name: 'Ascella' },
      { id: 'sag-5', u: 0.86, v: 0.48, mag: 2.0, name: 'Kaus Media' },
    ],
    edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5]],
  },
  {
    signId: 'capricorn',
    element: 'earth',
    starClusterName: { th: 'กลุ่มดาวแพะทะเล (Deneb Algedi)', ja: '山羊座（デネブ・アルゲディ）', ko: '염소자리 성군 (데네브 알게디)', zh: '摩羯星群（壘壁陣）', vi: 'Chòm sao Ma Kết', hi: 'मकर नक्षत्र (श्रवण)', es: 'Constelación de Capricornio', en: 'Capricornus · Sea-Goat' },
    stars: [
      { id: 'cap-0', u: 0.18, v: 0.68, mag: 2.3, name: 'Algedi' },
      { id: 'cap-1', u: 0.48, v: 0.52, mag: 2.1, name: 'Dabih' },
      { id: 'cap-2', u: 0.82, v: 0.70, mag: 2.7, name: 'Deneb Algedi' },
      { id: 'cap-3', u: 0.66, v: 0.30, mag: 2.0, name: 'Nashira' },
      { id: 'cap-4', u: 0.36, v: 0.34, mag: 1.9, name: 'Alshat' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
  },
  {
    signId: 'aquarius',
    element: 'air',
    starClusterName: { th: 'กลุ่มดาวคนแบกหม้อน้ำ (Sadalsuud)', ja: '水瓶座（サダルスウド）', ko: '물병자리 성군 (사달수드)', zh: '水瓶星群（虛宿）', vi: 'Chòm sao Bảo Bình', hi: 'कुंभ नक्षत्र (शतभिषा)', es: 'Constelación de Acuario', en: 'Aquarius · Water Bearer' },
    stars: [
      { id: 'aqu-0', u: 0.22, v: 0.64, mag: 2.6, name: 'Sadalsuud' },
      { id: 'aqu-1', u: 0.44, v: 0.74, mag: 2.7, name: 'Sadalmelik' },
      { id: 'aqu-2', u: 0.58, v: 0.56, mag: 2.1, name: 'Sadachbia' },
      { id: 'aqu-3', u: 0.42, v: 0.38, mag: 2.0, name: 'Ancha' },
      { id: 'aqu-4', u: 0.70, v: 0.32, mag: 2.3, name: 'Skat' },
      { id: 'aqu-5', u: 0.84, v: 0.46, mag: 1.9, name: 'Albali' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5]],
  },
  {
    signId: 'pisces',
    element: 'water',
    starClusterName: { th: 'กลุ่มดาวปลาคู่ (Alrescha)', ja: '魚座（アルリシャ）', ko: '물고기자리 성군 (알레샤)', zh: '雙魚星群（外屏）', vi: 'Chòm sao Song Ngư', hi: 'मीन नक्षत्र (रेवती)', es: 'Constelación de Piscis', en: 'Pisces · Twin Cord' },
    stars: [
      { id: 'pis-0', u: 0.22, v: 0.72, mag: 2.2, name: 'Fumalsamakah' },
      { id: 'pis-1', u: 0.36, v: 0.52, mag: 2.0, name: 'Kullat Nunu' },
      { id: 'pis-2', u: 0.54, v: 0.28, mag: 2.6, name: 'Alrescha' },
      { id: 'pis-3', u: 0.70, v: 0.54, mag: 2.1, name: 'Revati' },
      { id: 'pis-4', u: 0.80, v: 0.76, mag: 2.3, name: 'Torcular' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
];

interface PlanetMeta {
  id: string;
  symbol: string;
  name: LocalizedText;
  role: LocalizedText;
  colorLight: string;
  colorDark: string;
}

const PLANET_META: PlanetMeta[] = [
  {
    id: 'sun',
    symbol: '☉',
    name: { th: 'อาทิตย์', ja: '太陽', ko: '태양', zh: '太陽', vi: 'Mặt Trời', hi: 'सूर्य', es: 'Sol', en: 'Sun' },
    role: {
      th: 'แก่นแท้ตัวตน พลังชีวิต และเป้าหมายที่คุณเปล่งประกาย',
      ja: '本質的な自己・生命力・人生で輝かせる軸',
      ko: '본질적 자아, 생명력, 삶의 중심 목적',
      zh: '核心自我、生命力與你最自然綻放光芒的方向',
      vi: 'Bản ngã cốt lõi, sinh lực và mục tiêu tỏa sáng',
      hi: 'मूल आत्म-तत्व, प्राणशक्ति और जीवन का प्रकाश',
      es: 'Identidad esencial, vitalidad y propósito central',
      en: 'Core identity, vitality, and the purpose where you naturally shine.',
    },
    colorLight: '#B45309',
    colorDark: '#F59E0B',
  },
  {
    id: 'moon',
    symbol: '☽',
    name: { th: 'จันทร์', ja: '月', ko: '달', zh: '月亮', vi: 'Mặt Trăng', hi: 'चंद्रमा', es: 'Luna', en: 'Moon' },
    role: {
      th: 'โลกอารมณ์ ความอบอุ่นใจ และวิธีที่คุณเยียวยาตัวเอง',
      ja: '感情の世界・安心感・心を癒やすリズム',
      ko: '감정 세계, 내면의 안정, 마음을 돌보는 방식',
      zh: '情感安全感、內在直覺與療癒心靈的節奏',
      vi: 'Thế giới cảm xúc, trực giác và cách bạn tự xoa dịu',
      hi: 'भावनात्मक जगत, मन की शांति और आंतरिक पोषण',
      es: 'Mundo emocional, refugio interior y ritmo de cuidado',
      en: 'Emotional sanctuary, intuition, and how your heart restores calm.',
    },
    colorLight: '#1E3A8A',
    colorDark: '#93C5FD',
  },
  {
    id: 'mercury',
    symbol: '☿',
    name: { th: 'พุธ', ja: '水星', ko: '수성', zh: '水星', vi: 'Sao Thủy', hi: 'बुध', es: 'Mercurio', en: 'Mercury' },
    role: {
      th: 'วิธีคิด การสื่อสาร การเรียนรู้ และการเชื่อมโยงไอเดีย',
      ja: '思考スタイル・言葉の力・学びと伝達',
      ko: '사고방식, 소통 스타일, 배움과 통찰',
      zh: '思維邏輯、表達風格與捕捉靈感的敏銳度',
      vi: 'Tư duy, phong cách giao tiếp và khả năng học hỏi',
      hi: 'बुद्धि, संवाद शैली, सीखने व निर्णय की स्पष्टता',
      es: 'Mente, palabra, aprendizaje y cómo conectas ideas',
      en: 'Mindset, voice, learning style, and how you bridge ideas.',
    },
    colorLight: '#0F766E',
    colorDark: '#5EEAD4',
  },
  {
    id: 'venus',
    symbol: '♀',
    name: { th: 'ศุกร์', ja: '金星', ko: '금성', zh: '金星', vi: 'Sao Kim', hi: 'शुक्र', es: 'Venus', en: 'Venus' },
    role: {
      th: 'ความรัก ความงาม เสน่ห์ และการดึงดูดความมั่งคั่ง',
      ja: '愛のかたち・美意識・豊かさを引き寄せる魅力',
      ko: '사랑의 언어, 미적 감각, 풍요와 매력',
      zh: '愛的語言、審美品味與吸引和諧豐盛的磁場',
      vi: 'Cách yêu, gu thẩm mỹ và sức hút thịnh vượng',
      hi: 'प्रेम, सौंदर्य, आकर्षण और समृद्धि का प्रवाह',
      es: 'Amor, belleza, armonía y magnetismo de abundancia',
      en: 'Love language, beauty, harmony, and what draws abundance.',
    },
    colorLight: '#BE185D',
    colorDark: '#F472B6',
  },
  {
    id: 'mars',
    symbol: '♂',
    name: { th: 'อังคาร', ja: '火星', ko: '화성', zh: '火星', vi: 'Sao Hỏa', hi: 'मंगल', es: 'Marte', en: 'Mars' },
    role: {
      th: 'ความกล้า แรงผลักดัน และการลงมือฝ่าอุปสรรค',
      ja: '行動力・情熱・壁を突破する勇気',
      ko: '추진력, 열정, 장애물을 돌파하는 용기',
      zh: '行動勇氣、內在熱情與突破阻礙的執行力',
      vi: 'Động lực hành động, bản lĩnh và sức bật vượt khó',
      hi: 'साहस, संकल्प, ऊर्जा और बाधा पार करने की शक्ति',
      es: 'Impulso, valentía, pasión y acción decidida',
      en: 'Courage, drive, passion, and how you move past obstacles.',
    },
    colorLight: '#B91C1C',
    colorDark: '#F87171',
  },
  {
    id: 'jupiter',
    symbol: '♃',
    name: { th: 'พฤหัสบดี', ja: '木星', ko: '목성', zh: '木星', vi: 'Sao Mộc', hi: 'बृहस्पति', es: 'Júpiter', en: 'Jupiter' },
    role: {
      th: 'โชคลาภ การขยายโอกาส ปัญญา และผู้ใหญ่เกื้อหนุน',
      ja: '幸運・拡大・知恵と良縁をもたらす星',
      ko: '행운, 확장, 지혜와 귀인의 조력',
      zh: '幸運契機、視野擴展、智慧與貴人助力',
      vi: 'May mắn, mở rộng cơ hội, trí tuệ và quý nhân',
      hi: 'सौभाग्य, विस्तार, गुरु-कृपा और उच्च विवेक',
      es: 'Expansión, buena fortuna, sabiduría y guía',
      en: 'Expansion, good fortune, wisdom, and generous mentors.',
    },
    colorLight: '#7C2D12',
    colorDark: '#FBBF24',
  },
  {
    id: 'saturn',
    symbol: '♄',
    name: { th: 'เสาร์', ja: '土星', ko: '토성', zh: '土星', vi: 'Sao Thổ', hi: 'शनि', es: 'Saturno', en: 'Saturn' },
    role: {
      th: 'วินัย โครงสร้างชีวิต และความสำเร็จมั่นคงระยะยาว',
      ja: '規律・基盤づくり・時間をかけて築く実力',
      ko: '책임감, 단단한 기반, 장기적 성취의 힘',
      zh: '自律結構、深厚根基與經得起時間考驗的成就',
      vi: 'Kỷ luật, nền tảng bền vững và thành quả đường dài',
      hi: 'अनुशासन, कर्म-आधार और स्थायी दीर्घकालिक सफलता',
      es: 'Disciplina, estructura y maestría duradera',
      en: 'Craft, discipline, structure, and enduring long-term mastery.',
    },
    colorLight: '#475569',
    colorDark: '#CBD5E1',
  },
  {
    id: 'uranus',
    symbol: '♅',
    name: { th: 'มฤตยู', ja: '天王星', ko: '천왕성', zh: '天王星', vi: 'Sao Thiên Vương', hi: 'अरुण (Uranus)', es: 'Urano', en: 'Uranus' },
    role: {
      th: 'ความคิดสร้างสรรค์นอกกรอบ อิสรภาพ และการเปลี่ยนผ่าน',
      ja: '独創性・自由な発想・刷新と目覚め',
      ko: '독창성, 자유로운 통찰, 혁신적 전환',
      zh: '原創靈感、獨立精神與破框而出的革新力',
      vi: 'Độc đáo, tự do sáng tạo và những bước ngoặt mới',
      hi: 'नवीनता, मौलिक सोच, स्वतंत्रता और जागृति',
      es: 'Originalidad, libertad y giros inspiradores',
      en: 'Originality, freedom, sudden insight, and fresh renewal.',
    },
    colorLight: '#0369A1',
    colorDark: '#38BDF8',
  },
  {
    id: 'neptune',
    symbol: '♆',
    name: { th: 'เกตุ/เนปจูน', ja: '海王星', ko: '해왕성', zh: '海王星', vi: 'Sao Hải Vương', hi: 'वरुण (Neptune)', es: 'Neptuno', en: 'Neptune' },
    role: {
      th: 'ความฝัน จินตนาการ สัญชาตญาณ และความเมตตาลึกซึ้ง',
      ja: '夢・直感・芸術的感性と深い慈しみ',
      ko: '꿈, 직관, 예술적 영감과 깊은 공감',
      zh: '夢境靈感、藝術想像力與溫柔無界的直覺',
      vi: 'Giấc mơ, trí tưởng tượng, trực giác và lòng từ bi',
      hi: 'स्वप्न, अंतर्ज्ञान, कलात्मक कल्पना और करुणा',
      es: 'Sueños, intuición poética, arte y compasión',
      en: 'Dreams, poetic intuition, artistic vision, and deep compassion.',
    },
    colorLight: '#4338CA',
    colorDark: '#A78BFA',
  },
];

const ASPECT_DEFINITIONS: {
  type: AspectType;
  symbol: string;
  angle: number;
  orb: number;
  harmony: 'harmonious' | 'dynamic' | 'fusion';
  label: LocalizedText;
  meaning: LocalizedText;
}[] = [
  {
    type: 'conjunction',
    symbol: '☌',
    angle: 0,
    orb: 8,
    harmony: 'fusion',
    label: { th: 'กุม (Conjunction)', ja: '合（コンジャンクション）', ko: '합 (Conjunction)', zh: '合相 (0°)', vi: 'Trùng Tụ (0°)', hi: 'युति (0°)', es: 'Conjunción (0°)', en: 'Conjunction (0°)' },
    meaning: {
      th: 'พลังสองดวงผสานเป็นจุดโฟกัสเดียว เพิ่มแรงส่งชัดเจน',
      ja: '二つの星の力が一点に重なり、強い集中力を生みます',
      ko: '두 행성의 에너지가 하나로 합쳐져 선명한 추진력을 냅니다',
      zh: '兩股星辰能量聚焦合一，放大你的核心天賦',
      vi: 'Hai nguồn năng lượng hòa làm một, khuếch đại điểm mạnh',
      hi: 'दोनों ग्रहों की ऊर्जा एक बिंदु पर मिलकर प्रबल एकाग्रता देती है',
      es: 'Ambas energías se funden en un foco claro y magnético',
      en: 'Both planetary forces merge into one focused, amplified strength.',
    },
  },
  {
    type: 'sextile',
    symbol: '⚹',
    angle: 60,
    orb: 5,
    harmony: 'harmonious',
    label: { th: 'โยคหน้า-หลัง (Sextile)', ja: '六分（セクスタイル）', ko: '육분각 (Sextile)', zh: '六分相 (60°)', vi: 'Lục Hợp (60°)', hi: 'षष्ठक योग (60°)', es: 'Sextil (60°)', en: 'Sextile (60°)' },
    meaning: {
      th: 'มุมเปิดโอกาสที่ลงมือเพียงเล็กน้อยก็เห็นผลงดงาม',
      ja: '小さな一歩が軽やかに実を結ぶ好機の角度です',
      ko: '작은 실천이 부드럽게 기회로 이어지는 조화 각도입니다',
      zh: '溫和順暢的機會相位，主動一步便容易收穫回報',
      vi: 'Góc mở cơ hội nhẹ nhàng; chỉ cần chủ động là thấy kết quả',
      hi: 'सहज अवसर का शुभ कोण; थोड़े प्रयास से सुंदर परिणाम मिलते हैं',
      es: 'Ángulo de oportunidad fluida que premia la iniciativa amable',
      en: 'An inviting window of opportunity that rewards gentle initiative.',
    },
  },
  {
    type: 'square',
    symbol: '□',
    angle: 90,
    orb: 6,
    harmony: 'dynamic',
    label: { th: 'ฉาก (Square)', ja: '矩（スクエア）', ko: '직각 (Square)', zh: '四分相 (90°)', vi: 'Vuông Góc (90°)', hi: 'केंद्र योग (90°)', es: 'Cuadratura (90°)', en: 'Square (90°)' },
    meaning: {
      th: 'แรงตึงเชิงสร้างสรรค์ที่ผลักดันให้คุณเติบโตและก้าวข้ามขีดจำกัด',
      ja: '成長の火花を生む角度。意識的な工夫で大きな突破力に',
      ko: '성장을 자극하는 역동적 각도. 균형을 잡으면 큰 돌파력이 됩니다',
      zh: '激發成長的動能相位，把張力轉化為具體行動便能突破',
      vi: 'Sức bật phát triển giúp bạn vượt giới hạn khi giữ bình tĩnh',
      hi: 'सृजनात्मक चुनौती का कोण जो आत्म-विकास और साहस को जगाता है',
      es: 'Tensión creativa que despierta acción y crecimiento real',
      en: 'Creative friction that sparks growth and practical breakthroughs.',
    },
  },
  {
    type: 'trine',
    symbol: '△',
    angle: 120,
    orb: 7,
    harmony: 'harmonious',
    label: { th: 'ตรีโกณ (Trine)', ja: '三分（トライン）', ko: '삼분각 (Trine)', zh: '三分相 (120°)', vi: 'Tam Hợp (120°)', hi: 'त्रिकोण योग (120°)', es: 'Trígono (120°)', en: 'Trine (120°)' },
    meaning: {
      th: 'กระแสธาตุเดียวกันที่หนุนนำอย่างราบรื่นเป็นพรสวรรค์ธรรมชาติ',
      ja: '同じ元素同士が響き合う、自然な才能と追い風の調和',
      ko: '같은 원소가 자연스럽게 어우러지는 타고난 행운과 재능의 흐름',
      zh: '同元素自然和諧共鳴，是你最省力的天賦順流',
      vi: 'Dòng chảy đồng điệu tự nhiên, nâng đỡ tài năng sẵn có',
      hi: 'समान तत्व का अत्यंत शुभ त्रिकोण जो स्वाभाविक प्रतिभा व प्रवाह देता है',
      es: 'Armonía natural del mismo elemento que fluye sin esfuerzo',
      en: 'Effortless elemental harmony supporting natural gifts and ease.',
    },
  },
  {
    type: 'opposition',
    symbol: '☍',
    angle: 180,
    orb: 7,
    harmony: 'dynamic',
    label: { th: 'เล็ง (Opposition)', ja: '衝（オポジション）', ko: '충 (Opposition)', zh: '對分相 (180°)', vi: 'Đối Đỉnh (180°)', hi: 'समसप्तक (180°)', es: 'Oposición (180°)', en: 'Opposition (180°)' },
    meaning: {
      th: 'กระจกสะท้อนสองขั้วที่ชวนคุณหาจุดสมดุลที่ลึกซึ้งยิ่งขึ้น',
      ja: '向かい合う二つの視点が、より深い調和と気づきを育みます',
      ko: '마주 보는 두 힘이 더 넓은 시야와 균형을 완성하도록 돕습니다',
      zh: '彼此映照的平衡課題，統合兩端視角將帶來成熟智慧',
      vi: 'Hai cực đối xứng giúp bạn nhìn rộng hơn và tìm điểm cân bằng',
      hi: 'दो विपरीत दिशाओं का संतुलन जो गहरी जागरूकता और पूर्णता देता है',
      es: 'Espejo de polaridades que invita a un equilibrio consciente',
      en: 'A balancing mirror inviting awareness and integration across polarities.',
    },
  },
];

function normDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function julianDaysSinceJ2000(dob: string, birthTime: string): number {
  const [yStr, mStr, dStr] = dob.split('-');
  const [hStr = '12', minStr = '0'] = birthTime.split(':');
  const year = Number(yStr) || 1994;
  const month = Number(mStr) || 5;
  const day = Number(dStr) || 14;
  const hour = Number(hStr) || 12;
  const minute = Number(minStr) || 0;

  const utcMs = Date.UTC(year, month - 1, day, hour, minute, 0);
  const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
  return (utcMs - j2000Ms) / 86400000;
}

/**
 * Computes an astronomically-grounded tropical natal chart for a given DOB & birth time.
 * If overrideSignId is supplied (user clicked another sign), shifts the Sun cleanly into that sign
 * while preserving the rest of the chart's celestial harmony.
 */
export function computeBirthChart(
  dob: string,
  birthTime: string = '12:00',
  overrideSignId?: string | null
): BirthChartData {
  const safeDob = /^\d{4}-\d{2}-\d{2}$/.test(dob) ? dob : '1994-05-14';
  const safeTime = /^\d{2}:\d{2}$/.test(birthTime) ? birthTime : '12:00';
  const d = julianDaysSinceJ2000(safeDob, safeTime);

  // Mean tropical longitudes with first-order equation of center (degrees)
  const sunMean = normDeg(280.460 + 0.9856474 * d);
  const sunAnomaly = (normDeg(357.528 + 0.9856003 * d) * Math.PI) / 180;
  let sunLon = normDeg(sunMean + 1.915 * Math.sin(sunAnomaly) + 0.02 * Math.sin(2 * sunAnomaly));

  // Align Sun smoothly if user manually selected another sign in HoroscopePortal
  if (overrideSignId) {
    const idx = WESTERN_SIGNS.findIndex((s) => s.id === overrideSignId);
    if (idx >= 0) {
      const degInCurrent = sunLon % 30;
      sunLon = normDeg(idx * 30 + degInCurrent);
    }
  }

  // Moon (27.321582-day tropical month + evection term)
  const moonMean = normDeg(218.316 + 13.176396 * d);
  const moonAnomaly = (normDeg(134.963 + 13.064993 * d) * Math.PI) / 180;
  const moonLon = normDeg(moonMean + 6.289 * Math.sin(moonAnomaly));

  // Mercury (geocentric elongation oscillating around Sun within ±24°)
  const mercCycle = ((normDeg(252.25 + 4.09233445 * d) - sunMean) * Math.PI) / 180;
  const mercuryLon = normDeg(sunLon + 22.5 * Math.sin(mercCycle));
  const mercuryRetro = Math.cos(mercCycle) < -0.62;

  // Venus (geocentric elongation oscillating around Sun within ±45°)
  const venusCycle = ((normDeg(181.98 + 1.60213034 * d) - sunMean) * Math.PI) / 180;
  const venusLon = normDeg(sunLon + 43.0 * Math.sin(venusCycle));
  const venusRetro = Math.cos(venusCycle) < -0.78;

  // Outer planets (heliocentric mean longitude + Earth parallax modulation)
  const marsM = normDeg(355.43 + 0.52403295 * d);
  const marsLon = normDeg(marsM + 10.69 * Math.sin((marsM * Math.PI) / 180) + 18 * Math.sin(((marsM - sunMean) * Math.PI) / 180));
  const marsRetro = Math.cos(((marsM - sunMean) * Math.PI) / 180) < -0.75;

  const jupM = normDeg(34.35 + 0.08309121 * d);
  const jupiterLon = normDeg(jupM + 5.55 * Math.sin((jupM * Math.PI) / 180) + 7 * Math.sin(((jupM - sunMean) * Math.PI) / 180));
  const jupiterRetro = Math.cos(((jupM - sunMean) * Math.PI) / 180) < -0.58;

  const satM = normDeg(50.08 + 0.03345965 * d);
  const saturnLon = normDeg(satM + 6.4 * Math.sin((satM * Math.PI) / 180) + 4.5 * Math.sin(((satM - sunMean) * Math.PI) / 180));
  const saturnRetro = Math.cos(((satM - sunMean) * Math.PI) / 180) < -0.55;

  const uraM = normDeg(314.05 + 0.01173129 * d);
  const uranusLon = normDeg(uraM + 5.3 * Math.sin((uraM * Math.PI) / 180));
  const uranusRetro = Math.cos(((uraM - sunMean) * Math.PI) / 180) < -0.5;

  const nepM = normDeg(304.35 + 0.00598106 * d);
  const neptuneLon = normDeg(nepM + 1.0 * Math.sin((nepM * Math.PI) / 180));
  const neptuneRetro = Math.cos(((nepM - sunMean) * Math.PI) / 180) < -0.48;

  // Ascendant from Local Sidereal Time approximation (sunrise = Sun on Ascendant)
  const [hStr = '12', minStr = '0'] = safeTime.split(':');
  const localHours = Number(hStr) + Number(minStr) / 60;
  const ascendantLongitude = normDeg(sunLon + (localHours - 6) * 15);
  const midheavenLongitude = normDeg(ascendantLongitude + 270);
  const ascSignIndex = Math.floor(ascendantLongitude / 30) % 12;

  const rawLongitudes: { id: string; lon: number; retro: boolean }[] = [
    { id: 'sun', lon: sunLon, retro: false },
    { id: 'moon', lon: moonLon, retro: false },
    { id: 'mercury', lon: mercuryLon, retro: mercuryRetro },
    { id: 'venus', lon: venusLon, retro: venusRetro },
    { id: 'mars', lon: marsLon, retro: marsRetro },
    { id: 'jupiter', lon: jupiterLon, retro: jupiterRetro },
    { id: 'saturn', lon: saturnLon, retro: saturnRetro },
    { id: 'uranus', lon: uranusLon, retro: uranusRetro },
    { id: 'neptune', lon: neptuneLon, retro: neptuneRetro },
  ];

  const elements: Record<ElementKey, number> = { fire: 0, earth: 0, air: 0, water: 0 };

  const bodies: NatalBody[] = rawLongitudes.map(({ id, lon, retro }) => {
    const meta = PLANET_META.find((p) => p.id === id)!;
    const signIndex = Math.floor(lon / 30) % 12;
    const degreeInSign = lon % 30;
    const house = (Math.floor(normDeg(lon - ascendantLongitude) / 30) % 12) + 1;
    const element = SIGN_ELEMENTS[signIndex];
    elements[element] += 1;

    return {
      id: meta.id,
      symbol: meta.symbol,
      name: meta.name,
      role: meta.role,
      longitude: lon,
      signIndex,
      sign: WESTERN_SIGNS[signIndex],
      degreeInSign,
      house,
      element,
      colorLight: meta.colorLight,
      colorDark: meta.colorDark,
      retrograde: retro,
    };
  });

  // Calculate major planetary aspects
  const aspects: NatalAspect[] = [];
  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) {
      const a = bodies[i];
      const b = bodies[j];
      let diff = Math.abs(a.longitude - b.longitude);
      if (diff > 180) diff = 360 - diff;

      for (const def of ASPECT_DEFINITIONS) {
        const orb = Math.abs(diff - def.angle);
        if (orb <= def.orb) {
          aspects.push({
            id: `${a.id}-${b.id}-${def.type}`,
            bodyA: a.id,
            bodyB: b.id,
            type: def.type,
            symbol: def.symbol,
            angle: def.angle,
            orb: Number(orb.toFixed(1)),
            harmony: def.harmony,
            label: def.label,
            meaning: def.meaning,
          });
          break;
        }
      }
    }
  }

  // Sort tightest aspects first so the chart stays clean and high-signal
  aspects.sort((a, b) => a.orb - b.orb);

  const dominantElement = (Object.entries(elements) as [ElementKey, number][]).sort(
    (a, b) => b[1] - a[1]
  )[0][0];

  return {
    dob: safeDob,
    birthTime: safeTime,
    ascendantLongitude,
    ascendantSign: WESTERN_SIGNS[ascSignIndex],
    midheavenLongitude,
    bodies,
    aspects: aspects.slice(0, 14),
    elements,
    dominantElement,
  };
}

export function formatDegMin(degInSign: number): string {
  const whole = Math.floor(degInSign);
  const mins = Math.floor((degInSign - whole) * 60);
  return `${String(whole).padStart(2, '0')}°${String(mins).padStart(2, '0')}'`;
}

export const HOUSE_MEANINGS: LocalizedText[] = [
  { th: 'เรือนที่ 1 · ตัวตนและภาพลักษณ์แรก', ja: '第1室・自己と第一印象', ko: '1하우스 · 자아와 첫인상', zh: '第1宮・自我與外在氣場', vi: 'Nhà 1 · Bản Sắc & Ấn Tượng Đầu', hi: 'प्रथम भाव · व्यक्तित्व व आत्मबल', es: 'Casa I · Identidad y Presencia', en: 'House I · Identity & Presence' },
  { th: 'เรือนที่ 2 · การเงินและคุณค่าในตน', ja: '第2室・財運と自己価値', ko: '2하우스 · 재물과 자기 가치', zh: '第2宮・財富資源與價值觀', vi: 'Nhà 2 · Tài Chính & Giá Trị', hi: 'द्वितीय भाव · धन व मूल्य', es: 'Casa II · Recursos y Valor', en: 'House II · Resources & Self-Worth' },
  { th: 'เรือนที่ 3 · การสื่อสารและการเรียนรู้', ja: '第3室・言葉と学び', ko: '3하우스 · 소통과 배움', zh: '第3宮・表達學習與日常交流', vi: 'Nhà 3 · Giao Tiếp & Học Hỏi', hi: 'तृतीय भाव · संवाद व साहस', es: 'Casa III · Voz y Aprendizaje', en: 'House III · Voice & Learning' },
  { th: 'เรือนที่ 4 · บ้าน ครอบครัว และรากฐานใจ', ja: '第4室・家庭と心の拠点', ko: '4하우스 · 가정과 내면의 뿌리', zh: '第4宮・家庭根基與心靈港灣', vi: 'Nhà 4 · Gia Đình & Chốn Bình Yên', hi: 'चतुर्थ भाव · गृह, माता व सुख', es: 'Casa IV · Hogar y Raíces', en: 'House IV · Home & Emotional Roots' },
  { th: 'เรือนที่ 5 · ความคิดสร้างสรรค์และความรัก', ja: '第5室・創造性とロマンス', ko: '5하우스 · 창의성과 연애', zh: '第5宮・創作火花與浪漫喜悅', vi: 'Nhà 5 · Sáng Tạo & Lãng Mạn', hi: 'पंचम भाव · सृजन, प्रेम व बुद्धि', es: 'Casa V · Creatividad y Romance', en: 'House V · Creativity & Romance' },
  { th: 'เรือนที่ 6 · สุขภาพ กิจวัตร และงานบริการ', ja: '第6室・日々の習慣と健康', ko: '6하우스 · 일상 습관과 건강', zh: '第6宮・日常節奏與身心保養', vi: 'Nhà 6 · Sức Khỏe & Nhịp Sống', hi: 'षष्ठ भाव · सेवा, दिनचर्या व स्वास्थ्य', es: 'Casa VI · Rutina y Bienestar', en: 'House VI · Craft & Wellbeing' },
  { th: 'เรือนที่ 7 · คู่ครองและพันธมิตร', ja: '第7室・パートナーシップ', ko: '7하우스 · 파트너십과 인연', zh: '第7宮・伴侶關係與合作聯盟', vi: 'Nhà 7 · Bạn Đời & Hợp Tác', hi: 'सप्तम भाव · जीवनसाथी व साझेदारी', es: 'Casa VII · Pareja y Alianzas', en: 'House VII · Partnership & Bonds' },
  { th: 'เรือนที่ 8 · การเปลี่ยนผ่านและพลังลึก', ja: '第8室・変容と深い絆', ko: '8하우스 · 변화와 깊은 유대', zh: '第8宮・深度蛻變與共享資源', vi: 'Nhà 8 · Chuyển Hóa & Gắn Kết Sâu', hi: 'अष्टम भाव · रूपांतरण व गूढ़ ज्ञान', es: 'Casa VIII · Transformación Profunda', en: 'House VIII · Renewal & Depth' },
  { th: 'เรือนที่ 9 · ปัญญา การเดินทาง และมุมมองกว้าง', ja: '第9室・探究・旅・広い視野', ko: '9하우스 · 지혜, 여행, 확장', zh: '第9宮・遠行視野與高階智慧', vi: 'Nhà 9 · Trí Tuệ & Chân Trời Mới', hi: 'नवम भाव · भाग्य, धर्म व उच्च ज्ञान', es: 'Casa IX · Sabiduría y Horizontes', en: 'House IX · Wisdom & Horizons' },
  { th: 'เรือนที่ 10 · อาชีพ เกียรติยศ และเป้าหมายสูงสุด', ja: '第10室・天職と社会的達成', ko: '10하우스 · 천직과 사회적 성취', zh: '第10宮・事業志業與社會成就', vi: 'Nhà 10 · Sự Nghiệp & Danh Tiếng', hi: 'दशम भाव · कर्म, करियर व प्रतिष्ठा', es: 'Casa X · Vocación y Logro', en: 'House X · Vocation & Legacy' },
  { th: 'เรือนที่ 11 · มิตรภาพ ชุมชน และความฝัน', ja: '第11室・仲間と未来の希望', ko: '11하우스 · 커뮤니티와 미래 비전', zh: '第11宮・同好社群與未來願景', vi: 'Nhà 11 · Cộng Đồng & Ước Mơ', hi: 'एकादश भाव · लाभ, मित्र व आकांक्षा', es: 'Casa XI · Comunidad y Visión', en: 'House XI · Community & Hopes' },
  { th: 'เรือนที่ 12 · จิตใต้สำนึก ความฝัน และการเยียวยา', ja: '第12室・潜在意識と静かな癒やし', ko: '12하우스 · 무의식과 영적 휴식', zh: '第12宮・潛意識夢境與靈性靜修', vi: 'Nhà 12 · Tiềm Thức & Chữa Lành', hi: 'द्वादश भाव · ध्यान, स्वप्न व मोक्ष', es: 'Casa XII · Sueños y Quietud', en: 'House XII · Subconscious & Stillness' },
];

export const HOUSE_GUIDANCE: LocalizedText[] = [
  {
    th: 'สะท้อนบุคลิกแรกพบ ความมั่นใจ และวิธีที่คุณก้าวออกไปเผชิญโลกด้วยตัวตนที่แท้จริง',
    ja: 'あなたの第一印象、自然な佇まい、新しい一歩を踏み出す力を映す領域です。',
    ko: '세상을 향한 첫인상, 본연의 당당함, 새로운 시작을 여는 힘을 비춥니다.',
    zh: '映照你的外在氣質、第一印象與展開新局面的勇氣起點。',
    vi: 'Phản ánh thần thái tự nhiên, ấn tượng ban đầu và cách bạn khởi đầu hành trình mới.',
    hi: 'यह भाव आपके स्वभाव, आत्म-विश्वास और जीवन की नई शुरुआत करने की शैली को दर्शाता है।',
    es: 'Refleja tu presencia natural, tu primera impresión y cómo inicias nuevos caminos.',
    en: 'Governs your natural presence, vitality, and how you step forward into new beginnings.',
  },
  {
    th: 'ดูแลเรื่องรายได้ การออม ความมั่นคงทางวัตถุ และความภาคภูมิใจในคุณค่าของตัวเอง',
    ja: '収入・蓄え・心地よい暮らしの基盤と、自分自身の価値観を育む領域です。',
    ko: '수입과 저축, 일상의 안정감, 스스로의 가치를 단단히 세우는 영역입니다.',
    zh: '掌管收入累積、物質安全感，以及你對自我價值的肯定。',
    vi: 'Quản lý thu nhập, tích lũy, sự an tâm vật chất và giá trị bản thân.',
    hi: 'यह भाव धन-संचय, संसाधन, स्थिरता और अपने आत्म-मूल्य की समझ का प्रतीक है।',
    es: 'Rige tus ingresos, tus ahorros, la estabilidad material y tu sentido de valía personal.',
    en: 'Shapes income flow, personal resources, material security, and quiet self-worth.',
  },
  {
    th: 'เชื่อมโยงความคิด คำพูด การเรียนรู้ทักษะใหม่ พี่น้อง และการเดินทางระยะใกล้',
    ja: '言葉・学び・身近な人との対話や、日常のひらめきが交差する領域です。',
    ko: '생각과 언어, 배움, 가까운 이웃·형제와의 소통과 반짝이는 아이디어를 담습니다.',
    zh: '主導思維表達、日常學習、手足鄰里互動與靈活的訊息往來。',
    vi: 'Kết nối tư duy, lời nói, học hỏi kỹ năng mới và những mối quan hệ gần gũi.',
    hi: 'यह संवाद, कौशल-विकास, लेखन, भाई-बहन और जिज्ञासा की ऊर्जा को संचालित करता है।',
    es: 'Conecta tu voz, curiosidad, aprendizaje cotidiano, escritura y lazos cercanos.',
    en: 'Illuminates communication, curiosity, writing, daily learning, and local ties.',
  },
  {
    th: 'เป็นรากฐานของบ้าน ครอบครัว ความทรงจำในวัยเด็ก และพื้นที่พักใจที่ปลอดภัยที่สุด',
    ja: '住まい・家族・心の拠りどころと、深い安心感を育てる根っこの領域です。',
    ko: '가정과 가족, 내면의 안식처, 흔들리지 않는 마음의 뿌리를 상징합니다.',
    zh: '代表家庭歸屬、原生滋養，以及讓你卸下防備的深層心靈港灣。',
    vi: 'Là cội rễ của gia đình, tổ ấm và chốn bình yên nuôi dưỡng trái tim bạn.',
    hi: 'यह घर, परिवार, भावनात्मक सुरक्षा और मन की गहरी शांति का आधार है।',
    es: 'Ancla tu hogar, tus raíces familiares, tu memoria afectiva y tu refugio interior.',
    en: 'Anchors home, family heritage, private sanctuary, and deep emotional security.',
  },
  {
    th: 'เปล่งประกายเรื่องความคิดสร้างสรรค์ ความรักที่อบอุ่น ความสุข และการแสดงออกอย่างอิสระ',
    ja: '創造性・ときめき・趣味や表現の喜びが自由に花開く領域です。',
    ko: '창조적 영감, 설레는 사랑, 순수한 기쁨과 자기표현이 빛나는 곳입니다.',
    zh: '綻放創作天賦、戀愛心動、生活樂趣與發自內心的真誠表達。',
    vi: 'Tỏa sáng với sức sáng tạo, tình yêu ngọt ngào, niềm vui và sự tự do thể hiện.',
    hi: 'यह रचनात्मकता, प्रेम, आनंद, कला और हृदय की सहज अभिव्यक्ति का स्थान है।',
    es: 'Enciende la creatividad, el romance, el juego y la expresión genuina del corazón.',
    en: 'Sparks creative joy, romance, artistic play, and wholehearted self-expression.',
  },
  {
    th: 'เกื้อหนุนระเบียบชีวิต สุขภาพกายใจ การดูแลตัวเอง และความประณีตในการทำงานประจำวัน',
    ja: '日々の習慣・心身の健やかさ・丁寧な仕事ぶりと奉仕の力を整える領域です。',
    ko: '건강한 루틴, 심신의 균형, 성실한 일솜씨와 일상의 질서를 다집니다.',
    zh: '守護每日作息、身心健康、專注工藝與踏實服務的節奏。',
    vi: 'Nuôi dưỡng thói quen lành mạnh, sức khỏe thân tâm và sự tận tụy mỗi ngày.',
    hi: 'यह स्वस्थ दिनचर्या, सेवाभाव, सूक्ष्म कौशल और दैनिक कार्य-संतुलन को दर्शाता है।',
    es: 'Sostiene tus hábitos diarios, el bienestar físico y el cuidado en tu oficio.',
    en: 'Guides daily rituals, physical wellbeing, mindful craft, and helpful service.',
  },
  {
    th: 'เปิดประตูสู่คู่ครอง พันธมิตรทางธุรกิจ ความเข้าใจซึ่งกันและกัน และสัญญาที่ยุติธรรม',
    ja: 'パートナーシップ・良縁・信頼で結ばれる協業と調和を映す領域です。',
    ko: '배우자·연인과의 깊은 동행, 공정한 약속, 신뢰받는 협업을 상징합니다.',
    zh: '對應親密伴侶、事業盟友、真誠契約與彼此成全的關係平衡。',
    vi: 'Mở lối cho tình duyên bền chặt, đối tác tin cậy và sự hài hòa đôi bên.',
    hi: 'यह जीवनसाथी, साझेदारी, आपसी समझ और संतुलित संबंधों का केंद्र है।',
    es: 'Gobierna la pareja, las alianzas duraderas, la diplomacia y los acuerdos justos.',
    en: 'Reflects committed partnerships, trusted allies, diplomacy, and mutual harmony.',
  },
  {
    th: 'พาให้เข้าใจการเปลี่ยนผ่านลึกซึ้ง การเยียวยาใจ การฟื้นพลัง และทรัพย์สินที่ดูแลร่วมกัน',
    ja: '深い絆・再生と変容・共有する豊かさと内面の強さを司る領域です。',
    ko: '깊은 치유와 재탄생, 공유 자산, 위기를 힘으로 바꾸는 내면의 저력입니다.',
    zh: '引領深層蛻變、心靈修復、共享資源與化逆境為力量的韌性。',
    vi: 'Dẫn dắt sự chuyển hóa sâu sắc, chữa lành nội tâm và nguồn lực sẻ chia.',
    hi: 'यह गहरे रूपांतरण, आंतरिक पुनर्नवीनीकरण, साझा संसाधन और गूढ़ अंतर्दृष्टि का भाव है।',
    es: 'Acompaña la transformación profunda, la sanación, la confianza y los recursos compartidos.',
    en: 'Holds deep transformation, renewal, shared trust, and resilient inner strength.',
  },
  {
    th: 'ขยายขอบฟ้าแห่งปัญญา การศึกษาขั้นสูง การเดินทางไกล และความหวังที่กว้างใหญ่',
    ja: '探究心・旅・広い視野と人生の哲学、希望ある未来を描く領域です。',
    ko: '더 넓은 배움, 먼 여행, 인생의 철학과 희망찬 비전을 열어주는 영역입니다.',
    zh: '拓展高階智慧、遠方旅程、寬廣格局與照亮前路的信念願景。',
    vi: 'Mở rộng chân trời tri thức, những chuyến đi xa và niềm tin lạc quan.',
    hi: 'यह उच्च ज्ञान, भाग्य, लंबी यात्रा, धर्म और विस्तृत जीवन-दृष्टि का प्रतीक है।',
    es: 'Expande la sabiduría, los viajes, el estudio superior y los horizontes de esperanza.',
    en: 'Expands higher learning, long journeys, guiding philosophy, and broad horizons.',
  },
  {
    th: 'ชี้ทิศทางอาชีพ ชื่อเสียง เกียรติยศ และผลงานอันทรงคุณค่าที่คุณสร้างไว้ให้โลก',
    ja: '天職・社会的信頼・長期的な達成とあなたが築く足跡を示す頂点です。',
    ko: '커리어와 소명, 사회적 신뢰, 세상에 남길 뜻깊은 성취의 정점입니다.',
    zh: '指向事業志業、公眾口碑、長遠榮耀與你留給世界的獨特價值。',
    vi: 'Định hướng sự nghiệp, uy tín xã hội và dấu ấn thành tựu bền vững.',
    hi: 'यह कर्मक्षेत्र, करियर, सामाजिक प्रतिष्ठा और जीवन की सर्वोच्च उपलब्धि का शिखर है।',
    es: 'Señala tu vocación, tu reputación pública y el legado que construyes con paciencia.',
    en: 'Marks your calling, public respect, career craft, and enduring contribution.',
  },
  {
    th: 'รวบรวมมิตรแท้ ชุมชนที่อบอุ่น เครือข่ายผู้เกื้อหนุน และความฝันในวันข้างหน้า',
    ja: '志を同じくする仲間・コミュニティ・未来への希望が集う領域です。',
    ko: '뜻이 통하는 벗, 따뜻한 공동체, 함께 꿈꾸는 미래의 비전이 모입니다.',
    zh: '匯聚志同道合的朋友、支持社群、貴人網絡與對未來的美好藍圖。',
    vi: 'Quy tụ bạn hiền, cộng đồng đồng điệu và những ước mơ chung hướng về tương lai.',
    hi: 'यह सच्चे मित्रों, सामुदायिक सहयोग, लाभ और भविष्य की आकांक्षाओं का स्थान है।',
    es: 'Reúne amistades afines, comunidad, redes solidarias y tus sueños de futuro.',
    en: 'Gathers kindred friends, supportive communities, networks, and future hopes.',
  },
  {
    th: 'เป็นที่พักของความฝัน สัญชาตญาณอันละเอียดอ่อน การปล่อยวาง และการฟื้นฟูจิตวิญญาณ',
    ja: '夢・静かな直感・手放しと深い癒やしが心を澄ませる聖域です。',
    ko: '꿈과 섬세한 직관, 내려놓음과 고요한 영혼의 회복이 이루어지는 안식처입니다.',
    zh: '安放夢境啟示、敏銳直覺、溫柔放下與深層靜養的心靈聖殿。',
    vi: 'Là khoảng lặng của giấc mơ, trực giác tinh tế, buông bỏ và hồi phục tâm hồn.',
    hi: 'यह ध्यान, स्वप्न-संकेत, करुणा, विश्राम और आध्यात्मिक शांति का पावन क्षेत्र है।',
    es: 'Resguarda los sueños, la intuición sutil, el descanso y la renovación espiritual.',
    en: 'Sanctuary of dreams, quiet intuition, gentle release, and restorative stillness.',
  },
];

export function getStarNodeGuidance(element: ElementKey, isPrincipal: boolean): LocalizedText {
  if (element === 'fire') {
    return isPrincipal
      ? {
          th: 'ดาวฤกษ์หลักธาตุไฟดวงนี้ส่งแสงแห่งความกล้าและแรงบันดาลใจ ช่วยจุดประกายให้คุณเชื่อมั่นในเส้นทางของตัวเอง',
          ja: '火の星座の主星が、迷いを照らす勇気と創造的な情熱を力強く後押しします。',
          ko: '불 원소 성좌의 핵심 별로, 흔들림 없는 용기와 창조적 열정을 북돋워 줍니다.',
          zh: '此火象主星散發自信與開創光輝，提醒你勇敢相信自己心中的願景。',
          vi: 'Ngôi sao chính nguyên tố Lửa này khơi dậy bản lĩnh, niềm tin và ngọn lửa sáng tạo.',
          hi: 'अग्नि तत्व का यह प्रमुख तारा साहस, आत्मविश्वास और नई रचनात्मक ऊर्जा को प्रज्वलित करता है।',
          es: 'Esta estrella principal de fuego irradia coraje, impulso creador y fe en tu camino.',
          en: 'A principal Fire-band star radiating courage, creative spark, and clear self-belief.',
        }
      : {
          th: 'ดาวบริวารธาตุไฟที่ช่วยเชื่อมจังหวะการลงมือทำอย่างสม่ำเสมอและอบอุ่น',
          ja: '火の星座を形づくる伴星として、行動力と温かな継続を支えます。',
          ko: '불의 성좌를 잇는 별빛으로, 꾸준한 실행력과 따뜻한 활력을 더해 줍니다.',
          zh: '連結火象星群的星點，為日常行動注入溫潤而持續的熱度。',
          vi: 'Điểm sao kết nối chòm sao Lửa, tiếp thêm nhịp hành động bền bỉ và ấm áp.',
          hi: 'अग्नि नक्षत्र की यह सहयोगी तारा-कड़ी स्थिर उत्साह और सकारात्मक गति प्रदान करती है।',
          es: 'Nodo estelar de fuego que enlaza iniciativa cálida con ritmo constante.',
          en: 'A guiding Fire-band node linking steady momentum with warm, sustained action.',
        };
  }
  if (element === 'earth') {
    return isPrincipal
      ? {
          th: 'ดาวฤกษ์หลักธาตุดินที่มอบความมั่นคง ความอุดมสมบูรณ์ และผลตอบแทนจากความเพียรระยะยาว',
          ja: '地の星座の主星が、揺るぎない土台と実りある豊かさを静かに支えます。',
          ko: '흙 원소 성좌의 주성으로, 단단한 기반과 꾸준한 결실의 풍요를 비춥니다.',
          zh: '此土象主星象徵穩健根基與長遠豐收，守護你一步一腳印的累積。',
          vi: 'Ngôi sao chính nguyên tố Đất mang lại sự vững chắc, đủ đầy và thành quả bền lâu.',
          hi: 'पृथ्वी तत्व का यह प्रमुख तारा स्थिरता, समृद्धि और धैर्यपूर्ण कर्म का ठोस फल देता है।',
          es: 'Estrella principal de tierra asociada con arraigo, abundancia y frutos duraderos.',
          en: 'A principal Earth-band star symbolizing steady grounding, craft, and lasting harvest.',
        }
      : {
          th: 'ดาวเชื่อมธาตุดินที่ส่งเสริมความละเอียดรอบคอบและการดูแลชีวิตประจำวันอย่างสงบ',
          ja: '地の星群を結ぶ光として、丁寧な手仕事と穏やかな安定を育みます。',
          ko: '흙의 성좌를 잇는 별로, 세심한 완성도와 평온한 일상을 지켜 줍니다.',
          zh: '連結土象星群的微光，滋養細心沉著與安心踏實的生活節奏。',
          vi: 'Ngôi sao nối kết chòm sao Đất, nâng đỡ sự tỉ mỉ và bình an trong từng việc nhỏ.',
          hi: 'पृथ्वी नक्षत्र का यह तारा बारीकियों की समझ और शांत व्यावहारिकता को पोषित करता है।',
          es: 'Nodo estelar de tierra que favorece el cuidado paciente y la serenidad práctica.',
          en: 'A quiet Earth-band star supporting thoughtful detail and calm everyday stability.',
        };
  }
  if (element === 'air') {
    return isPrincipal
      ? {
          th: 'ดาวฤกษ์หลักธาตุลมที่เปิดความกระจ่างทางความคิด บทสนทนาที่ดี และสายสัมพันธ์ที่ลงตัว',
          ja: '風の星座の主星が、澄んだ知性・心地よい対話・良縁の流れを導きます。',
          ko: '바람 원소 성좌의 주성으로, 명료한 통찰과 부드러운 소통·인연을 엽니다.',
          zh: '此風象主星帶來清澈思路、順暢溝通與志同道合的契機。',
          vi: 'Ngôi sao chính nguyên tố Khí mở ra tư duy sáng rõ, đối thoại êm đẹp và kết nối lành.',
          hi: 'वायु तत्व का यह प्रमुख तारा स्पष्ट बुद्धि, मधुर संवाद और शुभ सहयोग का मार्ग खोलता है।',
          es: 'Estrella principal de aire que aporta claridad mental, diálogo armónico y perspectiva.',
          en: 'A principal Air-band star bringing clear insight, graceful dialogue, and fresh perspective.',
        }
      : {
          th: 'ดาวเชื่อมธาตุลมที่ช่วยประสานมุมมองใหม่ๆ ให้คุณมองเห็นทางออกอย่างเบาสบาย',
          ja: '風の星群をつなぐ光として、柔軟な発想と軽やかな調和をもたらします。',
          ko: '바람의 성좌를 잇는 별빛으로, 유연한 시각과 산뜻한 해법을 건넵니다.',
          zh: '串聯風象星圖的節點，協助你用輕鬆開闊的視角看見新解方。',
          vi: 'Điểm sao của chòm sao Khí giúp bạn linh hoạt góc nhìn và tìm thấy lối đi nhẹ nhàng.',
          hi: 'वायु नक्षत्र की यह तारा-कड़ी लचीले दृष्टिकोण और नए समाधान की प्रेरणा देती है।',
          es: 'Nodo estelar de aire que une ideas ágiles con una mirada serena y abierta.',
          en: 'A connecting Air-band star weaving agile thinking with calm, open perspective.',
        };
  }
  return isPrincipal
    ? {
        th: 'ดาวฤกษ์หลักธาตุน้ำที่โอบอุ้มสัญชาตญาณอันแม่นยำ ความฝันที่ลึกซึ้ง และการเยียวยาหัวใจ',
        ja: '水の星座の主星が、深い直感・夢からの気づき・心を潤す癒やしを授けます。',
        ko: '물 원소 성좌의 주성으로, 깊은 직관과 꿈의 메시지, 따뜻한 치유를 비춥니다.',
        zh: '此水象主星守護敏銳直覺、夢境靈感與溫柔深厚的內在療癒力。',
        vi: 'Ngôi sao chính nguyên tố Nước nâng niu trực giác sâu sắc, giấc mơ và sự chữa lành.',
        hi: 'जल तत्व का यह प्रमुख तारा गहरे अंतर्ज्ञान, संवेदनशीलता और भावनात्मक शांति का स्रोत है।',
        es: 'Estrella principal de agua que nutre la intuición honda, los sueños y la sanación.',
        en: 'A principal Water-band star illuminating deep intuition, vivid dreams, and emotional renewal.',
      }
    : {
        th: 'ดาวเชื่อมธาตุน้ำที่คอยปลอบประโลมความรู้สึกและช่วยให้ใจคุณกลับมาสงบนิ่ง',
        ja: '水の星群を穏やかに結び、繊細な感情に寄り添う安心感をもたらします。',
        ko: '물의 성좌를 부드럽게 잇는 별빛으로, 지친 마음을 포근히 다독여 줍니다.',
        zh: '串聯水象星群的柔光，溫柔承接情緒波動並帶回內心平靜。',
        vi: 'Ngôi sao thuộc chòm sao Nước dịu dàng vỗ về cảm xúc và đưa tâm trí về sự tĩnh tại.',
        hi: 'जल नक्षत्र की यह सहयोगी तारा-कड़ी मन को कोमल सहारा और आंतरिक स्थिरता देती है।',
        es: 'Nodo estelar de agua que abraza la sensibilidad y devuelve calma al corazón.',
        en: 'A gentle Water-band star soothing emotional currents and restoring quiet calm.',
      };
}

