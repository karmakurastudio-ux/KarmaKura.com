import React, { useState } from 'react';
import { BookOpen, Search, Volume2, X, ArrowRight } from 'lucide-react';
import { Language, LocalizedText, PortalId } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { speakText } from '../lib/soundAndVoice';
import { PortalVisualIcon } from './PortalVisualIcon';

interface GlossaryEntry {
  id: string;
  portal: PortalId;
  accentClass: string;
  term: LocalizedText;
  simpleSummary: LocalizedText;
  everydayExample: LocalizedText;
}

const MYSTIC_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'tarot',
    portal: 'tarot',
    accentClass: 'text-rose-700 dark:text-emerald-300',
    term: {
      th: 'ไพ่ทาโรต์คืออะไร?',
      ja: 'タロットとは？',
      ko: '타로 카드는 무엇인가요?',
      zh: '什麼是塔羅牌？',
      vi: 'Bài Tarot là gì?',
      hi: 'टैरो कार्ड क्या होता है?',
      es: '¿Qué es el Tarot?',
      en: 'What is Tarot?',
    },
    simpleSummary: {
      th: 'ไพ่ทาโรต์คือชุดภาพสัญลักษณ์ 22 ใบใหญ่ที่ช่วยสะท้อนความรู้สึกในใจคุณ เหมือนกระจกใจที่ชวนให้หยุดคิดอย่างอ่อนโยน ไม่ใช่คำตัดสินตายตัว',
      ja: 'タロットは22枚の絵柄を通して「いまの自分の気持ち」を映す心の鏡です。運命を決めつけるものではなく、やさしいヒントをくれます。',
      ko: '타로는 22장의 그림 카드로 내 마음의 현재를 비추어 보는 거울이에요. 정해진 운명이 아니라 오늘을 다정하게 살피는 힌트입니다.',
      zh: '塔羅牌是用 22 張充滿故事感的圖畫，像鏡子般映照你此刻的心情與潛意識，它不是冰冷的宿命，而是溫柔的陪伴與提醒。',
      vi: 'Tarot là bộ 22 lá bài hình ảnh như chiếc gương phản chiếu cảm xúc hiện tại của bạn—không áp đặt số phận mà trao gợi ý dịu dàng.',
      hi: 'टैरो 22 सुंदर प्रतीकात्मक चित्रों का दर्पण है जो आपके मन की भावनाओं को स्पष्ट करता है—यह डर नहीं, बल्कि शांत मार्गदर्शन देता है।',
      es: 'El Tarot es una baraja de 22 imágenes simbólicas que actúan como un espejo suave de tus emociones y te ofrecen calma y perspectiva.',
      en: 'Tarot is a deck of 22 storybook picture cards that act like a gentle mirror for your feelings—never rigid fate, always a calm nudge of clarity.',
    },
    everydayExample: {
      th: 'เช่น เมื่อหยิบได้ไพ่ "The Sun" แปลว่าความอบอุ่นและความกระจ่างกำลังค่อยๆ เข้ามาหาคุณ',
      ja: 'たとえば「太陽」のカードは、温かな光と安心感が近づいているサインです。',
      ko: '예를 들어 ‘태양’ 카드는 따뜻한 희망과 환한 기운이 다가오고 있다는 뜻이에요.',
      zh: '例如抽到「太陽牌」，就像提醒你：溫暖與明朗的好消息正在靠近。',
      vi: 'Ví dụ lá "Mặt Trời" nhắc rằng sự ấm áp và rõ ràng đang nhẹ nhàng đến gần bạn.',
      hi: 'जैसे "द सन" कार्ड बताता है कि आपके जीवन में उजाला और आशा बढ़ रही है।',
      es: 'Por ejemplo, la carta del Sol te recuerda que la calidez y la claridad están cerca.',
      en: 'For example, drawing The Sun simply reminds you that warmth, joy, and clearer skies are opening ahead.',
    },
  },
  {
    id: 'zodiac',
    portal: 'horoscope',
    accentClass: 'text-indigo-700 dark:text-indigo-300',
    term: {
      th: 'ราศี ปีนักษัตร และธาตุคืออะไร?',
      ja: '星座・十二支・エレメントとは？',
      ko: '별자리, 띠, 오행은 무엇인가요?',
      zh: '什麼是星座、生肖與五行？',
      vi: 'Cung hoàng đạo, 12 Con giáp & Ngũ hành là gì?',
      hi: 'राशि, जन्मवार और पंचतत्व क्या हैं?',
      es: '¿Qué son los Signos del Zodíaco?',
      en: 'What are Zodiac Signs & Elements?',
    },
    simpleSummary: {
      th: 'คือแผนที่ดวงดาวและฤดูกาลในวันที่คุณเกิด เพื่ออธิบายจุดแข็งธรรมชาติของนิสัย เช่น ความใจเย็น ความคิดสร้างสรรค์ หรือความอบอุ่นต่อคนรอบข้าง',
      ja: '生まれた季節の星や自然の要素（火・水・風・土など）から、あなたの生まれ持った優しさや得意なリズムを知る知恵です。',
      ko: '태어난 계절의 별과 자연의 기운(불·물·바람·흙 등)을 통해 나만의 고유한 매력과 편안한 리듬을 이해하는 전통 지혜예요.',
      zh: '它們根據你出生的季節與星象，用自然元素（火、水、風、土、木、金）溫柔描繪你與生俱來的性格光芒與能量節奏。',
      vi: 'Là bản đồ bầu trời và mùa sinh của bạn, dùng các yếu tố thiên nhiên (Lửa, Nước, Khí, Đất) để gọi tên nét đẹp tính cách vốn có.',
      hi: 'यह आपके जन्म के समय के सितारों और प्रकृति के तत्वों से आपके स्वाभाविक गुणों—जैसे धैर्य, स्नेह और रचनात्मकता—को समझने की प्राचीन कला है।',
      es: 'Son mapas de las estrellas y estaciones del día en que naciste, que describen tus fortalezas naturales y tu ritmo interior.',
      en: 'Zodiac signs and natural elements (Fire, Water, Air, Earth) use the season and sky of your birthday to celebrate your natural strengths and rhythm.',
    },
    everydayExample: {
      th: 'ธาตุน้ำมักเข้าใจความรู้สึกเก่ง ส่วนธาตุดินมักมั่นคงและเป็นที่พึ่งที่อบอุ่นให้คนรอบข้าง',
      ja: '水の気質はやさしい共感力、土の気質は安心感と堅実な優しさが魅力です。',
      ko: '물의 기운은 깊은 공감력이, 흙의 기운은 든든하고 따뜻한 안정감이 매력이에요.',
      zh: '水象星座通常細膩善解人意，土象則帶來溫柔踏實的安全感。',
      vi: 'Nhóm Nước giàu lòng thấu cảm, còn nhóm Đất mang lại cảm giác bình yên vững vàng.',
      hi: 'जल तत्व गहरी संवेदनशीलता देता है, और पृथ्वी तत्व स्थिरता व अपनापन।',
      es: 'Los signos de Agua sienten con empatía profunda; los de Tierra regalan calma estable.',
      en: 'Water signs shine with empathy and intuition, while Earth signs bring steady, comforting calm.',
    },
  },
  {
    id: 'dreams',
    portal: 'dream',
    accentClass: 'text-teal-700 dark:text-teal-300',
    term: {
      th: 'ความฝันมีความหมายอย่างไร?',
      ja: '夢にはどんな意味があるの？',
      ko: '꿈은 어떤 의미를 담고 있나요?',
      zh: '夢境代表什麼意思？',
      vi: 'Giấc mơ có ý nghĩa gì?',
      hi: 'सपनों का क्या अर्थ होता है?',
      es: '¿Qué significan los Sueños?',
      en: 'What do Dreams mean?',
    },
    simpleSummary: {
      th: 'ตอนเรานอนหลับ จิตใจจะจัดระเบียบความหวังและความกังวลเป็นภาพสัญลักษณ์ เช่น น้ำใสคือความสบายใจ หรือการบินคือความอยากเป็นอิสระ',
      ja: '眠っている間、心は思い出や願いをやさしい絵物語に整理します。水は癒やし、空を飛ぶ夢は自由への願いを表すことが多いです。',
      ko: '잠든 동안 마음이 하루의 감정과 소망을 그림 이야기로 정리해 보여줘요. 맑은 물은 치유, 날아오르는 꿈은 자유를 뜻하는 경우가 많아요.',
      zh: '當我們熟睡時，心靈會把一天的情緒與期待變成畫面。清澈的水常代表療癒，飛翔常象徵渴望更輕盈自在的生活。',
      vi: 'Khi bạn ngủ, tâm trí sắp xếp cảm xúc và ước mong thành hình ảnh. Nước trong thường là sự chữa lành, bay lên là khát khao nhẹ nhõm.',
      hi: 'सोते समय हमारा मन भावनाओं और आशाओं को चित्रों में बदलता है—जैसे शांत पानी मन की शुद्धि और उड़ना आज़ादी की चाह दर्शाता है।',
      es: 'Mientras duermes, tu mente ordena emociones y deseos en imágenes suaves: el agua clara habla de sanación y volar, de libertad.',
      en: 'While you rest, your mind turns feelings and hopes into gentle symbols—clear water often speaks of emotional refresh, and flying reflects a wish for freedom.',
    },
    everydayExample: {
      th: 'แม้ฝันที่น่าตกใจก็มักเป็นเพียงวิธีที่ใจช่วยระบายความเครียด เพื่อให้คุณตื่นมาเบาใจขึ้น',
      ja: '少し怖い夢も、心が疲れを外へ逃がしてくれている優しいサインです。',
      ko: '조금 놀란 꿈도 사실은 마음이 스트레스를 밖으로 풀어내려는 다정한 신호예요.',
      zh: '即使是令人緊張的夢，也往往只是心在幫你釋放壓力，醒來後反而更輕鬆。',
      vi: 'Ngay cả giấc mơ hơi hồi hộp cũng chỉ là cách trái tim xả bớt căng thẳng giúp bạn nhẹ lòng.',
      hi: 'हल्का डरावना सपना भी अक्सर मन का तनाव बाहर निकालने का कोमल तरीका होता है।',
      es: 'Incluso un sueño intenso suele ser solo tu mente liberando estrés para que descanses mejor.',
      en: 'Even a startling dream is usually your caring mind releasing old stress so you can wake up lighter.',
    },
  },
  {
    id: 'crystals',
    portal: 'crystal',
    accentClass: 'text-pink-700 dark:text-pink-300',
    term: {
      th: 'หินคริสตัลบำบัดช่วยใจได้อย่างไร?',
      ja: 'クリスタル・天然石ってなに？',
      ko: '힐링 크리스탈은 어떤 의미인가요?',
      zh: '療癒水晶是什麼？',
      vi: 'Đá tinh thể chữa lành là gì?',
      hi: 'हीलिंग क्रिस्टल क्या होते हैं?',
      es: '¿Qué son los Cristales?',
      en: 'What are Healing Crystals?',
    },
    simpleSummary: {
      th: 'คือแร่หินธรรมชาติสีสันงดงาม เช่น โรสควอตซ์สีชมพูสำหรับความเมตตาต่อตัวเอง หรืออเมทิสต์สีม่วงสำหรับพักใจให้สงบก่อนนอน',
      ja: '美しい色を持つ天然の鉱物です。ローズクォーツは自分への優しさ、アメジストは夜の安らぎを思い出すお守りのように親しまれています。',
      ko: '아름다운 빛깔의 천연 원석이에요. 로즈쿼츠는 나를 아끼는 마음, 자수정은 고요한 휴식을 떠올리게 해 주는 작은 쉼표가 됩니다.',
      zh: '大自然孕育的天然礦石。像溫柔的粉晶提醒我們好好愛自己，紫水晶則陪伴你在忙碌一天後靜下心來。',
      vi: 'Là những viên đá khoáng vật tự nhiên tuyệt đẹp. Thạch anh hồng nhắc bạn yêu thương bản thân, còn thạch anh tím giúp lòng lắng dịu.',
      hi: 'ये सुंदर प्राकृतिक रत्न हैं—जैसे गुलाबी रोज़ क्वार्ट्ज़ आत्म-प्रेम और बैंगनी एमेथिस्ट शांत नींद व सुकून की याद दिलाता है।',
      es: 'Son minerales naturales con colores serenos. El Cuarzo Rosa recuerda la ternura hacia ti misma y la Amatista invita al descanso.',
      en: 'Natural earth stones treasured as gentle touchstones: Rose Quartz reminds you to be tender with yourself, while Amethyst invites deep calm.',
    },
    everydayExample: {
      th: 'คุณสามารถเลือกคริสตัลตามอารมณ์วันนี้ เพื่อรับประโยคให้กำลังใจสั้นๆ ได้ทันที',
      ja: '今の気分に合う石を選ぶと、心が落ち着くひとことメッセージが届きます。',
      ko: '오늘 기분에 맞는 원석을 고르면 마음을 토닥이는 짧은 문장을 받을 수 있어요.',
      zh: '你可以依照今天的心情挑選一顆水晶，立刻獲得一句安撫心靈的小語。',
      vi: 'Bạn có thể chọn viên đá theo tâm trạng hôm nay để nhận ngay một lời vỗ về ấm áp.',
      hi: 'आज के मूड के अनुसार क्रिस्टल चुनें और तुरंत एक सुकून भरा संदेश पाएँ।',
      es: 'Elige un cristal según cómo te sientas hoy para recibir una frase calmante.',
      en: 'Pick a crystal matching your mood today to receive a soothing, practical reminder to breathe.',
    },
  },
  {
    id: 'birthday',
    portal: 'birthday',
    accentClass: 'text-amber-700 dark:text-amber-300',
    term: {
      th: 'เลขเส้นทางชีวิต (Life Path) คืออะไร?',
      ja: '運命数（ライフパス）とは？',
      ko: '인생 수비 번호(라이프 패스)란?',
      zh: '什麼是生命靈數？',
      vi: 'Con số chủ đạo (Life Path) là gì?',
      hi: 'भाग्यांक (लाइफ़ पाथ) क्या है?',
      es: '¿Qué es tu Número de Vida?',
      en: 'What is a Life Path Number?',
    },
    simpleSummary: {
      th: 'คือการนำตัวเลขวัน เดือน และปีเกิดของคุณมาบวกกันจนเหลือเลขหลักเดียว (1–9) เพื่อบอกธีมพลังใจและเสน่ห์เฉพาะตัวของคุณ',
      ja: '生年月日の数字を足し合わせて1〜9に導くやさしい数秘です。あなたらしい魅力や得意な生き方のヒントがわかります。',
      ko: '생년월일 숫자를 모두 더해 1~9 사이의 한 자리 숫자로 만든 번호로, 나만의 타고난 빛과 강점을 보여줍니다.',
      zh: '把你出生年月日的數字相加直到成為 1 到 9 的單數，用來溫柔認識你的天賦特質與人生主題。',
      vi: 'Là con số từ 1 đến 9 được cộng rút gọn từ ngày tháng năm sinh, hé lộ nét tỏa sáng tự nhiên và điểm mạnh của riêng bạn.',
      hi: 'आपकी जन्मतिथि के अंकों को जोड़कर बना 1 से 9 के बीच का अंक, जो आपके भीतर के विशेष गुण और जीवन-दिशा को दर्शाता है।',
      es: 'Se obtiene sumando los dígitos de tu fecha de nacimiento hasta un número del 1 al 9 que refleja tus dones especiales.',
      en: 'Simply adding the digits of your birthday down to a single number (1–9) to highlight your natural gifts and gentle life rhythm.',
    },
    everydayExample: {
      th: 'แค่กรอกวันเกิดในหน้า "วันเกิด" ระบบจะเล่าเรื่องราววันเกิดของคุณให้อ่านง่ายทันที',
      ja: '「誕生日」ページでお誕生日を入れるだけで、やさしく物語をお届けします。',
      ko: '‘생일 이야기’에서 생일을 넣기만 하면 나만의 이야기가 쉽게 펼쳐져요.',
      zh: '只要在「生日物語」輸入生日，就會為你展開專屬的溫柔介紹。',
      vi: 'Chỉ cần nhập ngày sinh ở mục Ngày sinh, câu chuyện riêng của bạn sẽ mở ra thật dễ hiểu.',
      hi: '"जन्म कहानी" में अपनी जन्म तिथि डालते ही आपका सरल और प्यारा विवरण खुल जाता है।',
      es: 'Solo escribe tu cumpleaños en "Nacimiento" y verás tu historia personal al instante.',
      en: 'Just enter your birthday in Your Birthday Story and everything unfolds in warm, everyday words.',
    },
  },
  {
    id: 'ouija',
    portal: 'ouija',
    accentClass: 'text-purple-700 dark:text-purple-300',
    term: {
      th: 'กระดานสื่อจิต (Spirit Board) คืออะไร?',
      ja: 'スピリットボードとは？',
      ko: '스피릿 보드(위자보드)란?',
      zh: '什麼是心靈感應板？',
      vi: 'Bàn Gợi Ý Tâm Linh là gì?',
      hi: 'स्पिरिट बोर्ड क्या है?',
      es: '¿Qué es el Tablero Espiritual?',
      en: 'What is the Spirit Board?',
    },
    simpleSummary: {
      th: 'คือกระดานตัวอักษรไม้ที่เคลื่อนถ้วยนำทางอย่างสงบเพื่อสะกดคำใบ้เชิงสัญลักษณ์ เหมาะสำหรับการตั้งคำถามเบาๆ และฟังเสียงสัญชาตญาณตัวเอง',
      ja: '木製の文字盤の上をプランシェットが滑るように動き、象徴的な言葉を届けてくれる静かな内省のための遊びです。',
      ko: '나무 글자판 위를 포인터가 부드럽게 움직이며 상징적인 단어를 들려주는 차분한 직관 놀이 공간이에요.',
      zh: '一塊溫潤的胡桃木字母盤，讓指針輕輕滑動拼出啟發靈感的字詞，幫助你傾聽內心的直覺。',
      vi: 'Là bảng chữ gỗ êm dịu nơi con cơ lướt nhẹ để ghép nên một từ khóa gợi mở, giúp bạn lắng nghe trực giác của mình.',
      hi: 'यह शांत लकड़ी का अक्षर-बोर्ड है जहाँ सूचक धीरे से फिसलकर एक प्रतीकात्मक संकेत शब्द बनाता है—केवल सौम्य आत्मचिंतन के लिए।',
      es: 'Un tablero de madera tallada donde la planchette se desliza con calma para deletrear una palabra inspiradora para tu intuición.',
      en: 'A serene carved-wood letter board where a brass pointer glides softly to spell a symbolic word—designed for playful reflection and calm intuition.',
    },
    everydayExample: {
      th: 'ใช้เมื่ออยากได้คำตอบสั้นๆ 1 คำ เช่น "ความหวัง" หรือ "ความกล้า" เพื่อจุดประกายใจ',
      ja: '「希望」や「勇気」など、ふとした一言ヒントがほしい時にぴったりです。',
      ko: '‘희망’이나 ‘용기’처럼 짧고 명쾌한 한 단어 힌트가 필요할 때 딱 좋아요.',
      zh: '很適合在想獲得一個簡短關鍵字（例如「勇氣」或「平靜」）的時候使用。',
      vi: 'Thật hợp khi bạn muốn nhận một từ khóa ngắn gọn như "Hy vọng" hay "Bình tĩnh".',
      hi: 'जब आपको "आशा" या "धैर्य" जैसा एक सरल शब्द संकेत चाहिए, तब यह बहुत प्यारा लगता है।',
      es: 'Ideal cuando buscas una sola palabra clave como "Calma" o "Valentía".',
      en: 'Lovely whenever you want a single poetic keyword—like "Hope" or "Patience"—to spark a gentle thought.',
    },
  },
];

interface MysticGuideDrawerProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onSelectPortal: (portal: PortalId) => void;
  onReplayWelcome: () => void;
}

export const MysticGuideDrawer: React.FC<MysticGuideDrawerProps> = ({
  open,
  lang,
  onClose,
  onSelectPortal,
  onReplayWelcome,
}) => {
  const [query, setQuery] = useState('');
  if (!open) return null;

  const copy = UI_COPY[lang];
  const q = query.trim().toLowerCase();
  const visible = q
    ? MYSTIC_GLOSSARY.filter(
        (item) =>
          item.term[lang].toLowerCase().includes(q) ||
          item.simpleSummary[lang].toLowerCase().includes(q) ||
          item.term.en.toLowerCase().includes(q)
      )
    : MYSTIC_GLOSSARY;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Gentle Guide and Glossary"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FBF9F5] dark:bg-[#151819] border-l border-teal-200/70 dark:border-teal-900/60 shadow-2xl flex flex-col"
      >
        {/* Header with calming blue-green tint */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 bg-gradient-to-r from-[#EEF6F5] to-[#EFF4FA] dark:from-[#122223] dark:to-[#131C26] flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 dark:text-teal-300">
              <BookOpen className="w-4 h-4" />
              <span>
                {t(lang, {
                  th: 'คู่มือคำศัพท์อ่านง่าย',
                  ja: 'やさしい用語ガイド',
                  ko: '쉬운 신비 용어 사전',
                  zh: '溫柔詞彙小百科',
                  vi: 'Từ Điển Dễ Hiểu',
                  hi: 'सरल शब्दकोश व मार्गदर्शिका',
                  es: 'Guía Amigable de Términos',
                  en: 'Gentle Meaning Index',
                })}
              </span>
            </div>
            <h2 className="text-lg font-display font-semibold text-stone-900 dark:text-stone-50">
              {t(lang, {
                th: 'อธิบายคำศัพท์สายมูแบบเข้าใจง่ายทุกคน',
                ja: 'むずかしい言葉をわかりやすく解説',
                ko: '어려운 점술 용어를 쉽게 풀어드려요',
                zh: '用最溫暖白話的方式認識每種占卜',
                vi: 'Giải thích đơn giản cho mọi người',
                hi: 'हर रहस्यमयी शब्द का सरल व प्यारा अर्थ',
                es: 'Explicaciones claras y cálidas para todos',
                en: 'Plain-language guide for every curious mind',
              })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-white/70 dark:hover:bg-stone-800 min-h-[40px] min-w-[40px] inline-flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search input */}
        <div className="p-4 border-b border-stone-200/80 dark:border-stone-800 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, {
                th: 'ค้นหาคำเช่น ทาโรต์, ราศี, ฝัน, คริสตัล...',
                ja: 'タロット・星座・夢・クリスタルを検索...',
                ko: '타로, 별자리, 꿈, 크리스탈 검색...',
                zh: '搜尋塔羅、星座、解夢、水晶...',
                vi: 'Tìm Tarot, Cung hoàng đạo, Giấc mơ, Đá...',
                hi: 'टैरो, राशि, सपना, क्रिस्टल खोजें...',
                es: 'Buscar Tarot, Zodíaco, Sueños, Cristales...',
                en: 'Search Tarot, Zodiac, Dreams, Crystals...',
              })}
              className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#1D2022] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onReplayWelcome();
            }}
            className="w-full py-2 px-3 rounded-lg text-xs font-medium bg-[#E8F3F1] text-teal-900 hover:bg-[#D9ECE9] dark:bg-teal-950/60 dark:text-teal-200 dark:hover:bg-teal-900/60 transition-colors text-left flex items-center justify-between"
          >
            <span>
              {t(lang, {
                th: 'เปิดขั้นตอนต้อนรับสำหรับผู้มาใหม่ (3 ขั้นตอน)',
                ja: 'はじめての案内（3ステップ）をもう一度ひらく',
                ko: '처음 오신 분을 위한 3단계 안내 다시 보기',
                zh: '重新開啟 3 步驟暖心導覽',
                vi: 'Mở lại hướng dẫn chào mừng 3 bước',
                hi: 'नए आगंतुकों का 3-चरणीय स्वागत फिर से खोलें',
                es: 'Volver a ver la bienvenida de 3 pasos',
                en: 'Replay 3-step welcome ritual',
              })}
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Glossary entries */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {visible.map((entry) => (
            <article
              key={entry.id}
              className="p-4 rounded-xl bg-white dark:bg-[#1A1D1F] border border-stone-200 dark:border-stone-800 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className={`inline-flex items-center gap-2 text-sm font-semibold ${entry.accentClass}`}>
                  <PortalVisualIcon portal={entry.portal} className="w-4 h-4" />
                  <h3>{entry.term[lang]}</h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      `${entry.term[lang]}. ${entry.simpleSummary[lang]} ${entry.everydayExample[lang]}`,
                      lang
                    )
                  }
                  aria-label={copy.speak}
                  title={copy.speak}
                  className="p-1.5 rounded-lg text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                {entry.simpleSummary[lang]}
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed pt-1 border-t border-stone-100 dark:border-stone-800">
                {entry.everydayExample[lang]}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectPortal(entry.portal);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-sky-300 hover:underline pt-0.5"
              >
                <span>{copy.openPortal}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </article>
          ))}
        </div>
      </aside>
    </div>
  );
};
