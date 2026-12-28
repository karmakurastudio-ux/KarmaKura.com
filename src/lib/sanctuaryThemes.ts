import { useEffect, useState } from 'react';
import { Language, LocalizedText } from '../types';

export type SanctuaryThemeId =
  | 'olive_dove'
  | 'midnight_trench'
  | 'moss_timber'
  | 'ossuary_candlelight';

export type ThemeEmblemVariant =
  | 'olive_dove'
  | 'abyssal_sonar'
  | 'fern_crest'
  | 'ossuary_seal';

export type ThemeAmbientMotion =
  | 'olive_petals'
  | 'sonar_ripples'
  | 'fern_leaves'
  | 'ossuary_candles';

export interface SanctuaryThemeConfig {
  id: SanctuaryThemeId;
  name: string;
  tagline: LocalizedText;
  isLight: boolean;
  swatch: string;
  ambientOverlay: string;
  surfaceHex: string;
  surfaceSecondaryHex: string;
  accentHex: string;
  secondaryHex: string;
  borderHex: string;
  inkHex: string;
  inkMutedHex: string;
  ledHex: string;
  ledSecondaryHex: string;
  ledGlowRgba: string;
  emblemVariant: ThemeEmblemVariant;
  ambientMotion: ThemeAmbientMotion;
  chimeFreqs: [number, number, number];
  auraMood: string;
  badgeLabel: string;
}

export const DEFAULT_SANCTUARY_THEME_ID: SanctuaryThemeId = 'midnight_trench';

export const SANCTUARY_THEMES: Record<SanctuaryThemeId, SanctuaryThemeConfig> = {
  olive_dove: {
    id: 'olive_dove',
    name: 'Olive Dove',
    tagline: {
      th: 'กระดาษพอร์ซเลนขาว · ขอบชมพูอ่อน นกพิราบคาบช่อมะกอก',
      ja: '磁器の白紙・淡い桜ピンクの縁取りとオリーブの鳩',
      ko: '포슬린 화이트 · 블러시 핑크 라인과 올리브 비둘기',
      zh: '瓷白棉紙 · 柔粉細框與銜枝白鴿',
      vi: 'Giấy sứ trắng · Viền hồng phấn và chim bồ câu ô liu',
      hi: 'चीनी मिट्टी सा श्वेत · कोमल गुलाबी किनारा व जैतून कपोत',
      es: 'Porcelana blanca · Borde rosa suave y paloma con olivo',
      en: 'Porcelain cotton paper, blush-pink outlines & olive dove',
    },
    isLight: true,
    swatch: 'linear-gradient(135deg, #FAF8F6 0%, #F7E8EE 55%, #F2A7C3 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 58% at 14% 12%, rgba(242, 167, 195, 0.20) 0%, transparent 62%), radial-gradient(ellipse 56% 48% at 86% 84%, rgba(122, 148, 108, 0.14) 0%, transparent 62%)',
    surfaceHex: '#FAF8F6',
    surfaceSecondaryHex: '#F3ECEA',
    accentHex: '#F2A7C3',
    secondaryHex: '#6F8B5F',
    borderHex: '#F2A7C3',
    inkHex: '#231F20',
    inkMutedHex: '#61565A',
    ledHex: '#E88EB0',
    ledSecondaryHex: '#7A9A68',
    ledGlowRgba: 'rgba(242, 167, 195, 0.48)',
    emblemVariant: 'olive_dove',
    ambientMotion: 'olive_petals',
    chimeFreqs: [523.25, 659.25, 783.99],
    auraMood: 'Porcelain white · Blush ink · Olive sprig',
    badgeLabel: 'Light',
  },
  midnight_trench: {
    id: 'midnight_trench',
    name: 'Midnight Trench',
    tagline: {
      th: 'ดำลึกออบซิเดียน · กระจกน้ำเงินเนวี แสงโซนาร์สีน้ำเงินโคบอลต์',
      ja: '漆黒のオブシディアン・濃紺ガラスとソナーの波紋',
      ko: '딥 옵시디언 · 네이비 글래스와 코발트 소나 파동',
      zh: '深淵黑曜 · 藏藍玻璃與鈷藍聲納漣漪',
      vi: 'Đen tuyền obsidian · Kính xanh navy và gợn sóng sonar',
      hi: 'गहरा काला ऑब्सीडियन · नेवी कांच और कोबाल्ट सोनार तरंग',
      es: 'Obsidiana profunda · Cristal azul marino y ondas sonar',
      en: 'Obsidian black, navy glass & cobalt sonar ripples',
    },
    isLight: false,
    swatch: 'linear-gradient(135deg, #07090F 0%, #0E1D3A 56%, #3B6CB7 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 58% at 18% 18%, rgba(59, 108, 183, 0.24) 0%, transparent 62%), radial-gradient(ellipse 62% 52% at 84% 82%, rgba(14, 29, 58, 0.52) 0%, transparent 64%)',
    surfaceHex: '#07090F',
    surfaceSecondaryHex: '#0E1D3A',
    accentHex: '#3B6CB7',
    secondaryHex: '#93B7EA',
    borderHex: '#3B6CB7',
    inkHex: '#EEF3FB',
    inkMutedHex: '#9AAEC9',
    ledHex: '#3B6CB7',
    ledSecondaryHex: '#A7C8F7',
    ledGlowRgba: 'rgba(59, 108, 183, 0.48)',
    emblemVariant: 'abyssal_sonar',
    ambientMotion: 'sonar_ripples',
    chimeFreqs: [261.63, 392.0, 523.25],
    auraMood: 'Obsidian · Deep navy · Cobalt sonar',
    badgeLabel: 'Abyss',
  },
  moss_timber: {
    id: 'moss_timber',
    name: 'Moss & Timber',
    tagline: {
      th: 'ไม้วอลนัทอบอุ่น · เขียวป่าลึก ลายเฟิร์นและทองเหลืองเก่า',
      ja: '温かなクルミ材・深い森の緑と押しシダ、古真鍮の光',
      ko: '따뜻한 월넛 우드 · 깊은 숲의 녹색과 양치잎, 앤틱 브라스',
      zh: '胡桃木褐 · 幽林深綠、壓花蕨葉與做舊黃銅',
      vi: 'Gỗ óc chó ấm · Xanh rừng sâu, lá dương xỉ và đồng cổ',
      hi: 'वॉलनट काष्ठ · गहरा वन हरित, फर्न छाया व पुराना पीतल',
      es: 'Nogal cálido · Verde bosque, helechos prensados y latón',
      en: 'Walnut timber, forest green, pressed ferns & aged brass',
    },
    isLight: false,
    swatch: 'linear-gradient(135deg, #261C15 0%, #1B3328 56%, #C4B08A 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 54% at 14% 86%, rgba(196, 176, 138, 0.16) 0%, transparent 62%), radial-gradient(ellipse 64% 52% at 86% 16%, rgba(27, 51, 40, 0.48) 0%, transparent 62%)',
    surfaceHex: '#261C15',
    surfaceSecondaryHex: '#1B3328',
    accentHex: '#C4B08A',
    secondaryHex: '#6F9978',
    borderHex: '#C4B08A',
    inkHex: '#F3ECDF',
    inkMutedHex: '#BFAEA0',
    ledHex: '#C4B08A',
    ledSecondaryHex: '#7FB089',
    ledGlowRgba: 'rgba(196, 176, 138, 0.42)',
    emblemVariant: 'fern_crest',
    ambientMotion: 'fern_leaves',
    chimeFreqs: [293.66, 369.99, 440.0],
    auraMood: 'Walnut grain · Forest green · Brass lantern',
    badgeLabel: 'Botanical',
  },
  ossuary_candlelight: {
    id: 'ossuary_candlelight',
    name: 'Ossuary Candlelight',
    tagline: {
      th: 'อำพันไหม้ดำ · กระดูกงาช้าง เทียนขี้ผึ้งหลอม และใยแมงมุมละเอียด',
      ja: '燻した黒檀・象牙の骸骨、溶ける蜜蝋燭と繊細な蜘蛛の巣',
      ko: '그을린 엄버 · 아이보리 해골, 녹아내리는 촛불과 거미줄',
      zh: '焦褐暗夜 · 象牙白骨、熔蠟長燭與幾何蛛網',
      vi: 'Nâu cháy obsidian · Xương ngà, nến chảy sáp vàng và mạng nhện',
      hi: 'दग्ध अम्बर · अस्थि-हाथीदाँत, पिघलती मोमबत्ती और सूक्ष्म जाला',
      es: 'Umber oscuro · Hueso marfil, velas de cera y telarañas',
      en: 'Charred umber, anatomical bone-ivory, pillar candles & webs',
    },
    isLight: false,
    swatch: 'linear-gradient(135deg, #0F0B0A 0%, #3A2517 52%, #D49B4B 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 52% 46% at 10% 88%, rgba(212, 155, 75, 0.20) 0%, transparent 60%), radial-gradient(ellipse 52% 46% at 90% 88%, rgba(212, 155, 75, 0.18) 0%, transparent 60%), radial-gradient(ellipse 68% 54% at 50% 0%, rgba(232, 222, 200, 0.06) 0%, transparent 62%)',
    surfaceHex: '#0F0B0A',
    surfaceSecondaryHex: '#1D1512',
    accentHex: '#D49B4B',
    secondaryHex: '#E8DEC8',
    borderHex: '#C7A977',
    inkHex: '#EFE6D5',
    inkMutedHex: '#B6A590',
    ledHex: '#D49B4B',
    ledSecondaryHex: '#E8DEC8',
    ledGlowRgba: 'rgba(212, 155, 75, 0.46)',
    emblemVariant: 'ossuary_seal',
    ambientMotion: 'ossuary_candles',
    chimeFreqs: [220.0, 261.63, 329.63],
    auraMood: 'Bone ivory · Molten wax gold · Fine corner webs',
    badgeLabel: 'Gothic',
  },
};

export const SANCTUARY_THEME_ORDER: SanctuaryThemeId[] = [
  'olive_dove',
  'midnight_trench',
  'moss_timber',
  'ossuary_candlelight',
];

const STORAGE_SANCTUARY_THEME_KEY = 'karmakura_sanctuary_theme_v2';
const STORAGE_LEGACY_THEME_KEY = 'karmakura_sanctuary_theme_v1';
const STORAGE_UNLOCKED_THEMES_KEY = 'karmakura_unlocked_themes_v2';

type Listener = (themeId: SanctuaryThemeId) => void;
const listeners = new Set<Listener>();

export interface ThemeSwitchEvent {
  themeId: SanctuaryThemeId;
  isFirstUnlock: boolean;
  unlockedCount: number;
  totalCount: number;
  timestamp: number;
}

type ThemeSwitchListener = (ev: ThemeSwitchEvent) => void;
const switchEventListeners = new Set<ThemeSwitchListener>();

export type SanctuaryFlareReason = 'theme' | 'answer' | 'reveal';
export interface SanctuaryFlareEvent {
  reason: SanctuaryFlareReason;
  timestamp: number;
}
type FlareListener = (ev: SanctuaryFlareEvent) => void;
const flareListeners = new Set<FlareListener>();

type PreviewListener = (previewId: SanctuaryThemeId | null) => void;
const previewListeners = new Set<PreviewListener>();
let currentPreviewThemeId: SanctuaryThemeId | null = null;

function isValidThemeId(value: string | null): value is SanctuaryThemeId {
  return Boolean(value && Object.prototype.hasOwnProperty.call(SANCTUARY_THEMES, value));
}

function readUnlockedThemesFromStorage(): SanctuaryThemeId[] {
  if (typeof window === 'undefined') return [DEFAULT_SANCTUARY_THEME_ID];
  try {
    const raw = window.localStorage.getItem(STORAGE_UNLOCKED_THEMES_KEY);
    if (!raw) return [DEFAULT_SANCTUARY_THEME_ID];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [DEFAULT_SANCTUARY_THEME_ID];
    const valid = parsed.filter((id): id is SanctuaryThemeId => isValidThemeId(String(id)));
    return valid.length > 0 ? Array.from(new Set(valid)) : [DEFAULT_SANCTUARY_THEME_ID];
  } catch {
    return [DEFAULT_SANCTUARY_THEME_ID];
  }
}

let unlockedThemesSet = new Set<SanctuaryThemeId>(readUnlockedThemesFromStorage());

export function getUnlockedSanctuaryThemes(): SanctuaryThemeId[] {
  return Array.from(unlockedThemesSet);
}

let currentThemeId: SanctuaryThemeId = (() => {
  if (typeof window === 'undefined') return DEFAULT_SANCTUARY_THEME_ID;
  try {
    const saved = window.localStorage.getItem(STORAGE_SANCTUARY_THEME_KEY);
    if (isValidThemeId(saved)) {
      unlockedThemesSet.add(saved);
      return saved;
    }
    // Migrate/cleanup removed legacy themes gracefully to the default pack
    const legacy = window.localStorage.getItem(STORAGE_LEGACY_THEME_KEY);
    if (legacy) {
      window.localStorage.removeItem(STORAGE_LEGACY_THEME_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SANCTUARY_THEME_ID;
})();

function applyThemeCssVars(themeId: SanctuaryThemeId) {
  if (typeof document === 'undefined') return;
  const cfg = SANCTUARY_THEMES[themeId] || SANCTUARY_THEMES[DEFAULT_SANCTUARY_THEME_ID];
  const root = document.documentElement;
  root.dataset.sanctuaryTheme = themeId;
  root.dataset.sanctuaryPolarity = cfg.isLight ? 'light' : 'dark';
  if (cfg.isLight) {
    root.classList.remove('dark');
  } else {
    try {
      const savedMode = window.localStorage.getItem('karmakura_theme_v2');
      root.classList.toggle('dark', savedMode !== 'light');
    } catch {
      root.classList.add('dark');
    }
  }
  root.style.setProperty('--theme-led', cfg.ledHex);
  root.style.setProperty('--theme-led-2', cfg.ledSecondaryHex);
  root.style.setProperty('--theme-led-glow', cfg.ledGlowRgba);
  root.style.setProperty('--theme-accent', cfg.accentHex);
  root.style.setProperty('--theme-secondary', cfg.secondaryHex);
  root.style.setProperty('--theme-surface', cfg.surfaceHex);
  root.style.setProperty('--theme-surface-2', cfg.surfaceSecondaryHex);
  root.style.setProperty('--theme-border', cfg.borderHex);
  root.style.setProperty('--theme-ink', cfg.inkHex);
  root.style.setProperty('--theme-ink-muted', cfg.inkMutedHex);
}

if (typeof document !== 'undefined') {
  applyThemeCssVars(currentThemeId);
}

export function getSanctuaryTheme(): SanctuaryThemeId {
  return currentThemeId;
}

export function triggerSanctuaryEdgeFlare(reason: SanctuaryFlareReason = 'answer'): void {
  const ev: SanctuaryFlareEvent = { reason, timestamp: Date.now() };
  flareListeners.forEach((fn) => fn(ev));
}

export function subscribeSanctuaryEdgeFlare(listener: FlareListener): () => void {
  flareListeners.add(listener);
  return () => {
    flareListeners.delete(listener);
  };
}

export function useSanctuaryEdgeFlare(durationMs = 760): {
  flaring: boolean;
  lastReason: SanctuaryFlareReason | null;
  flareTick: number;
} {
  const [flareTick, setFlareTick] = useState(0);
  const [flaring, setFlaring] = useState(false);
  const [lastReason, setLastReason] = useState<SanctuaryFlareReason | null>(null);

  useEffect(() => {
    let timer: number | null = null;
    const unsub = subscribeSanctuaryEdgeFlare((ev) => {
      setLastReason(ev.reason);
      setFlareTick((n) => n + 1);
      setFlaring(true);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setFlaring(false);
        timer = null;
      }, durationMs);
    });
    return () => {
      unsub();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [durationMs]);

  return { flaring, lastReason, flareTick };
}

export function subscribeThemeSwitchEvent(listener: ThemeSwitchListener): () => void {
  switchEventListeners.add(listener);
  return () => {
    switchEventListeners.delete(listener);
  };
}

export function setPreviewSanctuaryTheme(previewId: SanctuaryThemeId | null): void {
  const normalized = previewId && isValidThemeId(previewId) ? previewId : null;
  if (normalized === currentPreviewThemeId) return;
  currentPreviewThemeId = normalized;
  applyThemeCssVars(normalized || currentThemeId);
  previewListeners.forEach((fn) => fn(normalized));
}

export function getPreviewSanctuaryTheme(): SanctuaryThemeId | null {
  return currentPreviewThemeId;
}

export function usePreviewSanctuaryTheme(): SanctuaryThemeId | null {
  const [previewId, setPreviewId] = useState<SanctuaryThemeId | null>(() => currentPreviewThemeId);
  useEffect(() => {
    previewListeners.add(setPreviewId);
    return () => {
      previewListeners.delete(setPreviewId);
    };
  }, []);
  return previewId;
}

export function setSanctuaryTheme(nextId: SanctuaryThemeId): void {
  if (!isValidThemeId(nextId)) return;
  const changed = nextId !== currentThemeId;
  const isFirstUnlock = !unlockedThemesSet.has(nextId);
  unlockedThemesSet.add(nextId);
  currentThemeId = nextId;
  currentPreviewThemeId = null;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_SANCTUARY_THEME_KEY, nextId);
      window.localStorage.setItem(
        STORAGE_UNLOCKED_THEMES_KEY,
        JSON.stringify(Array.from(unlockedThemesSet))
      );
      applyThemeCssVars(nextId);
    } catch {
      // ignore
    }
  }

  previewListeners.forEach((fn) => fn(null));
  if (changed) {
    listeners.forEach((fn) => fn(nextId));
  }
  const ev: ThemeSwitchEvent = {
    themeId: nextId,
    isFirstUnlock,
    unlockedCount: unlockedThemesSet.size,
    totalCount: SANCTUARY_THEME_ORDER.length,
    timestamp: Date.now(),
  };
  switchEventListeners.forEach((fn) => fn(ev));
  triggerSanctuaryEdgeFlare('theme');
}

export function subscribeSanctuaryTheme(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSanctuaryTheme(): {
  themeId: SanctuaryThemeId;
  effectiveThemeId: SanctuaryThemeId;
  previewThemeId: SanctuaryThemeId | null;
  theme: SanctuaryThemeConfig;
  effectiveTheme: SanctuaryThemeConfig;
  setTheme: (next: SanctuaryThemeId) => void;
  setPreviewTheme: (next: SanctuaryThemeId | null) => void;
} {
  const [themeId, setThemeId] = useState<SanctuaryThemeId>(() => getSanctuaryTheme());
  const previewThemeId = usePreviewSanctuaryTheme();

  useEffect(() => {
    applyThemeCssVars(previewThemeId || themeId);
    return subscribeSanctuaryTheme(setThemeId);
  }, [themeId, previewThemeId]);

  const effectiveThemeId = previewThemeId || themeId;

  return {
    themeId,
    effectiveThemeId,
    previewThemeId,
    theme: SANCTUARY_THEMES[themeId] || SANCTUARY_THEMES[DEFAULT_SANCTUARY_THEME_ID],
    effectiveTheme: SANCTUARY_THEMES[effectiveThemeId] || SANCTUARY_THEMES[DEFAULT_SANCTUARY_THEME_ID],
    setTheme: setSanctuaryTheme,
    setPreviewTheme: setPreviewSanctuaryTheme,
  };
}

export function getSanctuaryThemesTitle(lang: Language): string {
  const map: LocalizedText = {
    th: 'ธีมวิหารทั้ง 4 โลก',
    ja: '聖域テーマ（4つの世界）',
    ko: '성소 테마 · 4가지 세계',
    zh: '聖殿主題 · 四方秘境',
    vi: 'Chủ Đề Thánh Đường',
    hi: 'मंदिर थीम संसार',
    es: 'Temas del Santuario',
    en: 'Sanctuary Themes',
  };
  return map[lang] || map.en;
}

/* ============================================================================
   GLOBAL OVERLAY / POPOVER / MODAL VISIBILITY TRACKER
   ============================================================================ */

type OverlayListener = (anyOpen: boolean) => void;
const openOverlaySources = new Set<string>();
const overlayListeners = new Set<OverlayListener>();

export function setSanctuaryOverlayOpen(sourceId: string, open: boolean): void {
  const hadAny = openOverlaySources.size > 0;
  if (open) openOverlaySources.add(sourceId);
  else openOverlaySources.delete(sourceId);
  const hasAny = openOverlaySources.size > 0;
  if (hadAny !== hasAny) {
    overlayListeners.forEach((fn) => fn(hasAny));
  }
}

export function useSanctuaryOverlayOpen(): boolean {
  const [overlayOpen, setOverlayOpen] = useState<boolean>(() => openOverlaySources.size > 0);
  useEffect(() => {
    setOverlayOpen(openOverlaySources.size > 0);
    overlayListeners.add(setOverlayOpen);
    return () => {
      overlayListeners.delete(setOverlayOpen);
    };
  }, []);
  return overlayOpen;
}
