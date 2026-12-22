import { GenderOption, Language } from '../types';
import { computeDobAstrology, DobAstrologyProfile } from './astrology';

export interface LifeChronicleData {
  dob: string;
  gender: GenderOption;
  years: number;
  months: number;
  days: number;
  totalDaysLived: number;
  fullMoonsWitnessed: number;
  seasonsCompleted: number;
  daysUntilNextBirthday: number;
  isBirthdayToday: boolean;
  astro: DobAstrologyProfile;
  ageLine: string;
  goldenRibbonLine: string;
  archetypeTitle: string;
  chapterLabel: string;
  emotionalStory: string;
  blessingLine: string;
  spokenChronicle: string;
}

function parseLocalDob(dob: string): { y: number; m: number; d: number } | null {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const [y, m, d] = dob.split('-').map(Number);
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const test = new Date(y, m - 1, d);
  if (Number.isNaN(test.getTime())) return null;
  return { y, m, d };
}

function computeExactAgeParts(y: number, m: number, d: number, now: Date) {
  const birth = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (birth > today) {
    return {
      years: 0,
      months: 0,
      days: 0,
      totalDaysLived: 0,
      fullMoonsWitnessed: 0,
      seasonsCompleted: 0,
      daysUntilNextBirthday: 0,
      isBirthdayToday: false,
    };
  }

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const msPerDay = 86400000;
  const totalDaysLived = Math.max(0, Math.floor((today.getTime() - birth.getTime()) / msPerDay));
  const fullMoonsWitnessed = Math.floor(totalDaysLived / 29.530588);
  const seasonsCompleted = years * 4 + Math.floor(months / 3);

  const isBirthdayToday = today.getMonth() === birth.getMonth() && today.getDate() === birth.getDate();
  let nextBday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
  if (nextBday < today) {
    nextBday = new Date(today.getFullYear() + 1, birth.getMonth(), birth.getDate());
  }
  const daysUntilNextBirthday = isBirthdayToday
    ? 0
    : Math.max(1, Math.round((nextBday.getTime() - today.getTime()) / msPerDay));

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    totalDaysLived,
    fullMoonsWitnessed,
    seasonsCompleted,
    daysUntilNextBirthday,
    isBirthdayToday,
  };
}

function getChapterKey(years: number): 'dawn' | 'bloom' | 'sovereign' | 'mastery' | 'radiance' {
  if (years < 25) return 'dawn';
  if (years < 35) return 'bloom';
  if (years < 50) return 'sovereign';
  if (years < 65) return 'mastery';
  return 'radiance';
}

const CHAPTER_LABELS: Record<
  'dawn' | 'bloom' | 'sovereign' | 'mastery' | 'radiance',
  Record<Language, string>
> = {
  dawn: {
    th: 'บทแห่งรุ่งอรุณและการค้นพบตัวตน',
    ja: '目覚めと発見の章',
    ko: '여명과 발견의 장',
    zh: '晨光啟程之章',
    vi: 'Chương Bình Minh Khám Phá',
    hi: 'प्रभात और आत्म-खोज का अध्याय',
    es: 'Capítulo del Alba y el Descubrimiento',
    en: 'Chapter of Dawn & Becoming',
  },
  bloom: {
    th: 'บทแห่งการผลิบานและสร้างรากฐาน',
    ja: '開花と礎の章',
    ko: '개화와 성장의 장',
    zh: '綻放與築夢之章',
    vi: 'Chương Nở Rộ & Vững Bước',
    hi: 'पुष्पन और निर्माण का अध्याय',
    es: 'Capítulo del Florecimiento',
    en: 'Chapter of Flowering & Craft',
  },
  sovereign: {
    th: 'บทแห่งความมั่นคงและพลังแห่งตน',
    ja: '調和と自在の章',
    ko: '성숙과 주권의 장',
    zh: '從容與掌舵之章',
    vi: 'Chương Bản Lĩnh & Tự Chủ',
    hi: 'स्थिरता और स्वाभिमान का अध्याय',
    es: 'Capítulo de la Soberanía Serena',
    en: 'Chapter of Quiet Sovereignty',
  },
  mastery: {
    th: 'บทแห่งปัญญาและบารมีอันลึกซึ้ง',
    ja: '円熟と叡智の章',
    ko: '깊은 지혜의 장',
    zh: '圓融與智慧之章',
    vi: 'Chương Trí Tuệ & Sâu Lắng',
    hi: 'गहन विवेक और परिपक्वता का अध्याय',
    es: 'Capítulo de la Maestría Interior',
    en: 'Chapter of Deep Wisdom',
  },
  radiance: {
    th: 'บทแห่งแสงสว่างอันสง่างาม',
    ja: '光輝と祝福の章',
    ko: '빛나는 축복의 장',
    zh: '光輝與祝福之章',
    vi: 'Chương Ánh Sáng Viên Mãn',
    hi: 'दिव्य तेज और आशीर्वाद का अध्याय',
    es: 'Capítulo de la Luz Radiante',
    en: 'Chapter of Luminous Grace',
  },
};

function getGenderHonorific(gender: GenderOption, lang: Language): string {
  if (gender === 'female') {
    const map: Record<Language, string> = {
      th: 'ธิดาแห่งแสงและ',
      ja: '優雅なる光の守り手・',
      ko: '우아한 빛의 수호자 · ',
      zh: '優雅之光的守護者・',
      vi: 'Nữ Thần Ánh Sáng của ',
      hi: 'दिव्य शक्ति की साधिका · ',
      es: 'Hija de la Luz y ',
      en: 'Daughter of ',
    };
    return map[lang];
  }
  if (gender === 'male') {
    const map: Record<Language, string> = {
      th: 'บุตรแห่งความมั่นคงและ',
      ja: '揺るぎなき光の守り手・',
      ko: '단단한 빛의 수호자 · ',
      zh: '堅定之光的守護者・',
      vi: 'Người Giữ Lửa Kiên Định của ',
      hi: 'स्थिर तेज के साधक · ',
      es: 'Hijo de la Luz y ',
      en: 'Son of ',
    };
    return map[lang];
  }
  const map: Record<Language, string> = {
    th: 'ดวงจิตอิสระแห่ง',
    ja: '静かな光の旅人・',
    ko: '자유로운 빛의 영혼 · ',
    zh: '自在之光的旅人・',
    vi: 'Tâm Hồn Tự Do của ',
    hi: 'अनंत प्रकाश के साधक · ',
    es: 'Alma Soberana de ',
    en: 'Sovereign Soul of ',
  };
  return map[lang];
}

export function buildLifeChronicle(
  dob: string,
  gender: GenderOption = 'unspecified',
  name = '',
  lang: Language = 'en',
  now: Date = new Date()
): LifeChronicleData | null {
  const parsed = parseLocalDob(dob);
  const astro = computeDobAstrology(dob);
  if (!parsed || !astro) return null;

  const age = computeExactAgeParts(parsed.y, parsed.m, parsed.d, now);
  const chapterKey = getChapterKey(age.years);
  const chapterLabel = CHAPTER_LABELS[chapterKey][lang];
  const daysFormatted = age.totalDaysLived.toLocaleString();
  const moonsFormatted = age.fullMoonsWitnessed.toLocaleString();

  const ageLineMap: Record<Language, string> = {
    th: `${age.years} ปี · ${age.months} เดือน · ${age.days} วัน แห่งแสงชีวิต`,
    ja: `${age.years}年 · ${age.months}ヶ月 · ${age.days}日 の光の歩み`,
    ko: `${age.years}년 · ${age.months}개월 · ${age.days}일 의 빛나는 여정`,
    zh: `${age.years} 年 · ${age.months} 個月 · ${age.days} 天 的生命之光`,
    vi: `${age.years} Năm · ${age.months} Tháng · ${age.days} Ngày Ánh Sáng`,
    hi: `${age.years} वर्ष · ${age.months} माह · ${age.days} दिन का जीवन-प्रकाश`,
    es: `${age.years} Años · ${age.months} Meses · ${age.days} Días de Luz Viva`,
    en: `${age.years} Years · ${age.months} Months · ${age.days} Days of Living Light`,
  };

  const solarReturnText: Record<Language, string> = age.isBirthdayToday
    ? {
        th: 'สุขสันต์วันคล้ายวันเกิดวันนี้!',
        ja: '本日はあなたの聖なる誕生日です！',
        ko: '오늘이 바로 당신의 생일입니다!',
        zh: '今天正是你的太陽回歸生日！',
        vi: 'Chúc mừng sinh nhật rực rỡ hôm nay!',
        hi: 'आज आपका पावन जन्मदिवस है!',
        es: '¡Hoy celebras tu Retorno Solar!',
        en: 'Happy Solar Return Today!',
      }
    : {
        th: `อีก ${age.daysUntilNextBirthday} วันถึงรอบวันเกิดใหม่`,
        ja: `次の誕生日まであと ${age.daysUntilNextBirthday}日`,
        ko: `다음 생일까지 ${age.daysUntilNextBirthday}일`,
        zh: `距下一次生日回歸還有 ${age.daysUntilNextBirthday} 天`,
        vi: `Còn ${age.daysUntilNextBirthday} ngày tới sinh nhật mới`,
        hi: `अगले जन्मदिन में ${age.daysUntilNextBirthday} दिन शेष`,
        es: `Próximo retorno solar en ${age.daysUntilNextBirthday} días`,
        en: `Next Solar Return in ${age.daysUntilNextBirthday} Days`,
      };

  const goldenRibbonMap: Record<Language, string> = {
    th: `${daysFormatted} รุ่งอรุณที่ผ่านพ้น  ✦  ${moonsFormatted} คืนจันทร์เต็มดวง  ✦  ${astro.weekday.name.th} · ${astro.element.th}  ✦  ${solarReturnText.th}`,
    ja: `${daysFormatted}回の朝陽  ✦  ${moonsFormatted}回の満月  ✦  ${astro.weekday.name.ja}・${astro.element.ja}  ✦  ${solarReturnText.ja}`,
    ko: `${daysFormatted}번의 새벽  ✦  ${moonsFormatted}번의 보름달  ✦  ${astro.weekday.name.ko} · ${astro.element.ko}  ✦  ${solarReturnText.ko}`,
    zh: `見證 ${daysFormatted} 次晨曦  ✦  ${moonsFormatted} 輪滿月  ✦  ${astro.weekday.name.zh}・${astro.element.zh}  ✦  ${solarReturnText.zh}`,
    vi: `${daysFormatted} Bình Minh Đã Qua  ✦  ${moonsFormatted} Mùa Trăng Tròn  ✦  ${astro.weekday.name.vi} · ${astro.element.vi}  ✦  ${solarReturnText.vi}`,
    hi: `${daysFormatted} सूर्योदय  ✦  ${moonsFormatted} पूर्णिमा  ✦  ${astro.weekday.name.hi} · ${astro.element.hi}  ✦  ${solarReturnText.hi}`,
    es: `${daysFormatted} Amaneceres Vividos  ✦  ${moonsFormatted} Lunas Llenas  ✦  ${astro.weekday.name.es} · ${astro.element.es}  ✦  ${solarReturnText.es}`,
    en: `${daysFormatted} Sunrises Witnessed  ✦  ${moonsFormatted} Full Moons  ✦  Born on ${astro.weekday.name.en} · ${astro.element.en}  ✦  ${solarReturnText.en}`,
  };

  const archetypeTitle = `${getGenderHonorific(gender, lang)}${astro.westernSign.name[lang]} · ${astro.asianZodiac.name[lang]}`;

  const cleanName = name.trim();
  const genderQuality: Record<GenderOption, Record<Language, string>> = {
    female: {
      th: 'ความอ่อนโยนที่แฝงด้วยความเด็ดเดี่ยวอย่างสง่างาม',
      ja: 'しなやかな優しさと揺るがぬ芯の強さ',
      ko: '부드러움 속에 깃든 우아한 강인함',
      zh: '溫柔之中蘊藏的優雅與堅韌',
      vi: 'sự dịu dàng ẩn chứa bản lĩnh thanh tao',
      hi: 'कोमलता में छिपा शांत और अडिग साहस',
      es: 'una ternura que guarda una fortaleza serena',
      en: 'graceful intuition paired with quiet, unshakeable resilience',
    },
    male: {
      th: 'ความหนักแน่นที่โอบกอดผู้อื่นด้วยหัวใจที่อบอุ่น',
      ja: '静かな覚悟と周囲を支える深い温かさ',
      ko: '묵직한 진심과 주변을 지키는 따뜻한 힘',
      zh: '沉穩擔當與守護他人的溫暖力量',
      vi: 'sự vững chãi âm thầm nâng đỡ những người thương yêu',
      hi: 'स्थिर संबल और करुणामय दृढ़ता',
      es: 'una presencia firme que protege con calidez silenciosa',
      en: 'steady resolve paired with a deeply protective, generous heart',
    },
    other: {
      th: 'ความกล้าที่จะเป็นตัวเองอย่างแท้จริงและมองโลกอย่างลึกซึ้ง',
      ja: '枠を超えて本質を見つめる自由な感性',
      ko: '틀을 넘어 본질을 비추는 자유롭고 깊은 시선',
      zh: '不受拘束、洞察本質的自由靈魂',
      vi: 'tâm hồn tự do thấu hiểu chiều sâu vượt ngoài khuôn mẫu',
      hi: 'सीमाओं से परे सत्य को देखने वाली स्वतंत्र संवेदनशीलता',
      es: 'una autenticidad luminosa que ve más allá de lo superficial',
      en: 'rare authenticity and a luminous perspective that transcends boundaries',
    },
    unspecified: {
      th: 'ความสงบนิ่งและความเข้มแข็งที่เติบโตขึ้นในทุกฤดูกาล',
      ja: '季節を重ねるごとに磨かれてきた静かな強さ',
      ko: '계절을 건너며 단단해진 고요한 내면의 힘',
      zh: '歷經歲月沉澱而成的從容與內在力量',
      vi: 'nội lực tĩnh tại lớn lên qua từng mùa năm tháng',
      hi: 'हर ऋतु के साथ परिपक्व हुई शांत आंतरिक शक्ति',
      es: 'una fuerza serena que ha madurado con cada estación vivida',
      en: 'a quiet inner radiance that has deepened with every season you have walked',
    },
  };

  const namePrefix = cleanName ? `${cleanName}, ` : '';
  const storyMap: Record<Language, string> = {
    th: `${cleanName ? `ถึงคุณ${cleanName} — ` : ''}ตลอด ${age.years} ปี ${age.months} เดือน ${age.days} วันที่คุณเดินผ่าน ${daysFormatted} เช้าวันใหม่และ ${moonsFormatted} คืนจันทร์เต็มดวง ไม่มีแม้แต่วันเดียวที่สูญเปล่า คุณผ่านพายุเงียบๆ มามากกว่าที่ใครจะรู้ และทุกก้าวได้หล่อหลอมให้คุณมี${genderQuality[gender].th} ภายใต้พลัง${astro.weekday.name.th}และรหัสชีวิต #${astro.lifePathNumber} คุณไม่ได้เกิดมาเพื่อพิสูจน์ตัวเองกับความเร่งรีบของโลก แต่เกิดมาเพื่อเปล่งแสงในจังหวะที่สง่างามของตัวเอง`,
    ja: `${cleanName ? `${cleanName}さんへ — ` : ''}${age.years}年${age.months}ヶ月${age.days}日、計${daysFormatted}回の朝と${moonsFormatted}回の満月を越えてきたあなたの歩みは、一日たりとも無駄ではありません。誰にも言わずに乗り越えてきた静かな夜が、あなたの中に「${genderQuality[gender].ja}」を育てました。${astro.weekday.name.ja}の星とライフパス #${astro.lifePathNumber} の光は、今のあなたがすでに十分美しく、ここからさらに穏やかに開かれていくことを告げています。`,
    ko: `${cleanName ? `${cleanName}님, ` : ''}${age.years}년 ${age.months}개월 ${age.days}일 동안 ${daysFormatted}번의 아침과 ${moonsFormatted}번의 보름달을 건너온 당신의 시간은 단 하루도 헛되지 않았습니다. 말없이 견뎌낸 계절들이 당신 안에 ${genderQuality[gender].ko}을 길러 주었습니다. ${astro.weekday.name.ko}과 인생 수 #${astro.lifePathNumber}의 기운은 지금 이 순간에도 당신이 충분히 잘 해내고 있음을 따뜻하게 증명합니다.`,
    zh: `${cleanName ? `親愛的 ${cleanName}：` : ''}走過 ${age.years} 年 ${age.months} 個月 ${age.days} 天、見證了 ${daysFormatted} 次日出與 ${moonsFormatted} 輪滿月，你生命中沒有任何一天是被辜負的。那些你默默撐過的安靜夜晚，已淬鍊出屬於你的「${genderQuality[gender].zh}」。在${astro.weekday.name.zh}與生命靈數 #${astro.lifePathNumber} 的映照下，請溫柔擁抱此刻的自己——你正在走入一段更清澈、更豐盛的新章。`,
    vi: `${cleanName ? `${cleanName} thân mến, ` : ''}trong suốt ${age.years} năm ${age.months} tháng ${age.days} ngày với ${daysFormatted} bình minh và ${moonsFormatted} mùa trăng tròn, không một ngày nào của bạn là vô nghĩa. Những thử thách thầm lặng bạn từng đi qua đã nuôi dưỡng nên ${genderQuality[gender].vi}. Dưới ánh sáng ${astro.weekday.name.vi} và Con số chủ đạo #${astro.lifePathNumber}, bạn xứng đáng được bình an và tin rằng chặng đường phía trước đang dịu dàng mở lối.`,
    hi: `${cleanName ? `प्रिय ${cleanName}, ` : ''}${age.years} वर्ष, ${age.months} माह और ${age.days} दिन — ${daysFormatted} सूर्योदयों और ${moonsFormatted} पूर्णिमाओं की आपकी यात्रा का एक भी क्षण व्यर्थ नहीं गया है। जिन शांत परीक्षाओं को आपने अकेले पार किया, उन्होंने आप में ${genderQuality[gender].hi} को जन्म दिया है। ${astro.weekday.name.hi} और जीवन पथ #${astro.lifePathNumber} की ऊर्जा आपको विश्वास दिलाती है कि आपका सबसे सुंदर अध्याय अभी खिल रहा है।`,
    es: `${namePrefix}a lo largo de ${age.years} años, ${age.months} meses y ${age.days} días —${daysFormatted} amaneceres y ${moonsFormatted} lunas llenas— ningún paso tuyo ha sido en vano. Las tormentas silenciosas que atravesaste han forjado en ti ${genderQuality[gender].es}. Bajo la guía de ${astro.weekday.name.es} y tu Camino de Vida #${astro.lifePathNumber}, honra todo lo que ya has sostenido: una etapa más luminosa y serena se abre ante ti.`,
    en: `${namePrefix}across ${age.years} years, ${age.months} months, and ${age.days} days—${daysFormatted} sunrises and ${moonsFormatted} full moons—not a single chapter of your life has been wasted. Every quiet storm you survived without applause has shaped ${genderQuality[gender].en} within you. Guided by your ${astro.weekday.name.en} star and Life Path #${astro.lifePathNumber}, pause and honor how far you have carried your light: you are entering a season of deeper peace, earned clarity, and gentle abundance.`,
  };

  const blessingMap: Record<Language, string> = {
    th: `${astro.weekday.dailyGuidance.th} · ${astro.weekday.templeHint.th}`,
    ja: `${astro.weekday.dailyGuidance.ja} · ${astro.weekday.templeHint.ja}`,
    ko: `${astro.weekday.dailyGuidance.ko} · ${astro.weekday.templeHint.ko}`,
    zh: `${astro.weekday.dailyGuidance.zh} · ${astro.weekday.templeHint.zh}`,
    vi: `${astro.weekday.dailyGuidance.vi} · ${astro.weekday.templeHint.vi}`,
    hi: `${astro.weekday.dailyGuidance.hi} · ${astro.weekday.templeHint.hi}`,
    es: `${astro.weekday.dailyGuidance.es} · ${astro.weekday.templeHint.es}`,
    en: `${astro.weekday.dailyGuidance.en} ${astro.weekday.templeHint.en}`,
  };

  const ageLine = ageLineMap[lang];
  const goldenRibbonLine = goldenRibbonMap[lang];
  const emotionalStory = storyMap[lang];
  const blessingLine = blessingMap[lang];

  return {
    dob,
    gender,
    ...age,
    astro,
    ageLine,
    goldenRibbonLine,
    archetypeTitle,
    chapterLabel,
    emotionalStory,
    blessingLine,
    spokenChronicle: `${ageLine}. ${archetypeTitle}. ${emotionalStory}`,
  };
}
