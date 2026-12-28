import { Language, LocalizedText, UserProfile } from '../types';
import { t } from './i18n';
import { detectRegionFromTimezone } from './resonanceEngine';

const LOCALE_MAP: Record<Language, string> = {
  th: 'th-TH',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-TW',
  vi: 'vi-VN',
  hi: 'hi-IN',
  es: 'es-ES',
  en: 'en-US',
};

export interface LiveOccasionGreeting {
  dateLabel: string;
  timeLabel: string;
  occasionTag: string;
  greetingLine: string;
  greetingPrimary: string;
  regionLabel: string;
  blessingNote: string;
}

const WEEKDAY_BLESSINGS: LocalizedText[] = [
  // 0: Sunday
  {
    th: 'วันอาทิตย์พลังแสงอาทิตย์: เหมาะกับการพักใจให้สว่างและตั้งเป้าหมายที่อบอุ่นสำหรับสัปดาห์ใหม่',
    ja: '太陽の日曜日：心をやさしくリセットし、新しい一週間の明るい意図を描くのに最適な日です。',
    ko: '태양의 일요일: 마음을 환하게 비우고 다가올 한 주의 따뜻한 바람을 그려 보기 좋은 날입니다.',
    zh: '太陽守護的星期日：最適合讓心回到明亮與放鬆，為新的一週種下從容的好念頭。',
    vi: 'Chủ Nhật năng lượng Mặt Trời: Dịp tuyệt vời để nạp lại ánh sáng ấm áp cho tuần mới.',
    hi: 'सूर्य का रविवार: मन को शांत कर नए सप्ताह के उज्ज्वल संकल्प लेने का शुभ दिन।',
    es: 'Domingo solar: día ideal para recargar calma y sembrar una intención serena para tu semana.',
    en: 'Solar Sunday: an auspicious day to restore your warmth and set a calm intention for the week ahead.',
  },
  // 1: Monday
  {
    th: 'วันจันทร์พลังจันทรา: เริ่มต้นสัปดาห์ด้วยจังหวะนุ่มนวล การสื่อสารด้วยความใจเย็นจะเปิดประตูดีๆ',
    ja: '月の月曜日：穏やかな一歩で週を始めましょう。やさしい言葉が良縁を運びます。',
    ko: '달의 월요일: 서두르지 않는 부드러운 첫걸음이 이번 주 좋은 흐름을 열어 줍니다.',
    zh: '月亮守護的星期一：用柔和而穩定的步調開啟本週，溫和溝通會為你帶來好消息。',
    vi: 'Thứ Hai dịu dàng của Mặt Trăng: Khởi đầu chậm rãi và lời nói êm ái sẽ mở ra nhiều thuận lợi.',
    hi: 'चंद्र का सोमवार: कोमल शुरुआत और शांत संवाद आज शुभ अवसरों के द्वार खोलेंगे।',
    es: 'Lunes lunar: comienza la semana con paso suave; la calma en tus palabras abrirá caminos.',
    en: 'Lunar Monday: begin the week with steady grace—unhurried conversations open the best doors today.',
  },
  // 2: Tuesday
  {
    th: 'วันอังคารพลังความกล้า: วันดีสำหรับการลงมือทำเรื่องที่ค้างคาและก้าวข้ามความลังเล',
    ja: '行動の火曜日：先送りしていた一歩を軽やかに進めるのに頼もしい追い風が吹きます。',
    ko: '용기의 화요일: 미뤄 두었던 일 하나를 가볍게 실행하면 생각보다 수월하게 풀리는 날입니다.',
    zh: '火星勇氣的星期二：非常適合推進擱置已久的一件小事，行動會立刻帶來踏實感。',
    vi: 'Thứ Ba của sự quyết đoán: Rất hợp để hoàn thành một việc còn dang dở và bứt khỏi do dự.',
    hi: 'मंगल का मंगलवार: अटके हुए काम को आत्मविश्वास और धैर्य से आगे बढ़ाने का उत्तम दिन।',
    es: 'Martes de impulso: excelente día para dar un paso concreto y despejar viejas dudas.',
    en: 'Tuesday of quiet courage: a strong day to move one pending task forward and clear hesitation.',
  },
  // 3: Wednesday
  {
    th: 'วันพุธพลังปัญญาและการสื่อสาร: ความคิดสร้างสรรค์และข่าวดีจากคนรอบข้างมีจังหวะเด่นชัด',
    ja: '知性と対話の水曜日：ひらめきや身近な人との会話の中に、嬉しいヒントが隠れています。',
    ko: '지혜와 소통의 수요일: 가벼운 대화나 문득 떠오른 생각 속에 반가운 실마리가 숨어 있어요.',
    zh: '水星靈感的星期三：思緒特別清澈，與人交流或隨手記下的點子都可能帶來好轉機。',
    vi: 'Thứ Tư của trí tuệ và kết nối: Ý tưởng sáng suốt và cuộc trò chuyện chân thành sẽ mang tin vui.',
    hi: 'बुध का बुधवार: स्पष्ट सोच, रचनात्मकता और अपनों से सार्थक बातचीत के लिए अनुकूल दिन।',
    es: 'Miércoles de claridad: presta atención a tus ideas y conversaciones hoy; traen pistas valiosas.',
    en: 'Wednesday of clarity: fresh insight and thoughtful conversations carry helpful news today.',
  },
  // 4: Thursday
  {
    th: 'วันพฤหัสบดีวันครูและโชคลาภ: พลังแห่งการเรียนรู้ ความเมตตา และโอกาสเติบโตกำลังหนุนนำ',
    ja: '拡大と感謝の木曜日：学びや小さな親切が、巡り巡って確かな実りを運んでくれます。',
    ko: '성장과 감사의 목요일: 배움과 따뜻한 배려가 예상치 못한 좋은 기회로 돌아오는 날입니다.',
    zh: '木星豐盛的星期四：學習、善意與長遠眼光特別受祝福，適合規劃令人期待的下一步。',
    vi: 'Thứ Năm của mở rộng và may mắn: Học hỏi và lòng tử tế hôm nay gieo hạt lành cho tương lai.',
    hi: 'बृहस्पति का गुरुवार: ज्ञान, कृपा और उन्नति का दिन—शुभ निर्णय व सीखने के लिए उत्तम।',
    es: 'Jueves de expansión: la gratitud y la visión serena atraen oportunidades duraderas hoy.',
    en: 'Thursday of growth: wisdom, generosity, and long-view choices are especially well supported today.',
  },
  // 5: Friday
  {
    th: 'วันศุกร์พลังแห่งความสุขและความรัก: เติมความอ่อนโยนให้ครอบครัว คนรัก และใจตัวเอง',
    ja: '調和と喜びの金曜日：家族や大切な人との温かな時間、そして自分へのご褒美を大切に。',
    ko: '사랑과 조화의 금요일: 소중한 사람에게 따뜻한 한마디를 건네고 나를 다독이기 좋은 날입니다.',
    zh: '金星喜悅的星期五：適合好好犒賞自己，並把溫柔與笑聲分享給家人與在乎的人。',
    vi: 'Thứ Sáu của yêu thương và hòa hợp: Dành chút ấm áp cho gia đình, người thương và chính bạn.',
    hi: 'शुक्र का शुक्रवार: प्रेम, सौहार्द और मन की प्रसन्नता को संजोने का सुंदर दिन।',
    es: 'Viernes de armonía: cultiva el cariño en casa y regálate un momento sincero de disfrute.',
    en: 'Friday of harmony: lean into warmth with family, loved ones, and one small pleasure for yourself.',
  },
  // 6: Saturday
  {
    th: 'วันเสาร์พลังความมั่นคง: ค่อยๆ จัดระเบียบชีวิต วางความเร่งรีบ และสร้างรากฐานที่อุ่นใจ',
    ja: '落ち着きと基盤の土曜日：急がず暮らしや心を整えることで、来週への安心感が深まります。',
    ko: '안정과 쉼의 토요일: 분주함을 내려놓고 일상과 마음을 차분히 정돈하기 좋은 날입니다.',
    zh: '土星沉澱的星期六：放慢腳步整理空間與心情，安穩的節奏會替你蓄滿底氣。',
    vi: 'Thứ Bảy vững chãi: Chậm lại để sắp xếp nhịp sống và nuôi dưỡng sự bình yên sâu bên trong.',
    hi: 'शनि का शनिवार: धैर्य, संतुलन और शांत विश्राम से अपने आधार को मजबूत करने का दिन।',
    es: 'Sábado de calma firme: baja el ritmo, ordena tus ideas y descansa con tranquilidad.',
    en: 'Saturday of steady grounding: slow down, tidy one corner of life, and recharge deeply.',
  },
];

function getMoonPhaseType(date: Date): 'full' | 'new' | null {
  // Known New Moon reference: 2000-01-06 18:14 UTC
  const synodicMonth = 29.53058867;
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diffDays = (date.getTime() - knownNewMoonMs) / 86400000;
  const age = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  if (age >= 13.8 && age <= 15.7) return 'full';
  if (age <= 1.2 || age >= 28.3) return 'new';
  return null;
}

function getTimeOfDayGreeting(hour: number, lang: Language): string {
  if (hour < 5) {
    return t(lang, {
      th: 'ราตรีสวัสดิ์ยามดึก',
      ja: '静かな深夜ですね',
      ko: '고요한 새벽이에요',
      zh: '夜深了，願你安好',
      vi: 'Đêm khuya bình an',
      hi: 'शांत रात्रि प्रणाम',
      es: 'Noche tranquila',
      en: 'Peaceful late night',
    });
  }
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
    ko: '따뜻한 저녁이에요',
    zh: '晚安',
    vi: 'Chào buổi tối',
    hi: 'शुभ संध्या',
    es: 'Buenas noches',
    en: 'Good evening',
  });
}

function detectCalendarHoliday(
  date: Date,
  lang: Language
): { tag: string; note: string } | null {
  const m = date.getMonth() + 1;
  const d = date.getDate();

  // New Year (Jan 1 - Jan 3)
  if (m === 1 && d <= 3) {
    return {
      tag: t(lang, { th: 'สวัสดีปีใหม่', ja: '謹賀新年', ko: '새해 복 많이 받으세요', zh: '新年快樂', vi: 'Chúc Mừng Năm Mới', hi: 'नव वर्ष की शुभकामनाएँ', es: 'Feliz Año Nuevo', en: 'Happy New Year' }),
      note: t(lang, {
        th: 'เริ่มต้นศักราชใหม่ด้วยความหวังที่สดใส ขอให้ปีนี้เต็มไปด้วยความสงบ สุขภาพแข็งแรง และโอกาสดีๆ',
        ja: '新しい一年の幕開けです。穏やかな希望と実り豊かなご縁があなたに訪れますように。',
        ko: '새해의 첫 문이 열렸습니다. 올해는 평온함과 기분 좋은 기회가 가득하시길 바랍니다.',
        zh: '嶄新的一年展開了，願你今年平安順心、步履從容，好事源源不絕。',
        vi: 'Chào đón năm mới an lành—chúc bạn sức khỏe, sáng suốt và thật nhiều cơ hội tốt đẹp.',
        hi: 'नए वर्ष की मंगल शुरुआत—यह साल आपके जीवन में शांति, समृद्धि और नई आशा लाए।',
        es: 'Comienza un año nuevo lleno de luz: que te traiga paz, salud y oportunidades serenas.',
        en: 'A fresh year opens before you—may it bring steady peace, health, and bright new chapters.',
      }),
    };
  }

  // Lunar New Year / Spring Turn (late Jan - mid Feb)
  if ((m === 1 && d >= 25) || (m === 2 && d <= 18)) {
    return {
      tag: t(lang, { th: 'ฤดูกาลตรุษจีนและเริ่มต้นใหม่', ja: '立春・旧正月の季節', ko: '설날 · 새봄의 기운', zh: '新春納福時節', vi: 'Mùa Xuân Mới & Tết', hi: 'नव वसंत ऋतु', es: 'Temporada de Renovación', en: 'Lunar New Year & Spring Turn' }),
      note: t(lang, {
        th: 'จังหวะผลัดเปลี่ยนฤดูกาลนำพลังสดใหม่มาสู่บ้าน การงาน และการเงิน เหมาะแก่การตั้งอธิษฐานใหม่',
        ja: '新しい季節の気が巡り始める頃。心機一転、今年の願いを静かに整えてみましょう。',
        ko: '새봄의 기운이 다가오는 시기입니다. 가족의 평안과 올해의 소망을 따뜻하게 품어 보세요.',
        zh: '新春氣場更新，非常適合為家人、事業與財運許下清澈而踏實的新願望。',
        vi: 'Khí xuân đang chuyển mình—thời điểm đẹp để gửi gắm điều lành cho gia đình và sự nghiệp.',
        hi: 'वसंत की नई ऊर्जा का समय—परिवार और जीवन के नए संकल्पों के लिए अत्यंत शुभ।',
        es: 'Aires de renovación de principio de año: momento propicio para renovar tus metas.',
        en: 'Fresh seasonal energy is turning—a wonderful moment to refresh intentions for home and work.',
      }),
    };
  }

  // Songkran / Mid-April Asian New Year (Apr 13 - Apr 16)
  if (m === 4 && d >= 13 && d <= 16) {
    return {
      tag: t(lang, { th: 'สุขสันต์วันสงกรานต์', ja: 'ソンクラーン・春の祝福', ko: '송크란 · 봄의 새해', zh: '潑水節與暮春祝福', vi: 'Tết Songkran & Mùa Xuân', hi: 'नव संवत्सर / बैसाखी शुभकामना', es: 'Celebración de Primavera', en: 'Songkran & Spring Renewal' }),
      note: t(lang, {
        th: 'ขอให้สายน้ำแห่งเทศกาลชะล้างความเหนื่อยล้า และนำความเย็นใจมาสู่คุณและครอบครัว',
        ja: '清らかな水のように心が洗われ、あなたとご家族に穏やかな実りが届きますように。',
        ko: '맑은 물결처럼 지난 피로가 씻겨 나가고 가정에 편안한 복이 가득하길 기원합니다.',
        zh: '願清涼的祝福洗去疲憊，為你與家人帶來柔和、順遂與煥新的好運。',
        vi: 'Chúc làn nước mát lành cuốn trôi muộn phiền và mang bình an đến gia đình bạn.',
        hi: 'यह पावन नव-पर्व आपके और आपके परिवार के जीवन में शीतलता व समृद्धि लाए।',
        es: 'Que esta renovación primaveral limpie el cansancio y traiga serenidad a tu hogar.',
        en: 'May this renewal season wash away old fatigue and bring cool peace to you and your family.',
      }),
    };
  }

  // Sakura / Spring Equinox (Mar 20 - Apr 12)
  if ((m === 3 && d >= 20) || (m === 4 && d <= 12)) {
    return {
      tag: t(lang, { th: 'ฤดูใบไม้ผลิและแสงสมดุล', ja: '桜と春分の季節', ko: '봄꽃과 춘분의 계절', zh: '春分花開時節', vi: 'Mùa Xuân Phân Khởi Sắc', hi: 'वसंत विषुव का संतुलन', es: 'Equinoccio de Primavera', en: 'Spring Blossom & Balance' }),
      note: t(lang, {
        th: 'ช่วงเวลาที่กลางวันและกลางคืนสมดุลกัน เหมาะกับการผลิบานของโอกาสใหม่ๆ อย่างเป็นธรรมชาติ',
        ja: '桜の便りとともに新しい流れが芽吹く季節。肩の力を抜いて春風に乗ってみましょう。',
        ko: '봄꽃이 피어나듯 새로운 기회도 자연스레 열리고 있어요. 가벼운 마음으로 맞이해 보세요.',
        zh: '春分之後生機漸盛，新的契機正像花苞一樣悄悄舒展。',
        vi: 'Tiết xuân cân bằng mang lại sinh khí mới cho các kế hoạch bạn đang ấp ủ.',
        hi: 'प्रकृति के संतुलन का यह समय आपके जीवन में नई ताज़गी और अवसर ला रहा है।',
        es: 'Tiempo de equilibrio y brotes nuevos: deja que tus planes florezcan sin prisa.',
        en: 'Day and night balance in spring—fresh opportunities are blooming naturally around you.',
      }),
    };
  }

  // Mid-Autumn / Chuseok window (Sep 15 - Oct 5)
  if ((m === 9 && d >= 15) || (m === 10 && d <= 5)) {
    return {
      tag: t(lang, { th: 'ฤดูกาลไหว้พระจันทร์และเก็บเกี่ยว', ja: '中秋・実りの季節', ko: '풍요로운 추석 · 한가위 계절', zh: '中秋團圓・秋收時節', vi: 'Mùa Trung Thu & Sum Vầy', hi: 'शरद पूर्णिमा व उत्सव काल', es: 'Temporada de Cosecha', en: 'Harvest Moon Season' }),
      note: t(lang, {
        th: 'ช่วงเวลาแห่งความอบอุ่นในครอบครัวและการเก็บเกี่ยวผลลัพธ์จากความเพียรที่คุณทุ่มเทมา',
        ja: 'これまで育ててきた努力が実り、大切な人との絆が深まる豊かな季節です。',
        ko: '보름달처럼 넉넉한 마음으로 가족과 온기를 나누고 그동안의 수고를 칭찬해 주세요.',
        zh: '月圓人團圓的豐收季節，也是看見自己一路努力開花結果的時刻。',
        vi: 'Mùa trăng tròn ấm áp sum vầy—hãy trân trọng thành quả bạn đã bền bỉ vun đắp.',
        hi: 'परिवार की निकटता और आपके परिश्रम के मीठे फल का यह सुंदर समय है।',
        es: 'Temporada de gratitud, familia reunida y frutos de tu constancia.',
        en: 'A season of family warmth and harvesting the quiet efforts you have planted all year.',
      }),
    };
  }

  // Loy Krathong / Diwali Lantern Season (Nov 1 - Nov 25)
  if (m === 11 && d <= 25) {
    return {
      tag: t(lang, { th: 'ฤดูกาลแห่งแสงประทีปและปล่อยวาง', ja: '灯りと手放しの季節', ko: '등불과 비움의 계절', zh: '水燈祈福・靜心季', vi: 'Mùa Hoa Đăng & An Lành', hi: 'दीपोत्सव और प्रकाश पर्व', es: 'Temporada de Luz y Gratitud', en: 'Season of Lanterns & Release' }),
      note: t(lang, {
        th: 'ช่วงเวลาอันงดงามสำหรับการลอยความกังวลเก่าๆ ออกไป และต้อนรับแสงสว่างใหม่เข้าสู่ชีวิต',
        ja: '過去の迷いをそっと流し、澄んだ新しい光を迎え入れる美しい季節です。',
        ko: '오래된 걱정은 부드럽게 흘려보내고 밝은 희망의 등불을 켜기 좋은 때입니다.',
        zh: '點亮心燈、放下舊煩惱的美好時節，讓輕盈與好運流進生活裡。',
        vi: 'Khoảnh khắc đẹp để thả trôi âu lo cũ và thắp lên ánh sáng bình an mới.',
        hi: 'प्रकाश का यह पावन समय अंधकार और चिंता को दूर कर नए उत्साह का स्वागत करता है।',
        es: 'Tiempo luminoso para soltar viejas cargas y dar la bienvenida a nueva claridad.',
        en: 'A luminous season for letting old worries drift away and welcoming clear new light.',
      }),
    };
  }

  // Winter Solstice (Dec 20 - Dec 22)
  if (m === 12 && d >= 20 && d <= 22) {
    return {
      tag: t(lang, { th: 'วันเหมายัน · แสงสว่างกำลังกลับมา', ja: '冬至・陽の気が戻る日', ko: '동지 · 새 빛이 시작되는 날', zh: '冬至安康・一陽來復', vi: 'Đông Chí · Ánh Sáng Trở Lại', hi: 'शीत अयनांत · नए प्रकाश का आरंभ', es: 'Solsticio de Invierno', en: 'Winter Solstice · Return of Light' }),
      note: t(lang, {
        th: 'จากคืนนี้ไปแสงสว่างจะค่อยๆ เพิ่มขึ้นทุกวัน เป็นสัญญาณมงคลของการเริ่มต้นบทใหม่ที่ดีขึ้น',
        ja: '一陽来復の節目。ここから少しずつ光が増し、運気も穏やかに上向き始めます。',
        ko: '오늘을 기점으로 빛이 다시 길어집니다. 당신의 앞날에도 따뜻한 상승 흐름이 시작돼요.',
        zh: '冬至一陽生，從今天起光亮漸長，好運與希望也正悄悄回溫。',
        vi: 'Từ hôm nay ánh sáng bắt đầu dài thêm—dấu hiệu lành cho vận khí đi lên.',
        hi: 'आज से प्रकाश बढ़ने लगता है—जीवन में नई ऊर्जा और आशा के उदय का शुभ संकेत।',
        es: 'Desde hoy vuelve a crecer la luz: señal serena de renovación y esperanza.',
        en: 'From today the light begins to grow again—a classic turning point toward brighter days.',
      }),
    };
  }

  // Christmas / Holiday Warmth (Dec 23 - Dec 26)
  if (m === 12 && d >= 23 && d <= 26) {
    return {
      tag: t(lang, { th: 'เทศกาลแห่งความอบอุ่นส่งท้ายปี', ja: '心温まるホリデーシーズン', ko: '따뜻한 연말 · 크리스마스', zh: '溫馨佳節祝福', vi: 'Mùa Lễ Hội Ấm Áp', hi: 'उत्सव और स्नेह का समय', es: 'Felices Fiestas', en: 'Warm Holiday Greetings' }),
      note: t(lang, {
        th: 'ขอให้ช่วงเทศกาลนี้โอบกอดคุณและคนที่คุณรักด้วยความสบายใจ รอยยิ้ม และความหวัง',
        ja: 'あなたと大切な人のもとに、穏やかな笑顔と温かな希望が届きますように。',
        ko: '사랑하는 이들과 따뜻한 온기를 나누고 마음에 평화가 깃드는 날 되시길 바랍니다.',
        zh: '願這個溫暖的節日為你與家人帶來滿滿笑聲、平靜與新的期盼。',
        vi: 'Chúc bạn và gia đình một mùa lễ thật bình an, ấm áp và tràn đầy hy vọng.',
        hi: 'यह उत्सव आपके घर-परिवार में शांति, मुस्कान और सकारात्मक ऊर्जा भर दे।',
        es: 'Que estos días envuelvan a tu hogar en calidez, gratitud y esperanza serena.',
        en: 'May this holiday bring warmth, ease, and quiet joy to you and everyone you love.',
      }),
    };
  }

  // December Year-End Reflection & Preparation (Dec 1 - Dec 19, Dec 27 - Dec 31)
  if (m === 12) {
    return {
      tag: t(lang, {
        th: d >= 27 ? 'โค้งสุดท้ายส่งท้ายปีเก่า' : 'เดือนธันวาคม · ช่วงทบทวนและเติมหวังก่อนปีใหม่',
        ja: d >= 27 ? '年の瀬のご挨拶' : '師走・新しい年へ整える季節',
        ko: d >= 27 ? '한 해를 마무리하는 시간' : '12월 · 새해를 준비하는 따뜻한 계절',
        zh: d >= 27 ? '歲末迎新時刻' : '十二月・沉澱與迎接新章的季節',
        vi: d >= 27 ? 'Khép Lại Năm Cũ Bình An' : 'Tháng 12 · Lắng Lại Đón Chương Mới',
        hi: d >= 27 ? 'वर्ष का शुभ समापन' : 'दिसंबर · नव वर्ष की शांत तैयारी',
        es: d >= 27 ? 'Cierre de Año con Gratitud' : 'Diciembre · Rumbo a un Nuevo Ciclo',
        en: d >= 27 ? 'Year-End Reflection' : 'December · Preparing for a Bright New Year',
      }),
      note: t(lang, {
        th: 'ช่วงส่งท้ายปีคือจังหวะทองในการชื่นชมทุกความอดทนที่คุณผ่านมา และวางแผนความสุขสำหรับปีหน้า',
        ja: '今年ここまで歩んできた自分を労いながら、来年の明るい流れを静かに迎える大切な時期です。',
        ko: '올 한 해 묵묵히 견뎌 온 나를 다독이고, 다가올 새해의 밝은 흐름을 준비하기 좋은 때입니다.',
        zh: '歲末正是肯定自己這一年辛苦付出、為明年蓄滿溫柔希望的最佳時刻。',
        vi: 'Những ngày cuối năm là lúc ghi nhận sự bền bỉ của bạn và mở lòng đón năm mới sáng rõ.',
        hi: 'वर्ष के इस अंतिम महीने में अपनी मेहनत को सराहें और आने वाले वर्ष की उज्ज्वल नींव रखें।',
        es: 'Diciembre invita a honrar todo lo que sostuviste este año y abrir espacio a un ciclo más luminoso.',
        en: 'December is a gentle turning point—honor all you carried this year and welcome a lighter cycle ahead.',
      }),
    };
  }

  return null;
}

export function formatLiveDateTime(date: Date, lang: Language): { dateLabel: string; timeLabel: string } {
  const locale = LOCALE_MAP[lang];
  try {
    const dateLabel = new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
    const timeLabel = new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
    return { dateLabel, timeLabel };
  } catch {
    return {
      dateLabel: date.toDateString(),
      timeLabel: date.toTimeString().slice(0, 5),
    };
  }
}

export function buildLiveOccasionGreeting(
  date: Date,
  lang: Language,
  profile: UserProfile
): LiveOccasionGreeting {
  const { dateLabel, timeLabel } = formatLiveDateTime(date, lang);
  const cleanName = (profile.name || '').trim();
  const cleanRegion = (profile.region || detectRegionFromTimezone()).trim();
  const timeGreeting = getTimeOfDayGreeting(date.getHours(), lang);

  const greetingPrimary = cleanName ? `${timeGreeting}, ${cleanName}` : timeGreeting;
  const regionLabel = cleanRegion;
  const greetingLine = regionLabel ? `${greetingPrimary} · ${regionLabel}` : greetingPrimary;

  // Priority 1: User's exact birthday
  if (profile.dob && /^\d{4}-\d{2}-\d{2}$/.test(profile.dob)) {
    const [, dobM, dobD] = profile.dob.split('-').map(Number);
    if (dobM === date.getMonth() + 1 && dobD === date.getDate()) {
      return {
        dateLabel,
        timeLabel,
        occasionTag: t(lang, {
          th: 'สุขสันต์วันเกิดของคุณวันนี้',
          ja: 'お誕生日おめでとうございます',
          ko: '생일을 진심으로 축하해요',
          zh: '祝你生日快樂',
          vi: 'Chúc Mừng Sinh Nhật Bạn',
          hi: 'जन्मदिन की हार्दिक शुभकामनाएँ',
          es: '¡Feliz Cumpleaños!',
          en: 'Happy Birthday Today',
        }),
        greetingLine,
        greetingPrimary,
        regionLabel,
        blessingNote: t(lang, {
          th: 'รอบปีใหม่แห่งชีวิตของคุณเริ่มขึ้นวันนี้ ขอให้ปีนี้เต็มไปด้วยความอุ่นใจ สุขภาพดี และความสำเร็จที่งดงาม',
          ja: '今日から新しい太陽の1年が始まります。心穏やかで実り豊かな一年になりますように。',
          ko: '오늘부터 당신의 새로운 한 해가 시작됩니다. 건강과 따뜻한 행운이 늘 함께하길 바랍니다.',
          zh: '今天是你專屬的全新流年起點，願新的一歲平安豐盛、心想事成。',
          vi: 'Một vòng tuổi mới sáng đẹp bắt đầu hôm nay—chúc bạn luôn vững tâm, khỏe mạnh và gặp nhiều điều lành.',
          hi: 'आज आपके जीवन का नया सौर वर्ष शुरू हो रहा है—यह वर्ष आपके लिए शांति, सुख और सफलता लाए।',
          es: 'Hoy comienza tu nuevo ciclo solar: que este año te traiga salud, paz y alegrías duraderas.',
          en: 'Your personal solar year begins today—may this new chapter bring deep peace, health, and bright fulfillment.',
        }),
      };
    }
  }

  // Priority 2: Cultural / Seasonal Holiday
  const holiday = detectCalendarHoliday(date, lang);
  if (holiday) {
    return {
      dateLabel,
      timeLabel,
      occasionTag: holiday.tag,
      greetingLine,
      greetingPrimary,
      regionLabel,
      blessingNote: holiday.note,
    };
  }

  // Priority 3: Real Lunar Phase (Full Moon / New Moon)
  const moonPhase = getMoonPhaseType(date);
  if (moonPhase === 'full') {
    return {
      dateLabel,
      timeLabel,
      occasionTag: t(lang, {
        th: 'คืนพระจันทร์เต็มดวง · วันพระใหญ่',
        ja: '満月の祝福',
        ko: '보름달이 차오르는 날',
        zh: '滿月圓滿之日',
        vi: 'Ngày Trăng Tròn Viên Mãn',
        hi: 'पूर्णिमा का शुभ प्रकाश',
        es: 'Luna Llena de Claridad',
        en: 'Full Moon Illumination',
      }),
      greetingLine,
      greetingPrimary,
      regionLabel,
      blessingNote: t(lang, {
        th: 'แสงจันทร์เต็มดวงช่วยเผยคำตอบที่ชัดขึ้น เหมาะแก่การขอบคุณสิ่งดีๆ และปล่อยความกังวลลง',
        ja: '満月の光が心の霧を晴らしてくれます。これまでの歩みに感謝し、肩の荷を下ろしましょう。',
        ko: '보름달의 빛이 마음을 환히 비춥니다. 감사한 일들을 떠올리며 걱정을 가볍게 비워 보세요.',
        zh: '滿月柔和地照亮內心，適合感謝一路走來的收穫，並把不需要的擔憂輕輕放下。',
        vi: 'Ánh trăng tròn soi sáng tâm trí—dịp đẹp để biết ơn hành trình đã qua và buông nhẹ lo âu.',
        hi: 'पूर्णिमा की शांत चाँदनी मन को स्पष्टता और कृतज्ञता से भरती है।',
        es: 'La luna llena aclara la mirada: celebra tu camino y suelta lo que ya cumplió su ciclo.',
        en: 'Full moon light brings quiet clarity—honor how far you have come and release old tension.',
      }),
    };
  }

  if (moonPhase === 'new') {
    return {
      dateLabel,
      timeLabel,
      occasionTag: t(lang, {
        th: 'วันจันทร์ดับ · เริ่มต้นรอบใหม่',
        ja: '新月・願いを種まく日',
        ko: '초승달 · 새로운 시작',
        zh: '新月許願之日',
        vi: 'Trăng Non Khởi Đầu Mới',
        hi: 'अमावस्या · शांत नव-संकल्प',
        es: 'Luna Nueva · Nuevo Inicio',
        en: 'New Moon · Fresh Beginning',
      }),
      greetingLine,
      greetingPrimary,
      regionLabel,
      blessingNote: t(lang, {
        th: 'ท้องฟ้าเงียบสงบเหมาะกับการตั้งความตั้งใจใหม่ทีละเรื่อง โดยไม่ต้องรีบร้อน',
        ja: '静かな新月の空は、新しい意図をそっと心に種まくのに最良のタイミングです。',
        ko: '고요한 신월의 기운 속에서 서두르지 않고 새로운 소망을 하나씩 심어 보세요.',
        zh: '寧靜的新月最適合安靜許下一個真心期待的小目標，讓好運慢慢萌芽。',
        vi: 'Trăng non tĩnh lặng rất hợp để gieo một dự định bình an mới cho tháng này.',
        hi: 'यह शांत समय भीतर से नई शुरुआत और स्पष्ट इरादा तय करने के लिए श्रेष्ठ है।',
        es: 'Bajo la luna nueva, planta una intención clara y tranquila para las próximas semanas.',
        en: 'A quiet New Moon sky invites you to plant one clear, calm intention for the month ahead.',
      }),
    };
  }

  // Priority 4: Traditional Day-of-the-Week Planetary Blessing
  const weekdayIdx = date.getDay();
  return {
    dateLabel,
    timeLabel,
    occasionTag: dateLabel,
    greetingLine,
    greetingPrimary,
    regionLabel,
    blessingNote: WEEKDAY_BLESSINGS[weekdayIdx][lang],
  };
}

export type CalendarEventKind = 'holiday' | 'moon' | 'birthday' | 'personal';

export interface CalendarEventItem {
  id: string;
  dateKey: string; // YYYY-MM-DD
  kind: CalendarEventKind;
  title: string;
  detail?: string;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekdayBlessing(date: Date, lang: Language): string {
  return WEEKDAY_BLESSINGS[date.getDay()][lang];
}

function getExactMoonPeak(date: Date): 'full' | 'new' | null {
  const synodicMonth = 29.53058867;
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const ageAt = (ms: number) => (((ms - knownNewMoonMs) / 86400000) % synodicMonth + synodicMonth) % synodicMonth;
  const noonToday = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const ageToday = ageAt(noonToday);
  const ageYesterday = ageAt(noonToday - 86400000);
  // Detect the single day crossing the New Moon (wrap past synodicMonth) or Full Moon (14.765)
  if (ageYesterday > ageToday) return 'new';
  const half = synodicMonth / 2;
  if (ageYesterday < half && ageToday >= half) return 'full';
  return null;
}

export function getMoonPhaseLabel(date: Date, lang: Language): string {
  const synodicMonth = 29.53058867;
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const age = (((date.getTime() - knownNewMoonMs) / 86400000) % synodicMonth + synodicMonth) % synodicMonth;
  if (age < 1.8 || age > 27.7) {
    return t(lang, { th: 'จันทร์ดับ', ja: '新月', ko: '신월', zh: '新月', vi: 'Trăng non', hi: 'अमावस्या', es: 'Luna nueva', en: 'New moon' });
  }
  if (age < 7.4) {
    return t(lang, { th: 'ข้างขึ้นเสี้ยวแรก', ja: '三日月', ko: '초승달', zh: '眉月', vi: 'Trăng lưỡi liềm', hi: 'शुक्ल पक्ष', es: 'Cuarto creciente', en: 'Waxing crescent' });
  }
  if (age < 13.0) {
    return t(lang, { th: 'ข้างขึ้นค่อนดวง', ja: '上弦〜満月前', ko: '상현달', zh: '盈凸月', vi: 'Trăng khuyết đầu', hi: 'उजला पक्ष', es: 'Gibosa creciente', en: 'Waxing gibbous' });
  }
  if (age < 16.6) {
    return t(lang, { th: 'จันทร์เต็มดวง', ja: '満月', ko: '보름달', zh: '滿月', vi: 'Trăng tròn', hi: 'पूर्णिमा', es: 'Luna llena', en: 'Full moon' });
  }
  if (age < 22.1) {
    return t(lang, { th: 'ข้างแรมค่อนดวง', ja: '下弦へ', ko: '하현달', zh: '虧凸月', vi: 'Trăng khuyết cuối', hi: 'कृष्ण पक्ष', es: 'Gibosa menguante', en: 'Waning gibbous' });
  }
  return t(lang, { th: 'ข้างแรมเสี้ยวท้าย', ja: '有明の月', ko: '그믐달', zh: '殘月', vi: 'Trăng tàn', hi: 'घटता चंद्र', es: 'Menguante', en: 'Waning crescent' });
}

interface FixedHolidayDef {
  month: number; // 1-12
  day: number; // 1-31
  title: LocalizedText;
  detail: LocalizedText;
}

const FIXED_HOLIDAYS: FixedHolidayDef[] = [
  {
    month: 1,
    day: 1,
    title: { th: 'วันขึ้นปีใหม่', ja: '元日', ko: '신정 · 새해 첫날', zh: '元旦新年', vi: 'Tết Dương lịch', hi: 'नव वर्ष दिवस', es: 'Año Nuevo', en: "New Year's Day" },
    detail: { th: 'เริ่มต้นปีใหม่สากล', ja: '新しい年の始まり', ko: '새해의 첫날', zh: '全新一年的開始', vi: 'Ngày đầu năm mới', hi: 'नए साल की शुरुआत', es: 'Inicio del nuevo año', en: 'First day of the new calendar year.' },
  },
  {
    month: 2,
    day: 14,
    title: { th: 'วันวาเลนไทน์', ja: 'バレンタインデー', ko: '발렌타인데이', zh: '情人節', vi: 'Lễ Tình Nhân', hi: 'वैलेंटाइन दिवस', es: 'San Valentín', en: "Valentine's Day" },
    detail: { th: 'วันแห่งความรักและความปรารถนาดี', ja: '愛と感謝を伝える日', ko: '마음을 나누는 날', zh: '表達愛與溫柔的日子', vi: 'Ngày trao gửi yêu thương', hi: 'प्रेम और स्नेह का दिन', es: 'Día del amor y la amistad', en: 'Celebration of love and warm affection.' },
  },
  {
    month: 3,
    day: 20,
    title: { th: 'วันวสันตวิษุวัต', ja: '春分の日', ko: '춘분', zh: '春分', vi: 'Xuân phân', hi: 'वसंत विषुव', es: 'Equinoccio de primavera', en: 'Spring Equinox' },
    detail: { th: 'กลางวันและกลางคืนยาวเท่ากัน', ja: '昼と夜の長さが等しい節目', ko: '낮과 밤의 길이가 같은 날', zh: '晝夜平分的季節轉折', vi: 'Ngày và đêm bằng nhau', hi: 'दिन और रात बराबर होते हैं', es: 'Día y noche en equilibrio', en: 'Day and night stand in gentle balance.' },
  },
  {
    month: 4,
    day: 13,
    title: { th: 'วันสงกรานต์', ja: 'ソンクラーン', ko: '송크란', zh: '潑水節', vi: 'Tết Songkran', hi: 'सोंगक्रान / बैसाखी', es: 'Songkran', en: 'Songkran Festival' },
    detail: { th: 'เทศกาลปีใหม่ไทย', ja: 'タイの伝統的な正月', ko: '태국 전통 새해 축제', zh: '泰國傳統新年慶典', vi: 'Lễ hội năm mới Thái Lan', hi: 'पारंपरिक नव वर्ष उत्सव', es: 'Año nuevo tradicional tailandés', en: 'Traditional Thai New Year water blessing.' },
  },
  {
    month: 5,
    day: 1,
    title: { th: 'วันแรงงานสากล', ja: 'メーデー', ko: '근로자의 날', zh: '勞動節', vi: 'Quốc tế Lao động', hi: 'श्रमिक दिवस', es: 'Día del Trabajo', en: 'Labour Day' },
    detail: { th: 'วันหยุดสากลเพื่อเชิดชูคนทำงาน', ja: '働く人々に感謝する日', ko: '노고를 기리는 국제 기념일', zh: '致敬每一位辛勤工作者', vi: 'Tôn vinh người lao động', hi: 'मेहनतकश लोगों का सम्मान दिवस', es: 'Día internacional de los trabajadores', en: 'International holiday honoring workers.' },
  },
  {
    month: 6,
    day: 21,
    title: { th: 'วันครีษมายัน', ja: '夏至', ko: '하지', zh: '夏至', vi: 'Hạ chí', hi: 'ग्रीष्म अयनांत', es: 'Solsticio de verano', en: 'Summer Solstice' },
    detail: { th: 'วันที่กลางวันยาวนานที่สุดของปี', ja: '一年で最も昼が長い日', ko: '일 년 중 낮이 가장 긴 날', zh: '一年中白晝最長的日子', vi: 'Ngày dài nhất trong năm', hi: 'वर्ष का सबसे लंबा दिन', es: 'El día más largo del año', en: 'Longest daylight turn of the year.' },
  },
  {
    month: 9,
    day: 22,
    title: { th: 'วันศารทวิษุวัต', ja: '秋分の日', ko: '추분', zh: '秋分', vi: 'Thu phân', hi: 'शरद विषुव', es: 'Equinoccio de otoño', en: 'Autumn Equinox' },
    detail: { th: 'สมดุลแห่งฤดูเก็บเกี่ยว', ja: '実りと調和の節目', ko: '결실과 균형의 절기', zh: '秋意漸濃與收穫平衡之日', vi: 'Mùa thu cân bằng', hi: 'संतुलन और फसल का समय', es: 'Equilibrio del otoño', en: 'Quiet turning point of the harvest season.' },
  },
  {
    month: 10,
    day: 31,
    title: { th: 'วันฮาโลวีน', ja: 'ハロウィン', ko: '할로윈', zh: '萬聖節前夕', vi: 'Halloween', hi: 'हैलोवीन', es: 'Halloween', en: 'Halloween' },
    detail: { th: 'ค่ำคืนแห่งตำนานและแสงตะเกียง', ja: '灯りと物語の夜', ko: '불빛과 이야기의 밤', zh: '南瓜燈與奇幻故事之夜', vi: 'Đêm lễ hội hóa trang', hi: 'रोशनी और कथाओं की रात', es: 'Noche de linternas y leyendas', en: 'Autumn eve of lanterns and folklore.' },
  },
  {
    month: 11,
    day: 15,
    title: { th: 'เทศกาลแห่งแสงประทีป', ja: '灯りの季節', ko: '등불의 계절', zh: '水燈祈福季', vi: 'Mùa hoa đăng', hi: 'प्रकाश पर्व काल', es: 'Temporada de luces', en: 'Lantern & Lights Season' },
    detail: { th: 'ช่วงเวลาปล่อยวางและจุดแสงสว่าง', ja: '祈りと手放しのひととき', ko: '소원을 밝히는 시기', zh: '點燈祈願與放下舊憂', vi: 'Dịp thả hoa đăng bình an', hi: 'दीयों और शांति का पर्व', es: 'Época de luz y gratitud', en: 'Traditional mid-November lantern observance.' },
  },
  {
    month: 12,
    day: 21,
    title: { th: 'วันเหมายัน', ja: '冬至', ko: '동지', zh: '冬至', vi: 'Đông chí', hi: 'शीत अयनांत', es: 'Solsticio de invierno', en: 'Winter Solstice' },
    detail: { th: 'จุดเปลี่ยนสู่แสงสว่างที่ยาวขึ้น', ja: '光が戻り始める日', ko: '빛이 다시 길어지는 날', zh: '一陽來復、光亮漸長', vi: 'Ánh sáng bắt đầu dài hơn', hi: 'नए प्रकाश की शुरुआत', es: 'Regreso paulatino de la luz', en: 'Turning point where daylight begins returning.' },
  },
  {
    month: 12,
    day: 24,
    title: { th: 'วันคริสต์มาสอีฟ', ja: 'クリスマスイブ', ko: '크리스마스 이브', zh: '平安夜', vi: 'Đêm Giáng Sinh', hi: 'क्रिसमस पूर्व संध्या', es: 'Nochebuena', en: 'Christmas Eve' },
    detail: { th: 'ค่ำคืนแห่งความอบอุ่นในครอบครัว', ja: '穏やかな聖夜', ko: '따뜻한 성탄 전야', zh: '溫暖相聚的夜晚', vi: 'Đêm an lành ấm áp', hi: 'शांति और स्नेह की संध्या', es: 'Víspera de Navidad', en: 'Quiet evening of warmth and gathering.' },
  },
  {
    month: 12,
    day: 25,
    title: { th: 'วันคริสต์มาส', ja: 'クリスマス', ko: '크리스마스', zh: '聖誕節', vi: 'Lễ Giáng Sinh', hi: 'क्रिसमस', es: 'Navidad', en: 'Christmas Day' },
    detail: { th: 'วันแห่งความสุขและของขวัญ', ja: '笑顔と贈り物の日', ko: '나눔과 기쁨의 날', zh: '分享愛與祝福的日子', vi: 'Ngày lễ ấm áp yêu thương', hi: 'उल्लास और सद्भाव का पर्व', es: 'Celebración de paz y familia', en: 'Global holiday of peace and joy.' },
  },
  {
    month: 12,
    day: 31,
    title: { th: 'วันสิ้นปี', ja: '大晦日', ko: '한 해의 마지막 날', zh: '跨年夜', vi: 'Đêm Giao Thừa', hi: 'नव वर्ष पूर्व संध्या', es: 'Nochevieja', en: "New Year's Eve" },
    detail: { th: 'คืนขอบคุณปีเก่าและต้อนรับปีใหม่', ja: '一年への感謝を込める夜', ko: '한 해를 보내며 새해를 맞는 밤', zh: '告別舊歲、迎接新章', vi: 'Khoảnh khắc đón năm mới', hi: 'बीते वर्ष का धन्यवाद और नया स्वागत', es: 'Despedida del año y nuevo comienzo', en: 'Closing the year and welcoming the next.' },
  },
];

export function getEventsForMonth(
  year: number,
  monthIndex: number,
  lang: Language,
  profile: UserProfile
): CalendarEventItem[] {
  const items: CalendarEventItem[] = [];
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const dobMatch =
    profile.dob && /^\d{4}-\d{2}-\d{2}$/.test(profile.dob)
      ? profile.dob.split('-').map(Number)
      : null;

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    const dateKey = formatDateKey(date);

    // Birthday
    if (dobMatch && dobMatch[1] === monthIndex + 1 && dobMatch[2] === day) {
      items.push({
        id: `bday-${dateKey}`,
        dateKey,
        kind: 'birthday',
        title: t(lang, {
          th: 'วันเกิดของคุณ',
          ja: 'あなたのお誕生日',
          ko: '나의 생일',
          zh: '你的生日',
          vi: 'Sinh nhật của bạn',
          hi: 'आपका जन्मदिन',
          es: 'Tu cumpleaños',
          en: 'Your Birthday',
        }),
        detail: t(lang, {
          th: 'เริ่มต้นรอบปีใหม่ประจำตัว',
          ja: '新しい一年の始まり',
          ko: '새로운 한 해가 시작되는 날',
          zh: '全新個人流年的起點',
          vi: 'Khởi đầu vòng tuổi mới',
          hi: 'आपके नए सौर वर्ष की शुरुआत',
          es: 'Comienza tu nuevo ciclo solar',
          en: 'Start of your personal solar year.',
        }),
      });
    }

    // Holidays & seasonal observances
    for (const hol of FIXED_HOLIDAYS) {
      if (hol.month === monthIndex + 1 && hol.day === day) {
        items.push({
          id: `hol-${dateKey}-${hol.month}-${hol.day}`,
          dateKey,
          kind: 'holiday',
          title: hol.title[lang],
          detail: hol.detail[lang],
        });
      }
    }

    // Astronomical Moon Peaks
    const peak = getExactMoonPeak(date);
    if (peak === 'full') {
      items.push({
        id: `moon-full-${dateKey}`,
        dateKey,
        kind: 'moon',
        title: t(lang, {
          th: 'วันพระจันทร์เต็มดวง',
          ja: '満月',
          ko: '보름달',
          zh: '滿月',
          vi: 'Trăng tròn',
          hi: 'पूर्णिमा',
          es: 'Luna llena',
          en: 'Full Moon',
        }),
        detail: t(lang, {
          th: 'เหมาะกับการขอบคุณและปล่อยวาง',
          ja: '感謝と手放しの節目',
          ko: '감사와 비움의 달',
          zh: '圓滿與釋懷之夜',
          vi: 'Đêm soi sáng và buông nhẹ',
          hi: 'स्पष्टता और कृतज्ञता की रात',
          es: 'Noche de claridad y cierre',
          en: 'Lunar peak for gratitude and release.',
        }),
      });
    } else if (peak === 'new') {
      items.push({
        id: `moon-new-${dateKey}`,
        dateKey,
        kind: 'moon',
        title: t(lang, {
          th: 'วันจันทร์ดับ',
          ja: '新月',
          ko: '신월',
          zh: '新月',
          vi: 'Trăng non',
          hi: 'अमावस्या',
          es: 'Luna nueva',
          en: 'New Moon',
        }),
        detail: t(lang, {
          th: 'เหมาะกับการตั้งเป้าหมายใหม่',
          ja: '新しい意図を描く夜',
          ko: '새 출발을 다짐하는 달',
          zh: '許下新願望的安靜時刻',
          vi: 'Khởi đầu dự định mới',
          hi: 'नए संकल्प का शांत समय',
          es: 'Ideal para nuevas intenciones',
          en: 'Quiet sky for setting a fresh intention.',
        }),
      });
    }
  }

  return items;
}

export function getUpcomingCalendarEvents(
  fromDate: Date,
  daysAhead: number,
  lang: Language,
  profile: UserProfile
): CalendarEventItem[] {
  const startKey = formatDateKey(fromDate);
  const endDate = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate() + daysAhead);
  const endKey = formatDateKey(endDate);

  const seenMonths = new Set<string>();
  const all: CalendarEventItem[] = [];
  for (let i = 0; i <= daysAhead; i += 20) {
    const d = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate() + i);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!seenMonths.has(key)) {
      seenMonths.add(key);
      all.push(...getEventsForMonth(d.getFullYear(), d.getMonth(), lang, profile));
    }
  }
  const endMonthKey = `${endDate.getFullYear()}-${endDate.getMonth()}`;
  if (!seenMonths.has(endMonthKey)) {
    all.push(...getEventsForMonth(endDate.getFullYear(), endDate.getMonth(), lang, profile));
  }

  return all
    .filter((ev) => ev.dateKey >= startKey && ev.dateKey <= endKey)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}
