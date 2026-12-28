import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { KeyRound, X } from 'lucide-react';
import ravenPerchImg from '../assets/images/gothic_raven_perch_1798441578958.jpg';
import mambaCoilImg from '../assets/images/gothic_mamba_coil_1798441579281.jpg';
import spiderWebImg from '../assets/images/gothic_spider_web_1798441578830.jpg';
import geckoClingImg from '../assets/images/gothic_gecko_cling_1798441581813.jpg';
import graveyardFrameImg from '../assets/images/gothic_graveyard_frame_1798441581291.jpg';
import { jungleAudioEngine } from '../lib/jungleAudioEngine';
import {
  SANCTUARY_THEMES,
  SanctuaryThemeConfig,
  SanctuaryThemeId,
  useSanctuaryOverlayOpen,
  useSanctuaryTheme,
} from '../lib/sanctuaryThemes';

const STORAGE_ENIGMA_RUNES_KEY = 'karmakura.enigma.runes.v1';

interface EnigmaRuneClue {
  id: 'sigil_north' | 'sigil_east' | 'sigil_south';
  glyph: string;
  title: string;
  clue: string;
  positionClass: string;
}

const ENIGMA_RUNES: EnigmaRuneClue[] = [
  {
    id: 'sigil_north',
    glyph: 'ᚦ',
    title: 'Key I · The Silent Threshold',
    clue: 'A brass pendulum pauses only at the exact second a question is spoken aloud without fear.',
    positionClass: 'top-[76px] left-3 sm:left-4',
  },
  {
    id: 'sigil_east',
    glyph: 'ᛉ',
    title: 'Key II · The Slate Cipher',
    clue: 'Count the corners of the sanctuary frame: the number you notice first is rarely the one unlocking the vault.',
    positionClass: 'top-[76px] right-3 sm:right-4',
  },
  {
    id: 'sigil_south',
    glyph: 'ᛟ',
    title: 'Key III · The Heritage Lock',
    clue: 'All three runes aligned: the quiet room remembers every lantern lit before midnight. Secret code: VII-IV-IX.',
    positionClass: 'bottom-[78px] left-3 sm:left-4',
  },
];

function readFoundRunes(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_ENIGMA_RUNES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export type AtmosphereSlot =
  | 'top-bar'
  | 'hero-banner'
  | 'left-rail'
  | 'right-rail'
  | 'bottom-canvas'
  | 'dock-mist';

interface ThemeAtmosphereLayerProps {
  slot: AtmosphereSlot;
  /** Optional explicit theme override; defaults to active Sanctuary Theme store */
  themeId?: SanctuaryThemeId;
  className?: string;
}

/**
 * Per-theme subtle cinematic color grading so the same photorealistic
 * silver-moonlight studio cutouts harmonize naturally with each horror theme.
 */
function getThemePhotoFilter(theme: SanctuaryThemeConfig): string {
  switch (theme.id) {
    case 'harvest_midnight':
      return 'sepia(0.46) hue-rotate(-14deg) saturate(1.22) brightness(0.96) contrast(1.08)';
    case 'ghostline_96':
      return 'hue-rotate(14deg) saturate(0.76) brightness(0.98) contrast(1.1)';
    case 'manor_cellar':
      return 'sepia(0.36) hue-rotate(24deg) saturate(0.84) brightness(0.9) contrast(1.08)';
    case 'static_well':
      return 'saturate(0.32) brightness(0.98) contrast(1.14)';
    case 'cloister_veil':
      return 'sepia(0.3) hue-rotate(-36deg) saturate(1.12) brightness(0.92) contrast(1.1)';
    case 'stitched_toybox':
      return 'sepia(0.18) brightness(0.94) contrast(1.08)';
    case 'camp_fog':
      return 'hue-rotate(36deg) saturate(0.72) brightness(0.92) contrast(1.08)';
    case 'suburban_shadow':
      return 'grayscale(1) brightness(0.95) contrast(1.18)';
    case 'enigma_room':
      return 'saturate(0.45) hue-rotate(12deg) brightness(0.92) contrast(1.16)';
    default:
      return 'brightness(0.95) contrast(1.06)';
  }
}

const EMBER_SEEDS = [
  { left: '5%', bottom: '12px', size: 2.5, delay: '0s', duration: '8.2s' },
  { left: '13%', bottom: '24px', size: 2, delay: '2.3s', duration: '9.8s' },
  { left: '24%', bottom: '10px', size: 2, delay: '4.6s', duration: '9.0s' },
  { left: '76%', bottom: '16px', size: 2.5, delay: '3.4s', duration: '9.2s' },
  { left: '86%', bottom: '22px', size: 2, delay: '1.1s', duration: '8.4s' },
  { left: '94%', bottom: '12px', size: 2, delay: '5.2s', duration: '10.1s' },
];

/**
 * Reusable photorealistic dew-dropped spider web corner cutout.
 * Source image is anchored strictly to the top-left corner on pure #000000,
 * so mix-blend-screen erases the black background seamlessly.
 */
const RealisticCornerWeb: React.FC<{
  corner: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  filter: string;
  opacityClass: string;
  className?: string;
}> = ({ corner, filter, opacityClass, className = '' }) => {
  const flipX = corner === 'top-right' || corner === 'bottom-right';
  const flipY = corner === 'bottom-left' || corner === 'bottom-right';
  const transform =
    flipX && flipY
      ? 'scale(-1, -1)'
      : flipX
      ? 'scaleX(-1)'
      : flipY
      ? 'scaleY(-1)'
      : undefined;

  return (
    <img
      src={spiderWebImg}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`pointer-events-none select-none object-cover object-left-top mix-blend-screen transition-opacity duration-300 ${opacityClass} ${className}`}
      style={{
        transform,
        filter,
        WebkitMaskImage:
          'radial-gradient(ellipse 92% 92% at 0% 0%, #000 32%, rgba(0,0,0,0.45) 68%, transparent 100%)',
        maskImage:
          'radial-gradient(ellipse 92% 92% at 0% 0%, #000 32%, rgba(0,0,0,0.45) 68%, transparent 100%)',
      }}
    />
  );
};

/* ============================================================================
   PHOTOREALISTIC HABITAT-ACCURATE ATMOSPHERE LAYER
   - Uses 35mm/macro wildlife photography on pure #000000 blended with
     mix-blend-screen + feathered CSS masks (zero boxy borders, zero clipart).
   - Strictly non-blocking (`pointer-events-none select-none`).
   - Z-Index hierarchy matches floating Liquid Glass island shell:
     * Ambient aura mesh: z-0
     * `bottom-canvas` (real foggy graveyard, wrought-iron gates, bare oak): z-[1]
       — ALWAYS behind `main` (z-10) and floating sidebars/header/dock (z-40)
     * `left-rail` / `right-rail` corner art: clipped cleanly inside island curves
       with soft fade masks so nav buttons, greetings & ads stay crisp and clear
     * `hero-banner` perched raven & cobwebs: tucked cleanly INSIDE the banner's
       rounded frame (never chopped off by `<main>`'s `overflow-y-auto` clip)
     * Pop-ups/drawers: z-[70], full modals: z-[90]
   When any overlay/drawer/modal opens, creatures smoothly dim.
   ============================================================================ */

export const ThemeAtmosphereLayer: React.FC<ThemeAtmosphereLayerProps> = ({
  slot,
  themeId: explicitThemeId,
  className = '',
}) => {
  const { themeId: storeThemeId } = useSanctuaryTheme();
  const overlayOpen = useSanctuaryOverlayOpen();
  const activeId = explicitThemeId || storeThemeId;
  const theme = SANCTUARY_THEMES[activeId];
  const [foundRunes, setFoundRunes] = useState<string[]>(() => readFoundRunes());
  const [activeClue, setActiveClue] = useState<EnigmaRuneClue | null>(null);

  useEffect(() => {
    if (!activeClue) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveClue(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeClue]);

  const handleDiscoverRune = (rune: EnigmaRuneClue) => {
    jungleAudioEngine.playSfx('easter_egg', true);
    setFoundRunes((prev) => {
      if (prev.includes(rune.id)) return prev;
      const next = [...prev, rune.id];
      try {
        window.localStorage.setItem(STORAGE_ENIGMA_RUNES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setActiveClue(rune);
  };

  // Switching back to Mystic Sanctuary immediately removes all horror/enigma decorations
  if (!theme || !theme.isHorror) return null;

  const photoFilter = getThemePhotoFilter(theme);
  const dimFactor = overlayOpen ? 0.2 : 1;

  switch (slot) {
    /* ------------------------------------------------------------------------
       1. FULL-VIEWPORT BOTTOM CANVAS (strictly z-[1], BEHIND glass islands)
       Realistic leaning stone tombstones, ornate wrought-iron spires, bare oak
       branches, and drifting ground fog anchored flush to bottom-0.
       ------------------------------------------------------------------------ */
    case 'bottom-canvas':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none fixed inset-0 overflow-hidden z-[1] ${className}`}
        >
          {/* Subtle theme ambient wash */}
          {theme.ambientOverlay && (
            <div
              className="absolute inset-0 transition-opacity duration-700"
              style={{ background: theme.ambientOverlay, opacity: 0.72 * dimFactor }}
            />
          )}

          {/* Photorealistic 35mm Gothic Graveyard & Bare Oak Frame flush to bottom */}
          <img
            src={graveyardFrameImg}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-x-0 bottom-0 w-full h-[52vh] min-h-[280px] max-h-[560px] object-cover object-bottom mix-blend-screen transition-opacity duration-500"
            style={{
              opacity: 0.76 * dimFactor,
              filter: photoFilter,
              WebkitMaskImage:
                'linear-gradient(to top, #000 0%, rgba(0,0,0,0.92) 52%, rgba(0,0,0,0.35) 80%, transparent 100%)',
              maskImage:
                'linear-gradient(to top, #000 0%, rgba(0,0,0,0.92) 52%, rgba(0,0,0,0.35) 80%, transparent 100%)',
            }}
          />

          {/* Soft animated ground fog hugging the bottom horizon */}
          <div
            className="theme-mist-drift absolute -left-[12%] -right-[12%] bottom-0 h-44 sm:h-56"
            style={{
              opacity: 0.56 * dimFactor,
              background: `radial-gradient(ellipse 46% 65% at 18% 92%, ${theme.fogColorA} 0%, transparent 72%), radial-gradient(ellipse 46% 65% at 82% 92%, ${theme.fogColorB} 0%, transparent 74%), linear-gradient(to top, ${theme.fogColorA} 0%, transparent 100%)`,
            }}
          />

          {theme.props.scanlines && (
            <div
              className="theme-scanlines absolute inset-0"
              style={{ opacity: 0.16 * dimFactor }}
            />
          )}

          {theme.props.monochromeShadow && (
            <div
              className="theme-shadow-sweep absolute inset-x-0 bottom-0 h-60"
              style={{ opacity: 0.34 * dimFactor }}
            />
          )}

          {theme.props.crimsonCandleGlow && (
            <div
              aria-hidden="true"
              className="gothic-candle-flicker pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 46% 38% at 14% 92%, rgba(209, 98, 42, 0.16) 0%, transparent 70%), radial-gradient(ellipse 42% 36% at 86% 88%, rgba(168, 22, 54, 0.18) 0%, transparent 72%)',
              }}
            />
          )}

          {/* Subtle glowing embers drifting up from the far corner fog */}
          <div
            className="absolute inset-x-0 bottom-0 h-48 overflow-hidden transition-opacity duration-300"
            style={{ opacity: dimFactor }}
          >
            {EMBER_SEEDS.map((seed, idx) => (
              <span
                key={idx}
                className="theme-ember-rise absolute rounded-full"
                style={{
                  left: seed.left,
                  bottom: seed.bottom,
                  width: `${seed.size}px`,
                  height: `${seed.size}px`,
                  backgroundColor: theme.emberColor,
                  boxShadow: `0 0 ${seed.size * 3.5}px ${theme.emberColor}`,
                  animationDelay: seed.delay,
                  animationDuration: seed.duration,
                }}
              />
            ))}
          </div>

          {/* Escape Room: 3 discreet clickable hidden rune symbols tucked in outer corners */}
          {theme.props.enigmaRunes &&
            typeof document !== 'undefined' &&
            createPortal(
              <>
                {ENIGMA_RUNES.map((rune) => {
                  const discovered = foundRunes.includes(rune.id);
                  return (
                    <button
                      key={rune.id}
                      type="button"
                      onClick={() => handleDiscoverRune(rune)}
                      title={`Hidden Rune (${foundRunes.length}/3)`}
                      aria-label={`Inspect hidden rune ${rune.glyph}`}
                      className={`fixed z-[36] ${rune.positionClass} w-7 h-7 rounded-full flex items-center justify-center font-serif text-sm transition-all duration-300 cursor-pointer pointer-events-auto ${
                        discovered
                          ? 'text-[#E8C574] bg-[#C6A05A]/18 border border-[#C6A05A]/55 shadow-[0_0_12px_rgba(198,160,90,0.45)] opacity-85 hover:opacity-100'
                          : 'text-[#94B8CE]/45 hover:text-[#E8C574] bg-white/[0.03] hover:bg-[#C6A05A]/14 border border-transparent hover:border-[#C6A05A]/40 opacity-50 hover:opacity-100'
                      }`}
                    >
                      {rune.glyph}
                    </button>
                  );
                })}
                {activeClue && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeClue.title}
                    className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
                    onClick={() => setActiveClue(null)}
                  >
                    <div
                      className="relative w-full max-w-sm rounded-3xl liquid-glass-sheet p-5 text-[#F4F7FA] space-y-3 border border-[#C6A05A]/35 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#E8C574]">
                          <KeyRound className="w-4 h-4" />
                          <span>Enigma Clue · {foundRunes.length}/{ENIGMA_RUNES.length}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveClue(null)}
                          aria-label="Close clue"
                          className="w-7 h-7 rounded-full inline-flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="w-11 h-11 rounded-2xl bg-[#C6A05A]/15 border border-[#C6A05A]/40 flex items-center justify-center font-serif text-2xl text-[#E8C574] shrink-0">
                          {activeClue.glyph}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-white leading-snug">{activeClue.title}</h3>
                          <p className="text-xs text-white/75 leading-relaxed mt-1">{activeClue.clue}</p>
                        </div>
                      </div>
                      <div className="pt-1 flex items-center justify-between text-[11px] text-[#94B8CE]">
                        <span>{foundRunes.length === 3 ? 'All hidden keys unlocked!' : 'Explore outer corners for remaining runes'}</span>
                        <span className="font-mono-tabular font-semibold">{foundRunes.length}/3</span>
                      </div>
                    </div>
                  </div>
                )}
              </>,
              document.body
            )}
        </div>
      );

    /* ------------------------------------------------------------------------
       2. TOP BAR (clipped inside rounded-[24px] floating glass header)
       Subtle dew-dropped cobwebs ONLY in the far-left & far-right corners —
       no floating birds blocking nav buttons or logo.
       ------------------------------------------------------------------------ */
    case 'top-bar':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[24px] z-0 ${className}`}
        >
          {theme.props.webDensity !== 'none' && (
            <>
              <RealisticCornerWeb
                corner="top-left"
                filter={photoFilter}
                opacityClass={overlayOpen ? 'opacity-10' : 'opacity-45 sm:opacity-60'}
                className="absolute top-0 left-0 w-[68px] sm:w-[88px] h-[56px]"
              />
              <RealisticCornerWeb
                corner="top-right"
                filter={photoFilter}
                opacityClass={overlayOpen ? 'opacity-10' : 'opacity-45 sm:opacity-55'}
                className="absolute top-0 right-0 w-[68px] sm:w-[88px] h-[56px]"
              />
            </>
          )}

          {/* Delicate weathered ironwork shimmer along the bottom glass rim */}
          <div
            className="absolute inset-x-4 bottom-0 h-[1px]"
            style={{
              opacity: 0.72 * dimFactor,
              background: `linear-gradient(90deg, transparent 0%, ${theme.ironworkTint} 22%, ${theme.accentHex}40 50%, ${theme.ironworkTint} 78%, transparent 100%)`,
            }}
          />
        </div>
      );

    /* ------------------------------------------------------------------------
       3. HERO BANNER (clipped inside rounded-[28px] card — never clipped by
       `<main>`'s scroll viewport)
       Majestic photorealistic raven perched high on the right edge looking left
       toward the title, framed by subtle corner cobwebs & horizon mist.
       ------------------------------------------------------------------------ */
    case 'hero-banner':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[28px] z-[15] ${className}`}
        >
          {/* Soft dark vignette hugging upper-right edge so silver raven feathers pop cleanly */}
          <div
            className="absolute inset-y-0 right-0 w-[44%]"
            style={{
              opacity: 0.62 * dimFactor,
              background:
                'radial-gradient(ellipse 85% 95% at 100% 25%, rgba(0,0,0,0.68) 0%, transparent 72%)',
            }}
          />

          {/* Top-left delicate dew-dropped cobweb tucked into outer curve */}
          {theme.props.webDensity !== 'none' && (
            <RealisticCornerWeb
              corner="top-left"
              filter={photoFilter}
              opacityClass={overlayOpen ? 'opacity-10' : 'opacity-50 sm:opacity-65'}
              className="absolute top-0 left-0 w-[86px] sm:w-[116px] h-[86px] sm:h-[116px]"
            />
          )}

          {/* HIGH PERCH: Photorealistic Raven framed cleanly in the upper-right alcove */}
          {theme.props.heroBird !== 'none' && (
            <div
              className="hidden sm:block absolute top-0 right-2 lg:right-5 h-[92%] max-h-[214px] min-h-[108px] aspect-[4/3] transition-opacity duration-300"
              style={{ opacity: 0.9 * dimFactor }}
            >
              <img
                src={ravenPerchImg}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="theme-raven-idle w-full h-full object-contain object-right-bottom mix-blend-screen"
                style={{
                  filter: `${photoFilter} drop-shadow(0 8px 20px rgba(0,0,0,0.85))`,
                  WebkitMaskImage:
                    'linear-gradient(to left, #000 0%, #000 84%, transparent 100%), linear-gradient(to top, transparent 0%, #000 6%, #000 94%, transparent 100%)',
                  WebkitMaskComposite: 'source-in',
                  maskImage:
                    'linear-gradient(to left, #000 0%, #000 84%, transparent 100%), linear-gradient(to top, transparent 0%, #000 6%, #000 94%, transparent 100%)',
                  maskComposite: 'intersect',
                }}
              />
            </div>
          )}

          {/* Subtle corner mist inside lower edges */}
          <div
            className="absolute inset-x-0 bottom-0 h-14"
            style={{
              opacity: 0.42 * dimFactor,
              background: `linear-gradient(to top, ${theme.fogColorA} 0%, transparent 100%)`,
            }}
          />

          {theme.props.scanlines && (
            <div
              className="theme-scanlines absolute inset-0"
              style={{ opacity: 0.18 * dimFactor }}
            />
          )}
        </div>
      );

    /* ------------------------------------------------------------------------
       4. LEFT SIDEBAR RAIL (clipped inside rounded-[26px] glass island, z-0
       behind nav links so zero buttons are ever obscured)
       Sleek photorealistic Black Mamba gliding softly along the lower-left shadow
       edge + delicate bottom-left corner web.
       ------------------------------------------------------------------------ */
    case 'left-rail':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none hidden lg:block absolute inset-0 overflow-hidden rounded-[26px] z-0 ${className}`}
        >
          {/* Photorealistic Black Mamba coiled softly along the lower-left outer edge */}
          {theme.props.leftRailSerpent && (
            <img
              src={mambaCoilImg}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="theme-serpent-breathe absolute bottom-0 left-0 w-[164px] h-[220px] object-cover object-left-bottom mix-blend-screen transition-opacity duration-300"
              style={{
                opacity: 0.46 * dimFactor,
                filter: photoFilter,
                WebkitMaskImage:
                  'linear-gradient(to top, #000 0%, rgba(0,0,0,0.92) 64%, transparent 100%), linear-gradient(to right, #000 0%, rgba(0,0,0,0.85) 68%, transparent 100%)',
                WebkitMaskComposite: 'source-in',
                maskImage:
                  'linear-gradient(to top, #000 0%, rgba(0,0,0,0.92) 64%, transparent 100%), linear-gradient(to right, #000 0%, rgba(0,0,0,0.85) 68%, transparent 100%)',
                maskComposite: 'intersect',
              }}
            />
          )}

          {/* Subtle corner cobweb anchored at bottom-left */}
          {theme.props.webDensity !== 'none' && (
            <RealisticCornerWeb
              corner="bottom-left"
              filter={photoFilter}
              opacityClass={overlayOpen ? 'opacity-10' : 'opacity-40'}
              className="absolute bottom-0 left-0 w-[96px] h-[96px]"
            />
          )}

          {theme.props.coldShimmer && (
            <div
              className="absolute inset-y-0 right-0 w-10"
              style={{
                opacity: 0.24 * dimFactor,
                background: `linear-gradient(to left, ${theme.fogColorA}, transparent)`,
              }}
            />
          )}
        </div>
      );

    /* ------------------------------------------------------------------------
       5. RIGHT SIDEBAR RAIL (clipped inside rounded-[26px] glass island, z-10
       so Daily Resonance, SubtleAdCard & Inbox/Guide stay fully legible/clickable)
       Photorealistic cobweb anchored strictly in top-right curve + subtle real
       nocturnal wall gecko clinging vertically near the quiet upper-right edge.
       ------------------------------------------------------------------------ */
    case 'right-rail':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none hidden xl:block absolute inset-0 overflow-hidden rounded-[26px] z-[25] ${className}`}
        >
          {/* Photorealistic dew-dropped spider web tucked in the upper-right glass curve */}
          {theme.props.webDensity !== 'none' && (
            <RealisticCornerWeb
              corner="top-right"
              filter={photoFilter}
              opacityClass={overlayOpen ? 'opacity-10' : 'opacity-58'}
              className="absolute top-0 right-0 w-[108px] h-[108px]"
            />
          )}

          {/* Subtle realistic Nocturnal Gecko clinging quietly on the far right upper edge */}
          <img
            src={geckoClingImg}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="theme-gecko-breathe absolute top-[18px] right-[6px] w-[50px] h-[68px] object-contain mix-blend-screen transition-opacity duration-300"
            style={{
              opacity: 0.62 * dimFactor,
              transform: 'rotate(-16deg)',
              filter: photoFilter,
              WebkitMaskImage:
                'radial-gradient(ellipse 84% 88% at 50% 50%, #000 50%, transparent 100%)',
              maskImage:
                'radial-gradient(ellipse 84% 88% at 50% 50%, #000 50%, transparent 100%)',
            }}
          />

          {/* Quiet lower-right corner cobweb (well below SubtleAdCard & clear of buttons) */}
          {theme.props.webDensity !== 'none' && (
            <RealisticCornerWeb
              corner="bottom-right"
              filter={photoFilter}
              opacityClass={overlayOpen ? 'opacity-10' : 'opacity-36'}
              className="absolute bottom-0 right-0 w-[84px] h-[84px]"
            />
          )}
        </div>
      );

    /* ------------------------------------------------------------------------
       6. BOTTOM FLOATING DOCK MIST (subtle edge fog & hairline sheen)
       ------------------------------------------------------------------------ */
    case 'dock-mist':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[inherit] z-[15] ${className}`}
        >
          <div
            className="theme-mist-drift absolute -inset-x-10 inset-y-0"
            style={{
              opacity: 0.42 * dimFactor,
              background: `radial-gradient(ellipse 36% 100% at 12% 100%, ${theme.fogColorA} 0%, transparent 72%), radial-gradient(ellipse 36% 100% at 88% 100%, ${theme.fogColorA} 0%, transparent 72%)`,
            }}
          />
          <div
            className="absolute inset-x-0 top-0 h-[1px]"
            style={{
              opacity: 0.72 * dimFactor,
              background: `linear-gradient(90deg, transparent 0%, ${theme.ironworkTint} 25%, ${theme.accentHex}55 50%, ${theme.ironworkTint} 75%, transparent 100%)`,
            }}
          />
        </div>
      );

    default:
      return null;
  }
};
