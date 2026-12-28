import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Cookie, Droplets, Footprints, Heart, Moon, Music2, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { jungleAudioEngine } from '../lib/jungleAudioEngine';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';
import {
  CompanionBondState,
  getCompanionMood,
  getCompanionMoodLabel,
  pulseHaptic,
  readCompanionBond,
  recordCompanionCare,
  subscribeCompanionBond,
} from '../lib/companionBond';
import {
  AnimalRigPose,
  ArticulatedAnimalRig,
  ArticulatedAnimalSpecies,
  ArticulatedBirdRig,
  BirdFlightPhase,
  BirdRigPose,
  CompanionGaitMode,
} from './ArticulatedCompanionRigs';

export type LivingAnimalKind = ArticulatedAnimalSpecies | 'none';
export type LivingBirdKind =
  | 'raven'
  | 'crow'
  | 'owl'
  | 'robin'
  | 'mystic_bird'
  | 'dino_bird'
  | 'none';

/** Shared spatial registry so ground companions detect nearby friends and greet */
const groundCompanionRegistry = new Map<
  number,
  { x: number; mode: CompanionGaitMode; lastGreetMs: number }
>();

export interface LivingAnimalSpec {
  id: ArticulatedAnimalSpecies;
  companionId: string;
  label: string;
  labels: Record<Language, string>;
  speedPx: number;
  /** Radians of gait cycle per pixel traveled so paws/feet never glide on ice */
  stridePerPx: number;
  widthPx: number;
  heightPx: number;
  sfx: 'dog_sigh' | 'purr' | 'leaf_rustle' | 'bird_chirp';
  swatch: string;
}

export const LIVING_ANIMAL_ROSTER: LivingAnimalSpec[] = [
  {
    id: 'golden',
    companionId: 'golden',
    label: 'Golden Retriever',
    labels: {
      en: 'Golden Retriever',
      th: 'โกลเด้นรีทรีฟเวอร์',
      ja: 'ゴールデン・レトリバー',
      ko: '골든 리트리버',
      zh: '金毛寻回犬',
      vi: 'Chó Golden',
      hi: 'गोल्डन रिट्रीवर',
      es: 'Golden Retriever',
    },
    speedPx: 62,
    stridePerPx: 0.165,
    widthPx: 102,
    heightPx: 72,
    sfx: 'dog_sigh',
    swatch: '#D4AF6A',
  },
  {
    id: 'wolf',
    companionId: 'husky',
    label: 'Silver Wolf',
    labels: {
      en: 'Silver Wolf',
      th: 'หมาป่าสีเงิน',
      ja: '銀の狼',
      ko: '은빛 늑대',
      zh: '银狼',
      vi: 'Sói Bạc',
      hi: 'रजत भेड़िया',
      es: 'Lobo Plateado',
    },
    speedPx: 68,
    stridePerPx: 0.155,
    widthPx: 100,
    heightPx: 70,
    sfx: 'dog_sigh',
    swatch: '#94A3B8',
  },
  {
    id: 'fox',
    companionId: 'fox',
    label: 'Forest Fox',
    labels: {
      en: 'Forest Fox',
      th: 'จิ้งจอกป่า',
      ja: '森の狐',
      ko: '숲속 여우',
      zh: '森林狐',
      vi: 'Cáo Rừng',
      hi: 'वन लोमड़ी',
      es: 'Zorro del Bosque',
    },
    speedPx: 70,
    stridePerPx: 0.175,
    widthPx: 94,
    heightPx: 66,
    sfx: 'leaf_rustle',
    swatch: '#C97B4B',
  },
  {
    id: 'cat',
    companionId: 'cat',
    label: 'Temple Cat',
    labels: {
      en: 'Temple Cat',
      th: 'แมวแห่งวิหาร',
      ja: '神殿の猫',
      ko: '신전 고양이',
      zh: '神殿灵猫',
      vi: 'Mèo Đền Thờ',
      hi: 'मंदिर बिल्ली',
      es: 'Gato del Templo',
    },
    speedPx: 50,
    stridePerPx: 0.185,
    widthPx: 90,
    heightPx: 62,
    sfx: 'purr',
    swatch: '#D49A6A',
  },
  {
    id: 'shepherd',
    companionId: 'shepherd',
    label: 'Guardian Hound',
    labels: {
      en: 'Guardian Hound',
      th: 'สุนัขผู้พิทักษ์',
      ja: '守護犬',
      ko: '수호견',
      zh: '守护灵犬',
      vi: 'Chó Hộ Mệnh',
      hi: 'संरक्षक श्वान',
      es: 'Sabueso Guardián',
    },
    speedPx: 64,
    stridePerPx: 0.16,
    widthPx: 98,
    heightPx: 68,
    sfx: 'dog_sigh',
    swatch: '#A68358',
  },
  {
    id: 'rabbit',
    companionId: 'rabbit',
    label: 'Moon Rabbit',
    labels: {
      en: 'Moon Rabbit',
      th: 'กระต่ายจันทร์',
      ja: '月のうさぎ',
      ko: '달토끼',
      zh: '月兔',
      vi: 'Thỏ Ngọc',
      hi: 'चंद्र खरगोश',
      es: 'Conejo Lunar',
    },
    speedPx: 54,
    stridePerPx: 0.19,
    widthPx: 74,
    heightPx: 58,
    sfx: 'leaf_rustle',
    swatch: '#E5DFD3',
  },
  {
    id: 'capybara',
    companionId: 'capybara',
    label: 'Calm Capybara',
    labels: {
      en: 'Calm Capybara',
      th: 'คาปิบาราสงบ',
      ja: '穏やかなカピバラ',
      ko: '평온한 카피바라',
      zh: '静心水豚',
      vi: 'Chuột Lang Nước',
      hi: 'शांत कैपीबारा',
      es: 'Capibara Sereno',
    },
    speedPx: 36,
    stridePerPx: 0.15,
    widthPx: 88,
    heightPx: 60,
    sfx: 'leaf_rustle',
    swatch: '#9B7B5C',
  },
  {
    id: 'turtle',
    companionId: 'turtle',
    label: 'Sacred Turtle',
    labels: {
      en: 'Sacred Turtle',
      th: 'เต่าศักดิ์สิทธิ์',
      ja: '神聖な亀',
      ko: '신성한 거북',
      zh: '神龟',
      vi: 'Rùa Linh',
      hi: 'पवित्र कछुआ',
      es: 'Tortuga Sagrada',
    },
    speedPx: 22,
    stridePerPx: 0.21,
    widthPx: 82,
    heightPx: 54,
    sfx: 'leaf_rustle',
    swatch: '#64A99A',
  },
  {
    id: 'snail',
    companionId: 'snail',
    label: 'Stillness Snail',
    labels: {
      en: 'Stillness Snail',
      th: 'หอยทากแห่งความนิ่ง',
      ja: '静寂のカタツムリ',
      ko: '고요한 달팽이',
      zh: '静谧蜗牛',
      vi: 'Ốc Sên Tĩnh Lặng',
      hi: 'शांति घोंघा',
      es: 'Caracol Sereno',
    },
    speedPx: 14,
    stridePerPx: 0.24,
    widthPx: 68,
    heightPx: 46,
    sfx: 'leaf_rustle',
    swatch: '#B39362',
  },
];

const COMPANION_UI_COPY: Record<
  Language,
  {
    roam: string;
    sit: string;
    sleep: string;
    pet: string;
    birdTitle: string;
    birdAria: string;
    tapToPet: string;
  }
> = {
  en: {
    roam: 'Roam',
    sit: 'Sit',
    sleep: 'Sleep',
    pet: 'Pet',
    birdTitle: 'Sanctuary Songbird',
    birdAria: 'Songbird perched on navigation tab — tap to flutter',
    tapToPet: 'tap to pet',
  },
  th: {
    roam: 'เดินเล่น',
    sit: 'นั่งพัก',
    sleep: 'นอนหลับ',
    pet: 'ลูบหัว',
    birdTitle: 'นกน้อยแห่งวิหาร',
    birdAria: 'นกน้อยเกาะอยู่บนแถบนำทาง — แตะเพื่อให้บิน',
    tapToPet: 'แตะเพื่อลูบหัว',
  },
  ja: {
    roam: '散歩',
    sit: 'おすわり',
    sleep: '眠る',
    pet: 'なでる',
    birdTitle: '聖域の小鳥',
    birdAria: 'タブに止まる小鳥 — タップして羽ばたく',
    tapToPet: 'タップしてなでる',
  },
  ko: {
    roam: '산책',
    sit: '앉기',
    sleep: '낮잠',
    pet: '쓰다듬기',
    birdTitle: '성소의 작은 새',
    birdAria: '탭에 앉은 새 — 탭하여 날개짓하기',
    tapToPet: '탭하여 쓰다듬기',
  },
  zh: {
    roam: '漫步',
    sit: '坐下',
    sleep: '小憩',
    pet: '轻抚',
    birdTitle: '圣殿鸣鸟',
    birdAria: '停驻在标签上的小鸟 — 点击飞舞',
    tapToPet: '点击轻抚',
  },
  vi: {
    roam: 'Đi dạo',
    sit: 'Ngồi',
    sleep: 'Ngủ',
    pet: 'Vuốt ve',
    birdTitle: 'Chim Hót Đền Thiêng',
    birdAria: 'Chú chim nhỏ đậu trên thanh điều hướng — chạm để bay',
    tapToPet: 'chạm để vuốt ve',
  },
  hi: {
    roam: 'घूमना',
    sit: 'बैठना',
    sleep: 'सोना',
    pet: 'दुलार',
    birdTitle: 'पवित्र चिड़िया',
    birdAria: 'नेविगेशन पर बैठी चिड़िया — उड़ने के लिए टैप करें',
    tapToPet: 'दुलार करने के लिए टैप करें',
  },
  es: {
    roam: 'Pasear',
    sit: 'Sentar',
    sleep: 'Dormir',
    pet: 'Acariciar',
    birdTitle: 'Pájaro del Santuario',
    birdAria: 'Pájaro posado en la pestaña — toca para volar',
    tapToPet: 'toca para acariciar',
  },
};

export function mapCompanionIdToLivingAnimal(companionId: string): LivingAnimalKind {
  const id = (companionId || '').toLowerCase();
  if (!id || id === 'none') return 'none';
  if (id.includes('golden')) return 'golden';
  if (id.includes('wolf') || id.includes('husky')) return 'wolf';
  if (id.includes('fox') || id.includes('shiba')) return 'fox';
  if (id.includes('cat')) return 'cat';
  if (id.includes('rabbit') || id.includes('bunny')) return 'rabbit';
  if (id.includes('capybara')) return 'capybara';
  if (id.includes('turtle') || id.includes('tortoise')) return 'turtle';
  if (id.includes('snail')) return 'snail';
  if (
    id.includes('shepherd') ||
    id.includes('labrador') ||
    id.includes('corgi') ||
    id.includes('beagle') ||
    id.includes('poodle') ||
    id.includes('pug') ||
    id.includes('dachshund') ||
    id.includes('pomeranian') ||
    id.includes('frenchie')
  ) {
    return 'shepherd';
  }
  return 'golden';
}

/**
 * Failure guard: If an articulated companion rig ever throws an error,
 * hide that companion cleanly (return null) rather than falling back to a cropped photo.
 */
class CompanionRigGuard extends React.Component<
  { children: React.ReactNode; resetKey?: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; resetKey?: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { resetKey?: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch() {
    // Silently hide broken rig cleanly without noisy fallback frames
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export interface LivingSanctuaryAnimalsProps {
  animalKind: LivingAnimalKind;
  birdKind: LivingBirdKind;
  groundSquad?: LivingAnimalKind[];
  birdSquad?: LivingBirdKind[];
  activePortal?: string;
  lang?: Language;
  reducedMotion?: boolean;
}

interface SafeRailSpan {
  minX: number;
  maxX: number;
}

interface GroundRailLayout {
  spans: SafeRailSpan[];
  liftedAboveDock: boolean;
  hasClearLedge: boolean;
}

/**
 * Computes unobstructed horizontal foreground ledges on BOTH the left and right
 * sides of the centered floating icon dock (`[data-sanctuary-dock-pill]`).
 * If the viewport is too narrow to offer a clean unobstructed side ledge,
 * returns `hasClearLedge: false` so the companion hides cleanly instead of
 * colliding with or getting clipped under the left/right sidebars.
 */
function computeSafeGroundRails(companionWidth: number): GroundRailLayout {
  if (typeof window === 'undefined') {
    return { spans: [{ minX: 16, maxX: 220 }], liftedAboveDock: false, hasClearLedge: true };
  }
  const vw = window.innerWidth || 1024;
  const scaleFactor = vw >= 1024 ? 0.68 : 0.62;
  const effectiveWidth = Math.round(companionWidth * scaleFactor);
  const pad = 16;
  const clearance = 18;
  const minTravelRoom = 26;
  const maxRight = Math.max(pad, vw - effectiveWidth - pad);

  // Measure the actual centered floating dock pill first so left & right ledges stay open
  const pillEl = document.querySelector('[data-sanctuary-dock-pill]');
  if (pillEl) {
    const rect = pillEl.getBoundingClientRect();
    if (rect.width > 40 && rect.height > 20) {
      const leftSpanMax = Math.floor(rect.left - effectiveWidth - clearance);
      const rightSpanMin = Math.ceil(rect.right + clearance);
      const spans: SafeRailSpan[] = [];
      if (leftSpanMax - pad >= minTravelRoom) {
        spans.push({ minX: pad, maxX: Math.min(maxRight, leftSpanMax) });
      }
      if (maxRight - rightSpanMin >= minTravelRoom) {
        spans.push({ minX: Math.max(pad, rightSpanMin), maxX: maxRight });
      }
      if (spans.length > 0) {
        return { spans, liftedAboveDock: false, hasClearLedge: true };
      }
      return { spans: [], liftedAboveDock: false, hasClearLedge: false };
    }
  }

  // Fallback if pill hasn't painted yet (only on desktop viewports wide enough for side ledges)
  const estimatedPillHalf = vw >= 1024 ? 260 : 185;
  const center = vw / 2;
  const leftMax = Math.floor(center - estimatedPillHalf - effectiveWidth - clearance);
  const rightMin = Math.ceil(center + estimatedPillHalf + clearance);
  const fallbackSpans: SafeRailSpan[] = [];
  if (leftMax - pad >= minTravelRoom) fallbackSpans.push({ minX: pad, maxX: Math.min(maxRight, leftMax) });
  if (maxRight - rightMin >= minTravelRoom) fallbackSpans.push({ minX: Math.max(pad, rightMin), maxX: maxRight });
  if (fallbackSpans.length > 0) {
    return { spans: fallbackSpans, liftedAboveDock: false, hasClearLedge: true };
  }
  return { spans: [], liftedAboveDock: false, hasClearLedge: false };
}

function clampToNearestRail(x: number, spans: SafeRailSpan[]): number {
  if (!spans.length) return 16;
  let best = x;
  let bestDist = Infinity;
  for (const span of spans) {
    const clamped = Math.max(span.minX, Math.min(span.maxX, x));
    const d = Math.abs(clamped - x);
    if (d < bestDist) {
      bestDist = d;
      best = clamped;
    }
  }
  return Number.isFinite(best) ? best : 16;
}

interface BirdFlightSim {
  phase: BirdFlightPhase;
  x: number;
  y: number;
  facing: 1 | -1;
  pitchDeg: number;
  bankFactor: number;
  wingPhase: number;
  hopTimer: number;
  targetTabId: string | null;
  p0x: number;
  p0y: number;
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
  p3x: number;
  p3y: number;
  progress: number;
  durationSec: number;
  nextBlinkIn: number;
  blink: number;
  headTurnDeg: number;
  targetHeadTurnDeg: number;
  nextHeadMoveIn: number;
}

/**
 * Behavior-Driven Articulated Sanctuary Companions:
 * - Zero flat sliding photos: multi-part articulated SVG rigs with real procedural gait & wingbeat physics
 * - Species-specific locomotion (Birds: flapping climb, banking turns, gliding arcs, landing hops & perch pauses;
 *   Cat: edge-prowling stride, tail flicks, crouch-and-settle idle & ear twitches;
 *   Turtle: slow alternating leg gait; Dogs: trotting bounce + tail wag with natural start/stop easing)
 * - Environmental awareness: safe viewport rails clear of active dock/buttons & clean tab-change transitions
 * - Failure guard: cleanly hides a companion if any rig fails rather than showing a cropped square photo
 */
const SingleLivingSanctuaryPair: React.FC<
  LivingSanctuaryAnimalsProps & { slotIndex?: number }
> = ({
  animalKind,
  birdKind,
  activePortal,
  lang = 'en',
  reducedMotion = false,
  slotIndex = 0,
}) => {
  const uiCopy = COMPANION_UI_COPY[lang] || COMPANION_UI_COPY.en;
  const spec =
    animalKind !== 'none'
      ? LIVING_ANIMAL_ROSTER.find((a) => a.id === animalKind) || LIVING_ANIMAL_ROSTER[0]
      : null;

  const [sysReduced, setSysReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSysReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSysReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isReduced = reducedMotion || sysReduced;

  const { effectiveTheme } = useSanctuaryTheme();
  const rimHex = effectiveTheme.ledHex || effectiveTheme.accentHex || '#D4AF6A';

  // =========================================================================
  // 1. ARTICULATED GROUND COMPANION ENGINE (DAILY ROUTINE: PATROL · DRINK · PLAY · SLEEP)
  // =========================================================================
  const animalNodeRef = useRef<HTMLDivElement | null>(null);
  const animalSimRef = useRef({
    x: 24,
    vx: 0,
    targetX: 160,
    facing: 1 as 1 | -1,
    mode: 'sit' as CompanionGaitMode,
    pendingGoal: null as null | 'drink' | 'sleep' | 'play',
    routineStep: 0,
    stridePhase: 0,
    timeSec: 0,
    happyPulse: 0,
    blink: 0,
    nextBlinkIn: 2.8,
    earTwitch: 0,
    nextEarTwitchIn: 3.4,
    modeTimerSec: 2.2,
  });

  const [animalPose, setAnimalPose] = useState<AnimalRigPose>({
    mode: 'sit',
    stridePhase: 0,
    speedNorm: 0,
    timeSec: 0,
    happyPulse: 0,
    blink: 0,
    earTwitch: 0,
  });
  const [animalFacing, setAnimalFacing] = useState<1 | -1>(1);
  const [hearts, setHearts] = useState<number[]>([]);
  const [notes, setNotes] = useState<number[]>([]);
  const [sparkles, setSparkles] = useState<{ id: number; tone: 'gold' | 'aqua' }[]>([]);
  const [treatFx, setTreatFx] = useState<number | null>(null);
  const [waterFx, setWaterFx] = useState<number | null>(null);
  const [petBounceKey, setPetBounceKey] = useState(0);
  const [careMenuPinned, setCareMenuPinned] = useState(false);
  const [birdSparkle, setBirdSparkle] = useState<number | null>(null);
  const [bondState, setBondState] = useState<CompanionBondState>(() => readCompanionBond());
  const [hasClearLedge, setHasClearLedge] = useState(true);
  const [actionAlign, setActionAlign] = useState<'left' | 'center' | 'right'>('left');
  const [ledgeTransitioning, setLedgeTransitioning] = useState(false);
  const ledgeSwitchTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeCompanionBond(setBondState);
  }, []);

  const companionMood = getCompanionMood(bondState);
  const companionMoodLabel = getCompanionMoodLabel(companionMood);

  // Subtle live mood label shown on hover matching current daily routine
  const liveMoodPillLabel = (() => {
    if (animalPose.happyPulse > 0.25) return 'Happy';
    switch (animalPose.mode) {
      case 'sleep':
        return 'Sleepy';
      case 'drink':
        return 'Thirsty';
      case 'play':
        return 'Playful';
      case 'greet':
        return 'Friendly';
      case 'sniff':
        return 'Curious';
      case 'stretch':
        return 'Cozy';
      case 'crouch':
      case 'sit':
        return companionMoodLabel || 'Calm';
      default:
        return companionMoodLabel || 'Happy';
    }
  })();

  const isLeftCornerPet = slotIndex % 2 === 0;

  const pickSafeGroundTarget = useCallback(
    (currentX: number, companionWidth: number, isCat: boolean): number => {
      const { spans } = computeSafeGroundRails(companionWidth);
      if (!spans.length) return currentX;
      // Keep companion within its active clear rail so it never walks over the centered dock
      const currentSpan =
        spans.find((s) => currentX >= s.minX - 18 && currentX <= s.maxX + 18) || spans[0];
      const range = Math.max(8, currentSpan.maxX - currentSpan.minX);

      // Cats prefer sleek edge-prowling toward outer rail edges
      if (isCat && range > 36) {
        const nearLeft = currentX - currentSpan.minX < range * 0.45;
        return nearLeft
          ? currentSpan.maxX - Math.random() * Math.min(28, range * 0.2)
          : currentSpan.minX + Math.random() * Math.min(28, range * 0.2);
      }

      let target = currentSpan.minX + Math.random() * range;
      if (Math.abs(target - currentX) < Math.min(72, range * 0.4)) {
        target =
          currentX > currentSpan.minX + range * 0.5
            ? currentSpan.minX + Math.random() * range * 0.35
            : currentSpan.maxX - Math.random() * range * 0.35;
      }
      return Math.max(currentSpan.minX, Math.min(currentSpan.maxX, target));
    },
    []
  );

  // Settle cleanly and clamp to safe rails when tab changes
  useEffect(() => {
    if (!spec) return;
    const s = animalSimRef.current;
    const { spans, hasClearLedge: clearLedge } = computeSafeGroundRails(spec.widthPx);
    setHasClearLedge(clearLedge);
    if (spans.length > 0) {
      s.x = clampToNearestRail(s.x, spans);
      s.targetX = clampToNearestRail(s.targetX, spans);
    }
    if (s.mode === 'roam') {
      s.mode = spec.id === 'cat' ? 'crouch' : 'sit';
      s.modeTimerSec = 2.6 + Math.random() * 2.2;
    }
  }, [activePortal, spec]);

  useEffect(() => {
    if (!spec) return;
    const s = animalSimRef.current;
    const { spans, hasClearLedge: clearLedge } = computeSafeGroundRails(spec.widthPx);
    setHasClearLedge(clearLedge);
    if (spans.length > 0) {
      // Stagger Active Squad companions across left & right safe ledges so they roam simultaneously without stacking
      const targetSpan = spans[slotIndex % spans.length] || spans[0];
      const spanWidth = Math.max(8, targetSpan.maxX - targetSpan.minX);
      const frac = slotIndex === 0 ? 0.15 : slotIndex === 1 ? 0.82 : 0.48;
      s.x = Math.max(targetSpan.minX, Math.min(targetSpan.maxX, targetSpan.minX + spanWidth * frac));
      s.targetX = pickSafeGroundTarget(s.x, spec.widthPx, spec.id === 'cat');
    }

    if (animalNodeRef.current) {
      animalNodeRef.current.style.transform = `translate3d(${Math.round(s.x)}px, 0, 0)`;
    }

    if (isReduced) {
      s.mode = 'sit';
      s.vx = 0;
      setAnimalPose({
        mode: 'sit',
        stridePhase: 0,
        speedNorm: 0,
        timeSec: 0,
        happyPulse: 0,
        blink: 0,
        earTwitch: 0,
      });
      return;
    }

    let disposed = false;
    let rafId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      s.timeSec += dt;

      // Natural blinking
      s.nextBlinkIn -= dt;
      if (s.nextBlinkIn <= 0) {
        s.blink = 1;
        s.nextBlinkIn = 2.6 + Math.random() * 3.8;
      } else if (s.blink > 0) {
        s.blink = Math.max(0, s.blink - dt * 7.5);
      }

      // Expressive ear twitch (especially frequent & crisp for cat & fox)
      s.nextEarTwitchIn -= dt;
      if (s.nextEarTwitchIn <= 0) {
        s.earTwitch = 1;
        s.nextEarTwitchIn = spec.id === 'cat' ? 2.2 + Math.random() * 3.2 : 4.2 + Math.random() * 5.0;
      } else if (s.earTwitch > 0) {
        s.earTwitch = Math.max(0, s.earTwitch - dt * 8.5);
      }

      if (s.happyPulse > 0) {
        s.happyPulse = Math.max(0, s.happyPulse - dt * 1.15);
      }

      const railLayout = computeSafeGroundRails(spec.widthPx);
      const activeSpans = railLayout.spans;
      const activeSpan =
        activeSpans.find((sp) => s.x >= sp.minX - 18 && s.x <= sp.maxX + 18) || activeSpans[0];

      if (!railLayout.hasClearLedge || !activeSpan) {
        uiAccum += dt;
        if (uiAccum >= 0.12) {
          uiAccum = 0;
          setHasClearLedge((prev) => (prev ? false : prev));
        }
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const maxSpeed = window.innerWidth < 640 ? spec.speedPx * 0.78 : spec.speedPx;
      const nowMs = Date.now();

      // Update shared spatial registry so other companions can detect and greet this one
      const myEntry = groundCompanionRegistry.get(slotIndex) || {
        x: s.x,
        mode: s.mode,
        lastGreetMs: 0,
      };
      myEntry.x = s.x;
      myEntry.mode = s.mode;
      groundCompanionRegistry.set(slotIndex, myEntry);

      // Check for a nearby companion to trigger the "greet" state
      if (
        (s.mode === 'roam' || s.mode === 'sit' || s.mode === 'sniff') &&
        nowMs - myEntry.lastGreetMs > 12000
      ) {
        for (const [otherSlot, other] of groundCompanionRegistry.entries()) {
          if (otherSlot === slotIndex) continue;
          const dist = Math.abs(other.x - s.x);
          if (dist < 108 && other.mode !== 'sleep' && nowMs - other.lastGreetMs > 9000) {
            const faceDir: 1 | -1 = other.x >= s.x ? 1 : -1;
            if (faceDir !== s.facing) {
              s.facing = faceDir;
              setAnimalFacing(faceDir);
            }
            s.vx = 0;
            s.mode = 'greet';
            s.modeTimerSec = 2.4;
            s.happyPulse = 0.9;
            myEntry.lastGreetMs = nowMs;
            other.lastGreetMs = nowMs;
            const heartId = nowMs + slotIndex;
            setHearts((prev) => [...prev.slice(-2), heartId]);
            setNotes((prev) => [...prev.slice(-2), heartId + 17]);
            window.setTimeout(() => {
              setHearts((prev) => prev.filter((item) => item !== heartId));
              setNotes((prev) => prev.filter((item) => item !== heartId + 17));
            }, 1250);
            break;
          }
        }
      }

      if (s.mode === 'roam') {
        s.targetX = Math.max(activeSpan.minX, Math.min(activeSpan.maxX, s.targetX));
        const dx = s.targetX - s.x;
        const absDx = Math.abs(dx);

        if (absDx < 3.5 && Math.abs(s.vx) < 8) {
          s.vx = 0;
          if (s.pendingGoal === 'drink') {
            s.pendingGoal = null;
            s.mode = 'drink';
            // Face the corner edge water bowl
            const bowlFace: 1 | -1 = isLeftCornerPet ? -1 : 1;
            if (bowlFace !== s.facing) {
              s.facing = bowlFace;
              setAnimalFacing(bowlFace);
            }
            s.modeTimerSec = 5.2 + Math.random() * 1.8;
          } else if (s.pendingGoal === 'play') {
            s.pendingGoal = null;
            s.mode = 'play';
            s.modeTimerSec = 4.6 + Math.random() * 2.0;
          } else if (s.pendingGoal === 'sleep') {
            s.pendingGoal = null;
            s.mode = 'sleep';
            s.modeTimerSec = 8.5 + Math.random() * 4.5;
          } else if (spec.id === 'cat') {
            s.mode = 'crouch';
            s.modeTimerSec = 2.8 + Math.random() * 2.0;
          } else if (spec.id === 'turtle' || spec.id === 'snail') {
            s.mode = 'sit';
            s.modeTimerSec = 3.8 + Math.random() * 2.4;
          } else {
            s.mode = 'sniff';
            s.modeTimerSec = 2.0 + Math.random() * 1.4;
          }
        } else {
          const dir: 1 | -1 = dx >= 0 ? 1 : -1;
          if (dir !== s.facing) {
            s.facing = dir;
            setAnimalFacing(dir);
          }
          // Smooth natural start/stop deceleration ramp within 46px of target
          const decelFactor = Math.min(1, Math.max(0.18, absDx / 46));
          const desiredVx = dir * maxSpeed * decelFactor;
          const accelLerp = Math.min(1, dt * (spec.id === 'turtle' ? 3.2 : 5.2));
          s.vx += (desiredVx - s.vx) * accelLerp;

          const prevX = s.x;
          s.x = Math.max(activeSpan.minX, Math.min(activeSpan.maxX, s.x + s.vx * dt));
          const moved = Math.abs(s.x - prevX);
          // Gait phase advances strictly with real ground distance (zero ice-skating!)
          s.stridePhase += moved * spec.stridePerPx;
        }
      } else {
        // Gentle velocity decay when halting
        s.vx *= Math.max(0, 1 - dt * 10);
        if (Math.abs(s.vx) < 0.5) s.vx = 0;

        s.modeTimerSec -= dt;
        if (s.modeTimerSec <= 0) {
          if (s.mode === 'drink') {
            s.happyPulse = 0.65;
            s.mode = 'sit';
            s.modeTimerSec = 2.8 + Math.random() * 1.8;
          } else if (s.mode === 'play') {
            const noteId = nowMs + slotIndex + 5;
            setNotes((prev) => [...prev.slice(-2), noteId]);
            window.setTimeout(() => {
              setNotes((prev) => prev.filter((item) => item !== noteId));
            }, 1100);
            s.mode = spec.id === 'cat' ? 'crouch' : 'sit';
            s.modeTimerSec = 2.6 + Math.random() * 1.8;
          } else if (s.mode === 'greet') {
            s.targetX = pickSafeGroundTarget(s.x, spec.widthPx, spec.id === 'cat');
            s.mode = 'roam';
          } else if (s.mode === 'sleep') {
            s.mode = spec.id === 'turtle' || spec.id === 'snail' ? 'sit' : 'stretch';
            s.modeTimerSec = 2.4;
          } else {
            // Structured daily routine cycle: PATROL -> DRINK -> PLAY -> SLEEP -> PATROL
            const step = s.routineStep % 4;
            s.routineStep += 1;
            if (step === 0) {
              // Walk calmly to corner water bowl for DRINK
              s.pendingGoal = 'drink';
              const bowlX = isLeftCornerPet
                ? activeSpan.minX + 18
                : Math.max(activeSpan.minX, activeSpan.maxX - 18);
              s.targetX = bowlX;
              s.mode = 'roam';
            } else if (step === 1) {
              // Short patrol then playful hop & chase
              s.pendingGoal = 'play';
              s.targetX = pickSafeGroundTarget(s.x, spec.widthPx, spec.id === 'cat');
              s.mode = 'roam';
            } else if (step === 2) {
              // Curl up on glowing cushion for SLEEP
              s.pendingGoal = 'sleep';
              s.targetX = pickSafeGroundTarget(s.x, spec.widthPx, spec.id === 'cat');
              s.mode = 'roam';
            } else {
              // Calm patrol walk with natural pauses
              s.pendingGoal = null;
              if (activeSpans.length >= 2 && Math.random() < 0.25 && ledgeSwitchTimeoutRef.current === null) {
                const otherSpan = activeSpans.find((sp) => sp !== activeSpan) || activeSpans[0];
                const isMovingRight = otherSpan.minX > activeSpan.minX;
                setLedgeTransitioning(true);
                ledgeSwitchTimeoutRef.current = window.setTimeout(() => {
                  ledgeSwitchTimeoutRef.current = null;
                  s.x = isMovingRight ? otherSpan.minX + 6 : otherSpan.maxX - 6;
                  s.targetX = isMovingRight
                    ? otherSpan.maxX - Math.random() * Math.min(24, (otherSpan.maxX - otherSpan.minX) * 0.25)
                    : otherSpan.minX + Math.random() * Math.min(24, (otherSpan.maxX - otherSpan.minX) * 0.25);
                  s.vx = 0;
                  setLedgeTransitioning(false);
                }, 240);
              } else {
                s.targetX = pickSafeGroundTarget(s.x, spec.widthPx, spec.id === 'cat');
              }
              s.mode = 'roam';
            }
          }
        }
      }

      if (animalNodeRef.current) {
        animalNodeRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, 0, 0)`;
      }

      // 30fps articulated React pose commit for ultra-smooth limbs with minimal CPU overhead
      uiAccum += dt;
      if (uiAccum >= 0.032) {
        uiAccum = 0;
        const speedNorm = maxSpeed > 0 ? Math.min(1, Math.abs(s.vx) / maxSpeed) : 0;
        const vw = window.innerWidth || 1024;
        const nextAlign: 'left' | 'center' | 'right' =
          s.x < 120 ? 'left' : s.x + spec.widthPx > vw - 120 ? 'right' : 'center';
        setActionAlign((prev) => (prev === nextAlign ? prev : nextAlign));
        setHasClearLedge((prev) =>
          prev === railLayout.hasClearLedge ? prev : railLayout.hasClearLedge
        );
        setAnimalPose({
          mode: s.mode,
          stridePhase: s.stridePhase,
          speedNorm,
          timeSec: s.timeSec,
          happyPulse: s.happyPulse,
          blink: s.blink,
          earTwitch: s.earTwitch,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const onResize = () => {
      const nextLayout = computeSafeGroundRails(spec.widthPx);
      setHasClearLedge(nextLayout.hasClearLedge);
      if (nextLayout.spans.length > 0) {
        s.x = clampToNearestRail(s.x, nextLayout.spans);
        s.targetX = clampToNearestRail(s.targetX, nextLayout.spans);
      }
      if (animalNodeRef.current) {
        animalNodeRef.current.style.transform = `translate3d(${Math.round(s.x)}px, 0, 0)`;
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      groundCompanionRegistry.delete(slotIndex);
      if (ledgeSwitchTimeoutRef.current !== null) {
        window.clearTimeout(ledgeSwitchTimeoutRef.current);
        ledgeSwitchTimeoutRef.current = null;
      }
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [spec, isReduced, pickSafeGroundTarget, slotIndex]);

  const triggerSparkleBurst = (tone: 'gold' | 'aqua' = 'gold') => {
    const id = Date.now() + Math.floor(Math.random() * 100);
    setSparkles((prev) => [...prev.slice(-3), { id, tone }]);
    window.setTimeout(() => {
      setSparkles((prev) => prev.filter((item) => item.id !== id));
    }, 1080);
  };

  const handlePetAnimal = () => {
    if (!spec) return;
    jungleAudioEngine.playSfx(spec.sfx);
    pulseHaptic(12);
    recordCompanionCare('pet');
    const s = animalSimRef.current;
    s.happyPulse = 1;
    s.vx = 0;
    s.pendingGoal = null;
    s.mode = 'play';
    s.modeTimerSec = 3.2;
    setPetBounceKey((k) => k + 1);
    setCareMenuPinned(true);
    window.setTimeout(() => setCareMenuPinned(false), 3200);
    const id = Date.now();
    setHearts((prev) => [...prev.slice(-2), id]);
    setNotes((prev) => [...prev.slice(-1), id + 11]);
    triggerSparkleBurst('gold');
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item !== id));
      setNotes((prev) => prev.filter((item) => item !== id + 11));
    }, 1300);
  };

  const handleTossTreat = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!spec) return;
    jungleAudioEngine.playSfx('leaf_rustle');
    pulseHaptic([10, 40, 14]);
    recordCompanionCare('treat');
    const s = animalSimRef.current;
    s.vx = 0;
    s.mode = spec.id === 'cat' ? 'crouch' : 'sit';
    s.modeTimerSec = 4.8;
    const id = Date.now();
    setTreatFx(id);
    window.setTimeout(() => {
      jungleAudioEngine.playSfx(spec.sfx);
      s.happyPulse = 1;
      triggerSparkleBurst('gold');
      setHearts((prev) => [...prev.slice(-2), id]);
      window.setTimeout(() => {
        setHearts((prev) => prev.filter((item) => item !== id));
      }, 1150);
    }, 520);
    window.setTimeout(() => setTreatFx(null), 820);
  };

  const handleGiveWater = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!spec) return;
    jungleAudioEngine.playSfx(spec.sfx);
    pulseHaptic([8, 30, 10]);
    recordCompanionCare('water');
    const s = animalSimRef.current;
    s.vx = 0;
    s.pendingGoal = null;
    s.mode = 'drink';
    s.modeTimerSec = 4.6;
    const id = Date.now();
    setWaterFx(id);
    triggerSparkleBurst('aqua');
    window.setTimeout(() => {
      s.happyPulse = 0.85;
      setWaterFx(null);
    }, 760);
  };

  const handleCommandRoam = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!spec || isReduced) return;
    const s = animalSimRef.current;
    s.targetX = pickSafeGroundTarget(s.x, spec.widthPx, spec.id === 'cat');
    s.mode = s.mode === 'sleep' ? 'stretch' : 'roam';
    s.modeTimerSec = 1.8;
  };

  const handleCommandSit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!spec) return;
    const s = animalSimRef.current;
    s.vx = 0;
    s.mode = spec.id === 'cat' ? 'crouch' : 'sit';
    s.modeTimerSec = 7.5;
  };

  const handleCommandSleep = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!spec) return;
    const s = animalSimRef.current;
    s.vx = 0;
    s.mode = 'sleep';
    s.modeTimerSec = 12.0;
  };

  const localizedAnimalName = spec ? spec.labels[lang] || spec.label : '';

  // =========================================================================
  // 2. ARTICULATED SONGBIRD ENGINE (CLIMB · BANK · GLIDE · LANDING HOP · PERCH)
  // =========================================================================
  const birdNodeRef = useRef<HTMLDivElement | null>(null);
  const birdSimRef = useRef<BirdFlightSim>({
    phase: 'perched',
    x: 240,
    y: 4,
    facing: 1,
    pitchDeg: 0,
    bankFactor: 0,
    wingPhase: 0,
    hopTimer: 0,
    targetTabId: null,
    p0x: 240,
    p0y: 4,
    p1x: 280,
    p1y: 36,
    p2x: 340,
    p2y: 28,
    p3x: 380,
    p3y: 4,
    progress: 1,
    durationSec: 1.5,
    nextBlinkIn: 3.1,
    blink: 0,
    headTurnDeg: 0,
    targetHeadTurnDeg: 0,
    nextHeadMoveIn: 2.2,
  });

  const [birdReady, setBirdReady] = useState(false);
  const birdReadyRef = useRef(false);
  const [birdFacing, setBirdFacing] = useState<1 | -1>(1);
  const [birdPose, setBirdPose] = useState<BirdRigPose>({
    phase: 'perched',
    timeSec: 0,
    wingPhase: 0,
    pitchDeg: 0,
    bankFactor: 0,
    hopOffset: 0,
    blink: 0,
    headTurnDeg: 0,
  });

  const getTabPerchPoint = useCallback((tabEl: Element): { x: number; y: number } => {
    const rect = tabEl.getBoundingClientRect();
    const vw = typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : 1024;
    const vh = typeof window !== 'undefined' && Number.isFinite(window.innerHeight) ? window.innerHeight : 768;
    const birdW = vw < 640 ? 44 : 52;
    const birdH = vw < 640 ? 35 : 42;
    const rawX = rect.left + rect.width * 0.5 - birdW * 0.5;
    const rawY = rect.top - birdH * 0.62;
    return {
      x: Number.isFinite(rawX) ? Math.max(12, Math.min(Math.max(12, vw - birdW - 12), rawX)) : 48,
      y: Number.isFinite(rawY) ? Math.max(6, Math.min(Math.max(8, vh * 0.22), rawY)) : 6,
    };
  }, []);

  const launchBirdFlight = useCallback(
    (preferTabId?: string | null) => {
      void preferTabId;
      const vw = typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : 1024;
      const s = birdSimRef.current;
      // Upper sky corridor strictly along the top rim / outer margins — never blocks search bar, buttons, or nav labels
      const skyStops =
        slotIndex % 2 === 0
          ? [
              { id: `sky-left-edge-${slotIndex}`, x: Math.max(18, vw * 0.12), y: 2 },
              { id: `sky-mid-left-${slotIndex}`, x: Math.max(18, vw * 0.27), y: 5 },
              { id: `sky-center-left-${slotIndex}`, x: Math.max(18, vw * 0.40), y: 3 },
            ]
          : [
              { id: `sky-mid-right-${slotIndex}`, x: Math.min(vw - 68, vw * 0.62), y: 4 },
              { id: `sky-far-right-${slotIndex}`, x: Math.min(vw - 68, vw * 0.78), y: 2 },
              { id: `sky-right-edge-${slotIndex}`, x: Math.min(vw - 68, vw * 0.92), y: 6 },
            ];
      const pool = skyStops.length > 1 ? skyStops.filter((st) => st.id !== s.targetTabId) : skyStops;
      const chosenStop = pool[Math.floor(Math.random() * pool.length)] || skyStops[0];
      const nextId = chosenStop.id;
      const end = { x: chosenStop.x, y: chosenStop.y };

      if (!birdReadyRef.current || isReduced) {
        s.x = end.x;
        s.y = end.y;
        s.p3x = end.x;
        s.p3y = end.y;
        s.targetTabId = nextId;
        s.phase = 'perched';
        s.progress = 1;
        birdReadyRef.current = true;
        setBirdReady(true);
        if (birdNodeRef.current) {
          birdNodeRef.current.style.transform = `translate3d(${Math.round(end.x)}px, ${Math.round(end.y)}px, 0)`;
        }
        return;
      }

      const dist = Math.hypot(end.x - s.x, end.y - s.y);
      if (dist < 16) return;

      // Sweeping cubic Bezier arc: climb out -> graceful banking dip -> gliding swoop -> soft upward flare landing
      const dir: 1 | -1 = end.x >= s.x ? 1 : -1;
      const dipDepth = Math.min(92, Math.max(36, dist * 0.22));
      const maxArcY = Math.min(window.innerHeight * 0.28, Math.max(s.y, end.y) + dipDepth);

      s.p0x = s.x;
      s.p0y = s.y;
      s.p1x = s.x + (end.x - s.x) * 0.24;
      s.p1y = Math.max(2, s.y - 12); // slight energetic upward takeoff hop
      s.p2x = s.x + (end.x - s.x) * 0.72;
      s.p2y = maxArcY; // banking/gliding swoop arc
      s.p3x = end.x;
      s.p3y = end.y;
      s.facing = dir;
      s.targetTabId = nextId;
      s.progress = 0;
      s.durationSec = Math.max(1.05, Math.min(2.15, 0.85 + dist * 0.0024));
      s.phase = 'climb';
      s.hopTimer = 0;

      setBirdFacing(dir);
      jungleAudioEngine.playSfx('wingbeat');
    },
    [getTabPerchPoint, isReduced]
  );

  // Smooth bird transition on tab change
  useEffect(() => {
    if (birdKind === 'none' || !activePortal || !birdReadyRef.current) return;
    launchBirdFlight(activePortal);
  }, [activePortal, birdKind, launchBirdFlight]);

  useEffect(() => {
    if (birdKind === 'none') return;

    const initTimer = window.setTimeout(() => {
      launchBirdFlight(activePortal || null);
    }, 320 + slotIndex * 650);

    const wanderInterval = window.setInterval(() => {
      if (isReduced) return;
      if (birdSimRef.current.phase === 'perched') {
        launchBirdFlight(null);
      }
    }, 12500 + slotIndex * 3100);

    let disposed = false;
    let rafId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;
    let timeSec = 0;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      timeSec += dt;

      const s = birdSimRef.current;

      // Blinking & perched head-turn curiosity
      s.nextBlinkIn -= dt;
      if (s.nextBlinkIn <= 0) {
        s.blink = 1;
        s.nextBlinkIn = 2.4 + Math.random() * 3.6;
      } else if (s.blink > 0) {
        s.blink = Math.max(0, s.blink - dt * 8);
      }

      if (s.phase === 'perched') {
        s.nextHeadMoveIn -= dt;
        if (s.nextHeadMoveIn <= 0) {
          s.targetHeadTurnDeg = (Math.random() - 0.5) * 18;
          s.nextHeadMoveIn = 1.8 + Math.random() * 2.8;
        }
        s.headTurnDeg += (s.targetHeadTurnDeg - s.headTurnDeg) * Math.min(1, dt * 5);
        s.pitchDeg += (0 - s.pitchDeg) * Math.min(1, dt * 8);
        s.bankFactor *= 0.88;
      } else if (s.phase === 'land_hop') {
        s.hopTimer += dt;
        s.pitchDeg += (0 - s.pitchDeg) * Math.min(1, dt * 10);
        if (s.hopTimer >= 0.48) {
          s.phase = 'perched';
          s.hopTimer = 0;
        }
      } else {
        // Cubic Bezier flight integration with natural ease-in/out deceleration
        s.progress = Math.min(1, s.progress + dt / s.durationSec);
        const u = s.progress;
        const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const inv = 1 - ease;

        const nextX =
          inv * inv * inv * s.p0x +
          3 * inv * inv * ease * s.p1x +
          3 * inv * ease * ease * s.p2x +
          ease * ease * ease * s.p3x;
        const nextY =
          inv * inv * inv * s.p0y +
          3 * inv * inv * ease * s.p1y +
          3 * inv * ease * ease * s.p2y +
          ease * ease * ease * s.p3y;

        // Real travel vector tangent for facing & pitch
        const vx = (nextX - s.x) / dt;
        const vy = (nextY - s.y) / dt;
        const speed = Math.hypot(vx, vy);

        if (Math.abs(vx) > 6) {
          const nextFace: 1 | -1 = vx >= 0 ? 1 : -1;
          if (nextFace !== s.facing) {
            s.facing = nextFace;
            setBirdFacing(nextFace);
          }
        }

        const rawPitch = speed > 10 ? (Math.atan2(vy, Math.abs(vx) + 12) * 180) / Math.PI : 0;
        s.pitchDeg += (Math.max(-28, Math.min(28, rawPitch)) - s.pitchDeg) * Math.min(1, dt * 9);

        // Flight phases: flapping climb -> banking turn -> gliding arc -> braking flare -> landing hop
        if (u < 0.34) {
          s.phase = 'climb';
          s.wingPhase += dt * 28;
          s.bankFactor = 0.2;
        } else if (u < 0.56) {
          s.phase = 'bank';
          s.wingPhase += dt * 21;
          s.bankFactor = Math.sin(((u - 0.34) / 0.22) * Math.PI);
        } else if (u < 0.84) {
          s.phase = 'glide';
          s.wingPhase += dt * 4;
          s.bankFactor = 0.25;
        } else {
          s.phase = 'climb'; // braking flutter before touching down
          s.wingPhase += dt * 25;
          s.bankFactor = 0;
        }

        const vw = window.innerWidth || 1024;
        const vh = window.innerHeight || 768;
        s.x = Number.isFinite(nextX) ? Math.max(10, Math.min(vw - 58, nextX)) : s.p3x;
        s.y = Number.isFinite(nextY) ? Math.max(6, Math.min(vh - 48, nextY)) : s.p3y;

        if (birdNodeRef.current) {
          birdNodeRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
        }

        if (s.progress >= 1) {
          s.phase = 'land_hop';
          s.hopTimer = 0;
        }
      }

      uiAccum += dt;
      if (uiAccum >= 0.032) {
        uiAccum = 0;
        const hopOffset =
          s.phase === 'land_hop'
            ? Math.abs(Math.sin((s.hopTimer / 0.48) * Math.PI * 2)) * (1 - s.hopTimer / 0.48)
            : 0;
        setBirdPose({
          phase: s.phase,
          timeSec,
          wingPhase: s.wingPhase,
          pitchDeg: s.pitchDeg,
          bankFactor: s.bankFactor,
          hopOffset,
          blink: s.blink,
          headTurnDeg: s.headTurnDeg,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    if (!isReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    const onResize = () => {
      const s = birdSimRef.current;
      if (s.phase !== 'perched' || !s.targetTabId) return;
      const el = document.querySelector(`[data-nav-tab="${s.targetTabId}"]`);
      if (!el) return;
      const pt = getTabPerchPoint(el);
      s.x = pt.x;
      s.y = pt.y;
      if (birdNodeRef.current) {
        birdNodeRef.current.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0)`;
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      window.clearTimeout(initTimer);
      window.clearInterval(wanderInterval);
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [birdKind, isReduced, activePortal, getTabPerchPoint, launchBirdFlight]);

  const handleTapBird = () => {
    jungleAudioEngine.playSfx('bird_chirp');
    pulseHaptic(10);
    recordCompanionCare('bird');
    const id = Date.now();
    setBirdSparkle(id);
    window.setTimeout(() => setBirdSparkle((prev) => (prev === id ? null : prev)), 950);
    launchBirdFlight(null);
  };

  const companionNodes = (
    <>
      {/* Corner Water Bowl Prop (strictly behind dock inside the lane) */}
      {spec && hasClearLedge && (
        <div
          aria-hidden="true"
          className={`fixed bottom-[2px] z-30 pointer-events-none select-none ${
            isLeftCornerPet ? 'left-4' : 'right-4'
          }`}
        >
          <div className="relative w-7 h-3.5 flex items-end justify-center">
            {animalPose.mode === 'drink' && !isReduced && (
              <>
                <span
                  className="water-ripple-ring absolute top-1 left-1/2 w-5 h-2 rounded-full border border-[#7CD2FA]/85"
                />
                <span
                  className="water-ripple-ring absolute top-1 left-1/2 w-5 h-2 rounded-full border border-[#BCEBFF]/70"
                  style={{ animationDelay: '0.55s' }}
                />
              </>
            )}
            <svg viewBox="0 0 36 18" className="w-7 h-3.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
              <ellipse cx="18" cy="14.5" rx="14" ry="2.6" fill="rgba(0,0,0,0.42)" />
              <path
                d="M5 7C5 13 9.5 15.5 18 15.5C26.5 15.5 31 13 31 7Z"
                fill="#2C262E"
                stroke="rgba(212,175,106,0.52)"
                strokeWidth="1.2"
              />
              <ellipse cx="18" cy="7" rx="13" ry="3.2" fill="#1C3A4F" stroke="rgba(212,175,106,0.45)" strokeWidth="0.9" />
              <ellipse cx="18" cy="7.2" rx="10.2" ry="2.1" fill="#5BBCE8" fillOpacity="0.82" />
              <ellipse cx="14.5" cy="6.6" rx="3.2" ry="0.7" fill="#E3F7FF" fillOpacity="0.75" />
            </svg>
          </div>
        </div>
      )}

      {/* 1. ARTICULATED GROUND COMPANION (SEPARATE z-30 LANE BEHIND THE FLOATING DOCK) */}
      {spec && hasClearLedge && (
        <CompanionRigGuard resetKey={spec.id}>
          <div
            ref={animalNodeRef}
            style={{ willChange: 'transform', transform: 'translate3d(20px, 0, 0)' }}
            className={`fixed left-0 bottom-[2px] z-30 pointer-events-none select-none group/companion transition-opacity duration-250 ${
              ledgeTransitioning ? 'opacity-0' : 'opacity-100'
            } scale-[0.64] lg:scale-[0.70] origin-bottom-left`}
          >
            {/* Subtle Hover Mood Pill */}
            <div
              className={`pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#120F16]/88 border border-white/15 backdrop-blur-md text-[10px] font-semibold tracking-wide text-[#F3DFB6] shadow-[0_4px_12px_rgba(0,0,0,0.55)] whitespace-nowrap transition-all duration-150 ${
                careMenuPinned
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-1 group-hover/companion:opacity-100 group-hover/companion:translate-y-0'
              }`}
            >
              {liveMoodPillLabel}
            </div>

            {/* Compact frosted Care Pill (revealed on focus/click pin, positioned safely above hover pill) */}
            <div
              className={`pointer-events-auto absolute -top-[88px] ${
                careMenuPinned
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-1.5 pointer-events-none group-focus-within/companion:opacity-100 group-focus-within/companion:translate-y-0 group-focus-within/companion:pointer-events-auto'
              } transition-all duration-200 flex flex-col gap-1 px-2 py-1.5 rounded-2xl bg-[#14070B]/90 ring-1 ring-inset ring-white/14 shadow-[0_14px_30px_rgba(0,0,0,0.82)] backdrop-blur-xl whitespace-nowrap ${
                actionAlign === 'left'
                  ? 'left-0'
                  : actionAlign === 'right'
                    ? 'right-0'
                    : 'left-1/2 -translate-x-1/2'
              }`}
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePetAnimal();
                  }}
                  title={uiCopy.pet}
                  className="liquid-press flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold text-[#F3DFB6] hover:bg-[#D4AF6A]/20 cursor-pointer"
                >
                  <Heart className="w-3 h-3 fill-[#D4AF6A]/40" />
                  <span>{uiCopy.pet}</span>
                </button>
                <button
                  type="button"
                  onClick={handleTossTreat}
                  title="Toss Treat"
                  className="liquid-press flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold text-[#F5C584] hover:bg-[#E89B45]/20 cursor-pointer"
                >
                  <Cookie className="w-3 h-3" />
                  <span>Treat</span>
                </button>
                <button
                  type="button"
                  onClick={handleGiveWater}
                  title="Give Water"
                  className="liquid-press flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold text-[#9ED8F5] hover:bg-[#58AEE0]/20 cursor-pointer"
                >
                  <Droplets className="w-3 h-3" />
                  <span>Water</span>
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 pt-0.5 border-t border-white/10">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-[9px] font-semibold text-white/75 tracking-wide">
                    {liveMoodPillLabel}
                  </span>
                  <div className="w-12 h-1 rounded-full bg-white/12 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#D4AF6A] to-[#F3DFB6] transition-all duration-300"
                      style={{ width: `${bondState.bond}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono-tabular text-[#F3DFB6]/80">
                    {bondState.bond}%
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={handleCommandRoam}
                    title={uiCopy.roam}
                    aria-label={uiCopy.roam}
                    className={`p-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                      animalPose.mode === 'roam'
                        ? 'text-[#F5DFA9] bg-[#D4AF6A]/20'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    <Footprints className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCommandSit}
                    title={uiCopy.sit}
                    aria-label={uiCopy.sit}
                    className={`p-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                      animalPose.mode === 'sit' || animalPose.mode === 'crouch' || animalPose.mode === 'play'
                        ? 'text-[#F5DFA9] bg-[#D4AF6A]/20'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCommandSleep}
                    title={uiCopy.sleep}
                    aria-label={uiCopy.sleep}
                    className={`p-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                      animalPose.mode === 'sleep'
                        ? 'text-[#F5DFA9] bg-[#D4AF6A]/20'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    <Moon className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePetAnimal}
              aria-label={`${localizedAnimalName} — ${liveMoodPillLabel} (${bondState.bond}%) · ${uiCopy.tapToPet}`}
              title={`${localizedAnimalName} · ${liveMoodPillLabel}`}
              style={{ width: spec.widthPx, height: spec.heightPx }}
              className={`pointer-events-auto relative block focus-visible:outline-2 focus-visible:outline-[#D4AF6A] rounded-xl cursor-pointer`}
            >
              {/* Soft ground contact shadow (compresses during hops, widens during sleep) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 bottom-[2px] -translate-x-1/2 rounded-full transition-all duration-300"
                style={{
                  width:
                    animalPose.mode === 'sleep'
                      ? spec.widthPx * 0.88
                      : animalPose.mode === 'play' || animalPose.happyPulse > 0.25
                        ? spec.widthPx * 0.56
                        : spec.widthPx * 0.72,
                  height: animalPose.mode === 'sleep' ? 12 : 9,
                  background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.56) 0%, rgba(0,0,0,0) 74%)',
                }}
              />

              {/* Glowing cozy sleep cushion/mat underneath while SLEEPing */}
              {animalPose.mode === 'sleep' && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 bottom-[1px] -translate-x-1/2 rounded-full"
                  style={{
                    width: spec.widthPx * 0.96,
                    height: 18,
                    background:
                      'radial-gradient(ellipse at center, rgba(72,44,58,0.92) 0%, rgba(36,22,30,0.88) 65%, rgba(20,12,18,0) 100%)',
                    boxShadow: `0 0 18px ${rimHex}55, inset 0 1px 0 rgba(255,235,190,0.38)`,
                    border: `1px solid ${rimHex}66`,
                  }}
                />
              )}

              {/* Playful floating sparkle orb chased during PLAY */}
              {animalPose.mode === 'play' && !isReduced && (
                <span
                  aria-hidden="true"
                  className="play-orb-bob pointer-events-none absolute top-4 w-3.5 h-3.5 rounded-full"
                  style={{
                    [animalFacing === 1 ? 'right' : 'left']: '-8px',
                    background: `radial-gradient(circle at 35% 35%, #FFFFFF, ${rimHex})`,
                    boxShadow: `0 0 12px ${rimHex}, 0 0 4px #FFFFFF`,
                  }}
                />
              )}

              <div
                key={petBounceKey}
                style={{
                  transform: `scaleX(${animalFacing})`,
                  transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                  filter: `drop-shadow(0 0 5px ${rimHex}44) drop-shadow(0 6px 12px rgba(0,0,0,0.5))`,
                }}
                className={`relative z-10 w-full h-full ${
                  animalPose.happyPulse > 0.2 && !isReduced
                    ? 'retriever-hop'
                    : animalPose.mode !== 'roam' && !isReduced
                      ? 'companion-breathe'
                      : ''
                }`}
              >
                <ArticulatedAnimalRig species={spec.id} pose={animalPose} />
              </div>

              {/* Animated treat toss arc */}
              {treatFx !== null && !isReduced && (
                <span
                  key={treatFx}
                  aria-hidden="true"
                  className="companion-treat-arc absolute top-3 left-1/2 pointer-events-none text-[#F5C584]"
                >
                  <Cookie className="w-4 h-4 fill-[#D49A4E]/60 drop-shadow-[0_0_6px_rgba(245,197,132,0.8)]" />
                </span>
              )}

              {/* Animated water sip droplet */}
              {(waterFx !== null || animalPose.mode === 'drink') && !isReduced && (
                <span
                  key={waterFx ?? 'drink-loop'}
                  aria-hidden="true"
                  className="companion-water-drop absolute top-4 pointer-events-none text-[#7CD2FA]"
                  style={{ [animalFacing === 1 ? 'right' : 'left']: '2px' }}
                >
                  <Droplets className="w-3.5 h-3.5 fill-[#7CD2FA]/60 drop-shadow-[0_0_8px_rgba(124,210,250,0.85)]" />
                </span>
              )}

              {/* Drifting golden zZ motes while curled up sleeping */}
              {animalPose.mode === 'sleep' && !isReduced && (
                <span
                  aria-hidden="true"
                  className="absolute -top-2 right-2 pointer-events-none select-none font-serif font-bold text-[#F3D48B]"
                >
                  <span className="sleep-z-drift inline-block text-[11px]">z</span>
                  <span
                    className="sleep-z-drift inline-block text-[13px] ml-0.5"
                    style={{ animationDelay: '0.85s' }}
                  >
                    Z
                  </span>
                </span>
              )}

              {/* Floating hearts when petted / greeting */}
              {hearts.map((id) => (
                <span
                  key={id}
                  aria-hidden="true"
                  className="companion-float-sparkle absolute -top-3 left-1/2 -translate-x-1/2 text-[#FF9EC2] pointer-events-none"
                >
                  <Heart className="w-4 h-4 fill-[#FF7AA8] drop-shadow-[0_0_8px_rgba(255,122,168,0.8)]" />
                </span>
              ))}

              {/* Floating music notes when greeting / playing / petted */}
              {notes.map((id) => (
                <span
                  key={id}
                  aria-hidden="true"
                  className="companion-float-sparkle absolute -top-4 left-[28%] text-[#F3DFB6] pointer-events-none"
                >
                  <Music2 className="w-3.5 h-3.5 drop-shadow-[0_0_6px_rgba(243,223,182,0.8)]" />
                </span>
              ))}

              {/* Floating sparkles on care reactions */}
              {sparkles.map((sp) => (
                <span
                  key={sp.id}
                  aria-hidden="true"
                  className={`companion-float-sparkle absolute -top-2 left-[64%] pointer-events-none ${
                    sp.tone === 'aqua' ? 'text-[#8CE0FF]' : 'text-[#FFF0B8]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
              ))}
            </button>
          </div>
        </CompanionRigGuard>
      )}
    </>
  );

  return companionNodes;
};

interface SkyBirdFlightState {
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  wingPhase: number;
  timeSec: number;
  baseY: number;
  ampY: number;
  phaseOffset: number;
  speedPx: number;
}

/**
 * Dedicated upper-viewport Sky-Bird Overlay Layer (`pointer-events-none`, `z-30`).
 * Flying birds and prehistoric dino-birds soar smoothly across the visible upper sky band
 * right below the top header bar — never clipped behind header or blocking UI interactions.
 */
const SkyBirdFlier: React.FC<{
  species: Exclude<LivingBirdKind, 'none'>;
  slotIndex: number;
  reducedMotion: boolean;
}> = ({ species, slotIndex, reducedMotion }) => {
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const isDino = species === 'dino_bird';
  const baseWidth = isDino ? 84 : 52;
  const baseHeight = isDino ? 58 : 42;

  const simRef = useRef<SkyBirdFlightState>({
    x: 64 + slotIndex * 220,
    y: 78 + slotIndex * 36,
    vx: slotIndex % 2 === 0 ? 48 : -44,
    facing: slotIndex % 2 === 0 ? 1 : -1,
    wingPhase: slotIndex * 1.9,
    timeSec: slotIndex * 2.3,
    baseY: isDino ? 96 + (slotIndex % 2) * 34 : 74 + (slotIndex % 3) * 28,
    ampY: isDino ? 22 : 16,
    phaseOffset: slotIndex * 2.1,
    speedPx: isDino ? 56 : 44 + (slotIndex % 2) * 10,
  });

  const [facing, setFacing] = useState<1 | -1>(slotIndex % 2 === 0 ? 1 : -1);
  const [pose, setPose] = useState<BirdRigPose>({
    phase: 'glide',
    timeSec: 0,
    wingPhase: 0,
    pitchDeg: 0,
    bankFactor: 0,
    hopOffset: 0,
    blink: 0,
    headTurnDeg: 0,
  });

  useEffect(() => {
    const s = simRef.current;
    const vw = typeof window !== 'undefined' ? window.innerWidth || 1024 : 1024;
    s.x = Math.max(24, Math.min(vw - baseWidth - 24, (slotIndex % 2 === 0 ? 0.16 : 0.72) * vw));
    s.y = s.baseY;
    if (nodeRef.current) {
      nodeRef.current.style.transform = `translate3d(${Math.round(s.x)}px, ${Math.round(s.y)}px, 0)`;
    }

    if (reducedMotion) {
      setPose((prev) => ({ ...prev, phase: 'glide', pitchDeg: 0 }));
      return;
    }

    let disposed = false;
    let rafId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const curVw = window.innerWidth || 1024;
      const minX = 16;
      const maxX = Math.max(minX + 60, curVw - baseWidth - 16);

      s.timeSec += dt;
      s.x += s.vx * dt;

      if (s.x >= maxX) {
        s.x = maxX;
        s.vx = -Math.abs(s.speedPx);
        s.facing = -1;
        setFacing(-1);
      } else if (s.x <= minX) {
        s.x = minX;
        s.vx = Math.abs(s.speedPx);
        s.facing = 1;
        setFacing(1);
      }

      // Gentle soaring altitude wave within the visible upper sky band (below header)
      const wave = Math.sin(s.timeSec * 0.85 + s.phaseOffset);
      const dWave = Math.cos(s.timeSec * 0.85 + s.phaseOffset) * 0.85;
      s.y = Math.max(62, Math.min(185, s.baseY + wave * s.ampY));

      // Natural alternating cycle: brief flapping climb -> long effortless glide
      const cycle = (s.timeSec + s.phaseOffset) % 6.2;
      const isFlapping = cycle < 2.2 || dWave < -0.25;
      const flightPhase: BirdFlightPhase = isFlapping ? 'climb' : 'glide';
      s.wingPhase += dt * (isFlapping ? (isDino ? 10 : 19) : 3.2);

      const pitchDeg = Math.max(-16, Math.min(16, (Math.atan2(dWave * s.ampY, Math.abs(s.vx) + 10) * 180) / Math.PI));

      if (nodeRef.current) {
        nodeRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      }

      uiAccum += dt;
      if (uiAccum >= 0.04) {
        uiAccum = 0;
        setPose({
          phase: flightPhase,
          timeSec: s.timeSec,
          wingPhase: s.wingPhase,
          pitchDeg,
          bankFactor: wave * 0.35,
          hopOffset: 0,
          blink: 0,
          headTurnDeg: 0,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, slotIndex, baseWidth, isDino]);

  return (
    <div
      ref={nodeRef}
      style={{
        width: baseWidth,
        height: baseHeight,
        willChange: 'transform',
        transform: `translate3d(${Math.round(simRef.current.x)}px, ${Math.round(simRef.current.y)}px, 0)`,
      }}
      className="fixed top-0 left-0 pointer-events-none select-none opacity-90"
    >
      <div
        style={{
          transform: `scaleX(${facing})`,
          transition: 'transform 220ms ease-out',
        }}
        className="w-full h-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.34)]"
      >
        <ArticulatedBirdRig species={species} pose={pose} />
      </div>
    </div>
  );
};

const SkyBirdOverlayLayer: React.FC<{
  birds: Exclude<LivingBirdKind, 'none'>[];
  reducedMotion: boolean;
}> = ({ birds, reducedMotion }) => {
  if (typeof document === 'undefined' || birds.length === 0) return null;
  return createPortal(
    <div
      aria-hidden="true"
      data-sky-bird-overlay="true"
      className="fixed inset-x-0 top-0 h-[38vh] pointer-events-none z-30 overflow-hidden"
    >
      {birds.map((species, idx) => (
        <CompanionRigGuard key={`sky-bird-${idx}-${species}`} resetKey={species}>
          <SkyBirdFlier species={species} slotIndex={idx} reducedMotion={reducedMotion} />
        </CompanionRigGuard>
      ))}
    </div>,
    document.body
  );
};

/**
 * Multi-Slot Active Squad wrapper:
 * Renders multiple ground companions (up to 3) AND multiple sky birds (up to 2)
 * simultaneously in parallel across unobstructed safe ledges and upper sky corridors.
 */
export const LivingSanctuaryAnimals: React.FC<LivingSanctuaryAnimalsProps> = ({
  animalKind,
  birdKind,
  groundSquad,
  birdSquad,
  activePortal,
  lang = 'en',
  reducedMotion = false,
}) => {
  const effectiveGround: LivingAnimalKind[] =
    groundSquad !== undefined
      ? groundSquad.filter((id) => id !== 'none')
      : animalKind !== 'none'
        ? [animalKind]
        : [];

  const effectiveBirds: Exclude<LivingBirdKind, 'none'>[] =
    birdSquad !== undefined
      ? birdSquad.filter((id): id is Exclude<LivingBirdKind, 'none'> => id !== 'none')
      : birdKind !== 'none'
        ? [birdKind]
        : [];

  if (effectiveGround.length === 0 && effectiveBirds.length === 0) return null;

  return (
    <>
      {effectiveGround.length > 0 &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-companion-lane="true"
            className="fixed bottom-0 left-0 right-0 h-[120px] z-30 pointer-events-none overflow-visible"
          >
            {effectiveGround.map((g, idx) => (
              <SingleLivingSanctuaryPair
                key={`ground-slot-${idx}-${g}`}
                slotIndex={idx}
                animalKind={g}
                birdKind="none"
                activePortal={activePortal}
                lang={lang}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>,
          document.body
        )}
      <SkyBirdOverlayLayer birds={effectiveBirds} reducedMotion={reducedMotion} />
    </>
  );
};
