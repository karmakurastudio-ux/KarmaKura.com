import { Language } from '../types';

export type SacredTraditionId =
  | 'monk'
  | 'hindu'
  | 'tao'
  | 'shinto'
  | 'rabbi'
  | 'priest'
  | 'imam'
  | 'oracle';

export type SacredFocusId =
  | 'love'
  | 'crossroads'
  | 'peace'
  | 'purpose'
  | 'healing'
  | 'blessing';

export type RitualKind = 'candle' | 'scroll' | 'page' | 'lantern';

export interface TrilingualText {
  en: string;
  th: string;
  he: string;
}

export interface SacredVerseEntry {
  id: string;
  tradition: SacredTraditionId;
  focus: SacredFocusId;
  methodName: TrilingualText;
  sageAttribution: TrilingualText;
  citation: TrilingualText;
  originalScriptLabel: string;
  originalScriptDir: 'ltr' | 'rtl';
  originalScript: string;
  transliteration: string;
  quote: TrilingualText;
  mentorReflection: TrilingualText;
  scripturalContext: TrilingualText;
  dailyPracticeTitle: TrilingualText;
  dailyPracticeSteps: TrilingualText;
  recitationLines?: { original: string; transliteration?: string; en: string }[];
}

export interface SacredTraditionProfile {
  id: SacredTraditionId;
  title: TrilingualText;
  subtitle: TrilingualText;
  mentorVoiceLabel: TrilingualText;
  paletteName: TrilingualText;
  ritualKind: RitualKind;
  ritualActionLabel: TrilingualText;
  ritualSubtitle: TrilingualText;
  methods: TrilingualText[];
  figures: string[];
  sources: string[];
  alignmentSealTitle: TrilingualText;
  alignmentSealShort: TrilingualText;
  alignmentExplanation: TrilingualText;
  alignmentPrinciples: TrilingualText[];
  // Authentic per-tradition palette tokens for UI & 9:16 illuminated share card
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    cardBgLight: string;
    cardBgDark: string;
    borderLight: string;
    borderDark: string;
    canvasBgTop: string;
    canvasBgBottom: string;
    canvasInk: string;
    canvasAccent: string;
    canvasMuted: string;
    canvasBorder: string;
  };
}

export interface SacredFocusOption {
  id: SacredFocusId;
  label: TrilingualText;
  prompt: TrilingualText;
}

export function pickSacredText(
  text: TrilingualText,
  lang: Language,
  hebrewRtlMode: boolean
): string {
  if (hebrewRtlMode) return text.he;
  if (lang === 'th') return text.th;
  return text.en;
}

export const SACRED_FOCUS_OPTIONS: SacredFocusOption[] = [
  {
    id: 'love',
    label: {
      en: 'Love & Relationships',
      th: 'ความรักและความสัมพันธ์',
      he: 'אהבה ומערכות יחסים',
    },
    prompt: {
      en: 'Compassion, family harmony, forgiveness, and tender connection',
      th: 'เมตตา ความกลมเกลียวในครอบครัว การให้อภัย และสายใยที่อบอุ่น',
      he: 'חמלה, שלום בית, סליחה וחיבור לב אמיתי',
    },
  },
  {
    id: 'crossroads',
    label: {
      en: 'Life Crossroads',
      th: 'ทางแยกและการตัดสินใจ',
      he: 'צומת דרכים והכרעה',
    },
    prompt: {
      en: 'Clarity, discernment, courage, and trusting the next step',
      th: 'ความกระจ่าง การใคร่ครวญ ความกล้าหาญ และการวางใจในก้าวต่อไป',
      he: 'בהירות, הבחנה פנימית, אומץ וביטחון בצעד הבא',
    },
  },
  {
    id: 'peace',
    label: {
      en: 'Inner Peace',
      th: 'ความสงบภายในใจ',
      he: 'שלווה פנימית',
    },
    prompt: {
      en: 'Quieting anxious thoughts, grounding breath, and resting the heart',
      th: 'ปลอบใจจากความกังวล กลับมาอยู่กับลมหายใจ และพักใจให้เบาสบาย',
      he: 'השקטת מחשבות סוערות, נשימה מרגיעה ומנוחת הלב',
    },
  },
  {
    id: 'purpose',
    label: {
      en: 'Purpose & Work',
      th: 'เป้าหมายและหน้าที่การงาน',
      he: 'ייעוד, עשייה ושליחות',
    },
    prompt: {
      en: 'Meaningful vocation, steady diligence, and serving with integrity',
      th: 'คุณค่าของงาน ความเพียรที่มั่นคง และการทำประโยชน์ด้วยใจบริสุทธิ์',
      he: 'משמעות בעשייה, התמדה שקטה ושירות מתוך יושרה',
    },
  },
  {
    id: 'healing',
    label: {
      en: 'Grief & Healing',
      th: 'การเยียวยาและความสูญเสีย',
      he: 'ריפוי, אבל ונחמה',
    },
    prompt: {
      en: 'Holding sorrow gently, finding comfort, and renewing strength',
      th: 'โอบกอดความเศร้าอย่างอ่อนโยน ค้นพบคำปลอบใจ และฟื้นคืนพลังชีวิต',
      he: 'החזקת הכאב בעדינות, נחמה אמיתית והתחדשות הכוח',
    },
  },
  {
    id: 'blessing',
    label: {
      en: 'Daily Blessing',
      th: 'คำอวยพรประจำวัน',
      he: 'ברכה יומית והודיה',
    },
    prompt: {
      en: 'Morning gratitude, protection, and walking softly through today',
      th: 'ความกตัญญูยามเช้า ความคุ้มครอง และความเบิกบานตลอดวันนี้',
      he: 'הודיה של בוקר, שמירה וברכה להמשך היום',
    },
  },
];

export const SACRED_TRADITIONS: Record<SacredTraditionId, SacredTraditionProfile> = {
  monk: {
    id: 'monk',
    title: {
      en: 'Ask a Buddhist Monk',
      th: 'สนทนาธรรมกับพระอาจารย์',
      he: 'שאל נזיר בודהיסטי',
    },
    subtitle: {
      en: 'Theravada & Zen Wisdom',
      th: 'ปัญญาเถรวาทและเซน',
      he: 'חכמת טהרוואדה וזן',
    },
    mentorVoiceLabel: {
      en: 'Contemplative Voice · Dharma Reflection',
      th: 'เสียงแห่งธรรม · ข้อคิดเพื่อสติปัญญา',
      he: 'קול התבוננות · השתקפות דהרמה',
    },
    paletteName: {
      en: 'Jade & Lotus',
      th: 'หยกเขียวและกลีบบัว',
      he: 'ירקן ולוטוס',
    },
    ritualKind: 'candle',
    ritualActionLabel: {
      en: 'Light the Lotus Candle',
      th: 'จุดเทียนดอกบัวรับข้อธรรม',
      he: 'הדלקת נר הלוטוס',
    },
    ritualSubtitle: {
      en: 'Pause for one mindful breath and illuminate a verified verse from the Pali Canon or Zen lineage.',
      th: 'พักลมหายใจอย่างมีสติหนึ่งครั้ง เพื่อเปิดรับพุทธพจน์และข้อธรรมแท้จากพระไตรปิฎกและสายเซน',
      he: 'עצור לנשימה מודעת אחת והאר פסוק מאומת מן הדהמפדה ומסורת הזן.',
    },
    methods: [
      { en: 'Mindful Contemplation', th: 'เจริญสติภาวนา', he: 'התבוננות מודעת (סאטי)' },
      { en: 'Dhammapada Verse Reflection', th: 'ใคร่ครวญธรรมบท', he: 'התבוננות בפסוקי הדהמפדה' },
      { en: 'Zen Koan & Paradox', th: 'โกอานและปริศนาธรรมเซน', he: 'קואן זן ופרדוקס' },
      { en: 'Karma & Impermanence', th: 'กฎแห่งกรรมและไตรลักษณ์', he: 'קארמה וארעיות' },
      { en: 'Breath-Centering (Anapanasati)', th: 'อานาปานสติกำหนดลมหายใจ', he: 'מרכוז נשימה (אנאפנסטי)' },
    ],
    figures: ['Siddhartha Gautama (The Buddha)', 'Bodhidharma', 'Thich Nhat Hanh', 'Ajahn Chah'],
    sources: ['Dhammapada', 'Heart Sutra (Prajñāpāramitāhṛdaya)', 'Lotus Sutra'],
    alignmentSealTitle: {
      en: 'Buddhist Dharma Alignment',
      th: 'แนวทางธรรมะพุทธศาสนาแท้',
      he: 'התאמה למסורת הדהרמה הבודהיסטית',
    },
    alignmentSealShort: {
      en: 'Buddhist Dharma Alignment',
      th: 'แนวทางพุทธธรรม',
      he: 'מסורת הדהרמה',
    },
    alignmentExplanation: {
      en: 'Grounded strictly in verified Theravada and Mahayana/Zen classical texts—including the Dhammapada, Heart Sutra, and Lotus Sutra—without mixing unrelated occult systems.',
      th: 'อ้างอิงจากคัมภีร์พุทธศาสนาแท้สายเถรวาทและมหายาน-เซน เช่น ธรรมบท ปรัชญาปารมิตาหฤทัยสูตร และสัทธรรมปุณฑริกสูตร โดยไม่ปะปนกับศาสตร์อื่น',
      he: 'מבוסס אך ורק על מקורות בודהיסטיים קלאסיים ומאומתים—כולל הדהמפדה, סוטרת הלב וסוטרת הלוטוס—ללא ערבוב עם מסורות אחרות.',
    },
    alignmentPrinciples: [
      {
        en: 'Verified Pali & Sanskrit classical citations',
        th: 'ระบุที่มาชัดเจนจากคัมภีร์บาลีและสันสกฤตแท้',
        he: 'מראי מקום מאומתים בפאלי ובסנסקריט',
      },
      {
        en: 'Respectful monastic framing for quiet contemplation',
        th: 'ถ้อยคำอ่อนโยนเพื่อการเจริญสติในชีวิตประจำวัน',
        he: 'מסגור מכבד להתבוננות אישית ושקטה',
      },
      {
        en: 'Personal mindfulness reflection, not formal monastic ordination or Vinaya ruling',
        th: 'เพื่อการใคร่ครวญธรรมส่วนบุคคล มิใช่การวินิจฉัยพระธรรมวินัย',
        he: 'השראה לתרגול אישי בלבד, ואינו מהווה פסיקה דתית רשמית',
      },
    ],
    colors: {
      primary: '#0F766E',
      secondary: '#115E59',
      accent: '#C68B2C',
      cardBgLight: '#F4F8F6',
      cardBgDark: '#121E1D',
      borderLight: '#BFE0D8',
      borderDark: '#1E403C',
      canvasBgTop: '#0D2A27',
      canvasBgBottom: '#153F3A',
      canvasInk: '#F5F0E4',
      canvasAccent: '#E2B86B',
      canvasMuted: '#A7CFC7',
      canvasBorder: '#C9A15A',
    },
  },

  rabbi: {
    id: 'rabbi',
    title: {
      en: 'Ask a Rabbi',
      th: 'สนทนาปัญญากับแรบไบ',
      he: 'שאל רב · חכמת התורה והקבלה',
    },
    subtitle: {
      en: 'Jewish Mysticism, Kabbalah & Torah Wisdom',
      th: 'คัมภีร์โตราห์ คับบาลาห์ และจริยศาสตร์มุสซาร์',
      he: 'תורה, קבלה, מוסר וחסידות',
    },
    mentorVoiceLabel: {
      en: 'Study House Voice · Torah & Mussar Reflection',
      th: 'เสียงแห่งบ้านศึกษา · ข้อคิดโตราห์และมุสซาร์',
      he: 'קול בית המדרש · התבוננות בתורה ובמוסר',
    },
    paletteName: {
      en: 'Deep Indigo & Starlight',
      th: 'ครามเข้มและแสงดาว',
      he: 'תכלת עמוקה ואור כוכבים',
    },
    ritualKind: 'scroll',
    ritualActionLabel: {
      en: 'Unroll the Wisdom Scroll',
      th: 'คลี่ม้วนคัมภีร์รับข้อคิด',
      he: 'גלול את מגילת החכמה',
    },
    ritualSubtitle: {
      en: 'Open a verified verse from the Tanakh, Pirkei Avot, or classical Zohar with Hebrew script and Mussar insight.',
      th: 'เปิดม้วนคัมภีร์รับถ้อยคำแท้จากทานัค เปอร์เค อาวอต หรือโซฮาร์ พร้อมอักษรฮีบรูดั้งเดิมและข้อคิดมุสซาร์',
      he: 'פתח פסוק מאומת מן התנ״ך, פרקי אבות או הזוהר הקדוש בליווי עברית מקורית והכוונת מוסר.',
    },
    methods: [
      { en: 'Parashah (Torah Portion) Reflection', th: 'ใคร่ครวญพาราชาห์ประจำสัปดาห์', he: 'התבוננות בפרשת השבוע' },
      { en: 'Tree of Life (Sefirot) Alignment', th: 'สมดุลเซฟิรอตแห่งต้นไม้ชีวิต', he: 'כיוון ספירות עץ החיים' },
      { en: 'Gematria Symbolic Meaning', th: 'ความหมายเชิงสัญลักษณ์เกมาเทรีย', he: 'רמז וגימטריה מסורתית' },
      { en: 'Mussar Character Refinement', th: 'มุสซาร์ขัดเกลาคุณธรรมใจ', he: 'עבודת המידות (מוסר)' },
      { en: 'Psalms (Tehillim) Contemplation', th: 'ภาวนาบทสดุดีเตฮิลลิม', he: 'התבוננות בפרקי תהילים' },
    ],
    figures: [
      'King Solomon',
      'Rabbi Akiva',
      'Rashi',
      'Maimonides (Rambam)',
      'The Baal Shem Tov',
      'Rabbi Nachman of Breslov',
    ],
    sources: ['Tanakh (Torah, Psalms, Proverbs, Ecclesiastes)', 'Pirkei Avot', 'Classical Zohar'],
    alignmentSealTitle: {
      en: 'Kosher Tradition Alignment',
      th: 'แนวทางคัมภีร์ยูดาห์และโคเชอร์แท้',
      he: 'התאמה כשרה למסורת ישראל',
    },
    alignmentSealShort: {
      en: 'Kosher Tradition Alignment',
      th: 'แนวทางโคเชอร์แท้',
      he: 'התאמה למסורת כשרה',
    },
    alignmentExplanation: {
      en: 'Curated strictly from verified Jewish classical sources—Tanakh, Pirkei Avot, Rambam, Baal Shem Tov, Rabbi Nachman, and Zohar—honoring monotheistic boundaries and separated cleanly from divination.',
      th: 'คัดสรรจากคัมภีร์ยูดาห์คลาสสิกแท้เท่านั้น อาทิ ทานัค เปอร์เค อาวอต รัมบัม และโซฮาร์ โดยแยกออกจากศาสตร์พยากรณ์อย่างชัดเจนและให้เกียรติสูงสุด',
      he: 'מבוסס בקפידה על מקורות יהודיים קלאסיים ומאומתים—תנ״ך, פרקי אבות, רמב״ם, הבעש״ט, רבי נחמן והזוהר—בהפרדה מלאה מתחומי ניחוש ומיסטיקה זרה.',
    },
    alignmentPrinciples: [
      {
        en: 'Verified Hebrew scripture with accurate chapter & verse citations',
        th: 'แสดงอักษรฮีบรูแท้พร้อมอ้างอิงบทและข้ออย่างแม่นยำ',
        he: 'פסוקים בעברית מקורית עם מראה מקום מדויק',
      },
      {
        en: 'Kept distinct from Tarot and fortune-telling sections',
        th: 'แยกพื้นที่ชัดเจนจากไพ่ทาโรต์และการเสี่ยงทาย',
        he: 'הפרדה ברורה ונקייה מקריאת קלפים וניחוש',
      },
      {
        en: 'For personal study and reflection—not a Halakhic ruling (Psak)',
        th: 'เพื่อการใคร่ครวญและศึกษาส่วนบุคคล มิใช่คำวินิจฉัยฮาลาคาห์',
        he: 'ללימוד והשראה אישית בלבד—אינו מהווה פסק הלכה',
      },
    ],
    colors: {
      primary: '#1E3A8A',
      secondary: '#172554',
      accent: '#C9A23F',
      cardBgLight: '#F4F6FB',
      cardBgDark: '#111629',
      borderLight: '#C7D3F0',
      borderDark: '#263461',
      canvasBgTop: '#0F1B3D',
      canvasBgBottom: '#1B2D63',
      canvasInk: '#F6F3EA',
      canvasAccent: '#E5C46B',
      canvasMuted: '#B4C3E8',
      canvasBorder: '#D4B059',
    },
  },

  priest: {
    id: 'priest',
    title: {
      en: 'Ask a Priest',
      th: 'สนทนาจิตวิญญาณกับบาทหลวง',
      he: 'שאל כומר · חכמה נוצרית מתבוננת',
    },
    subtitle: {
      en: 'Christian Contemplative & Biblical Wisdom',
      th: 'พระคัมภีร์ไบเบิลและจิตวิญญาณภาวนาคริสต์',
      he: 'כתבי הקודש ומסורת ההתבוננות הנוצרית',
    },
    mentorVoiceLabel: {
      en: 'Pastoral Voice · Lectio Divina Reflection',
      th: 'เสียงแห่งอภิบาล · การภาวนาเลกติโอ ดิวินา',
      he: 'קול רוחני · התבוננות בכתבים',
    },
    paletteName: {
      en: 'Gold & Parchment',
      th: 'ทองคำเปลวและกระดาษโบราณ',
      he: 'זהב וקלף עתיק',
    },
    ritualKind: 'page',
    ritualActionLabel: {
      en: 'Turn the Illuminated Page',
      th: 'เปิดหน้าพระคัมภีร์วิจิตร',
      he: 'הפוך דף בכתב היד המאויר',
    },
    ritualSubtitle: {
      en: 'Enter quiet Lectio Divina with a verified passage from the Psalms, Gospels, or classic Christian mystics.',
      th: 'เข้าสู่ความเงียบแบบเลกติโอ ดิวินา เพื่อรับพระวจนะแท้จากสดุดี พระวรสาร และนักบุญผู้ภาวนา',
      he: 'היכנס לרגע שקט של קריאה מתבוננת בפסוק מאומת מתהילים, מהבשורות ומחכמי המנזר הקלאסיים.',
    },
    methods: [
      { en: 'Lectio Divina (Sacred Reading)', th: 'เลกติโอ ดิวินา การอ่านภาวนา', he: 'לקטיו דיווינה (קריאה מקודשת)' },
      { en: 'Ignatian Discernment of Spirits', th: 'การไตร่ตรองจิตตามแนวนักบุญอิกญาซีโอ', he: 'הבחנת רוחות איגנציאנית' },
      { en: 'Psalm Prayer Reflection', th: 'ภาวนาบทสดุดี', he: 'תפילה והתבוננות בתהילים' },
      { en: 'Parable Contemplation', th: 'ใคร่ครวญอุปมาในพระวรสาร', he: 'התבוננות במשלים' },
      { en: 'Saint Virtue Focus', th: 'แบบอย่างคุณธรรมของนักบุญ', he: 'התמקדות במידות הקדושים' },
    ],
    figures: [
      'St. Francis of Assisi',
      'St. Augustine',
      'St. Thomas Aquinas',
      'St. Teresa of Ávila',
      'King David',
    ],
    sources: ['Psalms & Proverbs', 'Ecclesiastes & Gospels', 'Classic Christian Mystics'],
    alignmentSealTitle: {
      en: 'Christian Contemplative Alignment',
      th: 'แนวทางพระคัมภีร์และภาวนาคริสต์แท้',
      he: 'התאמה למסורת ההתבוננות הנוצרית',
    },
    alignmentSealShort: {
      en: 'Christian Contemplative',
      th: 'แนวทางภาวนาคริสต์',
      he: 'מסורת נוצרית מתבוננת',
    },
    alignmentExplanation: {
      en: 'Rooted in verified Old & New Testament scripture and classic contemplative writings (St. Francis, St. Augustine, St. Aquinas, St. Teresa), kept distinct from divination.',
      th: 'ยึดมั่นในพระคัมภีร์พันธสัญญาเดิม-ใหม่ และงานเขียนของนักบุญผู้ภาวนาคลาสสิก โดยแยกออกจากศาสตร์พยากรณ์อย่างให้เกียรติ',
      he: 'מעוגן בכתבי הברית הישנה והחדשה ובכתבי ההתבוננות הקלאסיים של פרנציסקוס, אוגוסטינוס, אקווינס ותרזה מאווילה.',
    },
    alignmentPrinciples: [
      {
        en: 'Accurate Biblical chapter & verse citations with Greek/Latin roots',
        th: 'อ้างอิงบทและข้อพระคัมภีร์ชัดเจนพร้อมรากภาษากรีก-ละติน',
        he: 'מראי מקום מדויקים עם מקור יווני או לטיני קלאסי',
      },
      {
        en: 'Focused on grace, discernment, mercy, and contemplative stillness',
        th: 'เน้นพระเมตตา การไตร่ตรอง และความสงบใจในการภาวนา',
        he: 'התמקדות בחסד, בהבחנה פנימית, ברחמים ובשקט',
      },
      {
        en: 'Personal spiritual reading—not a sacrament, confession, or pastoral directive',
        th: 'เพื่อการภาวนาส่วนบุคคล มิใช่ศีลศักดิ์สิทธิ์หรือคำวินิจฉัยทางศาสนา',
        he: 'לקריאה רוחנית אישית בלבד—אינו מהווה סקרמנט או פסיקה כנסייתית',
      },
    ],
    colors: {
      primary: '#92400E',
      secondary: '#78350F',
      accent: '#B45309',
      cardBgLight: '#FBF7EE',
      cardBgDark: '#1F1812',
      borderLight: '#E6D5B8',
      borderDark: '#473623',
      canvasBgTop: '#2B1F14',
      canvasBgBottom: '#3F2D1C',
      canvasInk: '#FAF3E6',
      canvasAccent: '#E7BF6B',
      canvasMuted: '#D6C2A3',
      canvasBorder: '#D4A853',
    },
  },

  imam: {
    id: 'imam',
    title: {
      en: 'Ask an Imam',
      th: 'สนทนาปัญญากับอิหม่าม',
      he: 'שאל אימאם · חכמת האסלאם והסופיות',
    },
    subtitle: {
      en: 'Islamic Wisdom, Sufism & Quranic Reflection',
      th: 'อัลกุรอาน ฮิกมะห์ และจิตวิญญาณซูฟี',
      he: 'התבוננות בקוראן, חכמה (חכמה) וטוהר הלב',
    },
    mentorVoiceLabel: {
      en: 'Scholarly Voice · Tadabbur & Hikmah Reflection',
      th: 'เสียงแห่งปัญญา · ตะดับบุรและฮิกมะห์',
      he: 'קול החכמה · תדבור וטהרת הלב',
    },
    paletteName: {
      en: 'Cedar & Olive',
      th: 'ไม้ซีดาร์และใบมะกอก',
      he: 'ארז וזית',
    },
    ritualKind: 'lantern',
    ritualActionLabel: {
      en: 'Illuminate the Wisdom Verse',
      th: 'จุดโคมแห่งปัญญารับโองการ',
      he: 'האר את פסוק החכמה',
    },
    ritualSubtitle: {
      en: 'Begin with a calm heart to reflect upon a verified Quranic ayah or authentic Hadith with Arabic script and dhikr.',
      th: 'ทำใจให้สงบเพื่อใคร่ครวญโองการอัลกุรอานหรือหะดีษแท้ พร้อมอักษรอาหรับดั้งเดิมและแนวทางซิกรุลลอฮ์',
      he: 'פתח בלב שקט להתבוננות בפסוק מאומת מן הקוראן או חדית׳ אותנטי בליווי ערבית מקורית.',
    },
    methods: [
      { en: 'Tadabbur (Quranic Reflection)', th: 'ตะดับบุรใคร่ครวญอัลกุรอาน', he: 'תדבור (התבוננות עמוקה בקוראן)' },
      { en: 'Hikmah (Spiritual Wisdom)', th: 'ฮิกมะห์ปัญญาแห่งชีวิต', he: 'חכמה רוחנית (חיכמה)' },
      { en: 'Tazkiyah (Heart Purification)', th: 'ตัซกียะห์ขัดเกลาจิตใจ', he: 'טיהור הלב (תזכיה)' },
      { en: 'Istikhara-Inspired Clarity', th: 'การใคร่ครวญเพื่อความกระจ่าง', he: 'בהירות והשראת אסתחארה' },
      { en: 'Sabr & Shukr (Patience & Gratitude)', th: 'ศ็อบร์และความกตัญญูชุกร์', he: 'סבלנות והודיה (סבר ושוכר)' },
    ],
    figures: ['Imam Al-Ghazali', 'Jalal ad-Din Rumi', 'Ibn Arabi', 'Classical Scholars'],
    sources: ['The Holy Quran', 'Authentic Hadith (Sahih al-Bukhari & Sahih Muslim)', 'Ihya Ulum al-Din'],
    alignmentSealTitle: {
      en: 'Halal Tradition Alignment',
      th: 'แนวทางอัลกุรอานและฮาลาลแท้',
      he: 'התאמה למסורת החלאל והאסלאם',
    },
    alignmentSealShort: {
      en: 'Halal Tradition Alignment',
      th: 'แนวทางฮาลาลแท้',
      he: 'התאמה למסורת חלאל',
    },
    alignmentExplanation: {
      en: 'Strictly anchored in verified verses of the Holy Quran, authentic Hadith, and classical scholars like Al-Ghazali—completely separated from fortune-telling or divination.',
      th: 'อ้างอิงจากโองการอัลกุรอานแท้ หะดีษเศาะฮีหะห์ และปราชญ์คลาสสิกอาทิ อิหม่ามอัล-ฆอซาลี โดยแยกออกจากการทำนายดวงชะตาอย่างเด็ดขาด',
      he: 'מעוגן אך ורק בפסוקים מאומתים מהקוראן הקדוש, חדית׳ אותנטי וחכמים קלאסיים כאל-ע׳זאלי—בהפרדה מוחלטת מניחוש וקריאת עתידות.',
    },
    alignmentPrinciples: [
      {
        en: 'Verified Quranic Surah & Ayah citations with classical Arabic script',
        th: 'ระบุซูเราะห์และอายะห์อย่างถูกต้องพร้อมอักษรอาหรับดั้งเดิม',
        he: 'ציטוט מדויק של סורה ואיה בערבית קלאסית',
      },
      {
        en: 'Completely separated from Tarot, horoscopes, and fortune-telling',
        th: 'แยกออกจากการดูดวงและไพ่พยากรณ์อย่างชัดเจน',
        he: 'הפרדה מלאה מקלפי טארוט, אסטרולוגיה וניחוש',
      },
      {
        en: 'For personal Tadabbur & remembrance—not a formal Islamic legal ruling (Fatwa)',
        th: 'เพื่อการใคร่ครวญและรำลึกส่วนบุคคล มิใช่คำวินิจฉัยฟัตวา',
        he: 'להתבוננות אישית וזיכרון בלבד—אינו מהווה פסק הלכה (פתווה)',
      },
    ],
    colors: {
      primary: '#166534',
      secondary: '#14532D',
      accent: '#B45309',
      cardBgLight: '#F4F7F3',
      cardBgDark: '#121D16',
      borderLight: '#C5DEC7',
      borderDark: '#23422B',
      canvasBgTop: '#102619',
      canvasBgBottom: '#1C3B27',
      canvasInk: '#F6F2E8',
      canvasAccent: '#DFB668',
      canvasMuted: '#B2CEB8',
      canvasBorder: '#C7A054',
    },
  },
  hindu: {
    id: 'hindu',
    title: {
      en: 'Hindu Deities & Vedic Path',
      th: 'ทวยเทพฮินดูและคัมภีร์พระเวท',
      he: 'אלוהויות הינדו ודרך הוודות',
    },
    subtitle: {
      en: 'Ganesha · Shiva · Krishna · Lakshmi',
      th: 'พระพิฆเนศ · พระศิวะ · พระกฤษณะ · พระแม่ลักษมี',
      he: 'גנשה · שיווה · קרישנה · לקשמי',
    },
    mentorVoiceLabel: {
      en: 'Vedic Rishi · Bhagavad Gita & Upanishads',
      th: 'เสียงแห่งฤๅษี · ภควัทคีตาและอุปนิษัท',
      he: 'קול הרישי · בהגווד גיטא ואופנישדות',
    },
    paletteName: {
      en: 'Saffron & Temple Gold',
      th: 'สีกรักและทองคำเทวาลัย',
      he: 'זעפרן וזהב מקדש',
    },
    ritualKind: 'candle',
    ritualActionLabel: {
      en: 'Light the Sacred Diya',
      th: 'จุดประทีปบูชาทวยเทพ',
      he: 'הדלקת נר הדייה המקודש',
    },
    ritualSubtitle: {
      en: 'Invoke Ganesha’s obstacle-clearing grace and timeless counsel from the Bhagavad Gita and Upanishads.',
      th: 'น้อมจิตขอพรองค์พระพิฆเนศ พระศิวะ และพระแม่ลักษมี พร้อมข้อคิดจากภควัทคีตา',
      he: 'הזמן את ברכת גנשה להסרת מכשולים וחכמת הנצח של הבהגווד גיטא.',
    },
    methods: [
      { en: 'Ganesha Path-Clearing', th: 'พรพระพิฆเนศเปิดทาง', he: 'פתיחת דרך של גנשה' },
      { en: 'Bhagavad Gita Dharma', th: 'ธรรมะแห่งภควัทคีตา', he: 'דהרמה מן הבהגווד גיטא' },
      { en: 'Shiva Stillness & Renewal', th: 'ความนิ่งและการเกิดใหม่แห่งพระศิวะ', he: 'דממת שיווה והתחדשות' },
      { en: 'Lakshmi Grace & Abundance', th: 'ความมั่งคั่งอ่อนโยนแห่งพระแม่ลักษมี', he: 'חסד ושפע של לקשמי' },
    ],
    figures: ['Lord Ganesha', 'Lord Shiva', 'Sri Krishna', 'Goddess Lakshmi', 'Adi Shankara'],
    sources: ['Bhagavad Gita', 'Upanishads', 'Rigveda'],
    alignmentSealTitle: {
      en: 'Sanatana Dharma Lineage',
      th: 'แนวทางสนาตนธรรมและพระเวท',
      he: 'מסורת סנאטנה דהרמה',
    },
    alignmentSealShort: {
      en: 'Vedic Alignment',
      th: 'แนวทางพระเวท',
      he: 'קו הוודות',
    },
    alignmentExplanation: {
      en: 'Rooted in verified Sanskrit verses from the Bhagavad Gita and classical Upanishads for devotion and inner steadiness.',
      th: 'อ้างอิงจากคัมภีร์ภควัทคีตาและอุปนิษัทดั้งเดิม เพื่อศรัทธา ความมั่นคง และความเมตตา',
      he: 'מבוסס על פסוקים מאומתים מן הבהגווד גיטא והאופנישדות למען שקט ודבקות.',
    },
    alignmentPrinciples: [
      { en: 'Verified Sanskrit verses with clear transliteration', th: 'บทสวดสันสกฤตแท้พร้อมคำอ่าน', he: 'פסוקי סנסקריט מאומתים' },
      { en: 'Honors Ganesha, Shiva, Krishna, and Lakshmi with reverence', th: 'เคารพพระพิฆเนศ พระศิวะ พระกฤษณะ และพระแม่ลักษมีอย่างสง่างาม', he: 'כבוד למסורת האלים ההינדית' },
    ],
    colors: {
      primary: '#B45309',
      secondary: '#7C2D12',
      accent: '#D97706',
      cardBgLight: '#FAF5EE',
      cardBgDark: '#1C1410',
      borderLight: '#E8D5BD',
      borderDark: '#3E2B1E',
      canvasBgTop: '#24140D',
      canvasBgBottom: '#3A2013',
      canvasInk: '#FAF3E7',
      canvasAccent: '#E7B962',
      canvasMuted: '#D6BFA4',
      canvasBorder: '#C7923E',
    },
  },
  tao: {
    id: 'tao',
    title: {
      en: 'Taoist Sage & Guan Yin',
      th: 'เต๋าและเจ้าแม่กวนอิม',
      he: 'חכם הדאו וגואן יין',
    },
    subtitle: {
      en: 'Lao Tzu · Guan Yin · Wu Wei Harmony',
      th: 'เล่าจื๊อ · พระโพธิสัตว์กวนอิม · วิถีแห่งเต๋า',
      he: 'לאו דזה · גואן יין · זרימת הוו-ווי',
    },
    mentorVoiceLabel: {
      en: 'Mountain Sage · Tao Te Ching & Compassion',
      th: 'ปราชญ์แห่งขุนเขา · เต้าเต๋อจิงและมหาเมตตา',
      he: 'חכם ההר · דאו דה ג׳ינג וחמלה',
    },
    paletteName: {
      en: 'Celadon Jade & Mist',
      th: 'หยกศิลาดลและหมอกขุนเขา',
      he: 'ירקן סלדון וערפל',
    },
    ritualKind: 'lantern',
    ritualActionLabel: {
      en: 'Offer Incense in Stillness',
      th: 'จุดธูปหอมรับปัญญาแห่งเต๋า',
      he: 'הקטרת קטורת בדממה',
    },
    ritualSubtitle: {
      en: 'Soften effort into flow and receive serene guidance from Lao Tzu and Bodhisattva Guan Yin.',
      th: 'ผ่อนคลายแรงฝืนสู่ความลื่นไหล รับปัญญาอันนุ่มนวลจากคัมภีร์เต๋าและพระเมตตาเจ้าแม่กวนอิม',
      he: 'שחרר מאמץ מיותר והיפתח לחכמת לאו דזה ורחמי גואן יין.',
    },
    methods: [
      { en: 'Wu Wei Effortless Flow', th: 'อู๋เหวย วิถีแห่งธรรมชาติ', he: 'זרימה טבעית (וו-ווי)' },
      { en: 'Guan Yin Compassionate Listening', th: 'เมตตาฟังเสียงทุกข์แห่งกวนอิม', he: 'הקשבת החמלה של גואן יין' },
      { en: 'Yin-Yang Balance', th: 'สมดุลหยินหยาง', he: 'איזון יין ויאנג' },
    ],
    figures: ['Lao Tzu', 'Bodhisattva Guan Yin', 'Zhuangzi'],
    sources: ['Tao Te Ching', 'Lotus Sutra · Universal Gate', 'Zhuangzi'],
    alignmentSealTitle: {
      en: 'Taoist & Guan Yin Lineage',
      th: 'สายปัญญาเต๋าและเจ้าแม่กวนอิม',
      he: 'מסורת הדאו וגואן יין',
    },
    alignmentSealShort: {
      en: 'Tao & Guan Yin',
      th: 'เต๋าและกวนอิม',
      he: 'דאו וגואן יין',
    },
    alignmentExplanation: {
      en: 'Draws from classical Tao Te Ching chapters and Guan Yin compassion teachings for calm balance.',
      th: 'อ้างอิงจากคัมภีร์เต้าเต๋อจิงและคำสอนเมตตาเจ้าแม่กวนอิม เพื่อสมดุลอันอ่อนโยน',
      he: 'שואב מפרקי דאו דה ג׳ינג וממסורת החמלה של גואן יין.',
    },
    alignmentPrinciples: [
      { en: 'Authentic classical Chinese text with gentle reflection', th: 'อักษรจีนโบราณดั้งเดิมพร้อมคำแปลชัดเจน', he: 'טקסט סיני קלאסי מאומת' },
    ],
    colors: {
      primary: '#0F766E',
      secondary: '#115E59',
      accent: '#C4A259',
      cardBgLight: '#F2F7F6',
      cardBgDark: '#0F1B1A',
      borderLight: '#C5DDD9',
      borderDark: '#1F3A37',
      canvasBgTop: '#0E201E',
      canvasBgBottom: '#16312E',
      canvasInk: '#F3F6F4',
      canvasAccent: '#D9BC79',
      canvasMuted: '#A7C7C2',
      canvasBorder: '#B79C5B',
    },
  },
  shinto: {
    id: 'shinto',
    title: {
      en: 'Shinto Kami & Shrine Spirits',
      th: 'เทพเจ้าชินโตและจิตวิญญาณธรรมชาติ',
      he: 'קאמי שינטו ורוחות הטבע',
    },
    subtitle: {
      en: 'Amaterasu · Inari · Sacred Cedar Shrine',
      th: 'เทวีอามาเทราสุ · เทพอินาริ · ศาลเจ้าแห่งป่า',
      he: 'אמטראסו · אינארי · מקדש הארז',
    },
    mentorVoiceLabel: {
      en: 'Shrine Bell · Kannagara & Purification',
      th: 'เสียงระฆังศาลเจ้า · วิถีคังนางาระ',
      he: 'פעמון המקדש · טוהר והרמוניה',
    },
    paletteName: {
      en: 'Shrine Vermilion & Cedar',
      th: 'สีชาดโทริอิและไม้ซีดาร์',
      he: 'אדום טוריאי וארז',
    },
    ritualKind: 'scroll',
    ritualActionLabel: {
      en: 'Ring the Suzu Shrine Bell',
      th: 'สั่นกระดิ่งศาลเจ้าเปิดรับพร',
      he: 'צלצול בפעמון המקדש',
    },
    ritualSubtitle: {
      en: 'Clear stagnant energy through Harai purification and welcome radiant clarity from Amaterasu and Inari.',
      th: 'ชำระใจให้ใสสะอาดดุจสายน้ำ พร้อมรับแสงสว่างแห่งเทวีอามาเทราสุและความอุดมสมบูรณ์จากเทพอินาริ',
      he: 'טהר את הלב והזמן את אור אמטראסו וברכת השפע של אינארי.',
    },
    methods: [
      { en: 'Amaterasu Sun Renewal', th: 'แสงอาทิตย์แห่งเทวีอามาเทราสุ', he: 'התחדשות האור של אמטראסו' },
      { en: 'Inari Harvest & Fox Guardians', th: 'พรแห่งความอุดมสมบูรณ์ของเทพอินาริ', he: 'ברכת השפע של אינארי' },
      { en: 'Harai Quiet Purification', th: 'พิธีฮาไรชำระจิตใจ', he: 'טיהור שקט (האראי)' },
    ],
    figures: ['Amaterasu Omikami', 'Inari Okami', 'Tsukuyomi'],
    sources: ['Kojiki', 'Norito Blessings', 'Shinto Kannagara Tradition'],
    alignmentSealTitle: {
      en: 'Shinto Nature Harmony',
      th: 'วิถีชินโตและความกลมกลืนกับธรรมชาติ',
      he: 'הרמוניית הטבע של שינטו',
    },
    alignmentSealShort: {
      en: 'Shinto Kami',
      th: 'วิถีชินโต',
      he: 'שינטו קאמי',
    },
    alignmentExplanation: {
      en: 'Honors gratitude toward sun, forest, and water in the peaceful Shinto spirit of Kannagara.',
      th: 'น้อมรับความกตัญญูต่อแสงอาทิตย์ ผืนป่า และสายน้ำตามจิตวิญญาณชินโตอันบริสุทธิ์',
      he: 'מוקיר הכרת תודה לשמש, ליער ולמים ברוח השינטו.',
    },
    alignmentPrinciples: [
      { en: 'Grounded in reverence, gratitude, and quiet purification', th: 'ตั้งมั่นในความกตัญญูและความบริสุทธิ์ใจ', he: 'מבוסס על הודיה וטוהר פנימי' },
    ],
    colors: {
      primary: '#991B1B',
      secondary: '#7F1D1D',
      accent: '#C9A255',
      cardBgLight: '#FBF6F4',
      cardBgDark: '#1C1214',
      borderLight: '#E5CFCB',
      borderDark: '#3E2226',
      canvasBgTop: '#231214',
      canvasBgBottom: '#351A1E',
      canvasInk: '#FAF4F0',
      canvasAccent: '#E2BD72',
      canvasMuted: '#D6B7B3',
      canvasBorder: '#C79B50',
    },
  },
  oracle: {
    id: 'oracle',
    title: {
      en: 'Ancient Deities & Temple Oracle',
      th: 'เทพเจ้าโบราณและวิหารพยากรณ์',
      he: 'אלי קדם ואורקל המקדש',
    },
    subtitle: {
      en: 'Athena · Apollo · Odin · Sacred Stars',
      th: 'เทพีอะธีนา · เทพอพอลโล · เทพโอดิน',
      he: 'אתנה · אפולו · אודין · כוכבי קדם',
    },
    mentorVoiceLabel: {
      en: 'Delphic & Nordic Counsel · Know Thyself',
      th: 'โอวาทวิหารเดลฟีและรูนโบราณ',
      he: 'דברי דלפי וחכמת הצפון',
    },
    paletteName: {
      en: 'Midnight Indigo & Starlight Gold',
      th: 'ครามรัตติกาลและทองคำดวงดาว',
      he: 'אינדיגו חצות וזהב כוכבים',
    },
    ritualKind: 'page',
    ritualActionLabel: {
      en: 'Consult the Temple Pillar',
      th: 'เปิดศิลาจารึกแห่งวิหาร',
      he: 'פתיחת עמוד המקדש',
    },
    ritualSubtitle: {
      en: 'Receive crisp strategic wisdom from Athena, luminous prophecy from Apollo, and steadfast courage from Odin.',
      th: 'รับปัญญากระจ่างชัดจากเทพีอะธีนา แสงนำทางจากเทพอพอลโล และความกล้าแกร่งจากเทพโอดิน',
      he: 'קבל תבונה בהירה מאתנה, אור מאפולו ואומץ שקט מאודין.',
    },
    methods: [
      { en: 'Delphic Maxims of Apollo', th: 'ศิลาจารึกวิหารเดลฟีแห่งอพอลโล', he: 'אמרות דלפי של אפולו' },
      { en: 'Athena Owl Strategy', th: 'ปัญญานกฮูกแห่งเทพีอะธีนา', he: 'תבונת הינשוף של אתנה' },
      { en: 'Odin Havamal Runes', th: 'ปัญญารูนแห่งเทพโอดิน', he: 'חכמת הרונים של אודין' },
    ],
    figures: ['Athena', 'Apollo of Delphi', 'Odin Allfather', 'Freya'],
    sources: ['Delphic Maxims', 'Poetic Edda · Hávamál', 'Orphic Hymns'],
    alignmentSealTitle: {
      en: 'Classical Temple Lineage',
      th: 'สายปัญญาวิหารโบราณ',
      he: 'מסורת מקדשי הקדם',
    },
    alignmentSealShort: {
      en: 'Ancient Oracle',
      th: 'วิหารโบราณ',
      he: 'אורקל קדום',
    },
    alignmentExplanation: {
      en: 'Combines authenticated Delphic temple inscriptions and Nordic Hávamál stanzas for clarity and courage.',
      th: 'รวบรวมจารึกวิหารเดลฟีและบทกวีฮาวามาลโบราณ เพื่อความชัดเจนและความมั่นใจ',
      he: 'משלב כתובות מקדש מדלפי ופיוטי האבאמאל לבהירות ואומץ.',
    },
    alignmentPrinciples: [
      { en: 'Historical maxims translated clearly for modern life', th: 'คำสอนประวัติศาสตร์ที่นำมาใช้ได้จริงในชีวิตประจำวัน', he: 'אמרות היסטוריות מתורגמות בבהירות' },
    ],
    colors: {
      primary: '#4338CA',
      secondary: '#312E81',
      accent: '#D4AF6A',
      cardBgLight: '#F4F5FA',
      cardBgDark: '#121426',
      borderLight: '#CFD4EA',
      borderDark: '#272C4D',
      canvasBgTop: '#111428',
      canvasBgBottom: '#1C2040',
      canvasInk: '#F4F2EC',
      canvasAccent: '#E3C37A',
      canvasMuted: '#B3B9D6',
      canvasBorder: '#C7A65E',
    },
  },
};

export const TRADITION_ORDER: SacredTraditionId[] = [
  'monk',
  'hindu',
  'tao',
  'shinto',
  'rabbi',
  'priest',
  'imam',
  'oracle',
];

export const SACRED_VERSES: SacredVerseEntry[] = [
  // ===================== BUDDHIST MONK (6 Focus Areas) =====================
  {
    id: 'monk_love',
    tradition: 'monk',
    focus: 'love',
    methodName: {
      en: 'Dhammapada Verse Reflection',
      th: 'ใคร่ครวญธรรมบท',
      he: 'התבוננות בדהמפדה',
    },
    sageAttribution: {
      en: 'Siddhartha Gautama (The Buddha) · Echoed by Thich Nhat Hanh',
      th: 'พระพุทธเจ้า · สืบสานแนวทางโดยท่านติช นัท ฮันห์',
      he: 'סידהארתא גאוטמה (הבודהה) · ברוח תיך נאט האן',
    },
    citation: {
      en: 'Dhammapada, Chapter 1 (Yamakavagga), Verse 5',
      th: 'พระไตรปิฎก ขุททกนิกาย ธรรมบท ยมกวรรค คาถาที่ ๕',
      he: 'דהמפדה, פרק 1 (ימקווגה), פסוק 5',
    },
    originalScriptLabel: 'Pali (Tipitaka)',
    originalScriptDir: 'ltr',
    originalScript: 'Na hi verena verāni, sammantīdha kudācanaṃ; averena ca sammanti, esa dhammo sanantano.',
    transliteration: 'Na hi verena verani, sammantidha kudacanam; averena ca sammanti, esa dhammo sanantano.',
    quote: {
      en: 'Hatred is never appeased by hatred in this world. By non-hatred alone is hatred appeased. This is an eternal law.',
      th: 'ในกาลไหนๆ เวรย่อมไม่ระงับด้วยการจองเวร แต่ย่อมระงับได้ด้วยการไม่จองเวร นี่คือธรรมอันเป็นของเก่าแก่ชั่วนิรันดร์',
      he: 'שנאה לעולם אינה שוככת באמצעות שנאה בעולם הזה. רק באמצעות אי-שנאה וחמלה שוככת השנאה. זהו חוק נצחי.',
    },
    mentorReflection: {
      en: 'When someone we care about wounds us, the mind rushes to protect itself with sharp words or cold withdrawal. Yet returning heat with heat only keeps both hearts burning. Compassion does not mean ignoring your boundaries—it means refusing to let bitterness become your home.',
      th: 'เมื่อคนที่เราห่วงใยทำให้ใจเจ็บ จิตมักรีบป้องกันตัวเองด้วยคำพูดที่คมหรือความเย็นชา แต่การดับไฟด้วยไฟมีแต่จะเผาใจทั้งสองฝ่าย เมตตาไม่ได้แปลว่าต้องยอมให้ใครทำร้าย แต่คือการไม่ยอมให้ความขุ่นเคืองมาสร้างบ้านอยู่ในใจเรา',
      he: 'כאשר אדם יקר פוגע בנו, התודעה ממהרת להתגונן במילים חדות או בהתרחקות קרה. אך מענה של אש באש רק משאיר את שני הלבבות בוערים. חמלה אינה ויתור על גבולות—היא הבחירה לא לתת למרירות להפוך לבית שלך.',
    },
    scripturalContext: {
      en: 'Spoken by the Buddha in Savatthi to heal a cycle of retaliation between two households, this verse became one of the cornerstone teachings of Theravada ethics and Thich Nhat Hanh’s practice of deep listening.',
      th: 'พุทธพจน์นี้ตรัส ณ กรุงสาวัตถี เพื่อยุติวงจรการผูกเวรระหว่างสองตระกูล และกลายเป็นหัวใจสำคัญของเมตตาภาวนาในพุทธศาสนาเถรวาทและแนวทางฟังอย่างลึกซึ้งของท่านติช นัท ฮันห์',
      he: 'נאמר על ידי הבודהה בסוואטי כדי לרפא מעגל נקמה בין שתי משפחות, והפך לאבן יסוד במוסר הטהרוואדה ובתרגול ההקשבה העמוקה של תיך נאט האן.',
    },
    dailyPracticeTitle: {
      en: 'Three-Breath Metta (Loving-Kindness) Intention',
      th: 'ตั้งจิตเมตตาพร้อมลมหายใจ ๓ ครั้ง',
      he: 'כוונת מטה (חסד אוהב) בשלוש נשימות',
    },
    dailyPracticeSteps: {
      en: 'Place a hand softly over your chest. Breathe in quietly, and on the exhale whisper: “May I be at ease. May those I love be safe. May even the person who troubles me find peace.”',
      th: 'วางมือเบาๆ ที่กลางอก หายใจเข้าอย่างนุ่มนวล แล้วค่อยๆ แผ่เมตตาในใจขณะหายใจออกว่า “ขอให้ใจเรามีความสุข ขอให้คนที่เรารักปลอดภัย และขอให้ผู้ที่ทำให้เราทุกข์ได้พบความสงบเช่นกัน”',
      he: 'הנח יד רכה על הלב. שאף בשקט, ובנשיפה לחש: ״מי ייתן ואהיה בשלווה. מי ייתן ואהוביי יהיו בטוחים. מי ייתן שגם מי שמכביד עליי ימצא שקט.״',
    },
  },
  {
    id: 'monk_crossroads',
    tradition: 'monk',
    focus: 'crossroads',
    methodName: {
      en: 'Zen Paradox & Clear Seeing',
      th: 'ปัญญาเซนและการเห็นตามจริง',
      he: 'תובנת זן וראייה צלולה',
    },
    sageAttribution: {
      en: 'Ajahn Chah · Rooted in the Dhammapada & Thai Forest Tradition',
      th: 'หลวงปู่ชา สุภัทโท · สืบสานจากธรรมบทและสายพระป่า',
      he: 'אג׳אן צ׳ה · נטוע במסורת היער התאילנדית והדהמפדה',
    },
    citation: {
      en: 'Dhammapada, Chapter 20 (Maggavagga), Verse 277',
      th: 'พระไตรปิฎก ขุททกนิกาย ธรรมบท มัคควรรค คาถาที่ ๒๗๗',
      he: 'דהמפדה, פרק 20 (מגאווגה), פסוק 277',
    },
    originalScriptLabel: 'Pali (Tipitaka)',
    originalScriptDir: 'ltr',
    originalScript: 'Sabbe saṅkhārā aniccāti, yadā paññāya passati; atha nibbindati dukkhe, esa maggo visuddhiyā.',
    transliteration: 'Sabbe sankhara aniccati, yada pannaya passati; atha nibbindati dukkhe, esa maggo visuddhiya.',
    quote: {
      en: 'All conditioned things are impermanent—when one sees this with wisdom, one turns away from suffering. This is the path to clarity.',
      th: 'สังขารทั้งปวงไม่เที่ยง เมื่อใดบุคคลเห็นด้วยปัญญาว่าไม่เที่ยง เมื่อนั้นย่อมคลายความยึดมั่นจากความทุกข์ นั่นคือทางแห่งความบริสุทธิ์กระจ่างใจ',
      he: 'כל הדברים המותנים הם ארעיים—כאשר אדם רואה זאת בחכמה, הוא משתחרר מן הסבל. זוהי הדרך לבהירות.',
    },
    mentorReflection: {
      en: 'At a crossroads, fear whispers that one choice will trap you forever. Ajahn Chah often smiled and reminded students to see the teacup as already impermanent: when you stop clinging to perfection, your eyes grow calm enough to recognize the honest step right in front of you.',
      th: 'เมื่อยืนอยู่ตรงทางแยก ความกลัวมักกระซิบว่าหากเลือกผิดจะติดอยู่ตลอดไป หลวงปู่ชามักเตือนให้เห็นความไม่เที่ยงตามจริง เมื่อเราไม่ยึดติดว่าทุกอย่างต้องสมบูรณ์แบบ ใจจะนิ่งพอที่จะเห็นก้าวที่ซื่อตรงที่สุดตรงหน้า',
      he: 'בצומת דרכים הפחד לוחש שבחירה אחת תנעל אותך לנצח. אג׳אן צ׳ה הזכיר לתלמידיו שכאשר מפסיקים להיאחז בשלמות, העיניים נרגעות דיין כדי לזהות את הצעד הכן שנמצא ממש לפניך.',
    },
    scripturalContext: {
      en: 'From the Maggavagga (The Path) of the Dhammapada, expressing the first mark of existence (Anicca) as a practical doorway out of paralysis and overthinking.',
      th: 'จากมัคควรรคในพระธรรมบท ซึ่งชี้ให้เห็นอนิจจลักษณะในฐานะประตูอันเป็นรูปธรรมในการหลุดพ้นจากความลังเลและความฟุ้งซ่าน',
      he: 'מתוך פרק הדרך (מגאווגה) בדהמפדה, המציג את סימן הארעיות (אניצ׳ה) כשער מעשי ליציאה משיתוק ומחשבות יתר.',
    },
    dailyPracticeTitle: {
      en: 'Still-Water Tea Pause Before Deciding',
      th: 'พักใจดั่งน้ำนิ่งก่อนตัดสินใจ',
      he: 'עצירת מים שקטים לפני החלטה',
    },
    dailyPracticeSteps: {
      en: 'Hold a cup of water or tea with both hands for 60 seconds without checking your phone. Ask softly: “Which path brings less harm and more honesty today?” Let the quietest answer stand.',
      th: 'ประคองแก้วน้ำหรือชาอุ่นด้วยสองมือเงียบๆ สัก ๑ นาทีโดยไม่จับโทรศัพท์ แล้วถามใจเบาๆ ว่า “ทางไหนที่เบียดเบียนน้อยที่สุดและซื่อตรงต่อใจที่สุดในวันนี้” ฟังคำตอบที่นิ่งที่สุด',
      he: 'החזק כוס מים או תה בשתי ידיים למשך דקה בשקט. שאל בעדינות: ״איזו דרך מביאה פחות פגיעה ויותר כנות היום?״ הנח לתשובה השקטה ביותר להישאר.',
    },
  },
  {
    id: 'monk_peace',
    tradition: 'monk',
    focus: 'peace',
    methodName: {
      en: 'Heart Sutra & Breath-Centering',
      th: 'ปรัชญาปารมิตาและอานาปานสติ',
      he: 'סוטרת הלב ומרכוז נשימה',
    },
    sageAttribution: {
      en: 'Mahayana & Zen Lineage · Illuminated by Bodhidharma & Thich Nhat Hanh',
      th: 'สายมหายานและเซน · ถ่ายทอดโดยพระโพธิธรรมและท่านติช นัท ฮันห์',
      he: 'מסורת המהאיאנה והזן · ברוח בודהידהרמה ותיך נאט האן',
    },
    citation: {
      en: 'Heart Sutra (Prajñāpāramitāhṛdaya), Closing Insight',
      th: 'ปรัชญาปารมิตาหฤทัยสูตร (Heart Sutra)',
      he: 'סוטרת הלב (פרג׳ניאפרמיטה הרדיה)',
    },
    originalScriptLabel: 'Sanskrit (Prajñāpāramitā)',
    originalScriptDir: 'ltr',
    originalScript: 'Cittāvaraṇa-nāstitva-ad-atrasto, viparyāsātikrānto niṣṭhā-nirvāṇa-prāptaḥ.',
    transliteration: 'Cittavarana-nastitvad atrasto, viparyasatikranto nistha-nirvana-praptah.',
    quote: {
      en: 'With no hindrance in the mind, there is no fear; passing beyond all distorted views, the heart rests in unshakable peace.',
      th: 'เมื่อไม่มีสิ่งใดขวางกั้นในจิตใจ ย่อมไร้ซึ่งความหวาดกลัว ก้าวพ้นความหลงผิดทั้งปวง และพักใจอยู่ในความสงบอันมั่นคง',
      he: 'באין מחסום בתודעה, אין פחד; מעבר לכל אשליה מעוותת, הלב נח בשלווה בלתי מעורערת.',
    },
    mentorReflection: {
      en: 'Anxiety is rarely caused by this exact breath—it is built from rehearsing tomorrow’s storms. Notice the weight of your feet on the floor right now. In this single second, nothing is missing, and the sky behind the clouds has never been disturbed.',
      th: 'ความกังวลแทบไม่เคยเกิดจากลมหายใจในวินาทีนี้ แต่มักเกิดจากการซ้อมรับมือพายุของวันพรุ่งนี้ ลองรับรู้สัมผัสของฝ่าเท้าที่แตะพื้นตอนนี้ ในขณะปัจจุบันนี้ ไม่มีสิ่งใดขาดหาย และท้องฟ้าหลังก้อนเมฆยังคงใสสะอาดเสมอ',
      he: 'חרדה כמעט ואינה נובעת מן הנשימה הזו ממש—היא נבנית מחזרה גנרלית לסופות המחר. שים לב למשקל כפות הרגליים על הרצפה כרגע. בשנייה הזו דבר אינו חסר, והשמיים שמאחורי העננים מעולם לא הופרעו.',
    },
    scripturalContext: {
      en: 'Recited daily across Zen monasteries in Japan, Korea, Vietnam, and China, the Heart Sutra distills the perfection of wisdom into direct release from mental obstruction.',
      th: 'ปรัชญาปารมิตาหฤทัยสูตรเป็นบทสวดประจำวันของวัดเซนทั่วเอเชีย กลั่นแก่นปัญญาให้เห็นการวางสิ่งติดข้องทางใจอย่างตรงไปตรงมา',
      he: 'סוטרת הלב נאמרת מדי יום במנזרי הזן באסיה, ומזקקת את שלמות החכמה לשחרור ישיר מעכבות התודעה.',
    },
    dailyPracticeTitle: {
      en: 'Four-Count Anapanasati Anchor',
      th: 'อานาปานสติ ๔ จังหวะกลับสู่ปัจจุบัน',
      he: 'עוגן נשימה אנאפנסטי בארבע ספירות',
    },
    dailyPracticeSteps: {
      en: 'Inhale slowly for 4 counts thinking “Arriving”; exhale slowly for 6 counts thinking “At home.” Repeat five times whenever your shoulders tighten.',
      th: 'หายใจเข้าช้าๆ นับ ๑–๔ พร้อมรู้ตัวว่า “มาถึงแล้ว” หายใจออกช้าๆ นับ ๑–๖ พร้อมรู้ตัวว่า “พักอยู่ที่บ้านของใจ” ทำซ้ำ ๕ รอบเมื่อไหล่เริ่มตึง',
      he: 'שאף לאט לספירה של 4 במחשבה ״מגיע לכאן״; נשוף לאט לספירה של 6 במחשבה ״בבית״. חזור חמש פעמים כשהכתפיים נדרכות.',
    },
  },
  {
    id: 'monk_purpose',
    tradition: 'monk',
    focus: 'purpose',
    methodName: {
      en: 'Right Effort & Karma Insight',
      th: 'สัมมาวายามะและกฎแห่งกรรม',
      he: 'מאמץ נכון ותובנת הקארמה',
    },
    sageAttribution: {
      en: 'Siddhartha Gautama (The Buddha) · Dhammapada Lineage',
      th: 'พระพุทธเจ้า · ธรรมบท อัปปมาทวรรค',
      he: 'סידהארתא גאוטמה (הבודהה) · דהמפדה',
    },
    citation: {
      en: 'Dhammapada, Chapter 9 (Pāpavagga), Verse 122',
      th: 'พระไตรปิฎก ขุททกนิกาย ธรรมบท ปาปวรรค คาถาที่ ๑๒๒',
      he: 'דהמפדה, פרק 9 (פאפאווגה), פסוק 122',
    },
    originalScriptLabel: 'Pali (Tipitaka)',
    originalScriptDir: 'ltr',
    originalScript: 'Udabindunipātena udakumbhopi pūrati; dhīro pūrati puññassa, thokaṃ thokampi ācinaṃ.',
    transliteration: 'Udabindunipatena udakumbhopi purati; dhiro purati punnassa, thokam thokampi acinam.',
    quote: {
      en: 'Even by the falling of single water drops, a water pot is filled. Likewise the wise person, gathering good little by little, fills themselves with merit.',
      th: 'หม้อน้ำย่อมเต็มได้ด้วยหยาดน้ำที่ตกลงทีละหยดฉันใด ปราชญ์ผู้สั่งสมความดีทีละน้อยๆ ย่อมเต็มเปี่ยมไปด้วยบุญกุศลฉันนั้น',
      he: 'אף מנפילת טיפות מים בודדות מתמלא כד המים. כך האדם החכם, האוסף טוב מעט אחר מעט, מתמלא בזכות וברכה.',
    },
    mentorReflection: {
      en: 'Do not belittle your work because it looks modest today. Every honest message, careful craft, and quiet act of reliability is a clear drop entering the vessel of your life. Meaningful karma is built in steady rhythm, never in frantic strain.',
      th: 'อย่าดูแคลนงานที่ทำอยู่เพียงเพราะวันนี้ดูเล็กน้อย ทุกถ้อยคำที่จริงใจ ทุกงานที่ตั้งใจทำ และความสม่ำเสมออันเงียบงัน ล้วนเป็นหยาดน้ำใสที่เติมเต็มภาชนะชีวิต กุศลกรรมที่ยั่งยืนเกิดจากจังหวะที่มั่นคง ไม่ใช่ความเร่งรีบจนเหนื่อยล้า',
      he: 'אל תקטין את מעשיך רק כי הם נראים צנועים היום. כל מילה כנה, מלאכה מוקפדת ואמינות שקטה הם טיפה צלולה בכד חייך. ייעוד אמיתי נבנה בקצב יציב, לא בדחיפות מתישה.',
    },
    scripturalContext: {
      en: 'This classical Pali metaphor of the water-jar (udakumbha) teaches that small intentional actions shape character far more profoundly than rare dramatic gestures.',
      th: 'อุปมาหม้อน้ำในพระไตรปิฎกนี้สอนว่า การกระทำเล็กน้อยที่ทำด้วยเจตนาดีอย่างต่อเนื่อง หล่อหลอมชีวิตได้ลึกซึ้งกว่าการกระทำใหญ่โตที่ทำเพียงชั่วคราว',
      he: 'משל כד המים הקלאסי מלמד שמעשים קטנים ומכוונים מעצבים את האופי עמוק יותר ממחוות דרמטיות נדירות.',
    },
    dailyPracticeTitle: {
      en: 'One Mindful Drop of Service',
      th: 'ทำหนึ่งภารกิจด้วยสติบริบูรณ์',
      he: 'טיפה אחת של עשייה מודעת',
    },
    dailyPracticeSteps: {
      en: 'Choose one small task today—sending a thoughtful note, tidying a shared space, or finishing one honest step—and perform it slowly with full presence as an offering.',
      th: 'เลือกหนึ่งงานเล็กๆ ในวันนี้ เช่น ส่งข้อความให้กำลังใจ จัดพื้นที่ให้เรียบร้อย หรือทำงานหนึ่งขั้นให้ประณีต แล้วทำอย่างช้าๆ ด้วยใจอยู่กับปัจจุบันเต็มที่',
      he: 'בחר משימה קטנה אחת היום—הודעה אכפתית, סידור פינה או השלמת צעד כן אחד—ובצע אותה בנחת ובנוכחות מלאה.',
    },
  },
  {
    id: 'monk_healing',
    tradition: 'monk',
    focus: 'healing',
    methodName: {
      en: 'Lotus Sutra Compassion & Gentle Holding',
      th: 'มหากรุณาแห่งสัทธรรมปุณฑริกสูตร',
      he: 'חמלת סוטרת הלוטוס והחזקה רכה',
    },
    sageAttribution: {
      en: 'Lotus Sutra (Saddharmapuṇḍarīka) · Shared by Thich Nhat Hanh',
      th: 'สัทธรรมปุณฑริกสูตร · ถ่ายทอดโดยท่านติช นัท ฮันห์',
      he: 'סוטרת הלוטוס · ברוח תיך נאט האן',
    },
    citation: {
      en: 'Lotus Sutra, Chapter 5 (Parable of the Medicinal Herbs)',
      th: 'สัทธรรมปุณฑริกสูตร บทที่ ๕ อุปมาแห่งสมุนไพรและสายฝน',
      he: 'סוטרת הלוטוס, פרק 5 (משל צמחי המרפא)',
    },
    originalScriptLabel: 'Sanskrit (Saddharmapuṇḍarīka)',
    originalScriptDir: 'ltr',
    originalScript: 'Eka-rasam megha-vṛṣṭiḥ sarva-oṣadhīḥ samāśvāsayati yathā-balam.',
    transliteration: 'Eka-rasam megha-vrstih sarva-osadhih samasvasayati yatha-balam.',
    quote: {
      en: 'Like a single gentle rain falling equally upon the earth, every plant, tender shoot, and great tree drinks according to its own strength and heals in its own time.',
      th: 'ดุจสายฝนหนึ่งเดียวที่โปรยปรายลงสู่ผืนดินอย่างเท่าเทียม ต้นกล้าอ่อนและพฤกษาใหญ่ล้วนซึมซับความชุ่มเย็นตามกำลังของตน และค่อยๆ เยียวยาในเวลาของตนเอง',
      he: 'כגשם עדין אחד היורד בשווה על האדמה, כל נבט רך וכל עץ גדול שותה לפי כוחו ומתרפא בעתו.',
    },
    mentorReflection: {
      en: 'Grief has no deadline, and healing does not respond to force. You do not need to be a tall oak today; if today you are a small seedling simply receiving rain and breathing through the afternoon, that is already enough.',
      th: 'ความสูญเสียไม่มีกำหนดเวลา และการเยียวยาไม่อาจเร่งรัดได้ วันนี้คุณไม่จำเป็นต้องแข็งแกร่งเหมือนต้นไม้ใหญ่ หากวันนี้เป็นเพียงต้นกล้าเล็กๆ ที่ค่อยๆ รับสายฝนและหายใจผ่านยามบ่ายไปได้ นั่นก็งดงามและเพียงพอแล้ว',
      he: 'לאבל אין לוח זמנים, וריפוי אינו מגיב לכוח. אינך צריך להיות אלון ענק היום; אם היום אתה נבט קטן שרק סופג מעט גשם ונושם דרך אחר הצהריים, די בכך.',
    },
    scripturalContext: {
      en: 'In Chapter 5 of the Lotus Sutra, the Buddha compares Dharma compassion to a rain cloud nourishing grasses, herbs, and trees without demanding they grow at the same pace.',
      th: 'ในบทที่ ๕ แห่งสัทธรรมปุณฑริกสูตร พระพุทธองค์ทรงอุปมาพระกรุณาดังเมฆฝนที่หล่อเลี้ยงพืชพรรณทุกขนาดอย่างอ่อนโยน โดยไม่บังคับให้เติบโตเร็วเท่ากัน',
      he: 'בפרק 5 של סוטרת הלוטוס מדמה הבודהה את החמלה לענן גשם המזין עשבים, שיחים ועצים מבלי לדרוש מכולם לצמוח באותו קצב.',
    },
    dailyPracticeTitle: {
      en: 'Gentle Rain Exhale',
      th: 'หายใจผ่อนคลายดุจสายฝนเย็น',
      he: 'נשיפת הגשם העדין',
    },
    dailyPracticeSteps: {
      en: 'Sit near a window or open sky for two minutes. Let your jaw unclench. With each exhale, picture sorrow being held by the earth rather than carried alone on your back.',
      th: 'นั่งเงียบๆ ใกล้หน้าต่างหรือมองท้องฟ้าสัก ๒ นาที คลายกรามและบ่าที่เกร็ง ทุกครั้งที่หายใจออก ให้รู้สึกว่าผืนดินช่วยรับน้ำหนักความเศร้าไว้แทนคุณ',
      he: 'שב ליד חלון או שמיים פתוחים לשתי דקות. הרפה את הלסת. בכל נשיפה דמיין שהאדמה נושאת את הכאב יחד איתך.',
    },
  },
  {
    id: 'monk_blessing',
    tradition: 'monk',
    focus: 'blessing',
    methodName: {
      en: 'Morning Gratitude & Contentment',
      th: 'สันโดษและพรแห่งความเบิกบาน',
      he: 'הודיה של בוקר ושביעות רצון',
    },
    sageAttribution: {
      en: 'Siddhartha Gautama (The Buddha) · Sukhavagga (Happiness)',
      th: 'พระพุทธเจ้า · ธรรมบท สุขวรรค',
      he: 'סידהארתא גאוטמה (הבודהה) · פרק האושר',
    },
    citation: {
      en: 'Dhammapada, Chapter 15 (Sukhavagga), Verse 204',
      th: 'พระไตรปิฎก ขุททกนิกาย ธรรมบท สุขวรรค คาถาที่ ๒๐๔',
      he: 'דהמפדה, פרק 15 (סוקהווגה), פסוק 204',
    },
    originalScriptLabel: 'Pali (Tipitaka)',
    originalScriptDir: 'ltr',
    originalScript: 'Ārogyaparamā lābhā, santuṭṭhiparamaṃ dhanaṃ; vissāsaparamā ñāti, nibbānaṃ paramaṃ sukhaṃ.',
    transliteration: 'Arogyaparama labha, santutthiparamam dhanam; vissasaparama nati, nibbanam paramam sukham.',
    quote: {
      en: 'Health is the greatest gift, contentment is the greatest wealth, trust is the best kinship, and peace of mind is the highest happiness.',
      th: 'ความไม่มีโรคเป็นลาภอันประเสริฐ ความสันโดษยินดีในสิ่งที่มีเป็นทรัพย์อย่างยิ่ง ความคุ้นเคยไว้วางใจกันเป็นญาติอย่างยิ่ง และความสงบเย็นแห่งใจเป็นสุขอย่างยิ่ง',
      he: 'בריאות היא המתנה הגדולה ביותר, הסתפקות היא העושר הגדול ביותר, אמון הוא הקרבה הטובה ביותר, ושלוות הנפש היא האושר העליון.',
    },
    mentorReflection: {
      en: 'Before the day asks anything of you, notice the quiet treasures already resting in your hands: a living breath, one trustworthy person, and the freedom to choose kindness. Gratitude turns an ordinary morning into a sanctuary.',
      th: 'ก่อนที่ภารกิจของวันจะเริ่มต้นขึ้น ลองมองสมบัติอันเงียบงันที่อยู่ในมือคุณแล้วตอนนี้ ทั้งลมหายใจที่ยังมีอยู่ ผู้คนที่ไว้วางใจได้ และอิสรภาพที่จะเลือกความเมตตา ความรู้คุณจะเปลี่ยนเช้าธรรมดาให้กลายเป็นศาลาอันสงบเย็น',
      he: 'עוד לפני שהיום מבקש ממך דבר, שים לב לאוצרות השקטים שכבר בידיך: נשימה חיה, אדם אחד שאפשר לסמוך עליו, והחירות לבחור בטוב. הכרת תודה הופכת בוקר רגיל למקדש.',
    },
    scripturalContext: {
      en: 'One of the most beloved morning blessings in Theravada Buddhist countries, chanted to anchor daily life in health, sufficiency, sincere friendship, and inner stillness.',
      th: 'หนึ่งในพุทธพจน์มงคลที่เป็นที่รักยิ่งในวัฒนธรรมพุทธเถรวาท ใช้เตือนใจยามเช้าให้เห็นคุณค่าของสุขภาพ ความพอเพียง มิตรภาพแท้ และความสงบใจ',
      he: 'אחת מברכות הבוקר האהובות ביותר במסורת הבודהיסטית, המזכירה לעגן את היום בבריאות, בהסתפקות, בידידות אמת ובשלווה.',
    },
    dailyPracticeTitle: {
      en: 'Morning Four-Treasure Bow',
      th: 'น้อมใจขอบคุณ ๔ ประการยามเช้า',
      he: 'הודיית ארבעת האוצרות של הבוקר',
    },
    dailyPracticeSteps: {
      en: 'Name softly before checking messages: one thing your body lets you do today, one simple comfort you already possess, and one person you are grateful to trust.',
      th: 'ก่อนเปิดดูข่าวสารยามเช้า เอ่ยขอบคุณในใจ ๓ สิ่ง: ร่างกายที่พาเราตื่นมาวันนี้ ความเรียบง่ายที่มีอยู่แล้ว และคนหนึ่งคนที่เราสบายใจที่ได้รู้จัก',
      he: 'לפני שאתה פותח הודעות, מנה בשקט: דבר אחד שגופך מאפשר לך היום, נוחות פשוטה שכבר יש לך, ואדם אחד שאתה מודה על האמון בו.',
    },
  },

  // ===================== RABBI (6 Focus Areas) =====================
  {
    id: 'rabbi_love',
    tradition: 'rabbi',
    focus: 'love',
    methodName: {
      en: 'Parashah & Sefirat Chesed (Loving-Kindness)',
      th: 'พาราชาห์และเซฟิราห์เคเซดแห่งความรักเมตตา',
      he: 'פרשת השבוע וספירת החסד',
    },
    sageAttribution: {
      en: 'Torah (Parashat Kedoshim) · Rabbi Akiva & Rashi',
      th: 'คัมภีร์โตราห์ (พาราชาต เคโดชิม) · แรบไบอากีวาและราชิ',
      he: 'תורה (פרשת קדושים) · רבי עקיבא ורש״י',
    },
    citation: {
      en: 'Leviticus 19:18 · Sifra Kedoshim (Rabbi Akiva)',
      th: 'เลวีนิติ ๑๙:๑๘ · คำอรรถาธิบายของแรบไบอากีวา',
      he: 'ויקרא י״ט, י״ח · ספרא קדושים (רבי עקיבא)',
    },
    originalScriptLabel: 'Hebrew (Tanakh)',
    originalScriptDir: 'rtl',
    originalScript: 'וְאָהַבְתָּ לְרֵעֲךָ כָּמוֹךָ אֲנִי יְהוָה',
    transliteration: 'Ve’ahavta lere’akha kamokha, ani Adonai.',
    quote: {
      en: 'You shall love your neighbor as yourself. Rabbi Akiva taught: This is the great all-encompassing principle of the Torah.',
      th: 'จงรักเพื่อนบ้านเหมือนรักตนเอง — แรบไบอากีวาสอนว่า นี่คือหลักการอันยิ่งใหญ่ที่ครอบคลุมหัวใจทั้งหมดของคัมภีร์โตราห์',
      he: 'וְאָהַבְתָּ לְרֵעֲךָ כָּמוֹךָ — רבי עקיבא אומר: זה כלל גדול בתורה.',
    },
    mentorReflection: {
      en: 'Notice the quiet mirror hidden in the Hebrew word “kamokha” (as yourself). In Kabbalah, the word Ahavah (love, אַהֲבָה) has the Gematria value 13—the exact same numerical value as Echad (one, אֶחָד). True love honors the dignity of the other without erasing your own soul.',
      th: 'สังเกตความหมายลึกซึ้งในคำภาษาฮีบรู “คาโมคา” (เหมือนตนเอง) ในสายคับบาลาห์ คำว่า อะฮาวาห์ (ความรัก) มีค่าเกมาเทรียเท่ากับ ๑๓ เท่ากับคำว่า เอคัด (ความเป็นหนึ่งเดียว) พอดี ความรักแท้จึงให้เกียรติผู้อื่นโดยไม่ลบล้างคุณค่าในจิตวิญญาณของคุณเอง',
      he: 'שים לב למראה העדינה הטמונה במילה ״כמוך״. בחכמת הקבלה, ערך הגימטריה של ״אהבה״ הוא 13—זהה בדיוק לערך של ״אחד״. אהבה אמיתית מכבדת את כבוד הזולת מבלי למחוק את נשמתך שלך.',
    },
    scripturalContext: {
      en: 'From Parashat Kedoshim in Leviticus 19, where holiness is placed directly inside everyday speech, fairness, and relationship rather than distant isolation.',
      th: 'จากพาราชาต เคโดชิม ในพระธรรมเลวีนิติ บทที่ ๑๙ ซึ่งวางความศักดิ์สิทธิ์ไว้ในคำพูด ความซื่อตรง และความสัมพันธ์ในชีวิตประจำวัน',
      he: 'מתוך פרשת קדושים (ויקרא י״ט), המציבה את הקדושה בתוך חיי היום-יום, בדיבור נקי, בהגינות ובקשר אנושי.',
    },
    dailyPracticeTitle: {
      en: 'Mussar Practice of Ayin Tovah (A Generous Eye)',
      th: 'ฝึกมุสซาร์มองด้วยสายตาอันเอื้ออารี (อายิน โตวาห์)',
      he: 'תרגול מוסר של עין טובה',
    },
    dailyPracticeSteps: {
      en: 'Before speaking to someone you love today, silently notice one unspoken effort they carry. Offer one specific sentence of genuine appreciation before sunset.',
      th: 'ก่อนสนทนากับคนที่คุณรักในวันนี้ สังเกตความเหน็ดเหนื่อยที่เขาไม่ค่อยพูดออกมา แล้วมอบคำขอบคุณที่จริงใจและเจาะจงอย่างน้อยหนึ่งประโยคก่อนตะวันตกดิน',
      he: 'לפני שתשוחח עם אדם קרוב היום, הבחן במאמץ שקט אחד שהוא נושא. הענק לו משפט אחד מדויק של הערכה כנה לפני השקיעה.',
    },
  },
  {
    id: 'rabbi_crossroads',
    tradition: 'rabbi',
    focus: 'crossroads',
    methodName: {
      en: 'Proverbs Wisdom & Sefirat Binah (Understanding)',
      th: 'ปัญญาสุภาษิตและเซฟิราห์บินาห์แห่งความเข้าใจ',
      he: 'חכמת משלי וספירת הבינה',
    },
    sageAttribution: {
      en: 'King Solomon (Mishlei) · Illuminated by Maimonides (Rambam)',
      th: 'กษัตริย์โซโลมอน (สุภาษิต) · แนวทางปราชญ์รัมบัม',
      he: 'שלמה המלך (משלי) · ברוח הרמב״ם',
    },
    citation: {
      en: 'Proverbs (Mishlei) 3:5–6',
      th: 'สุภาษิต (มิชเลย์) ๓:๕–๖',
      he: 'משלי ג׳, ה׳–ו׳',
    },
    originalScriptLabel: 'Hebrew (Tanakh)',
    originalScriptDir: 'rtl',
    originalScript: 'בְּטַח אֶל־יְהוָה בְּכָל־לִבֶּךָ וְאֶל־בִּינָתְךָ אַל־תִּשָּׁעֵן׃ בְּכָל־דְּרָכֶיךָ דָעֵהוּ וְהוּא יְיַשֵּׁר אֹרְחֹתֶיךָ',
    transliteration: "Betach el Adonai bekhol libekha, ve'el binatekha al tisha'en. Bekhol derakhekha da'ehu, vehu yeyasher orchotekha.",
    quote: {
      en: 'Trust in the Eternal with all your heart, and do not lean solely upon your own anxious calculation. In all your ways know Him, and He will make your paths straight.',
      th: 'จงวางใจด้วยสุดใจของเจ้า และอย่าพึ่งพาเพียงความกังวลจากการคำนวณของตน จงตระหนักถึงความดีงามในทุกวิถีทางของเจ้า แล้วหนทางของเจ้าจะราบรื่นกระจ่างชัด',
      he: 'בְּטַח אֶל־ה׳ בְּכָל־לִבֶּךָ וְאֶל־בִּינָתְךָ אַל־תִּשָּׁעֵן; בְּכָל־דְּרָכֶיךָ דָעֵהוּ וְהוּא יְיַשֵּׁר אֹרְחֹתֶיךָ.',
    },
    mentorReflection: {
      en: 'Maimonides reminds us that wisdom uses reason carefully—yet reason alone cannot foresee every bend in the road. Notice the Hebrew verb “da’ehu” (know Him intimately): bring your honest values into the decision itself, and clarity grows step by step as you walk.',
      th: 'ปราชญ์รัมบัมเตือนว่าเราควรใช้สติปัญญาไตร่ตรองอย่างรอบคอบ แต่เหตุผลเพียงอย่างเดียวไม่อาจมองเห็นทุกโค้งของชีวิต เมื่อเรานำความซื่อสัตย์และคุณค่าที่แท้จริงเข้ามาอยู่ในทุกก้าว ความชัดเจนจะค่อยๆ ปรากฏขึ้นขณะเดิน',
      he: 'הרמב״ם מלמד שהתבונה היא מתנה יקרה, אך החישוב לבדו אינו רואה כל פיתול בדרך. ״בכל דרכיך דעהו״—הכנס את היושרה והערכים שלך לתוך ההחלטה עצמה, והבהירות תתיישר צעד אחר צעד.',
    },
    scripturalContext: {
      en: 'Attributed to King Solomon in the Book of Proverbs, the Talmud (Berakhot 63a) calls the second half of this verse a tiny passage upon which all essential paths of life depend.',
      th: 'พระธรรมสุภาษิตแห่งกษัตริย์โซโลมอน คัมภีร์ทัลมุดยกย่องประโยคหลังของข้อนี้ว่าเป็นถ้อยคำสั้นๆ ที่รวบรวมแก่นแท้แห่งการดำเนินชีวิตทั้งหมดไว้',
      he: 'מתוך ספר משלי לשלמה המלך; התלמוד (ברכות ס״ג ע״א) מכנה את סופו של הפסוק ״פרשה קטנה שכל גופי תורה תלויין בה״.',
    },
    dailyPracticeTitle: {
      en: 'Evening Cheshbon HaNefesh (Gentle Soul Accounting)',
      th: 'ทบทวนใจยามเย็นอย่างอ่อนโยน (เคชบอน ฮาเนเฟช)',
      he: 'חשבון נפש עדין של ערב',
    },
    dailyPracticeSteps: {
      en: 'Write two short columns on paper: “What is in my honest effort” and “What I must release to Providence.” Take one calm action from the first column tomorrow morning.',
      th: 'จดสั้นๆ เป็น ๒ ช่อง: “สิ่งที่อยู่ในความพยายามอันสุจริตของฉัน” และ “สิ่งที่ฉันต้องวางใจปล่อยวาง” แล้วเลือกทำหนึ่งก้าวจากช่องแรกในเช้าวันพรุ่งนี้',
      he: 'רשום שתי עמודות קצרות: ״מה שביכולתי לעשות ביושר״ ו״מה שעליי להניח בידי ההשגחה״. בחר צעד רגוע אחד מהעמודה הראשונה למחר בבוקר.',
    },
  },
  {
    id: 'rabbi_peace',
    tradition: 'rabbi',
    focus: 'peace',
    methodName: {
      en: 'Psalms (Tehillim) & Menuchat HaNefesh',
      th: 'ภาวนาบทสดุดีเตฮิลลิมเพื่อความสงบจิตวิญญาณ',
      he: 'התבוננות בתהילים ומנוחת הנפש',
    },
    sageAttribution: {
      en: 'King David (Tehillim) · Echoed by the Baal Shem Tov',
      th: 'กษัตริย์ดาวิด (บทสดุดี) · แนวทางบาอัล เชม โตฟ',
      he: 'דוד המלך (תהילים) · ברוח הבעל שם טוב',
    },
    citation: {
      en: 'Psalm (Tehillim) 23:1–3',
      th: 'สดุดี (เตฮิลลิม) ๒๓:๑–๓',
      he: 'תהילים כ״ג, א׳–ג׳',
    },
    originalScriptLabel: 'Hebrew (Tehillim)',
    originalScriptDir: 'rtl',
    originalScript: 'יְהוָה רֹעִי לֹא אֶחְסָר׃ בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי עַל־מֵי מְנֻחוֹת יְנַהֲלֵנִי׃ נַפְשִׁי יְשׁוֹבֵב',
    transliteration: "Adonai ro'i lo echsar. Bin'ot deshe yarbitzeni, al mei menuchot yenahaleni. Nafshi yeshovev.",
    recitationLines: [
      {
        original: 'יְהוָה רֹעִי לֹא אֶחְסָר׃',
        transliteration: "Adonai ro'i lo echsar.",
        en: 'The Eternal is my shepherd; I shall not want.',
      },
      {
        original: 'בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי עַל־מֵי מְנֻחוֹת יְנַהֲלֵנִי׃',
        transliteration: "Bin'ot deshe yarbitzeni, al mei menuchot yenahaleni.",
        en: 'In green pastures He lets me rest; beside still waters He leads me.',
      },
      {
        original: 'נַפְשִׁי יְשׁוֹבֵב',
        transliteration: 'Nafshi yeshovev.',
        en: 'He restores my soul.',
      },
    ],
    quote: {
      en: 'The Eternal is my shepherd; I shall not want. Beside still waters He leads me; He restores my soul.',
      th: 'พระองค์ทรงเลี้ยงดูข้าพเจ้าดุจผู้เลี้ยงแกะ ข้าพเจ้าจะไม่ขัดสน พระองค์ทรงนำข้าพเจ้าไปริมสายน้ำอันสงบนิ่ง และทรงฟื้นฟูจิตวิญญาณของข้าพเจ้า',
      he: 'ה׳ רֹעִי לֹא אֶחְסָר. בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי, עַל־מֵי מְנֻחוֹת יְנַהֲלֵנִי. נַפְשִׁי יְשׁוֹבֵב.',
    },
    mentorReflection: {
      en: 'The Hebrew phrase “mei menuchot” literally means “waters of restfulness.” The Baal Shem Tov taught that peace does not wait until every storm vanishes from the earth—it enters the moment you remember you are accompanied, even in uncertain pastures.',
      th: 'วลีฮีบรู “เมย์ เมนูโคต” แปลตรงตัวว่า “สายน้ำแห่งความพักสงบ” บาอัล เชม โตฟสอนว่าความสงบไม่ต้องรอให้พายุทั้งหมดหายไปจากโลก แต่เริ่มต้นทันทีที่คุณระลึกได้ว่าคุณไม่ได้เดินลำพัง',
      he: 'הביטוי ״מי מנוחות״ מתאר מים שקטים המשיבים את הנשימה. הבעל שם טוב לימד שהשלווה אינה מחכה שכל סערה תיעלם—היא נכנסת ברגע שבו הלב זוכר שאינו צועד לבדו.',
    },
    scripturalContext: {
      en: 'Psalm 23 is recited across Jewish households on Shabbat afternoon and in moments when the heart longs for shelter, grounding, and quiet trust.',
      th: 'บทสดุดีที่ ๒๓ เป็นบทภาวนาที่อ่านกันในวันสะบาโตและในยามที่จิตใจต้องการความอุ่นใจ ความมั่นคง และการพักพิง',
      he: 'מזמור כ״ג בתהילים נאמר בקהילות ישראל בסעודה שלישית של שבת וברגעים שבהם הלב מבקש עוגן, שקט וביטחון.',
    },
    dailyPracticeTitle: {
      en: 'Read Psalm 23 Slowly Aloud',
      th: 'อ่านบทสดุดี ๒๓ ช้าๆ ด้วยเสียงอันสงบ',
      he: 'קריאה איטית של פרק כ״ג בתהילים',
    },
    dailyPracticeSteps: {
      en: 'Read the six short verses of Psalm 23 aloud at half your usual speaking speed, pausing for two breaths after “al mei menuchot — beside still waters.”',
      th: 'ค่อยๆ อ่านบทสดุดีที่ ๒๓ ออกเสียงเบาๆ ช้ากว่าปกติครึ่งหนึ่ง แล้วหยุดหายใจสบายๆ ๒ ครั้งหลังคำว่า “ริมสายน้ำอันสงบนิ่ง”',
      he: 'קרא בקול שקט ובחצי מהקצב הרגיל את ששת פסוקי מזמור כ״ג, ועצור לשתי נשימות אחרי המילים ״על מי מנוחות ינהלני״.',
    },
  },
  {
    id: 'rabbi_purpose',
    tradition: 'rabbi',
    focus: 'purpose',
    methodName: {
      en: 'Pirkei Avot (Ethics of the Fathers) & Mussar',
      th: 'จริยศาสตร์เปอร์เค อาวอต และมุสซาร์',
      he: 'פרקי אבות ועבודת המידות',
    },
    sageAttribution: {
      en: 'Rabbi Tarfon · Mishnah Pirkei Avot',
      th: 'แรบไบทาร์ฟอน · คัมภีร์มิชนาห์ เปอร์เค อาวอต',
      he: 'רבי טרפון · משנה פרקי אבות',
    },
    citation: {
      en: 'Pirkei Avot (Ethics of the Fathers) 2:16',
      th: 'เปอร์เค อาวอต (จริยศาสตร์บรรพชน) ๒:๑๖',
      he: 'משנה אבות ב׳, ט״ז',
    },
    originalScriptLabel: 'Hebrew (Mishnah)',
    originalScriptDir: 'rtl',
    originalScript: 'לֹא עָלֶיךָ הַמְּלָאכָה לִגְמֹר, וְלֹא אַתָּה בֶן חוֹרִין לִבָּטֵל מִמֶּנָּה',
    transliteration: 'Lo alekha hamelakhah ligmor, velo atah ben chorin libatel mimenah.',
    quote: {
      en: 'It is not your duty to finish the work, yet neither are you free to desist from it.',
      th: 'มิใช่หน้าที่ของเจ้าที่จะต้องทำงานทั้งหมดให้เสร็จสิ้นสมบูรณ์ แต่เจ้าก็มิได้มีอิสระที่จะละทิ้งมันไปเช่นกัน',
      he: 'לֹא עָלֶיךָ הַמְּלָאכָה לִגְמֹר, וְלֹא אַתָּה בֶן חוֹרִין לִבָּטֵל מִמֶּנָּה.',
    },
    mentorReflection: {
      en: 'How liberating are Rabbi Tarfon’s words! Burnout comes from believing the entire world rests on your shoulders; apathy comes from thinking your small part does not matter. Your calling is simply to lay your honest bricks today with dignity and let the generations carry the rest.',
      th: 'ถ้อยคำของแรบไบทาร์ฟอนช่างปลดปล่อยใจเหลือเกิน ความเหนื่อยล้าหมดไฟเกิดจากการคิดว่าโลกทั้งใบอยู่บนบ่าเราคนเดียว ส่วนความท้อแท้เกิดจากการคิดว่าส่วนเล็กๆ ของเราไม่มีความหมาย หน้าที่ของคุณคือวางอิฐในส่วนของคุณวันนี้ด้วยความซื่อตรงและสง่างามก็พอแล้ว',
      he: 'כמה משחררים דבריו של רבי טרפון! שחיקה נולדת מהתחושה שכל העולם על כתפיך; ייאוש נולד מהמחשבה שחלקך קטן מדי. שליחותך היא להניח היום את הלבנה הישרה שלך בכבוד ולהשאיר את השלם לבאות.',
    },
    scripturalContext: {
      en: 'Recorded in the Mishnah’s tractate Pirkei Avot (2nd century CE), this maxim anchors the Jewish ideal of Tikkun Olam—humble, persistent repair of the world.',
      th: 'บันทึกไว้ในคัมภีร์มิชนาห์หมวดเปอร์เค อาวอต เป็นหัวใจของแนวคิดติกคุน โอลัม คือการร่วมซ่อมแซมและดูแลโลกด้วยความถ่อมตนและสม่ำเสมอ',
      he: 'נשנה במסכת אבות שבמשנה, ומהווה יסוד לתפיסת תיקון העולם—עשייה מתמדת, ענווה ומלאת אחריות.',
    },
    dailyPracticeTitle: {
      en: 'Lay One Honest Brick (Sefirat Yesod)',
      th: 'วางอิฐหนึ่งก้อนด้วยใจมั่นคง (เซฟิราห์เยโซด)',
      he: 'הנחת לבנה אחת ביושר (ספירת יסוד)',
    },
    dailyPracticeSteps: {
      en: 'Identify one meaningful step in your craft or responsibility today. Give it 25 calm, undivided minutes—then step back without guilt, trusting that today’s portion is complete.',
      th: 'เลือกหนึ่งก้าวที่มีคุณค่าในงานหรือหน้าที่ของคุณวันนี้ ทุ่มเทอย่างสงบโดยไม่วอกแวก ๒๕ นาที แล้วอนุญาตให้ตัวเองพักอย่างสบายใจว่าส่วนของวันนี้สมบูรณ์แล้ว',
      he: 'בחר צעד משמעותי אחד בעשייתך היום. הקדש לו 25 דקות שקטות וממוקדות—ואז עצור בלי אשמה, בידיעה שחלקך להיום הושלם.',
    },
  },
  {
    id: 'rabbi_healing',
    tradition: 'rabbi',
    focus: 'healing',
    methodName: {
      en: 'Psalms Comfort & Breslov Resilience',
      th: 'คำปลอบโยนจากบทสดุดีและปัญญาแรบไบนาคมัน',
      he: 'נחמת תהילים וחוסן ברסלב',
    },
    sageAttribution: {
      en: 'King David (Tehillim) · Echoed by Rabbi Nachman of Breslov',
      th: 'กษัตริย์ดาวิด · สืบสานโดยแรบไบนาคมันแห่งเบรสโลฟ',
      he: 'דוד המלך (תהילים) · וברוח רבי נחמן מברסלב',
    },
    citation: {
      en: 'Psalm (Tehillim) 34:19 · Likutey Moharan II:48',
      th: 'สดุดี (เตฮิลลิม) ๓๔:๑๙ · แรบไบนาคมันแห่งเบรสโลฟ',
      he: 'תהילים ל״ד, י״ט · ליקוטי מוהר״ן תנינא מ״ח',
    },
    originalScriptLabel: 'Hebrew (Tanakh)',
    originalScriptDir: 'rtl',
    originalScript: 'קָרוֹב יְהוָה לְנִשְׁבְּרֵי־לֵב וְאֶת־דַּכְּאֵי־רוּחַ יוֹשִׁיעַ',
    transliteration: "Karov Adonai lenishberei-lev, ve'et dakei-ruach yoshia.",
    quote: {
      en: 'The Eternal is close to the brokenhearted, and saves those whose spirit is crushed. (And Rabbi Nachman taught: There is nothing so whole as a broken heart.)',
      th: 'พระองค์ทรงสถิตใกล้ชิดผู้ที่หัวใจแตกสลาย และทรงโอบอุ้มผู้ที่จิตวิญญาณบอบช้ำ — ดั่งคำกล่าวของปราชญ์ว่า ไม่มีสิ่งใดจะสมบูรณ์บริสุทธิ์เท่าหัวใจที่แตกสลายอย่างจริงใจ',
      he: 'קָרוֹב ה׳ לְנִשְׁבְּרֵי־לֵב, וְאֶת־דַּכְּאֵי־רוּחַ יוֹשִׁיעַ. (והעיקר לא לפחד כלל.)',
    },
    mentorReflection: {
      en: 'You do not have to pretend your heart is unbroken to stand in sacred light. In Hasidic wisdom, a crack in the vessel is not failure—it is where honesty lives and where comfort enters most closely. Walk across the narrow bridge one gentle step at a time.',
      th: 'คุณไม่จำเป็นต้องแสร้งทำเป็นไม่เจ็บปวดเพื่อจะคู่ควรกับแสงสว่าง ในปัญญาฮาซิดิก รอยร้าวในภาชนะมิใช่ความพ่ายแพ้ แต่คือจุดที่ความจริงใจอาศัยอยู่และเป็นที่ซึ่งคำปลอบประโลมเข้าถึงได้ใกล้ที่สุด ค่อยๆ ก้าวข้ามสะพานแคบนี้ทีละก้าวอย่างอ่อนโยน',
      he: 'אינך צריך להעמיד פנים שלבך שלם כדי לעמוד באור. בחכמת החסידות, סדק בכלי אינו כישלון—הוא המקום שבו הכנות חיה ובו הנחמה קרובה מכל. צעד על הגשר הצר צעד עדין אחד בכל פעם.',
    },
    scripturalContext: {
      en: 'Psalm 34:19 is paired in Hasidic contemplative study with Rabbi Nachman of Breslov’s practice of Hitbodedut—speaking honestly from the heart in quiet solitude.',
      th: 'บทสดุดี ๓๔:๑๙ มักถูกศึกษาร่วมกับการภาวนาฮิตโบเดดุตของแรบไบนาคมัน คือการพูดคุยระบายความในใจอย่างซื่อตรงในความสงบเงียบ',
      he: 'פסוק זה מלווה במסורת החסידות את תרגול ההתבודדות של רבי נחמן—שיחה כנה, פשוטה ושקטה מהלב.',
    },
    dailyPracticeTitle: {
      en: 'Two Minutes of Quiet Hitbodedut (Honest Heart-Talk)',
      th: 'สนทนาจากหัวใจอย่างซื่อตรง ๒ นาที (ฮิตโบเดดุต)',
      he: 'שתי דקות של התבודדות שקטה',
    },
    dailyPracticeSteps: {
      en: 'Step into a quiet corner or look at the sky. In plain, everyday words—no formal phrasing needed—whisper one honest sentence about what hurts today and one small hope you still hold.',
      th: 'หามุมเงียบๆ หรือมองออกไปบนท้องฟ้า แล้วพูดในใจด้วยภาษาธรรมดาที่สุดหนึ่งประโยคถึงสิ่งที่เจ็บปวดวันนี้ และหนึ่งความหวังเล็กๆ ที่ยังหลงเหลืออยู่',
      he: 'מצא פינה שקטה או הבט אל השמיים. במילים פשוטות משלך—ללא ניסוח רשמי—לחש משפט כנה אחד על הכאב של היום ותקווה קטנה אחת שאתה עדיין מחזיק.',
    },
  },
  {
    id: 'rabbi_blessing',
    tradition: 'rabbi',
    focus: 'blessing',
    methodName: {
      en: 'Birkat Kohanim & Zohar Light Reflection',
      th: 'คำอวยพรบีร์กัต โคฮานิม และแสงแห่งโซฮาร์',
      he: 'ברכת כהנים והתבוננות באור הזוהר',
    },
    sageAttribution: {
      en: 'Torah (Parashat Naso) · Classical Zohar III:147b',
      th: 'คัมภีร์โตราห์ (พาราชาต นาโซ) · คัมภีร์โซฮาร์',
      he: 'תורה (פרשת נשא) · זוהר חלק ג׳ קמ״ז ע״ב',
    },
    citation: {
      en: 'Numbers (Bamidbar) 6:24–26',
      th: 'กันดารวิถี (บามิดบาร์) ๖:๒๔–๒๖',
      he: 'במדבר ו׳, כ״ד–כ״ו',
    },
    originalScriptLabel: 'Hebrew (Torah)',
    originalScriptDir: 'rtl',
    originalScript: 'יְבָרֶכְךָ יְהוָה וְיִשְׁמְרֶךָ׃ יָאֵר יְהוָה פָּנָיו אֵלֶיךָ וִיחֻנֶּךָּ׃ יִשָּׂא יְהוָה פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם',
    transliteration: "Yevarekhekha Adonai veyishmerekha. Ya'er Adonai panav elekha vichuneka. Yisa Adonai panav elekha veyasem lekha shalom.",
    quote: {
      en: 'May the Eternal bless you and guard you; may the Eternal shine light upon you and be gracious to you; may the Eternal turn toward you and grant you peace.',
      th: 'ขอพระองค์ทรงอวยพรและพิทักษ์รักษาเจ้า ขอทรงทอแสงสว่างและพระกรุณาสู่เจ้า ขอทรงผินพระพักตร์สู่เจ้าและประทานสันติสุข (ชาโลม) แก่เจ้า',
      he: 'יְבָרֶכְךָ ה׳ וְיִשְׁמְרֶךָ. יָאֵר ה׳ פָּנָיו אֵלֶיךָ וִיחֻנֶּךָּ. יִשָּׂא ה׳ פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם.',
    },
    mentorReflection: {
      en: 'The Zohar notes that this ancient threefold blessing ascends from 3 words, to 5 words, to 7 words—ending on the single crowning vessel of Shalom (wholeness and peace). Without inner peace, even abundance feels restless; with Shalom, even a simple day shines.',
      th: 'คัมภีร์โซฮาร์ชี้ว่าคำอวยพรโบราณ ๓ วรรคนี้เรียงจาก ๓ คำ เป็น ๕ คำ และ ๗ คำ โดยจบลงที่คำว่า “ชาโลม” (สันติและความสมบูรณ์) หากไร้ความสงบในใจ แม้มีทรัพย์มากก็ยังว้าวุ่น แต่เมื่อมีชาโลม แม้วันธรรมดาก็เปล่งประกาย',
      he: 'הזוהר מציין שהברכה המשולשת עולה משלוש מילים, לחמש ולשבע—ומסתיימת בכלי השלם מכל: שלום. בלעדיו גם שפע רב נותר חסר מנוחה; ועמו, גם יום פשוט מאיר.',
    },
    scripturalContext: {
      en: 'One of the oldest continuously preserved biblical blessings in history (also found inscribed on the 7th-century BCE Ketef Hinnom silver scrolls in Jerusalem), spoken by parents over their children every Friday evening.',
      th: 'หนึ่งในบทอวยพรที่เก่าแก่ที่สุดในประวัติศาสตร์ (พบจารึกบนม้วนเงินโบราณในเยรูซาเล็ม) ซึ่งพ่อแม่ชาวยิวยังคงใช้อวยพรบุตรหลานทุกเย็นวันศุกร์จนถึงปัจจุบัน',
      he: 'מן הברכות העתיקות ביותר בהיסטוריה (החקוקה גם על לוחיות הכסף מכתף הינום בירושלים), הנאמרת מדי ליל שבת בברכת הבנים והבנות.',
    },
    dailyPracticeTitle: {
      en: 'Modeh Ani Morning Gratitude & Peace Blessing',
      th: 'เอ่ยคำขอบคุณยามตื่น (โมเดห์ อานี)',
      he: 'הודיית ״מודה אני״ וברכת שלום',
    },
    dailyPracticeSteps: {
      en: 'Pause before stepping into your busy hours. Whisper thankfulness for waking with renewed spirit, and silently send the final word—“Shalom” (peace)—to one person on your mind.',
      th: 'หยุดนิ่งสักครู่ก่อนเริ่มชั่วโมงอันเร่งรีบ ขอบคุณที่ได้ตื่นขึ้นมาด้วยพลังใจใหม่ แล้วส่งคำว่า “ชาโลม” (ขอให้มีความสงบสุข) ในใจถึงคนหนึ่งคนที่คุณนึกถึง',
      he: 'עצור לרגע לפני שעות העומס. הודה על הנשמה שהוחזרה בך הבוקר, ושלח בלבך את המילה ״שלום״ לאדם אחד שעולה במחשבתך.',
    },
  },

  // ===================== PRIEST (6 Focus Areas) =====================
  {
    id: 'priest_love',
    tradition: 'priest',
    focus: 'love',
    methodName: {
      en: 'Lectio Divina & Franciscan Charity',
      th: 'เลกติโอ ดิวินา และเมตตากรุณาแนวนักบุญฟรังซิส',
      he: 'לקטיו דיווינה וחמלת פרנציסקוס',
    },
    sageAttribution: {
      en: 'New Testament Epistles · Echoed by St. Francis of Assisi',
      th: 'พระคัมภีร์พันธสัญญาใหม่ · จิตวิญญาณนักบุญฟรังซิสแห่งอัสซีซี',
      he: 'הברית החדשה · ברוח פרנציסקוס מאסיזי',
    },
    citation: {
      en: '1 Corinthians 13:4–7',
      th: '๑ โครินธ์ ๑๓:๔–๗',
      he: 'האיגרת הראשונה אל הקורינתים י״ג, ד׳–ז׳',
    },
    originalScriptLabel: 'Koine Greek (Novum Testamentum)',
    originalScriptDir: 'ltr',
    originalScript: 'Ἡ ἀγάπη μακροθυμεῖ, χρηστεύεται ἡ ἀγάπη, οὐ ζηλοῖ, οὐ περπερεύεται, οὐ φυσιοῦται.',
    transliteration: 'He agape makrothymei, chresteuetai he agape, ou zeloi, ou perpereuetai, ou physioutai.',
    quote: {
      en: 'Love is patient and kind; love does not envy or boast; it is not arrogant or rude. It bears all things, hopes all things, endures all things.',
      th: 'ความรักนั้นก็อดทนนานและกระทำคุณให้ ความรักไม่อิจฉา ไม่อวดตัว ไม่หยิ่งผยอง ย่อมทนได้ทุกอย่าง มีความหวังอยู่เสมอ และอดทนได้ในทุกสิ่ง',
      he: 'האהבה סבלנית וטובה; האהבה אינה מקנאה ואינה מתפארת; היא נושאת הכול, מקווה לכול ועומדת בכול.',
    },
    mentorReflection: {
      en: 'Notice the Greek word “makrothymei”—literally “long-tempered” or “having a spacious heart.” St. Francis prayed to seek first to understand rather than to be understood. Today, let love be practiced not as grand emotion, but as gentle patience in one small conversation.',
      th: 'สังเกตคำภาษากรีก “มาโครธูเม” ซึ่งหมายถึง “การมีหัวใจที่กว้างขวางและอดทนรอได้” นักบุญฟรังซิสอธิษฐานขอให้เราปรารถนาที่จะเข้าใจผู้อื่นมากกว่าเรียกร้องให้ใครเข้าใจเรา วันนี้ลองฝึกความรักผ่านความอ่อนโยนในบทสนทนาเล็กๆ สักครั้งหนึ่ง',
      he: 'המילה היוונית ״מקרותימיי״ משמעה לב רחב וארוך רוח. פרנציסקוס מאסיזי התפלל לבקש להבין יותר מאשר להיות מובן. היום, תרגל אהבה לא כרגש סוער, אלא כסבלנות עדינה בשיחה קטנה אחת.',
    },
    scripturalContext: {
      en: 'Written by St. Paul to a divided community in Corinth, this hymn of Agape describes self-giving love as a concrete daily virtue rather than passing sentiment.',
      th: 'บทเพลงแห่งความรัก (อากาเป) นี้เขียนถึงชุมชนที่กำลังขัดแย้งในเมืองโครินธ์ เพื่อชี้ว่าความรักแท้คือคุณธรรมที่ลงมือปฏิบัติจริงทุกวัน มิใช่เพียงอารมณ์ชั่วครู่',
      he: 'המנון האגאפה נכתב לקהילה מפולגת בקורינתוס כדי לתאר אהבה מעשית ויומיומית כמידה מוסרית ולא רק כתחושה חולפת.',
    },
    dailyPracticeTitle: {
      en: 'St. Francis Peace Instrument Prayer',
      th: 'คำภาวนาแห่งสันติของนักบุญฟรังซิส',
      he: 'תפילת השלום ברוח פרנציסקוס',
    },
    dailyPracticeSteps: {
      en: 'Before answering a tense message or meeting a family member, pause and whisper: “Where there is injury, let me bring gentleness; where there is doubt, let me bring steady care.”',
      th: 'ก่อนตอบข้อความที่ตึงเครียดหรือก่อนพบคนในครอบครัว หยุดหายใจเบาๆ แล้วตั้งจิตว่า “ณ ที่ใดมีความขุ่นเคือง ขอให้ฉันนำความอ่อนโยนไปสู่ที่นั่น”',
      he: 'לפני מענה להודעה מתוחה או מפגש משפחתי, עצור ולחש: ״במקום שיש פגיעה, תן לי להביא עדינות; במקום שיש ספק, תן לי להביא אכפתיות שקטה.״',
    },
  },
  {
    id: 'priest_crossroads',
    tradition: 'priest',
    focus: 'crossroads',
    methodName: {
      en: 'Ignatian Discernment of Spirits',
      th: 'การไตร่ตรองจิตตามแนวนักบุญอิกญาซีโอ',
      he: 'הבחנת רוחות איגנציאנית',
    },
    sageAttribution: {
      en: 'Ecclesiastes (Qoheleth) · Paired with Ignatian Discernment',
      th: 'ปัญญาจารย์ · ผสานแนวทางไตร่ตรองจิตอิกญาซีโอ',
      he: 'קהלת · בליווי תרגול ההבחנה האיגנציאני',
    },
    citation: {
      en: 'Ecclesiastes 3:1 & 3:11',
      th: 'ปัญญาจารย์ ๓:๑ และ ๓:๑๑',
      he: 'קהלת ג׳, א׳ ו-י״א',
    },
    originalScriptLabel: 'Latin (Vulgate)',
    originalScriptDir: 'ltr',
    originalScript: 'Omnia tempus habent, et suis spatiis transeunt universa sub caelo.',
    transliteration: 'Omnia tempus habent, et suis spatiis transeunt universa sub caelo.',
    quote: {
      en: 'For everything there is a season, and a time for every matter under heaven... He has made everything fitting in its own time.',
      th: 'มีฤดูกาลสำหรับทุกสิ่ง และมีวาระสำหรับเรื่องราวทั้งปวงภายใต้ฟ้าสวรรค์... พระองค์ทรงกระทำให้ทุกสิ่งงดงามเหมาะสมตามกาลเวลาของมัน',
      he: 'לַכֹּל זְמָן וְעֵת לְכָל־חֵפֶץ תַּחַת הַשָּׁמָיִם... אֶת־הַכֹּל עָשָׂה יָפֶה בְעִתּוֹ.',
    },
    mentorReflection: {
      en: 'In Ignatian discernment, we do not judge a choice by noisy urgency—we listen for quiet consolation versus anxious constriction. Ask yourself which option expands your heart toward honesty, peace, and service over the long season, not just tonight.',
      th: 'ในการไตร่ตรองจิตตามแนวนักบุญอิกญาซีโอ เราไม่ตัดสินใจจากความเร่งรัดที่วุ่นวาย แต่ฟังความแตกต่างระหว่าง “ความอุ่นใจที่เปิดกว้าง” กับ “ความอึดอัดที่บีบรัด” ลองถามใจว่าทางใดทำให้ใจคุณซื่อตรง สงบ และงอกงามในระยะยาว',
      he: 'בהבחנת הרוחות האיגנציאנית איננו שופטים החלטה לפי דחיפות רועשת, אלא מקשיבים לנחמה השקטה מול הכיווץ החרד. שאל איזו אפשרות מרחיבה את לבך לכנות ולשלווה לאורך זמן.',
    },
    scripturalContext: {
      en: 'Ecclesiastes 3 invites humility before life’s seasons; Christian contemplative tradition pairs it with the daily Examen to notice where lasting peace quietly settles.',
      th: 'ปัญญาจารย์บทที่ ๓ ชวนให้เรานอบน้อมต่อจังหวะฤดูกาลของชีวิต และในสายภาวนาคริสต์มักนำมาคู่กับการทบทวนใจ (Examen) เพื่อสังเกตว่าสันติสุขที่แท้จริงตกผลึก ณ จุดใด',
      he: 'פרק ג׳ בקהלת מזמין ענווה מול עונות החיים, ובמסורת ההתבוננות הנוצרית הוא מלווה את תרגול ה״אקזאמן״ היומי.',
    },
    dailyPracticeTitle: {
      en: 'Five-Minute Ignatian Consolation Check',
      th: 'ทบทวนใจ ๕ นาทีฟังเสียงแห่งความสงบ',
      he: 'בדיקת נחמה פנימית של חמש דקות',
    },
    dailyPracticeSteps: {
      en: 'Sit quietly and imagine already having chosen Option A for a full minute; notice if your breath softens or tightens. Then do the same for Option B. Notice where deep quietness rests.',
      th: 'นั่งเงียบๆ แล้วลองจินตนาการว่าคุณเลือกทางที่ ๑ อยู่กับความรู้สึกนั้น ๑ นาที สังเกตว่าลมหายใจโล่งขึ้นหรือเกร็ง จากนั้นทำเช่นเดียวกันกับทางที่ ๒ แล้วฟังว่าความสงบลึกๆ อยู่ที่ใด',
      he: 'שב בשקט ודמיין שכבר בחרת באפשרות א׳ למשך דקה; שים לב אם הנשימה מתרככת או נדרכת. עשה זאת גם עבור אפשרות ב׳, והבחן היכן שוכן השקט העמוק.',
    },
  },
  {
    id: 'priest_peace',
    tradition: 'priest',
    focus: 'peace',
    methodName: {
      en: 'Psalm Contemplation & Teresian Stillness',
      th: 'ภาวนาบทสดุดีและความนิ่งสงบของนักบุญเทเรซา',
      he: 'התבוננות בתהילים ושלוות תרזה מאווילה',
    },
    sageAttribution: {
      en: 'Book of Psalms · Echoed by St. Teresa of Ávila',
      th: 'พระธรรมสดุดี · จิตวิญญาณนักบุญเทเรซาแห่งอาวิลา',
      he: 'ספר תהילים · ברוח תרזה מאווילה',
    },
    citation: {
      en: 'Psalm 46:10 · St. Teresa of Ávila (“Nada te turbe”)',
      th: 'สดุดี ๔๖:๑๐ · บทภาวนานักบุญเทเรซาแห่งอาวิลา',
      he: 'תהילים מ״ו, י״א · תרזה מאווילה',
    },
    originalScriptLabel: 'Latin (Vulgate)',
    originalScriptDir: 'ltr',
    originalScript: 'Vacate et videte quoniam ego sum Deus.',
    transliteration: 'Vacate et videte quoniam ego sum Deus.',
    quote: {
      en: 'Be still, and know that I am God. (As St. Teresa whispered: Let nothing disturb you, let nothing frighten you; all things are passing; patience obtains all things.)',
      th: 'จงนิ่งเสีย และรู้เถิดว่าเราคือพระเจ้า — ดั่งบทภาวนาของนักบุญเทเรซาที่ว่า อย่าให้สิ่งใดรบกวนใจเธอ อย่าให้สิ่งใดทำให้เธอหวาดกลัว ทุกสิ่งล้วนผ่านไป ความอดทนย่อมนำพาทุกสิ่งสู่ความงดงาม',
      he: 'הַרְפּוּ וּדְעוּ כִּי־אָנֹכִי אֱלֹהִים. (ואל יבהילך דבר—הכול חולף, והסבלנות משיגה הכול.)',
    },
    mentorReflection: {
      en: 'The Latin verb “vacate” means to unclench your grip and leave an open room. Peace is not something you must manufacture by trying harder; it is what arrives the moment you lay down the urge to control every outcome.',
      th: 'รากศัพท์ละติน “vacate” หมายถึงการคลายมือที่กำแน่นแล้วเปิดพื้นที่ว่างให้ใจได้หายใจ ความสงบมิใช่สิ่งที่ต้องฝืนพยายามสร้าง แต่จะค่อยๆ เข้ามาทันทีที่คุณวางความอยากควบคุมทุกผลลัพธ์ลง',
      he: 'הפועל הלטיני ״vacate״ פירושו להרפות את האחיזה ולהשאיר חדר פתוח. שלווה אינה דבר שמייצרים במאמץ יתר—היא מגיעה ברגע שמשחררים את הצורך לשלוט בכל תוצאה.',
    },
    scripturalContext: {
      en: 'Psalm 46 was composed as a song of refuge amid upheaval; St. Teresa of Ávila kept her bookmark poem “Nada te turbe” inside her breviary for daily reassurance.',
      th: 'สดุดี ๔๖ เป็นบทเพลงแห่งที่ลี้ภัยในยามชีวิตผันผวน และนักบุญเทเรซาแห่งอาวิลาได้เขียนบทภาวนา “Nada te turbe” ไว้คั่นหนังสือสวดมนต์เพื่อเตือนใจทุกวัน',
      he: 'מזמור מ״ו נכתב כשיר מחסה בעת טלטלה; תרזה מאווילה שמרה את תפילת הסימנייה שלה בתוך ספר התפילות לחיזוק יומיומי.',
    },
    dailyPracticeTitle: {
      en: 'Open-Palms Lectio Divina Pause',
      th: 'พักใจแบฝ่ามือแบบเลกติโอ ดิวินา',
      he: 'עצירת כפות ידיים פתוחות',
    },
    dailyPracticeSteps: {
      en: 'Rest both hands open on your lap, palms upward. Slowly repeat the phrase “Be still and know,” dropping one word each exhale until only quiet stillness remains.',
      th: 'วางมือทั้งสองหงายเบาๆ บนตัก ค่อยๆ ระลึกในใจช้าๆ ว่า “จงนิ่งสงบ... จงนิ่ง... สงบ...” ตามจังหวะลมหายใจออก จนเหลือเพียงความเงียบอันอบอุ่น',
      he: 'הנח את שתי כפות הידיים פתוחות כלפי מעלה. חזור בשקט על המילים ״הרפה ודע״, ושחרר את המתח בכל נשיפה.',
    },
  },
  {
    id: 'priest_purpose',
    tradition: 'priest',
    focus: 'purpose',
    methodName: {
      en: 'Gospel Parable & Thomistic Vocation',
      th: 'อุปมาพระวรสารและคุณธรรมงานของนักบุญโทมัส อไควนัส',
      he: 'משל הבשורה וייעוד לפי תומאס אקווינס',
    },
    sageAttribution: {
      en: 'Gospel of Matthew · Illuminated by St. Thomas Aquinas',
      th: 'พระวรสารนักบุญมัทธิว · แนวคิดนักบุญโทมัส อไควนัส',
      he: 'הבשורה על פי מתי · ברוח תומאס אקווינס',
    },
    citation: {
      en: 'Matthew 5:14–16 (Sermon on the Mount)',
      th: 'มัทธิว ๕:๑๔–๑๖ (คำเทศนาบนภูเขา)',
      he: 'מתי ה׳, י״ד–ט״ז (הדרשה על ההר)',
    },
    originalScriptLabel: 'Koine Greek (Novum Testamentum)',
    originalScriptDir: 'ltr',
    originalScript: 'Ὑμεῖς ἐστε τὸ φῶς τοῦ κόσμου. Οὐ δύναται πόλις κρυβῆναι ἐπάνω ὄρους κειμένη.',
    transliteration: 'Hymeis este to phos tou kosmou. Ou dynatai polis krybenai epano orous keimene.',
    quote: {
      en: 'You are the light of the world. A city set on a hill cannot be hidden... Let your light shine before others, that they may see your good works.',
      th: 'ท่านทั้งหลายเป็นความสว่างของโลก นครซึ่งอยู่บนภูเขาจะปิดบังไว้ไม่ได้... จงส่องสว่างแก่คนทั้งปวงเพื่อเขาจะได้เห็นความดีที่ท่านกระทำ',
      he: 'אתם אור העולם. עיר השוכנת על הר אינה יכולה להסתתר... כך יאיר אורכם לפני בני האדם ויראו את מעשיכם הטובים.',
    },
    mentorReflection: {
      en: 'St. Thomas Aquinas taught that grace does not destroy your natural gifts—it refines and elevates them. You were not given your quiet talents to hide them under self-doubt. Shine simply and steadily where you have been planted.',
      th: 'นักบุญโทมัส อไควนัสสอนว่าพระหรรษทานมิได้ทำลายพรสวรรค์ตามธรรมชาติของเรา แต่ช่วยขัดเกลาและยกชูให้สูงขึ้น คุณไม่ได้รับความสามารถมาเพื่อซ่อนไว้ใต้ความสงสัยในตนเอง จงส่องแสงอย่างเรียบง่ายและมั่นคง ณ ที่ที่คุณยืนอยู่',
      he: 'תומאס אקווינס לימד שהחסד אינו מוחק את כישרונותיך הטבעיים—הוא מלטש ומרומם אותם. לא קיבלת את מתנותיך כדי להסתיר אותן מתחת לספק עצמי. האר בפשטות ובעקביות במקום שבו נשתלת.',
    },
    scripturalContext: {
      en: 'Spoken during the Sermon on the Mount, the metaphor of a lamp on a stand calls ordinary people—not only rulers or scholars—to illuminate their homes and vocations.',
      th: 'จากคำเทศนาบนภูเขา อุปมาตะเกียงบนเชิงตะเกียงเตือนใจว่าทุกคนไม่ว่าจะประกอบอาชีพใด ล้วนสามารถเป็นแสงสว่างให้บ้านและผู้คนรอบข้างได้',
      he: 'בדרשה על ההר, משל המנורה קורא לאנשים פשוטים בחיי היום-יום להאיר את ביתם ועשייתם ביושר ובנדיבות.',
    },
    dailyPracticeTitle: {
      en: 'Dedicate Your First Hour of Work',
      th: 'ถวายชั่วโมงแรกของงานด้วยใจตั้งมั่น',
      he: 'הקדשת השעה הראשונה של העשייה',
    },
    dailyPracticeSteps: {
      en: 'Before opening your workload, offer one quiet intention: “May my work today bring clarity, fairness, and warmth to whoever it touches.”',
      th: 'ก่อนเริ่มงานวันนี้ ตั้งเจตนาสั้นๆ ในใจว่า “ขอให้งานของฉันวันนี้มอบความชัดเจน ความเป็นธรรม และความอบอุ่นแก่ทุกคนที่เกี่ยวข้อง”',
      he: 'לפני פתיחת יום העבודה, קבע כוונה שקטה אחת: ״מי ייתן ועשייתי היום תביא בהירות, הגינות וחום לכל מי שהיא נוגעת בו.״',
    },
  },
  {
    id: 'priest_healing',
    tradition: 'priest',
    focus: 'healing',
    methodName: {
      en: 'Psalm of Comfort & Augustinian Hope',
      th: 'บทสดุดีแห่งการเยียวยาและความหวังของนักบุญออกัสติน',
      he: 'תהילים של ריפוי ותקוות אוגוסטינוס',
    },
    sageAttribution: {
      en: 'Book of Psalms · Echoed by St. Augustine of Hippo',
      th: 'พระธรรมสดุดี · จิตวิญญาณนักบุญออกัสติน',
      he: 'ספר תהילים · ברוח אוגוסטינוס הקדוש',
    },
    citation: {
      en: 'Psalm 147:3 · St. Augustine (Confessions)',
      th: 'สดุดี ๑๔๗:๓ · นักบุญออกัสติน',
      he: 'תהילים קמ״ז, ג׳ · אוגוסטינוס',
    },
    originalScriptLabel: 'Latin (Vulgate)',
    originalScriptDir: 'ltr',
    originalScript: 'Qui sanat contritos corde, et alligat contritiones eorum.',
    transliteration: 'Qui sanat contritos corde, et alligat contritiones eorum.',
    quote: {
      en: 'He heals the brokenhearted, and binds up their wounds.',
      th: 'พระองค์ทรงรักษาผู้ที่ชอกช้ำระกำใจ และทรงพันผ้าปิดบาดแผลของเขาทั้งหลายอย่างอ่อนโยน',
      he: 'הָרֹפֵא לִשְׁבוּרֵי לֵב, וּמְחַבֵּשׁ לְעַצְּבוֹתָם.',
    },
    mentorReflection: {
      en: 'St. Augustine wrote candidly of his own tears after losing those dearest to him, discovering that sorrow is not the opposite of faith—it is love with nowhere to rest yet. Let your wounds be tended gently, without rushing past grief.',
      th: 'นักบุญออกัสตินเคยบันทึกน้ำตาของตนเองอย่างซื่อตรงหลังสูญเสียคนที่รักยิ่ง และค้นพบว่าความโศกเศร้ามิใช่สิ่งตรงข้ามกับศรัทธา แต่คือความรักที่กำลังหาที่พักพิง จงปล่อยให้บาดแผลได้รับการดูแลอย่างอ่อนโยนโดยไม่ต้องเร่งรีบ',
      he: 'אוגוסטינוס כתב בכנות על דמעותיו לאחר אובדן יקיריו, וגילה שהצער אינו ניגוד לאמונה—הוא אהבה שמחפשת מנוחה. הנח לפצעיך להיחבש בעדינות, מבלי להאיץ את האבל.',
    },
    scripturalContext: {
      en: 'Psalm 147 pairs the tenderness of binding up a single grieving heart with the grandeur of counting and naming the stars (verse 4)—reminding the sufferer they are never overlooked.',
      th: 'สดุดี ๑๔๗ วางภาพการเยียวยาหัวใจที่แตกสลายไว้เคียงข้างการนับและเรียกชื่อดวงดาวในข้อถัดไป เพื่อย้ำว่าความเจ็บปวดของคนธรรมดาไม่เคยถูกละเลย',
      he: 'מזמור קמ״ז מציב את חבישת הלב השבור לצד מניית הכוכבים ושמותיהם בפסוק הבא—תזכורת לכך שאף כאב אנושי אינו נשכח.',
    },
    dailyPracticeTitle: {
      en: 'Light a Quiet Candle of Remembrance',
      th: 'จุดเทียนรำลึกและอธิษฐานอย่างสงบ',
      he: 'הדלקת נר שקט של זיכרון ונחמה',
    },
    dailyPracticeSteps: {
      en: 'Light a small candle (or gaze gently at soft evening light), speak the name of what you grieve or miss, and read Psalm 147:3–4 once with unhurried tenderness.',
      th: 'จุดเทียนเล่มเล็กหรือมองแสงยามเย็นอย่างสงบ เอ่ยชื่อสิ่งที่คุณคิดถึงหรือกำลังเยียวยา แล้วอ่านสดุดี ๑๔๗:๓–๔ ช้าๆ ด้วยความอ่อนโยนต่อตนเอง',
      he: 'הדלק נר קטן או הבט באור ערב רך, הזכר בשקט את מה שכואב או חסר, וקרא פעם אחת בנחת את תהילים קמ״ז ג׳–ד׳.',
    },
  },
  {
    id: 'priest_blessing',
    tradition: 'priest',
    focus: 'blessing',
    methodName: {
      en: 'Morning Psalm & Canticle of Gratitude',
      th: 'สดุดียามเช้าและบทเพลงสรรเสริญแห่งความกตัญญู',
      he: 'מזמור בוקר ושירת הודיה',
    },
    sageAttribution: {
      en: 'King David (Psalms) · Echoed by St. Francis’s Canticle of the Sun',
      th: 'กษัตริย์ดาวิด · จิตวิญญาณบทเพลงแห่งดวงอาทิตย์ของนักบุญฟรังซิส',
      he: 'דוד המלך · ברוח שירת השמש של פרנציסקוס',
    },
    citation: {
      en: 'Psalm 118:24',
      th: 'สดุดี ๑๑๘:๒๔',
      he: 'תהילים קי״ח, כ״ד',
    },
    originalScriptLabel: 'Latin (Vulgate)',
    originalScriptDir: 'ltr',
    originalScript: 'Haec est dies quam fecit Dominus; exsultemus et laetemur in ea.',
    transliteration: 'Haec est dies quam fecit Dominus; exsultemus et laetemur in ea.',
    quote: {
      en: 'This is the day that the Lord has made; let us rejoice and be glad in it.',
      th: 'วันนี้เป็นวันที่พระองค์ทรงสร้างไว้ ให้เราชื่นชมยินดีและเปรมปรีดิ์ในวันนี้เถิด',
      he: 'זֶה־הַיּוֹם עָשָׂה ה׳, נָגִילָה וְנִשְׂמְחָה בוֹ.',
    },
    mentorReflection: {
      en: 'Notice it does not say “wait for a perfect tomorrow.” It blesses *this* day—ordinary clouds, unfinished lists, and all. Like St. Francis greeting Brother Sun and Sister Water, receive today as an unrepeatable gift.',
      th: 'พระวจนะมิได้บอกให้รอ “วันพรุ่งนี้ที่สมบูรณ์แบบ” แต่ทรงอวยพร “วันนี้” ทั้งท้องฟ้าที่มีเมฆและภารกิจที่ยังไม่เสร็จ ดั่งนักบุญฟรังซิสที่ทักทายแสงอาทิตย์และสายน้ำ จงรับวันนี้ไว้ดุจของขวัญที่มีเพียงครั้งเดียว',
      he: 'הפסוק אינו אומר ״חכה למחר מושלם״—הוא מברך את *היום הזה*, על ענניו ומשימותיו הפתוחות. קבל את היום כמתנה חד-פעמית.',
    },
    scripturalContext: {
      en: 'Sung in both Jewish Hallel liturgy and Christian morning prayer for millennia, Psalm 118:24 frames waking life itself as a daily blessing of grace.',
      th: 'บทสดุดี ๑๑๘:๒๔ ถูกขับขานในการภาวนายามเช้ามาหลายพันปี เพื่อเชิญชวนให้มองการตื่นขึ้นมาในแต่ละวันเป็นพระพรอันล้ำค่า',
      he: 'פסוק זה מושר בתפילות ההודיה מזה אלפי שנים, וממסגר את עצם ההתעוררות ליום חדש כברכה של חסד.',
    },
    dailyPracticeTitle: {
      en: 'Three Small Blessings of This Day',
      th: 'ขอบคุณพระพรเล็กๆ ๓ ประการของวันนี้',
      he: 'שלוש ברכות קטנות של היום',
    },
    dailyPracticeSteps: {
      en: 'Look toward daylight for ten seconds and quietly thank life for three modest gifts already present—warmth, nourishment, and one moment of beauty you have not rushed past.',
      th: 'มองแสงธรรมชาติยามเช้าสัก ๑๐ วินาที แล้วขอบคุณชีวิตเงียบๆ สำหรับ ๓ สิ่งเรียบง่ายที่มีอยู่แล้ว เช่น ความอบอุ่น อาหารมื้อนี้ และความงดงามเล็กๆ รอบตัว',
      he: 'הבט באור היום לעשר שניות והודה בשקט על שלוש מתנות פשוטות שכבר כאן—חום, מזון ורגע אחד של יופי שלא מיהרת לעבור על פניו.',
    },
  },

  // ===================== IMAM (6 Focus Areas) =====================
  {
    id: 'imam_love',
    tradition: 'imam',
    focus: 'love',
    methodName: {
      en: 'Tadabbur (Quranic Reflection) & Rahmah (Mercy)',
      th: 'ตะดับบุรใคร่ครวญอัลกุรอานและเมตตาธรรมเราะห์มะห์',
      he: 'תדבור (התבוננות בקוראן) ורחמים (רחמה)',
    },
    sageAttribution: {
      en: 'The Holy Quran (Surah Ar-Rum) · Echoed by Rumi & Imam Al-Ghazali',
      th: 'คัมภีร์อัลกุรอาน (ซูเราะห์อัร-รูม) · แนวทางรูมีและอิหม่ามอัล-ฆอซาลี',
      he: 'הקוראן הקדוש (סורת א-רום) · ברוח רומי ואל-ע׳זאלי',
    },
    citation: {
      en: 'Holy Quran, Surah Ar-Rum (30:21)',
      th: 'อัลกุรอาน ซูเราะห์อัร-รูม ๓๐:๒๑',
      he: 'הקוראן הקדוש, סורת א-רום (30:21)',
    },
    originalScriptLabel: 'Classical Arabic (Al-Quran)',
    originalScriptDir: 'rtl',
    originalScript: 'وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ',
    transliteration: 'Wa ja’ala baynakum mawaddatan wa rahmah; inna fi dhalika la-ayatin liqawmin yatafakkarun.',
    quote: {
      en: 'And He placed between you affection and mercy. Indeed in that are signs for people who reflect.',
      th: 'และพระองค์ทรงบันดาลความรักใคร่ (มะวัดดะห์) และความเมตตาสงสาร (เราะห์มะห์) ไว้ระหว่างพวกเจ้า แท้จริงในสิ่งนั้นย่อมเป็นสัญญาณสำหรับผู้ที่ใคร่ครวญ',
      he: 'וְשָׂם בֵּינֵיכֶם אַהֲבָה (מַוַדָּה) וְרַחֲמִים (רַחְמָה); אָכֵן בְּכָךְ יֵשׁ אוֹתוֹת לַאֲנָשִׁים הַמִּתְבּוֹנְנִים.',
    },
    mentorReflection: {
      en: 'Imam Al-Ghazali notes why the Quran pairs “mawaddah” (warm affection) with “rahmah” (tender mercy). Affection blooms easily in sunny seasons, while mercy is what protects a bond when either heart is tired or imperfect. Cultivate both, and your home becomes a place of tranquility (Sakinah).',
      th: 'อิหม่ามอัล-ฆอซาลีชี้ให้เห็นความงดงามที่อัลกุรอานวางคำว่า “มะวัดดะห์” (ความรักใคร่) เคียงข้าง “เราะห์มะห์” (ความเมตตาเอื้ออาทร) ความรักผลิบานง่ายในวันสดใส ส่วนความเมตตาคือสิ่งที่โอบอุ้มสายใยไว้ในวันที่ต่างฝ่ายต่างเหนื่อยล้า',
      he: 'האימאם אל-ע׳זאלי מציין מדוע הקוראן מצמיד חיבה חמה (מוודה) לרחמים רכים (רחמה): חיבה פורחת בימים בהירים, אך רחמים הם ששומרים על הקשר כשהלב עייף.',
    },
    scripturalContext: {
      en: 'From Surah Ar-Rum (30:21), describing genuine human companionship as a sanctuary of stillness (li-taskunu ilayha) woven from affection and mercy.',
      th: 'จากซูเราะห์อัร-รูม อายะห์ที่ ๒๑ ซึ่งกล่าวถึงสายสัมพันธ์อันงดงามว่าเป็นพื้นที่แห่งความสงบอุ่นใจ (สะกีนะห์) ที่ถักทอจากความรักและความเมตตา',
      he: 'מסורת א-רום (30:21), המתארת זוגיות וקרבה אנושית כמקלט של שלווה (סכינה) השזור מחיבה ומרחמים.',
    },
    dailyPracticeTitle: {
      en: 'Practice of Rahmah & Gentle Speech',
      th: 'ฝึกเราะห์มะห์และถ้อยคำอันอ่อนโยน',
      he: 'תרגול רחמה ודיבור רך',
    },
    dailyPracticeSteps: {
      en: 'Offer one quiet act of mercy today—forgiving a small irritation without keeping score, or sending a heartfelt Salam (wishing peace) to a loved one.',
      th: 'มอบความเมตตาเล็กๆ หนึ่งอย่างในวันนี้ เช่น อภัยให้เรื่องขุ่นใจเล็กน้อยโดยไม่จดจำเอาความ หรือส่งคำอวยพรสลาม (ขอความสันติสุขจงมีแด่คุณ) ให้คนที่คุณห่วงใย',
      he: 'הענק היום מחווה שקטה אחת של רחמים—סלח על טרחה קטנה בלי לנהל חשבון, או שלח ברכת שלום (סלאם) מעומק הלב לאדם קרוב.',
    },
  },
  {
    id: 'imam_crossroads',
    tradition: 'imam',
    focus: 'crossroads',
    methodName: {
      en: 'Istikhara-Inspired Clarity & Tawakkul (Trust)',
      th: 'ความกระจ่างแบบอิสติคอเราะห์และการมอบหมายใจ (ตะวักกุล)',
      he: 'בהירות אסתחארה וביטחון (תווכול)',
    },
    sageAttribution: {
      en: 'The Holy Quran (Surah At-Talaq) · Classical Guidance of Imam Al-Ghazali',
      th: 'อัลกุรอาน (ซูเราะห์อัฏ-เฏาะลาก) · คำอธิบายของอิหม่ามอัล-ฆอซาลี',
      he: 'הקוראן הקדוש (סורת א-טלאק) · ברוח אל-ע׳זאלי',
    },
    citation: {
      en: 'Holy Quran, Surah At-Talaq (65:2–3)',
      th: 'อัลกุรอาน ซูเราะห์อัฏ-เฏาะลาก ๖๕:๒–๓',
      he: 'הקוראן הקדוש, סורת א-טלאק (65:2–3)',
    },
    originalScriptLabel: 'Classical Arabic (Al-Quran)',
    originalScriptDir: 'rtl',
    originalScript: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ ۚ وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    transliteration: 'Wa man yattaqillaha yaj’al lahu makhraja, wa yarzuqhu min haythu la yahtasib; wa man yatawakkal ‘alallahi fahuwa hasbuh.',
    quote: {
      en: 'And whoever is mindful of God—He will make for them a way out, and provide for them from where they never expected. And whoever places their trust in God, He is sufficient for them.',
      th: 'และผู้ใดยำเกรงระลึกถึงอัลลอฮ์ พระองค์จะทรงหาทางออกให้แก่เขา และจะประทานปัจจัยยังชีพจากทางที่เขามิได้คาดคิด และผู้ใดมอบหมายใจแด่อัลลอฮ์ พระองค์ก็ทรงเพียงพอแล้วสำหรับเขา',
      he: 'וכל הירא את האל—ייפתח לו מוצא, ויפרנסהו ממקום שלא שיער; וכל הבוטח באל, די לו בו.',
    },
    mentorReflection: {
      en: 'In Islamic wisdom, Tawakkul (trust) is never passive; the Prophet (peace be upon him) advised, “Tie your camel first, then place your trust in God.” Consult wise counsel, weigh your duty honestly, and then step forward knowing doors often open only after you begin walking.',
      th: 'ในปัญญาอิสลาม การมอบหมายใจ (ตะวักกุล) มิใช่การนิ่งเฉย แต่เริ่มจากการทำเหตุอย่างดีที่สุด “ผูกอูฐของเจ้าให้เรียบร้อยก่อน แล้วจึงมอบหมายใจแด่พระองค์” ปรึกษาผู้มีปัญญา ชั่งน้ำหนักอย่างสุจริต แล้วก้าวออกไปอย่างมั่นใจ เพราะหลายประตูจะเปิดออกเมื่อคุณเริ่มเดิน',
      he: 'בחכמת האסלאם ביטחון (תווכול) אינו פסיביות—״קשור את גמלך תחילה, ואז בטח באל״. התייעץ בתבונה, שקול ביושר, ואז צעד קדימה בידיעה שדלתות נפתחות פעמים רבות תוך כדי הליכה.',
    },
    scripturalContext: {
      en: 'Surah At-Talaq 65:2–3 is among the most cherished Quranic verses for moments of transition, reminding the seeker that integrity opens unforeseen pathways (“makhraja”).',
      th: 'อายะห์นี้จากซูเราะห์อัฏ-เฏาะลากเป็นที่ยึดเหนี่ยวจิตใจยามเผชิญทางตันหรือการเปลี่ยนแปลง เพื่อย้ำว่าความซื่อตรงจะเปิดทางออกที่เราไม่คาดคิดเสมอ',
      he: 'פסוקים אלה מסורת א-טלאק אהובים במיוחד ברגעי מעבר והכרעה, ומזכירים שיושרה פותחת דרכי מוצא בלתי צפויות.',
    },
    dailyPracticeTitle: {
      en: 'Consult, Choose Honestly & Release Worry',
      th: 'ปรึกษาอย่างมีสติ ตัดสินใจอย่างสุจริต และวางใจ',
      he: 'התייעצות, בחירה ישרה ושחרור דאגה',
    },
    dailyPracticeSteps: {
      en: 'Write down your practical preparation (“tying the camel”) in one sentence, then whisper quietly: “Guide my heart to what carries lasting goodness, and grant me peace with the outcome.”',
      th: 'เขียนขั้นตอนเตรียมการที่เป็นรูปธรรมที่สุดหนึ่งข้อ แล้วตั้งจิตเงียบๆ ว่า “ขอทรงนำทางใจฉันไปสู่สิ่งที่ดีงามยั่งยืน และประทานความสงบใจต่อผลลัพธ์นั้น”',
      he: 'כתוב במשפט אחד את הצעד המעשי שבידך לעשות, ואז לחש בשקט: ״כוון את לבי אל מה שנושא טוב מתמשך, ותן לי שלווה עם התוצאה.״',
    },
  },
  {
    id: 'imam_peace',
    tradition: 'imam',
    focus: 'peace',
    methodName: {
      en: 'Tazkiyah (Heart Purification) & Dhikr Stillness',
      th: 'ตัซกียะห์ขัดเกลาใจและซิกรุลลอฮ์เพื่อความสงบ',
      he: 'תזכיה (טיהור הלב) וזכר שקט (ד׳יכר)',
    },
    sageAttribution: {
      en: 'The Holy Quran (Surah Ar-Ra’d) · Sufi Heart Tradition',
      th: 'อัลกุรอาน (ซูเราะห์อัร-เราะอ์ด์) · สายจิตวิญญาณซูฟี',
      he: 'הקוראן הקדוש (סורת א-רעד) · מסורת הלב הסופית',
    },
    citation: {
      en: 'Holy Quran, Surah Ar-Ra’d (13:28)',
      th: 'อัลกุรอาน ซูเราะห์อัร-เราะอ์ด์ ๑๓:๒๘',
      he: 'הקוראן הקדוש, סורת א-רעד (13:28)',
    },
    originalScriptLabel: 'Classical Arabic (Al-Quran)',
    originalScriptDir: 'rtl',
    originalScript: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    transliteration: 'Ala bi-dhikrillahi tatma’innul-qulub.',
    quote: {
      en: 'Verily, in the remembrance of God do hearts find deep rest.',
      th: 'พึงทราบเถิดว่า ด้วยการรำลึกถึงอัลลอฮ์เท่านั้นที่หัวใจทั้งหลายจะพบความสงบมั่นคงอย่างแท้จริง',
      he: 'אָכֵן, בְּזִכְרוֹן הָאֵל מוֹצְאִים הַלְּבָבוֹת מְנוּחָה עֲמֻקָּה.',
    },
    mentorReflection: {
      en: 'The Arabic word “tatma’innu” describes a restless traveler finally setting down a heavy pack at home. The heart grows weary when it chases every shifting approval; it settles immediately when it returns to quiet remembrance, gratitude, and sincerity.',
      th: 'คำภาษาอาหรับ “ตัฏมะอินนุ” สื่อถึงนักเดินทางที่เหน็ดเหนื่อยได้วางสัมภาระหนักลงเมื่อถึงบ้าน หัวใจย่อมอ่อนล้าเมื่อวิ่งตามเสียงตัดสินที่เปลี่ยนไปเรื่อยๆ แต่จะสงบนิ่งลงทันทีเมื่อกลับมาสู่การรำลึกถึงความจริงและความกตัญญูอย่างเงียบสงบ',
      he: 'המילה הערבית ״תטמאין״ מתארת הלך עייף המניח סוף-סוף את משאו בבית. הלב מתעייף כשהוא רודף אחר אישור חולף, ונרגע מיד כשהוא שב לזיכרון שקט, להודיה ולכנות.',
    },
    scripturalContext: {
      en: 'Surah Ar-Ra’d 13:28 is the foundational Quranic anchor for Dhikr (mindful remembrance) and Tazkiyah (polishing the mirror of the heart) in Al-Ghazali’s Ihya Ulum al-Din.',
      th: 'ซูเราะห์อัร-เราะอ์ด์ ๑๓:๒๘ เป็นโองการหลักแห่งการรำลึก (ซิกร์) และการขัดเกลาหัวใจให้ใสสะอาดดั่งกระจกเงาในตำราของอิหม่ามอัล-ฆอซาลี',
      he: 'פסוק 13:28 בסורת א-רעד הוא העוגן המרכזי לתרגול הד׳יכר (זיכרון מודע) וליטוש מראת הלב בכתבי אל-ע׳זאלי.',
    },
    dailyPracticeTitle: {
      en: '33-Second Quiet Gratitude Dhikr',
      th: 'รำลึกความกตัญญูอย่างสงบ (อัลฮัมดุลิลลาห์)',
      he: 'ד׳יכר שקט של הודיה ושלווה',
    },
    dailyPracticeSteps: {
      en: 'Sit comfortably with relaxed shoulders. On ten slow exhalations, whisper softly “Alhamdulillah” (All praise and gratitude belong to God) or “Ya Salam” (Source of Peace), letting the breath lengthen naturally.',
      th: 'นั่งสบายๆ ผ่อนคลายหัวไหล่ ในลมหายใจออกช้าๆ ๑๐ ครั้ง ค่อยๆ เอ่ยในใจอย่างสงบว่า “อัลฮัมดุลิลลาห์” (ขอขอบคุณและสรรเสริญด้วยความกตัญญู) หรือ “ยา สะลาม” (แหล่งแห่งสันติสุข)',
      he: 'שב בנינוחות בכתפיים רפויות. בעשר נשיפות איטיות לחש בעדינות ״אלחמדולילאה״ (הודיה ושבח) או ״יא סלאם״ (מקור השלום).',
    },
  },
  {
    id: 'imam_purpose',
    tradition: 'imam',
    focus: 'purpose',
    methodName: {
      en: 'Hikmah (Wisdom) & Ihsan (Excellence in Action)',
      th: 'ฮิกมะห์ปัญญาและอิห์ซานแห่งความประณีต',
      he: 'חיכמה (חכמה) ואחסאן (מצוינות ביושרה)',
    },
    sageAttribution: {
      en: 'The Holy Quran (Surah Al-Baqarah) · Authentic Hadith of Excellence',
      th: 'อัลกุรอาน (ซูเราะห์อัล-บะเกาะเราะห์) · หะดีษแท้เรื่องอิห์ซาน',
      he: 'הקוראן הקדוש (סורת אל-בקרה) · חדית׳ אותנטי',
    },
    citation: {
      en: 'Holy Quran, Surah Al-Baqarah (2:286)',
      th: 'อัลกุรอาน ซูเราะห์อัล-บะเกาะเราะห์ ๒:๒๘๖',
      he: 'הקוראן הקדוש, סורת אל-בקרה (2:286)',
    },
    originalScriptLabel: 'Classical Arabic (Al-Quran)',
    originalScriptDir: 'rtl',
    originalScript: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ',
    transliteration: 'La yukallifullahu nafsan illa wus’aha; laha ma kasabat.',
    quote: {
      en: 'God does not burden any soul beyond its capacity; it receives the good of what it has earnestly earned.',
      th: 'อัลลอฮ์จะไม่ทรงมอบหมายภาระให้แก่ชีวิตใดเกินกว่ากำลังความสามารถของเขา เขาก็จะได้รับผลดีงามตามสิ่งที่เขาได้เพียรพยายามไว้',
      he: 'האל אינו מעמיס על שום נפש מעבר ליכולתה; לה שייך הטוב שרכשה בעמלה.',
    },
    mentorReflection: {
      en: 'When responsibilities pile high, this verse offers both dignity and relief: your capacity is known with mercy, and every sincere ounce of effort you offer with Ihsan (beauty and integrity) is never wasted—even when unseen by others.',
      th: 'ในวันที่ภาระหน้าที่ถาโถม โองการนี้มอบทั้งศักดิ์ศรีและความโล่งใจ กำลังของคุณเป็นที่รับรู้ด้วยความเมตตา และทุกความตั้งใจที่คุณทำด้วยอิห์ซาน (ความประณีตและซื่อตรง) จะไม่สูญเปล่าเลยแม้ไม่มีใครมองเห็น',
      he: 'כשהאחריות נערמת, הפסוק הזה מעניק כבוד והקלה כאחד: יכולתך ידועה ברחמים, וכל מאמץ כן שנעשה ביושרה (אחסאן) לעולם אינו הולך לאיבוד.',
    },
    scripturalContext: {
      en: 'The closing verse of Surah Al-Baqarah (2:286), widely recited at night across Muslim households as a gentle shield against overwhelm and self-reproach.',
      th: 'อายะห์ปิดท้ายแห่งซูเราะห์อัล-บะเกาะเราะห์ นิยมอ่านก่อนนอนในทุกครัวเรือนเพื่อปลอบใจให้พ้นจากความหนักอึ้งและการโทษตนเอง',
      he: 'הפסוק החותם של סורת אל-בקרה, הנאמר בערב כהגנה עדינה מפני עומס יתר וביקורת עצמית.',
    },
    dailyPracticeTitle: {
      en: 'Bismillah Intention & One Act of Ihsan',
      th: 'เริ่มต้นด้วยบิสมิลลาห์และทำหนึ่งสิ่งอย่างประณีต',
      he: 'כוונת ״בסם אללה״ ומעשה אחד של אחסאן',
    },
    dailyPracticeSteps: {
      en: 'Begin your most important task today by pausing and saying softly “Bismillah” (In the Name of the Most Merciful), then do one honest part cleanly without perfectionistic panic.',
      th: 'ก่อนเริ่มงานสำคัญที่สุดวันนี้ หยุดหายใจและเอ่ยเบาๆ ว่า “บิสมิลลาห์” (ด้วยพระนามแห่งผู้ทรงเมตตาปรานี) แล้วทำหนึ่งส่วนให้เรียบร้อยงดงามโดยไม่กดดันตัวเองจนเกินพอดี',
      he: 'פתח את המשימה החשובה ביותר היום במחשבה שקטה ״בשם הרחמן והרחום״, ובצע שלב כן אחד בניקיון לב בלי בהלת שלמות.',
    },
  },
  {
    id: 'imam_healing',
    tradition: 'imam',
    focus: 'healing',
    methodName: {
      en: 'Sabr (Steadfast Patience) & Ease After Hardship',
      th: 'ศ็อบร์ความอดทนงดงามและความผ่อนคลายหลังความยากลำบาก',
      he: 'סבר (סבלנות יציבה) והקלה לצד הקושי',
    },
    sageAttribution: {
      en: 'The Holy Quran (Surah Ash-Sharh) · Illuminated by Ibn Arabi & Rumi',
      th: 'อัลกุรอาน (ซูเราะห์อัช-ชัรห์) · แนวทางอิบน์ อะรอบี และรูมี',
      he: 'הקוראן הקדוש (סורת א-שרח) · ברוח אבן ערבי ורומי',
    },
    citation: {
      en: 'Holy Quran, Surah Ash-Sharh (94:5–6)',
      th: 'อัลกุรอาน ซูเราะห์อัช-ชัรห์ ๙๔:๕–๖',
      he: 'הקוראן הקדוש, סורת א-שרח (94:5–6)',
    },
    originalScriptLabel: 'Classical Arabic (Al-Quran)',
    originalScriptDir: 'rtl',
    originalScript: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    transliteration: 'Fa-inna ma’al-‘usri yusra. Inna ma’al-‘usri yusra.',
    quote: {
      en: 'For indeed, with hardship comes ease. Indeed, with hardship comes ease.',
      th: 'แท้จริงพร้อมกับความยากลำบากนั้นย่อมมีความง่ายดายอยู่ด้วย แท้จริงพร้อมกับความยากลำบากนั้นย่อมมีความง่ายดายอยู่ด้วย',
      he: 'כִּי אָכֵן, עִם הַקֹּשִׁי בָּאָה הֲקָלָה. אָכֵן, עִם הַקֹּשִׁי בָּאָה הֲקָלָה.',
    },
    mentorReflection: {
      en: 'Classical Arabic scholars point out a tender grammar detail: the verse does not merely say “after” hardship, it says “ma’a”—*with* hardship. And “the hardship” is definite (one), while “ease” is repeated indefinitely (twofold). Even inside a painful season, quiet mercies are already walking beside you.',
      th: 'ปราชญ์ภาษาอาหรับชี้รายละเอียดอันอ่อนโยนว่า โองการนี้ใช้คำว่า “มะอะ” ซึ่งแปลว่า “พร้อมกับ” ไม่ใช่เพียง “หลังจาก” และเอ่ยถึงความยากลำบากแบบชี้เฉพาะหนึ่งครั้ง แต่เอ่ยถึงความง่ายดายถึงสองครั้ง แม้ในฤดูที่เจ็บปวด ความเมตตาเงียบๆ ก็กำลังเดินอยู่เคียงข้างคุณแล้ว',
      he: 'פרשנים קלאסיים מצביעים על פרט לשוני עדין: הפסוק אינו אומר רק ״אחרי״ הקושי, אלא ״עִם״ הקושי—וההקלה נכפלת פעמיים. גם בתוך תקופה כואבת, רחמים שקטים כבר צועדים לצדך.',
    },
    scripturalContext: {
      en: 'Revealed to comfort the heart during a period of intense grief and isolation, Surah Ash-Sharh (“The Expansion of the Chest”) is cherished as a timeless balm for sorrow.',
      th: 'ซูเราะห์อัช-ชัรห์ (“การเปิดใจให้กว้างขวาง”) ประทานลงมาเพื่อปลอบโยนหัวใจในช่วงเวลาแห่งความเศร้าและความโดดเดี่ยว เป็นบทปลอบขวัญที่เปี่ยมความหวังตลอดกาล',
      he: 'סורת א-שרח (״הרחבת הלב״) ניתנה לנחמה בשעת אבל ובדידות, ונשמרת כצרי נצחי לצער אנושי.',
    },
    dailyPracticeTitle: {
      en: 'Spot One Quiet Ease Inside Today',
      th: 'มองหาความผ่อนคลายเล็กๆ ที่ซ่อนอยู่ในวันนี้',
      he: 'זיהוי הקלה שקטה אחת בתוך היום',
    },
    dailyPracticeSteps: {
      en: 'Place a gentle hand over your chest, exhale slowly, and name one small kindness or comfort that is already sitting right beside today’s difficulty.',
      th: 'วางมือเบาๆ ที่หัวใจ หายใจออกช้าๆ แล้วมองหาความอ่อนโยนหรือความสบายใจเล็กๆ อย่างน้อยหนึ่งอย่างที่อยู่เคียงข้างความเหน็ดเหนื่อยในวันนี้',
      he: 'הנח יד רכה על החזה, נשוף לאט, וציין חסד קטן אחד או נוחות שקטה אחת שכבר נמצאת לצד הקושי של היום.',
    },
  },
  {
    id: 'imam_blessing',
    tradition: 'imam',
    focus: 'blessing',
    methodName: {
      en: 'Shukr (Gratitude) & Morning Barakah',
      th: 'ชุกร์ความกตัญญูและบะเราะกะห์แห่งยามเช้า',
      he: 'שוכר (הודיה) וברכת הבוקר',
    },
    sageAttribution: {
      en: 'The Holy Quran (Surah Ibrahim) · Classical Wisdom of Al-Ghazali',
      th: 'อัลกุรอาน (ซูเราะห์อิบรอฮีม) · ปัญญาอิหม่ามอัล-ฆอซาลี',
      he: 'הקוראן הקדוש (סורת אברהים) · ברוח אל-ע׳זאלי',
    },
    citation: {
      en: 'Holy Quran, Surah Ibrahim (14:7)',
      th: 'อัลกุรอาน ซูเราะห์อิบรอฮีม ๑๔:๗',
      he: 'הקוראן הקדוש, סורת אברהים (14:7)',
    },
    originalScriptLabel: 'Classical Arabic (Al-Quran)',
    originalScriptDir: 'rtl',
    originalScript: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    transliteration: 'La’in shakartum la-azidannakum.',
    quote: {
      en: 'If you are grateful, I will surely increase you in blessing.',
      th: 'หากพวกเจ้ากตัญญูรู้คุณ แน่นอนยิ่งเราจะเพิ่มพูนความจำเริญ (บะเราะกะห์) ให้แก่พวกเจ้า',
      he: 'אִם תּוֹדוּ וְתַכִּירוּ טוֹב, וַדַּאי אוֹסִיף לָכֶם בְּרָכָה.',
    },
    mentorReflection: {
      en: 'Imam Al-Ghazali taught that Shukr (gratitude) has three wings: recognizing a blessing with the mind, rejoicing in it with the heart, and sharing its warmth through the hands. Gratitude does not merely count what you have—it multiplies the barakah (quiet abundance) inside it.',
      th: 'อิหม่ามอัล-ฆอซาลีสอนว่าความกตัญญู (ชุกร์) มี ๓ มิติ คือ รู้คุณด้วยปัญญา ยินดีด้วยหัวใจ และแบ่งปันความอบอุ่นด้วยสองมือ ความกตัญญูมิใช่เพียงการนับสิ่งที่มี แต่คือการทวีบะเราะกะห์ (ความจำเริญอันสงบ) ให้เบ่งบานอยู่ข้างใน',
      he: 'אל-ע׳זאלי לימד שלשוכר (הודיה) שלוש כנפיים: הכרה בברכה בשכל, שמחה בה בלב, ושיתוף החום שלה במעשה הידיים.',
    },
    scripturalContext: {
      en: 'From Surah Ibrahim 14:7, one of the most cherished morning reflections in Islamic spirituality linking grateful awareness directly to inner abundance.',
      th: 'จากซูเราะห์อิบรอฮีม ๑๔:๗ หนึ่งในโองการยามเช้าที่เชื่อมโยงความกตัญญูเข้ากับความอุดมสมบูรณ์อันสงบเย็นของชีวิต',
      he: 'מסורת אברהים (14:7), מהפסוקים האהובים ביותר להתבוננות בוקר המקשרת בין הכרת תודה לשפע פנימי.',
    },
    dailyPracticeTitle: {
      en: 'Morning Shukr & Quiet Generosity',
      th: 'กตัญญูยามเช้าและแบ่งปันความเมตตาเล็กๆ',
      he: 'הודיית בוקר ונדיבות שקטה',
    },
    dailyPracticeSteps: {
      en: 'Whisper “Alhamdulillah” for three quiet blessings this morning, then pass a small kindness forward—a warm smile, an encouraging word, or discreet help to someone nearby.',
      th: 'เอ่ยขอบคุณ “อัลฮัมดุลิลลาห์” สำหรับ ๓ เรื่องดีงามเล็กๆ ในเช้านี้ แล้วส่งต่อความเมตตาหนึ่งอย่าง เช่น รอยยิ้มอบอุ่น คำให้กำลังใจ หรือความช่วยเหลือเล็กน้อยแก่คนใกล้ตัว',
      he: 'לחש ״אלחמדולילאה״ על שלוש ברכות שקטות הבוקר, ואז העבר טוב קטן הלאה—חיוך חם, מילה מעודדת או עזרה צנועה.',
    },
  },
  // ===================== HINDU DEITIES & VEDIC PATH =====================
  {
    id: 'hindu_peace',
    tradition: 'hindu',
    focus: 'peace',
    methodName: { en: 'Bhagavad Gita Stillness', th: 'ความสงบแห่งภควัทคีตา', he: 'שלוות הבהגווד גיטא' },
    sageAttribution: { en: 'Sri Krishna · Bhagavad Gita', th: 'พระกฤษณะ · ภควัทคีตา', he: 'שרי קרישנה · בהגווד גיטא' },
    citation: { en: 'Bhagavad Gita 2.47', th: 'ภควัทคีตา ๒.๔๗', he: 'בהגווד גיטא 2.47' },
    originalScriptLabel: 'Sanskrit (Devanagari)',
    originalScriptDir: 'ltr',
    originalScript: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन',
    transliteration: 'Karmanye vadhikaraste ma phaleshu kadachana.',
    quote: {
      en: 'You have the right to your noble action alone, never to anxiety over its fruits. Act steadily with a calm heart.',
      th: 'หน้าที่อันงดงามของคุณคือการลงมือทำอย่างเต็มที่ มิใช่การกังวลล่วงหน้ากับผลลัพธ์ จงก้าวเดินด้วยหัวใจที่มั่นคงและสงบเย็น',
      he: 'זכותך היא לפעולה הטובה עצמה, לא לדאגה מפירותיה. פעל בשקט ובנחישות.',
    },
    mentorReflection: {
      en: 'When Lord Ganesha clears an obstacle, he first clears the heaviness of overthinking. Release attachment to controlling every outcome and let clean, devoted effort carry you forward.',
      th: 'เมื่อองค์พระพิฆเนศประทานพรขจัดอุปสรรค สิ่งแรกที่พระองค์ช่วยคลี่คลายคือความกังวลในใจ วางความยึดติดในผลลัพธ์ลง แล้วปล่อยให้ความตั้งใจบริสุทธิ์พาคุณก้าวไป',
      he: 'כאשר גנשה מסיר מכשול, הוא מסיר תחילה את עומס הדאגה. שחרר את האחיזה בתוצאה ותן לעשייה נקייה להוביל אותך.',
    },
    scripturalContext: {
      en: 'Spoken by Sri Krishna at a moment of deep hesitation, this verse anchors Karma Yoga—acting with love and courage without fear.',
      th: 'โองการสำคัญแห่งกรรมโยคะที่พระกฤษณะตรัสเพื่อปลุกความกล้าหาญและความสงบใจในยามลังเล',
      he: 'פסוק יסוד של קארמה יוגה שנאמר ברגע של ספק עמוק, להענקת אומץ ושלווה.',
    },
    dailyPracticeTitle: { en: 'Ganesha Obstacle-Clearing Breath', th: 'ลมหายใจเปิดทางแห่งพระพิฆเนศ', he: 'נשימת פתיחת הדרך של גנשה' },
    dailyPracticeSteps: {
      en: 'Take three steady breaths, silently offer “Om Gam Ganapataye Namaha,” and complete one small task today with pure focus.',
      th: 'หายใจลึก ๓ ครั้ง น้อมจิตระลึก “โอม ศรี คเณศายะ นะมะฮา” แล้วลงมือทำสิ่งสำคัญหนึ่งอย่างวันนี้ด้วยใจสงบ',
      he: 'קח שלוש נשימות עמוקות, שחרר חשש אחד, ובצע היום משימה אחת קטנה בנוכחות מלאה.',
    },
  },
  {
    id: 'hindu_blessing',
    tradition: 'hindu',
    focus: 'blessing',
    methodName: { en: 'Lakshmi Grace & Abundance', th: 'พรแห่งความอุดมสมบูรณ์พระแม่ลักษมี', he: 'ברכת השפע של לקשמי' },
    sageAttribution: { en: 'Goddess Lakshmi & Upanishads', th: 'พระแม่ลักษมีและคัมภีร์อุปนิษัท', he: 'האלה לקשמי והאופנישדות' },
    citation: { en: 'Brihadaranyaka Upanishad 1.3.28', th: 'พฤหทารัณยกะ อุปนิษัท ๑.๓.๒๘', he: 'בריהדאראניאקה אופנישד 1.3.28' },
    originalScriptLabel: 'Sanskrit (Devanagari)',
    originalScriptDir: 'ltr',
    originalScript: 'तमसो मा ज्योतिर्गमय',
    transliteration: 'Tamaso ma jyotir gamaya.',
    quote: {
      en: 'Lead me from shadow into luminous light; where gratitude and cleanliness abide, Lakshmi’s quiet abundance blossoms.',
      th: 'ขอทรงนำข้าพเจ้าจากความมืดมนสู่แสงสว่าง ณ ที่ใดมีความกตัญญูและใจที่ผ่องใส พรแห่งความมั่งคั่งของพระแม่ลักษมีจะเบ่งบาน',
      he: 'הובל אותי מן החושך אל האור; במקום שבו שוכנות הודיה ובהירות, פורח השפע השקט של לקשמי.',
    },
    mentorReflection: {
      en: 'Abundance is first an atmosphere of warmth and order. Tidy one small corner of your space today and welcome grace in with open hands.',
      th: 'ความอุดมสมบูรณ์เริ่มต้นจากบรรยากาศที่สะอาดและอบอุ่น ลองจัดระเบียบมุมเล็กๆ รอบตัววันนี้แล้วเปิดใจรับสิริมงคล',
      he: 'שפע מתחיל באווירה של חום ובהירות. סדר פינה קטנה סביבך היום ופתח את הלב לברכה.',
    },
    scripturalContext: {
      en: 'One of the oldest Vedic prayers for illumination, clarity, and auspicious flow.',
      th: 'หนึ่งในบทสวดพระเวทที่เก่าแก่ที่สุดเพื่อขอแสงสว่าง ปัญญา และความเจริญรุ่งเรือง',
      he: 'אחת התפילות העתיקות ביותר בוודות לאור, בהירות וברכה.',
    },
    dailyPracticeTitle: { en: 'Evening Light Offering', th: 'จุดแสงอบอุ่นรับสิริมงคล', he: 'הדלקת אור של הודיה' },
    dailyPracticeSteps: {
      en: 'Light a warm lamp or pause beside sunlight for one minute, thanking life for what is already growing.',
      th: 'จุดแสงเทียนอุ่นๆ หรือยืนรับแสงอ่อนๆ ๑ นาที พร้อมขอบคุณสิ่งดีงามที่กำลังเติบโตในชีวิต',
      he: 'הדלק אור חם או עצור לרגע באור היום והודה על מה שכבר צומח בחייך.',
    },
  },
  // ===================== TAOIST SAGE & GUAN YIN =====================
  {
    id: 'tao_peace',
    tradition: 'tao',
    focus: 'peace',
    methodName: { en: 'Wu Wei & Water Wisdom', th: 'วิถีแห่งน้ำและอู๋เหวย', he: 'חכמת המים והוו-ווי' },
    sageAttribution: { en: 'Lao Tzu · Tao Te Ching', th: 'ท่านเล่าจื๊อ · เต้าเต๋อจิง', he: 'לאו דזה · דאו דה ג׳ינג' },
    citation: { en: 'Tao Te Ching, Chapter 8', th: 'เต้าเต๋อจิง บทที่ ๘', he: 'דאו דה ג׳ינג, פרק 8' },
    originalScriptLabel: 'Classical Chinese',
    originalScriptDir: 'ltr',
    originalScript: '上善若水，水善利萬物而不爭。',
    transliteration: 'Shàng shàn ruò shuǐ, shuǐ shàn lì wàn wù ér bù zhēng.',
    quote: {
      en: 'The highest goodness is like water: it nourishes all ten thousand things effortlessly without striving or forcing.',
      th: 'คุณงามความดีอันสูงสุดเปรียบดุจสายน้ำ หล่อเลี้ยงสรรพสิ่งอย่างอ่อนโยนโดยไม่ต้องแก่งแย่งหรือฝืนกระแส',
      he: 'הטוב העליון דומה למים: הוא מזין את כל הברואים בעדינות וללא מאבק.',
    },
    mentorReflection: {
      en: 'Water never fights a stone—it glides around it with patience until the whole mountain softens. Under Guan Yin’s gentle gaze, softness is your deepest strength today.',
      th: 'สายน้ำไม่เคยปะทะก้อนหินด้วยความแข็งกร้าว แต่ไหลโอบอ้อมอย่างอดทน ภายใต้พระเมตตาของเจ้าแม่กวนอิม ความอ่อนโยนคือพลังที่ยิ่งใหญ่ที่สุดของคุณในวันนี้',
      he: 'מים אינם נלחמים בסלע—הם זורמים סביבו בסבלנות. תחת מבטה הרחום של גואן יין, הרוך הוא הכוח העמוק שלך.',
    },
    scripturalContext: {
      en: 'Chapter 8 of the Tao Te Ching celebrates yielding clarity as the signature of timeless harmony.',
      th: 'บทที่ ๘ ของคัมภีร์เต้าเต๋อจิง ยกย่องความอ่อนโยนและสมดุลตามธรรมชาติเป็นปัญญาสูงสุด',
      he: 'פרק 8 של הדאו דה ג׳ינג מהלל את הזרימה הרכה כסוד ההרמוניה.',
    },
    dailyPracticeTitle: { en: 'Soften One Tense Moment', th: 'ผ่อนแรงฝืนหนึ่งจังหวะวันนี้', he: 'ריכוך רגע אחד של מתח' },
    dailyPracticeSteps: {
      en: 'Drop your shoulders, unclench your jaw, and ask: “What is the gentlest, most natural next step here?”',
      th: 'ผ่อนไหล่ลง คลายกรามเบาๆ แล้วถามใจตัวเองว่า “ก้าวต่อไปที่นุ่มนวลและเป็นธรรมชาติที่สุดคืออะไร?”',
      he: 'הרפה את הכתפיים ושאל: מהו הצעד הבא הרך והטבעי ביותר עבורי עכשיו?',
    },
  },
  // ===================== SHINTO KAMI & SHRINE SPIRITS =====================
  {
    id: 'shinto_peace',
    tradition: 'shinto',
    focus: 'peace',
    methodName: { en: 'Amaterasu Light & Harai Clarity', th: 'แสงเทวีอามาเทราสุและพิธีฮาไร', he: 'אור אמטראסו וטוהר האראי' },
    sageAttribution: { en: 'Shinto Shrine Tradition · Amaterasu & Inari', th: 'วิถีศาลเจ้าชินโต · เทวีอามาเทราสุและเทพอินาริ', he: 'מסורת השינטו · אמטראסו ואינארי' },
    citation: { en: 'Kannagara Shrine Reflection', th: 'โอวาทวิถีคังนางาระแห่งศาลเจ้า', he: 'התבוננות מקדש קנגארה' },
    originalScriptLabel: 'Japanese (Shinto)',
    originalScriptDir: 'ltr',
    originalScript: '清く明く直き心',
    transliteration: 'Kiyoku, akaku, naoki kokoro.',
    quote: {
      en: 'Walk with a clear, bright, and honest heart—like fresh mountain water catching the morning sun of Amaterasu.',
      th: 'จงดำเนินไปด้วยหัวใจที่ใสสะอาด สว่างไสว และซื่อตรง ดุจสายน้ำขุนเขาที่สะท้อนแสงตะวันยามเช้าแห่งเทวีอามาเทราสุ',
      he: 'צעד בלב צלול, בהיר וישר—כמי נחל הררי המשקפים את שמש הבוקר של אמטראסו.',
    },
    mentorReflection: {
      en: 'In Shinto wisdom, spirit dwells in trees, wind, rivers, and quiet moments. Pause beneath the open sky; what felt tangled clears when you return to simplicity and gratitude.',
      th: 'ในปัญญาชินโต พลังศักดิ์สิทธิ์สถิตอยู่ในผืนป่า สายลม และความเงียบสงบ สิ่งที่เคยสับสนจะค่อยๆ คลี่คลายเมื่อคุณกลับมาสู่ความเรียบง่ายและความกตัญญู',
      he: 'בחכמת השינטו הרוח שוכנת בעצים, ברוח ובמים. מה שהרגיש סבוך מתבהר כשחוזרים לפשטות ולהודיה.',
    },
    scripturalContext: {
      en: '“Kiyoku, akaku, naoki kokoro” is the classical Shinto ideal of a bright, purified, sincere heart.',
      th: 'คำสอนดั้งเดิมของชินโตว่าด้วย “จิตที่บริสุทธิ์ สว่างไสว และซื่อตรง” อันเป็นบ่อเกิดแห่งความสุขสงบ',
      he: 'אידיאל השינטו הקלאסי של לב טהור, מואר וכנה.',
    },
    dailyPracticeTitle: { en: 'Two Claps of Gratitude', th: 'น้อมรับพรแห่งแสงตะวัน', he: 'רגע של טיהור והודיה' },
    dailyPracticeSteps: {
      en: 'Wash your hands slowly with cool water, feel the freshness, and offer quiet thanks to the day ahead.',
      th: 'ล้างมือช้าๆ ด้วยน้ำเย็น สัมผัสความสดชื่น แล้วกล่าวขอบคุณในใจต้อนรับวันใหม่',
      he: 'שטוף ידיים לאט במים קרירים, הרגש את הרעננות, והודה בשקט על היום שלפניך.',
    },
  },
  // ===================== ANCIENT DEITIES & TEMPLE ORACLE =====================
  {
    id: 'oracle_crossroads',
    tradition: 'oracle',
    focus: 'crossroads',
    methodName: { en: 'Delphic Pillar & Athena’s Owl', th: 'ศิลาวิหารเดลฟีและปัญญาเทพีอะธีนา', he: 'עמוד דלפי וינשוף אתנה' },
    sageAttribution: { en: 'Temple of Apollo at Delphi · Athena & Odin', th: 'วิหารอพอลโลแห่งเดลฟี · เทพีอะธีนาและเทพโอดิน', he: 'מקדש אפולו בדלפי · אתנה ואודין' },
    citation: { en: 'Delphic Maxim I · Hávamál', th: 'จารึกวิหารเดลฟี บทที่ ๑ · ฮาวามาล', he: 'אמרת דלפי הראשונה · האבאמאל' },
    originalScriptLabel: 'Ancient Greek (Delphi)',
    originalScriptDir: 'ltr',
    originalScript: 'ΓΝΩΘΙ ΣΕΑΥΤΟΝ · ΜΗΔΕΝ ΑΓΑΝ',
    transliteration: 'Gnōthi seauton · Mēden agan.',
    quote: {
      en: 'Know thyself, and choose nothing in excess. Calm clarity sees farther in the dark than haste ever could.',
      th: 'จงรู้จักตนเองอย่างแท้จริงและยึดทางสายกลาง ปัญญาอันนิ่งสงบของเทพีอะธีนามองเห็นได้ไกลในความมืดกว่าความรีบร้อนเสมอ',
      he: 'דע את עצמך, ובחר במידה נכונה. בהירות שקטה רואה בחשיכה רחוק יותר מכל חיפזון.',
    },
    mentorReflection: {
      en: 'Athena’s owl flies at twilight when noise fades, and Odin’s wisdom grows from listening deeply before speaking. Step back one pace from urgency—your clear path is already visible.',
      th: 'นกฮูกแห่งเทพีอะธีนาโผบินในยามค่ำเมื่อเสียงอึกทึกสงบลง และปัญญาของเทพโอดินงอกงามจากการรับฟังอย่างลึกซึ้ง ถอยออกมาหนึ่งก้าวจากความเร่งรีบ แล้วคุณจะเห็นทางเลือกที่ชัดแจ้ง',
      he: 'ינשוף אתנה עף בדמדומים כשהרעש שוכך, וחכמת אודין צומחת מהקשבה עמוקה. צעד צעד אחד אחורה מן הדחיפות והדרך תתבהר.',
    },
    scripturalContext: {
      en: 'Carved into the stone pronaos of Apollo’s sanctuary at Delphi, guiding seekers at crossroads for over two millennia.',
      th: 'สลักไว้เหนือเสาหินวิหารเทพอพอลโลแห่งเดลฟี เพื่อนำทางผู้แสวงหาปัญญามานานกว่าสองพันปี',
      he: 'חקוק על עמודי מקדש אפולו בדלפי ומדריך מבקשי חכמה זה למעלה מאלפיים שנה.',
    },
    dailyPracticeTitle: { en: 'Twilight Clarity Pause', th: 'หยุดมองอย่างกระจ่างดุจเทพีอะธีนา', he: 'עצירת בהירות של דמדומים' },
    dailyPracticeSteps: {
      en: 'Write down your crossroads in one plain sentence, then ask: “Which choice will I respect myself for a year from now?”',
      th: 'เขียนทางเลือกที่ลังเลลงในหนึ่งประโยคสั้นๆ แล้วถามใจว่า “อีกหนึ่งปีข้างหน้า ฉันจะภูมิใจกับทางเลือกไหนมากที่สุด?”',
      he: 'כתוב את ההתלבטות במשפט אחד פשוט ושאל: באיזו בחירה אכבד את עצמי בעוד שנה?',
    },
  },
];

export function getVerseByTraditionAndFocus(
  tradition: SacredTraditionId,
  focus: SacredFocusId
): SacredVerseEntry {
  return (
    SACRED_VERSES.find((v) => v.tradition === tradition && v.focus === focus) ||
    SACRED_VERSES.find((v) => v.tradition === tradition) ||
    SACRED_VERSES[0]
  );
}

/**
 * Deterministic daily morning verse across all four traditions based on local calendar day.
 */
export function getDailySacredVerse(
  date: Date = new Date(),
  preferredTradition?: SacredTraditionId
): SacredVerseEntry {
  const daySeed =
    date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  if (preferredTradition) {
    const pool = SACRED_VERSES.filter((v) => v.tradition === preferredTradition);
    return pool[daySeed % pool.length] || SACRED_VERSES[0];
  }
  return SACRED_VERSES[daySeed % SACRED_VERSES.length];
}
