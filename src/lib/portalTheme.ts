import { PortalId } from '../types';

export interface PortalAccentTheme {
  id: PortalId;
  /** Primary refined mystic gemstone hex */
  hex: string;
  secondaryHex?: string;
  /** Tailwind classes for active navigation icon tab */
  activeTabClass: string;
  /** Tailwind classes for active header state */
  headerActiveClass: string;
  /** Soft restrained glow shadow when active */
  glowShadow: string;
  /** Swatch indicator color */
  swatchStyle: string;
}

/**
 * Refined, mature spiritual & mystic gemstone palette:
 * Burnished Antique Gold, Moonlit Indigo, Temple Jade, Celestial Amethyst, Deep Lapis & Rose Quartz
 */
export const PORTAL_THEMES: Record<PortalId, PortalAccentTheme> = {
  home: {
    id: 'home',
    hex: '#C91834',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9E0B22]/32 text-[#F5ECE6] border-[#D4AF6A]/75 shadow-[0_0_24px_rgba(180,20,45,0.34)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.34)',
    swatchStyle: 'linear-gradient(135deg, #C91834 0%, #D4AF6A 100%)',
  },
  birthday: {
    id: 'birthday',
    hex: '#C91834',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9E0B22]/32 text-[#F5ECE6] border-[#D4AF6A]/75 shadow-[0_0_24px_rgba(180,20,45,0.32)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.32)',
    swatchStyle: 'linear-gradient(135deg, #C96A88 0%, #D4AF6A 100%)',
  },
  meridian: {
    id: 'meridian',
    hex: '#C91834',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9E0B22]/38 text-[#F5ECE6] border-[#D4AF6A]/80 shadow-[0_0_26px_rgba(201,24,52,0.42)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 26px rgba(201, 24, 52, 0.42)',
    swatchStyle: 'linear-gradient(135deg, #C91834 0%, #D4AF6A 100%)',
  },
  tarot: {
    id: 'tarot',
    hex: '#B01E3F',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9E0B22]/32 text-[#F5ECE6] border-[#D4AF6A]/75 shadow-[0_0_24px_rgba(180,20,45,0.34)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.34)',
    swatchStyle: 'linear-gradient(135deg, #9D6AD1 0%, #D4AF6A 100%)',
  },
  wisdom: {
    id: 'wisdom',
    hex: '#D4AF6A',
    secondaryHex: '#C91834',
    activeTabClass:
      'bg-[#9E0B22]/28 text-[#F5ECE6] border-[#D4AF6A]/85 shadow-[0_0_24px_rgba(212,175,106,0.28)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(212, 175, 106, 0.28)',
    swatchStyle: 'linear-gradient(135deg, #D4AF6A 0%, #9E0B22 100%)',
  },
  dream: {
    id: 'dream',
    hex: '#9E0B22',
    secondaryHex: '#94B0DA',
    activeTabClass:
      'bg-[#9E0B22]/30 text-[#F5ECE6] border-[#D4AF6A]/72 shadow-[0_0_24px_rgba(180,20,45,0.3)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.3)',
    swatchStyle: 'linear-gradient(135deg, #8DA9D4 0%, #D4AF6A 100%)',
  },
  lottery: {
    id: 'lottery',
    hex: '#D4AF6A',
    secondaryHex: '#C91834',
    activeTabClass:
      'bg-[#9E0B22]/30 text-[#F5ECE6] border-[#D4AF6A]/80 shadow-[0_0_24px_rgba(212,175,106,0.28)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(212, 175, 106, 0.28)',
    swatchStyle: 'linear-gradient(135deg, #D4AF6A 0%, #F3DFB6 100%)',
  },
  crystal: {
    id: 'crystal',
    hex: '#C91834',
    secondaryHex: '#64A99A',
    activeTabClass:
      'bg-[#9E0B22]/30 text-[#F5ECE6] border-[#D4AF6A]/72 shadow-[0_0_24px_rgba(180,20,45,0.3)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.3)',
    swatchStyle: 'linear-gradient(135deg, #79C7B7 0%, #D4AF6A 100%)',
  },
  horoscope: {
    id: 'horoscope',
    hex: '#C91834',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9E0B22]/30 text-[#F5ECE6] border-[#D4AF6A]/72 shadow-[0_0_24px_rgba(180,20,45,0.3)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.3)',
    swatchStyle: 'linear-gradient(135deg, #95A2DF 0%, #D4AF6A 100%)',
  },
  ouija: {
    id: 'ouija',
    hex: '#C91834',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9E0B22]/34 text-[#F5ECE6] border-[#D4AF6A]/75 shadow-[0_0_24px_rgba(180,20,45,0.34)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.34)',
    swatchStyle: 'linear-gradient(135deg, #B8935E 0%, #9E0B22 100%)',
  },
  archetype: {
    id: 'archetype',
    hex: '#C91834',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9E0B22]/32 text-[#F5ECE6] border-[#D4AF6A]/78 shadow-[0_0_24px_rgba(180,20,45,0.34)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.34)',
    swatchStyle: 'linear-gradient(135deg, #B08AF5 0%, #D4AF6A 100%)',
  },
  holistic: {
    id: 'holistic',
    hex: '#D4AF6A',
    secondaryHex: '#C91834',
    activeTabClass:
      'bg-[#9E0B22]/30 text-[#F5ECE6] border-[#D4AF6A]/85 shadow-[0_0_26px_rgba(212,175,106,0.32)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 26px rgba(212, 175, 106, 0.32)',
    swatchStyle: 'linear-gradient(135deg, #F3DFB6 0%, #C91834 100%)',
  },
  community: {
    id: 'community',
    hex: '#C91834',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9E0B22]/30 text-[#F5ECE6] border-[#D4AF6A]/72 shadow-[0_0_24px_rgba(180,20,45,0.3)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(180, 20, 45, 0.3)',
    swatchStyle: 'linear-gradient(135deg, #D17A8C 0%, #D4AF6A 100%)',
  },
  oracle_scanner: {
    id: 'oracle_scanner',
    hex: '#C9A25E',
    secondaryHex: '#4FC4A4',
    activeTabClass:
      'bg-[#C9A25E]/22 text-[#F5ECE6] border-[#C9A25E]/75 shadow-[0_0_24px_rgba(201,162,94,0.32)]',
    headerActiveClass: 'border-[#C9A25E] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(201, 162, 94, 0.32)',
    swatchStyle: 'linear-gradient(135deg, #4FC4A4 0%, #C9A25E 100%)',
  },
  ghost_mirror: {
    id: 'ghost_mirror',
    hex: '#38BDF8',
    secondaryHex: '#C9A25E',
    activeTabClass:
      'bg-[#0EA5E9]/20 text-[#F0F7FF] border-[#38BDF8]/65 shadow-[0_0_24px_rgba(56,189,248,0.28)]',
    headerActiveClass: 'border-[#38BDF8] text-[#E0F2FE]',
    glowShadow: '0 0 24px rgba(56, 189, 248, 0.28)',
    swatchStyle: 'linear-gradient(135deg, #38BDF8 0%, #94A3B8 100%)',
  },
  threshold_check: {
    id: 'threshold_check',
    hex: '#C9A25E',
    secondaryHex: '#94B0DA',
    activeTabClass:
      'bg-[#C9A25E]/22 text-[#F5ECE6] border-[#C9A25E]/75 shadow-[0_0_24px_rgba(201,162,94,0.28)]',
    headerActiveClass: 'border-[#C9A25E] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(201, 162, 94, 0.28)',
    swatchStyle: 'linear-gradient(135deg, #C9A25E 0%, #64748B 100%)',
  },
  cleanser_reset: {
    id: 'cleanser_reset',
    hex: '#D4AF6A',
    secondaryHex: '#C96A4A',
    activeTabClass:
      'bg-[#C9A25E]/22 text-[#F5ECE6] border-[#D4AF6A]/75 shadow-[0_0_24px_rgba(212,175,106,0.28)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(212, 175, 106, 0.28)',
    swatchStyle: 'linear-gradient(135deg, #F3C873 0%, #8B5E34 100%)',
  },
  sign_ledger: {
    id: 'sign_ledger',
    hex: '#C9A25E',
    secondaryHex: '#A78BFA',
    activeTabClass:
      'bg-[#C9A25E]/22 text-[#F5ECE6] border-[#C9A25E]/75 shadow-[0_0_24px_rgba(201,162,94,0.28)]',
    headerActiveClass: 'border-[#C9A25E] text-[#F3DFB6]',
    glowShadow: '0 0 24px rgba(201, 162, 94, 0.28)',
    swatchStyle: 'linear-gradient(135deg, #C9A25E 0%, #8E7CC3 100%)',
  },
  private_vault: {
    id: 'private_vault',
    hex: '#D4AF6A',
    secondaryHex: '#9E0B22',
    activeTabClass:
      'bg-[#C9A25E]/25 text-[#FFF4DC] border-[#D4AF6A]/85 shadow-[0_0_26px_rgba(212,175,106,0.34)]',
    headerActiveClass: 'border-[#D4AF6A] text-[#FFF4DC]',
    glowShadow: '0 0 26px rgba(212, 175, 106, 0.34)',
    swatchStyle: 'linear-gradient(135deg, #F3DFB6 0%, #C9A25E 100%)',
  },
};
