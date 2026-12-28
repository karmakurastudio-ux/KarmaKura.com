import { PortalId } from '../types';
import gothicDiplomaBanner from '../assets/images/gothic_diploma_sanctuary_1798405195464.jpg';
import gothicLotteryBanner from '../assets/images/gothic_lottery_vault_1798405173952.jpg';
import gothicTarotBanner from '../assets/images/gothic_tarot_velvet_1798405174014.jpg';
import gothicDreamBanner from '../assets/images/gothic_dream_mist_1798405190194.jpg';
import gothicCrystalBanner from '../assets/images/gothic_crystal_obsidian_1798405193926.jpg';
import gothicHoroscopeBanner from '../assets/images/gothic_horoscope_astrolabe_1798405172584.jpg';
import gothicArchetypeBanner from '../assets/images/gothic_archetype_mirror_1798405174645.jpg';
import birthdayBanner from '../assets/images/birth-chart-zodiac-constellation.jpg';
import meridianBanner from '../assets/images/meridian-observatory-celestial-banner.jpg';
import wisdomBanner from '../assets/images/sacred-wisdom-temple-hall.jpg';
import ouijaBanner from '../assets/images/wooden-spirit-ouija-board.jpg';
import communityBanner from '../assets/images/support-circle-community-banner.jpg';
import patronOracleScannerBanner from '../assets/images/patron_oracle_scanner_banner_1798469230282.jpg';
import patronGhostMirrorBanner from '../assets/images/patron_ghost_mirror_banner_1798469231746.jpg';
import patronPrivateVaultBanner from '../assets/images/patron_private_vault_banner_1798469233011.jpg';
import patronThresholdBanner from '../assets/images/patron_threshold_omen_banner_1798469278097.jpg';
import patronCleanserBanner from '../assets/images/patron_cleanser_candle_banner_1798469279980.jpg';
import patronSignLedgerBanner from '../assets/images/patron_sign_ledger_banner_1798469280749.jpg';

export interface ChamberAtmosphere {
  banner: string;
  auraGradient: string;
  accentHex: string;
  alt: string;
  width: number;
  height: number;
}

export const CHAMBER_ATMOSPHERE: Record<PortalId, ChamberAtmosphere> = {
  home: {
    banner: gothicDiplomaBanner,
    auraGradient:
      'radial-gradient(ellipse 68% 50% at 18% 12%, rgba(158, 11, 34, 0.22) 0%, transparent 66%), radial-gradient(ellipse 52% 44% at 84% 20%, rgba(212, 175, 106, 0.10) 0%, transparent 64%), radial-gradient(ellipse 64% 48% at 50% 94%, rgba(158, 11, 34, 0.18) 0%, transparent 72%)',
    accentHex: '#D4AF6A',
    alt: 'Karmakura Wise Wizard Temple grand candlelit sanctuary library hall with warm gold chandeliers and obsidian arches',
    width: 1376,
    height: 768,
  },
  birthday: {
    banner: birthdayBanner,
    auraGradient:
      'radial-gradient(ellipse 66% 48% at 22% 16%, rgba(158, 11, 34, 0.20) 0%, transparent 66%), radial-gradient(ellipse 56% 46% at 80% 18%, rgba(212, 175, 106, 0.14) 0%, transparent 64%), radial-gradient(ellipse 60% 46% at 50% 92%, rgba(114, 18, 38, 0.18) 0%, transparent 70%)',
    accentHex: '#E0B973',
    alt: 'Golden zodiac constellation map glowing softly against deep obsidian velvet night sky',
    width: 1376,
    height: 768,
  },
  meridian: {
    banner: meridianBanner,
    auraGradient:
      'radial-gradient(ellipse 70% 50% at 50% 6%, rgba(180, 20, 45, 0.26) 0%, transparent 68%), radial-gradient(ellipse 52% 42% at 84% 86%, rgba(212, 175, 106, 0.11) 0%, transparent 66%), radial-gradient(ellipse 54% 44% at 14% 72%, rgba(120, 12, 32, 0.18) 0%, transparent 70%)',
    accentHex: '#C91834',
    alt: 'Celestial meridian observatory chamber bathed in deep crimson candlelight and antique brass rings',
    width: 1376,
    height: 768,
  },
  tarot: {
    banner: gothicTarotBanner,
    auraGradient:
      'radial-gradient(ellipse 66% 48% at 16% 18%, rgba(168, 14, 38, 0.26) 0%, transparent 66%), radial-gradient(ellipse 50% 42% at 82% 24%, rgba(212, 175, 106, 0.11) 0%, transparent 64%), radial-gradient(ellipse 64% 48% at 50% 95%, rgba(130, 8, 28, 0.20) 0%, transparent 72%)',
    accentHex: '#C91834',
    alt: 'Candlelit burgundy velvet tarot altar with gold-edged arcana cards inside a gothic temple',
    width: 1376,
    height: 768,
  },
  wisdom: {
    banner: wisdomBanner,
    auraGradient:
      'radial-gradient(ellipse 64% 46% at 50% 10%, rgba(212, 175, 106, 0.13) 0%, transparent 64%), radial-gradient(ellipse 58% 46% at 18% 82%, rgba(158, 11, 34, 0.20) 0%, transparent 68%), radial-gradient(ellipse 52% 42% at 84% 76%, rgba(180, 140, 80, 0.09) 0%, transparent 66%)',
    accentHex: '#D4AF6A',
    alt: 'Quiet candlelit sacred wisdom temple hall lined with ancient scrolls and warm amber lanterns',
    width: 1376,
    height: 768,
  },
  dream: {
    banner: gothicDreamBanner,
    auraGradient:
      'radial-gradient(ellipse 68% 50% at 24% 12%, rgba(140, 28, 62, 0.24) 0%, transparent 68%), radial-gradient(ellipse 54% 44% at 82% 28%, rgba(196, 170, 148, 0.10) 0%, transparent 66%), radial-gradient(ellipse 62% 48% at 50% 94%, rgba(98, 12, 42, 0.22) 0%, transparent 72%)',
    accentHex: '#C48A9E',
    alt: 'Ethereal nocturnal dream sea wrapped in rose-silver mist beneath a glowing crescent moon',
    width: 1376,
    height: 768,
  },
  lottery: {
    banner: gothicLotteryBanner,
    auraGradient:
      'radial-gradient(ellipse 62% 48% at 78% 16%, rgba(212, 175, 106, 0.16) 0%, transparent 64%), radial-gradient(ellipse 66% 50% at 16% 24%, rgba(158, 11, 34, 0.22) 0%, transparent 66%), radial-gradient(ellipse 62% 46% at 50% 96%, rgba(158, 11, 34, 0.18) 0%, transparent 70%)',
    accentHex: '#E5BE70',
    alt: 'Cosmic obsidian vault filled with glowing antique gold spheres floating through subtle crimson mist',
    width: 1376,
    height: 768,
  },
  crystal: {
    banner: gothicCrystalBanner,
    auraGradient:
      'radial-gradient(ellipse 66% 48% at 20% 18%, rgba(172, 18, 48, 0.24) 0%, transparent 66%), radial-gradient(ellipse 54% 44% at 82% 22%, rgba(212, 175, 106, 0.10) 0%, transparent 64%), radial-gradient(ellipse 60% 48% at 50% 92%, rgba(145, 24, 52, 0.18) 0%, transparent 72%)',
    accentHex: '#D85A72',
    alt: 'Raw obsidian mineral clusters, deep ruby garnet, and softly lit rose quartz resting on dark wet slate',
    width: 1376,
    height: 768,
  },
  horoscope: {
    banner: gothicHoroscopeBanner,
    auraGradient:
      'radial-gradient(ellipse 66% 48% at 72% 14%, rgba(212, 175, 106, 0.14) 0%, transparent 66%), radial-gradient(ellipse 62% 46% at 18% 22%, rgba(158, 11, 34, 0.22) 0%, transparent 66%), radial-gradient(ellipse 58% 46% at 50% 94%, rgba(120, 14, 34, 0.18) 0%, transparent 70%)',
    accentHex: '#D4AF6A',
    alt: 'Ornate antique brass astrolabe and golden zodiac ring glowing over a crimson-obsidian night sky',
    width: 1376,
    height: 768,
  },
  ouija: {
    banner: ouijaBanner,
    auraGradient:
      'radial-gradient(ellipse 66% 50% at 50% 14%, rgba(158, 11, 34, 0.24) 0%, transparent 68%), radial-gradient(ellipse 54% 44% at 80% 80%, rgba(212, 175, 106, 0.10) 0%, transparent 66%), radial-gradient(ellipse 56% 46% at 18% 78%, rgba(108, 10, 26, 0.20) 0%, transparent 70%)',
    accentHex: '#D4AF6A',
    alt: 'Aged carved wooden spirit board illuminated by flickering amber candlelight on dark obsidian velvet',
    width: 1376,
    height: 768,
  },
  archetype: {
    banner: gothicArchetypeBanner,
    auraGradient:
      'radial-gradient(ellipse 64% 48% at 50% 12%, rgba(212, 175, 106, 0.14) 0%, transparent 64%), radial-gradient(ellipse 62% 48% at 18% 26%, rgba(158, 11, 34, 0.24) 0%, transparent 66%), radial-gradient(ellipse 58% 46% at 84% 88%, rgba(158, 11, 34, 0.18) 0%, transparent 70%)',
    accentHex: '#E0BA74',
    alt: 'Ornate gothic gold mirror chamber framed by deep ruby velvet drapes and soft warm candlelight',
    width: 1376,
    height: 768,
  },
  holistic: {
    banner: gothicDiplomaBanner,
    auraGradient:
      'radial-gradient(ellipse 66% 50% at 50% 12%, rgba(212, 175, 106, 0.15) 0%, transparent 66%), radial-gradient(ellipse 60% 46% at 18% 82%, rgba(158, 11, 34, 0.22) 0%, transparent 68%), radial-gradient(ellipse 56% 44% at 84% 24%, rgba(158, 11, 34, 0.18) 0%, transparent 68%)',
    accentHex: '#F3DFB6',
    alt: 'Twilight gothic sanctuary library with glowing chandeliers, parchment scroll, and crimson wax seal',
    width: 1376,
    height: 768,
  },
  community: {
    banner: communityBanner,
    auraGradient:
      'radial-gradient(ellipse 64% 48% at 24% 16%, rgba(158, 11, 34, 0.20) 0%, transparent 66%), radial-gradient(ellipse 54% 44% at 78% 20%, rgba(212, 175, 106, 0.12) 0%, transparent 64%), radial-gradient(ellipse 60% 48% at 50% 94%, rgba(158, 11, 34, 0.16) 0%, transparent 70%)',
    accentHex: '#D4AF6A',
    alt: 'Warm candlelit sanctuary circle inviting quiet encouragement and shared reflections',
    width: 1376,
    height: 768,
  },
  oracle_scanner: {
    banner: patronOracleScannerBanner,
    auraGradient:
      'radial-gradient(ellipse 64% 48% at 26% 16%, rgba(201, 162, 94, 0.18) 0%, transparent 66%), radial-gradient(ellipse 54% 44% at 78% 24%, rgba(79, 196, 164, 0.12) 0%, transparent 64%)',
    accentHex: '#C9A25E',
    alt: 'Antique burnished brass and obsidian optical fortune lens with Renaissance astrolabe compass engravings',
    width: 1376,
    height: 768,
  },
  ghost_mirror: {
    banner: patronGhostMirrorBanner,
    auraGradient:
      'radial-gradient(ellipse 64% 48% at 50% 18%, rgba(56, 189, 248, 0.16) 0%, transparent 66%), radial-gradient(ellipse 54% 44% at 20% 80%, rgba(201, 162, 94, 0.10) 0%, transparent 64%)',
    accentHex: '#38BDF8',
    alt: 'Antique bronze-framed obsidian mirror with luminous silver mist in a quiet candlelit stone chamber',
    width: 1376,
    height: 768,
  },
  threshold_check: {
    banner: patronThresholdBanner,
    auraGradient:
      'radial-gradient(ellipse 64% 48% at 24% 18%, rgba(201, 162, 94, 0.18) 0%, transparent 66%), radial-gradient(ellipse 54% 44% at 78% 72%, rgba(148, 176, 218, 0.12) 0%, transparent 66%)',
    accentHex: '#C9A25E',
    alt: 'Brass pocket compass, wax seal stamp, and crescent lunar dial resting beside an open oak doorway at twilight',
    width: 1376,
    height: 768,
  },
  cleanser_reset: {
    banner: patronCleanserBanner,
    auraGradient:
      'radial-gradient(ellipse 60% 48% at 50% 18%, rgba(243, 200, 115, 0.16) 0%, transparent 66%), radial-gradient(ellipse 54% 44% at 24% 82%, rgba(158, 11, 34, 0.14) 0%, transparent 68%)',
    accentHex: '#D4AF6A',
    alt: 'Single warm beeswax candle burning beside a brass singing bowl and smooth dark stones in a quiet stone alcove',
    width: 1376,
    height: 768,
  },
  sign_ledger: {
    banner: patronSignLedgerBanner,
    auraGradient:
      'radial-gradient(ellipse 64% 48% at 26% 18%, rgba(201, 162, 94, 0.16) 0%, transparent 66%), radial-gradient(ellipse 54% 44% at 78% 78%, rgba(167, 139, 250, 0.10) 0%, transparent 66%)',
    accentHex: '#C9A25E',
    alt: 'Hand-stitched dark leather archival ledger open to lunar phase ink sketches beside a brass pen and loupe',
    width: 1376,
    height: 768,
  },
  private_vault: {
    banner: patronPrivateVaultBanner,
    auraGradient:
      'radial-gradient(ellipse 64% 48% at 50% 14%, rgba(212, 175, 106, 0.18) 0%, transparent 66%), radial-gradient(ellipse 56% 46% at 22% 82%, rgba(158, 11, 34, 0.18) 0%, transparent 68%)',
    accentHex: '#D4AF6A',
    alt: 'Private Renaissance vault desk with linen-bound gold-foil natal book, antique brass key, wax-sealed keepsake envelope, and raw amethyst',
    width: 1376,
    height: 768,
  },
};
