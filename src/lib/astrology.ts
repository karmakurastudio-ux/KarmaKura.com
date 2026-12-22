import { Language, LocalizedText } from '../types';

export interface ThaiWeekdayInfo {
  dayIndex: number; // 0 = Sunday ... 6 = Saturday
  name: LocalizedText;
  planet: LocalizedText;
  luckyColor: LocalizedText;
  colorHex: string;
  avoidColor: LocalizedText;
  luckyDirection: LocalizedText;
  templeHint: LocalizedText;
  trait: LocalizedText;
  dailyGuidance: LocalizedText;
  forceNumber: number;
}

export interface AsianZodiacInfo {
  index: number;
  name: LocalizedText;
  trait: LocalizedText;
  harmony: LocalizedText;
}

export interface WesternSignInfo {
  id: string;
  symbol: string;
  dateRange: string;
  element: LocalizedText;
  name: LocalizedText;
  love: LocalizedText;
  work: LocalizedText;
  fortune: LocalizedText;
  advice: LocalizedText;
}

export const THAI_WEEKDAYS: ThaiWeekdayInfo[] = [
  {
    dayIndex: 0,
    name: { th: 'วันอาทิตย์', ja: '日曜日生まれ', ko: '일요일 출생', zh: '星期日生', vi: 'Sinh Chủ Nhật', hi: 'रविवार जन्म', es: 'Domingo', en: 'Sunday' },
    planet: { th: 'พระอาทิตย์ (กำลังวัน 6)', ja: '太陽星（力数 6）', ko: '태양성 (수비 6)', zh: '太陽星（靈力 6）', vi: 'Mặt Trời (Số 6)', hi: 'सूर्य ग्रह (बल 6)', es: 'Sol (Fuerza 6)', en: 'Sun (Force 6)' },
    luckyColor: { th: 'แดงทับทิม / เขียวหยก', ja: '深紅・翡翠緑', ko: '루비 레드 · 비취색', zh: '紅寶石紅・翡翠綠', vi: 'Đỏ Ruby / Xanh Ngọc', hi: 'माणिक लाल / हरित', es: 'Rojo Rubí / Jade', en: 'Ruby Red / Jade' },
    colorHex: '#991B1B',
    avoidColor: { th: 'ฟ้าเข้ม', ja: '濃青', ko: '진청색', zh: '深藍', vi: 'Xanh đậm', hi: 'गहरा नीला', es: 'Azul Oscuro', en: 'Deep Blue' },
    luckyDirection: { th: 'ทิศตะวันออกเฉียงเหนือ', ja: '北東', ko: '북동쪽', zh: '東北方', vi: 'Đông Bắc', hi: 'उत्तर-पूर्व (ईशान)', es: 'Noreste', en: 'Northeast' },
    templeHint: {
      th: 'เสริมบารมีด้วยการให้แสงสว่าง หรือช่วยผู้อื่นด้วยความจริงใจ',
      ja: '灯明や温かい言葉で周囲を照らすと運気が開けます',
      ko: '밝은 빛과 따뜻한 격려를 나눌수록 귀인이 모입니다',
      zh: '以溫暖言語與真誠相助照亮他人，貴人運將自然聚集',
      vi: 'Lan tỏa sự ấm áp và giúp đỡ chân thành sẽ mở rộng quý nhân vận',
      hi: 'दीपक प्रज्वलित करने और निःस्वार्थ मार्गदर्शन से तेज व सौभाग्य बढ़ता है',
      es: 'Comparte calidez, luz o guía generosa para multiplicar tu magnetismo',
      en: 'Offer light, warmth, or generous mentorship to amplify your radiance.',
    },
    trait: {
      th: 'มีภาวะผู้นำ รักเกียรติ ใจกว้าง และตัดสินใจเด็ดขาด',
      ja: '生まれながらの指導力と寛容さ、決断力に優れています',
      ko: '타고난 리더십과 넓은 아량, 단호한 결단력을 지녔습니다',
      zh: '天生具備領袖氣度、重信譽、慷慨且決斷力強',
      vi: 'Khí chất lãnh đạo, hào phóng, trọng danh dự và quyết đoán',
      hi: 'जन्मजात नेतृत्व, उदार हृदय, स्वाभिमान और दृढ़ निश्चय',
      es: 'Liderazgo natural, espíritu generoso, dignidad y coraje decisivo',
      en: 'Natural leadership, generous spirit, dignity, and decisive courage.',
    },
    dailyGuidance: {
      th: 'วันนี้เหมาะกับการเริ่มต้นสิ่งใหม่และนำเสนอไอเดียที่ค้างอยู่ ระวังความใจร้อนเพียงเล็กน้อย',
      ja: '新しい一歩や温めていた企画の発表に好機。急ぎすぎず一呼吸おくと吉。',
      ko: '새로운 일을 시작하거나 아이디어를 제안하기 좋은 날입니다. 조급함만 다스리세요.',
      zh: '今日極適合啟動新計畫或分享構想，保持耐心能讓成果更圓滿。',
      vi: 'Ngày đẹp để khởi đầu dự án mới hoặc trình bày ý tưởng; giữ thêm chút kiên nhẫn.',
      hi: 'नए काम की शुरुआत या अपना विचार रखने के लिए उत्तम दिन है; आत्मविश्वास के साथ धैर्य रखें।',
      es: 'Día ideal para iniciar un proyecto o compartir una idea; une tu confianza con paciencia.',
      en: 'Ideal day to initiate a bold project or share an idea. Pair your confidence with patience.',
    },
    forceNumber: 6,
  },
  {
    dayIndex: 1,
    name: { th: 'วันจันทร์', ja: '月曜日生まれ', ko: '월요일 출생', zh: '星期一生', vi: 'Sinh Thứ Hai', hi: 'सोमवार जन्म', es: 'Lunes', en: 'Monday' },
    planet: { th: 'พระจันทร์ (กำลังวัน 15)', ja: '月星（力数 15）', ko: '달성 (수비 15)', zh: '太陰月星（靈力 15）', vi: 'Mặt Trăng (Số 15)', hi: 'चंद्र ग्रह (बल 15)', es: 'Luna (Fuerza 15)', en: 'Moon (Force 15)' },
    luckyColor: { th: 'เหลืองนวล / ขาวมุก / เขียวมรกต', ja: '象牙白・柔黄・若草', ko: '아이보리 · 연노랑 · 에메랄드', zh: '象牙白・淡金黃', vi: 'Trắng Ngà / Vàng Nhạt', hi: 'मोती सफ़ेद / हल्का सुनहरा', es: 'Marfil / Oro Suave', en: 'Ivory Cream / Pale Gold' },
    colorHex: '#B48A3E',
    avoidColor: { th: 'แดงสด', ja: '鮮紅', ko: '선홍색', zh: '鮮紅', vi: 'Đỏ tươi', hi: 'चटख लाल', es: 'Rojo Vivo', en: 'Bright Red' },
    luckyDirection: { th: 'ทิศตะวันออก', ja: '東', ko: '동쪽', zh: '東方', vi: 'Chính Đông', hi: 'पूर्व दिशा', es: 'Este', en: 'East' },
    templeHint: {
      th: 'ทำบุญด้วยน้ำสะอาดหรือพูดจาอ่อนโยน จะเปิดทางเมตตามหานิยม',
      ja: '清らかな水と柔らかな言葉が良縁と調和を引き寄せます',
      ko: '맑은 물과 부드러운 언어가 인연운과 평안을 열어줍니다',
      zh: '善用溫和言語與清淨心念，將吸引好人緣與和諧機遇',
      vi: 'Lời nói dịu dàng và tấm lòng trong sáng mở ra nhân duyên tốt lành',
      hi: 'शीतल जल दान और मधुर वाणी से सद्भाव व लोकप्रियता बढ़ती है',
      es: 'Ofrece agua pura y palabras serenas para atraer armonía y buena voluntad',
      en: 'Offer clean water and gentle speech to invite harmony and goodwill.',
    },
    trait: {
      th: 'มีเสน่ห์ อ่อนโยน ช่างสังเกต เข้าใจความรู้สึกผู้อื่นได้ดี',
      ja: '繊細な感性と優雅な魅力を持ち、人の心に寄り添えます',
      ko: '섬세한 감수성과 온화한 매력으로 타인의 마음을 잘 읽습니다',
      zh: '細膩溫柔、直覺敏銳、善解人意且自帶優雅魅力',
      vi: 'Dịu dàng, tinh tế, trực giác nhạy bén và thấu cảm sâu sắc',
      hi: 'संवेदनशील, सौम्य आकर्षण, गहरा अंतर्ज्ञान और विनम्र स्वभाव',
      es: 'Empatía sutil, intuición refinada, diplomacia y encanto sereno',
      en: 'Graceful empathy, refined intuition, diplomacy, and quiet charm.',
    },
    dailyGuidance: {
      th: 'การเจรจาและการประสานงานราบรื่นเป็นพิเศษ ฟังเสียงสัญชาตญาณก่อนตอบตกลงเรื่องสำคัญ',
      ja: '対話や調整事がスムーズに進みます。大切な決断は直感を信じて。',
      ko: '협상과 소통이 매끄럽게 풀리는 날입니다. 중요한 결정 전 직감을 믿으세요.',
      zh: '溝通與合作格外順利，重要決定前不妨先傾聽內心的第一直覺。',
      vi: 'Đàm phán và hợp tác trôi chảy; hãy lắng nghe trực giác trước khi gật đầu việc lớn.',
      hi: 'बातचीत और साझेदारी सहज रहेगी; किसी भी बड़े निर्णय से पहले अपने अंतर्मन की सुनें।',
      es: 'El diálogo y las alianzas fluyen con gracia; confía en tu intuición antes de comprometerte.',
      en: 'Conversations and partnerships flow gracefully. Trust your quiet intuition before committing.',
    },
    forceNumber: 15,
  },
  {
    dayIndex: 2,
    name: { th: 'วันอังคาร', ja: '火曜日生まれ', ko: '화요일 출생', zh: '星期二生', vi: 'Sinh Thứ Ba', hi: 'मंगलवार जन्म', es: 'Martes', en: 'Tuesday' },
    planet: { th: 'พระอังคาร (กำลังวัน 8)', ja: '火星（力数 8）', ko: '화성 (수비 8)', zh: '火星（靈力 8）', vi: 'Sao Hỏa (Số 8)', hi: 'मंगल ग्रह (बल 8)', es: 'Marte (Fuerza 8)', en: 'Mars (Force 8)' },
    luckyColor: { th: 'ชมพูกลีบบัว / ม่วงอเมทิสต์', ja: '蓮桃・紫水晶', ko: '연꽃 핑크 · 자수정 퍼플', zh: '蓮花粉・紫水晶紫', vi: 'Hồng Sen / Tím Thạch Anh', hi: 'कमल गुलाबी / जमुनिया', es: 'Rosa Loto / Amatista', en: 'Lotus Rose / Amethyst' },
    colorHex: '#9D4EDD',
    avoidColor: { th: 'เหลือง / ขาวล้วน', ja: '純白・黄', ko: '순백 · 노랑', zh: '純白・亮黃', vi: 'Vàng / Trắng tinh', hi: 'पीला / सादा सफ़ेद', es: 'Blanco Puro / Amarillo', en: 'Plain White / Yellow' },
    luckyDirection: { th: 'ทิศตะวันออกเฉียงใต้', ja: '南東', ko: '남동쪽', zh: '東南方', vi: 'Đông Nam', hi: 'दक्षिण-पूर्व (आग्नेय)', es: 'Sureste', en: 'Southeast' },
    templeHint: {
      th: 'ฝึกหายใจช้าๆ ก่อนตอบสนอง และช่วยงานที่ต้องใช้แรงกายจะเสริมโชค',
      ja: '行動力を人のために使うと大きな突破口が開けます',
      ko: '추진력을 타인을 돕는 일에 쓰면 막혔던 운이 트입니다',
      zh: '將熱情行動力投入正向創作與助人，好運將加速打開突破口',
      vi: 'Chuyển năng lượng mạnh mẽ vào hành động xây dựng và hơi thở bình tĩnh',
      hi: 'अपनी ऊर्जा को रचनात्मक सेवा और शांत श्वास में लगाने से बड़ी बाधाएँ दूर होती हैं',
      es: 'Canaliza tu impulso de fuego en acción constructiva y respiración serena',
      en: 'Channel your fiery momentum into constructive craft and calm breath.',
    },
    trait: {
      th: 'กล้าหาญ ซื่อตรง อดทนสูง ลงมือทำจริงไม่ย่อท้อ',
      ja: '勇気と実直さにあふれ、困難を突破する粘り強さがあります',
      ko: '용감하고 정직하며 끝까지 해내는 강인한 추진력을 가졌습니다',
      zh: '勇敢直率、韌性十足，一旦下定決心便無畏前行',
      vi: 'Can đảm, thẳng thắn, bền bỉ và không bỏ cuộc khi đã quyết tâm',
      hi: 'साहसी, स्पष्टवादी, अडिग और लक्ष्य के प्रति समर्पित',
      es: 'Valiente, directo, resistente e imparable una vez decidido',
      en: 'Courageous, direct, resilient, and unstoppable once committed.',
    },
    dailyGuidance: {
      th: 'งานที่ติดขัดกำลังคลี่คลายด้วยความลงมือทำของคุณเอง ลดการปะทะทางคำพูดแล้วจะได้ผลลัพธ์เกินคาด',
      ja: '滞っていた案件が自分の行動で動き出します。穏やかな言葉選びが鍵。',
      ko: '막혀 있던 일이 직접 움직이면서 풀립니다. 부드러운 말투가 큰 성과를 부릅니다.',
      zh: '停滯的事務因你的主動推動而解套，語氣柔和將贏得意外助力。',
      vi: 'Việc đang chững lại sẽ chuyển động nhờ sự chủ động của bạn; lời lẽ điềm tĩnh sẽ thắng lớn.',
      hi: 'रुके हुए काम आपके प्रत्यक्ष प्रयास से खुलेंगे; शांत शब्दों से सहयोगी आसानी से जुड़ेंगे।',
      es: 'Las tareas detenidas se destraban con acción directa; hablar con calma te dará aliados rápidos.',
      en: 'Stalled tasks break open through direct action. Choose calm words to win swift allies.',
    },
    forceNumber: 8,
  },
  {
    dayIndex: 3,
    name: { th: 'วันพุธ', ja: '水曜日生まれ', ko: '수요일 출생', zh: '星期三生', vi: 'Sinh Thứ Tư', hi: 'बुधवार जन्म', es: 'Miércoles', en: 'Wednesday' },
    planet: { th: 'พระพุธ (กำลังวัน 17)', ja: '水星（力数 17）', ko: '수성 (수비 17)', zh: '水星（靈力 17）', vi: 'Sao Thủy (Số 17)', hi: 'बुध ग्रह (बल 17)', es: 'Mercurio (Fuerza 17)', en: 'Mercury (Force 17)' },
    luckyColor: { th: 'เขียวศิลาดล / ทองอ่อน', ja: '青磁緑・淡金', ko: '청자 그린 · 연골드', zh: '青瓷綠・淡金色', vi: 'Xanh Ngọc / Vàng Nhạt', hi: 'पन्ना हरा / हल्का स्वर्ण', es: 'Verde Celadón / Oro Suave', en: 'Celadon Green / Soft Gold' },
    colorHex: '#14532D',
    avoidColor: { th: 'ชมพูสด', ja: '鮮桃', ko: '진분홍', zh: '亮粉紅', vi: 'Hồng đậm', hi: 'गहरा गुलाबी', es: 'Rosa Fucsia', en: 'Hot Pink' },
    luckyDirection: { th: 'ทิศใต้', ja: '南', ko: '남쪽', zh: '南方', vi: 'Chính Nam', hi: 'दक्षिण दिशा', es: 'Sur', en: 'South' },
    templeHint: {
      th: 'แบ่งปันความรู้ หนังสือ หรือคำแนะนำดีๆ จะนำพาโชคด้านการงานและการค้า',
      ja: '学びや知識の共有が仕事運と金運を豊かに循環させます',
      ko: '지식과 좋은 정보를 나눌수록 재물과 일복이 순환합니다',
      zh: '分享知識、書籍或善意建議，能活化事業與財運循環',
      vi: 'Chia sẻ tri thức, sách hay và lời khuyên sáng rõ giúp hanh thông công việc',
      hi: 'ज्ञान, पुस्तक या उपयोगी सलाह बाँटने से करियर और व्यापार भाग्य प्रबल होता है',
      es: 'Comparte conocimiento, libros o escritura clara para activar tu fortuna laboral',
      en: 'Share knowledge, books, or clear writing to energize trade and career luck.',
    },
    trait: {
      th: 'ไหวพริบดี สื่อสารเก่ง ปรับตัวไว มีพรสวรรค์ด้านการค้าและการเรียนรู้',
      ja: '知性と適応力に優れ、言葉や商才で道を拓きます',
      ko: '재치와 소통 능력이 뛰어나며 배움과 변화에 능숙합니다',
      zh: '頭腦靈活、善於表達與變通，極具學習與經商天賦',
      vi: 'Thông minh, giao tiếp khéo, thích nghi nhanh và có duyên kinh doanh',
      hi: 'तीव्र बुद्धि, कुशल संवाद, लचीलापन और व्यापारिक सूझबूझ',
      es: 'Intelecto ágil, gran elocuencia, mente adaptable y visión práctica',
      en: 'Quick intellect, eloquent speech, adaptable mind, and mercantile acumen.',
    },
    dailyGuidance: {
      th: 'ข่าวดีมาจากการสื่อสาร อีเมล หรือการนัดพบ ควรจดบันทึกไอเดียที่แวบเข้ามาทันที',
      ja: '連絡や打ち合わせから好機が舞い込みます。ひらめきは即メモを。',
      ko: '연락이나 미팅에서 반가운 소식이 옵니다. 떠오르는 아이디어를 바로 기록하세요.',
      zh: '好消息常從訊息或會談中傳來，靈光一閃的點子記得馬上寫下。',
      vi: 'Tin vui đến từ tin nhắn hoặc cuộc hẹn; nhớ ghi lại ngay ý tưởng bất chợt.',
      hi: 'किसी संदेश या मुलाकात से शुभ समाचार मिल सकता है; मन में आए विचारों को तुरंत लिख लें।',
      es: 'Buenas noticias llegan mediante un mensaje o reunión; anota tus ideas antes del anochecer.',
      en: 'Good news arrives via a message or meeting. Capture fleeting ideas before evening.',
    },
    forceNumber: 17,
  },
  {
    dayIndex: 4,
    name: { th: 'วันพฤหัสบดี', ja: '木曜日生まれ', ko: '목요일 출생', zh: '星期四生', vi: 'Sinh Thứ Năm', hi: 'गुरुवार जन्म', es: 'Jueves', en: 'Thursday' },
    planet: { th: 'พระพฤหัสบดี (กำลังวัน 19)', ja: '木星（力数 19）', ko: '목성 (수비 19)', zh: '木星（靈力 19）', vi: 'Sao Mộc (Số 19)', hi: 'बृहस्पति ग्रह (बल 19)', es: 'Júpiter (Fuerza 19)', en: 'Jupiter (Force 19)' },
    luckyColor: { th: 'ส้มทอง / น้ำตาลอำพัน / น้ำเงินคราม', ja: '琥珀橙・藍', ko: '앰버 오렌지 · 남색', zh: '琥珀橘・深青藍', vi: 'Cam Hổ Phách / Xanh Chàm', hi: 'केसरिया / गहरा नीला', es: 'Ámbar Azafrán / Lapislázuli', en: 'Saffron Amber / Deep Lapis' },
    colorHex: '#9A3412',
    avoidColor: { th: 'ม่วงเข้ม', ja: '濃紫', ko: '진보라', zh: '深紫', vi: 'Tím đậm', hi: 'गहरा बैंगनी', es: 'Violeta Oscuro', en: 'Deep Violet' },
    luckyDirection: { th: 'ทิศตะวันตก', ja: '西', ko: '서쪽', zh: '西方', vi: 'Chính Tây', hi: 'पश्चिम दिशा', es: 'Oeste', en: 'West' },
    templeHint: {
      th: 'ระลึกถึงครูบาอาจารย์และรักษาสัจจะ จะมีผู้ใหญ่คอยเกื้อหนุน',
      ja: '師や先人への感謝と誠実な姿勢が、目上の引き立てを呼びます',
      ko: '스승과 어른께 감사하고 약속을 지키면 귀인의 도움이 따릅니다',
      zh: '感恩師長並堅守誠信，能獲得長輩與貴人長遠提攜',
      vi: 'Tôn trọng người dẫn đường và giữ chữ tín sẽ thu hút quý nhân nâng đỡ',
      hi: 'गुरुजनों का सम्मान और सत्यनिष्ठा से वरिष्ठों का आशीर्वाद व सहयोग मिलता है',
      es: 'Honra a tus mentores y cumple tus promesas para atraer apoyo sabio y firme',
      en: 'Honor mentors and keep promises to draw steady backing from wise elders.',
    },
    trait: {
      th: 'มีปัญญา รักความยุติธรรม ใจเย็น มีเมตตาและมองการณ์ไกล',
      ja: '深い知恵と誠実さを持ち、長期的な視点で物事を育てます',
      ko: '지혜롭고 공정하며 멀리 내다보는 안목과 따뜻한 품성을 지녔습니다',
      zh: '睿智公正、格局長遠、心懷仁厚且值得託付',
      vi: 'Trí tuệ, công bằng, tầm nhìn xa và giàu lòng nhân hậu',
      hi: 'विवेकशील, न्यायप्रिय, दूरदर्शी और करुणामय व्यक्तित्व',
      es: 'Sabiduría filosófica, integridad, visión amplia y benevolencia',
      en: 'Philosophical wisdom, integrity, long-range vision, and steady benevolence.',
    },
    dailyGuidance: {
      th: 'เหมาะแก่การวางแผนระยะยาว การศึกษา และการขอคำปรึกษาจากผู้มีประสบการณ์',
      ja: '長期計画や学び、経験者への相談に最適な一日です。',
      ko: '장기 계획을 세우거나 공부, 멘토와의 상담을 진행하기에 최적의 날입니다.',
      zh: '極利於長遠規劃、深造學習以及向前輩請益。',
      vi: 'Rất thuận cho hoạch định dài hạn, học tập và xin lời khuyên người có kinh nghiệm.',
      hi: 'दीर्घकालिक योजना, अध्ययन और अनुभवी सलाहकारों से मार्गदर्शन के लिए श्रेष्ठ दिन।',
      es: 'Favorable para planes a largo plazo, estudio y buscar consejo experimentado.',
      en: 'Favorable for long-term planning, study, legal clarity, and seeking wise counsel.',
    },
    forceNumber: 19,
  },
  {
    dayIndex: 5,
    name: { th: 'วันศุกร์', ja: '金曜日生まれ', ko: '금요일 출생', zh: '星期五生', vi: 'Sinh Thứ Sáu', hi: 'शुक्रवार जन्म', es: 'Viernes', en: 'Friday' },
    planet: { th: 'พระศุกร์ (กำลังวัน 21)', ja: '金星（力数 21）', ko: '금성 (수비 21)', zh: '金星（靈力 21）', vi: 'Sao Kim (Số 21)', hi: 'शुक्र ग्रह (बल 21)', es: 'Venus (Fuerza 21)', en: 'Venus (Force 21)' },
    luckyColor: { th: 'ฟ้าคราม / ขาวสะอาด / ชมพูอ่อน', ja: '瑠璃青・白・桜', ko: '스카이 블루 · 화이트 · 벚꽃색', zh: '琉璃藍・珍珠白', vi: 'Xanh Thiên Thanh / Trắng Ngọc', hi: 'आसमानी नीला / मोती श्वेत', es: 'Azul Cerúleo / Perla', en: 'Cerulean Lapis / Pearl' },
    colorHex: '#1E3A8A',
    avoidColor: { th: 'เทาหม่น / ดำสนิท', ja: '暗灰', ko: '어두운 회색', zh: '暗灰', vi: 'Xám xỉn', hi: 'धुंधला स्लेटी', es: 'Gris Carbón', en: 'Dull Charcoal' },
    luckyDirection: { th: 'ทิศเหนือ', ja: '北', ko: '북쪽', zh: '北方', vi: 'Chính Bắc', hi: 'उत्तर दिशा', es: 'Norte', en: 'North' },
    templeHint: {
      th: 'จัดบ้านให้โปร่งหอม สะอาดตา และมอบดอกไม้หรือคำชมจะดึงดูดโชคลาภ',
      ja: '空間を美しく整え、花や音楽に触れると金運・愛情運が高まります',
      ko: '공간을 향기롭게 정돈하고 예술과 친절을 나누면 재물·애정운이 상승합니다',
      zh: '用鮮花、清香與整潔佈置空間，能有效提升感情與財富磁場',
      vi: 'Làm mới không gian với hoa tươi, hương thơm để thu hút tài lộc và duyên lành',
      hi: 'घर को स्वच्छ व सुगंधित रखने और पुष्प-कला से जुड़ने से समृद्धि व प्रेम बढ़ता है',
      es: 'Renueva tu espacio con flores, aroma o arte para invitar prosperidad y gracia',
      en: 'Refresh your space with fresh flowers, scent, or art to invite prosperity and grace.',
    },
    trait: {
      th: 'รักศิลปะ สุนทรียะ อบอุ่น ชอบแบ่งปัน และดึงดูดความอุดมสมบูรณ์',
      ja: '美意識と温かさに満ち、豊かな縁と喜びを引き寄せます',
      ko: '심미안이 뛰어나고 따뜻하며 풍요와 좋은 인연을 끌어당깁니다',
      zh: '富有美感與溫度，天生具親和力並善於創造豐盛',
      vi: 'Yêu cái đẹp, ấm áp, có sức hút và dễ tạo nên sự sung túc',
      hi: 'कलात्मक रुचि, सौम्य आकर्षण, उदारता और समृद्धि की क्षमता',
      es: 'Sensibilidad artística, calidez, magnetismo y don para crear abundancia',
      en: 'Artistic sensibility, warmth, magnetism, and a gift for creating abundance.',
    },
    dailyGuidance: {
      th: 'ความรักและการเงินมีสัญญาณอบอุ่น อย่าลืมให้รางวัลใจตัวเองอย่างพอดี',
      ja: '愛情面・金運ともに温かな追い風。心地よい時間を大切にすると運が伸びます。',
      ko: '애정운과 재물운 모두 포근한 흐름입니다. 자신에게 작은 여유를 선물하세요.',
      zh: '感情與財運皆傳來暖意，適度犒賞自己能讓好運更綿長。',
      vi: 'Tình cảm và tài chính đều có tín hiệu ấm áp; hãy tự thưởng cho mình chút thư thái.',
      hi: 'प्रेम और धन दोनों में सुखद प्रवाह है; आज संतुलित आत्म-देखभाल का आनंद लें।',
      es: 'Corrientes cálidas bendicen el amor y las finanzas; cuida tu bienestar hoy.',
      en: 'Warm currents bless love and finances. Nurture beauty and balanced self-care today.',
    },
    forceNumber: 21,
  },
  {
    dayIndex: 6,
    name: { th: 'วันเสาร์', ja: '土曜日生まれ', ko: '토요일 출생', zh: '星期六生', vi: 'Sinh Thứ Bảy', hi: 'शनिवार जन्म', es: 'Sábado', en: 'Saturday' },
    planet: { th: 'พระเสาร์ (กำลังวัน 10)', ja: '土星（力数 10）', ko: '토성 (수비 10)', zh: '土星（靈力 10）', vi: 'Sao Thổ (Số 10)', hi: 'शनि ग्रह (बल 10)', es: 'Saturno (Fuerza 10)', en: 'Saturn (Force 10)' },
    luckyColor: { th: 'น้ำเงินเข้ม / ม่วงเปลือกมังคุด / ทองแดง', ja: '濃紺・深紫・古銅', ko: '딥 네이비 · 딥 퍼플 · 브론즈', zh: '靛藍・深紫・古銅', vi: 'Xanh Chàm / Tím Than / Đồng', hi: 'नील / गहरा बैंगनी / कांस्य', es: 'Índigo / Ciruela / Bronce', en: 'Indigo / Deep Plum / Bronze' },
    colorHex: '#4C1D95',
    avoidColor: { th: 'เขียวสว่าง', ja: '明緑', ko: '연두색', zh: '亮綠', vi: 'Xanh lá sáng', hi: 'चटख हरा', es: 'Verde Brillante', en: 'Bright Green' },
    luckyDirection: { th: 'ทิศตะวันตกเฉียงใต้', ja: '南西', ko: '남서쪽', zh: '西南方', vi: 'Tây Nam', hi: 'दक्षिण-पश्चिम (नैऋत्य)', es: 'Suroeste', en: 'Southwest' },
    templeHint: {
      th: 'ความสงบและการปล่อยวางเรื่องที่ควบคุมไม่ได้ จะเปลี่ยนอุปสรรคเป็นฐานที่มั่นคง',
      ja: '焦らず土台を固める姿勢が、揺るぎない幸運を築きます',
      ko: '조급함을 내려놓고 기본을 다지면 장애물이 든든한 기반이 됩니다',
      zh: '沉著打穩根基、放下無法強求之事，考驗終將轉為穩固資產',
      vi: 'Sự bình tĩnh và kiên nhẫn biến thử thách thành nền tảng vững chắc lâu dài',
      hi: 'धैर्य, अनुशासन और शांति से कठिन बाधाएँ भी मजबूत आधार में बदल जाती हैं',
      es: 'La serenidad y el oficio paciente transforman obstáculos en cimientos duraderos',
      en: 'Stillness and patient craft transform heavy obstacles into lasting foundations.',
    },
    trait: {
      th: 'หนักแน่น อดทน ลึกซึ้ง พึ่งพาได้ และสร้างความสำเร็จระยะยาวได้ดี',
      ja: '揺るぎない忍耐力と誠実さで、時間とともに大きな実りを得ます',
      ko: '묵직한 인내심과 깊은 신뢰감으로 오래가는 성취를 이루어 냅니다',
      zh: '沉穩耐力強、深思熟慮、重承諾，擅長成就長久事業',
      vi: 'Vững vàng, kiên định, sâu sắc, đáng tin cậy và bền bỉ đi đường dài',
      hi: 'अटूट धैर्य, गहरी समझ, निष्ठा और स्थायी सफलता प्राप्त करने की शक्ति',
      es: 'Resistencia firme, sabiduría profunda, lealtad y logros perdurables',
      en: 'Steadfast endurance, deep wisdom, loyalty, and enduring achievement.',
    },
    dailyGuidance: {
      th: 'สิ่งที่คุณเพียรสร้างไว้เริ่มเห็นรากฐานชัดเจน โฟกัสทีละเรื่องแล้วความสำเร็จจะมั่นคง',
      ja: '積み上げてきた努力が確かな形になり始めます。一つずつ丁寧に進めて吉。',
      ko: '꾸준히 쌓아온 노력이 서서히 형태를 드러냅니다. 한 가지에 집중하면 탄탄해집니다.',
      zh: '過去的耐心耕耘開始展現扎實輪廓，一次專注一根支柱便能穩步開花。',
      vi: 'Nỗ lực bền bỉ trước đây bắt đầu thành hình rõ nét; tập trung từng việc một sẽ rất vững.',
      hi: 'पिछली धैर्यपूर्ण मेहनत अब ठोस रूप लेने लगी है; एक समय में एक मुख्य स्तंभ पर ध्यान दें।',
      es: 'Tus esfuerzos pasados toman forma sólida; enfócate hoy en un solo pilar esencial.',
      en: 'Patient past efforts begin taking solid form. Focus on one essential pillar at a time.',
    },
    forceNumber: 10,
  },
];

export const ASIAN_ZODIAC: AsianZodiacInfo[] = [
  {
    index: 0,
    name: { th: 'ปีชวด (หนู)', ja: '子（ねずみ）', ko: '쥐띠 (자)', zh: '屬鼠（子）', vi: 'Tuổi Tý (Chuột)', hi: 'मूषक वर्ष (Rat)', es: 'Rata', en: 'Rat' },
    trait: { th: 'ฉลาดหลักแหลม รอบคอบ และมองเห็นโอกาสไว', ja: '機転と先見性に富み、好機を逃しません', ko: '기지와 통찰력이 뛰어나 기회를 빠르게 포착합니다', zh: '機敏睿智、洞察先機且擅長把握機會', vi: 'Nhanh trí, tinh tế và nắm bắt cơ hội rất nhanh', hi: 'चतुर, दूरदर्शी और अवसर पहचानने में निपुण', es: 'Ingenioso, perspicaz y veloz para detectar oportunidades', en: 'Resourceful, perceptive, and quick to spot opportunity.' },
    harmony: { th: 'มะโรง · วอก · ฉลู', ja: '辰・申・丑', ko: '용 · 원숭이 · 소', zh: '龍・猴・牛', vi: 'Thìn · Thân · Sửu', hi: 'ड्रैगन · वानर · वृषभ', es: 'Dragón · Mono · Buey', en: 'Dragon · Monkey · Ox' },
  },
  {
    index: 1,
    name: { th: 'ปีฉลู (วัว)', ja: '丑（うし）', ko: '소띠 (축)', zh: '屬牛（丑）', vi: 'Tuổi Sửu (Trâu)', hi: 'वृषभ वर्ष (Ox)', es: 'Buey', en: 'Ox' },
    trait: { th: 'มั่นคง ซื่อสัตย์ อดทน และสร้างฐานะได้ดี', ja: '誠実と粘り強さで確かな信頼を築きます', ko: '성실함과 꾸준함으로 단단한 신뢰를 쌓습니다', zh: '踏實勤勉、忠誠可靠、善於累積穩健基業', vi: 'Vững vàng, chăm chỉ, đáng tin và bền bỉ gây dựng', hi: 'मेहनती, विश्वसनीय, स्थिर और धैर्यवान', es: 'Firme, diligente, confiable y perseverante', en: 'Steadfast, diligent, trustworthy, and enduring.' },
    harmony: { th: 'ชวด · มะเส็ง · ระกา', ja: '子・巳・酉', ko: '쥐 · 뱀 · 닭', zh: '鼠・蛇・雞', vi: 'Tý · Tỵ · Dậu', hi: 'मूषक · सर्प · कुक्कुट', es: 'Rata · Serpiente · Gallo', en: 'Rat · Snake · Rooster' },
  },
  {
    index: 2,
    name: { th: 'ปีขาล (เสือ)', ja: '寅（とら）', ko: '호랑이띠 (인)', zh: '屬虎（寅）', vi: 'Tuổi Dần (Hổ)', hi: 'व्याघ्र वर्ष (Tiger)', es: 'Tigre', en: 'Tiger' },
    trait: { th: 'กล้าหาญ เปี่ยมพลัง และมีเสน่ห์แห่งผู้นำ', ja: '大胆な行動力と熱い志を秘めています', ko: '담대한 용기와 뜨거운 추진력을 지녔습니다', zh: '果敢有魄力、具感染力並堅守原則', vi: 'Can đảm, giàu khí chất và có sức hút lãnh đạo', hi: 'साहसी, प्रभावशाली, सिद्धांतवादी और निर्भीक', es: 'Valiente, magnético, íntegro y audaz', en: 'Brave, magnetic, principled, and bold.' },
    harmony: { th: 'มะเมีย · จอ · กุน', ja: '午・戌・亥', ko: '말 · 개 · 돼지', zh: '馬・狗・豬', vi: 'Ngọ · Tuất · Hợi', hi: 'अश्व · श्वान · वराह', es: 'Caballo · Perro · Jabalí', en: 'Horse · Dog · Boar' },
  },
  {
    index: 3,
    name: { th: 'ปีเถาะ (กระต่าย)', ja: '卯（うさぎ）', ko: '토끼띠 (묘)', zh: '屬兔（卯）', vi: 'Tuổi Mão (Mèo/Thỏ)', hi: 'शशक वर्ष (Rabbit)', es: 'Conejo', en: 'Rabbit' },
    trait: { th: 'นุ่มนวล มีรสนิยม ประนีประนอม และฉลาดในการวางตัว', ja: '優雅で穏やか、調和を生み出す才能があります', ko: '우아하고 온화하며 조화를 이끌어내는 재능이 있습니다', zh: '溫雅從容、擅長圓融協調且心思細密', vi: 'Nhã nhặn, khéo ứng xử, tinh tế và giàu thiện chí', hi: 'सौम्य, कूटनीतिक, सुरुचिपूर्ण और शांत बुद्धि', es: 'Refinado, diplomático, amable y astuto', en: 'Refined, diplomatic, gentle, and astute.' },
    harmony: { th: 'มะแม · กุน · จอ', ja: '未・亥・戌', ko: '양 · 돼지 · 개', zh: '羊・豬・狗', vi: 'Mùi · Hợi · Tuất', hi: 'मेष · वराह · श्वान', es: 'Cabra · Jabalí · Perro', en: 'Goat · Boar · Dog' },
  },
  {
    index: 4,
    name: { th: 'ปีมะโรง (มังกร/งูใหญ่)', ja: '辰（たつ）', ko: '용띠 (진)', zh: '屬龍（辰）', vi: 'Tuổi Thìn (Rồng)', hi: 'ड्रैगन वर्ष (Dragon)', es: 'Dragón', en: 'Dragon' },
    trait: { th: 'สง่างาม มีวิสัยทัศน์กว้างไกล และเต็มไปด้วยแรงบันดาลใจ', ja: '気高い志と創造力で周囲を導きます', ko: '큰 포부와 창조적 에너지로 주변을 이끕니다', zh: '志向高遠、自帶貴氣與強大創造魅力', vi: 'Uy nghi, tầm nhìn lớn, giàu cảm hứng và khí vận tốt', hi: 'दूरदर्शी, तेजस्वी, महत्वाकांक्षी और शुभ ऊर्जावान', es: 'Visionario, carismático, ambicioso y auspicioso', en: 'Visionary, charismatic, ambitious, and auspicious.' },
    harmony: { th: 'ชวด · วอก · ระกา', ja: '子・申・酉', ko: '쥐 · 원숭이 · 닭', zh: '鼠・猴・雞', vi: 'Tý · Thân · Dậu', hi: 'मूषक · वानर · कुक्कुट', es: 'Rata · Mono · Gallo', en: 'Rat · Monkey · Rooster' },
  },
  {
    index: 5,
    name: { th: 'ปีมะเส็ง (งูเล็ก)', ja: '巳（へび）', ko: '뱀띠 (사)', zh: '屬蛇（巳）', vi: 'Tuổi Tỵ (Rắn)', hi: 'सर्प वर्ष (Snake)', es: 'Serpiente', en: 'Snake' },
    trait: { th: 'สุขุม ลึกซึ้ง สัญชาตญาณแม่นยำ และมีสติปัญญาเฉียบคม', ja: '静かな洞察力と洗練された知恵を備えています', ko: '깊은 통찰력과 차분한 지혜를 갖추었습니다', zh: '沉靜深邃、直覺精準、思維縝密睿智', vi: 'Điềm tĩnh, sâu sắc, trực giác chuẩn và trí tuệ sắc bén', hi: 'गंभीर, सूक्ष्म अंतर्ज्ञान, शांत और ज्ञानी', es: 'Enigmático, intuitivo, sereno y sabio', en: 'Enigmatic, intuitive, composed, and wise.' },
    harmony: { th: 'ฉลู · ระกา · วอก', ja: '丑・酉・申', ko: '소 · 닭 · 원숭이', zh: '牛・雞・猴', vi: 'Sửu · Dậu · Thân', hi: 'वृषभ · कुक्कुट · वानर', es: 'Buey · Gallo · Mono', en: 'Ox · Rooster · Monkey' },
  },
  {
    index: 6,
    name: { th: 'ปีมะเมีย (ม้า)', ja: '午（うま）', ko: '말띠 (오)', zh: '屬馬（午）', vi: 'Tuổi Ngọ (Ngựa)', hi: 'अश्व वर्ष (Horse)', es: 'Caballo', en: 'Horse' },
    trait: { th: 'รักอิสระ กระฉับกระเฉง เปิดเผย และพร้อมเดินทางสู่สิ่งใหม่', ja: '自由を愛し、軽やかな行動力で世界を広げます', ko: '자유롭고 활기차며 새로운 길을 개척합니다', zh: '熱情灑脫、熱愛自由、行動俐落充滿朝氣', vi: 'Yêu tự do, năng động, cởi mở và sẵn sàng bứt phá', hi: 'ऊर्जावान, स्वतंत्र, मिलनसार और उत्साही', es: 'Espíritu libre, independiente, cálido y enérgico', en: 'Spirited, independent, warm, and energetic.' },
    harmony: { th: 'ขาล · จอ · มะแม', ja: '寅・戌・未', ko: '호랑이 · 개 · 양', zh: '虎・狗・羊', vi: 'Dần · Tuất · Mùi', hi: 'व्याघ्र · श्वान · मेष', es: 'Tigre · Perro · Cabra', en: 'Tiger · Dog · Goat' },
  },
  {
    index: 7,
    name: { th: 'ปีมะแม (แพะ)', ja: '未（ひつじ）', ko: '양띠 (미)', zh: '屬羊（未）', vi: 'Tuổi Mùi (Dê)', hi: 'अजा वर्ष (Goat)', es: 'Cabra', en: 'Goat' },
    trait: { th: 'อ่อนโยน สร้างสรรค์ มีเมตตา และเห็นคุณค่าของความงาม', ja: '優しさと芸術的感性で人々を癒やします', ko: '따뜻한 배려와 예술적 감각으로 위로를 줍니다', zh: '溫柔仁慈、富有藝術美感與療癒人心之力', vi: 'Hiền hòa, giàu sáng tạo, nhân ái và tinh tế', hi: 'रचनात्मक, दयालु, शांतिप्रिय और कलात्मक', es: 'Creativo, compasivo, pacífico y artístico', en: 'Creative, compassionate, peaceful, and artistic.' },
    harmony: { th: 'เถาะ · กุน · มะเมีย', ja: '卯・亥・午', ko: '토끼 · 돼지 · 말', zh: '兔・豬・馬', vi: 'Mão · Hợi · Ngọ', hi: 'शशक · वराह · अश्व', es: 'Conejo · Jabalí · Caballo', en: 'Rabbit · Boar · Horse' },
  },
  {
    index: 8,
    name: { th: 'ปีวอก (ลิง)', ja: '申（さる）', ko: '원숭이띠 (신)', zh: '屬猴（申）', vi: 'Tuổi Thân (Khỉ)', hi: 'वानर वर्ष (Monkey)', es: 'Mono', en: 'Monkey' },
    trait: { th: 'สร้างสรรค์ แก้ปัญหาเก่ง อารมณ์ดี และเรียนรู้ไว', ja: '柔軟な発想とユーモアで難題を軽やかに解決します', ko: '유연한 발상과 재치로 어려운 문제를 풀어냅니다', zh: '聰穎風趣、應變力強，總能巧解難題', vi: 'Sáng tạo, ứng biến giỏi, vui vẻ và học hỏi rất nhanh', hi: 'बुद्धिमान, विनोदी, चपल और समस्या-समाधान में कुशल', es: 'Inventivo, ingenioso, ágil y curioso', en: 'Inventive, witty, agile, and curious.' },
    harmony: { th: 'ชวด · มะโรง · มะเส็ง', ja: '子・辰・巳', ko: '쥐 · 용 · 뱀', zh: '鼠・龍・蛇', vi: 'Tý · Thìn · Tỵ', hi: 'मूषक · ड्रैगन · सर्प', es: 'Rata · Dragón · Serpiente', en: 'Rat · Dragon · Snake' },
  },
  {
    index: 9,
    name: { th: 'ปีระกา (ไก่)', ja: '酉（とり）', ko: '닭띠 (유)', zh: '屬雞（酉）', vi: 'Tuổi Dậu (Gà)', hi: 'कुक्कुट वर्ष (Rooster)', es: 'Gallo', en: 'Rooster' },
    trait: { th: 'ละเอียดรอบคอบ ตรงเวลา ซื่อตรง และมีมาตรฐานสูง', ja: '丁寧な観察眼と誠実な実務力を持ちます', ko: '꼼꼼한 관찰력과 정확한 실행력을 발휘합니다', zh: '細心精準、守時坦誠，追求卓越品質', vi: 'Tỉ mỉ, đúng giờ, ngay thẳng và tiêu chuẩn cao', hi: 'सतर्क, समयनिष्ठ, स्पष्टवादी और सुव्यवस्थित', es: 'Observador, puntual, franco y meticuloso', en: 'Observant, punctual, candid, and meticulous.' },
    harmony: { th: 'ฉลู · มะเส็ง · มะโรง', ja: '丑・巳・辰', ko: '소 · 뱀 · 용', zh: '牛・蛇・龍', vi: 'Sửu · Tỵ · Thìn', hi: 'वृषभ · सर्प · ड्रैगन', es: 'Buey · Serpiente · Dragón', en: 'Ox · Snake · Dragon' },
  },
  {
    index: 10,
    name: { th: 'ปีจอ (สุนัข)', ja: '戌（いぬ）', ko: '개띠 (술)', zh: '屬狗（戌）', vi: 'Tuổi Tuất (Chó)', hi: 'श्वान वर्ष (Dog)', es: 'Perro', en: 'Dog' },
    trait: { th: 'ซื่อสัตย์ รักความถูกต้อง จริงใจ และปกป้องคนที่รัก', ja: '揺るがぬ忠誠心と正義感で深い信頼を得ます', ko: '변치 않는 신의와 정의감으로 두터운 신뢰를 얻습니다', zh: '忠厚正直、重情重義，永遠守護身邊所愛', vi: 'Trung thành, chính trực, chân thành và bảo vệ người thân', hi: 'निष्ठावान, ईमानदार, रक्षक और न्यायप्रिय', es: 'Leal, honesto, protector y de principios firmes', en: 'Loyal, honest, protective, and principled.' },
    harmony: { th: 'ขาล · มะเมีย · เถาะ', ja: '寅・午・卯', ko: '호랑이 · 말 · 토끼', zh: '虎・馬・兔', vi: 'Dần · Ngọ · Mão', hi: 'व्याघ्र · अश्व · शशक', es: 'Tigre · Caballo · Conejo', en: 'Tiger · Horse · Rabbit' },
  },
  {
    index: 11,
    name: { th: 'ปีกุน (หมูป่ามงคล)', ja: '亥（いのしし）', ko: '돼지띠 (해·멧돼지)', zh: '屬豬（亥・野豬）', vi: 'Tuổi Hợi (Lợn Rừng)', hi: 'वराह वर्ष (Boar)', es: 'Jabalí', en: 'Boar' },
    trait: { th: 'ใจกว้าง อุดมสมบูรณ์ จริงใจ และมีโชคเรื่องมิตรภาพ', ja: 'おおらかな包容力と豊かな福運に恵まれています', ko: '너그러운 포용력과 풍요로운 복운을 타고났습니다', zh: '寬厚大度、福氣深厚、待人真誠且人緣佳', vi: 'Rộng lượng, chân tình, phú quý và có duyên bạn bè', hi: 'उदार, सच्चा, समृद्ध और स्नेही हृदय', es: 'Generoso, sincero, abundante y de gran corazón', en: 'Generous, sincere, abundant, and warm-hearted.' },
    harmony: { th: 'เถาะ · มะแม · ขาล', ja: '卯・未・寅', ko: '토끼 · 양 · 호랑이', zh: '兔・羊・虎', vi: 'Mão · Mùi · Dần', hi: 'शशक · अजा · व्याघ्र', es: 'Conejo · Cabra · Tigre', en: 'Rabbit · Goat · Tiger' },
  },
];

export const FIVE_ELEMENTS: LocalizedText[] = [
  { th: 'ธาตุโลหะ (ทอง)', ja: '金（メタル）', ko: '금 (金)', zh: '五行屬金', vi: 'Mệnh Kim', hi: 'धातु तत्व (Metal)', es: 'Metal', en: 'Metal' },
  { th: 'ธาตุน้ำ', ja: '水（ウォーター）', ko: '수 (水)', zh: '五行屬水', vi: 'Mệnh Thủy', hi: 'जल तत्व (Water)', es: 'Agua', en: 'Water' },
  { th: 'ธาตุไม้', ja: '木（ウッド）', ko: '목 (木)', zh: '五行屬木', vi: 'Mệnh Mộc', hi: 'काष्ठ तत्व (Wood)', es: 'Madera', en: 'Wood' },
  { th: 'ธาตุไฟ', ja: '火（ファイア）', ko: '화 (火)', zh: '五行屬火', vi: 'Mệnh Hỏa', hi: 'अग्नि तत्व (Fire)', es: 'Fuego', en: 'Fire' },
  { th: 'ธาตุดิน', ja: '土（アース）', ko: '토 (土)', zh: '五行屬土', vi: 'Mệnh Thổ', hi: 'पृथ्वी तत्व (Earth)', es: 'Tierra', en: 'Earth' },
];

export const WESTERN_SIGNS: WesternSignInfo[] = [
  {
    id: 'aries',
    symbol: '♈',
    dateRange: 'Mar 21 – Apr 19',
    element: { th: 'ธาตุไฟ', ja: '火', ko: '불', zh: '火象', vi: 'Lửa', hi: 'अग्नि', es: 'Fuego', en: 'Fire' },
    name: { th: 'ราศีเมษ', ja: '牡羊座', ko: '양자리', zh: '牡羊座', vi: 'Bạch Dương', hi: 'मेष राशि', es: 'Aries', en: 'Aries' },
    love: { th: 'ความจริงใจและคำพูดตรงไปตรงมาเปิดใจอีกฝ่ายได้ดี', ja: '率直で温かい言葉が相手の心を開きます', ko: '솔직하고 따뜻한 표현이 상대의 마음을 엽니다', zh: '真誠直率的暖意最能敲開對方心門', vi: 'Sự chân thành và cởi mở giúp gắn kết nhanh hơn', hi: 'सीधी और आत्मीय बातचीत रिश्तों में मिठास लाएगी', es: 'La calidez directa abre puertas en el amor', en: 'Direct warmth opens doors in relationships.' },
    work: { th: 'จังหวะเหมาะแก่การบุกเบิกและปิดงานค้างให้จบ', ja: '新しい挑戦と未完了タスクの突破に最適', ko: '새로운 도전과 밀린 과제를 돌파하기 좋은 흐름', zh: '極適合開創新局並一口氣清理積壓事項', vi: 'Thuận lợi khởi đầu mới và giải quyết việc tồn đọng', hi: 'नई पहल और अधूरे कार्य पूरे करने का उत्तम समय', es: 'El impulso favorece comienzos valientes y cerrar pendientes', en: 'Momentum favors bold starts and clearing backlogs.' },
    fortune: { th: 'รายได้เสริมมาจากความกล้าเสนอตัว', ja: '積極的な提案から副収入の兆し', ko: '적극적인 제안에서 뜻밖의 수익 기회가 옵니다', zh: '主動出擊與提案容易開啟額外財源', vi: 'Sự chủ động mang tới cơ hội thu nhập mới', hi: 'सक्रिय पहल से आय के नए अवसर खुलेंगे', es: 'Tu iniciativa desbloquea nuevas vías de ingreso', en: 'Initiative unlocks fresh income possibilities.' },
    advice: { th: 'เริ่มก้าวแรกวันนี้ อย่ารอให้ทุกอย่างสมบูรณ์แบบร้อยเปอร์เซ็นต์', ja: '完璧を待たず最初の一歩を踏み出して', ko: '완벽을 기다리지 말고 오늘 첫걸음을 내디디세요', zh: '不必等到完美，今天先踏出俐落的第一步', vi: 'Hãy bước bước đầu tiên hôm nay, đừng chờ hoàn hảo', hi: 'पूर्णता की प्रतीक्षा किए बिना आज पहला कदम बढ़ाएँ', es: 'Da el primer paso limpio antes de esperar perfección', en: 'Take the first clean step before perfection arrives.' },
  },
  {
    id: 'taurus',
    symbol: '♉',
    dateRange: 'Apr 20 – May 20',
    element: { th: 'ธาตุดิน', ja: '地', ko: '흙', zh: '土象', vi: 'Đất', hi: 'पृथ्वी', es: 'Tierra', en: 'Earth' },
    name: { th: 'ราศีพฤษภ', ja: '牡牛座', ko: '황소자리', zh: '金牛座', vi: 'Kim Ngưu', hi: 'वृषभ राशि', es: 'Tauro', en: 'Taurus' },
    love: { th: 'ความสม่ำเสมอและการดูแลเล็กๆ น้อยๆ สร้างความอบอุ่นลึกซึ้ง', ja: '穏やかな気遣いが確かな安心感を育てます', ko: '꾸준한 배려가 깊은 신뢰와 온기를 만듭니다', zh: '細水長流的陪伴最能累積深厚安全感', vi: 'Sự chăm sóc đều đặn tạo nên niềm tin ấm áp', hi: 'निरंतर स्नेह और देखभाल से विश्वास गहरा होगा', es: 'El cuidado constante profundiza la confianza y el cariño', en: 'Steady care deepens trust and quiet affection.' },
    work: { th: 'คุณภาพงานที่ประณีตจะทำให้ผู้ใหญ่ไว้วางใจ', ja: '丁寧な仕上げが確かな評価につながります', ko: '꼼꼼한 완성도가 확실한 평가로 이어집니다', zh: '紮實細緻的品質為你贏得長官長久信賴', vi: 'Chất lượng chỉn chu giúp bạn ghi điểm bền vững', hi: 'कार्य की उत्कृष्ट गुणवत्ता वरिष्ठों का भरोसा जीतेगी', es: 'Tu buen oficio gana respeto duradero', en: 'Craftsmanship earns lasting respect from decision-makers.' },
    fortune: { th: 'เหมาะกับการออมและจัดระเบียบสินทรัพย์ระยะยาว', ja: '堅実な資産整理と長期運用に吉', ko: '안정적인 저축과 장기 재무 정리에 길합니다', zh: '利於儲蓄與穩健配置長期資產', vi: 'Thuận lợi tích lũy và sắp xếp tài chính dài hạn', hi: 'बचत और दीर्घकालिक निवेश योजना के लिए शुभ समय', es: 'Favorable para ahorrar y consolidar valor duradero', en: 'Favorable for saving and durable value investments.' },
    advice: { th: 'รักษาจังหวะที่มั่นคงของคุณ อย่าเร่งตามความวุ่นวายของคนอื่น', ja: '自分の落ち着いたペースを守ることが最善です', ko: '주변 속도에 흔들리지 말고 나만의 리듬을 지키세요', zh: '穩住自己的步調，不必隨外界喧囂而慌張', vi: 'Giữ vững nhịp đi của riêng mình, đừng vội theo người khác', hi: 'अपनी स्थिर गति बनाए रखें; जल्दबाज़ी से बचें', es: 'Sostén tu ritmo firme; la prisa no te favorece', en: 'Hold your grounded pace; haste does not serve you.' },
  },
  {
    id: 'gemini',
    symbol: '♊',
    dateRange: 'May 21 – Jun 20',
    element: { th: 'ธาตุลม', ja: '風', ko: '바람', zh: '風象', vi: 'Khí', hi: 'वायु', es: 'Aire', en: 'Air' },
    name: { th: 'ราศีเมถุน', ja: '双子座', ko: '쌍둥이자리', zh: '雙子座', vi: 'Song Tử', hi: 'मिथुन राशि', es: 'Géminis', en: 'Gemini' },
    love: { th: 'บทสนทนาที่สดใหม่และอารมณ์ขันช่วยเติมไฟความสัมพันธ์', ja: '軽やかな会話と好奇心が距離を縮めます', ko: '유쾌한 대화와 새로운 화제가 거리를 좁힙니다', zh: '輕鬆幽默的對話能迅速拉近彼此距離', vi: 'Những cuộc trò chuyện tươi mới hâm nóng tình cảm', hi: 'हल्की-फुल्की बातचीत और हास्य से नज़दीकियाँ बढ़ेंगी', es: 'El diálogo chispeante y la curiosidad reavivan el vínculo', en: 'Playful dialogue and shared curiosity rekindle closeness.' },
    work: { th: 'ไอเดียเชื่อมต่อข้ามสายงานสร้างความโดดเด่น', ja: '異なる分野をつなぐ発想が光ります', ko: '서로 다른 아이디어를 연결하는 감각이 돋보입니다', zh: '跨領域的創意串聯讓你脫穎而出', vi: 'Kết nối ý tưởng đa chiều tạo giải pháp nổi bật', hi: 'दो विचारों को जोड़ने से अनोखा समाधान मिलेगा', es: 'Conectar dos ideas distintas produce una gran solución', en: 'Bridging two ideas yields a standout solution.' },
    fortune: { th: 'มีเกณฑ์ได้ข่าวดีทางการเงินจากการติดต่อสื่อสาร', ja: '情報交換や人脈から金運のヒントが届きます', ko: '인맥과 정보 교류 속에서 금전 힌트를 얻습니다', zh: '交流與人脈中暗藏及時的財運線索', vi: 'Trò chuyện và kết nối mang đến gợi ý tài chính kịp thời', hi: 'संपर्कों व संवाद से धन लाभ का अच्छा संकेत मिल सकता है', es: 'Una conversación trae una pista financiera oportuna', en: 'Conversations carry a timely financial clue.' },
    advice: { th: 'เลือก 2 เรื่องสำคัญที่สุดแล้วทำให้จบก่อนแตกแขนงเพิ่ม', ja: '大切な2つに絞って仕上げると充実します', ko: '가장 중요한 두 가지에 집중해 마무리하세요', zh: '先聚焦完成最重要的兩件事，再開啟新計畫', vi: 'Hoàn tất 2 việc quan trọng nhất trước khi mở thêm nhánh mới', hi: 'नए काम शुरू करने से पहले दो मुख्य कार्य पूरे करें', es: 'Enfócate en dos metas clave antes de abrir nuevos frentes', en: 'Focus on two high-impact threads before opening new ones.' },
  },
  {
    id: 'cancer',
    symbol: '♋',
    dateRange: 'Jun 21 – Jul 22',
    element: { th: 'ธาตุน้ำ', ja: '水', ko: '물', zh: '水象', vi: 'Nước', hi: 'जल', es: 'Agua', en: 'Water' },
    name: { th: 'ราศีกรกฎ', ja: '蟹座', ko: '게자리', zh: '巨蟹座', vi: 'Cự Giải', hi: 'कर्क राशि', es: 'Cáncer', en: 'Cancer' },
    love: { th: 'ความเข้าใจและพื้นที่ปลอดภัยทำให้ความสัมพันธ์มั่นคง', ja: '安心できる居場所づくりが深い絆を生みます', ko: '마음을 놓을 수 있는 온기가 인연을 단단히 합니다', zh: '溫暖安心的傾聽讓親密關係更加堅固', vi: 'Sự thấu hiểu tạo nên chốn bình yên bền chặt', hi: 'भावनात्मक सुरक्षा और अपनापन रिश्तों को मजबूत करेगा', es: 'El refugio emocional fortalece tus lazos más cercanos', en: 'Emotional sanctuary strengthens your closest bonds.' },
    work: { th: 'สัญชาตญาณในการอ่านคนช่วยให้ทีมร่วมมือกันได้ดี', ja: '人の気持ちを汲む力がチームをまとめます', ko: '사람의 마음을 읽는 감각이 협업에 힘을 줍니다', zh: '細膩同理心悄然化解團隊摩擦', vi: 'Sự đồng cảm của bạn hóa giải nhẹ nhàng mâu thuẫn công việc', hi: 'आपकी संवेदनशीलता टीम में सामंजस्य लाएगी', es: 'Tu empatía disuelve tensiones silenciosas en el trabajo', en: 'Your empathy dissolves quiet friction at work.' },
    fortune: { th: 'โชคลาภเกี่ยวกับบ้าน ครอบครัว หรือของใช้จำเป็น', ja: '住まいや家族に関する嬉しい実りあり', ko: '가정이나 주거와 관련된 기분 좋은 소식이 있습니다', zh: '家庭、居家與生活安穩方面迎來好消息', vi: 'May mắn xoay quanh gia đình, nhà cửa và sự đủ đầy', hi: 'घर, परिवार और सुख-सुविधाओं से जुड़ा शुभ योग है', es: 'Las bendiciones giran en torno al hogar y la familia', en: 'Blessings center around home, family, and comfort.' },
    advice: { th: 'ดูแลใจตัวเองให้เต็มก่อนแบ่งพลังให้ผู้อื่น', ja: 'まず自分の心を温かく満たしてあげましょう', ko: '타인을 돌보기 전 자신의 마음부터 채우세요', zh: '先溫柔填滿自己的心靈水井，再照顧大家', vi: 'Hãy chăm sóc bình an của mình trước khi cho đi cho mọi người', hi: 'दूसरों की सेवा से पहले स्वयं के मन को भी विश्राम दें', es: 'Llena primero tu propia fuente antes de volcarte en todos', en: 'Refill your own well before pouring for everyone else.' },
  },
  {
    id: 'leo',
    symbol: '♌',
    dateRange: 'Jul 23 – Aug 22',
    element: { th: 'ธาตุไฟ', ja: '火', ko: '불', zh: '火象', vi: 'Lửa', hi: 'अग्नि', es: 'Fuego', en: 'Fire' },
    name: { th: 'ราศีสิงห์', ja: '獅子座', ko: '사자자리', zh: '獅子座', vi: 'Sư Tử', hi: 'सिंह राशि', es: 'Leo', en: 'Leo' },
    love: { th: 'ความอบอุ่นและคำชื่นชมจากใจจริงสร้างเสน่ห์ดึงดูด', ja: '心からの称賛と明るさが魅力を高めます', ko: '진심 어린 칭찬과 당당함이 매력을 높입니다', zh: '真誠讚美與燦爛熱情自然吸引傾心目光', vi: 'Sự ấm áp và lời khen chân thành tạo sức hút mạnh mẽ', hi: 'सच्ची सराहना और उदार उपस्थिति से प्रेम गहरा होगा', es: 'Los elogios sinceros y tu presencia cálida despiertan devoción', en: 'Generous praise and radiant presence draw devotion.' },
    work: { th: 'ถึงเวลานำเสนอผลงานให้คนเห็นคุณค่าอย่างสง่างาม', ja: '堂々と成果を見せることで道が拓けます', ko: '성과를 당당히 보여줄수록 더 큰 기회가 열립니다', zh: '大方展示你的創意成果，舞台已為你備好', vi: 'Đã đến lúc tự tin thể hiện thành quả sáng tạo của bạn', hi: 'अपनी प्रतिभा और कार्य को आत्मविश्वास से सामने रखें', es: 'Da un paso visible; tu trabajo creativo merece el escenario', en: 'Step forward visibly; your creative work deserves the stage.' },
    fortune: { th: 'รายได้ดีขึ้นตามชื่อเสียงและความน่าเชื่อถือ', ja: '信用と実績が豊かな実りを呼びます', ko: '평판과 신뢰가 자연스럽게 재물로 이어집니다', zh: '好口碑與專業光芒帶動穩健收穫', vi: 'Uy tín và dấu ấn cá nhân mang lại phần thưởng xứng đáng', hi: 'प्रतिष्ठा और सृजनात्मकता से स्थिर लाभ मिलेगा', es: 'Tu reputación y talento creativo atraen recompensa firme', en: 'Reputation and creative flair attract steady reward.' },
    advice: { th: 'เปล่งประกายด้วยความอบอุ่นและเปิดใจรับฟังควบคู่กัน', ja: '輝きと謙虚な傾聴が最高の運気を運びます', ko: '빛나는 자신감에 경청을 더하면 완벽해집니다', zh: '以溫暖領航，同時敞開心胸傾聽', vi: 'Tỏa sáng bằng sự ấm áp kết hợp với lắng nghe chân thành', hi: 'उत्साहपूर्ण नेतृत्व के साथ विनम्र श्रवण को भी जोड़ें', es: 'Lidera con calidez y escucha generosa', en: 'Lead with warmth and generous listening.' },
  },
  {
    id: 'virgo',
    symbol: '♍',
    dateRange: 'Aug 23 – Sep 22',
    element: { th: 'ธาตุดิน', ja: '地', ko: '흙', zh: '土象', vi: 'Đất', hi: 'पृथ्वी', es: 'Tierra', en: 'Earth' },
    name: { th: 'ราศีกันย์', ja: '乙女座', ko: '처녀자리', zh: '處女座', vi: 'Xử Nữ', hi: 'कन्या राशि', es: 'Virgo', en: 'Virgo' },
    love: { th: 'การใส่ใจรายละเอียดเล็กๆ แสดงความรักได้ชัดกว่าคำพูดยาวๆ', ja: 'さりげない気配りが何よりの愛情表現になります', ko: '세심한 배려가 긴 말보다 큰 진심을 전합니다', zh: '體貼的小舉動比長篇大論更直擊人心', vi: 'Quan tâm từng chi tiết nhỏ nói lên tình yêu sâu sắc nhất', hi: 'छोटी-छोटी संवेदनशील देखभाल प्रेम को गहरा करती है', es: 'Los pequeños gestos atentos hablan más que mil palabras', en: 'Thoughtful small gestures speak volumes in love.' },
    work: { th: 'การจัดระบบและตรวจสอบรายละเอียดช่วยป้องกันข้อผิดพลาดใหญ่', ja: '整理整頓と緻密な確認が大きな成果を支えます', ko: '체계적인 정리와 점검이 큰 성과를 지켜냅니다', zh: '理清細節與流程讓效率事半功倍', vi: 'Sắp xếp gọn gàng chi tiết giúp công việc trơn tru vượt trội', hi: 'बारीकियों पर ध्यान देने से कार्यक्षमता सहज बढ़ेगी', es: 'Pulir los detalles desbloquea una eficiencia sin esfuerzo', en: 'Refining the details unlocks effortless efficiency.' },
    fortune: { th: 'การตัดรายจ่ายจุกจิกช่วยให้เงินเหลือเก็บเกินคาด', ja: '小さな見直しが確かなゆとりを生みます', ko: '작은 지출 점검이 예상 밖의 여유를 만듭니다', zh: '整理零碎開銷讓財務餘裕顯著提升', vi: 'Cắt gọn chi tiêu lặt vặt giúp khoản dự phòng dày lên rõ rệt', hi: 'छोटे अनावश्यक खर्च कम करने से बचत सुदृढ़ होगी', es: 'Podar fugas pequeñas fortalece tu reserva financiera', en: 'Pruning minor leaks strengthens your financial reserve.' },
    advice: { th: 'เมตตาต่อตัวเองเท่าที่คุณตั้งมาตรฐานให้ชีวิต', ja: '自分への優しさを忘れずに整えていきましょう', ko: '스스로에게도 타인만큼 부드러운 기준을 허락하세요', zh: '給自己多一份寬容，如同你對作品的用心', vi: 'Hãy dịu dàng với chính mình như cách bạn chăm chút cho mọi việc', hi: 'स्वयं के प्रति वही करुणा रखें जो आप अपने कर्म में रखते हैं', es: 'Date a ti mismo la misma gracia que dedicas a tu oficio', en: 'Offer yourself the same grace you give your craft.' },
  },
  {
    id: 'libra',
    symbol: '♎',
    dateRange: 'Sep 23 – Oct 22',
    element: { th: 'ธาตุลม', ja: '風', ko: '바람', zh: '風象', vi: 'Khí', hi: 'वायु', es: 'Aire', en: 'Air' },
    name: { th: 'ราศีตุลย์', ja: '天秤座', ko: '천칭자리', zh: '天秤座', vi: 'Thiên Bình', hi: 'तुला राशि', es: 'Libra', en: 'Libra' },
    love: { th: 'ความสมดุลระหว่างการให้และการรับทำให้หัวใจเบาสบาย', ja: '心地よい距離感と対話が愛を美しく整えます', ko: '주고받는 균형이 관계에 우아한 평안을 줍니다', zh: '雙向體貼與平衡互動為感情帶來輕盈和諧', vi: 'Sự cân bằng cho – nhận mang lại bình yên cho trái tim', hi: 'आपसी संतुलन और सम्मान से प्रेम जीवन सुखद रहेगा', es: 'La gracia recíproca trae armonía al corazón', en: 'Reciprocal grace brings harmony to the heart.' },
    work: { th: 'ความร่วมมือและพันธมิตรใหม่เปิดประตูสู่โอกาสที่ดีกว่า', ja: '良きパートナーとの協業が飛躍の鍵に', ko: '좋은 파트너와의 협업이 한 단계 도약을 이끕니다', zh: '志同道合的合作夥伴助你事半功倍', vi: 'Hợp tác cân bằng mở ra kết quả vượt xa làm một mình', hi: 'अच्छी साझेदारी अकेले प्रयास से कहीं बड़ा फल देगी', es: 'Las alianzas equilibradas logran más que el esfuerzo solitario', en: 'Balanced alliances achieve more than solo effort.' },
    fortune: { th: 'มีเกณฑ์ได้ข้อตกลงที่เป็นธรรมและคุ้มค่า', ja: '公平で納得のいく条件が整いやすい時', ko: '공정하고 유리한 조건의 합의가 성사되기 좋습니다', zh: '容易促成公平雙贏的協議與美學商機', vi: 'Dễ đạt thỏa thuận công bằng và xứng đáng', hi: 'न्यायसंगत समझौतों व रचनात्मक कार्यों में लाभ होगा', es: 'Prosperan los acuerdos justos y proyectos estéticos', en: 'Fair agreements and aesthetic ventures prosper.' },
    advice: { th: 'ตัดสินใจด้วยใจสงบ แทนที่จะพยายามทำให้ทุกคนพอใจพร้อมกัน', ja: '全員を喜ばせるより、自分の調和を選んで', ko: '모두를 맞추려 하기보다 자신의 균형을 선택하세요', zh: '先忠於內心的平衡，而不必討好所有人', vi: 'Chọn sự sáng rõ của riêng bạn thay vì cố làm hài lòng tất cả', hi: 'सभी को प्रसन्न करने के बजाय अपने शांत केंद्र का चुनाव करें', es: 'Elige tu centro claro en lugar de complacer a todos', en: 'Choose your clear center instead of pleasing every side.' },
  },
  {
    id: 'scorpio',
    symbol: '♏',
    dateRange: 'Oct 23 – Nov 21',
    element: { th: 'ธาตุน้ำ', ja: '水', ko: '물', zh: '水象', vi: 'Nước', hi: 'जल', es: 'Agua', en: 'Water' },
    name: { th: 'ราศีพิจิก', ja: '蠍座', ko: '전갈자리', zh: '天蠍座', vi: 'Bọ Cạp', hi: 'वृश्चिक राशि', es: 'Escorpio', en: 'Scorpio' },
    love: { th: 'ความลึกซึ้งและความซื่อสัตย์ช่วยเปลี่ยนความสัมพันธ์ให้แน่นแฟ้น', ja: '深い信頼と本音の対話が絆を強くします', ko: '깊은 진심과 신뢰가 인연을 한층 단단히 합니다', zh: '坦誠深度的對話將關係昇華為長久忠誠', vi: 'Sự chân thành sâu sắc biến gắn kết trở nên bền chặt', hi: 'गहरी ईमानदारी और निष्ठा रिश्तों को अटूट बनाएगी', es: 'La profundidad honesta transforma lazos en lealtad firme', en: 'Honest depth transforms surface ties into loyalty.' },
    work: { th: 'สมาธิอันแน่วแน่ช่วยไขปมยากที่คนอื่นมองข้าม', ja: '鋭い集中力が隠れた課題を見抜きます', ko: '강한 집중력이 남들이 놓친 핵심을 꿰뚫습니다', zh: '深度專注助你發現他人忽略的關鍵突破點', vi: 'Sự tập trung sâu giúp bạn gỡ nút thắt người khác bỏ lỡ', hi: 'शांत एकाग्रता से छिपी हुई कुंजी और समाधान मिल जाएगा', es: 'La investigación serena descubre la clave oculta del avance', en: 'Quiet research uncovers the hidden key to progress.' },
    fortune: { th: 'เหมาะกับการวางแผนกลยุทธ์การเงินและการปิดหนี้เก่า', ja: '戦略的な資金計画や整理に追い風', ko: '전략적인 재무 재정비와 장기 안목에 유리합니다', zh: '利於盤整財務結構與佈局長期實力', vi: 'Thuận lợi tái cơ cấu tài chính và tích lũy chiến lược', hi: 'वित्तीय पुनर्गठन और दीर्घकालिक रणनीति के लिए शुभ दिन', es: 'La consolidación estratégica fortalece tu riqueza a futuro', en: 'Strategic consolidation strengthens long-term wealth.' },
    advice: { th: 'ปล่อยวางความกังวลเก่าเพื่อให้พื้นที่แก่การเริ่มต้นใหม่', ja: '古い執着を手放すと再生の風が吹きます', ko: '오래된 집착을 내려놓으면 새로운 전환점이 열립니다', zh: '放下過時的執念，新生的力量才能順利萌芽', vi: 'Buông bớt gánh nặng cũ để khởi đầu mới bén rễ', hi: 'पुराने बोझ को छोड़ें ताकि नए आरंभ की जड़ें मजबूत हों', es: 'Suelta cargas viejas para que la renovación eche raíces', en: 'Release outdated weight so renewal can take root.' },
  },
  {
    id: 'sagittarius',
    symbol: '♐',
    dateRange: 'Nov 22 – Dec 21',
    element: { th: 'ธาตุไฟ', ja: '火', ko: '불', zh: '火象', vi: 'Lửa', hi: 'अग्नि', es: 'Fuego', en: 'Fire' },
    name: { th: 'ราศีธนู', ja: '射手座', ko: '사수자리', zh: '射手座', vi: 'Nhân Mã', hi: 'धनु राशि', es: 'Sagitario', en: 'Sagittarius' },
    love: { th: 'การแบ่งปันประสบการณ์ใหม่และการเดินทางสร้างความสุขร่วมกัน', ja: '新しい体験の共有が愛を生き生きとさせます', ko: '함께 새로운 경험을 나눌수록 애정이 깊어집니다', zh: '一起探索新體驗讓感情充滿光彩與樂觀', vi: 'Cùng nhau khám phá điều mới giữ tình yêu luôn rạng rỡ', hi: 'नए अनुभव साझा करने से रिश्तों में ताज़गी व उत्साह रहेगा', es: 'Explorar juntos mantiene el amor vivo y optimista', en: 'Shared exploration keeps love vivid and optimistic.' },
    work: { th: 'โอกาสจากต่างแดน การเรียนรู้ หรือโปรเจกต์วิสัยทัศน์กว้างกำลังมา', ja: '遠方や学び、広い視野の案件に吉報あり', ko: '해외·교육·확장성 있는 프로젝트에서 길보가 옵니다', zh: '海外交流、進修或遠見型專案迎來拓展良機', vi: 'Cơ hội học hỏi, quốc tế hoặc dự án tầm nhìn rộng mở ra', hi: 'उच्च शिक्षा, दूरस्थ अवसर या विस्तार परियोजनाओं में उन्नति होगी', es: 'Se expanden caminos internacionales, de estudio o publicación', en: 'International, publishing, or learning paths expand.' },
    fortune: { th: 'โชคดีมาจากการเปิดรับมุมมองใหม่และการไม่ปิดกั้นโอกาส', ja: '柔軟な挑戦心が思わぬ幸運を運びます', ko: '열린 시야와 도전 정신이 의외의 복을 부릅니다', zh: '開放的好奇心容易為你吸引驚喜幸運', vi: 'Tư duy cởi mở thu hút những cơ duyên may mắn bất ngờ', hi: 'खुला दृष्टिकोण और जिज्ञासा आकस्मिक सौभाग्य लाएगी', es: 'La curiosidad y mente abierta atraen golpes de suerte', en: 'Curiosity and broad horizons attract lucky breaks.' },
    advice: { th: 'มองภาพใหญ่ให้ชัด แล้วจับคู่กับแผนลงมือทำที่เรียบง่าย', ja: '大きな理想に小さな実行計画を添えて', ko: '큰 비전에 실천 가능한 작은 약속을 더하세요', zh: '把宏大願景配上一件今天做得到的小行動', vi: 'Kết hợp tầm nhìn lớn với một bước hành động cụ thể mỗi ngày', hi: 'अपने बड़े लक्ष्य को आज के एक सरल ठोस कदम से जोड़ें', es: 'Ancla tu gran horizonte con un paso diario concreto', en: 'Anchor your big horizon with one concrete daily step.' },
  },
  {
    id: 'capricorn',
    symbol: '♑',
    dateRange: 'Dec 22 – Jan 19',
    element: { th: 'ธาตุดิน', ja: '地', ko: '흙', zh: '土象', vi: 'Đất', hi: 'पृथ्वी', es: 'Tierra', en: 'Earth' },
    name: { th: 'ราศีมังกร', ja: '山羊座', ko: '염소자리', zh: '摩羯座', vi: 'Ma Kết', hi: 'मकर राशि', es: 'Capricornio', en: 'Capricorn' },
    love: { th: 'ความมั่นคงและการรักษาคำสัญญาคือเสน่ห์ที่ยั่งยืนของคุณ', ja: '誠実な約束と頼もしさが深い信頼を築きます', ko: '변치 않는 책임감과 신뢰가 가장 큰 매력입니다', zh: '可靠與長情是你最深厚的魅力所在', vi: 'Sự đáng tin cậy và chung thủy tạo nên sức hút lâu bền', hi: 'विश्वसनीयता और सच्चा समर्पण स्थायी प्रेम का आधार हैं', es: 'Tu confiabilidad y entrega silenciosa construyen amor duradero', en: 'Reliability and quiet devotion build enduring love.' },
    work: { th: 'ความรับผิดชอบและวินัยพาคุณก้าวสู่บทบาทที่สำคัญขึ้น', ja: '着実な実力が次のステージへの扉を開きます', ko: '성실한 실력이 더 중요한 역할로 당신을 이끕니다', zh: '穩健自律為你贏得更具份量的專業地位', vi: 'Kỷ luật và trách nhiệm đưa bạn lên vị thế vững chắc hơn', hi: 'अनुशासित कार्यशैली आपको उच्च सम्मान व उत्तरदायित्व दिलाएगी', es: 'Tu ejecución disciplinada gana autoridad duradera', en: 'Disciplined execution earns lasting authority.' },
    fortune: { th: 'ผลตอบแทนจากความขยันระยะยาวเริ่มงอกเงย', ja: '長期の積み上げが確かな実りとなって返ります', ko: '오랜 성실함이 탄탄한 결실로 돌아오기 시작합니다', zh: '長期的努力累積正開始結出可見的豐收果實', vi: 'Thành quả từ sự kiên trì dài hạn bắt đầu đơm hoa', hi: 'दीर्घकालिक धैर्य और परिश्रम अब ठोस लाभ देने लगा है', es: 'Tu paciencia de largo plazo comienza a rendir frutos visibles', en: 'Long-range patience begins yielding tangible returns.' },
    advice: { th: 'อนุญาตให้ตัวเองพักหายใจระหว่างทางสู่ยอดเขา', ja: '頂上を目指す途中にも穏やかな休息を', ko: '정상으로 향하는 길에도 잠시 숨을 고르세요', zh: '邁向高峰的途中，也別忘了停下腳步肯定已走過的路', vi: 'Hãy dừng lại hít thở và trân trọng chặng đường bạn đã đi qua', hi: 'शिखर की यात्रा में थोड़ा रुकें और अपनी प्रगति की सराहना करें', es: 'Haz una pausa para respirar y valorar cuánto has ascendido', en: 'Pause to breathe and appreciate how far you have climbed.' },
  },
  {
    id: 'aquarius',
    symbol: '♒',
    dateRange: 'Jan 20 – Feb 18',
    element: { th: 'ธาตุลม', ja: '風', ko: '바람', zh: '風象', vi: 'Khí', hi: 'वायु', es: 'Aire', en: 'Air' },
    name: { th: 'ราศีกุมภ์', ja: '水瓶座', ko: '물병자리', zh: '水瓶座', vi: 'Bảo Bình', hi: 'कुंभ राशि', es: 'Acuario', en: 'Aquarius' },
    love: { th: 'มิตรภาพที่เข้าใจความเป็นตัวของตัวเองคือรากฐานรักที่ดีที่สุด', ja: '個性を尊重し合える関係が心地よい絆に', ko: '서로의 개성을 존중하는 우정이 깊은 사랑이 됩니다', zh: '尊重彼此獨特性的默契，讓感情自在又長久', vi: 'Tình bạn và sự tôn trọng cá tính giữ tình yêu luôn chân thật', hi: 'मित्रता और पारस्परिक स्वतंत्रता से प्रेम सहज व गहरा रहेगा', es: 'La amistad y libertad mutua mantienen el amor auténtico', en: 'Friendship and mutual freedom keep love authentic.' },
    work: { th: 'แนวคิดนอกกรอบและเทคโนโลยีใหม่ช่วยให้คุณนำหน้าหนึ่งก้าว', ja: '独自の視点と新しい仕組みが突破口になります', ko: '독창적인 시각과 새로운 방식이 돌파구가 됩니다', zh: '獨創思維與新工具讓你領先一步看見解方', vi: 'Tư duy đột phá giúp bạn đi trước một bước', hi: 'नवीन सोच और आधुनिक दृष्टिकोण आपको आगे रखेगा', es: 'Tu pensamiento original te coloca un paso adelante', en: 'Original systems thinking places you ahead of the curve.' },
    fortune: { th: 'โอกาสใหม่มาจากเครือข่ายชุมชนและไอเดียสร้างสรรค์', ja: 'コミュニティや独自企画から新しい流れが', ko: '커뮤니티와 창의적 기획에서 새로운 재물운이 열립니다', zh: '社群連結與創意點子帶來全新收穫管道', vi: 'Cộng đồng và ý tưởng mới mở ra dòng tài lộc tươi mới', hi: 'सामुदायिक नेटवर्क और नए विचारों से लाभ का मार्ग खुलेगा', es: 'Las redes comunitarias y conceptos frescos impulsan ganancias', en: 'Community networks and fresh concepts spark gain.' },
    advice: { th: 'ถ่ายทอดความคิดล้ำสมัยให้เรียบง่ายเพื่อให้คนรอบข้างเดินไปด้วยกัน', ja: '独創的な発想を優しい言葉で共有してみて', ko: '앞선 아이디어를 쉬운 언어로 나누면 동반자가 생깁니다', zh: '把前衛想法化為淺顯語言，夥伴會更樂意同行', vi: 'Diễn đạt ý tưởng độc đáo thật giản dị để mọi người dễ đồng hành', hi: 'अपने अनूठे विचार को सरल शब्दों में साझा करें ताकि सब जुड़ सकें', es: 'Traduce tu visión original a un lenguaje sencillo y compartido', en: 'Translate your original vision into simple shared language.' },
  },
  {
    id: 'pisces',
    symbol: '♓',
    dateRange: 'Feb 19 – Mar 20',
    element: { th: 'ธาตุน้ำ', ja: '水', ko: '물', zh: '水象', vi: 'Nước', hi: 'जल', es: 'Agua', en: 'Water' },
    name: { th: 'ราศีมีน', ja: '魚座', ko: '물고기자리', zh: '雙魚座', vi: 'Song Ngư', hi: 'मीन राशि', es: 'Piscis', en: 'Pisces' },
    love: { th: 'ความละมุนละไมและการรับฟังด้วยหัวใจทำให้คนใกล้ตัวรู้สึกพิเศษ', ja: '柔らかな共感力が温かな縁を深めます', ko: '부드러운 공감과 경청이 소중한 인연을 깊게 합니다', zh: '溫柔的傾聽與共鳴讓身邊的人備感珍惜', vi: 'Sự lắng nghe dịu dàng tạo nên cảm giác gần gũi sâu sắc', hi: 'करुणामय उपस्थिति और सहानुभूति रिश्तों में मधुरता भरेगी', es: 'Tu presencia compasiva crea una cercanía poética', en: 'Compassionate presence creates poetic closeness.' },
    work: { th: 'งานศิลปะ การออกแบบ หรือการช่วยเหลือผู้คนโดดเด่นเป็นพิเศษ', ja: '創造性や癒やしに関わる仕事で輝きが増します', ko: '예술·기획·치유와 관련된 일에서 감각이 빛납니다', zh: '創作、設計、療癒與助人領域格外綻放光彩', vi: 'Công việc sáng tạo, nghệ thuật và chữa lành tỏa sáng rực rỡ', hi: 'कला, रचनात्मकता और सेवा से जुड़े कार्य विशेष चमकेंगे', es: 'El trabajo creativo, sanador e intuitivo brilla con fuerza', en: 'Creative, healing, and intuitive work shines brightly.' },
    fortune: { th: 'สัญชาตญาณและลางสังหรณ์ช่วงนี้แม่นยำ ควรจดความฝันไว้', ja: '直感と夢のヒントが幸運の鍵を握ります', ko: '직감과 꿈의 신호가 행운의 열쇠가 됩니다', zh: '近期直覺與夢境啟示格外敏銳，值得順手記錄', vi: 'Trực giác và điềm báo giấc mơ đang rất chuẩn, hãy ghi chú lại', hi: 'इन दिनों आपका अंतर्ज्ञान और स्वप्न संकेत अत्यंत सटीक हैं', es: 'Tu intuición y las señales de tus sueños apuntan a buena fortuna', en: 'Intuition and dream signals point toward quiet luck.' },
    advice: { th: 'กำหนดขอบเขตใจที่ชัดเจนเพื่อให้ความเมตตาของคุณยั่งยืน', ja: '優しさを守るための健やかな境界線を大切に', ko: '따뜻한 마음을 오래 지키기 위해 건강한 경계를 세우세요', zh: '溫柔與清晰界線並行，你的善良才能走得長遠', vi: 'Giữ ranh giới lành mạnh để lòng tốt của bạn luôn bền vững', hi: 'अपनी कोमलता को सुरक्षित रखने के लिए स्पष्ट व्यक्तिगत सीमाएँ रखें', es: 'Une tu compasión suave con límites personales claros', en: 'Pair your gentle compassion with clear personal boundaries.' },
  },
];

export interface DobAstrologyProfile {
  dob: string;
  weekday: ThaiWeekdayInfo;
  asianZodiac: AsianZodiacInfo;
  element: LocalizedText;
  westernSign: WesternSignInfo;
  lifePathNumber: number;
  luckyHours: string;
}

export function calculateLifePath(dob: string): number {
  const digits = dob.replace(/\D/g, '');
  if (!digits) return 7;
  let sum = digits.split('').reduce((acc, ch) => acc + Number(ch), 0);
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = String(sum)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return sum || 7;
}

export function getWesternSignByMonthDay(month: number, day: number): WesternSignInfo {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return WESTERN_SIGNS[0];
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return WESTERN_SIGNS[1];
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return WESTERN_SIGNS[2];
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return WESTERN_SIGNS[3];
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return WESTERN_SIGNS[4];
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return WESTERN_SIGNS[5];
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return WESTERN_SIGNS[6];
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return WESTERN_SIGNS[7];
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return WESTERN_SIGNS[8];
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return WESTERN_SIGNS[9];
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return WESTERN_SIGNS[10];
  return WESTERN_SIGNS[11];
}

export function computeDobAstrology(dob: string): DobAstrologyProfile | null {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const [yStr, mStr, dStr] = dob.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  const dateObj = new Date(year, month - 1, day);
  if (Number.isNaN(dateObj.getTime())) return null;

  const weekdayIndex = dateObj.getDay();
  const zodiacIndex = ((year - 4) % 12 + 12) % 12;
  const elementIndex = Math.floor((((year % 10) + 10) % 10) / 2);
  const westernSign = getWesternSignByMonthDay(month, day);
  const lifePathNumber = calculateLifePath(dob);

  const hourStart = 8 + ((weekdayIndex + lifePathNumber) % 9);
  const luckyHours = `${String(hourStart).padStart(2, '0')}:09 – ${String(hourStart + 2).padStart(2, '0')}:29`;

  return {
    dob,
    weekday: THAI_WEEKDAYS[weekdayIndex],
    asianZodiac: ASIAN_ZODIAC[zodiacIndex],
    element: FIVE_ELEMENTS[elementIndex],
    westernSign,
    lifePathNumber,
    luckyHours,
  };
}

export function buildDeepDobSynthesis(
  dob: string,
  lang: Language,
  contextLabel: string
): string {
  const astro = computeDobAstrology(dob);
  if (!astro) {
    const fallback: LocalizedText = {
      th: `บทวิเคราะห์เชิงลึก (${contextLabel}): จังหวะพลังงานในช่วง 7 วันข้างหน้าเน้นการลงมือทำอย่างมีสติ หากคุณเพิ่มวันเดือนปีเกิดในโปรไฟล์ ระบบจะคำนวณกำลังวันไทย ปีนักษัตร และเลขรหัสชีวิตให้แม่นยำยิ่งขึ้น`,
      ja: `詳細パーソナル分析（${contextLabel}）：今後7日間は静かな継続と対話が好機を開きます。プロフィールに生年月日を登録すると、曜日星・十二支・数秘を掛け合わせた精密鑑定が表示されます。`,
      ko: `심층 분석 (${contextLabel}): 향후 7일간은 차분한 실천과 소통이 행운을 엽니다. 프로필에 생년월일을 저장하면 요일성·띠·수비학을 결합한 정밀 해석이 활성화됩니다.`,
      zh: `深度個人解析（${contextLabel}）：未來7天以穩健行動與溫和對話最能開啟好運。於個人檔案填入出生日期，即可同步運算生肖五行、曜日星與生命靈數。`,
      vi: `Luận giải sâu (${contextLabel}): 7 ngày tới thuận cho hành động điềm tĩnh và giao tiếp sáng rõ. Hãy thêm ngày sinh trong Hồ sơ để kết hợp Ngũ hành, Con giáp và Thần số học.`,
      hi: `गहन विश्लेषण (${contextLabel}): अगले 7 दिनों में शांत कर्म और स्पष्ट संवाद से सौभाग्य खुलेगा। प्रोफ़ाइल में जन्मतिथि जोड़ने पर ग्रह, राशि और मूलांक का सटीक समन्वय मिलेगा।`,
      es: `Mensaje Profundo (${contextLabel}): En los próximos 7 días, la acción serena y el diálogo claro abren caminos. Añade tu cumpleaños en tu perfil para conectar con tu estrella natal y tus ritmos.`,
      en: `Deeper Message (${contextLabel}): Over the next 7 days, unhurried grace paired with honest warmth opens the right door. Add your birthday in your profile to tune this note to your own birth star and rhythm.`,
    };
    return fallback[lang];
  }

  const deepText: LocalizedText = {
    th: `ข้อความส่วนตัวประจำวันเกิด (${astro.weekday.name.th} · ${astro.asianZodiac.name.th} · ${astro.element.th} · เลขชีวิต ${astro.lifePathNumber}): สำหรับเรื่อง ${contextLabel} พลัง${astro.weekday.planet.th}กำลังส่งเสริมทิศ${astro.weekday.luckyDirection.th} ช่วงเวลาดีของคุณคือ ${astro.luckyHours} ลองเติมสี${astro.weekday.luckyColor.th} ไว้ใกล้ตัว และโอบกอดตัวเองด้วย "${astro.weekday.templeHint.th}" ตลอด 7 วันนี้`,
    ja: `誕生日の深いメッセージ（${astro.weekday.name.ja}・${astro.asianZodiac.name.ja}・${astro.element.ja}・運命数 ${astro.lifePathNumber}）：「${contextLabel}」のテーマでは、${astro.weekday.planet.ja}の追い風が${astro.weekday.luckyDirection.ja}の方角から働きます。心地よい時間帯は ${astro.luckyHours}、守護色は${astro.weekday.luckyColor.ja}。今後7日間は「${astro.weekday.templeHint.ja}」をそっと意識してみて。`,
    ko: `나의 생일 깊은 메시지 (${astro.weekday.name.ko} · ${astro.asianZodiac.name.ko} · ${astro.element.ko} · 수비 ${astro.lifePathNumber}): '${contextLabel}' 주제에서 ${astro.weekday.planet.ko}의 기운이 ${astro.weekday.luckyDirection.ko} 방향에서 따뜻하게 돕고 있어요. 좋은 시간대는 ${astro.luckyHours}, 행운 색은 ${astro.weekday.luckyColor.ko}입니다. 향후 7일간 "${astro.weekday.templeHint.ko}"를 실천해 보세요.`,
    zh: `專屬於你的生日深層祝福（${astro.weekday.name.zh}・${astro.asianZodiac.name.zh}・${astro.element.zh}・生命靈數 ${astro.lifePathNumber}）：針對「${contextLabel}」，${astro.weekday.planet.zh}正從${astro.weekday.luckyDirection.zh}方向為你送上溫柔助力。美好時段為 ${astro.luckyHours}，幸運色為${astro.weekday.luckyColor.zh}。未來7天請試著：「${astro.weekday.templeHint.zh}」。`,
    vi: `Lời nhắn riêng theo ngày sinh (${astro.weekday.name.vi} · ${astro.asianZodiac.name.vi} · ${astro.element.vi} · Số chủ đạo ${astro.lifePathNumber}): Với chủ đề ${contextLabel}, năng lượng ${astro.weekday.planet.vi} đang nâng đỡ hướng ${astro.weekday.luckyDirection.vi}. Khung giờ đẹp là ${astro.luckyHours}, sắc màu dịu hợp là ${astro.weekday.luckyColor.vi}. 7 ngày tới hãy nhẹ nhàng thực hành: "${astro.weekday.templeHint.vi}".`,
    hi: `आपके जन्मदिन का गहरा संदेश (${astro.weekday.name.hi} · ${astro.asianZodiac.name.hi} · ${astro.element.hi} · मूलांक ${astro.lifePathNumber}): '${contextLabel}' के लिए ${astro.weekday.planet.hi} की शुभ ऊर्जा ${astro.weekday.luckyDirection.hi} से साथ दे रही है। सुखद समय ${astro.luckyHours} और शुभ रंग ${astro.weekday.luckyColor.hi} है। अगले 7 दिन अपनाएँ: "${astro.weekday.templeHint.hi}"`,
    es: `Tu Nota Personal de Nacimiento (${astro.weekday.name.es} · ${astro.asianZodiac.name.es} · ${astro.element.es} · Sendero ${astro.lifePathNumber}): Para ${contextLabel}, ${astro.weekday.planet.es} te acompaña hacia el ${astro.weekday.luckyDirection.es}. Tu momento más luminoso es ${astro.luckyHours} con el tono ${astro.weekday.luckyColor.es}. Regálate esta práctica durante 7 días: ${astro.weekday.templeHint.es}`,
    en: `Your Personal Birthday Note (${astro.weekday.name.en} · ${astro.asianZodiac.name.en} · ${astro.element.en} · Life Path ${astro.lifePathNumber}): For ${contextLabel}, ${astro.weekday.planet.en} shines gently toward the ${astro.weekday.luckyDirection.en}. Your brightest window is ${astro.luckyHours}, paired with ${astro.weekday.luckyColor.en}. Gift yourself this practice over the next 7 days: ${astro.weekday.templeHint.en}`,
  };

  return deepText[lang];
}
