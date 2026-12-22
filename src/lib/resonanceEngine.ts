import {
  ElementAffinity,
  GenderOption,
  Language,
  LifeTopic,
  LocalizedText,
  PortalId,
  QuestDoor,
  QuestPulse,
  UserProfile,
} from '../types';
import { t } from './i18n';

export type LifeChapter = 'rising' | 'building' | 'prime_renewal' | 'wisdom' | 'timeless';

export interface GuidedQuestStep {
  portal: Exclude<PortalId, 'home'>;
  title: string;
  cue: string;
}

export interface PersonalMirror {
  hasSignals: boolean;
  salutation: string;
  headline: string;
  lightMirror: string;
  shadowMirror: string;
  horizonNote: string;
  recommendedSteps: GuidedQuestStep[];
}

export interface QuestDoorOption {
  id: Exclude<QuestDoor, 'none'>;
  defaultTopic: LifeTopic;
  element: Exclude<ElementAffinity, 'none'>;
  title: LocalizedText;
  evocation: LocalizedText;
}

export interface QuestPulseOption {
  id: Exclude<QuestPulse, 'none'>;
  title: LocalizedText;
}

export const QUEST_DOORS: QuestDoorOption[] = [
  {
    id: 'horizon',
    defaultTopic: 'peace',
    element: 'air',
    title: {
      th: 'ขอบฟ้าสีทองยามเช้า',
      ja: '夜明けの水平線',
      ko: '열린 새벽의 수평선',
      zh: '微光初現的地平線',
      vi: 'Chân Trời Bình Minh',
      hi: 'प्रभात का खुला क्षितिज',
      es: 'El Horizonte Abierto',
      en: 'The Open Horizon',
    },
    evocation: {
      th: 'อยากมองเห็นความหวังใหม่ และอนาคตที่เบาสบายขึ้น',
      ja: 'これからの希望と、軽やかな次の章を感じたい',
      ko: '앞날의 희망과 가벼운 새 출발을 그려 보고 싶어요',
      zh: '渴望看見新的希望，讓未來多一份明朗與輕盈',
      vi: 'Mong nhìn thấy hy vọng mới và chặng đường nhẹ lòng hơn',
      hi: 'नए अवसरों, आशा और उज्ज्वल भविष्य की झलक पाना चाहता हूँ',
      es: 'Busco esperanza serena y un próximo capítulo más claro',
      en: 'Drawn toward fresh optimism and a brighter next chapter',
    },
  },
  {
    id: 'hearth',
    defaultTopic: 'family',
    element: 'water',
    title: {
      th: 'เรือนไฟอบอุ่นและสายใย',
      ja: 'あたたかな灯りと絆',
      ko: '따뜻한 등불과 가족의 품',
      zh: '溫暖守護的家燈',
      vi: 'Ngọn Lửa Ấm Gia Đình',
      hi: 'स्नेह और परिवार का दीप',
      es: 'El Hogar Sereno',
      en: 'The Warm Hearth',
    },
    evocation: {
      th: 'ห่วงใยคนในครอบครัวและความสัมพันธ์ที่อยากให้ราบรื่น',
      ja: '家族や大切な人との調和をやさしく守りたい',
      ko: '가족과 소중한 인연이 편안하고 화목하길 바라요',
      zh: '掛念家人與重要關係，希望彼此理解、長久安穩',
      vi: 'Quan tâm đến sự bình yên của gia đình và người thương',
      hi: 'परिवार और अपनों के साथ सौहार्द व शांति की चाह है',
      es: 'Cuido el bienestar de mi familia y mis vínculos más cercanos',
      en: 'Holding family, belonging, and gentle harmony close',
    },
  },
  {
    id: 'compass',
    defaultTopic: 'work',
    element: 'fire',
    title: {
      th: 'เข็มทิศแห่งความก้าวหน้า',
      ja: '進むべき道を示す羅針盤',
      ko: '방향을 밝히는 나침반',
      zh: '指引方向的羅盤',
      vi: 'La Bàn Vững Bước',
      hi: 'दिशा दिखाता स्वर्ण कंपास',
      es: 'La Brújula Firme',
      en: 'The Rising Compass',
    },
    evocation: {
      th: 'กำลังมองหาจังหวะที่ดีในงาน การตัดสินใจ และความมั่นคง',
      ja: '仕事や責任の中で、納得できる次の一手を見極めたい',
      ko: '일과 책임 속에서 흔들리지 않는 다음 방향을 찾고 있어요',
      zh: '想在事業、責任與財務之間找到穩健向上的節奏',
      vi: 'Tìm nhịp đi vững vàng cho sự nghiệp và quyết định lớn',
      hi: 'कार्य, निर्णय और स्थिरता में स्पष्ट दिशा चाहता हूँ',
      es: 'Busco impulso claro en el trabajo, decisiones y estabilidad',
      en: 'Seeking clear momentum in work, leadership, and stability',
    },
  },
  {
    id: 'lantern',
    defaultTopic: 'relationship',
    element: 'earth',
    title: {
      th: 'โคมไฟกลางสะพานสงบ',
      ja: '静かな橋を照らす灯籠',
      ko: '고요한 다리 위의 등불',
      zh: '靜橋上的守心提燈',
      vi: 'Chiếc Đèn Lồng Tĩnh Lặng',
      hi: 'शांत सेतु का प्रकाश दीप',
      es: 'El Puente de Linternas',
      en: 'The Lantern Bridge',
    },
    evocation: {
      th: 'แบกรับหลายอย่างไว้เงียบๆ และอยากได้คำตอบที่เข้าใจใจจริง',
      ja: '言葉にしない重みを抱えながら、静かな確信を求めている',
      ko: '말하지 못한 무게를 안고 조용한 위로와 확신을 찾고 있어요',
      zh: '默默承擔了許多，想在安靜中找回被理解與踏實感',
      vi: 'Âm thầm gánh vác nhiều điều và cần một lời thấu hiểu chân thành',
      hi: 'मन में कई ज़िम्मेदारियाँ हैं और शांत स्पष्टता की आवश्यकता है',
      es: 'Llevo mucho en silencio y deseo calma con dirección real',
      en: 'Carrying quiet weight while seeking honest clarity and calm',
    },
  },
];

export const QUEST_PULSES: QuestPulseOption[] = [
  {
    id: 'quiet_hope',
    title: {
      th: 'แม้จะเหนื่อยอยู่เงียบๆ แต่ใจยังเชื่อว่าวันข้างหน้าจะดีขึ้น',
      ja: '静かに疲れを感じつつも、これから良くなると信じたい',
      ko: '조용히 지칠 때도 있지만 앞날은 분명 더 좋아질 거라 믿어요',
      zh: '雖然常默默撐著，內心仍相信更好的章節正在靠近',
      vi: 'Dù đôi lúc lặng lẽ mệt mỏi, lòng vẫn tin ngày mai sẽ sáng hơn',
      hi: 'चुपचाप थकान के बावजूद मुझे विश्वास है कि आगे का समय उज्ज्वल है',
      es: 'Aunque cargo en silencio, siento que viene una etapa más luminosa',
      en: 'Even when I carry a lot quietly, I still believe a brighter chapter is ahead',
    },
  },
  {
    id: 'steady_balance',
    title: {
      th: 'อยากให้ทั้งเรื่องงาน การเงิน และความสุขของครอบครัวเดินไปด้วยกันได้',
      ja: '仕事や生活の安定と、家族の笑顔をどちらも大切にしたい',
      ko: '일과 경제적 안정, 그리고 가족의 평화를 함께 지키고 싶어요',
      zh: '希望事業與財務穩健成長，同時守住家人的溫暖笑容',
      vi: 'Muốn công việc, tài chính và bình an gia đình cùng song hành',
      hi: 'चाहता हूँ कि काम, आर्थिक स्थिरता और परिवार की खुशी साथ चलें',
      es: 'Quiero crecer en lo laboral y económico sin perder la paz en casa',
      en: 'I want steady growth in work and finances without losing peace at home',
    },
  },
  {
    id: 'bold_release',
    title: {
      th: 'พร้อมวางความลังเลเก่าๆ และตัดสินใจก้าวใหม่ด้วยความมั่นใจ',
      ja: 'これまでの迷いを手放し、自信を持って新しい一歩を選びたい',
      ko: '오래된 망설임을 내려놓고 자신 있게 다음 걸음을 내딛고 싶어요',
      zh: '準備好放下舊的猶豫，帶著定力迎接下一次關鍵轉折',
      vi: 'Sẵn sàng buông bớt do dự cũ để tự tin mở ra bước ngoặt mới',
      hi: 'पुरानी झिझक छोड़कर आत्मविश्वास के साथ नया कदम उठाने के लिए तैयार हूँ',
      es: 'Estoy listo para soltar viejas dudas y confiar en mi próximo paso',
      en: 'I am ready to release old hesitation and trust my next decisive step',
    },
  },
  {
    id: 'deep_bond',
    title: {
      th: 'อยากเข้าใจคนสำคัญให้ลึกซึ้งขึ้น และให้ความรักความผูกพันอบอุ่นกว่าเดิม',
      ja: '大切な人との絆を深め、誤解のない温かな関係を育てたい',
      ko: '소중한 사람과 더 깊이 통하고 따뜻한 신뢰를 이어가고 싶어요',
      zh: '想更讀懂在意的人，讓感情與家庭關係更柔軟有默契',
      vi: 'Mong thấu hiểu người quan trọng hơn để tình cảm thêm ấm áp',
      hi: 'अपनों के साथ विश्वास और भावनात्मक जुड़ाव को और गहरा बनाना चाहता हूँ',
      es: 'Deseo mayor entendimiento y calidez en los vínculos que más importan',
      en: 'I want deeper understanding and warmth in the relationships that matter most',
    },
  },
];

export function detectRegionFromTimezone(): string {
  if (typeof window === 'undefined') return '';
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const parts = tz.split('/');
    const rawCity = parts[parts.length - 1] || '';
    if (!rawCity || rawCity.toUpperCase() === 'UTC' || rawCity.toUpperCase() === 'GMT') {
      return '';
    }
    return rawCity.replace(/_/g, ' ').slice(0, 48);
  } catch {
    return '';
  }
}

export function deriveUserAge(profile: UserProfile): number | null {
  const currentYear = new Date().getFullYear();
  if (profile.dob && /^\d{4}-\d{2}-\d{2}$/.test(profile.dob)) {
    const [y, m, d] = profile.dob.split('-').map(Number);
    const now = new Date();
    let age = now.getFullYear() - y;
    const monthDiff = now.getMonth() + 1 - m;
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < d)) {
      age -= 1;
    }
    if (age >= 13 && age <= 105) return age;
  }
  if (profile.birthYear && profile.birthYear >= 1920 && profile.birthYear <= currentYear - 13) {
    return currentYear - profile.birthYear;
  }
  return null;
}

export function deriveLifeChapter(age: number | null): LifeChapter {
  if (age === null) return 'timeless';
  if (age < 30) return 'rising';
  if (age < 40) return 'building';
  if (age <= 52) return 'prime_renewal';
  return 'wisdom';
}

function getTimeOfDayGreeting(lang: Language): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return t(lang, {
      th: 'อรุณสวัสดิ์',
      ja: 'おはようございます',
      ko: '좋은 아침이에요',
      zh: '早安',
      vi: 'Chào buổi sáng',
      hi: 'सुप्रभात',
      es: 'Buenos días',
      en: 'Good morning',
    });
  }
  if (hour < 18) {
    return t(lang, {
      th: 'สวัสดียามบ่าย',
      ja: 'こんにちは',
      ko: '편안한 오후예요',
      zh: '午安',
      vi: 'Chào buổi chiều',
      hi: 'नमस्कार',
      es: 'Buenas tardes',
      en: 'Good afternoon',
    });
  }
  return t(lang, {
    th: 'สวัสดียามเย็น',
    ja: 'こんばんは',
    ko: '고요한 저녁이에요',
    zh: '晚安',
    vi: 'Chào buổi tối',
    hi: 'शुभ संध्या',
    es: 'Buenas noches',
    en: 'Good evening',
  });
}

function chapterHeadline(chapter: LifeChapter, door: QuestDoor, lang: Language): string {
  if (chapter === 'prime_renewal') {
    if (door === 'hearth') {
      return t(lang, {
        th: 'ช่วงวัยแห่งความนิ่งลึก: ปกป้องบ้านให้อบอุ่นโดยไม่ลืมดูแลใจตัวเอง',
        ja: '実りと再出発の時期：家族を守りながら、あなた自身の希望も温めるとき',
        ko: '깊어지는 중년의 전환점: 가족을 지키면서도 내 안의 희망을 다시 밝힐 때',
        zh: '沉穩與煥新的黃金章節：守護家人的同時，也為自己留一盞明亮的燈',
        vi: 'Giai đoạn chín muồi: Giữ ấm mái nhà và thắp lại niềm hy vọng cho riêng mình',
        hi: 'परिपक्वता और नव-उत्साह का दौर: परिवार की देखभाल के साथ अपने सपनों को भी संवारें',
        es: 'Etapa de madurez y renovación: cuidar a los tuyos mientras renace tu propio impulso',
        en: 'A season of seasoned renewal: protecting home while your own optimism rises again',
      });
    }
    if (door === 'compass') {
      return t(lang, {
        th: 'พลังของประสบการณ์กำลังสุกงอม ถึงเวลาที่ความมั่นใจและโอกาสใหม่จะบรรจบกัน',
        ja: '積み重ねた経験が実を結ぶとき。静かな自信が次の扉を開きます',
        ko: '쌓아 온 경험이 빛을 발하는 시기, 차분한 확신이 새로운 문을 엽니다',
        zh: '歷練正在化為真正的底氣，新的事業與生活契機正悄悄靠攏',
        vi: 'Kinh nghiệm nhiều năm đang kết trái—sự điềm tĩnh của bạn đang mở ra cơ hội mới',
        hi: 'आपका संचित अनुभव अब फल देने को तैयार है—शांत आत्मविश्वास नए द्वार खोल रहा है',
        es: 'Tu experiencia está madurando en claridad: se abre una etapa más firme y prometedora',
        en: 'Your earned experience is turning into quiet leverage—a steadier, brighter chapter is opening',
      });
    }
    return t(lang, {
      th: 'บทใหม่ของความหวังกำลังเริ่มขึ้น จากความนิ่งและสายตาที่มองชีวิตขาดกว่าเดิม',
      ja: 'これまで乗り越えてきた歩みが力になり、穏やかで確かな希望が芽生えています',
      ko: '그동안 견뎌 온 시간이 단단한 힘이 되어, 한층 밝고 차분한 새 장이 열리고 있어요',
      zh: '你走過的每一段路都已沉澱成力量，一場更踏實、更有希望的新章正在展開',
      vi: 'Mọi chặng đường đã qua đang kết thành bản lĩnh—một chương mới sáng rõ hơn đang mở ra',
      hi: 'अब तक के अनुभव आपकी सबसे बड़ी ताकत हैं—एक शांत, आशावादी नया अध्याय शुरू हो रहा है',
      es: 'Todo lo que ya superaste hoy es tu fuerza: comienza una etapa de optimismo sereno',
      en: 'Everything you have weathered is turning into quiet strength—a more optimistic chapter is opening',
    });
  }

  if (chapter === 'rising') {
    return t(lang, {
      th: 'คุณกำลังวางรากฐานชีวิตในแบบของตัวเอง—ความชัดเจนจะชัดขึ้นเมื่อคุณลงมือทีละก้าว',
      ja: '自分の軸を育てる大切な季節。小さな一歩が未来の輪郭をはっきりさせます',
      ko: '나만의 방향을 그려 가는 빛나는 시기, 오늘의 작은 선택이 큰 길을 엽니다',
      zh: '你正站在探索與成長的起點，每一個真誠的小決定都在點亮未來',
      vi: 'Bạn đang định hình con đường riêng—mỗi bước nhỏ hôm nay đều mở rộng tương lai',
      hi: 'आप अपने मार्ग की मजबूत नींव रख रहे हैं—हर छोटा कदम स्पष्टता लाएगा',
      es: 'Estás trazando tu propio camino: cada paso honesto de hoy abre nuevas puertas',
      en: 'You are shaping your own footing—clarity grows quickly with each honest step forward',
    });
  }

  if (chapter === 'building') {
    return t(lang, {
      th: 'ช่วงสร้างสมดุลระหว่างความฝันกับความรับผิดชอบ—ความสงบใจคือพลังลับของคุณ',
      ja: '夢と責任のバランスを整える時期。心の余白が確かな前進を支えます',
      ko: '꿈과 책임의 균형을 맞춰 가는 시기, 마음의 여유가 흔들림 없는 힘을 줍니다',
      zh: '在理想與責任之間建立平衡的關鍵期，穩住心就能迎來順流',
      vi: 'Giai đoạn cân bằng giữa ước mơ và trách nhiệm—sự bình tâm là điểm tựa lớn nhất',
      hi: 'सपनों और ज़िम्मेदारियों में संतुलन का समय—आपकी शांति ही आपकी सबसे बड़ी शक्ति है',
      es: 'Tiempo de equilibrar ambición y calma: tu serenidad multiplicará tus resultados',
      en: 'A pivotal chapter of balancing ambition and care—your calm center is your hidden advantage',
    });
  }

  if (chapter === 'wisdom') {
    return t(lang, {
      th: 'ช่วงเวลาแห่งปัญญาและความอิ่มใจ—เลือกทุ่มเทพลังให้สิ่งที่คู่ควรกับใจคุณจริงๆ',
      ja: '豊かな経験が輝きを増す季節。本当に大切なものへ穏やかに力を注ぐときです',
      ko: '깊은 지혜가 빛나는 시기, 진정 소중한 것에만 마음을 내어 주어도 충분합니다',
      zh: '歲月沉澱出清澈的智慧，此刻最適合把心力留給真正滋養你的人與事',
      vi: 'Mùa của sự sâu sắc và an nhiên—hãy dành năng lượng cho những điều thật sự xứng đáng',
      hi: 'गहन विवेक और संतोष का चरण—अपनी ऊर्जा केवल सार्थक और शांत मार्ग में लगाएँ',
      es: 'Una etapa de sabiduría serena: enfoca tu energía solo en lo que de verdad te nutre',
      en: 'A season of earned wisdom and clarity—invest your heart only in what truly nourishes you',
    });
  }

  return t(lang, {
    th: 'พื้นที่เงียบสงบที่ค่อยๆ รับฟังและสะท้อนทิศทางที่เหมาะกับจังหวะชีวิตของคุณวันนี้',
    ja: 'いまのあなたの歩みにそっと寄り添い、前向きな次の一歩を映し出します',
    ko: '지금 당신의 리듬에 맞춰 따뜻하고 분명한 다음 걸음을 비춰 드립니다',
    zh: '貼合你此刻的生命節奏，溫柔映照內在力量與前行的方向',
    vi: 'Lắng nghe nhịp sống hiện tại của bạn để soi sáng bước đi bình an phía trước',
    hi: 'आपके वर्तमान जीवन-लय के अनुरूप शांत, स्पष्ट और आशावादी मार्गदर्शन',
    es: 'Acompañando tu momento presente con claridad cálida y dirección serena',
    en: 'Attuned to your present rhythm—offering steady reflection and clear next steps',
  });
}

function buildLightMirror(
  chapter: LifeChapter,
  gender: GenderOption,
  door: QuestDoor,
  age: number | null,
  lang: Language
): string {
  if (chapter === 'prime_renewal') {
    const ageLabel = age ? `${age}` : '40+';
    if (gender === 'male') {
      return t(lang, {
        th: `ในวัย ${ageLabel} ปี คุณเป็นคนที่พึ่งพาได้และอดทนกว่าที่คนรอบข้างรู้ จุดแข็งของคุณคือการมองเห็นทางออกในวันที่สถานการณ์กดดัน และยังเก็บประกายความหวังเพื่อครอบครัวและอนาคตไว้เสมอ`,
        ja: `${ageLabel}歳の今、あなたは周囲が気づく以上に多くを支え、静かに踏ん張ってきた人です。重圧の中でも現実的な道筋を見つけ、家族と未来への希望を失わない芯の強さがあります。`,
        ko: `${ageLabel}세의 지금, 당신은 겉으로 드러내지 않아도 묵묵히 책임져 온 단단한 사람입니다. 압박 속에서도 길을 찾아내고 가족과 미래에 대한 희망을 끝까지 지켜 내는 힘이 있습니다.`,
        zh: `走到 ${ageLabel} 歲，你比身邊人以為的更能扛、也更重情。你真正耀眼的優勢，是在壓力之下依然能看清現實出路，並為家人與未來保留那份踏實的樂觀。`,
        vi: `Ở tuổi ${ageLabel}, bạn vững vàng và gánh vác nhiều hơn những gì người khác thấy. Điểm sáng lớn nhất của bạn là giữ được sự tỉnh táo giữa áp lực mà vẫn nuôi hy vọng cho gia đình và tương lai.`,
        hi: `${ageLabel} वर्ष की इस अवस्था में आप जितना दिखाते हैं, उससे कहीं अधिक धैर्य और ज़िम्मेदारी संभालते हैं। दबाव में भी समाधान खोज लेना और परिवार व भविष्य के प्रति आशा बनाए रखना आपकी सच्ची शक्ति है।`,
        es: `A los ${ageLabel} años, sostienes más de lo que la mayoría alcanza a ver. Tu mayor fortaleza es mantener criterio bajo presión sin apagar nunca la esperanza por tu familia y tu futuro.`,
        en: `At ${ageLabel}, you carry more quiet reliability than most people ever see. Your real strength is staying practical under pressure while keeping an honest optimism alive for your family and what comes next.`,
      });
    }
    return t(lang, {
      th: `ในวัย ${ageLabel} ปี ประสบการณ์ชีวิตทำให้คุณอ่านคนและสถานการณ์ได้ลึกขึ้นมาก คุณมีทั้งความอ่อนโยนต่อคนรักและพลังใจในการสร้างบทใหม่ให้มั่นคงกว่าเดิม`,
      ja: `${ageLabel}歳の今、これまでの経験が確かな直感と包容力に変わっています。大切な人を思いやる優しさと、未来を自分の手で選び直すしなやかな強さがあります。`,
      ko: `${ageLabel}세의 지금, 그동안의 경험이 깊은 안목과 따뜻함으로 자리 잡았습니다. 소중한 이들을 돌보는 다정함과 새 길을 열어 갈 단단한 용기를 함께 지니고 있어요.`,
      zh: `來到 ${ageLabel} 歲，歲月賦予你更敏銳的洞察與溫柔定力。你既懂得照顧重要的人，也擁有親手重塑下一個更明亮階段的勇氣。`,
      vi: `Ở tuổi ${ageLabel}, trải nghiệm sống đã hóa thành trực giác sâu sắc và sự bền bỉ dịu dàng—bạn đủ vững để vừa chăm lo người thân vừa mở lối đi mới.`,
      hi: `${ageLabel} वर्ष की उम्र में आपके अनुभव ने आपको गहरी समझ और कोमल दृढ़ता दी है—आप अपनों का संबल भी हैं और नए अध्याय के निर्माता भी।`,
      es: `A los ${ageLabel} años, tu experiencia se ha vuelto intuición serena: tienes la calidez para cuidar a los tuyos y la entereza para renovar tu futuro.`,
      en: `At ${ageLabel}, your lived experience has sharpened into steady discernment—you have both the warmth to care for loved ones and the resolve to shape a brighter next chapter.`,
    });
  }

  if (door === 'horizon') {
    return t(lang, {
      th: 'คุณมีสายตาที่มองเห็นโอกาสใหม่ได้เร็วกว่าความกลัว แรงบันดาลใจเงียบๆ ในใจกำลังพาคุณไปเจอบทสนทนาและจังหวะชีวิตที่เปิดกว้างขึ้น',
      ja: '不安よりも先に可能性を感じ取る柔軟さがあなたの強みです。静かな前向きさが、新しいご縁と好機を引き寄せています。',
      ko: '두려움보다 가능성을 먼저 바라보는 감각이 당신의 강점입니다. 조용한 낙관이 새로운 기회와 좋은 인연을 불러오고 있어요.',
      zh: '你內在擁有穿透迷霧的希望感，這份不輕言放棄的明朗，正吸引更契合的新契機靠近。',
      vi: 'Bạn có khả năng nhìn thấy ánh sáng phía trước ngay cả khi mọi thứ còn mờ—sự lạc quan điềm tĩnh ấy đang mở ra cơ duyên mới.',
      hi: 'कठिनाइयों के पार संभावनाएँ देखने की आपकी क्षमता अद्भुत है—यही शांत आशावाद नए अवसर खींच रहा है।',
      es: 'Tienes el don de percibir salidas incluso en días nublados; ese optimismo sereno está atrayendo nuevas oportunidades.',
      en: 'You naturally sense possibilities beyond short-term friction—that steady optimism is already opening fresh doors.',
    });
  }

  return t(lang, {
    th: 'คุณมีความจริงใจและความมุ่งมั่นที่คนใกล้ตัวสัมผัสได้เสมอ เมื่อคุณให้เวลากับการฟังเสียงตัวเอง คำตอบที่ใช่จะค่อยๆ ชัดเจนขึ้นเอง',
    ja: 'あなたの誠実さと粘り強さは、身近な人に確かな安心を与えています。自分の本音に静かに耳を澄ますほど、最善の選択が見えてきます。',
    ko: '당신의 진심과 꾸준함은 주변 사람들에게 큰 믿음을 줍니다. 내 마음의 소리에 잠시 귀 기울일수록 가장 알맞은 길이 선명해집니다.',
    zh: '你的真誠與穩健始終是身邊人的定心丸；當你願意先安頓自己的內心，對的答案自然會浮現。',
    vi: 'Sự chân thành và bền bỉ của bạn luôn mang lại cảm giác an tâm cho người xung quanh—càng lắng nghe mình, hướng đi càng rõ.',
    hi: 'आपकी ईमानदारी और धैर्य लोगों को भरोसा देते हैं; जब आप अपने भीतर सुनते हैं, सही रास्ता स्वतः स्पष्ट होता है।',
    es: 'Tu sinceridad y constancia inspiran confianza real; cuanto más escuchas tu propia calma, más claro se vuelve el camino.',
    en: 'Your sincerity and steadiness quietly anchor the people around you; when you pause to listen inward, your truest path becomes unmistakable.',
  });
}

function buildShadowMirror(
  chapter: LifeChapter,
  pulse: QuestPulse,
  focusTopic: LifeTopic,
  lang: Language
): string {
  if (pulse === 'quiet_hope' || chapter === 'prime_renewal') {
    return t(lang, {
      th: 'ด้านที่ควรอ่อนโยนกับตัวเอง: บางครั้งคุณมักเก็บความกังวลเรื่องอนาคต งาน และครอบครัวไว้คนเดียวจนใจล้าโดยไม่รู้ตัว การแบ่งเบาหรือพักหายใจไม่ใช่ความอ่อนแอ แต่คือการเติมพลังให้ไปต่อได้ไกลขึ้น',
      ja: 'そっと労わりたい影の部分：将来の見通しや家族・仕事の責任をひとりで抱え込み、知らないうちに心を張りつめすぎてしまうことがあります。少し力を抜くことは弱さではなく、長く歩むための知恵です。',
      ko: '조심스레 돌봐야 할 마음의 그림자: 일과 가족, 미래에 대한 부담을 혼자 삭이다 보면 나도 모르게 마음이 지치기 쉽습니다. 잠시 기대거나 쉬어 가는 것은 약함이 아니라 더 멀리 가기 위한 지혜예요.',
      zh: '需要溫柔覺察的一面：你容易把對未來的擔憂、工作與家庭的壓力全往心裡吞，久了反而懷疑自己做得不夠。允許自己喘口氣、開口分擔，不是退縮，而是讓你走得更遠的底氣。',
      vi: 'Góc khuất cần dịu dàng với chính mình: Đôi khi bạn tự gồng gánh nỗi lo công việc, gia đình và tương lai một mình đến mỏi mệt. Cho phép bản thân nghỉ nhịp hoặc chia sẻ không phải yếu đuối, mà là cách đi đường dài bền vững.',
      hi: 'जिस पहलू पर स्वयं के प्रति कोमल रहें: कई बार आप भविष्य, काम और परिवार की चिंता अकेले भीतर दबा लेते हैं जिससे अनजाने में थकान बढ़ती है। थोड़ा रुकना और मन हल्का करना कमज़ोरी नहीं, बल्कि दीर्घकालिक शक्ति है।',
      es: 'Lo que merece tu compasión hoy: a veces cargas en silencio la presión del futuro, el trabajo y la familia hasta agotarte sin pedir respiro. Soltar un poco el peso no es debilidad—es la clave para avanzar con lucidez.',
      en: 'A gentle mirror to watch: you can easily shoulder worry about the future, work, and family all by yourself until quiet fatigue sets in. Sharing the weight or taking a real pause is not weakness—it is how you protect your momentum.',
    });
  }

  if (pulse === 'steady_balance' || focusTopic === 'work' || focusTopic === 'financial') {
    return t(lang, {
      th: 'ด้านที่ควรระวังเบาๆ: ความอยากให้ทุกอย่างลงตัวเร็วๆ อาจทำให้คุณกดดันตัวเองเกินจำเป็น ลองเลือกโฟกัสสิ่งที่ควบคุมได้ในสัปดาห์นี้เพียง 1–2 เรื่อง แล้วปล่อยให้ความสำเร็จค่อยๆ ก่อตัว',
      ja: 'そっと意識したい点：すべてを完璧に整えようと急ぐほど、本来の判断力が曇りやすくなります。今週は手が届く1〜2つの要に絞るだけで、流れがぐっと軽くなります。',
      ko: '가볍게 돌아볼 점: 모든 것을 한 번에 완벽히 해결하려 하면 마음이 급해질 수 있어요. 이번 주는 내가 다룰 수 있는 한두 가지 핵심에만 집중해 보세요.',
      zh: '溫柔提醒：越想把每一件事都一次做到滿分，越容易消耗熱情。這週只需先穩住最關鍵的一兩件事，好轉的骨牌就會自然啟動。',
      vi: 'Điểm cần lưu ý nhẹ: Mong mọi thứ ổn thỏa ngay lập tức dễ khiến bạn tự tạo áp lực. Tuần này chỉ cần giữ chắc 1–2 việc cốt lõi, nhịp thuận sẽ tự mở ra.',
      hi: 'ध्यान रखने योग्य बात: सब कुछ एक साथ ठीक करने की जल्दी मन पर अतिरिक्त दबाव डालती है। इस सप्ताह बस 1–2 मुख्य कामों पर शांत ध्यान दें।',
      es: 'Un recordatorio amable: exigirte resolverlo todo de golpe nubla tu claridad. Concéntrate esta semana en uno o dos pasos concretos y deja que el impulso haga el resto.',
      en: 'A gentle caution: trying to solve every moving piece at once drains your clarity. Focus on just one or two levers this week and let steady momentum do the heavy lifting.',
    });
  }

  return t(lang, {
    th: 'ด้านที่ควรโอบรับอย่างเข้าใจ: ความลังเลไม่ได้แปลว่าคุณเดินผิดทาง แต่เป็นสัญญาณว่าใจต้องการความชัดเจนก่อนลงมือ ให้เวลาตัวเองสักครู่แล้วค่อยเลือกสิ่งที่สอดคล้องกับความสบายใจที่สุด',
    ja: 'やさしく受け止めたい点：迷いが出るのは間違いのサインではなく、納得して進みたい心の誠実さです。急がず一呼吸おけば、しっくりくる答えが自然と浮かびます。',
    ko: '따뜻하게 안아 줄 점: 망설임은 잘못 가고 있다는 뜻이 아니라 더 진심으로 선택하고 싶다는 신호입니다. 잠깐 숨을 고르면 마음이 편안한 답이 또렷해져요.',
    zh: '溫柔覺察：一時的猶豫不代表走錯路，而是內心渴望更真誠的確認。給自己一點留白，心裡最踏實的選項會自然浮現。',
    vi: 'Điều cần bao dung với mình: Chút chần chừ không có nghĩa là đi sai hướng, mà là lòng bạn cần thêm sự rõ ràng trước khi bước tới.',
    hi: 'स्वयं को समझें: थोड़ी झिझक गलत रास्ते का संकेत नहीं, बल्कि मन की स्पष्टता की माँग है—शांत होकर चुनें।',
    es: 'Para mirar con amabilidad: dudar no significa equivocarse, sino que tu intuición pide un momento de calma antes de elegir.',
    en: 'A gentle reminder: hesitation does not mean you are off track—it simply means your intuition wants one calm breath of clarity before committing.',
  });
}

function buildHorizonNote(profile: UserProfile, lang: Language): string {
  const symbol = (profile.lastPortalSymbol || '').trim();
  const depth = profile.resonanceDepth || 0;

  if (symbol) {
    return t(lang, {
      th: `สายใยจากสัญลักษณ์ล่าสุดของคุณ (${symbol}) กำลังชี้ไปในทิศทางเดียวกัน: เรื่องงาน ครอบครัว และความหวังข้างหน้ากำลังค่อยๆ เปิดช่องว่างให้คุณหายใจได้โล่งขึ้น`,
      ja: `先ほど受け取ったサイン（${symbol}）とも静かに響き合っています。仕事・家族・これからの見通しに、ふっと息をつける明るい余白が開きはじめています。`,
      ko: `방금 마주한 상징(${symbol})과도 조용히 이어지고 있어요. 일과 가족, 그리고 앞날의 흐름 속에 한결 숨통이 트이는 밝은 여백이 열리고 있습니다.`,
      zh: `這份感受正與你剛剛抽到的啟示（${symbol}）相互呼應：工作、家庭與未來的步調，正在悄悄為你騰出更舒展的空間。`,
      vi: `Điều này hòa nhịp thật êm với dấu hiệu bạn vừa gặp (${symbol}): công việc, gia đình và chặng đường tới đang mở ra khoảng thở nhẹ nhàng hơn.`,
      hi: `यह आपके हालिया संकेत (${symbol}) से भी सुंदर मेल खाता है—काम, परिवार और आने वाले समय में नई सुकून भरी जगह बन रही है।`,
      es: `Esto armoniza con la señal que acabas de recibir (${symbol}): se abre un espacio más liviano y esperanzador para tu trabajo, tu familia y tu futuro.`,
      en: `This echoes the symbol that met you recently (${symbol}): room for steadier hope is quietly opening across your work, family, and next chapter.`,
    });
  }

  if (depth >= 2) {
    return t(lang, {
      th: 'ทุกก้าวที่คุณสำรวจในวันนี้กำลังร้อยเรียงภาพเดียวกัน—คุณกำลังเปลี่ยนผ่านจากความเหนื่อยล้าเงียบๆ ไปสู่ความมั่นคงที่อบอุ่นและมีหวังมากขึ้น',
      ja: '今日たどってきたひとつひとつの選択が、同じ温かい方向を示しています。静かな疲れから、希望ある安定へと流れが切り替わりつつあります。',
      ko: '오늘 둘러본 여러 이야기들이 하나의 따뜻한 방향을 가리키고 있어요. 조용한 피로에서 벗어나 희망 있는 안정으로 흐름이 옮겨 가고 있습니다.',
      zh: '你今天走過的每一次探索都在匯聚同一個方向：你正從默默承壓，走向更溫暖、更有底氣的順境。',
      vi: 'Những lựa chọn bạn vừa đi qua đều hướng về một mạch chung: chuyển từ gánh nặng thầm lặng sang sự vững vàng đầy hy vọng.',
      hi: 'आज आपके हर चरण एक ही सकारात्मक दिशा दिखा रहे हैं—आप चुपचाप दबाव से निकलकर शांत, आशावादी स्थिरता की ओर बढ़ रहे हैं।',
      es: 'Cada paso que has explorado hoy converge en la misma dirección: pasas del desgaste silencioso a una estabilidad más luminosa.',
      en: 'Each sanctuary you have touched today points the same way: you are shifting from quiet strain into warmer, more confident ground.',
    });
  }

  return t(lang, {
    th: 'ลองก้าวต่อไปยังศาสตร์ที่คัดไว้ให้คุณด้านล่าง เพื่อเปิดมุมมองเรื่องอนาคต ครอบครัว และการงานให้ชัดเจนขึ้นทีละชั้น',
    ja: '下のガイドから気になる扉を1つ開いてみてください。未来・家族・仕事へのヒントがより鮮やかに重なっていきます。',
    ko: '아래에 맞춰 둔 다음 여정을 하나씩 열어 보세요. 미래와 가족, 일에 대한 답이 한층 또렷하게 이어집니다.',
    zh: '不妨接著走進下方為你挑選的下一扇門，讓未來、家庭與事業的輪廓一層層變得更加清晰。',
    vi: 'Hãy bước tiếp vào một gợi ý bên dưới để thấy rõ hơn triển vọng tương lai, gia đình và công việc của riêng bạn.',
    hi: 'नीचे दिए गए अगले चरणों में से कोई एक चुनें—भविष्य, परिवार और कार्य के संकेत और स्पष्ट होते जाएँगे।',
    es: 'Da el siguiente paso en cualquiera de las puertas sugeridas abajo para iluminar tu futuro, tu familia y tu trabajo.',
    en: 'Step into one of the curated doors below to deepen clarity around your future, family, and work.',
  });
}

function buildRecommendedSteps(profile: UserProfile, lang: Language): GuidedQuestStep[] {
  const door = profile.questDoor || 'horizon';
  const steps: GuidedQuestStep[] = [];

  if (door === 'compass') {
    steps.push({
      portal: 'tarot',
      title: t(lang, { th: 'เปิดไพ่ทิศทางงานและอนาคต', ja: '仕事と未来のタロット', ko: '일과 미래 타로 한 장', zh: '抽一張事業與未來塔羅', vi: 'Rút bài Tarot cho sự nghiệp', hi: 'कार्य व भविष्य टैरो कार्ड', es: 'Tarot de impulso laboral', en: 'Draw your direction Tarot card' }),
      cue: t(lang, { th: 'ดูจังหวะสำคัญและโอกาสใหม่', ja: '次の好機と行動の鍵', ko: '다음 기회와 선택의 힌트', zh: '看見下一波契機與行動提示', vi: 'Nhìn rõ cơ hội và bước đi tới', hi: 'अगले अवसर और सही समय का संकेत', es: 'Revela el momento clave y tu acción', en: 'Spot your next opening and calm action' }),
    });
    steps.push({
      portal: 'horoscope',
      title: t(lang, { th: 'ดูแผนที่ดวงดาวประจำตัว', ja: 'あなたの星座チャート', ko: '나의 별자리 운세 차트', zh: '探索你的專屬星盤', vi: 'Xem bản đồ sao cá nhân', hi: 'अपना नक्षत्र व राशि चक्र देखें', es: 'Explora tu carta estelar', en: 'Explore your star constellation' }),
      cue: t(lang, { th: 'อ่านรอบพลังชีวิตและจังหวะเวลา', ja: '運気の波とタイミングを読む', ko: '운의 흐름과 타이밍 확인', zh: '掌握近期運勢波段與節奏', vi: 'Đọc nhịp thời vận quanh bạn', hi: 'वर्तमान ग्रह-स्थिति और शुभ समय', es: 'Lee tu ciclo y momento favorable', en: 'Read your current timing and house focus' }),
    });
    steps.push({
      portal: 'crystal',
      title: t(lang, { th: 'รับหินเสริมพลังความมั่นคง', ja: '軸を整えるクリスタル', ko: '흔들림 없는 원석 처방', zh: '領取穩心開運水晶', vi: 'Nhận bộ đá vững tâm', hi: 'स्थिरता व साहस का रत्न चुनें', es: 'Cristales de foco y firmeza', en: 'Hold your grounding crystals' }),
      cue: t(lang, { th: 'คลายแรงกดดันและเติมสมาธิ', ja: '重圧を和らげ集中を高める', ko: '부담을 덜고 집중력 채우기', zh: '卸下壓力、找回清澈專注', vi: 'Xoa dịu áp lực và tăng tập trung', hi: 'दबाव कम कर एकाग्रता बढ़ाएँ', es: 'Libera tensión y afina tu enfoque', en: 'Release pressure and sharpen focus' }),
    });
    return steps;
  }

  if (door === 'hearth') {
    steps.push({
      portal: 'crystal',
      title: t(lang, { th: 'ชุดคริสตัลดูแลใจและครอบครัว', ja: '家族と調和のクリスタル', ko: '가족 · 마음 안정 원석', zh: '家庭和諧水晶組', vi: 'Bộ đá bình an gia đình', hi: 'परिवार व सौहार्द रत्न सेट', es: 'Cristales para el hogar', en: 'Family harmony crystal set' }),
      cue: t(lang, { th: 'เติมความอบอุ่นและลดความตึงเครียด', ja: '温かな対話と安心感を育む', ko: '따뜻한 대화와 평온 채우기', zh: '帶來柔和對話與踏實安定', vi: 'Nuôi dưỡng sự êm ấm và thấu hiểu', hi: 'घर में स्नेह और शांति बढ़ाएँ', es: 'Calma el ambiente y suaviza diálogos', en: 'Invite warmth and calmer conversations' }),
    });
    steps.push({
      portal: 'birthday',
      title: t(lang, { th: 'เรื่องราววันเกิดของคุณ', ja: 'わたしの誕生日ストーリー', ko: '나의 생일 이야기', zh: '我的生日物語', vi: 'Câu chuyện ngày sinh của bạn', hi: 'मेरी जन्म कहानी', es: 'Tu historia de nacimiento', en: 'Your Birthday Story' }),
      cue: t(lang, { th: 'รวมจุดแข็งที่ทำให้คุณเป็นหลักให้คนรักได้', ja: 'あなた本来の支える力を再発見', ko: '당신만의 든든한 강점 확인', zh: '看見你與生俱來的守護能量', vi: 'Khám phá nguồn lực vốn có của bạn', hi: 'आपकी जन्मजात शक्तियों का संकलन', es: 'Descubre tus dones naturales de sostén', en: 'See all your warm birthday gifts in one quiet place' }),
    });
    steps.push({
      portal: 'tarot',
      title: t(lang, { th: 'ไพ่ทาโรต์เพื่อความเข้าใจกัน', ja: '絆を照らすタロット', ko: '관계를 비추는 타로', zh: '照亮關係的塔羅牌', vi: 'Tarot thấu hiểu tình thân', hi: 'रिश्तों की स्पष्टता हेतु टैरो', es: 'Tarot para tus vínculos', en: 'Tarot for deeper connection' }),
      cue: t(lang, { th: 'มุมมองอ่อนโยนสำหรับคนสำคัญ', ja: '大切な人との距離を優しく整える', ko: '소중한 이와의 마음을 잇는 힌트', zh: '為重要關係找到溫柔解方', vi: 'Góc nhìn dịu dàng cho người thương', hi: 'अपनों के मन को समझने का सरल संकेत', es: 'Perspectiva cálida para tus seres queridos', en: 'Gentle clarity for the people you love' }),
    });
    return steps;
  }

  // Default: Horizon / Lantern balanced flow (Tarot -> Dream -> Horoscope)
  steps.push({
    portal: 'tarot',
    title: t(lang, { th: 'เปิดไพ่บทต่อไปของชีวิต', ja: '次の章を映すタロット', ko: '다음 장을 여는 타로', zh: '抽一張下一章的塔羅牌', vi: 'Rút bài Tarot cho chương mới', hi: 'नए अध्याय का टैरो कार्ड चुनें', es: 'Tarot de tu próximo capítulo', en: 'Draw your next-chapter Tarot' }),
    cue: t(lang, { th: 'รับข้อความให้กำลังใจและทิศทางตรงหน้า', ja: '今のあなたに響く希望のメッセージ', ko: '오늘 나에게 닿는 희망의 메시지', zh: '收下此刻最貼近心境的希望指引', vi: 'Nhận thông điệp hy vọng dành riêng cho bạn', hi: 'आज का स्पष्ट और आशावादी संदेश', es: 'Recibe un mensaje claro y alentador', en: 'Receive a tailored message of clarity and hope' }),
  });
  steps.push({
    portal: 'dream',
    title: t(lang, { th: 'ถอดรหัสความฝันและเสียงในใจ', ja: '夢と潜在意識のメッセージ', ko: '꿈과 마음속 신호 풀기', zh: '解讀夢境與內在聲音', vi: 'Giải mã giấc mơ và tiềm thức', hi: 'स्वप्न व अंतर्मन का सरल अर्थ', es: 'Escucha tus sueños y calma', en: 'Decode a dream or inner feeling' }),
    cue: t(lang, { th: 'เข้าใจอารมณ์ลึกๆ อย่างอ่อนโยนและมีหวัง', ja: '心の奥のサインを優しくほどく', ko: '마음속 신호를 따뜻하고 쉽게 이해하기', zh: '用溫柔易懂的方式讀懂潛意識的提醒', vi: 'Thấu hiểu điều lòng bạn đang nhắn nhủ', hi: 'गहरी भावनाओं को सरल व सुखद रूप में समझें', es: 'Comprende tus señales internas con paz', en: 'Gentle, reassuring clarity on what weighs beneath' }),
  });
  steps.push({
    portal: 'horoscope',
    title: t(lang, { th: 'แผนที่ดวงดาวและจังหวะโชคดี', ja: '星座と好機のサイクル', ko: '별자리 차트와 좋은 흐름', zh: '查看你的星象與好運週期', vi: 'Bản đồ sao và chu kỳ thuận lợi', hi: 'नक्षत्र चक्र व शुभ समय देखें', es: 'Tu mapa estelar y ciclo', en: 'Your constellation & lucky rhythm' }),
    cue: t(lang, { th: 'เห็นจังหวะดีๆ ของครอบครัว การงาน และใจ', ja: '家族・仕事・心の追い風を確かめる', ko: '가족·일·마음의 순풍 살펴보기', zh: '看見家庭、工作與內心的順風時段', vi: 'Nhìn thấy thời điểm thuận lợi phía trước', hi: 'परिवार, कार्य और मन के अनुकूल योग', es: 'Descubre tus vientos a favor', en: 'See where tailwinds are building next' }),
  });
  return steps;
}

export function buildPersonalMirror(profile: UserProfile, lang: Language): PersonalMirror {
  const age = deriveUserAge(profile);
  const chapter = deriveLifeChapter(age);
  const door = profile.questDoor || 'none';
  const pulse = profile.questPulse || 'none';
  const gender = profile.gender || 'unspecified';
  const focusTopic = profile.focusTopic || 'peace';
  const hasSignals = Boolean(
    door !== 'none' || pulse !== 'none' || age !== null || (profile.resonanceDepth || 0) > 0
  );

  const greeting = getTimeOfDayGreeting(lang);
  const cleanName = (profile.name || '').trim();
  const cleanRegion = (profile.region || '').trim();
  const salutationParts = [greeting];
  if (cleanName) salutationParts[0] = `${greeting}, ${cleanName}`;
  if (cleanRegion) salutationParts.push(cleanRegion);

  return {
    hasSignals,
    salutation: salutationParts.join(' · '),
    headline: chapterHeadline(chapter, door, lang),
    lightMirror: buildLightMirror(chapter, gender, door, age, lang),
    shadowMirror: buildShadowMirror(chapter, pulse, focusTopic, lang),
    horizonNote: buildHorizonNote(profile, lang),
    recommendedSteps: buildRecommendedSteps(profile, lang),
  };
}

/**
 * Quiet 1-2 sentence cross-portal resonance whisper shown softly inside inner portals.
 * Never mentions algorithms, data collection, or technical mechanics—pure emotional continuity.
 */
export function buildPortalWhisper(
  profile: UserProfile,
  portal: Exclude<PortalId, 'home'>,
  lang: Language
): string | null {
  const age = deriveUserAge(profile);
  const chapter = deriveLifeChapter(age);
  const door = profile.questDoor || 'none';
  const symbol = (profile.lastPortalSymbol || '').trim();
  const hasAny = Boolean(door !== 'none' || age !== null || symbol || (profile.resonanceDepth || 0) > 0);
  if (!hasAny) return null;

  const cleanName = (profile.name || '').trim();
  const nameLead = cleanName ? `${cleanName} — ` : '';

  if (portal === 'tarot') {
    if (chapter === 'prime_renewal') {
      return t(lang, {
        th: `${nameLead}เมื่อเปิดไพ่ในวันนี้ ให้มองหาทั้งโอกาสใหม่และจุดที่คุณวางภาระลงได้บ้าง ความนิ่งจากประสบการณ์ของคุณจะบอกได้ทันทีว่าไพ่ใบไหนพูดกับใจคุณที่สุด`,
        ja: `${nameLead}今日のカードは、これからの希望と、少し肩の荷を下ろせる場所をそっと映してくれます。経験を重ねた今の直感を信じて選んでみてください。`,
        ko: `${nameLead}오늘의 카드는 앞날의 희망과 함께 잠시 짐을 내려놓아도 좋은 지점을 비춰 줍니다. 그동안 쌓아 온 직감을 믿고 편하게 골라 보세요.`,
        zh: `${nameLead}今天的牌面，特別映照著你未來的轉機與可以放下重擔的地方；相信你歷練後的直覺，靜靜挑選最有感應的一張。`,
        vi: `${nameLead}Lá bài hôm nay soi chiếu cả cơ hội phía trước lẫn nơi bạn có thể đặt nhẹ gánh lo—hãy tin vào trực giác chín chắn của mình.`,
        hi: `${nameLead}आज के कार्ड आने वाले अवसर और मन हल्का करने का संकेत साथ लाते हैं—अपने अनुभव और अंतर्ज्ञान पर भरोसा कर चुनें।`,
        es: `${nameLead}Las cartas de hoy reflejan tanto la oportunidad que se abre como el peso que ya puedes soltar; elige desde tu intuición serena.`,
        en: `${nameLead}As you draw today, notice both the opening ahead and the quiet weight you are allowed to set down—your seasoned intuition will recognize the card meant for you.`,
      });
    }
    return t(lang, {
      th: `${nameLead}ปล่อยใจสบายๆ แล้วเลือกไพ่ใบที่สายตาหยุดอยู่ก่อน คำตอบวันนี้จะต่อยอดจากความตั้งใจที่คุณถืออยู่ในใจ`,
      ja: `${nameLead}肩の力を抜いて、ふと目が留まるカードを選んでみてください。今のあなたの願いに静かに応えてくれます。`,
      ko: `${nameLead}마음을 편안히 두고 가장 먼저 시선이 머무는 카드를 선택해 보세요. 지금 품고 있는 바람에 따뜻하게 답해 줄 거예요.`,
      zh: `${nameLead}放輕鬆，挑選第一眼讓你停住的牌；它會接住你此刻心裡的牽掛，給你溫柔而清楚的提示。`,
      vi: `${nameLead}Hãy thả lỏng và chọn lá bài khiến ánh mắt bạn dừng lại trước tiên—lời nhắn hôm nay nối tiếp đúng điều bạn đang ấp ủ.`,
      hi: `${nameLead}मन शांत रखकर जिस कार्ड पर पहली नज़र ठहरे उसे चुनें—यह आपके वर्तमान भाव से सीधे जुड़ेगा।`,
      es: `${nameLead}Respira hondo y elige la carta que llame primero tu mirada; responderá con calidez a lo que hoy llevas en mente.`,
      en: `${nameLead}Take one unhurried breath and choose the card that holds your gaze—today’s draw meets the exact question sitting quietly in your heart.`,
    });
  }

  if (portal === 'dream') {
    return t(lang, {
      th: `${nameLead}ความฝันมักปลอบโยนในเรื่องที่เราไม่ค่อยได้พูดออกมาในตอนกลางวัน${symbol ? ` และอาจเชื่อมโยงกับสัญญาณจาก "${symbol}" ที่คุณเพิ่งพบ` : ''} ลองเลือกภาพที่ติดอยู่ในความรู้สึกดูนะ`,
      ja: `${nameLead}夢は、昼間に言葉にできなかった本音をそっと癒やしてくれます${symbol ? `（先ほどの「${symbol}」のサインとも響き合っています）` : ''}。印象に残った風景を選んでみてください。`,
      ko: `${nameLead}꿈은 낮 동안 말하지 못한 마음을 조용히 어루만져 줍니다${symbol ? `—방금 만난 '${symbol}'의 여운과도 이어질 수 있어요` : ''}. 마음에 남은 장면을 가볍게 골라 보세요.`,
      zh: `${nameLead}夢境常溫柔地回應白天說不出口的心情${symbol ? `，也可能與剛才的「${symbol}」遙相呼應` : ''}；挑一個最貼近你感受的畫面吧。`,
      vi: `${nameLead}Giấc mơ thường xoa dịu những điều ban ngày ta lặng lẽ giữ kín${symbol ? `, nối tiếp nhẹ nhàng với dấu hiệu “${symbol}” vừa rồi` : ''}. Hãy chọn hình ảnh đọng lại trong bạn.`,
      hi: `${nameLead}सपने अक्सर उन भावनाओं को शांत करते हैं जिन्हें हम दिन में कह नहीं पाते${symbol ? `—यह आपके हालिया संकेत “${symbol}” से भी जुड़ सकता है` : ''}।`,
      es: `${nameLead}Los sueños suelen aliviar lo que callamos durante el día${symbol ? ` y dialogar con “${symbol}”` : ''}. Elige el símbolo que siga resonando en ti.`,
      en: `${nameLead}Dreams gently soothe what we rarely voice during busy days${symbol ? `, often echoing “${symbol}” from your journey today` : ''}. Tap the symbol that lingers most.`,
    });
  }

  if (portal === 'crystal') {
    return t(lang, {
      th: `${nameLead}เลือกชุดหินที่โอบรับบรรยากาศใจของคุณในตอนนี้ เพื่อให้ทั้งความคิดเรื่องงาน ครอบครัว และความสงบภายในสมดุลขึ้น`,
      ja: `${nameLead}いまの心の温度に合う石を選んでみてください。仕事や家族への思いと、あなた自身の安らぎをやさしく調えてくれます。`,
      ko: `${nameLead}지금 마음의 온도에 어울리는 원석을 골라 보세요. 일과 가족에 대한 마음, 그리고 나만의 평온을 부드럽게 맞춰 줍니다.`,
      zh: `${nameLead}挑選一組貼合此刻心境的水晶，讓你在工作、家庭與內在平靜之間找回穩穩的支撐。`,
      vi: `${nameLead}Chọn bộ đá hợp với nhịp lòng lúc này để cân bằng giữa công việc, gia đình và sự bình an bên trong bạn.`,
      hi: `${nameLead}अपने वर्तमान मन के अनुकूल रत्न चुनें ताकि काम, परिवार और आंतरिक शांति में सहज संतुलन बना रहे।`,
      es: `${nameLead}Elige los cristales que acompañen tu ritmo hoy para armonizar trabajo, familia y calma interior.`,
      en: `${nameLead}Choose the stones that match your inner weather today—designed to steady work, family warmth, and quiet peace together.`,
    });
  }

  if (portal === 'horoscope' || portal === 'birthday') {
    return t(lang, {
      th: `${nameLead}ดวงดาวไม่ได้บังคับชีวิตคุณ แต่ช่วยชี้จังหวะที่ลมส่งหลัง เพื่อให้คุณก้าวเดินอย่างมั่นใจและมีหวังมากขึ้นในบทนี้`,
      ja: `${nameLead}星回りは運命を縛るものではなく、追い風が吹くタイミングを教えてくれる地図です。今の章を安心して歩むヒントにしてください。`,
      ko: `${nameLead}별자리는 운명을 가두는 틀이 아니라 순풍이 부는 시기를 알려 주는 지도입니다. 지금의 장을 더 든든하게 걸어가세요.`,
      zh: `${nameLead}星象從不是限制，而是幫你看見順風時刻的地圖；帶著這份從容，安心迎接接下來的展開。`,
      vi: `${nameLead}Các vì sao không trói buộc bạn—chúng chỉ ra lúc gió thuận chiều để bạn vững tin bước vào chặng tiếp theo.`,
      hi: `${nameLead}ग्रह-नक्षत्र बंधन नहीं, बल्कि अनुकूल समय का मानचित्र हैं—इन संकेतों से अपने नए कदम में आत्मविश्वास बढ़ाएँ।`,
      es: `${nameLead}Las estrellas no te limitan: señalan cuándo sopla viento a favor para que avances con serenidad y optimismo.`,
      en: `${nameLead}The sky never boxes you in—it simply highlights where tailwinds are forming so you can move into your next chapter with quiet confidence.`,
    });
  }

  if (portal === 'meridian') {
    return t(lang, {
      th: `${nameLead}เมื่อไฟในหอสังเกตการณ์หรี่ลง ให้มองทั้งวันเวลาที่ผ่านพ้นและเส้นขอบฟ้าเบื้องหน้าด้วยความอ่อนโยน — ทุกวินาทีที่ยังคงเดินอยู่คือของขวัญที่ยังมีชีวิต`,
      ja: `${nameLead}観測室の灯りが落ちるこの静寂のなかで、歩んできた歳月と残る地平の弧をそっと見つめてみてください。刻まれる一秒ごとに、いまを生きる確かさが宿ります。`,
      ko: `${nameLead}관측실의 빛이 가라앉는 고요 속에서 지나온 시간과 남은 호를 부드럽게 바라보세요. 지금 흐르는 매 초가 당신에게 주어진 살아있는 선물입니다.`,
      zh: `${nameLead}當觀測台的燈火沉澱下來，靜靜凝望走過的歲月與前方的弧線——此刻仍在跳動的每一秒，都是清醒而珍貴的禮物。`,
      vi: `${nameLead}Khi ánh đèn đài quan sát dịu xuống, hãy nhìn cả chặng đường đã qua lẫn vòng cung phía trước bằng sự bình tâm—mỗi giây đang nhịp đập đều là món quà hiện hữu.`,
      hi: `${nameLead}वेधशाला की शांत मंद रोशनी में बीते वर्षों और शेष क्षितिज दोनों को कोमलता से देखें—हर धड़कता क्षण जीवित उपहार है।`,
      es: `${nameLead}Mientras la sala se atenúa, contempla con serenidad tanto la luz ya vivida como el arco que permanece abierto: cada segundo que late hoy es presencia viva.`,
      en: `${nameLead}As the observatory dims, hold both the light already lived and the arc still open before you—every ticking second is an invitation to inhabit today with full clarity.`,
    });
  }

  return t(lang, {
    th: `${nameLead}ทุกช่วงเวลาที่คุณกลับมาดูแลใจตัวเอง คือการเปิดพื้นที่ให้ความชัดเจนและเรื่องดีๆ เข้ามาง่ายขึ้น`,
    ja: `${nameLead}こうして自分の心と向き合うひとときが、穏やかな希望と確かな流れを育てています。`,
    ko: `${nameLead}잠시 멈춰 내 마음을 돌보는 이 시간이 앞으로의 좋은 흐름을 조용히 키워 주고 있어요.`,
    zh: `${nameLead}你願意為自己留下的這幾分鐘，正在靜靜為接下來的明朗與好運鋪路。`,
    vi: `${nameLead}Khoảnh khắc bạn dừng lại chăm sóc nội tâm lúc này đang lặng lẽ mở lối cho sự sáng suốt và điều lành.`,
    hi: `${nameLead}स्वयं के लिए निकाला गया यह शांत क्षण आपके आगे के स्पष्ट और शुभ मार्ग को मजबूत कर रहा है।`,
    es: `${nameLead}Este momento de calma contigo mismo abre espacio para decisiones más claras y días más luminosos.`,
    en: `${nameLead}This quiet pause you are giving yourself is already making room for clearer choices and steadier days ahead.`,
  });
}
