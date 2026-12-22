import { DreamEntry, Language } from '../types';
import { getSpeechLocaleForLang } from './soundAndVoice';

export interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

export interface BrowserSpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

export interface BrowserSpeechRecognitionResultList {
  readonly length: number;
  [index: number]: BrowserSpeechRecognitionResult;
}

export interface BrowserSpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: BrowserSpeechRecognitionResultList;
}

export interface BrowserSpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message?: string;
}

export interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: BrowserSpeechRecognition, ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((this: BrowserSpeechRecognition, ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
}

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function createSpeechRecognition(lang: Language): BrowserSpeechRecognition | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;
  const recognition = new Ctor();
  recognition.lang = getSpeechLocaleForLang(lang);
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;
  return recognition;
}

/**
 * Extended multilingual spoken synonyms so natural voice phrases
 * (e.g. "I dreamed a big cobra bit me", "swimming in the sea", "lost my car keys")
 * accurately map to the closest existing dream symbol.
 */
const SPOKEN_DREAM_SYNONYMS: Record<string, string[]> = {
  'snake-naga': [
    'snakes', 'serpent', 'serpents', 'cobra', 'python', 'viper', 'anaconda', 'reptile', 'dragons', 'bite', 'bitten',
    'งูใหญ่', 'งูเหลือม', 'งูเห่า', 'งูกัด', 'งูรัด', 'นาค', 'มังกร',
    '白蛇', 'へび', '竜', 'ドラゴン', '독사', '큰뱀', '蟒蛇', '毒蛇', 'rắn hổ mang', 'trăn', 'अजगर', 'víbora', 'serpientes',
  ],
  'gold-money': [
    'golden', 'coin', 'coins', 'cash', 'wealth', 'rich', 'richer', 'diamond', 'jewelry', 'jewel', 'ring', 'wallet', 'bank', 'dollar', 'dollars', 'fortune',
    'ทองคำ', 'สร้อยทอง', 'แหวนทอง', 'เหรียญ', 'แบงก์', 'ธนบัตร', 'ทรัพย์', 'สมบัติ', 'เพชร', 'กระเป๋าเงิน',
    'コイン', '財布', '宝石', 'ダイヤ', '현금', '지갑', '보석', '반지', '金子', '金幣', '鈔票', 'tiền bạc', 'nhẫn vàng', 'सिक्के', 'आभूषण', 'monedas', 'billetes', 'joyas', 'riqueza',
  ],
  'clear-water': [
    'sea', 'lake', 'pond', 'pool', 'swim', 'swimming', 'beach', 'wave', 'waves', 'waterfall', 'flood', 'drowning', 'boat', 'stream', 'creek', 'tide',
    'ว่ายน้ำ', 'แม่น้ำ', 'คลอง', 'น้ำตก', 'บึง', 'สระน้ำ', 'คลื่น', 'น้ำท่วม', 'ชายหาด',
    '泳ぐ', '湖', '波', '滝', '수영', '호수', '파도', '폭포', '游泳', '湖泊', '瀑布', 'bơi', 'hồ', 'suối', 'thác', 'तैरना', 'झील', 'लहरें', 'nadar', 'océano', 'lago', 'playa', 'olas',
  ],
  'flying-sky': [
    'flew', 'flight', 'soar', 'soaring', 'float', 'floating', 'wings', 'wing', 'cloud', 'clouds', 'heaven', 'bird', 'birds', 'eagle', 'jump', 'jumping', 'levitate', 'falling',
    'ปีก', 'ลอย', 'เมฆ', 'นก', 'กระโดด', 'บนฟ้า', 'อากาศ',
    '飛行', '翼', '雲', '鳥', '浮かぶ', '비행', '날개', '구름', '새', '翱翔', '飛起來', '雲端', 'chim', 'cánh', 'mây', 'पंख', 'बादल', 'पक्षी', 'volando', 'vuelo', 'nubes', 'pájaro',
  ],
  'teeth-falling': [
    'dentist', 'toothache', 'mouth', 'jaw', 'bite', 'molar', 'crumble', 'crumbling', 'loose tooth', 'broken tooth', 'lost tooth', 'losing teeth',
    'ฟันหัก', 'ฟันผุ', 'ถอนฟัน', 'ฟันโยก', 'ปวดฟัน', 'ปาก',
    '抜歯', '虫歯', '口', '치과', '충치', '앞니', '어금니', '牙痛', '拔牙', '斷牙', 'gãy răng', 'nhổ răng', 'đau răng', 'दाँत टूटना', 'मसूड़े', 'diente', 'muelas', 'dentista', 'boca',
  ],
  'temple-ancestors': [
    'monk', 'monks', 'shrine', 'church', 'mosque', 'pray', 'praying', 'prayer', 'angel', 'angels', 'god', 'goddess', 'deity', 'spirit', 'spirits', 'ghost', 'grandma', 'grandpa', 'grandmother', 'grandfather', 'deceased', 'heaven', 'altar', 'holy', 'sacred',
    'ไหว้พระ', 'ทำบุญ', 'พระสงฆ์', 'หลวงพ่อ', 'ศาลเจ้า', 'วิญญาณ', 'ผี', 'ปู่', 'ย่า', 'ตา', 'ยาย', 'สิ่งศักดิ์สิทธิ์', 'เทวดา', 'สวดมนต์',
    'お寺', '仏', '祈る', '神様', '祖母', '祖父', '절에', '기도', '스님', '할머니', '할아버지', '菩薩', '拜拜', '神像', 'đền', 'phật', 'cầu nguyện', 'ông bà', 'पूजा', 'साधु', 'देवता', 'दादा', 'दादी', 'rezar', 'ángel', 'dios', 'abuela', 'abuelo', 'espíritu',
  ],
  'lotus-flower': [
    'flowers', 'rose', 'roses', 'garden', 'bloom', 'blooming', 'petal', 'petals', 'bouquet', 'tree', 'trees', 'forest', 'plant', 'plants', 'lily', 'orchid', 'sakura', 'cherry blossom',
    'กุหลาบ', 'สวน', 'ต้นไม้', 'ป่า', 'บาน', 'กลีบดอก', 'พวงมาลัย', 'มะลิ',
    'バラ', '庭', '桜', '咲く', '木', '장미', '정원', '벚꽃', '나무', '玫瑰', '花園', '開花', '樹', 'vườn', 'cây', 'hoa hồng', 'गुलाब', 'बगीचा', 'पेड़', 'rosa', 'jardín', 'árbol', 'florecer', 'pétalos',
  ],
  'fire-flame': [
    'flames', 'burn', 'burning', 'burned', 'blaze', 'candle', 'candles', 'smoke', 'volcano', 'spark', 'sparks', 'campfire', 'bonfire', 'inferno', 'heat', 'sun', 'torch',
    'เปลวไฟ', 'เผา', 'เทียน', 'ควัน', 'กองไฟ', 'ไฟลุก', 'ระเบิด', 'ดวงอาทิตย์',
    '火事', '燃える', 'キャンドル', 'ろうそく', '煙', '촛불', '불길', '연기', '타다', '火災', '蠟燭', '煙霧', '燃燒', 'cháy', 'nến', 'khói', 'ज्वाला', 'मोमबत्ती', 'धुआँ', 'जलना', 'llamas', 'incendio', 'vela', 'humo', 'arder',
  ],
  'fish-carp': [
    'fishes', 'fishing', 'salmon', 'shark', 'whale', 'dolphin', 'goldfish', 'aquarium', 'catch', 'caught', 'net', 'seafood', 'shrimp', 'crab',
    'ตกปลา', 'ปลาคราฟ', 'ปลาทอง', 'ปลาช่อน', 'ปลาดุก', 'ฉลาม', 'วาฬ', 'กุ้ง', 'ปู', 'บ่อปลา',
    '釣り', '金魚', 'サメ', 'クジラ', '낚시', '금붕어', '상어', '고래', '抓魚', '釣魚', '金魚', 'bắt cá', 'câu cá', 'cá vàng', 'cá mập', 'मछली पकड़ना', 'व्हेल', 'pescar', 'pescado', 'tiburón', 'ballena', 'delfín',
  ],
  'tiger-lion': [
    'tigers', 'lions', 'cat', 'cats', 'panther', 'leopard', 'bear', 'wolf', 'wolves', 'dog', 'dogs', 'elephant', 'horse', 'beast', 'chase', 'chased', 'chasing', 'animal', 'animals', 'roar',
    'แมว', 'หมา', 'สุนัข', 'ช้าง', 'ม้า', 'หมี', 'หมาป่า', 'สัตว์ป่า', 'วิ่งไล่', 'คำราม',
    'ライオン', 'トラ', '猫', '犬', '熊', '狼', '象', '追いかけられる', '고양이', '강아지', '곰', '늑대', '코끼리', '쫓기는', '獅子', '老鷹', '貓', '狗', '熊', '大象', 'mèo', 'chó', 'voi', 'gấu', 'rượt đuổi', 'बिल्ली', 'कुत्ता', 'हाथी', 'भालू', 'भेड़िया', 'gato', 'perro', 'oso', 'lobo', 'elefante', 'perseguir', 'animal',
  ],
  'rain-blessing': [
    'raining', 'rainy', 'storm', 'storms', 'thunder', 'lightning', 'umbrella', 'wet', 'shower', 'drizzle', 'snow', 'wind', 'typhoon', 'hurricane', 'monsoon',
    'ฝนตก', 'พายุ', 'ฟ้าร้อง', 'ฟ้าผ่า', 'ร่ม', 'เปียก', 'หิมะ', 'ลมแรง', 'สายรุ้ง',
    '大雨', '嵐', '雷', '傘', '雪', '폭풍', '천둥', '번개', '우산', '눈', '暴風雨', '打雷', '閃電', '雨傘', 'bão', 'sấm', 'chớp', 'ô', 'dù', 'तूफ़ान', 'बिजली', 'छाता', 'tormenta', 'trueno', 'relámpago', 'paraguas', 'lloviendo',
  ],
  'house-key': [
    'houses', 'homes', 'keys', 'door', 'doors', 'room', 'rooms', 'building', 'apartment', 'mansion', 'castle', 'lock', 'locked', 'unlock', 'lost key', 'roof', 'stairs', 'window', 'move', 'moving',
    'ประตู', 'ห้อง', 'ตึก', 'คอนโด', 'ปราสาท', 'หน้าต่าง', 'บันได', 'ย้ายบ้าน', 'ล็อก', 'เปิดประตู',
    'ドア', '部屋', 'マンション', '城', '引っ越し', '문', '방', '아파트', '성', '이사', '門', '房間', '大樓', '搬家', 'cửa', 'phòng', 'lâu đài', 'chuyển nhà', 'दरवाज़ा', 'कमरा', 'मकान', 'ताला', 'puerta', 'habitación', 'edificio', 'castillo', 'llaves', 'cerradura',
  ],
  'moon-stars': [
    'stars', 'starlight', 'night', 'midnight', 'eclipse', 'galaxy', 'universe', 'space', 'planet', 'planets', 'comet', 'meteor', 'crescent', 'constellation', 'sunlight', 'dawn', 'sunrise', 'sunset',
    'ดวงจันทร์', 'จันทร์เต็มดวง', 'ท้องฟ้า', 'กลางคืน', 'จักรวาล', 'ดาวตก', 'สุริยุปราคา', 'จันทรุปราคา', 'พระอาทิตย์',
    '星空', '夜空', '流れ星', '宇宙', '三日月', '밤하늘', '별똥별', '우주', '초승달', '滿月', '星空', '流星', '宇宙', 'ánh trăng', 'bầu trời đêm', 'sao băng', 'पूर्णिमा', 'आसमान', 'तारा', 'ब्रह्मांड', 'estrella', 'noche', 'galaxia', 'universo', 'eclipse',
  ],
  'wedding-love': [
    'marry', 'married', 'bride', 'groom', 'kiss', 'kissing', 'partner', 'husband', 'wife', 'boyfriend', 'girlfriend', 'crush', 'ex', 'romance', 'romantic', 'heart', 'hug', 'baby', 'pregnant', 'pregnancy', 'child', 'family', 'friend', 'friends',
    'เจ้าสาว', 'เจ้าบ่าว', 'จูบ', 'กอด', 'สามี', 'ภรรยา', 'คนรัก', 'แฟนเก่า', 'หัวใจ', 'ท้อง', 'ตั้งครรภ์', 'เด็ก', 'ลูก', 'เพื่อน', 'ครอบครัว',
    '花嫁', 'キス', '恋人', '夫婦', '妊娠', '赤ちゃん', '家族', '신부', '신랑', '키스', '배우자', '임신', '아기', '가족', '新娘', '新郎', '伴侶', '懷孕', '寶寶', 'cô dâu', 'chú rể', 'người yêu', 'vợ', 'chồng', 'mang thai', 'em bé', 'दुल्हन', 'दूल्हा', 'पति', 'पत्नी', 'बच्चा', 'परिवार', 'casarse', 'novia', 'novio', 'beso', 'esposo', 'esposa', 'corazón', 'bebé', 'embarazo', 'familia',
  ],
  'journey-road': [
    'traveling', 'travelling', 'trip', 'drive', 'driving', 'driver', 'cars', 'trains', 'bus', 'plane', 'airplane', 'airport', 'bridge', 'mountain', 'mountains', 'path', 'street', 'highway', 'walk', 'walking', 'run', 'running', 'lost', 'map', 'ship', 'bicycle', 'motorcycle',
    'ขับรถ', 'รถยนต์', 'รถบัส', 'เครื่องบิน', 'สนามบิน', 'สะพาน', 'ภูเขา', 'ถนน', 'เดิน', 'วิ่ง', 'หลงทาง', 'เที่ยว', 'เรือ', 'มอเตอร์ไซค์',
    'ドライブ', '飛行機', 'バス', '橋', '山', '道', '迷う', '歩く', '走る', '자동차', '비행기', '버스', '다리', '산', '길', '걷다', '달리다', '開車', '汽車', '火車', '飛機', '橋', '山', '走路', '迷路', 'lái xe', 'ô tô', 'tàu hỏa', 'máy bay', 'cây cầu', 'núi', 'đi bộ', 'गाड़ी', 'ट्रेन', 'हवाई जहाज़', 'पहाड़', 'पुल', 'सड़क', 'coche', 'auto', 'tren', 'avión', 'puente', 'montaña', 'caminar', 'correr', 'perdido',
  ],
  'lucky-numbers': [
    'numbers', 'digit', 'digits', 'lotto', 'ticket', 'tickets', 'win', 'winning', 'jackpot', 'prize', 'clock', 'time', 'watch', 'calendar', 'score', 'exam', 'test', 'dice', 'cards', 'gamble',
    'เลขเด็ด', 'ตัวเลข', 'ถูกรางวัล', 'ลอตเตอรี่', 'รางวัล', 'นาฬิกา', 'เวลา', 'สอบ', 'ลูกเต๋า', 'ไพ่',
    '番号', '当選', '時計', '試験', 'くじ', '번호', '당첨', '시계', '시험', '주사위', '抽籤', '中獎', '時鐘', '考試', 'trúng số', 'vé số', 'đồng hồ', 'thi cử', 'लॉटरी', 'घड़ी', 'परीक्षा', 'número', 'premio', 'reloj', 'boleto', 'suerte', 'ganar',
  ],
};

const LATIN_WORD_RE = /^[a-z0-9\u00C0-\u024F\u1E00-\u1EFF\s'-]+$/i;

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[.,!?;:"“”‘’()[\]{}/\\|—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholePhrase(haystack: string, needle: string): boolean {
  if (!needle) return false;
  if (LATIN_WORD_RE.test(needle)) {
    const re = new RegExp(`(?:^|\\s)${escapeRegExp(needle)}(?:$|\\s)`, 'i');
    return re.test(haystack);
  }
  return haystack.includes(needle);
}

export interface ScoredDreamMatch {
  entry: DreamEntry;
  score: number;
  matchedTerms: string[];
}

/**
 * Scores and ranks dream entries against either a short typed search or a full
 * natural-language spoken dream sentence across all supported languages.
 */
export function rankDreamMatches(
  rawQuery: string,
  lang: Language,
  entries: DreamEntry[]
): ScoredDreamMatch[] {
  const normalizedQuery = normalizeText(rawQuery);
  if (!normalizedQuery) {
    return entries.map((entry) => ({ entry, score: 0, matchedTerms: [] }));
  }

  const queryTokens = normalizedQuery.split(' ').filter((tok) => tok.length >= 2);
  const scored: ScoredDreamMatch[] = [];

  for (const entry of entries) {
    let score = 0;
    const matchedTerms = new Set<string>();

    const localizedTitle = normalizeText(entry.title[lang]);
    const englishTitle = normalizeText(entry.title.en);
    const localizedMeaning = normalizeText(entry.meaning[lang]);

    // 1. Direct substring match on localized title (typing partial or full title)
    if (localizedTitle.includes(normalizedQuery)) {
      score += 14;
      matchedTerms.add(entry.title[lang]);
    } else if (englishTitle.includes(normalizedQuery)) {
      score += 10;
      matchedTerms.add(entry.title.en);
    }

    // 2. Spoken phrase contains entry keywords (exact word match for Latin, substring for Thai/CJK/Hindi)
    const primaryKeywords = entry.keywords.map((kw) => normalizeText(kw)).filter(Boolean);
    const extraSynonyms = (SPOKEN_DREAM_SYNONYMS[entry.id] || [])
      .map((kw) => normalizeText(kw))
      .filter(Boolean);

    for (const kw of primaryKeywords) {
      if (kw === normalizedQuery) {
        score += 16;
        matchedTerms.add(kw);
      } else if (containsWholePhrase(normalizedQuery, kw)) {
        score += 11;
        matchedTerms.add(kw);
      } else if (normalizedQuery.length >= 2 && kw.includes(normalizedQuery)) {
        // Supports incremental typing like "snak" -> "snake"
        score += 8;
        matchedTerms.add(kw);
      }
    }

    for (const syn of extraSynonyms) {
      if (syn === normalizedQuery) {
        score += 12;
        matchedTerms.add(syn);
      } else if (containsWholePhrase(normalizedQuery, syn)) {
        score += 8;
        matchedTerms.add(syn);
      } else if (normalizedQuery.length >= 3 && syn.includes(normalizedQuery)) {
        score += 5;
        matchedTerms.add(syn);
      }
    }

    // 3. Token-level fallback against title & meaning (for multi-word queries)
    if (queryTokens.length > 0) {
      for (const tok of queryTokens) {
        if (tok.length >= 3 && containsWholePhrase(localizedTitle, tok)) {
          score += 5;
          matchedTerms.add(tok);
        } else if (tok.length >= 4 && localizedMeaning.includes(tok)) {
          score += 2;
        }
      }
    } else if (normalizedQuery.length >= 2 && localizedMeaning.includes(normalizedQuery)) {
      score += 3;
    }

    if (score > 0) {
      scored.push({
        entry,
        score,
        matchedTerms: Array.from(matchedTerms).slice(0, 3),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

/**
 * Finds the best dream symbol match from one or more SpeechRecognition transcript alternatives.
 */
export function findBestSpokenDreamMatch(
  transcripts: string[],
  lang: Language,
  entries: DreamEntry[]
): {
  transcript: string;
  bestMatch: ScoredDreamMatch | null;
  allMatches: ScoredDreamMatch[];
} {
  const cleaned = transcripts.map((t) => t.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    return { transcript: '', bestMatch: null, allMatches: [] };
  }

  let bestTranscript = cleaned[0];
  let bestList = rankDreamMatches(cleaned[0], lang, entries);
  let topScore = bestList[0]?.score ?? 0;

  for (let i = 1; i < cleaned.length; i++) {
    const candidateList = rankDreamMatches(cleaned[i], lang, entries);
    const candidateScore = candidateList[0]?.score ?? 0;
    if (candidateScore > topScore) {
      topScore = candidateScore;
      bestTranscript = cleaned[i];
      bestList = candidateList;
    }
  }

  return {
    transcript: bestTranscript,
    bestMatch: bestList[0] ?? null,
    allMatches: bestList,
  };
}
