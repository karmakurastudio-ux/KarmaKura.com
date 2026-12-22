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
    hex: '#D4AF6A',
    activeTabClass:
      'bg-[#D4AF6A]/16 text-[#7A591E] border-[#C69C4D]/60 dark:bg-[#D4AF6A]/18 dark:text-[#EBD096] dark:border-[#D4AF6A]/55',
    headerActiveClass:
      'border-[#C69C4D] text-[#7A591E] dark:text-[#EBD096]',
    glowShadow: '0 2px 14px rgba(212, 175, 106, 0.22)',
    swatchStyle: '#D4AF6A',
  },
  birthday: {
    id: 'birthday',
    hex: '#C98A9E',
    activeTabClass:
      'bg-[#C98A9E]/16 text-[#7B4055] border-[#C98A9E]/55 dark:bg-[#C98A9E]/18 dark:text-[#E8B8C7] dark:border-[#C98A9E]/55',
    headerActiveClass:
      'border-[#C98A9E] text-[#7B4055] dark:text-[#E8B8C7]',
    glowShadow: '0 2px 14px rgba(201, 138, 158, 0.22)',
    swatchStyle: '#C98A9E',
  },
  meridian: {
    id: 'meridian',
    hex: '#C83E4D',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#C83E4D]/22 text-[#F7D7DC] border-[#D95565]/70 shadow-[0_0_18px_rgba(200,62,77,0.34)]',
    headerActiveClass:
      'border-[#D95565] text-[#F7D7DC]',
    glowShadow: '0 2px 18px rgba(200, 62, 77, 0.34)',
    swatchStyle: 'linear-gradient(135deg, #C83E4D 0%, #D4AF6A 100%)',
  },
  tarot: {
    id: 'tarot',
    hex: '#9D84D1',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#9D84D1]/16 text-[#513B82] border-[#9D84D1]/55 dark:bg-[#9D84D1]/18 dark:text-[#CFC0F0] dark:border-[#9D84D1]/55',
    headerActiveClass:
      'border-[#9D84D1] text-[#513B82] dark:text-[#CFC0F0]',
    glowShadow: '0 2px 14px rgba(157, 132, 209, 0.24)',
    swatchStyle: 'linear-gradient(135deg, #9D84D1 0%, #D4AF6A 100%)',
  },
  wisdom: {
    id: 'wisdom',
    hex: '#D4AF6A',
    secondaryHex: '#64A99A',
    activeTabClass:
      'bg-[#D4AF6A]/18 text-[#7A591E] border-[#D4AF6A]/65 dark:bg-[#D4AF6A]/20 dark:text-[#F0D9A3] dark:border-[#D4AF6A]/60',
    headerActiveClass:
      'border-[#D4AF6A] text-[#7A591E] dark:text-[#F0D9A3]',
    glowShadow: '0 2px 16px rgba(212, 175, 106, 0.26)',
    swatchStyle: 'linear-gradient(135deg, #D4AF6A 0%, #64A99A 100%)',
  },
  dream: {
    id: 'dream',
    hex: '#7A9CC6',
    activeTabClass:
      'bg-[#7A9CC6]/16 text-[#2B4C73] border-[#7A9CC6]/55 dark:bg-[#7A9CC6]/18 dark:text-[#B4CCE8] dark:border-[#7A9CC6]/55',
    headerActiveClass:
      'border-[#7A9CC6] text-[#2B4C73] dark:text-[#B4CCE8]',
    glowShadow: '0 2px 14px rgba(122, 156, 198, 0.24)',
    swatchStyle: '#7A9CC6',
  },
  lottery: {
    id: 'lottery',
    hex: '#C8A352',
    activeTabClass:
      'bg-[#C8A352]/16 text-[#73571A] border-[#C8A352]/55 dark:bg-[#C8A352]/18 dark:text-[#E5C982] dark:border-[#C8A352]/55',
    headerActiveClass:
      'border-[#C8A352] text-[#73571A] dark:text-[#E5C982]',
    glowShadow: '0 2px 14px rgba(200, 163, 82, 0.24)',
    swatchStyle: '#C8A352',
  },
  crystal: {
    id: 'crystal',
    hex: '#64A99A',
    activeTabClass:
      'bg-[#64A99A]/16 text-[#235C50] border-[#64A99A]/55 dark:bg-[#64A99A]/18 dark:text-[#9FD4C7] dark:border-[#64A99A]/55',
    headerActiveClass:
      'border-[#64A99A] text-[#235C50] dark:text-[#9FD4C7]',
    glowShadow: '0 2px 14px rgba(100, 169, 154, 0.24)',
    swatchStyle: '#64A99A',
  },
  horoscope: {
    id: 'horoscope',
    hex: '#8490C8',
    activeTabClass:
      'bg-[#8490C8]/16 text-[#34407A] border-[#8490C8]/55 dark:bg-[#8490C8]/18 dark:text-[#BDC6ED] dark:border-[#8490C8]/55',
    headerActiveClass:
      'border-[#8490C8] text-[#34407A] dark:text-[#BDC6ED]',
    glowShadow: '0 2px 14px rgba(132, 144, 200, 0.24)',
    swatchStyle: '#8490C8',
  },
  ouija: {
    id: 'ouija',
    hex: '#B39362',
    activeTabClass:
      'bg-[#B39362]/16 text-[#694E25] border-[#B39362]/55 dark:bg-[#B39362]/18 dark:text-[#DFC191] dark:border-[#B39362]/55',
    headerActiveClass:
      'border-[#B39362] text-[#694E25] dark:text-[#DFC191]',
    glowShadow: '0 2px 14px rgba(179, 147, 98, 0.24)',
    swatchStyle: '#B39362',
  },
  archetype: {
    id: 'archetype',
    hex: '#A684F0',
    secondaryHex: '#D4AF6A',
    activeTabClass:
      'bg-[#A684F0]/18 text-[#4E348C] border-[#A684F0]/60 dark:bg-[#A684F0]/20 dark:text-[#DDD0FF] dark:border-[#D4AF6A]/60',
    headerActiveClass:
      'border-[#A684F0] text-[#4E348C] dark:text-[#DDD0FF]',
    glowShadow: '0 2px 16px rgba(166, 132, 240, 0.28)',
    swatchStyle: 'linear-gradient(135deg, #D4AF6A 0%, #A684F0 100%)',
  },
  holistic: {
    id: 'holistic',
    hex: '#E2B86B',
    secondaryHex: '#9D84D1',
    activeTabClass:
      'bg-[#E2B86B]/20 text-[#735215] border-[#E2B86B]/65 dark:bg-[#E2B86B]/22 dark:text-[#F8E2AE] dark:border-[#E2B86B]/65',
    headerActiveClass:
      'border-[#E2B86B] text-[#735215] dark:text-[#F8E2AE]',
    glowShadow: '0 2px 16px rgba(226, 184, 107, 0.30)',
    swatchStyle: 'linear-gradient(135deg, #E2B86B 0%, #9D84D1 100%)',
  },
  community: {
    id: 'community',
    hex: '#B87E84',
    activeTabClass:
      'bg-[#B87E84]/16 text-[#6E3B41] border-[#B87E84]/55 dark:bg-[#B87E84]/18 dark:text-[#E2B2B7] dark:border-[#B87E84]/55',
    headerActiveClass:
      'border-[#B87E84] text-[#6E3B41] dark:text-[#E2B2B7]',
    glowShadow: '0 2px 14px rgba(184, 126, 132, 0.22)',
    swatchStyle: '#B87E84',
  },
};
