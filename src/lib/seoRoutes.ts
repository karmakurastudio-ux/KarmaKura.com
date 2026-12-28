import { Language, PortalId } from '../types';

export const SITE_ORIGIN = 'https://karmakura.com';

/**
 * Clean canonical URL paths for every Karmakura chamber.
 * Core 10 chambers match the primary site navigation architecture;
 * secondary chambers also resolve cleanly for Googlebot & direct shares.
 */
export const PORTAL_PATHS: Record<PortalId, string> = {
  home: '/',
  birthday: '/birthday',
  archetype: '/archetypes',
  tarot: '/tarot',
  dream: '/dream',
  crystal: '/crystals',
  wisdom: '/wisdom',
  lottery: '/lottery',
  community: '/circle',
  holistic: '/diploma',
  meridian: '/meridian',
  horoscope: '/horoscope',
  ouija: '/ouija',
  oracle_scanner: '/oracle-scanner',
  ghost_mirror: '/ghost-mirror',
  threshold_check: '/threshold',
  cleanser_reset: '/cleanser',
  sign_ledger: '/sign-ledger',
  private_vault: '/vault',
};

/**
 * Accepts primary clean paths as well as singular/legacy slug aliases.
 */
const PATH_TO_PORTAL_MAP: Record<string, PortalId> = {
  '': 'home',
  home: 'home',
  sanctuary: 'home',
  birthday: 'birthday',
  archetypes: 'archetype',
  archetype: 'archetype',
  tarot: 'tarot',
  dream: 'dream',
  dreams: 'dream',
  crystals: 'crystal',
  crystal: 'crystal',
  wisdom: 'wisdom',
  lottery: 'lottery',
  circle: 'community',
  community: 'community',
  diploma: 'holistic',
  holistic: 'holistic',
  meridian: 'meridian',
  horoscope: 'horoscope',
  ouija: 'ouija',
  'oracle-scanner': 'oracle_scanner',
  oracle_scanner: 'oracle_scanner',
  scanner: 'oracle_scanner',
  'ghost-mirror': 'ghost_mirror',
  ghost_mirror: 'ghost_mirror',
  mirror: 'ghost_mirror',
  threshold: 'threshold_check',
  threshold_check: 'threshold_check',
  cleanser: 'cleanser_reset',
  cleanser_reset: 'cleanser_reset',
  'sign-ledger': 'sign_ledger',
  sign_ledger: 'sign_ledger',
  vault: 'private_vault',
  private_vault: 'private_vault',
};

export interface PortalOgImageMeta {
  url: string;
  alt: string;
  width: number;
  height: number;
}

/**
 * Stable, unhashed public image assets under `/images/...` used for
 * OpenGraph (`og:image`), Twitter cards, and XML Image Sitemap entries.
 */
export const PORTAL_OG_IMAGES: Record<PortalId, PortalOgImageMeta> = {
  home: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'Karmakura Sanctuary atmospheric twilight temple hall for Tarot, Birth Chart, Dream, and Crystal readings',
    width: 1376,
    height: 768,
  },
  birthday: {
    url: `${SITE_ORIGIN}/images/birth-chart-zodiac-constellation.jpg`,
    alt: 'Karmakura interactive Birth Chart and Zodiac Constellation blueprint',
    width: 1376,
    height: 768,
  },
  archetype: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'Karmakura Soul & Personality Quiz chamber',
    width: 1376,
    height: 768,
  },
  tarot: {
    url: `${SITE_ORIGIN}/images/tarot-reading-sanctuary-banner.jpg`,
    alt: 'Karmakura authentic 22 Major Arcana Tarot reading table and illuminated cards',
    width: 1376,
    height: 768,
  },
  dream: {
    url: `${SITE_ORIGIN}/images/dream-interpretation-moonlight-sea.jpg`,
    alt: 'Karmakura Dream Interpretation sanctuary over a calm moonlit ocean',
    width: 1376,
    height: 768,
  },
  crystal: {
    url: `${SITE_ORIGIN}/images/healing-crystal-stones-altar.jpg`,
    alt: 'Natural healing crystal stones arranged on the Karmakura sanctuary linen altar',
    width: 1200,
    height: 896,
  },
  wisdom: {
    url: `${SITE_ORIGIN}/images/sacred-wisdom-temple-hall.jpg`,
    alt: 'Karmakura Sacred Wisdom temple hall featuring eight world spiritual traditions',
    width: 1376,
    height: 768,
  },
  lottery: {
    url: `${SITE_ORIGIN}/images/lucky-lottery-numbers-banner.jpg`,
    alt: 'Karmakura birthday-aligned Lucky Lottery Numbers sanctuary chamber',
    width: 1376,
    height: 768,
  },
  community: {
    url: `${SITE_ORIGIN}/images/support-circle-community-banner.jpg`,
    alt: 'Karmakura Support Circle peer Q&A and encouragement sanctuary',
    width: 1376,
    height: 768,
  },
  holistic: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'Karmakura Soul Diploma holistic synthesis report combining all sanctuary readings',
    width: 1376,
    height: 768,
  },
  meridian: {
    url: `${SITE_ORIGIN}/images/meridian-observatory-celestial-banner.jpg`,
    alt: 'Karmakura Body Clock daily rhythm and life chapter view',
    width: 1376,
    height: 768,
  },
  horoscope: {
    url: `${SITE_ORIGIN}/images/birth-chart-zodiac-constellation.jpg`,
    alt: 'Karmakura daily 12-sign Horoscope and Zodiac constellation sky chart',
    width: 1376,
    height: 768,
  },
  ouija: {
    url: `${SITE_ORIGIN}/images/wooden-spirit-ouija-board.jpg`,
    alt: 'Hand-carved walnut Spirit Board with brass moon phases on Karmakura',
    width: 1376,
    height: 768,
  },
  oracle_scanner: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'The Oracle Scanner local palm, face, and iris fortune-machine chamber on Karmakura',
    width: 1376,
    height: 768,
  },
  ghost_mirror: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'The Ghost Mirror interactive folklore silhouette and anomaly radar chamber on Karmakura',
    width: 1376,
    height: 768,
  },
  threshold_check: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'Threshold & Travel Omen Check before leaving or signing on Karmakura',
    width: 1376,
    height: 768,
  },
  cleanser_reset: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'Evil Eye & Heavy-Room 60-second candle breath cleanser chamber on Karmakura',
    width: 1376,
    height: 768,
  },
  sign_ledger: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'Synchronicity & Repeat-Sign Ledger for calm pattern relief on Karmakura',
    width: 1376,
    height: 768,
  },
  private_vault: {
    url: `${SITE_ORIGIN}/images/karmakura-sanctuary-hero.jpg`,
    alt: 'Private Sanctuary & Keepsake Vault with saved tickets, Gift Passes, and bespoke concierge on Karmakura',
    width: 1376,
    height: 768,
  },
};

export function resolvePortalFromPathname(pathname: string): PortalId | null {
  const cleaned = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!cleaned) return 'home';
  const firstSegment = cleaned.split('/')[0];
  return PATH_TO_PORTAL_MAP[firstSegment] ?? null;
}

export function getPortalPath(portal: PortalId): string {
  return PORTAL_PATHS[portal] ?? '/';
}

export function getPortalHref(portal: PortalId, lang?: Language): string {
  const basePath = getPortalPath(portal);
  if (!lang) return basePath;
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.has('lang')) {
      return `${basePath}?lang=${encodeURIComponent(lang)}`;
    }
  }
  return basePath;
}

export function getCanonicalPortalUrl(portal: PortalId, lang?: Language): string {
  const basePath = getPortalPath(portal);
  const full = `${SITE_ORIGIN}${basePath}`;
  if (lang) {
    return `${full}?lang=${encodeURIComponent(lang)}`;
  }
  return full;
}
