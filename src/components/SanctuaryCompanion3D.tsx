import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { Language, LocalizedText } from '../types';
import { t } from '../lib/i18n';
import { jungleAudioEngine } from '../lib/jungleAudioEngine';
import {
  AnimalBehaviorState,
  AnimalCompanionRecord,
  CompanionAnchorPosition,
  DEFAULT_OPEN_COMPANIONS,
  RenderQuality,
  SPECIES_FALLBACK_PORTRAITS,
} from '../types/animalCompanion';
import { AnimalViewer } from './AnimalViewer';

export type DogBreedKind =
  | 'golden'
  | 'shepherd'
  | 'husky'
  | 'pale_wolf'
  | 'labrador'
  | 'corgi'
  | 'shiba'
  | 'poodle'
  | 'beagle'
  | 'pomeranian'
  | 'dachshund'
  | 'pug'
  | 'frenchie';

export type Companion3DKind =
  | DogBreedKind
  | 'cat'
  | 'calico_cat'
  | 'tuxedo_cat'
  | 'fox'
  | 'rabbit'
  | 'eagle'
  | 'bird'
  | 'chipmunk'
  | 'capybara'
  | 'turtle'
  | 'none'
  | (string & {});

export interface Companion3DOption {
  id: Exclude<Companion3DKind, 'none'>;
  group: 'dog' | 'friend';
  label: LocalizedText;
  behaviorHint: LocalizedText;
  accentHex: string;
}

export const JUNGLE_FEATURED_IDS: Exclude<Companion3DKind, 'none'>[] = [
  'husky',
  'shiba',
  'pale_wolf',
  'fox',
  'bird',
  'golden',
  'cat',
];

export const COMPANION_3D_OPTIONS: Companion3DOption[] = [
  {
    id: 'husky',
    group: 'dog',
    label: {
      th: 'ไซบีเรียน ฮัสกี้',
      ja: 'シベリアン・ハスキー',
      ko: '시베리안 허스키',
      zh: '西伯利亞哈士奇',
      vi: 'Siberian Husky',
      hi: 'साइबेरियन हस्की',
      es: 'Husky Siberiano',
      en: 'Siberian Husky',
    },
    behaviorHint: {
      th: 'เพื่อนสุนัข 3 มิติขยับท่าทางเป็นธรรมชาติและหันมองตามเมาส์',
      ja: '自然なアニメーションと視線追従で寄り添うハスキー',
      ko: '자연스러운 움직임으로 곁을 지키는 허스키',
      zh: '具真實骨骼動畫與視線跟隨的溫柔哈士奇夥伴',
      vi: 'Chuyển động xương 3D tự nhiên và dõi theo ánh nhìn dịu nhẹ',
      hi: 'प्राकृतिक 3D चाल और सौम्य दृष्टि वाला साथी',
      es: 'Compañero 3D con animaciones reales y seguimiento visual',
      en: 'Rigged 3D Husky with natural idle, walk, and gaze tracking',
    },
    accentHex: '#6F7A87',
  },
  {
    id: 'shiba',
    group: 'dog',
    label: {
      th: 'ชิบะ อินุ',
      ja: '柴犬',
      ko: '시바견',
      zh: '柴犬',
      vi: 'Shiba Inu',
      hi: 'शिबा इनु',
      es: 'Shiba Inu',
      en: 'Shiba Inu',
    },
    behaviorHint: {
      th: 'สุนัขชิบะแสนขี้เล่น เงี่ยหูฟังและกระดิกหางเมื่อทักทาย',
      ja: '好奇心旺盛に耳を動かし、やさしく反応する柴犬',
      ko: '귀를 쫑긋 세우고 다정하게 반응하는 시바견',
      zh: '俏皮靈動的柴犬，會隨互動搖尾與歪頭',
      vi: 'Shiba thân thiện, vẫy đuôi và lắng nghe từng cử chỉ',
      hi: 'चंचल और प्यारा शिबा इनु साथी',
      es: 'Shiba juguetón con orejas atentas y saludo alegre',
      en: 'Playful rigged Shiba Inu with expressive ear perks & happy hops',
    },
    accentHex: '#D4A15A',
  },
  {
    id: 'pale_wolf',
    group: 'dog',
    label: {
      th: 'หมาป่าสีเงินผู้พิทักษ์',
      ja: 'シルバー・ウルフ',
      ko: '실버 울프',
      zh: '銀灰守護狼',
      vi: 'Sói Bạc Bảo Hộ',
      hi: 'सिल्वर वुल्फ',
      es: 'Lobo Plateado',
      en: 'Silver Sanctuary Wolf',
    },
    behaviorHint: {
      th: 'ผู้พิทักษ์แห่งความนิ่งสงบ คอยอยู่เคียงข้างยามอ่านคำทำนาย',
      ja: '静けさを運ぶ守護者として穏やかに寄り添います',
      ko: '고요한 평온을 지키는 수호자 친구예요',
      zh: '沉靜穩重的守護夥伴，陪你安心閱讀',
      vi: 'Người bạn bảo hộ tĩnh lặng bên bạn mỗi ngày',
      hi: 'शांत और स्थिर संरक्षक साथी',
      es: 'Guardián sereno con paso calmo y presencia estable',
      en: 'Serene rigged Wolf guardian with calm breathing & presence',
    },
    accentHex: '#94A3B8',
  },
  {
    id: 'golden',
    group: 'dog',
    label: {
      th: 'โกลเด้น รีทรีฟเวอร์',
      ja: 'ゴールデン・レトリバー',
      ko: '골든 리트리버',
      zh: '黃金獵犬',
      vi: 'Golden Retriever',
      hi: 'गोल्डन रिट्रीवर',
      es: 'Golden Retriever',
      en: 'Golden Retriever',
    },
    behaviorHint: {
      th: 'เพื่อนสุนัขแสนอบอุ่น คอยรับฟังและให้กำลังใจ',
      ja: '温かく寄り添うパートナー',
      ko: '따뜻하게 곁을 지키는 강아지 친구',
      zh: '溫暖親切的狗狗夥伴',
      vi: 'Người bạn cún ấm áp luôn bên bạn',
      hi: 'स्नेही और शांत साथी',
      es: 'Compañero cálido y sereno',
      en: 'Warm, loyal canine companion',
    },
    accentHex: '#D4A15A',
  },
  {
    id: 'fox',
    group: 'friend',
    label: {
      th: 'สุนัขจิ้งจอกแห่งพงไพร',
      ja: '森のアカギツネ',
      ko: '숲속 여우',
      zh: '森林紅狐',
      vi: 'Cáo Rừng Xanh',
      hi: 'वन लोमड़ी',
      es: 'Zorro del Bosque',
      en: 'Sanctuary Fox',
    },
    behaviorHint: {
      th: 'จิ้งจอก Khronos PBR พร้อมท่าสำรวจ เดิน และวิ่งอย่างสมจริง',
      ja: '好奇心いっぱいに周囲を見渡す森のキツネ',
      ko: '호기심 가득한 눈빛으로 곁을 지키는 여우',
      zh: '官方 PBR 骨骼紅狐，具探索、漫步與奔跑動畫',
      vi: 'Cáo rừng PBR linh hoạt với chuyển động tự nhiên',
      hi: 'जिज्ञासु और फुर्तीली वन लोमड़ी',
      es: 'Zorro curioso con animaciones suaves y mirada atenta',
      en: 'Official Khronos PBR Fox with Survey, Walk & Run clips',
    },
    accentHex: '#C85E2B',
  },
  {
    id: 'bird',
    group: 'friend',
    label: {
      th: 'นกแก้วมรกตแห่งป่าฝน',
      ja: 'エメラルド・オウム',
      ko: '정글 앵무새',
      zh: '翡翠林冠鸚鵡',
      vi: 'Vẹt Rừng Ngọc Bích',
      hi: 'जंगल तोता',
      es: 'Loro Esmeralda',
      en: 'Emerald Canopy Parrot',
    },
    behaviorHint: {
      th: 'นกแก้วป่าฝนขยับปีกนุ่มนวลและคอยเกาะพักเคียงข้างการ์ดอ่าน',
      ja: '羽ばたきながら穏やかに見守る熱帯の鳥',
      ko: '부드럽게 날갯짓하며 곁에 머무는 숲의 새',
      zh: '輕盈振翅的熱帶翡翠鸚鵡，靜靜陪伴閱讀',
      vi: 'Đôi cánh mềm mại mang hơi thở rừng nhiệt đới',
      hi: 'कोमल पंखों वाला शांत जंगल पक्षी',
      es: 'Ave tropical con aleteo suave y calma natural',
      en: 'Animated tropical parrot with fluid wingbeats & calm hover',
    },
    accentHex: '#2E7D5B',
  },
  {
    id: 'cat',
    group: 'friend',
    label: {
      th: 'แมวส้มแสนอ่อนโยน',
      ja: '茶トラ猫',
      ko: '치즈 고양이',
      zh: '暖橘貓咪',
      vi: 'Mèo Mướp Vàng',
      hi: 'सुनहरी बिल्ली',
      es: 'Gato Atigrado',
      en: 'Sanctuary Cat',
    },
    behaviorHint: {
      th: 'คู่หูเงียบสงบ เหมาะสำหรับโหมดโฟกัสระหว่างอ่านคำทำนาย',
      ja: 'リーディング中も静かに寄り添う穏やかなパートナー',
      ko: '리딩에 집중할 수 있도록 조용히 함께해요',
      zh: '安靜相伴閱讀與冥想的溫柔夥伴',
      vi: 'Bạn đồng hành dịu êm khi đọc và suy ngẫm',
      hi: 'पढ़ने के समय शांत साथ देने वाला साथी',
      es: 'Compañero sereno ideal para lecturas tranquilas',
      en: 'Calm reading companion (upload custom Cat .glb in Studio)',
    },
    accentHex: '#D98543',
  },
];

export function isDogBreed(kind: Companion3DKind): boolean {
  return (
    kind === 'golden' ||
    kind === 'shepherd' ||
    kind === 'husky' ||
    kind === 'pale_wolf' ||
    kind === 'labrador' ||
    kind === 'corgi' ||
    kind === 'shiba' ||
    kind === 'poodle' ||
    kind === 'beagle' ||
    kind === 'pomeranian' ||
    kind === 'dachshund' ||
    kind === 'pug' ||
    kind === 'frenchie'
  );
}

/**
 * Resolves a companion ID (Firestore record ID or legacy preset ID) to a real rigged AnimalCompanionRecord.
 */
export function resolveCompanionRecord(
  kindOrId: string,
  publishedCompanions: AnimalCompanionRecord[]
): AnimalCompanionRecord | null {
  if (!kindOrId || kindOrId === 'none') return null;

  const pool = publishedCompanions.length > 0 ? publishedCompanions : DEFAULT_OPEN_COMPANIONS;
  const exact = pool.find((c) => c.id === kindOrId);
  if (exact) return exact;

  // Map legacy preset names to published companions by species/name
  const lower = kindOrId.toLowerCase();
  if (lower.includes('cat')) {
    return (
      pool.find((c) => c.species === 'cat') ||
      pool.find((c) => c.id === 'starter-fox') ||
      pool[0]
    );
  }
  if (lower.includes('bird') || lower.includes('eagle')) {
    return pool.find((c) => c.species === 'bird') || pool[0];
  }
  if (lower.includes('fox')) {
    return pool.find((c) => c.species === 'fox') || pool[0];
  }
  if (lower.includes('shiba') || lower.includes('corgi') || lower.includes('golden')) {
    return (
      pool.find((c) => c.id === 'starter-shiba') ||
      pool.find((c) => c.species === 'dog') ||
      pool[0]
    );
  }
  if (lower.includes('wolf')) {
    return (
      pool.find((c) => c.id === 'starter-wolf') ||
      pool.find((c) => c.species === 'dog') ||
      pool[0]
    );
  }

  return pool.find((c) => c.species === 'dog') || pool[0] || null;
}

const PET_WHISPERS: LocalizedText[] = [
  {
    th: 'หายใจช้าๆ นะ… เพื่อนตัวน้อยอยู่ตรงนี้กับคุณเสมอ',
    ja: 'ゆっくり深呼吸してね… ずっとそばにいるよ。',
    ko: '천천히 숨을 쉬어요… 언제나 네 곁에 있을게.',
    zh: '慢慢深呼吸吧……我一直都在你身邊。',
    vi: 'Thở chậm một nhịp nhé… mình luôn ở ngay bên bạn.',
    hi: 'धीरे-धीरे सांस लें… आपका साथी हमेशा यहीं है।',
    es: 'Respira despacio… tu compañero siempre está contigo.',
    en: 'Take one slow breath… your calm companion is right here beside you.',
  },
  {
    th: 'ไม่ต้องรีบนะ ทุกก้าวเล็กๆ ในวันนี้มีค่ามากแล้ว',
    ja: '急がなくて大丈夫。今日の一歩だけで十分だよ。',
    ko: '서두르지 않아도 괜찮아. 오늘의 작은 걸음이면 충분해.',
    zh: '不用著急，你今天的每一小步都已經很棒了。',
    vi: 'Đừng vội nhé, từng bước nhỏ hôm nay đã rất tuyệt rồi.',
    hi: 'जल्दी की ज़रूरत नहीं, आज का हर छोटा कदम काफ़ी है।',
    es: 'Sin prisa… cada paso pequeño de hoy ya es suficiente.',
    en: 'No rush at all—you are safe, steady, and doing enough today.',
  },
];

const FOCUS_WHISPER: LocalizedText = {
  th: 'โหมดโฟกัสเปิดอยู่: เพื่อนตัวน้อยพักสงบอยู่ข้างการ์ดอ่านเพื่อช่วยให้ใจนิ่ง',
  ja: 'フォーカスモード中：カードのかたわらで静かに寄り添っています。',
  ko: '포커스 모드: 리딩 카드 곁에서 차분히 함께하고 있어요.',
  zh: '專注閱讀模式：夥伴正安靜停駐在卡片旁，陪你細細閱讀。',
  vi: 'Chế độ Tập Trung: bạn nhỏ đang nghỉ yên bên thẻ đọc của bạn.',
  hi: 'फ़ोकस मोड: आपका साथी रीडिंग कार्ड के पास शांत बैठा है।',
  es: 'Modo Enfoque activo: tu compañero descansa sereno junto a tu lectura.',
  en: 'Focus Anchor active: resting calmly beside your active reading.',
};

export interface SanctuaryCompanion3DProps {
  kind: Companion3DKind;
  activeRecord?: AnimalCompanionRecord | null;
  publishedCompanions?: AnimalCompanionRecord[];
  lang: Language;
  anchorPosition?: CompanionAnchorPosition;
  quality?: RenderQuality;
  focusReadingMode?: boolean;
  reducedMotionOverride?: boolean;
  cosmeticGoldenCollar?: boolean;
  cosmeticFireflyGlow?: boolean;
}

export const SanctuaryCompanion3D: React.FC<SanctuaryCompanion3DProps> = ({
  kind,
  activeRecord = null,
  publishedCompanions = DEFAULT_OPEN_COMPANIONS,
  lang,
  anchorPosition = 'bottom-right',
  quality = 'auto',
  focusReadingMode = false,
  reducedMotionOverride = false,
  cosmeticGoldenCollar = false,
  cosmeticFireflyGlow = false,
}) => {
  const companion = useMemo(() => {
    if (kind === 'none') return null;
    return activeRecord || resolveCompanionRecord(kind, publishedCompanions);
  }, [kind, activeRecord, publishedCompanions]);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const gazeRef = useRef<{ x: number; y: number; proximity: number }>({ x: 0, y: 0, proximity: 0 });
  const holdTimerRef = useRef<number | null>(null);
  const [reactionSignal, setReactionSignal] = useState<{
    id: number;
    state: 'happy' | 'curious' | 'stretch' | 'sleep';
  } | null>(null);
  const [liveState, setLiveState] = useState<AnimalBehaviorState>('idle');
  const [whisper, setWhisper] = useState<string | null>(null);
  const [hearts, setHearts] = useState<number[]>([]);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [readingAnchorCoords, setReadingAnchorCoords] = useState<{ top: number; left: number } | null>(
    null
  );

  // Respect OS prefers-reduced-motion preference automatically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Sync audio engine focus mix
  useEffect(() => {
    jungleAudioEngine.setFocusModeMix(focusReadingMode);
  }, [focusReadingMode]);

  // Announce gentle focus whisper when Focus Mode turns on
  useEffect(() => {
    if (!focusReadingMode || !companion) return;
    const msg = t(lang, FOCUS_WHISPER);
    setWhisper(msg);
    const timer = window.setTimeout(() => {
      setWhisper((prev) => (prev === msg ? null : prev));
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [focusReadingMode, companion, lang]);

  // Track active reading card DOM rect when Focus Reading Anchor is enabled
  useEffect(() => {
    if (!focusReadingMode && anchorPosition !== 'reading-anchor') {
      setReadingAnchorCoords(null);
      return;
    }

    const updateAnchor = () => {
      const card = document.querySelector('[data-reading-anchor="true"]');
      if (!card) {
        setReadingAnchorCoords(null);
        return;
      }
      const rect = card.getBoundingClientRect();
      if (rect.top > 56 && rect.top < window.innerHeight - 110) {
        const size = window.innerWidth < 640 ? 136 : 176;
        const left = Math.min(
          Math.max(rect.right - size - 8, 12),
          window.innerWidth - size - 12
        );
        const top = Math.max(64, rect.top - size * 0.68);
        setReadingAnchorCoords({ top, left });
      } else {
        setReadingAnchorCoords(null);
      }
    };

    updateAnchor();
    window.addEventListener('scroll', updateAnchor, { passive: true });
    window.addEventListener('resize', updateAnchor);
    const interval = window.setInterval(updateAnchor, 900);
    return () => {
      window.removeEventListener('scroll', updateAnchor);
      window.removeEventListener('resize', updateAnchor);
      window.clearInterval(interval);
    };
  }, [focusReadingMode, anchorPosition]);

  // Smooth global pointer gaze tracking & proximity detection
  useEffect(() => {
    if (!companion) return;
    const onPointerMove = (e: PointerEvent) => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = cy - e.clientY;
      const dist = Math.hypot(dx, dy);

      gazeRef.current = {
        x: Math.max(-1, Math.min(1, dx / 360)),
        y: Math.max(-1, Math.min(1, dy / 320)),
        proximity: Math.max(0, Math.min(1, 1 - dist / 280)),
      };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [companion]);

  if (!companion) return null;

  const isReducedMotion = systemReducedMotion || reducedMotionOverride;
  const effectivePosition: CompanionAnchorPosition = focusReadingMode
    ? 'reading-anchor'
    : anchorPosition;

  const playSpeciesCue = () => {
    const profile = companion.behaviorConfig.soundProfile;
    if (profile === 'bird') jungleAudioEngine.playSfx('bird_chirp');
    else if (profile === 'cat') jungleAudioEngine.playSfx('purr');
    else jungleAudioEngine.playSfx('dog_sigh');
  };

  const spawnComfortFeedback = () => {
    const msg = t(lang, PET_WHISPERS[Math.floor(Math.random() * PET_WHISPERS.length)]);
    setWhisper(msg);
    const id = Date.now();
    setHearts((prev) => [...prev.slice(-3), id]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item !== id));
    }, 1500);
    window.setTimeout(() => {
      setWhisper((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handlePointerDown = () => {
    playSpeciesCue();
    setReactionSignal({ id: Date.now(), state: 'happy' });
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      setReactionSignal({ id: Date.now(), state: 'stretch' });
      playSpeciesCue();
      spawnComfortFeedback();
    }, 380);
  };

  const handlePointerRelease = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleDoubleClick = () => {
    setReactionSignal({ id: Date.now(), state: 'curious' });
    jungleAudioEngine.playSfx('easter_egg');
    spawnComfortFeedback();
  };

  // Non-obstructive responsive placement classes (respects mobile sticky cap & bottom bar)
  const useReadingCoords = effectivePosition === 'reading-anchor' && readingAnchorCoords !== null;
  const cornerClasses =
    effectivePosition === 'bottom-left'
      ? 'bottom-16 left-3 sm:bottom-5 sm:left-5'
      : 'bottom-16 right-3 sm:bottom-16 sm:right-5';

  return (
    <div
      ref={wrapperRef}
      style={
        useReadingCoords && readingAnchorCoords
          ? {
              top: `${readingAnchorCoords.top}px`,
              left: `${readingAnchorCoords.left}px`,
            }
          : undefined
      }
      className={`fixed z-30 transition-[transform,opacity] duration-300 ease-out pointer-events-none select-none ${
        useReadingCoords ? '' : cornerClasses
      } w-[136px] h-[136px] sm:w-[196px] sm:h-[196px]`}
    >
      {/* Interactive Click/Pet Hit Target */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`${companion.name} — tap to greet, hold to pet`}
        title={`${companion.name} (${liveState}) — Click to greet, hold to pet`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerRelease}
        onPointerCancel={handlePointerRelease}
        onPointerLeave={handlePointerRelease}
        onDoubleClick={handleDoubleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            playSpeciesCue();
            setReactionSignal({ id: Date.now(), state: 'happy' });
            spawnComfortFeedback();
          }
        }}
        className="w-full h-full pointer-events-auto cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-amber-500/70"
      >
        <AnimalViewer
          modelUrl={companion.modelUrl}
          fallbackImageUrl={
            companion.thumbnailUrl || SPECIES_FALLBACK_PORTRAITS[companion.species]
          }
          altLabel={companion.name}
          animationMap={companion.animationMap}
          personality={companion.personality}
          behaviorConfig={companion.behaviorConfig}
          reactionSignal={reactionSignal}
          gazeRef={gazeRef}
          quality={quality}
          interactiveOrbit={false}
          transparentBackground={true}
          focusAnchored={focusReadingMode}
          reducedMotion={isReducedMotion}
          enableWebGPU={true}
          lazy={true}
          cosmeticGoldenCollar={cosmeticGoldenCollar}
          cosmeticFireflyGlow={cosmeticFireflyGlow}
          onStateChange={setLiveState}
        />
      </div>

      {/* Gentle Floating Hearts on Pet / Reaction */}
      {hearts.map((id) => (
        <div
          key={id}
          className="absolute -top-2 left-1/2 -translate-x-1/2 pointer-events-none flex items-center gap-1.5 text-rose-400 animate-bounce"
        >
          <Heart className="w-3.5 h-3.5 fill-rose-400/85" />
          <Heart className="w-2.5 h-2.5 fill-rose-300/85 -mt-2" />
        </div>
      ))}

      {/* Gentle Comfort Whisper Bubble */}
      {whisper && (
        <div
          style={{
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
          className={`absolute bottom-full mb-1.5 w-52 px-3 py-2 rounded-2xl bg-[#FDF8F4]/88 dark:bg-[#1E191B]/88 border border-stone-200/70 dark:border-stone-700/70 text-[#3B2E2A] dark:text-[#F4EAE4] text-[11px] leading-snug shadow-lg flex items-start gap-1.5 pointer-events-none ${
            effectivePosition === 'bottom-left' ? 'left-0' : 'right-0'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
          <span>{whisper}</span>
        </div>
      )}
    </div>
  );
};
