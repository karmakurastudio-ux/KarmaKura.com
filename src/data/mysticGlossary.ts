import { Language } from '../types';

export type MysticTermId =
  | 'year_of_boar'
  | 'life_path'
  | 'five_elements'
  | 'birth_weekday'
  | 'major_arcana'
  | 'personal_year'
  | 'sun_sign'
  | 'singing_bowl'
  | 'numerology_root'
  | 'subconscious_omen'
  | 'contemplative_tradition'
  | 'chakra';

export interface MysticGlossaryEntry {
  id: MysticTermId;
  title: Record<Language, string>;
  explanation: Record<Language, string>;
}

export const MYSTIC_GLOSSARY: Record<MysticTermId, MysticGlossaryEntry> = {
  year_of_boar: {
    id: 'year_of_boar',
    title: {
      th: 'ปีกุน · หมูป่ามงคล (Year of the Boar)',
      ja: '亥年（いのしし・猪）',
      ko: '해년 · 멧돼지띠 (Year of the Boar)',
      zh: '亥年・玄豬／野豬之歲',
      vi: 'Tuổi Hợi · Lợn Rừng Cát Tường',
      hi: 'वराह वर्ष (Year of the Boar)',
      es: 'Año del Jabalí',
      en: 'Year of the Boar (Hai · 亥)',
    },
    explanation: {
      th: 'ในตำราโบราณเอเชีย ปีกุนคือสัญลักษณ์แห่งหมูป่าผู้กล้าหาญ อุดมสมบูรณ์ และมีเมตตา — เติมเต็มวงรอบ 12 นักษัตรด้วยพลังแห่งความจริงใจและความมั่งคั่ง',
      ja: '十二支の結びを担う「亥（猪）」は、揺るぎない誠実さと豊かな実り、まっすぐ進む勇気を象徴する古来の聖獣です。',
      ko: '십이지의 마지막을 장식하는 해(亥·멧돼지)는 꾸밈없는 진심, 풍요로운 복, 그리고 곧은 용기를 뜻하는 동양의 길상입니다.',
      zh: '十二地支終章之「亥」在東亞古曆中象徵勇毅豐饒的野豬，代表赤誠之心、厚德載物與圓滿收成。',
      vi: 'Chi Hợi khép lại vòng 12 con giáp, biểu trưng cho loài lợn rừng dũng mãnh, chân thành, sung túc và giàu phúc lộc.',
      hi: 'पूर्वी पंचांग का बारहवाँ चक्र वराह (जंगली सूअर) साहस, निश्छल हृदय, समृद्धि और पूर्णता का प्राचीन प्रतीक है।',
      es: 'Duodécimo guardián del zodíaco oriental: el Jabalí encarna coraje noble, abundancia sincera y corazón generoso.',
      en: 'The twelfth guardian of the East Asian zodiac. Traditionally honored as the noble Wild Boar—symbol of fearless sincerity, abundance, and a generous heart.',
    },
  },
  life_path: {
    id: 'life_path',
    title: {
      th: 'เลขเส้นทางชีวิต (Life Path)',
      ja: 'ライフパス数（運命数）',
      ko: '라이프 패스 (인생 수비)',
      zh: '生命靈數 (Life Path)',
      vi: 'Con Số Chủ Đạo (Life Path)',
      hi: 'भाग्यांक (Life Path Number)',
      es: 'Sendero de Vida',
      en: 'Life Path Number',
    },
    explanation: {
      th: 'เลขรหัสหลักที่ลดทอนจากวัน-เดือน-ปีเกิดทั้งหมด เผยจังหวะธรรมชาติ พรสวรรค์ติดตัว และบทเรียนสำคัญของชีวิตคุณ',
      ja: '生年月日の全数字を足し合わせて導く核心数。生まれ持った資質と人生の自然なリズムを映し出します。',
      ko: '생년월일의 모든 숫자를 더해 한 자리로 모은 핵심 수비로, 타고난 기질과 삶의 자연스러운 리듬을 보여줍니다.',
      zh: '將西曆出生年月日逐位相加化約而成的核心數字，揭示你與生俱來的天賦節奏與人生課題。',
      vi: 'Con số cốt lõi rút gọn từ trọn ngày tháng năm sinh, hé lộ thiên hướng bẩm sinh và nhịp điệu trưởng thành của bạn.',
      hi: 'आपकी पूरी जन्म तिथि के अंकों का मूल योग, जो आपके स्वाभाविक गुण और जीवन की लय दर्शाता है।',
      es: 'Número esencial obtenido al sumar toda tu fecha de nacimiento; revela tus dones innatos y el ritmo natural de tu camino.',
      en: 'A single sacred root distilled from every digit of your birth date, illuminating your innate temperament and natural life rhythm.',
    },
  },
  five_elements: {
    id: 'five_elements',
    title: {
      th: 'เบญจธาตุ (Five Elements · 五行)',
      ja: '五行（木・火・土・金・水）',
      ko: '오행 (목·화·토·금·수)',
      zh: '五行生剋（金水木火土）',
      vi: 'Ngũ Hành (Kim · Thủy · Mộc · Hỏa · Thổ)',
      hi: 'पंचतत्व संतुलन (Five Elements)',
      es: 'Los Cinco Elementos (Wu Xing)',
      en: 'Five Elements (Wu Xing)',
    },
    explanation: {
      th: 'พลังธรรมชาติทั้ง 5 — โลหะ น้ำ ไม้ ไฟ ดิน — ที่หมุนเวียนเกื้อหนุนกัน บ่งบอกสมดุลอารมณ์ สภาพแวดล้อม และจังหวะที่เสริมคุณที่สุด',
      ja: '木・火・土・金・水の五つの気が巡り支え合う東洋の宇宙観。心地よい環境や気力の整え方を教えてくれます。',
      ko: '목·화·토·금·수 다섯 기운이 서로 돕고 순환하는 동양 철학으로, 나의 기운을 돋우는 균형점을 알려줍니다.',
      zh: '金、水、木、火、土五種自然流轉之氣，相生相成，映照出你的氣質平衡與最能滋養身心的節律。',
      vi: 'Năm dòng năng lượng tự nhiên Kim, Thủy, Mộc, Hỏa, Thổ tương sinh hài hòa, soi chiếu khí chất và điểm cân bằng của bạn.',
      hi: 'धातु, जल, काष्ठ, अग्नि और पृथ्वी की पाँच प्राकृतिक ऊर्जाएँ जो जीवन में संतुलन व सामंजस्य लाती हैं।',
      es: 'Metal, Agua, Madera, Fuego y Tierra: las cinco corrientes naturales que equilibran tu temperamento y entorno.',
      en: 'Metal, Water, Wood, Fire, and Earth—five living currents of classical Eastern cosmology that describe how your energy restores balance.',
    },
  },
  birth_weekday: {
    id: 'birth_weekday',
    title: {
      th: 'โหราศาสตร์วันเกิดไทย (7 วัน 7 ดาว)',
      ja: 'タイ七曜占星術（誕生曜日）',
      ko: '태국 요일 점성술 (탄생 요일)',
      zh: '泰國七曜守護星',
      vi: 'Chiêm Tinh 7 Ngày Sinh Thái',
      hi: 'सप्तवार जन्म ग्रह',
      es: 'Astrología del Día de Nacimiento',
      en: 'Thai Birth-Weekday Lineage',
    },
    explanation: {
      th: 'คติโหราศาสตร์ไทยผูกแต่ละวันในสัปดาห์กับดาวนพเคราะห์ สีมงคล ทิศเสริมดวง และกำลังวันประจำตัว',
      ja: 'タイ古来の占星術では、生まれた曜日ごとに守護惑星・幸運色・調和の方角が定められています。',
      ko: '태국 전통 점성술에서는 태어난 요일마다 수호 행성과 길한 색, 조화의 기운이 깃든다고 봅니다.',
      zh: '泰國傳統占星依出生星期對應七大守護星、幸運色、方位與生命力數，深植於日常祈福文化。',
      vi: 'Truyền thống chiêm tinh Thái gắn mỗi thứ trong tuần với một hành tinh hộ mệnh, sắc màu cát tường và năng lượng bản mệnh.',
      hi: 'थाई व वैदिक परंपरा में सप्ताह का प्रत्येक वार एक विशिष्ट ग्रह, शुभ रंग और अंतर्निहित शक्ति से जुड़ा होता है।',
      es: 'Tradición tailandesa que vincula cada día de la semana con un planeta guardián, un color propicio y un número de fuerza.',
      en: 'Classical Thai astrology pairs each day of the week with a guardian planet, auspicious color, cardinal direction, and traditional force digit.',
    },
  },
  major_arcana: {
    id: 'major_arcana',
    title: {
      th: 'ไพ่ชุดใหญ่ (Major Arcana)',
      ja: '大アルカナ（Major Arcana）',
      ko: '메이저 아르카나 (Major Arcana)',
      zh: '大阿爾克那 (Major Arcana)',
      vi: 'Bộ Ẩn Chính (Major Arcana)',
      hi: 'मेजर अर्काना (Major Arcana)',
      es: 'Arcanos Mayores',
      en: 'Major Arcana',
    },
    explanation: {
      th: 'ไพ่ทาโรต์หลัก 22 ใบที่เป็นกระจกสะท้อนจุดเปลี่ยนสำคัญทางจิตใจ ไม่ใช่การทำนายชะตาตายตัว แต่ช่วยเปิดมุมมองให้เห็นทางเลือกที่ชัดเจนขึ้น',
      ja: 'タロットの中核を成す22枚の象徴カード。運命を決めつけるのではなく、今の心の転機を静かに映す鏡です。',
      ko: '타로의 핵심인 22장의 원형 카드로, 운명을 단정하기보다 지금 내면의 전환점을 비추는 성찰의 거울입니다.',
      zh: '塔羅牌核心的 22 張原型大牌，如同映照心靈轉折的明鏡，幫助你從更高視角看見選擇與力量。',
      vi: '22 lá bài biểu tượng cốt lõi của Tarot—không định đoạt số phận mà là tấm gương soi rõ bước ngoặt nội tâm của bạn.',
      hi: 'टैरो के 22 प्रमुख प्रतीक कार्ड, जो भाग्य थोपने के बजाय आपके मन के निर्णायक मोड़ को स्पष्ट दर्पण की तरह दिखाते हैं।',
      es: 'Las 22 cartas arquetípicas del Tarot: no dictan un destino fijo, sino que reflejan las grandes encrucijadas de tu espíritu.',
      en: 'The 22 archetypal cards of the Tarot—mirrors of life’s turning points designed to illuminate perspective rather than dictate fate.',
    },
  },
  personal_year: {
    id: 'personal_year',
    title: {
      th: 'ปีจรส่วนตัว (Personal Year)',
      ja: 'パーソナルイヤー（個人年数）',
      ko: '퍼스널 이어 (개인 운세 해)',
      zh: '個人流年數 (Personal Year)',
      vi: 'Năm Cá Nhân (Personal Year)',
      hi: 'व्यक्तिगत वर्ष चक्र (Personal Year)',
      es: 'Año Personal',
      en: 'Personal Year Cycle',
    },
    explanation: {
      th: 'รอบพลังงาน 9 ปีที่คำนวณจากวันและเดือนเกิดรวมกับปีปัจจุบัน บอกว่าปีนี้เหมาะกับการเริ่มต้น เพาะบ่ม เก็บเกี่ยว หรือพักฟื้นใจ',
      ja: '誕生月日と現在の西暦から算出する9年周期の季節。種まき・成長・実り・静養のどの季節にいるかを示します。',
      ko: '생일과 올해 연도를 조합한 9년 주기의 흐름으로, 지금이 시작·성장·수확·정돈 중 어떤 계절인지 알려줍니다.',
      zh: '由你的出生月日與今年西曆推算出的九年生命循環，指示今年是播種、深耕、收成或沉澱之季。',
      vi: 'Chu kỳ 9 năm tính từ ngày tháng sinh và năm hiện tại, cho biết năm nay là mùa gieo hạt, nở rộ hay lắng đọng.',
      hi: 'जन्म दिन-माह और वर्तमान वर्ष से बना 9-वर्षीय चक्र, जो बताता है कि यह वर्ष नई शुरुआत, विकास या विश्राम का है।',
      es: 'Ciclo de 9 años calculado con tu cumpleaños y el año actual: señala si es temporada de sembrar, florecer o cosechar.',
      en: 'A nine-year numerological season combining your birth day and month with the current year—showing whether now is a season to plant, bloom, or harvest.',
    },
  },
  sun_sign: {
    id: 'sun_sign',
    title: {
      th: 'ราศีสุริยคติ (Sun Sign)',
      ja: '西洋太陽星座（サンサイン）',
      ko: '태양 별자리 (Sun Sign)',
      zh: '太陽星座 (Sun Sign)',
      vi: 'Cung Mặt Trời (Sun Sign)',
      hi: 'सूर्य राशि (Sun Sign)',
      es: 'Signo Solar',
      en: 'Solar Zodiac Sign',
    },
    explanation: {
      th: 'ตำแหน่งของดวงอาทิตย์ในจักรราศี ณ วันที่คุณลืมตาดูโลก สะท้อนพลังชีวิต ความเปล่งประกาย และแรงบันดาลใจหลักของตัวตน',
      ja: 'あなたが生まれた日に太陽が位置していた星座。内なる生命力と本来のかがやきを表します。',
      ko: '태어난 날 태양이 머물던 별자리로, 내면의 생명력과 가장 자연스럽게 빛나는 본질을 뜻합니다.',
      zh: '你出生當日太陽所駐留的黃道宮位，代表核心生命力、外顯氣質與靈魂最自然發光的方式。',
      vi: 'Vị trí Mặt Trời trên hoàng đạo vào ngày bạn chào đời, phản ánh nguồn sinh lực và ánh sáng cốt lõi của bạn.',
      hi: 'आपके जन्म के दिन सूर्य की राशि स्थिति, जो आपके मूल तेज, आत्मबल और प्रेरणा को दर्शाती है।',
      es: 'La constelación que iluminaba el Sol el día en que naciste; refleja tu vitalidad central y la luz con la que irradias.',
      en: 'The zodiacal house illuminated by the Sun on the day of your birth, reflecting your core vitality and how your spirit naturally shines.',
    },
  },
  singing_bowl: {
    id: 'singing_bowl',
    title: {
      th: 'ขันทิเบต 432Hz (Singing Bowl)',
      ja: '432Hz シンギングボウル',
      ko: '432Hz 싱잉볼 공명',
      zh: '432Hz 頌缽共鳴',
      vi: 'Chuông Xoay 432Hz (Singing Bowl)',
      hi: '432Hz नाद कटोरा (Singing Bowl)',
      es: 'Cuenco Tibetano 432 Hz',
      en: '432 Hz Singing Bowl Resonance',
    },
    explanation: {
      th: 'เสียงกังวานจากขันสำริดที่ปรับคลื่นความถี่อบอุ่น ใช้เปิดพื้นที่แห่งความสงบก่อนเริ่มรับฟังคำอ่านหรือข้อธรรม',
      ja: '穏やかな倍音で心を静める青銅の響き。リーディングや聖典の朗読の前に静寂の余白を整えます。',
      ko: '깊고 부드러운 배음으로 마음을 가라앉히는 청동 싱잉볼 울림으로, 낭독 전 고요한 집중을 열어줍니다.',
      zh: '溫潤綿長的青銅泛音，在神諭與典籍朗讀之前輕敲一聲，引導呼吸回到當下的寧靜。',
      vi: 'Âm vang đồng ấm áp ở tần số dịu êm, giúp lắng dịu tâm trí trước mỗi lời đọc chiêm nghiệm.',
      hi: 'काँसे के नाद कटोरे की कोमल अनुगूँज, जो किसी भी पाठ से पहले मन को शांत और एकाग्र करती है।',
      es: 'Armónico cálido de bronce afinado en calma para aquietar la mente justo antes de cada lectura hablada.',
      en: 'A warm bronze harmonic struck gently before each narrated oracle to quiet busy thoughts and invite calm presence.',
    },
  },
  numerology_root: {
    id: 'numerology_root',
    title: {
      th: 'รหัสธาตุเลข (Numerology Root)',
      ja: '数秘ルート（単数還元）',
      ko: '수비 루트 (단수 환원)',
      zh: '靈數根值 (Numerology Root)',
      vi: 'Số Gốc Thần Số Học',
      hi: 'मूलांक (Numerology Root)',
      es: 'Raíz Numerológica',
      en: 'Numerology Root',
    },
    explanation: {
      th: 'การรวมตัวเลขทั้งหมดให้เหลือหลักเดียว 1–9 เพื่อดูสมดุลรวมของชุดเลขนั้นๆ ตามหลักเลขศาสตร์คลาสสิก',
      ja: 'すべての数字を足し合わせて1〜9の一桁に収束させた値。配列全体の調和エネルギーを表します。',
      ko: '조합된 모든 숫자의 합을 1~9 사이의 한 자리로 줄여 전체 균형과 상징을 읽는 고전 수비 기법입니다.',
      zh: '將整組號碼相加收斂至 1–9 單一數字的古典靈數法，用來觀察整體數字組合的和諧度。',
      vi: 'Tổng rút gọn cả dãy số về một chữ số từ 1–9 nhằm cảm nhận sự cân bằng hài hòa của bộ số.',
      hi: 'सभी अंकों के योग को 1 से 9 के एकल अंक में बदलकर समूह के संतुलन को समझने की प्राचीन अंकविद्या।',
      es: 'Suma reducida de toda la combinación a un solo dígito del 1 al 9 para medir su armonía simbólica.',
      en: 'Classical reduction of a full number set into a single digit from 1 to 9, revealing the set’s symbolic harmony.',
    },
  },
  subconscious_omen: {
    id: 'subconscious_omen',
    title: {
      th: 'นิมิตและจิตใต้สำนึก (Dream Omen)',
      ja: '夢兆と深層心理のサイン',
      ko: '꿈의 징조와 무의식 언어',
      zh: '夢兆與潛意識暗語',
      vi: 'Điềm Mộng & Ngôn Ngữ Tiềm Thức',
      hi: 'स्वप्न संकेत व अवचेतन भाषा',
      es: 'Presagio Onírico y Subconsciente',
      en: 'Dream Omen & Subconscious Language',
    },
    explanation: {
      th: 'ความฝันคือจดหมายสัญลักษณ์ที่จิตใจส่งถึงเราในยามหลับ เพื่อช่วยคลี่คลายอารมณ์ค้างคาและชี้ให้เห็นสิ่งที่หัวใจกำลังโหยหา',
      ja: '夢は眠りの間に心が紡ぐ象徴の手紙。抑えていた感情をほどき、本当に望む方向を優しく知らせてくれます。',
      ko: '꿈은 잠든 사이 마음이 보내는 상징적 편지로, 쌓인 감정을 풀고 내면의 바람을 부드럽게 비춰줍니다.',
      zh: '夢境是心靈在沉睡時寫下的象徵書信，透過意象溫柔整理情緒，映出內在真正渴望的方向。',
      vi: 'Giấc mơ là bức thư biểu tượng mà tâm trí gửi gắm lúc ngủ, giúp gỡ rối cảm xúc và chỉ ra điều trái tim đang cần.',
      hi: 'स्वप्न हमारे अवचेतन मन के प्रतीकात्मक संदेश होते हैं जो अनकही भावनाओं को सुलझाकर शांत दिशा दिखाते हैं।',
      es: 'Los sueños son cartas simbólicas de tu mente profunda para aliviar emociones pendientes y señalar lo que tu corazón anhela.',
      en: 'Dreams speak in metaphor—letters from the sleeping mind that gently untangle unspoken feelings and highlight what your heart seeks.',
    },
  },
  contemplative_tradition: {
    id: 'contemplative_tradition',
    title: {
      th: 'ปัญญาจารีตแห่งการใคร่ครวญ',
      ja: '古典的観想の伝統',
      ko: '고전 명상 · 성찰의 전통',
      zh: '古典靜觀智慧傳統',
      vi: 'Truyền Thống Chiêm Nghiệm Cổ Điển',
      hi: 'शास्त्रीय चिंतन परंपरा',
      es: 'Tradición Contemplativa Clásica',
      en: 'Classical Contemplative Lineage',
    },
    explanation: {
      th: 'การอ่านข้อธรรมและคัมภีร์โบราณอย่างเคารพทีละบรรทัดเพื่อฝึกสติและเมตตาในชีวิตประจำวัน โดยคงเอกลักษณ์ของแต่ละสายธรรมอย่างแท้จริง',
      ja: '各伝統の聖典を混同せず敬意をもって一行ずつ味わい、日々の静けさと慈しみに活かす古来の学びです。',
      ko: '각 전통의 고전을 섞지 않고 고유의 맥락을 존중하며 한 구절씩 음미해 일상의 평온으로 잇는 수련입니다.',
      zh: '以敬意完整保留各門古典智慧的原貌，逐句細讀靜觀，將千年哲思化作當下可行的日常平靜。',
      vi: 'Trân trọng giữ nguyên bản sắc từng dòng triết lý cổ xưa, đọc chậm từng câu để nuôi dưỡng chánh niệm mỗi ngày.',
      hi: 'प्रत्येक प्राचीन परंपरा की मूल गरिमा का सम्मान करते हुए श्लोकों व सूत्रों का शांत मनन और दैनिक अभ्यास।',
      es: 'Lectura pausada y respetuosa de textos clásicos en su integridad original para cultivar serenidad y compasión diaria.',
      en: 'Slow, reverent reflection on verified classical verses—honoring each lineage intact without blending them—to anchor calm daily action.',
    },
  },
  chakra: {
    id: 'chakra',
    title: {
      th: 'จักระ · ศูนย์พลังงาน (Chakra)',
      ja: 'チャクラ（エネルギー中枢）',
      ko: '차크라 (에너지 중심)',
      zh: '脈輪（能量中樞）',
      vi: 'Luân Xa (Trung Tâm Năng Lượng)',
      hi: 'चक्र (ऊर्जा केंद्र)',
      es: 'Chakra (Centro Energético)',
      en: 'Chakra Resonance',
    },
    explanation: {
      th: 'จุดรวมความสงบและอารมณ์ในศาสตร์โยคะโบราณตั้งแต่ฐานความมั่นคง หัวใจ ไปจนถึงความกระจ่างใสของปัญญา',
      ja: '古代ヨガ哲学における心身の調和点。安心感・愛情・直感など、整えたい領域の目安として使われます。',
      ko: '고대 요가 철학에서 몸과 마음의 조화를 살피는 7가지 중심점으로, 평온과 직관의 균형을 상징합니다.',
      zh: '源於古典瑜伽的七大身心能量樞紐，對應安定、慈愛、表達與清明直覺等不同內在狀態。',
      vi: 'Các trung tâm điều hòa thân-tâm trong triết học cổ đại, gắn liền với sự vững vàng, yêu thương và sáng suốt.',
      hi: 'प्राचीन योग परंपरा में शरीर व मन के सात ऊर्जा केंद्र जो स्थिरता, करुणा और अंतर्दृष्टि को संतुलित करते हैं।',
      es: 'Centros simbólicos de armonía cuerpo-mente en la tradición yóguica, vinculados a la calma, el corazón y la claridad.',
      en: 'Traditional centers of mind-body balance in classical yogic lore—from grounded steadiness and heart warmth to quiet intuition.',
    },
  },
};
