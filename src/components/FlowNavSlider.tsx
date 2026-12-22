import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Language, LocalizedText, PortalId } from '../types';
import { PORTAL_ORDER, PORTALS, t } from '../lib/i18n';
import { PORTAL_THEMES } from '../lib/portalTheme';
import { PortalVisualIcon } from './PortalVisualIcon';

interface FlowNavSliderProps {
  lang: Language;
  activePortal: PortalId;
  isMeridianActive: boolean;
  onSelectPortal: (portal: PortalId) => void;
  onStepPortal: (dir: -1 | 1) => void;
}

/**
 * Concise 1-line orientation descriptions for each portal shown beneath the slider
 * on desktop hover, mobile finger-scroll/touch, and at rest for the active tab.
 */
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
    en: 'Life-cycle observatory tracking celestial timing & passages',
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
    en: 'Discover your inner mystic archetype',
  },
  holistic: {
    th: 'รายงานภาพรวมชีวิตที่ผสานผลจากทุกศาสตร์ที่คุณเคยเปิดไว้',
    ja: 'これまでに体験した全占術の結果を統合する総合レポート',
    ko: '완료한 모든 리딩을 하나로 엮어 주는 통합 종합 리포트',
    zh: '整合你已完成的所有測驗與占卜，生成專屬全景報告',
    vi: 'Báo cáo tổng hợp kết nối mọi lần xem bạn đã hoàn thành',
    hi: 'आपके सभी पूर्ण पठनों को जोड़ने वाली समग्र जीवन रिपोर्ट',
    es: 'Informe holístico que une todas las lecturas que has hecho',
    en: 'Holistic report synthesizing every reading you have completed',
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
};

export const FlowNavSlider: React.FC<FlowNavSliderProps> = ({
  lang,
  activePortal,
  isMeridianActive,
  onSelectPortal,
  onStepPortal,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<PortalId, HTMLButtonElement | null>>>({});
  const scrollIdleTimerRef = useRef<number | null>(null);
  const switchRevealTimerRef = useRef<number | null>(null);
  const prevPortalRef = useRef<PortalId>(activePortal);
  const touchActiveRef = useRef<boolean>(false);
  const suppressScrollPreviewUntilRef = useRef<number>(0);

  const [previewPortal, setPreviewPortal] = useState<PortalId | null>(null);
  const [recentSwitchVisible, setRecentSwitchVisible] = useState<boolean>(false);

  const activeIndex = PORTAL_ORDER.indexOf(activePortal);
  const displayPortal = previewPortal ?? activePortal;
  const displayIndex = PORTAL_ORDER.indexOf(displayPortal);
  const isPreviewingOther = previewPortal !== null && previewPortal !== activePortal;
  const showOrientationBar = previewPortal !== null || recentSwitchVisible;
  const displayTheme = PORTAL_THEMES[displayPortal];

  // Briefly reveal orientation bar for 2 seconds when switching tabs, then collapse to 0px
  useEffect(() => {
    if (prevPortalRef.current === activePortal) return;
    prevPortalRef.current = activePortal;
    setRecentSwitchVisible(true);
    if (switchRevealTimerRef.current !== null) {
      window.clearTimeout(switchRevealTimerRef.current);
    }
    switchRevealTimerRef.current = window.setTimeout(() => {
      setRecentSwitchVisible(false);
    }, 2000);
  }, [activePortal]);

  // Smoothly auto-scroll the active tab into horizontal center without shifting page vertical scroll
  useEffect(() => {
    const container = scrollContainerRef.current;
    const activeBtn = tabRefs.current[activePortal];
    if (!container || !activeBtn) return;

    // Suppress scroll-driven preview during programmatic centering
    suppressScrollPreviewUntilRef.current = Date.now() + 450;

    const targetLeft =
      activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.offsetWidth / 2;
    const clampedLeft = Math.max(
      0,
      Math.min(targetLeft, container.scrollWidth - container.clientWidth)
    );

    if (typeof container.scrollTo === 'function') {
      container.scrollTo({ left: clampedLeft, behavior: 'smooth' });
    } else {
      container.scrollLeft = clampedLeft;
    }
  }, [activePortal]);

  useEffect(() => {
    return () => {
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
      if (switchRevealTimerRef.current !== null) {
        window.clearTimeout(switchRevealTimerRef.current);
      }
    };
  }, []);

  const findNearestTabToClientX = useCallback((clientX: number): PortalId | null => {
    let closestId: PortalId | null = null;
    let closestDist = Infinity;

    for (const id of PORTAL_ORDER) {
      const btn = tabRefs.current[id];
      if (!btn) continue;
      const rect = btn.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(clientX - center);
      if (dist < closestDist) {
        closestDist = dist;
        closestId = id;
      }
    }
    return closestId;
  }, []);

  const handleSliderScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    if (Date.now() < suppressScrollPreviewUntilRef.current) return;

    // Determine which tab is currently centered in the visible scroll track
    const rect = container.getBoundingClientRect();
    const viewportCenterX = rect.left + rect.width / 2;
    const centeredId = findNearestTabToClientX(viewportCenterX);
    if (centeredId) {
      setPreviewPortal(centeredId);
    }

    if (scrollIdleTimerRef.current !== null) {
      window.clearTimeout(scrollIdleTimerRef.current);
    }
    scrollIdleTimerRef.current = window.setTimeout(() => {
      if (!touchActiveRef.current) {
        setPreviewPortal(null);
      }
    }, 1400);
  }, [findNearestTabToClientX]);

  const handleTouchStartOrMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      touchActiveRef.current = true;
      const touch = e.touches[0];
      if (!touch) return;
      const hit = findNearestTabToClientX(touch.clientX);
      if (hit) {
        setPreviewPortal(hit);
      }
    },
    [findNearestTabToClientX]
  );

  const handleTouchEnd = useCallback(() => {
    touchActiveRef.current = false;
    if (scrollIdleTimerRef.current !== null) {
      window.clearTimeout(scrollIdleTimerRef.current);
    }
    scrollIdleTimerRef.current = window.setTimeout(() => {
      setPreviewPortal(null);
    }, 1300);
  }, []);

  const stepPrevLabel = t(lang, {
    th: 'ห้องก่อนหน้า',
    ja: '前のルーム',
    ko: '이전 공간',
    zh: '上一個空間',
    vi: 'Cổng trước',
    hi: 'पिछला पोर्टल',
    es: 'Portal anterior',
    en: 'Previous portal',
  });

  const stepNextLabel = t(lang, {
    th: 'ห้องถัดไป',
    ja: '次のルーム',
    ko: '다음 공간',
    zh: '下一個空間',
    vi: 'Cổng tiếp theo',
    hi: 'अगला पोर्टल',
    es: 'Siguiente portal',
    en: 'Next portal',
  });

  return (
    <div
      data-flow-slider="true"
      className={`border-t transition-colors duration-300 ${
        isMeridianActive
          ? 'border-[#C83E4D]/22 bg-[#0B0710]/84'
          : 'border-black/6 dark:border-[#D4AF6A]/14 bg-[#F6F2EA]/82 dark:bg-[#090B12]/82'
      }`}
    >
      {/* ROW 1: Slim Single-Row Expandable Flow & Direct-Jump Horizontal Slider */}
      <div className="max-w-[1440px] mx-auto px-2 sm:px-5 lg:px-8 flex items-center gap-1 py-1">
        {/* Flow Prev Button (Desktop / Tablet quick flow stepping) */}
        <button
          type="button"
          onClick={() => onStepPortal(-1)}
          aria-label={stepPrevLabel}
          title={stepPrevLabel}
          className={`hidden sm:inline-flex items-center justify-center w-7 h-7 rounded-lg shrink-0 transition-colors ${
            isMeridianActive
              ? 'text-[#D5C6BA] hover:text-[#FFF8EE] hover:bg-white/10'
              : 'text-[#5A5F72] dark:text-[#A39D90] hover:text-[#141210] dark:hover:text-[#FAF6EE] hover:bg-black/5 dark:hover:bg-white/8'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Scrollable Single-Row Tab Slider */}
        <nav
          ref={scrollContainerRef}
          aria-label={PORTALS.home.title[lang]}
          onMouseLeave={() => setPreviewPortal(null)}
          onScroll={handleSliderScroll}
          onTouchStart={handleTouchStartOrMove}
          onTouchMove={handleTouchStartOrMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="flex-1 min-w-0 flex flex-nowrap items-center sm:justify-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar px-1 py-0.5 scroll-smooth"
        >
          {PORTAL_ORDER.map((id) => {
            const isActive = activePortal === id;
            const isPreviewed = previewPortal === id;
            const theme = PORTAL_THEMES[id];
            const label = PORTALS[id].shortTitle[lang];

            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                type="button"
                data-nav-tab={id}
                data-active={isActive ? 'true' : 'false'}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                onMouseEnter={() => setPreviewPortal(id)}
                onFocus={() => setPreviewPortal(id)}
                onBlur={() => setPreviewPortal(null)}
                onClick={() => {
                  setPreviewPortal(null);
                  onSelectPortal(id);
                }}
                style={isActive ? { boxShadow: theme.glowShadow } : undefined}
                className={`group relative inline-flex items-center justify-center h-8 sm:h-9 rounded-xl border transition-[padding,background-color,border-color,color,transform,box-shadow] duration-300 ease-out shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#D4AF6A] ${
                  isActive
                    ? `px-2.5 sm:px-3 ${theme.activeTabClass}`
                    : isPreviewed
                      ? isMeridianActive
                        ? 'px-2 border-[#D4AF6A]/45 bg-white/10 text-[#FFF8EE] scale-[1.03]'
                        : 'px-2 border-[#D4AF6A]/55 bg-[#D4AF6A]/12 text-[#141210] dark:text-[#FAF6EE] scale-[1.03]'
                      : isMeridianActive
                        ? 'px-2 border-transparent text-[#CBBBAE] hover:bg-white/8 hover:text-[#FFF8EE]'
                        : 'px-2 border-transparent bg-transparent hover:bg-black/5 dark:hover:bg-white/[0.06] text-[#4E5366] dark:text-[#B8B1A4] hover:text-[#141210] dark:hover:text-[#FAF6EE]'
                }`}
              >
                <PortalVisualIcon
                  portal={id}
                  className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                    isActive ? 'scale-105' : 'group-hover:scale-110'
                  }`}
                />
                {/* Smoothly widened active label; inactive tabs remain compact icon-only */}
                <span
                  className={`overflow-hidden whitespace-nowrap text-xs font-bold leading-none transition-[max-width,opacity,margin] duration-300 ease-out ${
                    isActive
                      ? 'max-w-[150px] opacity-100 ml-1.5'
                      : 'max-w-0 opacity-0 ml-0'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Flow Next Button (Desktop / Tablet quick flow stepping) */}
        <button
          type="button"
          onClick={() => onStepPortal(1)}
          aria-label={stepNextLabel}
          title={stepNextLabel}
          className={`hidden sm:inline-flex items-center justify-center w-7 h-7 rounded-lg shrink-0 transition-colors ${
            isMeridianActive
              ? 'text-[#D5C6BA] hover:text-[#FFF8EE] hover:bg-white/10'
              : 'text-[#5A5F72] dark:text-[#A39D90] hover:text-[#141210] dark:hover:text-[#FAF6EE] hover:bg-black/5 dark:hover:bg-white/8'
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* ROW 2: Auto-Hiding Orientation Subtitle Bar (Only reveals on hover, touch/scroll, or 2s after tab switch) */}
      <div
        aria-live="polite"
        aria-hidden={!showOrientationBar}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          showOrientationBar
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden min-h-0">
          <div
            className={`border-t transition-colors duration-200 ${
              isPreviewingOther
                ? isMeridianActive
                  ? 'border-[#D4AF6A]/22 bg-[#1B101A]/90'
                  : 'border-[#D4AF6A]/20 bg-[#EDE4D3]/80 dark:bg-[#111524]/92'
                : isMeridianActive
                  ? 'border-white/6 bg-[#09050E]/75'
                  : 'border-black/5 dark:border-white/6 bg-[#F2ECE0]/75 dark:bg-[#0B0E17]/80'
            }`}
          >
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-7 flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ background: displayTheme.swatchStyle }}
                  aria-hidden="true"
                />
                <span
                  className={`text-[11px] font-bold shrink-0 whitespace-nowrap ${
                    isMeridianActive
                      ? 'text-[#F5DFA9]'
                      : 'text-[#7A5413] dark:text-[#E8C97E]'
                  }`}
                >
                  {PORTALS[displayPortal].shortTitle[lang]}
                </span>
                <span aria-hidden="true" className="text-[11px] opacity-35 shrink-0 select-none">
                  ·
                </span>
                <p
                  className={`text-[11px] truncate min-w-0 ${
                    isPreviewingOther
                      ? isMeridianActive
                        ? 'text-[#FAF4EC] font-medium'
                        : 'text-[#181A22] dark:text-[#FAF6EE] font-medium'
                      : isMeridianActive
                        ? 'text-[#CFC2B7]'
                        : 'text-[#52576B] dark:text-[#A8A195]'
                  }`}
                >
                  {PORTAL_ONE_LINE_HINT[displayPortal][lang]}
                </p>
              </div>
              <span
                className={`text-[10px] font-mono-tabular font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                  isMeridianActive
                    ? 'text-[#BFAEA2]'
                    : 'text-[#6A6F82] dark:text-[#7E859A]'
                }`}
              >
                {(isPreviewingOther ? displayIndex : activeIndex) + 1}/{PORTAL_ORDER.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
