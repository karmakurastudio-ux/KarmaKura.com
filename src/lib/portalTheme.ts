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
};
