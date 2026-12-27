import React, { useEffect, useRef, useState } from 'react';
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
      th: 'กระดานชี้ไปที่ "YES · SOON" — สิ่งที่คุณตั้งจิตถามมีแนวโน้มเปิดทางในเร็ววัน ขอให้รักษาความนิ่งและเตรียมพร้อมรับสัญญาณแรก',
      ja: '盤面は「YES · SOON」を示しました。問いかけたことは近いうちに静かに動き出します。焦らず受け取る準備を。',
      ko: '보드가 “YES · SOON”을 가리켰습니다. 마음에 품은 일이 머지않아 열릴 징조입니다. 차분히 맞이할 준비를 하세요.',
      zh: '碟仙指針滑向「YES · SOON」——你心中牽掛之事即將迎來溫柔轉機，請保持平靜並留意第一個契機。',
      vi: 'Con trỏ lướt tới "YES · SOON" — Điều bạn hỏi đang âm thầm chín muồi và sắp mở lối; hãy giữ tâm tĩnh để đón tín hiệu đầu tiên.',
      hi: 'सूचक "YES · SOON" की ओर बढ़ा है — आपने जो प्रश्न पूछा है उसका शुभ द्वार शीघ्र खुलने वाला है, शांत रहकर पहले संकेत का स्वागत करें।',
      es: 'La plancheta se desliza hacia YES · SOON. Lo que preguntas está madurando en silencio; mantente atento a la primera señal.',
      en: 'The planchette glides to YES · SOON. What you asked is ripening quietly—stay attentive to the first subtle opening.',
    },
  },
  {
    sequence: ['W', 'A', 'I', 'T', '7'],
    codeLabel: 'WAIT · 7',
    interpretation: {
      th: 'กระดานสะกดคำว่า "WAIT · 7" — ยังไม่ใช่จังหวะรีบร้อน รออีก 7 วันหรือรอข้อมูลอีกชิ้นให้ครบ แล้วทางเลือกจะชัดขึ้นมาก',
      ja: '「WAIT · 7」と綴られました。今は急ぐより7日ほど様子を見ると、隠れていた条件が自然に整います。',
      ko: '“WAIT · 7”이 새겨졌습니다. 서두르기보다 약 7일 정도 흐름을 지켜보면 부족했던 조각이 맞춰집니다.',
      zh: '盤面拼出「WAIT · 7」——現在不必操之過急，靜候 7 天或等待最後一塊關鍵訊息到位，答案會自然明朗。',
      vi: 'Bảng ghép nên "WAIT · 7" — Chưa cần vội vàng lúc này; hãy chờ khoảng 7 ngày để mảnh ghép còn thiếu tự xuất hiện.',
      hi: 'बोर्ड ने "WAIT · 7" दर्शाया है — जल्दबाज़ी न करें; सात दिन प्रतीक्षा करने पर एक महत्वपूर्ण जानकारी स्वतः स्पष्ट हो जाएगी।',
      es: 'El tablero deletrea WAIT · 7. Dale siete días a esta situación para asentarse; un detalle clave está en camino.',
      en: 'The board spells WAIT · 7. Give this question seven days to settle—one missing detail is still arriving.',
    },
  },
  {
    sequence: ['T', 'R', 'U', 'S', 'T'],
    codeLabel: 'TRUST',
    interpretation: {
      th: 'กระดานสะกดคำว่า "TRUST" — คำตอบแรกที่แวบขึ้นในใจคุณนั้นถูกต้องแล้ว อย่าให้ความลังเลจากภายนอกมาบดบัง',
      ja: '「TRUST」と示されました。最初に胸に浮かんだ直感こそが答えです。自分を信じて一歩を選んで。',
      ko: '“TRUST”를 가리켰습니다. 처음 마음속에 떠오른 직감이 옳습니다. 바깥 소음보다 내면을 믿으세요.',
      zh: '指針拼出「TRUST」——你心裡浮現的第一道平靜直覺早已給出答案，請溫柔相信自己。',
      vi: 'Con trỏ ghép thành "TRUST" — Trực giác bình tĩnh đầu tiên trong lòng bạn đã đúng rồi; đừng để tiếng ồn bên ngoài làm lung lay.',
      hi: 'सूचक ने "TRUST" लिखा है — आपके मन में जो पहला शांत विचार आया था वही सही उत्तर है, अपने अंतर्मन पर भरोसा रखें।',
      es: 'La plancheta deletrea TRUST. Tu primer instinto sereno ya guarda la respuesta; confía en tu voz interior.',
      en: 'The planchette spells TRUST. Your very first calm instinct already holds the answer—do not second-guess it.',
    },
  },
  {
    sequence: ['N', 'O', 'L', 'E', 'T', 'G', 'O'],
    codeLabel: 'NO · LET GO',
    interpretation: {
      th: 'กระดานชี้ "NO · LET GO" — ทางนี้ยังไม่เหมาะกับพลังงานของคุณในตอนนี้ การปล่อยวางจะเปิดพื้นที่ให้สิ่งที่ดีกว่าเข้ามาแทน',
      ja: '「NO · LET GO」と示されました。今は執着を手放すことで、よりふさわしい新しい流れが舞い込みます。',
      ko: '“NO · LET GO”가 나타났습니다. 지금은 억지로 붙잡기보다 내려놓을 때 더 좋은 길이 열립니다.',
      zh: '指針停在「NO · LET GO」——放下眼前的勉強與執著，就能替更適合你的好運與新局騰出空間。',
      vi: 'Con trỏ dừng ở "NO · LET GO" — Buông bỏ áp lực này sẽ mở ra khoảng trống cho một con đường tốt đẹp hơn ngay phía sau.',
      hi: 'सूचक "NO · LET GO" पर ठहरा है — इस दबाव को छोड़ने से आपके लिए एक बेहतर और अधिक शांतिपूर्ण मार्ग खुल जाएगा।',
      es: 'La plancheta se detiene en NO · LET GO. Soltar esta presión abrirá espacio para un camino mucho más sabio.',
      en: 'The planchette settles on NO · LET GO. Releasing this pressure frees room for a wiser path waiting right behind it.',
    },
  },
  {
    sequence: ['YES', 'L', 'U', 'C', 'K', '9'],
    codeLabel: 'YES · LUCK 9',
    interpretation: {
      th: 'กระดานชี้ "YES · LUCK 9" — กระแสโชคและผู้เกื้อหนุนอยู่ข้างคุณ เลข 9 เป็นสัญญาณแห่งความสำเร็จและการคุ้มครอง',
      ja: '「YES · LUCK 9」の暗示。追い風と良縁が働いています。数字9が節目と幸運の鍵です。',
      ko: '“YES · LUCK 9”를 가리켰습니다. 긍정적인 순풍과 귀인의 기운이 따릅니다. 숫자 9가 행운의 열쇠입니다.',
      zh: '盤面肯定「YES · LUCK 9」——貴人與順風正站在你這邊，數字 9 象徵圓滿吉兆與守護。',
      vi: 'Con trỏ khẳng định "YES · LUCK 9" — Luồng cát khí và quý nhân đang ủng hộ bạn; số 9 báo hiệu viên mãn và may mắn.',
      hi: 'सूचक "YES · LUCK 9" की पुष्टि करता है — शुभ ऊर्जा और सहयोगी लोग आपके पक्ष में हैं, अंक 9 पूर्णता व सौभाग्य का प्रतीक है।',
      es: 'La plancheta afirma YES · LUCK 9. Corrientes favorables rodean tu pregunta y el 9 anuncia plenitud y fortuna.',
      en: 'The planchette affirms YES · LUCK 9. Favorable currents surround your question, with 9 marking completion and luck.',
    },
  },
  {
    sequence: ['A', 'S', 'K', 'C', 'A', 'L', 'M'],
    codeLabel: 'ASK CALM',
    interpretation: {
      th: 'กระดานสะกดคำว่า "ASK CALM" — ลองหายใจช้าๆ และมองเรื่องนี้ด้วยใจที่เป็นกลาง คำตอบที่อ่อนโยนกว่าเดิมซ่อนอยู่ตรงหน้า',
      ja: '「ASK CALM」と示されました。一息ついて穏やかな視点で見直すと、優しい解決策がすぐ近くに見つかります。',
      ko: '“ASK CALM”이 나타났습니다. 숨을 고르고 차분히 바라보면 생각보다 부드러운 해답이 가까이 있습니다.',
      zh: '盤面拼出「ASK CALM」——先深呼吸放慢腳步，用平和的心重新看這件事，一個更溫柔的解法就在眼前。',
      vi: 'Bảng ghép chữ "ASK CALM" — Hãy hít thở chậm lại một nhịp; giải pháp nhẹ nhàng hơn đang ở rất gần ngay trước mắt bạn.',
      hi: 'बोर्ड ने "ASK CALM" लिखा है — एक शांत गहरी साँस लें; चिंता के पार एक सरल और कोमल समाधान आपके बहुत करीब है।',
      es: 'El tablero deletrea ASK CALM. Toma una respiración serena; una solución más amable está más cerca de lo que crees.',
      en: 'The board spells ASK CALM. Step back for one quiet breath—a gentler solution sits closer than worry admits.',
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
  const timeoutsRef = useRef<number[]>([]);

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

      {/* 1-Tap Question Presets & Ask Form */}
      <div className="space-y-3 pb-4 border-b border-black/10 dark:border-white/10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askBoard(question);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t(lang, {
              th: 'พิมพ์คำถามสั้นๆ หรือแตะเลือกคำถามลัดด้านล่าง...',
              ja: '短い質問を入力するか、下のクイック質問をタップ...',
              ko: '짧은 질문을 입력하거나 아래 간편 질문을 탭하세요...',
              zh: '輸入簡短問題，或輕點下方的快速提問...',
              vi: 'Nhập câu hỏi ngắn hoặc chạm câu hỏi gợi ý bên dưới...',
              hi: 'संक्षिप्त प्रश्न लिखें या नीचे दिए त्वरित प्रश्न पर टैप करें...',
              es: 'Escribe una pregunta breve o toca una pregunta rápida abajo...',
              en: 'Type a brief question or tap one of the quick questions below...',
            })}
            className="flex-1 px-4 py-2.5 text-sm sm:text-base rounded-xl bg-white/90 dark:bg-[#111524] border border-black/12 dark:border-white/14 text-[#181A22] dark:text-[#F2EDE2] placeholder:text-[#7E8294] focus:outline-none focus:border-[#D4AF6A] min-h-[44px]"
          />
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

        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS[lang].map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={isMoving}
              onClick={() => {
                setQuestion(preset);
                askBoard(preset);
              }}
              className="px-3 py-1.5 text-xs sm:text-sm font-medium rounded-xl border border-black/10 dark:border-white/12 bg-white/80 dark:bg-[#111524] text-[#3F4354] dark:text-[#D5CFC2] hover:border-[#D4AF6A]/60 hover:text-[#181A22] dark:hover:text-[#F2EDE2] transition-colors text-left min-h-[38px]"
            >
              {preset}
            </button>
          ))}
        </div>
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
        <div className="neon-trace-box rounded-2xl overflow-hidden border border-[#D4AF6A]/40 bg-[#150E0A] shadow-2xl">
          {/* UPPER: 100% Unobstructed Carved Walnut Spirit Board + Gliding Planchette */}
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
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-[#150E0A]/55 pointer-events-none"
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

          {/* LOWER APRON (Seamless inside the same board frame — NEVER covers any board letters!) */}
          <div className={isStageFocused ? 'p-3.5 sm:p-4 bg-gradient-to-b from-[#17110E] to-[#0D101B] border-t border-[#D4AF6A]/30 space-y-2.5' : 'p-4 sm:p-5 bg-gradient-to-b from-[#17110E] to-[#0D101B] border-t border-[#D4AF6A]/30 space-y-3.5'}>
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
                  className="text-[#F2EDE2] text-sm sm:text-base font-medium leading-relaxed"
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
        className={`lg:col-span-4 neon-trace-box rounded-2xl bg-white/85 dark:bg-[#111524] border border-black/10 dark:border-white/10 ${
          isStageFocused ? 'p-4 sm:p-5 space-y-4' : 'p-5 sm:p-6 space-y-5'
        }`}
      >
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-[#181A22] dark:text-[#F2EDE2]">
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
          <div className="p-3.5 rounded-xl bg-[#F6F2EA] dark:bg-white/5 border border-[#D4AF6A]/35 space-y-1.5">
            <div className="text-xs font-semibold text-[#8A6D3B] dark:text-[#D4AF6A]">
              {copy.deepInsightUnlocked}
            </div>
            <TypewriterText
              key={`ouija-deep-${responseNonce}-${lang}`}
              text={buildDeepDobSynthesis(profile.dob, lang, currentResponse.codeLabel)}
              lang={lang}
              speedMs={40}
              autoSpeak={boardAutoVoice}
              steadySlow
              className="text-xs sm:text-sm leading-relaxed text-[#2C2F3A] dark:text-[#E5DFD3]"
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
