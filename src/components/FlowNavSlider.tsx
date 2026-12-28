import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Language, LocalizedText, PortalId } from '../types';
import { PORTAL_ORDER, PORTALS, t } from '../lib/i18n';
import { PORTAL_THEMES } from '../lib/portalTheme';
import { getPortalHref } from '../lib/seoRoutes';
import { PortalVisualIcon } from './PortalVisualIcon';

interface FlowNavSliderProps {
  lang: Language;
  activePortal: PortalId;
  isMeridianActive: boolean;
  onSelectPortal: (portal: PortalId) => void;
  onStepPortal: (dir: -1 | 1) => void;
}

const PORTAL_ONE_LINE_HINT: Record<PortalId, LocalizedText> = {
  home: {
    th: 'ศูนย์รวมพยากรณ์ประจำวันและทางลัดสู่ทุกห้องศาสตร์',
    ja: '今日の運勢とすべての占いルームへの入口',
    ko: '오늘의 흐름과 모든 점술 공간으로 가는 중심 허브',
    zh: '每日指引總覽與所有占卜空間的快捷入口',
    vi: 'Tổng quan hôm nay và lối vào nhanh mọi cổng huyền học',
    hi: 'आज का मार्गदर्शन और सभी पोर्टलों का शांत केंद्र',
    es: 'Resumen diario y acceso rápido a todos los portales',
    en: 'Daily sanctuary overview & quick entry to every chamber',
  },
  birthday: {
    th: 'ผังดวงวันเกิด 4 ศาสตร์ · ราศี นักษัตร เลขชีวิต และไพ่ประจำตัว',
    ja: '生年月日から西洋・東洋・数秘・守護カードを統合鑑定',
    ko: '생년월일로 별자리 · 띠 · 생명수 · 수호카드를 한눈에 분석',
    zh: '整合星座、生肖、生命靈數與守護牌的專屬生日命盤',
    vi: 'Giải mã ngày sinh: Cung hoàng đạo, Con giáp & Thần số học',
    hi: 'जन्मतिथि से राशि, जीवन अंक और व्यक्तिगत जन्म कुंडली',
    es: 'Carta natal: zodiaco, camino de vida y energía personal',
    en: 'Natal blueprint: zodiac, Chinese sign, life path & birth card',
  },
  meridian: {
    th: 'นาฬิกาชีวิตและจังหวะพลัง 12 ชั่วยามตามเวลาเกิดของคุณ',
    ja: '誕生時刻と星回りで読む人生の節目の天文観測室',
    ko: '출생 시간과 천체 리듬으로 읽는 인생의 전환점',
    zh: '結合出生時辰與星象週期，推演人生關鍵轉折點',
    vi: 'Nhịp sinh học & chu kỳ tinh tú theo giờ sinh của bạn',
    hi: 'जन्म समय और ग्रह चक्रों से जीवन के मोड़ों का विश्लेषण',
    es: 'Observatorio de ciclos vitales y momentos clave de tu ruta',
    en: 'Check your daily rhythm, life chapter & next turning point',
  },
  tarot: {
    th: 'เปิดไพ่ทาโรต์แท้ 1 ใบ หรือ 3 ใบ เพื่อคำแนะนำที่ชัดเจน',
    ja: '1枚引き・3枚引きの本格タロットで今の答えを受け取る',
    ko: '1장 · 3장 정통 타로 리딩으로 명확한 통찰 얻기',
    zh: '正統單張或三張塔羅牌陣，釐清當下困惑與方向',
    vi: 'Rút bài Tarot 1 lá hoặc 3 lá để nhận lời khuyên rõ ràng',
    hi: 'स्पष्ट मार्गदर्शन के लिए 1 या 3 कार्ड प्रामाणिक टैरो पठन',
    es: 'Tirada auténtica de Tarot de 1 o 3 cartas para claridad',
    en: 'Draw 1-card or 3-card Tarot spreads for grounded guidance',
  },
  wisdom: {
    th: 'ข้อคิดและคำอวยพรจาก 8 สายภูมิปัญญาศักดิ์สิทธิ์ทั่วโลก',
    ja: '世界の8つの聖なる伝統から届く静かな知恵と祈り',
    ko: '세계 8대 성스러운 전통의 지혜와 따뜻한 축복 말씀',
    zh: '匯集世界八大聖哲傳統的靜心箴言與祝福指引',
    vi: 'Lời khuyên an yên từ 8 truyền thống trí tuệ linh thiêng',
    hi: 'विश्व की 8 पावन परंपराओं से शांत ज्ञान और आशीर्वाद',
    es: 'Sabiduría y bendiciones de 8 tradiciones espirituales',
    en: 'Reflections & blessings across 8 sacred world traditions',
  },
  dream: {
    th: 'ทำนายฝันอย่างอ่อนโยน ถอดรหัสสัญลักษณ์และเลขนำโชคจากฝัน',
    ja: '夢のシンボルを優しく読み解き、心のサインと吉数を案内',
    ko: '꿈속 상징을 따뜻하게 해석하고 행운 숫자를 안내',
    zh: '溫柔解析夢境意象、潛意識訊息與夢境靈感數字',
    vi: 'Giải mã giấc mơ dịu nhẹ, biểu tượng tâm thức & số may mắn',
    hi: 'स्वप्न प्रतीकों का कोमल अर्थ और शुभ संकेत जानें',
    es: 'Interpreta símbolos oníricos con calma y números de suerte',
    en: 'Decode dream symbols gently with subconscious & lucky insights',
  },
  lottery: {
    th: 'สุ่มชุดเลขมงคลและเลขนำโชคที่ผสานกับวันเกิดและภูมิภาค',
    ja: '生年月日と吉兆から導く幸運ナンバー＆ロト生成室',
    ko: '생년월일과 길한 기운을 조합한 행운 번호 생성기',
    zh: '結合生日靈數與地區彩券規則的開運號碼靈感室',
    vi: 'Tạo bộ số may mắn hòa hợp ngày sinh và khu vực của bạn',
    hi: 'जन्मतिथि और शुभ योग पर आधारित भाग्यशाली अंक जनरेटर',
    es: 'Genera combinaciones de la suerte alineadas a tu fecha natal',
    en: 'Generate birthday-aligned lucky numbers & regional draws',
  },
  crystal: {
    th: 'เลือกหินมงคลบำบัดใจและรับคำยืนยันพลังบวกประจำวัน',
    ja: '今の心に寄り添う天然石と穏やかなアファメーション',
    ko: '지금 마음에 꼭 맞는 힐링 크리스탈과 긍정 확언',
    zh: '挑選契合當下心境的天然水晶與療癒肯定句',
    vi: 'Chọn đá năng lượng chữa lành và lời khẳng định tích cực',
    hi: 'मन की शांति हेतु शुभ रत्न और सकारात्मक संकल्प चुनें',
    es: 'Descubre tu cristal de apoyo y una afirmación serena',
    en: 'Match a calming crystal & daily affirmation to your mood',
  },
  horoscope: {
    th: 'ดูดวงรายวัน 12 ราศี ความรัก การงาน การเงิน และแนวทางใจ',
    ja: '12星座の今日の恋愛・仕事・金運・心の過ごし方',
    ko: '12별자리 오늘의 사랑 · 일 · 금전 · 마음 운세',
    zh: '12 星座每日愛情、事業、財運與靜心小建議',
    vi: 'Tử vi 12 cung hoàng đạo hôm nay: Tình duyên, công việc & tài lộc',
    hi: '12 राशियों का आज का प्रेम, कार्य, धन और मन का राशिफल',
    es: 'Horóscopo diario de los 12 signos: amor, trabajo y fortuna',
    en: 'Daily 12-sign horoscope for love, work, fortune & focus',
  },
  ouija: {
    th: 'ถามคำถามในใจกับกระดานสื่อสัญญาณเพื่อสะกดคำตอบสั้นๆ',
    ja: '心の中の問いかけに盤面が静かに言葉を綴るスピリットボード',
    ko: '마음속 질문에 보드가 간결한 신호를 철자로 전하는 공간',
    zh: '靜心提問，透過通靈盤指針拼出簡潔的直覺回應',
    vi: 'Đặt câu hỏi trong lòng để bảng cầu cơ ghép lời đáp ngắn gọn',
    hi: 'मन का प्रश्न पूछें और स्पिरिट बोर्ड से संक्षिप्त संकेत पाएँ',
    es: 'Haz una pregunta serena y recibe una respuesta deletreada',
    en: 'Ask a quiet question and watch the spirit board spell an answer',
  },
  archetype: {
    th: 'ค้นพบต้นแบบตัวตนและพลังจิตวิญญาณของคุณ',
    ja: 'あなたの内なる神秘アーキタイプを映し出す',
    ko: '내면의 신비 아키타입을 발견하는 시간',
    zh: '探索屬於你的內在神秘人格原型',
    vi: 'Khám phá nguyên mẫu tâm hồn ẩn sâu trong bạn',
    hi: 'अपने अंतर्मन के गूढ़ स्वरूप को पहचानें',
    es: 'Descubre tu arquetipo místico interior',
    en: 'A quick personality & vibe check—no test score, just your mirror.',
  },
  holistic: {
    th: 'รายงานภาพรวมชีวิตที่ผสานผลจากทุกศาสตร์ที่คุณเคยเปิดไว้',
    ja: 'これまでに体験した全占術の結果を統合する総合レポート',
    ko: '완료한 모든 리딩을 하나로 엮어 주는 통합 종합 리포트',
    zh: '整合你已完成的所有測驗與占卜，生成專屬全景報告',
    vi: 'Báo cáo tổng hợp kết nối mọi lần xem bạn đã hoàn thành',
    hi: 'आपके सभी पूर्ण पठनों को जोड़ने वाली समग्र जीवन रिपोर्ट',
    es: 'Informe holístico que une todas las lecturas que has hecho',
    en: 'Every finished reading gathered into one simple story',
  },
  community: {
    th: 'วงแบ่งปันกำลังใจอย่างสุภาพ ปลอดภัย และรับฟังกันและกัน',
    ja: '安心して気持ちを分かち合える優しい共感サークル',
    ko: '서로의 마음을 따뜻하게 응원하고 나누는 안전한 커뮤니티',
    zh: '溫暖友善的心靈互助圈，彼此傾聽與傳遞祝福',
    vi: 'Vòng tròn sẻ chia ấm áp, lắng nghe và động viên lẫn nhau',
    hi: 'सहानुभूति और सकारात्मक सहयोग का सुरक्षित सामुदायिक मंच',
    es: 'Círculo de apoyo cálido para compartir y recibir aliento',
    en: 'Kind support circle to share reflections and encouragement',
  },
  oracle_scanner: {
    th: 'สแกนฝ่ามือ ใบหน้า และม่านตาแบบออฟไลน์ในเครื่องเพื่อรับตั๋วคำทำนาย',
    ja: 'カメラや写真からローカル解析で記念チケットを発行する占い機',
    ko: '로컬 카메라·사진 분석으로 기념 운세 티켓을 출력하는 오라클 스캐너',
    zh: '本機光學手相・面相・虹膜占卜儀，即時列印典藏票券',
    vi: 'Quét chỉ tay, khuôn mặt và mống mắt cục bộ để in vé tiên tri',
    hi: 'हस्तरेखा, मुख और आइरिस का लोकल स्कैन व स्मृति टिकट',
    es: 'Escáner local de palma, rostro e iris con boleto impreso',
    en: 'Local palm, face & iris fortune-machine ritual with printed keepsake ticket',
  },
  ghost_mirror: {
    th: 'กระจกเงาโต้ตอบด้วยเสียงและเรดาร์จับเงาเคลื่อนไหวแบบท้องถิ่น',
    ja: '影の反射・音声応答・異常レーダーを備えた民俗ホラー鏡室',
    ko: '실루엣 반사, 음성 응답, 이상 레이더를 갖춘 고스트 미러',
    zh: '即時幽影剪影、語音回應與雷達標記的民俗古鏡',
    vi: 'Gương phản chiếu bóng mờ, trả lời giọng nói và radar dị thường',
    hi: 'प्रतिबिंब, ध्वनि उत्तर और अनोमली रडार वाला रहस्यमय दर्पण',
    es: 'Espejo espectral con silueta, respuesta de voz y radar azul',
    en: 'Live silhouette mirror with voice reply, anomaly radar & quiet-room bar',
  },
  threshold_check: {
    th: 'ตรวจความพร้อมก่อนเดินทาง ย้ายบ้าน หรือเซ็นสัญญาสำคัญ',
    ja: '出発・引っ越し・契約前の不安を整える節目チェック',
    ko: '출발·계약·중요한 미팅 전 마음을 정리하는 문턱 점검',
    zh: '出發、搬遷或簽約前的冷靜臨門徵兆檢核與定心步驟',
    vi: 'Kiểm tra điềm lành và định tâm trước chuyến đi hoặc ký kết',
    hi: 'यात्रा, अनुबंध या बैठक से पहले शांत शकुन जाँच',
    es: 'Sello sereno de Proceder, Pausar o Cambiar horario antes de salir',
    en: 'Grounded Proceed / Pause / Shift Timing seal before leaving or signing',
  },
  cleanser_reset: {
    th: 'รีเซ็ตใจใน 60 วินาทีด้วยแสงเทียนและลมหายใจหลังเจอความเหนื่อยล้า',
    ja: '人混みや重い空気の後に心を閉じる60秒キャンドルリセット',
    ko: '피곤한 만남과 인파 후 하루를 닫는 60초 촛불 리셋',
    zh: '人潮與爭執後的 60 秒燭光呼吸淨化與封存小票',
    vi: '60 giây thanh lọc cùng ánh nến và hơi thở sau đám đông nặng nề',
    hi: 'भीड़ या तनाव के बाद 60 सेकंड का शांत दीप-श्वास रीसेट',
    es: 'Reinicio guiado de 60 segundos con vela y respiración para cerrar el día',
    en: 'Guided 60-second candle & breath reset with boundary statement and ticket',
  },
  sign_ledger: {
    th: 'บันทึกเลขซ้ำและความบังเอิญเพื่อแยกความเครียดออกจากสัญญาณจริง',
    ja: 'ゾロ目や偶然を記録し、疲労パターンと単発を見分ける記録帳',
    ko: '반복 숫자와 우연을 기록해 스트레스 패턴과 우연을 구분하는 기록장',
    zh: '一鍵記錄重複數字與巧合，釐清疲勞頻率與單次偶遇',
    vi: 'Ghi nhanh dấu hiệu lặp lại để phân biệt thói quen căng thẳng và ngẫu nhiên',
    hi: 'दोहराए अंकों और संयोगों का शांत पैटर्न परीक्षण लेजर',
    es: 'Registro rápido para distinguir patrones de estrés de coincidencias únicas',
    en: 'One-tap repeat-sign ledger separating stress clusters from one-offs',
  },
  private_vault: {
    th: 'คลังตั๋วที่บันทึก บัตรของขวัญ และบริการสั่งทำพิเศษแบบส่วนตัว',
    ja: '保存チケット・ギフトパス・特注コンシェルジュのプライベート金庫',
    ko: '저장된 티켓, 기프트 패스, 맞춤 컨시어지를 모은 프라이빗 금고',
    zh: '收藏票券、可分享禮品通行證與私人訂製禮賓金庫',
    vi: 'Lưu giữ vé kỷ niệm, thẻ quà tặng và đặt chế tác riêng tư',
    hi: 'सहेजे टिकट, गिफ्ट पास और निजी कंसीयर्ज स्मृति कोष',
    es: 'Archivo de boletos, pases de regalo y conserjería privada',
    en: 'Saved tickets, shareable Gift Passes, bespoke concierge & Patron Key',
  },
};

/**
 * Center-Locked Luminous Tab Carousel:
 * - Uses CSS scroll-snap (`snap-x snap-mandatory`) with symmetric 50% edge padding so
 *   ANY chamber tab (including first & last) locks cleanly into the exact horizontal center.
 * - Active centered tab radiates a soft chamber-colored spotlight halo (`scale: 1.06`, `opacity: 1`).
 * - Inactive peripheral tabs gently recede (`opacity: 0.55`, `scale: 0.92`).
 * - Every tab uses a crawlable `<a href>` link for SEO while intercepting clicks for SPA transitions.
 */
export const FlowNavSlider: React.FC<FlowNavSliderProps> = ({
  lang,
  activePortal,
  isMeridianActive,
  onSelectPortal,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<PortalId, HTMLAnchorElement | null>>>({});
  const scrollIdleTimerRef = useRef<number | null>(null);
  const programmaticUntilRef = useRef<number>(0);
  const isInitialMountRef = useRef<boolean>(true);
  const dragStateRef = useRef<{ active: boolean; startX: number; startScrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const [hoveredPortal, setHoveredPortal] = useState<PortalId | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const activeTheme = PORTAL_THEMES[activePortal];
  const displayPortal = hoveredPortal ?? activePortal;
  const displayTheme = PORTAL_THEMES[displayPortal];

  const centerTabInViewport = useCallback(
    (portalId: PortalId, instant = false) => {
      const container = scrollContainerRef.current;
      const tabEl = tabRefs.current[portalId];
      if (!container || !tabEl) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      programmaticUntilRef.current = performance.now() + (instant || prefersReduced ? 120 : 520);

      // Compute exact offset needed so tabEl's center aligns with container's horizontal center
      const containerRect = container.getBoundingClientRect();
      const tabRect = tabEl.getBoundingClientRect();
      const delta =
        tabRect.left + tabRect.width / 2 - (containerRect.left + containerRect.width / 2);
      const targetScrollLeft = Math.max(
        0,
        Math.min(container.scrollLeft + delta, container.scrollWidth - container.clientWidth)
      );

      if (typeof container.scrollTo === 'function') {
        container.scrollTo({
          left: targetScrollLeft,
          behavior: instant || prefersReduced ? 'auto' : 'smooth',
        });
      } else {
        container.scrollLeft = targetScrollLeft;
      }
    },
    []
  );

  // Center immediately on initial mount and smoothly whenever activePortal or language width changes
  useLayoutEffect(() => {
    const instant = isInitialMountRef.current;
    isInitialMountRef.current = false;
    centerTabInViewport(activePortal, instant);
    // Run one RAF pass + short settle pass after mobile width transition finishes
    const raf = window.requestAnimationFrame(() => centerTabInViewport(activePortal, instant));
    const settleTimer = window.setTimeout(() => centerTabInViewport(activePortal, false), 220);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
    };
  }, [activePortal, lang, centerTabInViewport]);

  // Keep active tab dead-center when viewport resizes
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      centerTabInViewport(activePortal, true);
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [activePortal, centerTabInViewport]);

  useEffect(() => {
    return () => {
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
    };
  }, []);

  const findCenteredTab = useCallback((): PortalId | null => {
    const container = scrollContainerRef.current;
    if (!container) return null;
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;

    let closestId: PortalId | null = null;
    let closestDist = Infinity;

    for (const id of PORTAL_ORDER) {
      const el = tabRefs.current[id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - centerX);
      if (dist < closestDist) {
        closestDist = dist;
        closestId = id;
      }
    }
    return closestId;
  }, []);

  // When a user manually flicks/scrolls the carousel and it settles on a snapped center tab, select it
  const handleCarouselScroll = useCallback(() => {
    if (performance.now() < programmaticUntilRef.current) return;
    if (scrollIdleTimerRef.current !== null) {
      window.clearTimeout(scrollIdleTimerRef.current);
    }
    scrollIdleTimerRef.current = window.setTimeout(() => {
      if (performance.now() < programmaticUntilRef.current) return;
      const centered = findCenteredTab();
      if (centered && centered !== activePortal) {
        onSelectPortal(centered);
      }
    }, 140);
  }, [activePortal, findCenteredTab, onSelectPortal]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    // Only handle mouse drag here; touch uses native momentum scroll-snap
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: container.scrollLeft,
      moved: false,
    };
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !dragStateRef.current.active) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6 && !dragStateRef.current.moved) {
      dragStateRef.current.moved = true;
      setIsDragging(true);
    }
    if (dragStateRef.current.moved) {
      e.preventDefault();
      container.scrollLeft = dragStateRef.current.startScrollLeft - dx;
    }
  }, []);

  const endMouseDrag = useCallback(() => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    // Keep moved flag briefly so click event on dragged link is suppressed
    if (dragStateRef.current.moved) {
      window.setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 60);
    }
  }, []);

  const activeIdx = PORTAL_ORDER.indexOf(activePortal);

  return (
    <div
      data-flow-slider="true"
      className="relative border-t border-white/8 bg-[#12070A]/32 transition-colors duration-300 select-none"
    >
      {/* Fixed Center Spotlight Radial Aura behind the locked active tab */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[260px] sm:w-[380px] transition-all duration-500"
        style={{
          background: isMeridianActive
            ? 'radial-gradient(ellipse 68% 85% at 50% 50%, rgba(180,20,45,0.34) 0%, rgba(212,175,106,0.12) 48%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 85% at 50% 50%, rgba(158,11,34,0.30) 0%, rgba(212,175,106,0.10) 48%, transparent 78%)',
        }}
      />

      <div className="relative w-full max-w-[1600px] mx-auto px-4 lg:px-8 flex items-center h-[48px] sm:h-[52px]">
        {/* Center-Snapping Luminous Spotlight Carousel Track (Swipe / Drag to Scroll) */}
        <div className="relative flex-1 min-w-0 h-full overflow-hidden">
          <nav
            ref={scrollContainerRef}
            aria-label={PORTALS.home.title[lang]}
            onScroll={handleCarouselScroll}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endMouseDrag}
            onPointerCancel={endMouseDrag}
            onPointerLeave={() => {
              endMouseDrag();
              setHoveredPortal(null);
            }}
            style={{
              paddingInline: 'calc(50% - 76px)',
              scrollSnapType: isDragging ? 'none' : 'x mandatory',
            }}
            className={`carousel-edge-mask h-full flex flex-nowrap items-center gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab scroll-smooth snap-x snap-mandatory'
            }`}
          >
            {PORTAL_ORDER.map((id, idx) => {
              const isActive = activePortal === id;
              const distFromActive = Math.abs(idx - activeIdx);
              const isImmediateNeighbor = distFromActive === 1;
              const theme = PORTAL_THEMES[id];
              const label = PORTALS[id].shortTitle[lang];

              return (
                <a
                  key={id}
                  ref={(el) => {
                    tabRefs.current[id] = el;
                  }}
                  href={getPortalHref(id, lang)}
                  draggable={false}
                  data-nav-tab={id}
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={label}
                  title={`${label} — ${PORTAL_ONE_LINE_HINT[id][lang]}`}
                  onMouseEnter={() => setHoveredPortal(id)}
                  onFocus={() => setHoveredPortal(id)}
                  onBlur={() => setHoveredPortal(null)}
                  onClick={(e) => {
                    if (dragStateRef.current.moved) {
                      e.preventDefault();
                      return;
                    }
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      setHoveredPortal(null);
                      onSelectPortal(id);
                      centerTabInViewport(id, false);
                    }
                  }}
                  style={{
                    scrollSnapAlign: 'center',
                    scrollSnapStop: 'always',
                    ...(isActive
                      ? {
                          boxShadow:
                            '0 0 24px rgba(180,20,45,0.38), inset 0 1px 0 rgba(243,223,182,0.28), inset 0 0 0 1px rgba(212,175,106,0.45)',
                        }
                      : {}),
                  }}
                  className={`snap-center snap-always group relative inline-flex items-center justify-center h-9 rounded-full border transition-[transform,opacity,background-color,border-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#D4AF6A] ${
                    isActive
                      ? `px-4 opacity-100 scale-[1.06] z-10 ${theme.activeTabClass}`
                      : `w-11 px-0 sm:w-auto sm:px-3.5 ${
                          isImmediateNeighbor ? 'opacity-[0.72]' : 'opacity-40 sm:opacity-[0.68]'
                        } scale-[0.88] sm:scale-[0.95] border-transparent text-[#D6C3C8] hover:text-[#F5ECE6] hover:opacity-100 hover:scale-[0.99] hover:bg-white/8 hover:border-white/12`
                  }`}
                >
                  <PortalVisualIcon
                    portal={id}
                    className={`w-[18px] h-[18px] sm:w-4 sm:h-4 shrink-0 transition-transform duration-300 ${
                      isActive ? 'scale-105 text-[#F3DFB6]' : 'group-hover:scale-105'
                    }`}
                  />
                  <span
                    className={`${
                      isActive ? 'inline ml-1.5 text-[#F5ECE6]' : 'hidden sm:inline sm:ml-1.5'
                    } text-xs font-bold leading-none tracking-tight whitespace-nowrap`}
                  >
                    {label}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Subtle Center Indicator Notch in antique gold */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] w-12 rounded-full transition-colors duration-300"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, #D4AF6A 35%, #F3DFB6 50%, #D4AF6A 65%, transparent 100%)',
              opacity: displayTheme ? 0.9 : 0.7,
            }}
          />
        </div>
      </div>
    </div>
  );
};
