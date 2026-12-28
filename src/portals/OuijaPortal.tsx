import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Hand,
  Send,
  Share2,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language, SavedReading, UserProfile } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { buildDeepDobSynthesis } from '../lib/astrology';
import {
  playSanctuaryTone,
  speakText,
  stopSpeaking,
  subscribeSpeechSync,
} from '../lib/soundAndVoice';
import { ResilientMedia } from '../components/BrandVisuals';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { renderOuijaShareCard } from '../lib/ouijaCardCanvas';
import ouijaBoardImg from '../assets/images/wooden-spirit-ouija-board.jpg';

interface OuijaPortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
}

// Percentage coordinates calibrated to the unobstructed 16:9 wooden-spirit-ouija-board.jpg
const BOARD_COORDS: Record<string, { x: number; y: number }> = {
  YES: { x: 40, y: 27 },
  NO: { x: 60, y: 27 },
  GOODBYE: { x: 50, y: 80 },
  CENTER: { x: 50, y: 50 },
  A: { x: 26, y: 45 },
  B: { x: 30, y: 42 },
  C: { x: 34, y: 40 },
  D: { x: 38, y: 38.5 },
  E: { x: 42, y: 37.5 },
  F: { x: 46, y: 37 },
  G: { x: 50, y: 36.8 },
  H: { x: 54, y: 37 },
  I: { x: 57.5, y: 37.8 },
  J: { x: 61, y: 38.8 },
  K: { x: 65, y: 40.5 },
  L: { x: 69, y: 42.5 },
  M: { x: 73, y: 45 },
  N: { x: 26, y: 58 },
  O: { x: 30, y: 55.5 },
  P: { x: 34, y: 53.5 },
  Q: { x: 38, y: 52 },
  R: { x: 42, y: 51 },
  S: { x: 46, y: 50.2 },
  T: { x: 50, y: 50 },
  U: { x: 54, y: 50.4 },
  V: { x: 58, y: 51.4 },
  W: { x: 62, y: 52.8 },
  X: { x: 66, y: 54.5 },
  Y: { x: 70, y: 56.5 },
  Z: { x: 74, y: 58.5 },
  '0': { x: 34, y: 69 },
  '1': { x: 37.5, y: 69 },
  '2': { x: 41, y: 69 },
  '3': { x: 44.5, y: 69 },
  '4': { x: 48, y: 69 },
  '5': { x: 51.5, y: 69 },
  '6': { x: 55, y: 69 },
  '7': { x: 58.5, y: 69 },
  '8': { x: 62, y: 69 },
  '9': { x: 65.5, y: 69 },
};

interface OuijaResponse {
  sequence: string[];
  codeLabel: string;
  interpretation: Record<Language, string>;
}

const RESPONSES: OuijaResponse[] = [
  {
    sequence: ['YES', 'S', 'O', 'O', 'N'],
    codeLabel: 'YES · SOON',
    interpretation: {
      th: 'เข็มชี้หยุดที่ "YES · SOON" — กลไกเบื้องหลังเริ่มขยับแล้วก่อนที่คุณจะมองเห็น จงสังเกตสัญญาณแรกที่เกิดขึ้นจริง มิใช่คำสัญญาที่ลอยลม แล้วลงมือเมื่อจังหวะบรรจบ',
      ja: '指針は「YES · SOON」に留まった。目に見える変化の前から、構造はすでに動き始めている。言葉ではなく最初の確かな兆候を観察し、均衡が整う瞬間に動け。',
      ko: '플랑셰트가 “YES · SOON”에 멈췄습니다. 눈에 드러나기 전부터 축은 이미 기울고 있습니다. 막연한 기대가 아니라 처음 나타나는 실제 징후를 관찰하고 때를 잡으세요.',
      zh: '指針定於「YES · SOON」——在表象鬆動之前，底層的齒輪早已開始轉動。留心第一個真實出現的縫隙，而非空泛的許諾，時機將在轉瞬之間合攏。',
      vi: 'Con trỏ dừng ở "YES · SOON" — Bánh răng bên dưới đã chuyển động trước khi mắt thường kịp thấy. Hãy quan sát dấu hiệu thực tế đầu tiên thay vì lời hứa suông, rồi hành động khi tỷ lệ vừa khít.',
      hi: 'सूचक "YES · SOON" पर ठहरा है — सतह पर दिखने से पहले ही भीतर का चक्र घूम चुका है। कोरे आश्वासनों के बजाय पहले ठोस संकेत को परखें और सही क्षण पर कदम उठाएँ।',
      es: 'La plancheta se detiene en YES · SOON. El mecanismo ya gira bajo la superficie antes de hacerse visible; observa la primera señal concreta, no las promesas, y actúa cuando el ángulo se abra.',
      en: 'The planchette arrests at YES · SOON. The mechanism is already turning beneath the surface; watch for the first verifiable opening, not pleasant assurances, and move when the proportion aligns.',
    },
  },
  {
    sequence: ['W', 'A', 'I', 'T', '7'],
    codeLabel: 'WAIT · 7',
    interpretation: {
      th: 'กระดานจารึก "WAIT · 7" — การตัดสินใจก่อนแสงตกกระทบครบมุมย่อมเห็นเพียงเงาลวง จงรอเจ็ดวันให้ข้อเท็จจริงอีกด้านปรากฏชัด ความล่าช้าครั้งนี้คือเครื่องมือแห่งความแม่นยำ',
      ja: '盤面は「WAIT · 7」と刻んだ。光が全角度に届く前に測れば、影を実体と見誤る。七日待ち、欠けている事実が揃うのを確かめよ。この間合いは迷いではなく精度である。',
      ko: '보드가 “WAIT · 7”을 새겼습니다. 빛이 모든 면에 닿기 전에 재단하면 그림자를 실체로 착각합니다. 이레를 기다려 빠져 있는 사실 하나가 드러날 때 판단하세요.',
      zh: '盤面刻下「WAIT · 7」——在光線尚未照亮全部切面之前急於丈量，只會將陰影誤認作實體。靜候七日，待缺失的那一項事實浮現，這段停頓正是精準的代價。',
      vi: 'Bảng khắc chữ "WAIT · 7" — Đo đạc trước khi ánh sáng chiếu đủ góc sẽ khiến bạn nhầm bóng tối với hình khối. Hãy chờ bảy ngày để mảnh sự thật còn thiếu lộ diện; sự chậm lại này là kỷ luật của độ chính xác.',
      hi: 'बोर्ड ने "WAIT · 7" अंकित किया है — प्रकाश के सभी कोण स्पष्ट होने से पहले निर्णय लेना छाया को सत्य मानने जैसा है। सात दिन प्रतीक्षा करें ताकि छिपा हुआ तथ्य सामने आ सके।',
      es: 'El tablero traza WAIT · 7. Medir antes de que la luz toque todos los planos confunde la sombra con la forma; espera siete días hasta que emerja el dato que falta.',
      en: 'The board inscribes WAIT · 7. Measuring before light strikes every plane mistakes shadow for form; hold seven days until the missing variable surfaces. Delay here is precision, not hesitation.',
    },
  },
  {
    sequence: ['T', 'R', 'U', 'S', 'T'],
    codeLabel: 'TRUST',
    interpretation: {
      th: 'เข็มชี้สะกด "TRUST" — ดวงตาแรกของคุณมองเห็นสัดส่วนที่แท้จริงตั้งแต่วินาทีแรกแล้ว มีเพียงเสียงรบกวนภายหลังที่ทำให้เส้นร่างพร่าเลือน จงยึดมั่นในสิ่งที่คุณสังเกตเห็นด้วยตนเอง',
      ja: '指針は「TRUST」を綴った。最初に捉えた輪郭こそが正確な観察であり、後から生じた迷いは外からの雑音に過ぎない。自らの目で確かめた線を手放すな。',
      ko: '플랑셰트가 “TRUST”를 적었습니다. 처음 포착한 윤곽이 이미 정확한 관찰이었고, 뒤따른 망설임은 바깥 소음이 덧칠한 흔적일 뿐입니다. 스스로 본 선을 믿으세요.',
      zh: '指針拼出「TRUST」——你最初一眼便已看清真實的比例，後來的反覆猶疑不過是旁人雜音的疊影。信守你親眼校準過的那道線條，勿再自我推翻。',
      vi: 'Con trỏ ghép chữ "TRUST" — Cái nhìn đầu tiên của bạn đã đo đúng tỷ lệ thực; mọi do dự đến sau chỉ là nhiễu loạn từ bên ngoài. Hãy giữ vững đường nét mà chính mắt bạn đã kiểm chứng.',
      hi: 'सूचक ने "TRUST" लिखा है — आपकी पहली स्पष्ट दृष्टि ने सत्य का अनुपात पहचान लिया था; बाद का संदेह केवल बाहरी शोर है। अपने प्रत्यक्ष अवलोकन पर अडिग रहें।',
      es: 'La plancheta deletrea TRUST. Tu primera observación ya midió la proporción real; la duda posterior es solo ruido ajeno. Sostén la línea que viste con claridad.',
      en: 'The planchette spells TRUST. Your first unhurried observation already measured the true proportion; everything after it was borrowed noise. Hold the line your own eyes verified.',
    },
  },
  {
    sequence: ['N', 'O', 'L', 'E', 'T', 'G', 'O'],
    codeLabel: 'NO · LET GO',
    interpretation: {
      th: 'เข็มชี้หยุดนิ่งที่ "NO · LET GO" — โครงสร้างนี้แบกรับน้ำหนักไม่ได้ตั้งแต่วันวางรากฐาน ยิ่งฝืนค้ำจุนยิ่งสูญเสียแรงเปล่า จงถอนมือออกอย่างเด็ดขาดเพื่อเปิดพื้นที่ให้แบบร่างใหม่ที่มั่นคงกว่า',
      ja: '指針は「NO · LET GO」で静止した。基礎の均衡を欠いた構造を支え続ければ、消耗するだけである。潔く手を離し、より堅牢な設計のための余白を取り戻せ。',
      ko: '플랑셰트가 “NO · LET GO”에 멎었습니다. 애초에 하중을 견디지 못하는 구조를 억지로 붙들수록 힘만 소진됩니다. 미련 없이 손을 떼야 더 단단한 설계의 자리가 열립니다.',
      zh: '指針止於「NO · LET GO」——這座結構自根基便失衡，愈是勉強支撐，愈只是消耗自身心力。乾脆鬆手，才能替更經得起考驗的藍圖騰出位置。',
      vi: 'Con trỏ dừng tại "NO · LET GO" — Kết cấu này vốn mất cân bằng từ nền móng; càng gắng chống đỡ chỉ càng hao mòn lực. Hãy buông dứt khoát để dành chỗ cho một bản vẽ vững chãi hơn.',
      hi: 'सूचक "NO · LET GO" पर रुक गया है — जिसकी नींव ही असंतुलित हो, उसे थामे रखना केवल ऊर्जा का क्षय है। इसे स्पष्ट रूप से छोड़ें ताकि अधिक सुदृढ़ मार्ग के लिए स्थान बने।',
      es: 'La plancheta se detiene en NO · LET GO. Esta estructura no sostiene su propio peso; insistir solo agota tu pulso. Suelta con limpieza para despejar un diseño más sólido.',
      en: 'The planchette halts at NO · LET GO. This structure cannot bear the weight you ask of it; propping it up drains what belongs to better work. Release it cleanly and reclaim the table.',
    },
  },
  {
    sequence: ['YES', 'L', 'U', 'C', 'K', '9'],
    codeLabel: 'YES · LUCK 9',
    interpretation: {
      th: 'กระดานยืนยัน "YES · LUCK 9" — แรงลม องศา และจังหวะเวลาโคจรมาซ้อนทับกันอย่างหายาก เลข 9 คือจุดบรรจบของวัฏจักร จงใช้ความได้เปรียบนี้สร้างผลงานที่จับต้องได้ก่อนกระแสเปลี่ยนทิศ',
      ja: '盤面は「YES · LUCK 9」を告げた。風向きと角度と時が稀に見る一点で交差している。九は循環の完成を示す印。追い風が吹くうちに、形ある一手を刻み込め。',
      ko: '보드가 “YES · LUCK 9”를 확언합니다. 바람과 각도와 시기가 드물게 한 점에서 맞물렸습니다. 숫자 9는 순환의 완성을 뜻하니, 흐름이 열려 있을 때 확실한 결과를 새기세요.',
      zh: '盤面印證「YES · LUCK 9」——風向、角度與時序罕見地匯聚於同一支點。九為週期完滿之數，趁勢頭未轉之前，將此刻的順風鑄成可長存的實績。',
      vi: 'Bảng xác nhận "YES · LUCK 9" — Gió, góc độ và thời điểm đang hội tụ hiếm thấy tại cùng một trục. Số 9 đánh dấu điểm tròn đầy của chu kỳ; hãy khắc thành quả hữu hình trước khi dòng chảy đổi hướng.',
      hi: 'बोर्ड "YES · LUCK 9" की पुष्टि करता है — हवा, दिशा और समय का दुर्लभ संगम बना है। अंक 9 चक्र की पूर्णता का प्रतीक है; धारा बदलने से पहले ठोस परिणाम गढ़ लें।',
      es: 'El tablero confirma YES · LUCK 9. Corriente, ángulo y momento convergen en un punto poco común; el 9 sella la culminación del ciclo. Aprovecha el impulso mientras dura.',
      en: 'The planchette confirms YES · LUCK 9. Wind, angle, and timing rarely intersect on the same meridian; 9 marks the seal of a completed cycle. Convert this momentum into durable form before the tide shifts.',
    },
  },
  {
    sequence: ['A', 'S', 'K', 'C', 'A', 'L', 'M'],
    codeLabel: 'ASK CALM',
    interpretation: {
      th: 'กระดานจารึก "ASK CALM" — น้ำที่ขุ่นย่อมสะท้อนเงาเพี้ยน อย่าถามคำตอบในยามที่อารมณ์ยังสั่นไหว จงวางปากกาลงหนึ่งอึดใจ แล้วคำถามที่แท้จริงซึ่งซ่อนอยู่เบื้องหลังจะปรากฏชัดเจนเอง',
      ja: '盤面は「ASK CALM」を示した。波立つ水面は正しい輪郭を映さない。感情が揺れているうちに答えを急ぐな。一拍置いて視線を静めれば、本当に問うべき核心が浮かび上がる。',
      ko: '보드가 “ASK CALM”을 새겼습니다. 일렁이는 수면은 결코 사물의 윤곽을 바르게 비추지 못합니다. 한 호흡 멈춰 시선을 고요히 가라앉히면, 진짜 물어야 할 핵심이 드러납니다.',
      zh: '盤面寫下「ASK CALM」——翻湧的水面映不出準確的輪廓。莫在心緒未定時急索定論，停筆片刻，藏在焦慮背後的真正問題自會顯形。',
      vi: 'Bảng viết "ASK CALM" — Mặt nước xao động không bao giờ phản chiếu đúng đường nét. Đừng ép câu trả lời khi tâm trí còn nhiễu; lùi một nhịp để câu hỏi thật sự bên dưới tự lộ diện.',
      hi: 'बोर्ड ने "ASK CALM" लिखा है — चंचल जल कभी सही प्रतिबिंब नहीं दिखाता। व्याकुल मन से उत्तर न टटोलें; एक क्षण ठहरें, तब भीतर छिपा वास्तविक प्रश्न स्पष्ट हो उठेगा।',
      es: 'El tablero deletrea ASK CALM. El agua agitada nunca refleja una línea exacta; detén el pulso un instante y la verdadera pregunta saldrá a la superficie sin distorsión.',
      en: 'The board spells ASK CALM. Disturbed water never reflects a true line; stop forcing an answer while the surface trembles. Step back one breath and the real question beneath the noise will sharpen.',
    },
  },
];

const QUICK_QUESTIONS: Record<Language, string[]> = {
  th: [
    'ฉันควรก้าวเดินหน้าต่อในเรื่องนี้หรือไม่?',
    'มีคำใบ้สำคัญอะไรที่ฉันควรมองเห็นตอนนี้?',
    'ความตั้งใจที่ทำอยู่จะออกดอกออกผลไหม?',
    'ถึงเวลาปล่อยวางเรื่องเก่าแล้วหรือยัง?',
  ],
  ja: [
    'この計画を前へ進めるべきでしょうか？',
    '今の私が見落としているヒントは何ですか？',
    'これまでの努力は実を結びますか？',
    '古い迷いを手放す時期でしょうか？',
  ],
  ko: [
    '지금 고민 중인 일을 앞으로 밀고 나가도 될까요?',
    '지금 내게 가장 필요한 핵심 힌트는 무엇인가요?',
    '그동안의 노력이 좋은 결실로 이어질까요?',
    '오래된 걱정을 이제 내려놓아야 할 때인가요?',
  ],
  zh: [
    '我應該繼續推進心中這件事嗎？',
    '此刻我最該留意的關鍵提示是什麼？',
    '我最近的努力很快會開花結果嗎？',
    '現在是放下舊執念的好時機嗎？',
  ],
  vi: [
    'Tôi có nên tiếp tục tiến bước với điều đang nghĩ không?',
    'Có dấu hiệu tinh tế nào tôi đang bỏ lỡ lúc này không?',
    'Nỗ lực bền bỉ của tôi liệu có sớm đơm hoa kết trái?',
    'Đã đến lúc buông bỏ một nỗi bận lòng cũ chưa?',
  ],
  hi: [
    'क्या मुझे अपने मन के इस विचार पर आगे बढ़ना चाहिए?',
    'अभी मैं किस सूक्ष्म संकेत को अनदेखा कर रहा/रही हूँ?',
    'क्या मेरे निरंतर प्रयास शीघ्र सफल होंगे?',
    'क्या पुरानी चिंता को छोड़ने का समय आ गया है?',
  ],
  es: [
    '¿Debo avanzar con lo que tengo en mente?',
    '¿Qué señal sutil estoy pasando por alto ahora?',
    '¿Dará frutos pronto mi esfuerzo constante?',
    '¿Es momento de soltar una vieja preocupación?',
  ],
  en: [
    'Should I move forward with what is on my mind?',
    'What subtle hint am I overlooking right now?',
    'Will my steady effort bear fruit soon?',
    'Is it time to release an old attachment?',
  ],
};

const TRENDING_QUESTIONS: Record<Language, string[]> = {
  th: [
    'ใครหรือสิ่งใดกำลังจะเข้ามาเปลี่ยนทิศทางของฉันเร็วๆ นี้?',
    'ความจริงข้อไหนที่ฉันควรยอมรับในวันนี้?',
    'เส้นทางที่ฉันเลือกอยู่ตอนนี้ตรงกับโชคชะตาไหม?',
    'มีข้อความเงียบงันอะไรที่อยากฝากถึงฉันคืนนี้?',
  ],
  ja: [
    '近いうちに私の流れを変える存在や出来事はありますか？',
    '今日、私が受け入れるべき静かな真実とは何ですか？',
    '今の選択は本来の運命と響き合っていますか？',
    '今夜、私に届いている無言のメッセージは何ですか？',
  ],
  ko: [
    '곧 나의 흐름을 바꿀 인연이나 전환점이 다가오고 있나요?',
    '오늘 내가 마주해야 할 조용한 진실은 무엇인가요?',
    '지금 선택한 길이 나의 운명과 맞닿아 있나요?',
    '오늘 밤 내게 전해지는 침묵의 메시지는 무엇인가요?',
  ],
  zh: [
    '近期會有什麼人或轉折改變我的方向？',
    '今天有哪一個真相是我該靜心接受的？',
    '我目前所選的道路是否與命運契合？',
    '今晚有什麼無聲的訊息想傳遞給我？',
  ],
  vi: [
    'Ai hoặc bước ngoặt nào sắp thay đổi hướng đi của tôi?',
    'Sự thật thầm lặng nào tôi nên đón nhận hôm nay?',
    'Con đường tôi đang chọn có hòa hợp với vận mệnh không?',
    'Có thông điệp lặng lẽ nào gửi đến tôi đêm nay không?',
  ],
  hi: [
    'कौन सा मोड़ या संकेत जल्द मेरी दिशा बदलने वाला है?',
    'आज मुझे कौन-सा शांत सत्य स्वीकार करना चाहिए?',
    'क्या मेरा चुना हुआ मार्ग मेरे भाग्य से मेल खाता है?',
    'आज रात मेरे लिए कौन-सा मौन संदेश है?',
  ],
  es: [
    '¿Qué giro o encuentro cambiará pronto mi camino?',
    '¿Qué verdad silenciosa necesito aceptar hoy?',
    '¿Está alineada mi elección actual con mi destino?',
    '¿Qué mensaje callado me aguarda esta noche?',
  ],
  en: [
    'What turning point is quietly approaching my path?',
    'What unspoken truth should I face today?',
    'Is my current choice aligned with my fate?',
    'What hidden message waits for me tonight?',
  ],
};

export const OuijaPortal: React.FC<OuijaPortalProps> = ({
  lang,
  profile,
  onSaveReading,
  onConsumeDeepPass,
  onOpenPasses,
}) => {
  const copy = UI_COPY[lang];
  const [question, setQuestion] = useState('');
  const [activeQuestion, setActiveQuestion] = useState('');
  const [planchettePos, setPlanchettePos] = useState(BOARD_COORDS.CENTER);
  const [spelledTokens, setSpelledTokens] = useState<string[]>([]);
  const [isMoving, setIsMoving] = useState(false);
  const [currentResponse, setCurrentResponse] = useState<OuijaResponse | null>(null);
  const [responseNonce, setResponseNonce] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [boardAutoVoice, setBoardAutoVoice] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [isStageFocused, setIsStageFocused] = useState(false);
  const [ouijaCardUrl, setOuijaCardUrl] = useState<string | null>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [trendingSeed] = useState(() => Math.floor(Math.random() * 4));
  const inputWrapperRef = useRef<HTMLDivElement | null>(null);
  const timeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!suggestionsOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (inputWrapperRef.current && !inputWrapperRef.current.contains(e.target as Node)) {
        setSuggestionsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSuggestionsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [suggestionsOpen]);

  const dropdownSuggestions = useMemo(() => {
    const quick = QUICK_QUESTIONS[lang] || QUICK_QUESTIONS.en;
    const trendingPool = TRENDING_QUESTIONS[lang] || TRENDING_QUESTIONS.en;
    const trending = [
      trendingPool[trendingSeed % trendingPool.length],
      trendingPool[(trendingSeed + 2) % trendingPool.length],
    ].filter((item) => !quick.includes(item));

    const allItems = [
      ...quick.map((text) => ({ text, kind: 'quick' as const })),
      ...trending.map((text) => ({ text, kind: 'trending' as const })),
    ];

    const q = question.trim().toLowerCase();
    if (!q) return allItems;
    const filtered = allItems.filter((item) => item.text.toLowerCase().includes(q));
    return filtered.length > 0 ? filtered : allItems;
  }, [lang, question, trendingSeed]);

  const clearTimers = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  };

  useEffect(() => {
    const unsub = subscribeSpeechSync((s) => {
      if (!s.active) setIsSpeaking(false);
    });
    return () => {
      unsub();
      clearTimers();
      stopSpeaking();
    };
  }, []);

  const askBoard = (rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed) return;

    clearTimers();
    stopSpeaking();
    setIsSpeaking(false);
    setIsSaved(false);
    setIsDeepUnlocked(false);
    setActiveQuestion(trimmed);
    setSpelledTokens([]);
    setCurrentResponse(null);
    setIsMoving(true);
    setIsStageFocused(true);

    const hash =
      trimmed.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
      Math.floor(Math.random() * RESPONSES.length);
    const chosen = RESPONSES[hash % RESPONSES.length];

    playSanctuaryTone('wood', profile.soundFx);

    chosen.sequence.forEach((token, stepIdx) => {
      const tId = window.setTimeout(() => {
        const coord = BOARD_COORDS[token] || BOARD_COORDS.CENTER;
        setPlanchettePos(coord);
        setSpelledTokens((prev) => [...prev, token]);
        playSanctuaryTone(token === 'YES' || token === 'NO' ? 'bell' : 'wood', profile.soundFx);

        if (stepIdx === chosen.sequence.length - 1) {
          const endId = window.setTimeout(() => {
            setIsMoving(false);
            setCurrentResponse(chosen);
            setResponseNonce((n) => n + 1);
          }, 500);
          timeoutsRef.current.push(endId);
        }
      }, 400 + stepIdx * 640);
      timeoutsRef.current.push(tId);
    });
  };

  const sayGoodbye = () => {
    clearTimers();
    stopSpeaking();
    setIsSpeaking(false);
    setIsMoving(false);
    setPlanchettePos(BOARD_COORDS.GOODBYE);
    playSanctuaryTone('bell', profile.soundFx);
  };

  const spokenText = currentResponse
    ? `${currentResponse.codeLabel}. ${currentResponse.interpretation[lang]}`
    : '';

  const toggleInBoardSpeak = () => {
    if (!spokenText) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(
        spokenText,
        lang,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false),
        { steadySlow: true }
      );
    }
  };

  const handleOpenOuijaCard = () => {
    if (!currentResponse) return;
    try {
      const url = renderOuijaShareCard({
        codeLabel: currentResponse.codeLabel,
        sequence: currentResponse.sequence,
        question: activeQuestion || undefined,
        interpretation: currentResponse.interpretation[lang],
        deepInsight: isDeepUnlocked
          ? buildDeepDobSynthesis(profile.dob, lang, currentResponse.codeLabel)
          : undefined,
        lang,
      });
      setOuijaCardUrl(url);
    } catch {
      // Canvas unavailable
    }
  };

  const handleDownloadOuijaCard = () => {
    if (!ouijaCardUrl || !currentResponse) return;
    const slug = currentResponse.codeLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const link = document.createElement('a');
    link.href = ouijaCardUrl;
    link.download = `karmakura-ouija-${slug}.png`;
    link.click();
  };

  const handleShareOuijaCard = async () => {
    if (!ouijaCardUrl || !currentResponse) return;
    try {
      const slug = currentResponse.codeLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const res = await fetch(ouijaCardUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-ouija-${slug}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: currentResponse.codeLabel,
          text: currentResponse.interpretation[lang],
          files: [file],
        });
        return;
      }
    } catch {
      // Fall back to direct PNG download
    }
    handleDownloadOuijaCard();
  };

  const breadcrumbLabel =
    activeQuestion || currentResponse?.codeLabel || t(lang, {
      th: 'กระดานวิญญาณ',
      ja: 'スピリットボード',
      ko: '스피릿 보드',
      zh: '胡桃木靈盤',
      vi: 'Bảng Cầu Cơ',
      hi: 'स्पिरिट बोर्ड',
      es: 'Tablero Espiritual',
      en: 'Spirit Board',
    });

  const setupContent = (
    <div className="space-y-4">
      <PortalHeroBanner
        portal="ouija"
        lang={lang}
        profile={profile}
        imageSrc={ouijaBoardImg}
      />

      {/* Clean Ask Form with Integrated Click/Tap Suggestion Dropdown */}
      <div className="relative z-30 pb-4 border-b border-black/10 dark:border-white/10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSuggestionsOpen(false);
            askBoard(question);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div ref={inputWrapperRef} className="relative flex-1 min-w-0">
            <input
              type="text"
              value={question}
              autoComplete="off"
              aria-expanded={suggestionsOpen}
              aria-haspopup="listbox"
              aria-controls="ouija-question-suggestions"
              onFocus={() => setSuggestionsOpen(true)}
              onClick={() => setSuggestionsOpen(true)}
              onChange={(e) => {
                setQuestion(e.target.value);
                setSuggestionsOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSuggestionsOpen(false);
                }
              }}
              placeholder={t(lang, {
                th: 'ถามกระดาน...',
                ja: '盤に問いかける...',
                ko: '보드에 질문하기...',
                zh: '向靈盤發問...',
                vi: 'Hỏi bảng cầu cơ...',
                hi: 'बोर्ड से पूछें...',
                es: 'Pregunta al tablero...',
                en: 'Ask the board...',
              })}
              className="w-full px-4 py-2.5 text-sm sm:text-base rounded-xl bg-white/90 dark:bg-[#111524] border border-black/12 dark:border-white/14 text-[#181A22] dark:text-[#F2EDE2] placeholder:text-[#7E8294] focus:outline-none focus:border-[#D4AF6A] min-h-[44px]"
            />

            {suggestionsOpen && (
              <div
                id="ouija-question-suggestions"
                role="listbox"
                aria-label={t(lang, {
                  th: 'คำถามแนะนำสำหรับกระดาน',
                  ja: 'おすすめの質問',
                  ko: '추천 질문',
                  zh: '靈盤提問建議',
                  vi: 'Câu hỏi gợi ý',
                  hi: 'सुझाए गए प्रश्न',
                  es: 'Preguntas sugeridas',
                  en: 'Suggested questions',
                })}
                className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl overflow-hidden bg-[#FBF8F2]/96 dark:bg-[#110A14]/96 backdrop-blur-2xl border border-black/12 dark:border-[#D4AF6A]/28 shadow-[0_22px_54px_rgba(0,0,0,0.68)] p-1.5"
              >
                <div className="px-3 py-1.5 flex items-center justify-between text-[11px] font-medium text-[#666A7C] dark:text-[#C9B799]/80">
                  <span>
                    {t(lang, {
                      th: 'คำถามยอดนิยม · แตะเพื่อถามทันที',
                      ja: '人気の問いかけ · タップしてすぐ開始',
                      ko: '인기 질문 · 탭하여 바로 묻기',
                      zh: '熱門提問 · 輕點立即發問',
                      vi: 'Gợi ý phổ biến · Chạm để hỏi ngay',
                      hi: 'लोकप्रिय प्रश्न · तुरंत पूछने के लिए टैप करें',
                      es: 'Preguntas populares · Toca para consultar',
                      en: 'Suggested prompts · Tap to ask immediately',
                    })}
                  </span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                  {dropdownSuggestions.map((item) => (
                    <button
                      key={item.text}
                      type="button"
                      role="option"
                      aria-selected={question === item.text}
                      disabled={isMoving}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setQuestion(item.text);
                        setSuggestionsOpen(false);
                        askBoard(item.text);
                      }}
                      className="w-full px-3 py-2.5 text-left text-xs sm:text-sm text-[#1F2230] dark:text-[#F2ECE2] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] active:bg-[#D4AF6A]/15 rounded-xl flex items-center gap-2.5 transition-colors disabled:opacity-50"
                    >
                      <Sparkles
                        className={`w-3.5 h-3.5 shrink-0 ${
                          item.kind === 'trending'
                            ? 'text-[#B88A3B] dark:text-[#F3DFB6]'
                            : 'text-[#8C90A4] dark:text-white/45'
                        }`}
                      />
                      <span className="leading-snug flex-1">{item.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              disabled={!question.trim() || isMoving}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] disabled:opacity-50 transition-colors whitespace-nowrap min-h-[44px]"
            >
              <Send className="w-4 h-4" />
              <span>
                {t(lang, {
                  th: 'ถามกระดาน',
                  ja: '問いかける',
                  ko: '질문하기',
                  zh: '向靈盤發問',
                  vi: 'Hỏi Bảng Cầu Cơ',
                  hi: 'बोर्ड से पूछें',
                  es: 'Consultar',
                  en: 'Ask Board',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={sayGoodbye}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-black/12 dark:border-white/14 bg-white/80 dark:bg-[#111524] text-[#3F4354] dark:text-[#D5CFC2] hover:border-[#D4AF6A]/60 transition-colors whitespace-nowrap min-h-[44px]"
            >
              <Hand className="w-4 h-4" />
              <span>Goodbye</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const stageContent = (
    <div
      className={`grid grid-cols-1 lg:grid-cols-12 items-start ${
        isStageFocused ? 'max-w-5xl mx-auto w-full gap-4 lg:gap-6' : 'gap-6 lg:gap-8'
      }`}
    >
      <div className="lg:col-span-8 min-w-0">
        <div className="neon-trace-box rounded-[26px] overflow-hidden border border-[#C9A25E]/32 bg-[#14110E] shadow-[0_24px_60px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(234,213,167,0.16)]">
          {/* UPPER: Framed Walnut Spirit Instrument with Soft Sepia-Bronze Edge Blending */}
          <div
            className={`relative w-full select-none overflow-hidden ${
              isStageFocused ? 'aspect-[16/9] max-h-[38vh] lg:max-h-[43vh]' : 'aspect-[16/9]'
            }`}
          >
            <ResilientMedia
              src={ouijaBoardImg}
              alt="Hand-carved wooden walnut Ouija spirit board with inlaid brass moon phases on Karmakura"
              fallbackTitle="Karmakura Walnut Spirit Board"
              width={1376}
              height={768}
              loading="lazy"
              className="w-full h-full object-cover sepia-[0.14] contrast-[1.04]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_54%,rgba(18,16,14,0.72)_100%)] pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#12100E]/28 via-transparent to-[#14110E]/75 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-2.5 rounded-[18px] border border-[#C9A25E]/22 pointer-events-none"
            />

            {/* Animated Brass Planchette Lens gliding across all letters, numbers & GOODBYE */}
            <div
              className="absolute inset-0 pointer-events-none transition-transform duration-700 ease-out z-10"
              style={{
                transform: `translate3d(${planchettePos.x - 50}%, ${planchettePos.y - 50}%, 0)`,
              }}
              aria-hidden="true"
            >
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-13 sm:w-14 sm:h-17 drop-shadow-[0_6px_16px_rgba(0,0,0,0.75)]">
                <svg viewBox="0 0 80 96" fill="none" className="w-full h-full">
                  <path
                    d="M40 4C54 24 72 48 68 72C65 86 53 92 40 92C27 92 15 86 12 72C8 48 26 24 40 4Z"
                    fill="#F5EFE2"
                    fillOpacity="0.92"
                    stroke="#D4AF6A"
                    strokeWidth="3"
                  />
                  <circle
                    cx="40"
                    cy="52"
                    r="16"
                    fill="#1C1917"
                    fillOpacity="0.2"
                    stroke="#D4AF6A"
                    strokeWidth="2.4"
                  />
                  <circle cx="40" cy="18" r="3" fill="#D4AF6A" />
                </svg>
              </div>
            </div>
          </div>

          {/* LOWER APRON (Seamless Renaissance Smoked-Glass Codex Chamber) */}
          <div className={isStageFocused ? 'p-3.5 sm:p-4 bg-gradient-to-b from-[#181410] to-[#12100E] border-t border-[#C9A25E]/26 space-y-2.5' : 'p-4 sm:p-5 bg-gradient-to-b from-[#181410] to-[#12100E] border-t border-[#C9A25E]/26 space-y-3.5'}>
            {/* Top Strip: Spelled Sign + Calm Voice Wave + Replay / Auto-Speak Mute */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#D4AF6A]/15 border border-[#D4AF6A]/35 text-[#D4AF6A] shrink-0">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-mono-tabular text-xs sm:text-sm font-semibold tracking-[0.18em] text-[#E8C987] whitespace-normal leading-snug">
                    {currentResponse
                      ? currentResponse.codeLabel
                      : spelledTokens.length > 0
                        ? spelledTokens.join(' · ')
                        : 'SPIRIT CHAMBER'}
                  </div>
                  {activeQuestion && (
                    <div className="text-xs text-[#B5AEA1] whitespace-normal leading-snug">
                      {activeQuestion}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isSpeaking && (
                  <div
                    aria-label="Speaking aloud"
                    className="flex items-end gap-0.5 h-5 px-2 rounded-lg bg-[#D4AF6A]/15 border border-[#D4AF6A]/35"
                  >
                    <span className="w-1 h-3 rounded-full bg-[#D4AF6A] voice-bar-pulse" style={{ animationDelay: '0ms' }} />
                    <span className="w-1 h-4 rounded-full bg-[#E8C987] voice-bar-pulse" style={{ animationDelay: '160ms' }} />
                    <span className="w-1 h-2.5 rounded-full bg-[#D4AF6A] voice-bar-pulse" style={{ animationDelay: '320ms' }} />
                  </div>
                )}

                {currentResponse && (
                  <button
                    type="button"
                    onClick={toggleInBoardSpeak}
                    aria-label={isSpeaking ? 'Stop voice' : 'Speak again'}
                    title={isSpeaking ? copy.stop : copy.speak}
                    className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-colors ${
                      isSpeaking
                        ? 'bg-[#D4AF6A] border-[#D4AF6A] text-[#0E111D]'
                        : 'bg-[#D4AF6A]/15 border-[#D4AF6A]/45 text-[#E8C987] hover:bg-[#D4AF6A]/25'
                    }`}
                  >
                    {isSpeaking ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const next = !boardAutoVoice;
                    setBoardAutoVoice(next);
                    if (!next) {
                      stopSpeaking();
                      setIsSpeaking(false);
                    }
                  }}
                  aria-label={boardAutoVoice ? 'Auto voice on' : 'Auto voice muted'}
                  title={boardAutoVoice ? 'Auto voice on' : 'Auto voice muted'}
                  className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-colors ${
                    boardAutoVoice
                      ? 'bg-[#64A99A]/18 border-[#64A99A]/45 text-[#8CD4C4]'
                      : 'bg-white/5 border-white/15 text-[#8C877C]'
                  }`}
                >
                  {boardAutoVoice ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Slow-and-Steady Auto-Write & Auto-Speak Text Chamber */}
            <div className={isStageFocused ? 'min-h-[60px] flex flex-col justify-center' : 'min-h-[76px] flex flex-col justify-center'}>
              {isMoving ? (
                <div className="flex items-center gap-3 text-[#E8C987]">
                  <span className="w-2 h-2 rounded-full bg-[#D4AF6A] animate-pulse shrink-0" />
                  <p className="text-sm sm:text-base font-medium tracking-wide text-[#F2EDE2]">
                    {spelledTokens.length > 0
                      ? spelledTokens.join(' · ')
                      : t(lang, {
                          th: 'กำลังเคลื่อนถ้วยนำทางบนกระดาน...',
                          ja: 'プランシェットが文字盤を滑っています...',
                          ko: '플랑셰트가 글자판 위를 움직이고 있습니다...',
                          zh: '指針正在胡桃木靈盤上緩緩滑動...',
                          vi: 'Con trỏ đang lướt nhẹ trên bảng...',
                          hi: 'सूचक बोर्ड पर धीरे-धीरे चल रहा है...',
                          es: 'La plancheta se desliza lentamente...',
                          en: 'The planchette is gliding across the board...',
                        })}
                  </p>
                </div>
              ) : currentResponse ? (
                <TypewriterText
                  key={`ouija-board-${responseNonce}-${currentResponse.codeLabel}-${lang}`}
                  text={currentResponse.interpretation[lang]}
                  spokenText={spokenText}
                  lang={lang}
                  speedMs={48}
                  autoSpeak={boardAutoVoice}
                  steadySlow
                  observatoryDark
                  hideSkip
                  onSpeechChange={setIsSpeaking}
                  className="font-codex text-[#F3ECE0] text-[17px] sm:text-[19px] font-medium leading-relaxed"
                />
              ) : (
                <p className="text-xs sm:text-sm text-[#B5AEA1] leading-relaxed">
                  {t(lang, {
                    th: 'แตะคำถามด้านบนหรือพิมพ์คำถามของคุณ — คำตอบจะเขียนและอ่านออกเสียงอย่างสงบช้าๆ ชัดเจนในช่องนี้ทันที',
                    ja: '質問を選ぶか入力すると、この盤面チャンバーに答えがゆっくり書き出され、自動的に朗読されます。',
                    ko: '위 질문을 선택하거나 입력하면 이 보드 창 안에서 답이 천천히 써지며 자동으로 낭독됩니다.',
                    zh: '點選或輸入問題後，指引將直接在此靈盤視窗內緩緩書寫並自動柔和朗讀。',
                    vi: 'Chọn hoặc nhập câu hỏi phía trên — câu trả lời sẽ tự động viết chậm rãi và đọc vang ngay trong khung này.',
                    hi: 'ऊपर प्रश्न चुनें या लिखें — उत्तर यहीं धीरे-धीरे लिखा जाएगा और स्वतः सुनाया जाएगा।',
                    es: 'Elige o escribe una pregunta: la respuesta se escribirá y narrará despacio con calma aquí debajo del tablero.',
                    en: 'Tap a question or ask your own — the answer writes itself slowly and speaks aloud inside this recessed board chamber.',
                  })}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Reflection Card, Save & Deep Synthesis */}
      <div
        className={`lg:col-span-4 neon-trace-box rounded-[26px] liquid-glass bg-[#171310]/88 border border-[#C9A25E]/24 ${
          isStageFocused ? 'p-4 sm:p-5 space-y-4' : 'p-5 sm:p-6 space-y-5'
        }`}
      >
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-[26px] font-display font-semibold text-[#F3ECE0] tracking-[-0.01em] leading-snug">
            {currentResponse
              ? currentResponse.codeLabel
              : isMoving
                ? t(lang, {
                    th: 'กำลังรับสัญญาณ...',
                    ja: 'メッセージを受信中...',
                    ko: '메시지를 수신 중...',
                    zh: '正在感應訊息...',
                    vi: 'Đang nhận tín hiệu...',
                    hi: 'संकेत प्राप्त हो रहा है...',
                    es: 'Recibiendo señal...',
                    en: 'Listening to the board...',
                  })
                : t(lang, {
                    th: 'ตั้งจิตนิ่งแล้วเลือกคำถาม',
                    ja: '静かに問いを選んでください',
                    ko: '차분히 질문을 선택해 보세요',
                    zh: '靜下心來，選擇你的提問',
                    vi: 'Tĩnh tâm và chọn câu hỏi',
                    hi: 'मन शांत करें और प्रश्न पूछें',
                    es: 'Centra tu mente y pregunta',
                    en: 'Center your mind and ask',
                  })}
          </h2>
        </div>

        {currentResponse && isDeepUnlocked && (
          <div className="p-3.5 rounded-2xl bg-[#12100E]/75 border border-[#C9A25E]/30 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#EAD5A7]/80">
              {copy.deepInsightUnlocked}
            </div>
            <TypewriterText
              key={`ouija-deep-${responseNonce}-${lang}`}
              text={buildDeepDobSynthesis(profile.dob, lang, currentResponse.codeLabel)}
              lang={lang}
              speedMs={40}
              autoSpeak={boardAutoVoice}
              steadySlow
              className="font-codex text-[15px] sm:text-base leading-relaxed text-[#E5DFD3]"
            />
          </div>
        )}

        {currentResponse ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleOpenOuijaCard}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#D4AF6A]/45 bg-[#D4AF6A]/10 text-[#6F511A] dark:text-[#F2D590] hover:bg-[#D4AF6A]/18 transition-colors min-h-[42px]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'แชร์การ์ดกระดานวิญญาณ (9:16)',
                  ja: 'ボードカードをシェア (9:16)',
                  ko: '보드 카드 공유 (9:16)',
                  zh: '分享靈盤卡 (9:16)',
                  vi: 'Chia sẻ thẻ cầu cơ (9:16)',
                  hi: 'बोर्ड कार्ड शेयर करें (9:16)',
                  es: 'Compartir tarjeta (9:16)',
                  en: 'Share 9:16 Spirit Board Card',
                })}
              </span>
            </button>
            <ReadingActionsBar
              lang={lang}
              isSpeaking={isSpeaking}
              isSaved={isSaved}
              isDeepUnlocked={isDeepUnlocked}
              deepPasses={profile.deepPasses}
              onToggleSpeak={toggleInBoardSpeak}
              onSave={() => {
                onSaveReading({
                  portal: 'ouija',
                  title: `${currentResponse.codeLabel} — ${activeQuestion}`,
                  summary: currentResponse.interpretation[lang],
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
              moduleId="ouija"
              lang={lang}
              readingTitle={`${currentResponse.codeLabel}${activeQuestion ? ` — ${activeQuestion}` : ''}`}
              readingSummary={currentResponse.interpretation[lang]}
              readingHighlight={currentResponse.codeLabel}
            />
          </div>
        ) : (
          <p className="text-xs sm:text-sm leading-relaxed text-[#5A5F72] dark:text-[#B5AEA1]">
            {t(lang, {
              th: 'เลือกคำถามลัด 1 ครั้งหรือพิมพ์คำถามของคุณเอง จากนั้นรับชมถ้วยไม้เคลื่อนที่และฟังคำตอบอ่านช้าๆ อย่างชัดเจน',
              ja: 'クイック質問をタップするか入力すると、プランシェットが文字を指し示し、下のチャンバーで静かに読み上げます。',
              ko: '질문을 선택하거나 입력하면 플랑셰트가 글자를 가리킨 뒤 아래 창에서 천천히 읽어 드립니다.',
              zh: '輕點快速提問或輸入你的疑問，指針完成滑動後將緩慢書寫並柔和朗讀指引。',
              vi: 'Chạm câu hỏi gợi ý hoặc nhập câu hỏi của bạn để xem con trỏ lướt và nghe lời giải chậm rãi.',
              hi: 'कोई प्रश्न चुनें या लिखें; सूचक चलने के बाद नीचे उत्तर धीरे-धीरे लिखा और सुनाया जाएगा।',
              es: 'Elige o escribe tu pregunta; al terminar la plancheta, la cámara inferior escribirá y leerá la respuesta con calma.',
              en: 'Pick a quick question or write your own. Watch the brass planchette glide across every letter and listen as your reading unfolds below.',
            })}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
    <SpellPuffStage
      portalId="ouija"
      lang={lang}
      isCollapsed={isStageFocused}
      breadcrumbText={breadcrumbLabel}
      onExpand={() => setIsStageFocused(false)}
      extraBreadcrumbActions={
        <div className="flex items-center gap-1.5">
          {currentResponse && (
            <button
              type="button"
              onClick={handleOpenOuijaCard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B88A3B]/42 bg-[#FBF8F1]/96 dark:bg-[#151826]/95 text-xs font-semibold text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] min-h-[38px] whitespace-nowrap transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
              <span>
                {t(lang, { th: 'การ์ด', ja: 'カード', ko: '카드', zh: '分享卡', vi: 'Thẻ', hi: 'कार्ड', es: 'Tarjeta', en: 'Card' })}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={sayGoodbye}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B88A3B]/42 bg-[#FBF8F1]/96 dark:bg-[#151826]/95 text-xs font-semibold text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] min-h-[38px] whitespace-nowrap transition-colors"
          >
            <Hand className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
            <span>Goodbye</span>
          </button>
        </div>
      }
      setupContent={setupContent}
      stageContent={stageContent}
    />

    {ouijaCardUrl && currentResponse && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Spirit Board Share Card"
        onClick={() => setOuijaCardUrl(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm rounded-2xl bg-[#16100E] border border-[#D4AF6A]/45 p-4 shadow-2xl space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#F6EFE2]">
              {t(lang, {
                th: 'การ์ดกระดานวิญญาณ (9:16)',
                ja: 'スピリットボードカード（9:16）',
                ko: '스피릿 보드 카드 (9:16)',
                zh: '靈盤分享卡（9:16）',
                vi: 'Thẻ bảng cầu cơ (9:16)',
                hi: 'स्पिरिट बोर्ड कार्ड (9:16)',
                es: 'Tarjeta espiritual (9:16)',
                en: 'Spirit Board Card (9:16)',
              })}
            </span>
            <button
              type="button"
              onClick={() => setOuijaCardUrl(null)}
              aria-label="Close spirit board card"
              className="p-1.5 rounded-lg text-[#B5AEA1] hover:bg-white/10 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#090608] max-h-[65dvh] flex items-center justify-center">
            <img
              src={ouijaCardUrl}
              alt={`${currentResponse.codeLabel} spirit board card`}
              className="w-full h-auto max-h-[65dvh] object-contain"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadOuijaCard}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10 min-h-[42px]"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, { th: 'ดาวน์โหลด PNG', ja: 'PNG保存', ko: 'PNG 저장', zh: '下載 PNG', vi: 'Tải PNG', hi: 'PNG सहेजें', es: 'Descargar', en: 'Download PNG' })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleShareOuijaCard()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] min-h-[42px]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, { th: 'แชร์สตอรี่', ja: 'シェア', ko: '공유하기', zh: '分享限動', vi: 'Chia sẻ', hi: 'शेयर करें', es: 'Compartir', en: 'Share Story' })}
              </span>
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
