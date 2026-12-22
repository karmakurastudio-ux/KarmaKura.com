import React, { useEffect, useState } from 'react';
import { RefreshCw, Wind, Check, Sparkles, BookHeart } from 'lucide-react';
import { Language, LifeTopic, LocalizedText } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { EmpowermentLogEntry } from '../lib/firebase';
import { playSanctuaryTone } from '../lib/soundAndVoice';
import { InlinePlayButton } from './InlinePlayButton';

interface SelfEmpowermentStudioProps {
  lang: Language;
  focusTopic: LifeTopic;
  soundFx: boolean;
  logs: EmpowermentLogEntry[];
  onSaveLog: (entry: Omit<EmpowermentLogEntry, 'id' | 'createdAt'>) => void;
}

interface ReframeCard {
  topic: LifeTopic;
  heavyThought: LocalizedText;
  reframe: LocalizedText;
  microAction: LocalizedText;
}

const REFRAME_CARDS: ReframeCard[] = [
  {
    topic: 'family',
    heavyThought: {
      th: 'รู้สึกเหมือนต้องแบกความคาดหวังของคนในบ้านไว้คนเดียว',
      ja: '家族の期待をひとりで背負い込んでいる気がする',
      ko: '가족의 기대를 나 혼자 다 감당해야 할 것 같아요',
      zh: '總覺得家人的期待都壓在我一個人肩上',
      vi: 'Cảm thấy như mình phải gánh kỳ vọng của cả gia đình một mình',
      hi: 'लगता है परिवार की सारी उम्मीदों का बोझ अकेले मुझ पर है',
      es: 'Siento que llevo solo las expectativas de toda mi familia',
      en: 'It feels like I have to carry my whole family’s expectations alone.',
    },
    reframe: {
      th: 'ความรักไม่ได้แปลว่าคุณต้องฝืนจนหมดแรง การตั้งขอบเขตอย่างอ่อนโยนช่วยให้คุณรักคนในบ้านได้อย่างยั่งยืนขึ้น',
      ja: '愛することは無理をし続けることではありません。優しい境界線こそが、家族を長く大切にする力になります。',
      ko: '사랑은 나를 소진시키는 것이 아닙니다. 따뜻한 경계선이 가족과 나 모두를 오래 지켜 줍니다.',
      zh: '愛家人不代表要耗盡自己；溫柔而清楚的界線，才能讓彼此長久相愛。',
      vi: 'Yêu thương không có nghĩa là tự làm mình kiệt sức; ranh giới dịu dàng giúp bạn thương gia đình bền lâu hơn.',
      hi: 'प्रेम का अर्थ स्वयं को थकाना नहीं है; कोमल और स्पष्ट सीमाएँ रिश्तों को अधिक स्वस्थ रखती हैं।',
      es: 'Amar no significa agotarte; poner límites amables te permite cuidar mejor de los tuyos.',
      en: 'Love does not require burning yourself out. Gentle boundaries make your care stronger and lasting.',
    },
    microAction: {
      th: 'วันนี้พูดคำว่า "ขอพักสัก 15 นาทีนะ" โดยไม่รู้สึกผิดอย่างน้อย 1 ครั้ง',
      ja: '今日は罪悪感なく「15分だけ休憩するね」と自分に許してあげましょう。',
      ko: '오늘은 미안해하지 않고 나만의 15분 휴식을 한 번 허락해 주세요.',
      zh: '今天安心給自己 15 分鐘安靜休息，不必感到愧疚。',
      vi: 'Hôm nay hãy tự cho mình 15 phút nghỉ ngơi trọn vẹn mà không áy náy.',
      hi: 'आज बिना किसी अपराधबोध के अपने लिए 15 मिनट का शांत विश्राम लें।',
      es: 'Hoy regálate 15 minutos de pausa real sin culpa.',
      en: 'Give yourself 15 quiet minutes today without apologizing for needing rest.',
    },
  },
  {
    topic: 'work',
    heavyThought: {
      th: 'รู้สึกเหมือนทำเท่าไหร่ก็ยังไม่ดีพอ และก้าวช้ากว่าคนอื่น',
      ja: 'どれだけ頑張っても足りない気がして、周りと比べて焦ってしまう',
      ko: '아무리 노력해도 부족하고 남들보다 뒤처진 기분이 들어요',
      zh: '總覺得做得不夠好，好像比別人都慢了一步',
      vi: 'Cảm thấy cố gắng bao nhiêu vẫn chưa đủ và chậm hơn người khác',
      hi: 'लगता है जितनी भी मेहनत करूँ कम है और मैं दूसरों से पीछे हूँ',
      es: 'Siento que nunca es suficiente y que voy más lento que los demás',
      en: 'It feels like no matter how hard I work, I am still falling behind.',
    },
    reframe: {
      th: 'คุณไม่ได้ช้ากว่าใคร คุณกำลังสร้างความชำนาญในจังหวะของตัวเอง ทุกความก้าวหน้าเล็กๆ ล้วนมีความหมายจริง',
      ja: '遅れているのではありません。あなたは自分のペースで確かな実力を育てています。小さな前進も確かな成果です。',
      ko: '뒤처진 것이 아니라 나만의 속도로 단단한 실력을 쌓는 중입니다. 오늘의 작은 진전도 분명한 성취예요.',
      zh: '你並沒有落後，只是在自己的節奏裡扎實累積實力；每一個小進度都算數。',
      vi: 'Bạn không hề chậm lại—bạn đang xây nền vững chắc theo nhịp riêng của mình.',
      hi: 'आप पीछे नहीं हैं—आप अपनी गति से स्थायी कौशल गढ़ रहे हैं; हर छोटा कदम मायने रखता है।',
      es: 'No vas tarde: estás construyendo maestría a tu propio ritmo, y cada pequeño avance cuenta.',
      en: 'You are not behind—you are building durable skill at your own pace, and every small step counts.',
    },
    microAction: {
      th: 'เลือกงานสำคัญที่สุดเพียง 1 ชิ้น ทำแค่ 10 นาทีแรก แล้วชื่นชมตัวเองทันที',
      ja: '今日一番大事な作業を1つだけ選び、最初の10分だけ着手してみましょう。',
      ko: '가장 중요한 일 딱 하나만 골라 첫 10분만 가볍게 시작해 보세요.',
      zh: '只挑最重要的一件事，先專心做 10 分鐘，完成就給自己肯定。',
      vi: 'Chọn đúng 1 việc quan trọng nhất và bắt đầu 10 phút đầu tiên thật nhẹ nhàng.',
      hi: 'केवल एक सबसे ज़रूरी काम चुनें और उसके पहले 10 मिनट शांति से पूरे करें।',
      es: 'Elige solo una tarea clave y dedícale los primeros 10 minutos con calma.',
      en: 'Pick just one meaningful task, work on it for 10 calm minutes, and acknowledge your effort.',
    },
  },
  {
    topic: 'financial',
    heavyThought: {
      th: 'กังวลเรื่องค่าใช้จ่ายจนไม่กล้าหวังถึงความสบายใจในอนาคต',
      ja: 'お金の不安が頭から離れず、未来を明るく描けない',
      ko: '지출과 재정 걱정 때문에 앞날이 막막하게 느껴져요',
      zh: '被開銷與財務壓力追著跑，很難對未來感到安心',
      vi: 'Lo lắng về tiền bạc khiến mình khó thấy bình an cho tương lai',
      hi: 'पैसों और खर्चों की चिंता से भविष्य को लेकर मन भारी रहता है',
      es: 'La preocupación económica no me deja respirar tranquilo sobre el futuro',
      en: 'Money worries make it hard to imagine feeling safe and free ahead.',
    },
    reframe: {
      th: 'ความชัดเจนเพียงเล็กน้อยช่วยลดความกลัวได้มหาศาล คุณมีความสามารถในการเรียนรู้ ปรับตัว และค่อยๆ สร้างความมั่นคงใหม่ได้เสมอ',
      ja: '小さな見える化が不安を大きく和らげます。あなたには立て直し、堅実な豊かさを育て直す力があります。',
      ko: '작은 정리 하나가 불안을 크게 줄여 줍니다. 당신에게는 다시 균형을 세우고 풍요를 만들어 갈 힘이 있습니다.',
      zh: '哪怕整理清楚一小步，焦慮就會大幅下降；你始終擁有調整節奏、重建穩健財務的能力。',
      vi: 'Chỉ cần nhìn rõ từng bước nhỏ, nỗi lo sẽ dịu đi rất nhiều; bạn luôn đủ khả năng xây lại nền tảng vững vàng.',
      hi: 'छोटी सी स्पष्ट योजना भी बड़े डर को कम करती है; आपमें फिर से स्थिरता बनाने की पूरी क्षमता है।',
      es: 'Un poco de claridad disuelve gran parte del miedo; siempre tienes la capacidad de reconstruir estabilidad.',
      en: 'A small dose of clarity shrinks fear dramatically. You have the resourcefulness to rebuild steady ground.',
    },
    microAction: {
      th: 'จดรายจ่ายที่ตัดได้ 1 รายการ หรือแยกเงินออมเล็กๆ วันนี้เพื่อยืนยันพลังควบคุมของคุณ',
      ja: '今日見直せる小さな支出を1つ書き出すか、少額でも未来用の貯蓄に分けてみましょう。',
      ko: '오늘 줄일 수 있는 작은 지출 1가지를 적거나 소액이라도 나를 위해 따로 모아 보세요.',
      zh: '寫下一個本週能省下的小開銷，或存下一筆小額安心金，找回掌控感。',
      vi: 'Ghi ra 1 khoản chi nhỏ có thể tinh gọn hoặc cất riêng một khoản tiết kiệm nhỏ hôm nay.',
      hi: 'आज एक छोटा अनावश्यक खर्च नोट करें या थोड़ी-सी बचत अलग रखकर आत्मविश्वास बढ़ाएँ।',
      es: 'Identifica un pequeño gasto prescindible o aparta un monto simbólico hoy para recuperar control.',
      en: 'Trim one minor expense or set aside even a symbolic amount today to reclaim a sense of agency.',
    },
  },
  {
    topic: 'relationship',
    heavyThought: {
      th: 'กลัวการถูกเข้าใจผิดหรือกลัวว่าความจริงใจของเราจะไม่ถูกมองเห็น',
      ja: '誤解されるのが怖くて、素直な気持ちを伝えられない',
      ko: '오해받거나 내 진심이 닿지 않을까 봐 마음을 닫게 돼요',
      zh: '害怕被誤解，或擔心自己的真心沒有被好好看見',
      vi: 'Sợ bị hiểu lầm hoặc sợ sự chân thành của mình không được lắng nghe',
      hi: 'डर लगता है कि मेरी सच्ची भावनाएँ गलत न समझ ली जाएँ',
      es: 'Temo ser malinterpretado o que mi sinceridad no sea valorada',
      en: 'I worry about being misunderstood or giving sincerity that goes unseen.',
    },
    reframe: {
      th: 'ความจริงใจของคุณคือคุณค่าในตัวมันเอง คนที่พร้อมรับฟังคุณอย่างแท้จริงจะเข้าใจเมื่อคุณสื่อสารอย่างสงบและชัดเจน',
      ja: 'あなたの誠実さそのものが美しい強みです。落ち着いた一言が、本当に大切な人との信頼を深めます。',
      ko: '당신의 진심은 그 자체로 귀한 가치입니다. 차분하고 분명한 한마디가 진짜 인연을 깊게 이어 줍니다.',
      zh: '你的真誠本身就極具份量；溫和而坦率地說出需求，會讓真正珍惜你的人更靠近。',
      vi: 'Sự chân thành của bạn tự nó đã rất đáng quý; lời nói bình tĩnh và rõ ràng sẽ kết nối đúng người.',
      hi: 'आपकी सच्चाई स्वयं आपकी शक्ति है; शांत और स्पष्ट संवाद सच्चे लोगों को आपके करीब लाता है।',
      es: 'Tu sinceridad tiene valor por sí misma; hablar con calma y claridad acerca a quienes de verdad te escuchan.',
      en: 'Your sincerity carries quiet dignity. Calm, clear expression draws the people who truly meet you halfway.',
    },
    microAction: {
      th: 'ส่งข้อความสั้นๆ ที่อบอุ่นและซื่อตรง 1 ข้อความ โดยเริ่มจากคำว่า "ฉันรู้สึก..."',
      ja: '「私はこう感じているよ」と穏やかに始める短いメッセージを1つ伝えてみましょう。',
      ko: '“나는 이렇게 느껴”로 시작하는 부드럽고 솔직한 한 문장을 전해 보세요.',
      zh: '用「我的感受是…」開頭，溫和地寫下一句真誠的話。',
      vi: 'Viết một lời nhắn ngắn chân thành bắt đầu bằng “Mình cảm thấy…” thật nhẹ nhàng.',
      hi: '“मैं ऐसा महसूस करता/करती हूँ...” से शुरू होने वाला एक शांत, सच्चा संदेश साझा करें।',
      es: 'Expresa una frase breve y honesta empezando con “Yo siento…” en tono sereno.',
      en: 'Share one brief, honest sentence starting with “I feel…” instead of holding it inside.',
    },
  },
  {
    topic: 'peace',
    heavyThought: {
      th: 'ความคิดในหัววนเวียนไม่หยุดจนรู้สึกเหนื่อยล้าทางใจ',
      ja: '頭の中で考えが止まらず、心がすっかり疲れてしまった',
      ko: '머릿속 생각이 꼬리를 물고 이어져 마음이 너무 지쳤어요',
      zh: '腦中思緒轉個不停，讓身心都覺得好疲倦',
      vi: 'Suy nghĩ cứ xoay vòng mãi khiến tâm trí kiệt sức',
      hi: 'दिमाग़ में विचार रुक नहीं रहे और मन बहुत थका हुआ है',
      es: 'Los pensamientos dan vueltas sin parar y me siento agotado por dentro',
      en: 'My thoughts keep looping nonstop and my mind feels worn out.',
    },
    reframe: {
      th: 'คุณไม่จำเป็นต้องแก้ทุกคำถามของชีวิตให้จบในคืนนี้ แค่วางความคิดลงแล้วอยู่กับลมหายใจตรงหน้าก็เพียงพอแล้ว',
      ja: '今夜すべてに答えを出す必要はありません。いまこの一呼吸に身を委ねるだけで十分です。',
      ko: '오늘 밤 모든 답을 다 찾을 필요는 없습니다. 지금 이 한 번의 호흡에 머무는 것만으로도 충분해요.',
      zh: '你不需要在今晚解開人生所有的題目；先回到此刻這一口緩慢的呼吸，就已經很好。',
      vi: 'Bạn không cần giải quyết mọi chuyện ngay hôm nay; chỉ cần trở về với hơi thở lúc này là đủ.',
      hi: 'आपको आज ही हर सवाल का हल नहीं खोजना है; बस इस एक शांत श्वास में ठहरना पर्याप्त है।',
      es: 'No necesitas resolver toda tu vida hoy; volver a esta respiración tranquila ya es suficiente.',
      en: 'You do not have to solve your entire future tonight. Returning to one steady breath right now is enough.',
    },
    microAction: {
      th: 'ลองหายใจเข้า 4 วินาที กลั้น 4 วินาที ผ่อนออกช้าๆ 6 วินาที สัก 3 รอบ',
      ja: '4秒吸って、4秒止め、6秒かけてゆっくり吐く呼吸を3回だけ行いましょう。',
      ko: '4초 들이마시고 4초 멈춘 뒤 6초간 천천히 내쉬는 호흡을 3번만 해 보세요.',
      zh: '跟著旁邊的節奏：吸氣 4 秒、停留 4 秒、吐氣 6 秒，輕輕做 3 回合。',
      vi: 'Hít vào 4 giây, giữ 4 giây, thở ra chậm 6 giây trong 3 nhịp liên tiếp.',
      hi: '4 सेकंड श्वास लें, 4 सेकंड रोकें और 6 सेकंड धीरे छोड़ें—बस 3 बार दोहराएँ।',
      es: 'Inhala 4 segundos, sostén 4 y exhala lento en 6 segundos durante 3 ciclos.',
      en: 'Try three slow cycles of 4s inhale, 4s hold, and 6s exhale in the breath pacer.',
    },
  },
];

const QUICK_VOWS: LocalizedText[] = [
  {
    th: 'ฉันเลือกเดินหน้าทีละก้าวอย่างใจเย็นและเชื่อมั่นในตัวเอง',
    ja: '私は焦らず一歩ずつ、自分の力を信じて進みます。',
    ko: '나는 조급해하지 않고 내 힘을 믿으며 한 걸음씩 나아갑니다.',
    zh: '我選擇相信自己，以平靜而堅定的步伐走好今天的一小步。',
    vi: 'Tôi tin vào sức mạnh bên trong mình và bước tiếp từng bước bình tĩnh.',
    hi: 'मैं अपने भीतर की शक्ति पर विश्वास रखते हुए शांत भाव से आगे बढ़ता/बढ़ती हूँ।',
    es: 'Confío en mi fortaleza interior y avanzo hoy con paso sereno.',
    en: 'I trust my inner steadiness and move forward one calm step today.',
  },
  {
    th: 'ฉันคู่ควรกับความสงบ ความเคารพ และโอกาสดีๆ ที่กำลังเข้ามา',
    ja: '私は穏やかさと尊重、そして訪れる良いご縁を受け取る価値があります。',
    ko: '나는 평온함과 존중, 그리고 다가올 좋은 기회를 누릴 자격이 있습니다.',
    zh: '我值得擁有平靜、被尊重的關係，以及正在靠近的好機會。',
    vi: 'Tôi xứng đáng với sự bình an, tôn trọng và những cơ hội tốt đẹp phía trước.',
    hi: 'मैं शांति, सम्मान और आने वाले शुभ अवसरों का पूर्ण अधिकारी हूँ।',
    es: 'Merezco paz, respeto y las buenas oportunidades que vienen en camino.',
    en: 'I am worthy of calm, respect, and the good opportunities unfolding ahead.',
  },
  {
    th: 'วันนี้ฉันให้อภัยตัวเองในเรื่องที่ผ่านมา และเริ่มต้นใหม่ด้วยใจเบาสบาย',
    ja: '過去の自分を優しく許し、軽やかな心で今日を新しく始めます。',
    ko: '지나간 나를 따뜻하게 용서하고 가벼운 마음으로 오늘을 새로 시작합니다.',
    zh: '今天我溫柔原諒過去的自己，帶著輕盈的心重新出發。',
    vi: 'Hôm nay tôi dịu dàng tha thứ cho chính mình và bắt đầu lại thật nhẹ lòng.',
    hi: 'आज मैं बीते कल को क्षमा कर हल्के व उज्ज्वल मन से नई शुरुआत करता/करती हूँ।',
    es: 'Hoy me perdono con amabilidad y comienzo este día con el corazón liviano.',
    en: 'Today I forgive my past self gently and begin anew with a lighter heart.',
  },
];

export const SelfEmpowermentStudio: React.FC<SelfEmpowermentStudioProps> = ({
  lang,
  focusTopic,
  soundFx,
  logs,
  onSaveLog,
}) => {
  const copy = UI_COPY[lang];
  const [activeTab, setActiveTab] = useState<'reframe' | 'breath' | 'wins'>('reframe');
  const [cardOffset, setCardOffset] = useState(0);
  const [revealed, setRevealed] = useState(true);
  const [winDraft, setWinDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  // Breath pacer state: 4s inhale -> 4s hold -> 6s exhale (14s cycle)
  const [breathing, setBreathing] = useState(false);
  const [breathTick, setBreathTick] = useState(0);
  const [cyclesDone, setCyclesDone] = useState(0);

  useEffect(() => {
    if (!breathing) return;
    const timer = window.setInterval(() => {
      setBreathTick((prev) => {
        const next = prev + 1;
        if (next % 14 === 0) {
          setCyclesDone((c) => c + 1);
          playSanctuaryTone('chime', soundFx);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathing, soundFx]);

  const baseIdx = Math.max(0, REFRAME_CARDS.findIndex((c) => c.topic === focusTopic));
  const activeCard = REFRAME_CARDS[(baseIdx + cardOffset) % REFRAME_CARDS.length];

  const phaseSec = breathTick % 14;
  const breathPhase: 'inhale' | 'hold' | 'exhale' =
    phaseSec < 4 ? 'inhale' : phaseSec < 8 ? 'hold' : 'exhale';
  const phaseCountdown =
    breathPhase === 'inhale' ? 4 - phaseSec : breathPhase === 'hold' ? 8 - phaseSec : 14 - phaseSec;

  const breathPhaseLabel =
    breathPhase === 'inhale'
      ? t(lang, { th: 'หายใจเข้าช้าๆ', ja: 'ゆっくり吸う', ko: '천천히 들이마시기', zh: '緩緩吸氣', vi: 'Hít vào chậm', hi: 'धीरे श्वास लें', es: 'Inhala lento', en: 'Inhale slowly' })
      : breathPhase === 'hold'
      ? t(lang, { th: 'พักลมหายใจเบาๆ', ja: 'やさしく止める', ko: '부드럽게 멈추기', zh: '輕柔停留', vi: 'Giữ nhịp nhẹ', hi: 'सहज रुकें', es: 'Sostén suave', en: 'Hold gently' })
      : t(lang, { th: 'ผ่อนลมหายใจออกยาวๆ', ja: '長く吐き出す', ko: '길게 내쉬기', zh: '慢慢吐氣放鬆', vi: 'Thở ra thật êm', hi: 'धीरे श्वास छोड़ें', es: 'Exhala despacio', en: 'Exhale slowly' });

  const handleSaveEmpowerment = (kind: 'reframe' | 'vow' | 'breath' | 'win', prompt: string, note: string) => {
    if (!note.trim()) return;
    onSaveLog({
      kind,
      topic: focusTopic,
      prompt: prompt.slice(0, 240),
      note: note.trim().slice(0, 600),
    });
    playSanctuaryTone('chime', soundFx);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <section className="rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 overflow-hidden">
      {/* Header + 3 Interactive Self-Empowerment Tabs */}
      <div className="px-5 py-4 sm:px-6 border-b border-stone-200 dark:border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {t(lang, {
                th: 'มุมเสริมพลังใจและฝึกความมั่นใจประจำวัน',
                ja: '毎日のセルフエンパワーメント・実践スタジオ',
                ko: '매일의 자기확신 · 마음 회복 스튜디오',
                zh: '每日自我賦能與內在力量練習室',
                vi: 'Góc Tự Tiếp Sức & Vững Tâm Mỗi Ngày',
                hi: 'दैनिक आत्म-सशक्तिकरण व मानसिक शांति अभ्यास',
                es: 'Estudio Diario de Empoderamiento Personal',
                en: 'Daily Self-Empowerment Practice Studio',
              })}
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-stone-900 dark:text-stone-50">
            {t(lang, {
              th: 'เปลี่ยนความกังวลเป็นความชัดเจนและการลงมือทำ',
              ja: '不安を静かな自信と小さな一歩に変える',
              ko: '막막한 걱정을 단단한 자신감과 작은 실천으로',
              zh: '把內心焦慮轉化為清澈力量與具體行動',
              vi: 'Chuyển hóa âu lo thành sự vững vàng và bước đi cụ thể',
              hi: 'चिंता को स्पष्ट आत्मविश्वास और सरल कर्म में बदलें',
              es: 'Transforma la inquietud en claridad serena y acción real',
              en: 'Turn quiet worry into calm confidence and grounded action',
            })}
          </h2>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-stone-800/80 overflow-x-auto no-scrollbar shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('reframe')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
              activeTab === 'reframe'
                ? 'bg-white dark:bg-[#191816] text-stone-900 dark:text-stone-50 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            {t(lang, {
              th: 'เปลี่ยนมุมคิด',
              ja: '思考リフレーム',
              ko: '관점 전환',
              zh: '轉念練習',
              vi: 'Đổi góc nhìn',
              hi: 'सोच परिवर्तन',
              es: 'Reencuadre',
              en: 'Reframe Mirror',
            })}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('breath')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
              activeTab === 'breath'
                ? 'bg-white dark:bg-[#191816] text-stone-900 dark:text-stone-50 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            {t(lang, {
              th: 'หายใจคลายเครียด',
              ja: '呼吸リセット',
              ko: '호흡 안정',
              zh: '呼吸靜心',
              vi: 'Nhịp thở bình an',
              hi: 'शांत श्वास',
              es: 'Respiración',
              en: 'Breath Reset',
            })}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wins')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
              activeTab === 'wins'
                ? 'bg-white dark:bg-[#191816] text-stone-900 dark:text-stone-50 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            {t(lang, {
              th: `คำมั่นใจและชัยชนะ (${logs.length})`,
              ja: `小さな達成 (${logs.length})`,
              ko: `오늘의 다짐 (${logs.length})`,
              zh: `力量宣言 (${logs.length})`,
              vi: `Lời hứa & Thành tựu (${logs.length})`,
              hi: `संकल्प व जीत (${logs.length})`,
              es: `Logros y Votos (${logs.length})`,
              en: `Vows & Wins (${logs.length})`,
            })}
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6">
        {activeTab === 'reframe' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 p-5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {t(lang, {
                    th: 'เสียงกังวลที่มักเกิดขึ้นในใจ',
                    ja: '心によぎりやすい不安の声',
                    ko: '마음속에 자주 떠오르는 걱정',
                    zh: '心裡常出現的壓力念頭',
                    vi: 'Suy nghĩ nặng lòng thường gặp',
                    hi: 'मन में आने वाला सामान्य चिंता विचार',
                    es: 'Pensamiento pesado frecuente',
                    en: 'Common heavy thought',
                  })}
                </div>
                <p className="font-display text-xl sm:text-2xl font-medium text-stone-900 dark:text-stone-100 leading-snug">
                  “{activeCard.heavyThought[lang]}”
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCardOffset((n) => n + 1);
                    setRevealed(true);
                    playSanctuaryTone('card', soundFx);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-[#1E1C1A] transition-colors min-h-[40px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>
                    {t(lang, {
                      th: 'เปลี่ยนหัวข้ออื่น',
                      ja: '別のテーマを見る',
                      ko: '다른 고민 보기',
                      zh: '換一張轉念卡',
                      vi: 'Xem thẻ khác',
                      hi: 'अगला विचार देखें',
                      es: 'Otro pensamiento',
                      en: 'Next thought',
                    })}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              {revealed && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
                      {t(lang, {
                        th: 'มุมมองใหม่ที่คืนพลังให้คุณ',
                        ja: 'あなたの力を取り戻す新しい視点',
                        ko: '나에게 힘을 되돌려 주는 새로운 시선',
                        zh: '為你找回力量的溫暖新視角',
                        vi: 'Góc nhìn mới tiếp thêm sức mạnh cho bạn',
                        hi: 'आपको शक्ति देने वाला नया दृष्टिकोण',
                        es: 'Nueva perspectiva que te devuelve fuerza',
                        en: 'Empowering reframe',
                      })}
                    </div>
                    <div className="flow-root">
                      <InlinePlayButton
                        text={`${activeCard.reframe[lang]} ${activeCard.microAction[lang]}`}
                        matchProbe={activeCard.reframe[lang]}
                        lang={lang}
                      />
                      <p className="sanctuary-prose text-stone-800 dark:text-stone-200 whitespace-normal">
                        {activeCard.reframe[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-1">
                    <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                      {t(lang, {
                        th: 'ก้าวเล็กๆ ที่ทำได้ทันทีวันนี้',
                        ja: '今日すぐできる小さな一歩',
                        ko: '오늘 바로 할 수 있는 작은 실천',
                        zh: '今天立刻就能做到的一小步',
                        vi: 'Bước nhỏ làm được ngay hôm nay',
                        hi: 'आज करने योग्य एक छोटा कदम',
                        es: 'Un paso pequeño para hoy',
                        en: 'One small action today',
                      })}
                    </div>
                    <p className="text-sm font-medium text-stone-900 dark:text-stone-100 leading-relaxed">
                      {activeCard.microAction[lang]}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleSaveEmpowerment(
                      'reframe',
                      activeCard.heavyThought[lang],
                      `${activeCard.reframe[lang]} — ${activeCard.microAction[lang]}`
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] transition-colors min-h-[42px]"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {savedNotice
                      ? copy.saved
                      : t(lang, {
                          th: 'เก็บพลังใจนี้ไว้ในบันทึก',
                          ja: 'この視点を記録に残す',
                          ko: '내 힘의 기록에 저장',
                          zh: '收藏這份轉念力量',
                          vi: 'Lưu vào sổ tiếp sức',
                          hi: 'इसे अपनी डायरी में सहेजें',
                          es: 'Guardar en mi diario',
                          en: 'Save to my empowerment log',
                        })}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'breath' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex flex-col items-center justify-center py-4">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <div
                  className="absolute inset-0 rounded-full border border-[#1E3A8A]/25 dark:border-[#C6A052]/30 transition-transform duration-1000 ease-in-out"
                  style={{
                    transform: breathing
                      ? breathPhase === 'inhale'
                        ? 'scale(1.06)'
                        : breathPhase === 'hold'
                        ? 'scale(1.06)'
                        : 'scale(0.84)'
                      : 'scale(0.92)',
                  }}
                />
                <div
                  className="w-32 h-32 rounded-full bg-[#F7F4EE] dark:bg-[#141311] border-2 border-[#1E3A8A] dark:border-[#C6A052] flex flex-col items-center justify-center text-center transition-transform duration-1000 ease-in-out"
                  style={{
                    transform: breathing
                      ? breathPhase === 'inhale'
                        ? 'scale(1.08)'
                        : breathPhase === 'hold'
                        ? 'scale(1.08)'
                        : 'scale(0.86)'
                      : 'scale(0.96)',
                  }}
                >
                  <span className="font-mono-tabular text-2xl font-semibold text-[#1E3A8A] dark:text-[#E5C878]">
                    {breathing ? `${phaseCountdown}s` : '4·4·6'}
                  </span>
                  <span className="text-xs font-medium text-stone-700 dark:text-stone-300 mt-1 px-2">
                    {breathing
                      ? breathPhaseLabel
                      : t(lang, {
                          th: 'พร้อมเริ่ม',
                          ja: '準備完了',
                          ko: '준비 완료',
                          zh: '準備開始',
                          vi: 'Sẵn sàng',
                          hi: 'तैयार',
                          es: 'Listo',
                          en: 'Ready',
                        })}
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-semibold text-stone-900 dark:text-stone-50">
                  {t(lang, {
                    th: 'จังหวะลมหายใจ 4-4-6 เพื่อปรับสมดุลระบบประสาทใน 60 วินาที',
                    ja: '60秒で自律神経を整える 4-4-6 呼吸法',
                    ko: '60초 만에 마음을 진정시키는 4-4-6 호흡법',
                    zh: '60 秒安定神經的 4-4-6 舒緩呼吸練習',
                    vi: 'Nhịp thở 4-4-6 giúp dịu thần kinh chỉ trong 60 giây',
                    hi: '60 सेकंड में मन को शांत करने वाला 4-4-6 श्वास अभ्यास',
                    es: 'Respiración 4-4-6 para calmar tu sistema nervioso en 60 segundos',
                    en: '4-4-6 Paced Breathing to steady your nervous system in 60 seconds',
                  })}
                </h3>
                <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                  {t(lang, {
                    th: 'การผ่อนลมหายใจออกให้นานกว่าหายใจเข้าช่วยส่งสัญญาณความปลอดภัยให้ร่างกาย ทำให้ตัดสินใจเรื่องงาน การเงิน หรือความรักได้นิ่งและคมชัดขึ้น',
                    ja: '吐く息を長くすることで体が安心モードに切り替わり、大切な判断も落ち着いて選べるようになります。',
                    ko: '내쉬는 숨을 길게 가져가면 몸이 안전 신호를 받아들여 중요한 결정도 훨씬 차분하게 내릴 수 있습니다.',
                    zh: '將吐氣拉長於吸氣，能溫和告訴身體「現在很安全」，讓你在做重要決定前恢復清澈與定力。',
                    vi: 'Thở ra chậm hơn hít vào giúp cơ thể thả lỏng căng thẳng và lấy lại sự sáng suốt trước mọi quyết định.',
                    hi: 'धीमा और लंबा प्रश्वास मन की बेचैनी कम करता है और जीवन के निर्णय अधिक शांत व स्पष्ट बनाता है।',
                    es: 'Alargar la exhalación le indica a tu cuerpo que estás a salvo, devolviéndote claridad para decidir.',
                    en: 'Extending your exhale signals safety to your body, restoring steady focus before important choices.',
                  })}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (breathing) {
                      setBreathing(false);
                      if (cyclesDone > 0) {
                        handleSaveEmpowerment(
                          'breath',
                          '4-4-6',
                          t(lang, {
                            th: `ฝึกหายใจคลายเครียดสำเร็จ ${cyclesDone} รอบ`,
                            ja: `4-4-6 呼吸リセットを ${cyclesDone} サイクル完了`,
                            ko: `4-4-6 호흡 안정 ${cyclesDone}회 완료`,
                            zh: `完成 ${cyclesDone} 回合 4-4-6 呼吸靜心`,
                            vi: `Hoàn thành ${cyclesDone} chu kỳ thở bình an 4-4-6`,
                            hi: `${cyclesDone} बार 4-4-6 शांत श्वास पूर्ण`,
                            es: `Completé ${cyclesDone} ciclos de respiración 4-4-6`,
                            en: `Completed ${cyclesDone} calming 4-4-6 breath cycles`,
                          })
                        );
                      }
                    } else {
                      setBreathTick(0);
                      setCyclesDone(0);
                      setBreathing(true);
                      playSanctuaryTone('bell', soundFx);
                    }
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] transition-colors min-h-[44px]"
                >
                  <Wind className="w-4 h-4" />
                  <span>
                    {breathing
                      ? t(lang, { th: 'หยุดและบันทึกผล', ja: '終了して記録する', ko: '마치고 기록하기', zh: '結束並記錄', vi: 'Dừng & Lưu lại', hi: 'रोकें व सहेजें', es: 'Terminar y guardar', en: 'Finish & log session' })
                      : t(lang, { th: 'เริ่มฝึกหายใจตอนนี้', ja: '呼吸ガイドを始める', ko: '호흡 가이드 시작', zh: '開始呼吸節奏', vi: 'Bắt đầu hít thở', hi: 'अभ्यास शुरू करें', es: 'Iniciar respiración', en: 'Start breath pacer' })}
                  </span>
                </button>
                <span className="font-mono-tabular text-xs text-stone-500 dark:text-stone-400">
                  {t(lang, {
                    th: `รอบที่ทำสำเร็จ: ${cyclesDone}`,
                    ja: `完了サイクル: ${cyclesDone}`,
                    ko: `완료 횟수: ${cyclesDone}`,
                    zh: `已完成回合：${cyclesDone}`,
                    vi: `Chu kỳ hoàn thành: ${cyclesDone}`,
                    hi: `पूर्ण चक्र: ${cyclesDone}`,
                    es: `Ciclos completados: ${cyclesDone}`,
                    en: `Completed cycles: ${cyclesDone}`,
                  })}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'wins' && (
          <div className="space-y-5">
            {/* 1-Tap Quick Empowerment Vows */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                {t(lang, {
                  th: 'แตะ 1 ครั้งเพื่อประกาศคำมั่นใจวันนี้',
                  ja: '1タップで今日の誓いを受け取る',
                  ko: '한 번 탭해 오늘의 힘의 다짐 기록하기',
                  zh: '輕點一下收下今日力量宣言',
                  vi: 'Chạm 1 lần để lưu lời khẳng định hôm nay',
                  hi: 'आज का सकारात्मक संकल्प चुनने के लिए टैप करें',
                  es: 'Toca un voto de confianza para guardarlo hoy',
                  en: 'Tap a daily empowerment vow to claim it today',
                })}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {QUICK_VOWS.map((vow, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSaveEmpowerment('vow', vow[lang], vow[lang])}
                    className="p-3.5 rounded-lg border border-stone-200 dark:border-stone-800 hover:border-[#1E3A8A] dark:hover:border-[#C6A052] text-left text-xs leading-relaxed text-stone-800 dark:text-stone-200 transition-colors"
                  >
                    “{vow[lang]}”
                  </button>
                ))}
              </div>
            </div>

            {/* Custom 1-Line Micro-Win Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!winDraft.trim()) return;
                handleSaveEmpowerment(
                  'win',
                  t(lang, {
                    th: 'ชัยชนะเล็กๆ วันนี้',
                    ja: '今日の小さな達成',
                    ko: '오늘의 작은 성취',
                    zh: '今日小小成就',
                    vi: 'Thành tựu nhỏ hôm nay',
                    hi: 'आज की छोटी जीत',
                    es: 'Pequeño logro de hoy',
                    en: 'Today’s small win',
                  }),
                  winDraft
                );
                setWinDraft('');
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                maxLength={240}
                value={winDraft}
                onChange={(e) => setWinDraft(e.target.value)}
                placeholder={t(lang, {
                  th: 'เขียน 1 เรื่องเล็กๆ ที่คุณภูมิใจในตัวเองวันนี้...',
                  ja: '今日できた小さな一歩を1行書いてみましょう…',
                  ko: '오늘 스스로를 칭찬하고 싶은 작은 일 한 가지를 적어 보세요...',
                  zh: '寫下一件今天讓你為自己驕傲的小事…',
                  vi: 'Viết 1 điều nhỏ hôm nay khiến bạn tự hào về chính mình...',
                  hi: 'आज की कोई एक छोटी बात लिखें जिस पर आपको गर्व है...',
                  es: 'Escribe un pequeño logro del que te sientas orgulloso hoy...',
                  en: 'Write one small win you are proud of today...',
                })}
                className="flex-1 px-3.5 py-2.5 text-sm rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] transition-colors whitespace-nowrap min-h-[44px]"
              >
                {t(lang, {
                  th: 'บันทึกชัยชนะวันนี้',
                  ja: '今日の達成を記録',
                  ko: '성취 기록하기',
                  zh: '記下今日成就',
                  vi: 'Lưu thành tựu',
                  hi: 'सहेजें',
                  es: 'Guardar logro',
                  en: 'Log small win',
                })}
              </button>
            </form>

            {/* Recent Saved Empowerment Entries */}
            {logs.length > 0 && (
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                  <BookHeart className="w-3.5 h-3.5" />
                  <span>
                    {t(lang, {
                      th: 'หลักฐานความเข้มแข็งของคุณล่าสุด',
                      ja: '最近のあなたの歩み',
                      ko: '최근 나의 마음 성장 기록',
                      zh: '你近期累積的力量足跡',
                      vi: 'Dấu ấn vững vàng gần đây của bạn',
                      hi: 'आपकी हाल की आत्मबल डायरी',
                      es: 'Tu registro reciente de fortaleza',
                      en: 'Your recent strength milestones',
                    })}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {logs.slice(0, 4).map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3.5 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200/80 dark:border-stone-800 space-y-1"
                    >
                      <div className="text-[11px] font-mono-tabular text-stone-500 dark:text-stone-400">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </div>
                      <p className="text-xs sm:text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                        {entry.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
