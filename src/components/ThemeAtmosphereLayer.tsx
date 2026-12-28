import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { KeyRound, X } from 'lucide-react';
import { jungleAudioEngine } from '../lib/jungleAudioEngine';
import {
  SANCTUARY_THEMES,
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
    title: 'Folio I · The Silent Threshold',
    clue: 'A brass pendulum pauses only at the exact second a question is spoken aloud without fear.',
    positionClass: 'top-[76px] left-3 sm:left-4',
  },
  {
    id: 'sigil_east',
    glyph: 'ᛉ',
    title: 'Folio II · The Proportion Cipher',
    clue: 'Measure the corners of the codex frame: the ratio you notice first is rarely the one unlocking the vault.',
    positionClass: 'top-[76px] right-3 sm:right-4',
  },
  {
    id: 'sigil_south',
    glyph: 'ᛟ',
    title: 'Folio III · The Astrolabe Lock',
    clue: 'All three folios aligned: the quiet study remembers every lamp lit before midnight. Cipher: VII-IV-IX.',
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
 * Leonardo da Vinci / Renaissance Codex Fine-Line Atmosphere Layer.
 * Replaces legacy horror/stock cutouts (cropped snake, cobwebs, graveyard, wall gecko)
 * with continuous, museum-grade inline SVG Vitruvian geometry, astrolabe rings,
 * subtle ink crosshatching, golden-ratio arcs, and meridian compass calibrations
 * rendered in burnished antique bronze (#C9A25E) at restrained low opacity.
 */
export const ThemeAtmosphereLayer: React.FC<ThemeAtmosphereLayerProps> = ({
  slot,
  themeId: explicitThemeId,
  className = '',
}) => {
  const { themeId: storeThemeId } = useSanctuaryTheme();
  const overlayOpen = useSanctuaryOverlayOpen();
  const activeId = explicitThemeId || storeThemeId;
  const theme = SANCTUARY_THEMES[activeId] || SANCTUARY_THEMES.obsidian_blood;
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

  const dimFactor = overlayOpen ? 0.3 : 1;
  const inkStroke = '#C9A25E';

  switch (slot) {
    /* ------------------------------------------------------------------------
       1. FULL-VIEWPORT CODEX BACKDROP (z-[1], behind smoked-glass islands)
       Faint Vitruvian circles, golden-ratio arcs & Renaissance ink drafting grid.
       ------------------------------------------------------------------------ */
    case 'bottom-canvas':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none fixed inset-0 overflow-hidden z-[1] ${className}`}
        >
          {/* Faint Vitruvian & Astrolabe Drafting Watermark */}
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="absolute inset-0 w-full h-full transition-opacity duration-500"
            style={{ opacity: 0.085 * dimFactor }}
          >
            <defs>
              <pattern id="codex-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
                <line x1="0" y1="0" x2="0" y2="14" stroke={inkStroke} strokeWidth="0.45" strokeOpacity="0.45" />
              </pattern>
            </defs>

            {/* Subtle horizontal & vertical manuscript ruling */}
            <line x1="0" y1="450" x2="1440" y2="450" stroke={inkStroke} strokeWidth="0.6" strokeDasharray="3 8" />
            <line x1="720" y1="0" x2="720" y2="900" stroke={inkStroke} strokeWidth="0.6" strokeDasharray="3 8" />

            {/* Lower-left astrolabe arc */}
            <g transform="translate(120 820)">
              <circle r="290" stroke={inkStroke} strokeWidth="0.9" />
              <circle r="264" stroke={inkStroke} strokeWidth="0.5" strokeDasharray="4 6" />
              <circle r="196" stroke={inkStroke} strokeWidth="0.65" />
              <path d="M-290 0 H290 M0 -290 V290 M-205 -205 L205 205 M-205 205 L205 -205" stroke={inkStroke} strokeWidth="0.5" />
              <path d="M-264 -92 A280 280 0 0 1 92 -264" stroke={inkStroke} strokeWidth="1" />
            </g>

            {/* Upper-right Vitruvian proportion study */}
            <g transform="translate(1310 150)">
              <circle r="240" stroke={inkStroke} strokeWidth="0.9" />
              <rect x="-184" y="-184" width="368" height="368" stroke={inkStroke} strokeWidth="0.65" />
              <circle r="184" stroke={inkStroke} strokeWidth="0.5" strokeDasharray="2 5" />
              <circle r="114" fill="url(#codex-hatch)" fillOpacity="0.35" stroke={inkStroke} strokeWidth="0.55" />
              <line x1="-240" y1="0" x2="240" y2="0" stroke={inkStroke} strokeWidth="0.55" />
              <line x1="0" y1="-240" x2="0" y2="240" stroke={inkStroke} strokeWidth="0.55" />
            </g>

            {/* Golden-ratio sweep connecting the composition */}
            <path
              d="M 180 760 C 460 660, 880 340, 1260 190"
              stroke={inkStroke}
              strokeWidth="0.7"
              strokeDasharray="6 9"
            />
          </svg>

          {/* Warm sepia chiaroscuro corner vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 75% at 50% 48%, transparent 45%, rgba(10, 8, 6, 0.56) 100%)',
            }}
          />

          {/* Preserve optional Enigma Room hidden folio runes if user enables Enigma theme */}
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
                      title={`Codex Folio (${foundRunes.length}/3)`}
                      aria-label={`Inspect codex folio ${rune.glyph}`}
                      className={`fixed z-[36] ${rune.positionClass} w-7 h-7 rounded-full flex items-center justify-center font-serif text-sm transition-all duration-300 cursor-pointer pointer-events-auto ${
                        discovered
                          ? 'text-[#EAD5A7] bg-[#C9A25E]/18 border border-[#C9A25E]/55 shadow-[0_0_12px_rgba(201,162,94,0.4)] opacity-85 hover:opacity-100'
                          : 'text-[#C9A25E]/45 hover:text-[#EAD5A7] bg-white/[0.03] hover:bg-[#C9A25E]/14 border border-transparent hover:border-[#C9A25E]/40 opacity-50 hover:opacity-100'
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
                      className="relative w-full max-w-sm rounded-3xl liquid-glass-sheet p-5 text-[#F3ECE0] space-y-3 border border-[#C9A25E]/35 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#EAD5A7]">
                          <KeyRound className="w-4 h-4" />
                          <span>Codex Clue · {foundRunes.length}/{ENIGMA_RUNES.length}</span>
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
                        <span className="w-11 h-11 rounded-2xl bg-[#C9A25E]/15 border border-[#C9A25E]/40 flex items-center justify-center font-serif text-2xl text-[#EAD5A7] shrink-0">
                          {activeClue.glyph}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#F3ECE0] leading-snug">{activeClue.title}</h3>
                          <p className="text-xs text-[#D6CBB8] leading-relaxed mt-1">{activeClue.clue}</p>
                        </div>
                      </div>
                      <div className="pt-1 flex items-center justify-between text-[11px] text-[#B7A68B]">
                        <span>{foundRunes.length === 3 ? 'All three folios unsealed' : 'Explore corners for remaining folios'}</span>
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
       2. TOP BAR: Fine antique-bronze meridian rule along bottom rim
       ------------------------------------------------------------------------ */
    case 'top-bar':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[24px] z-0 ${className}`}
        >
          <div
            className="absolute inset-x-6 bottom-0 h-[1px]"
            style={{
              opacity: 0.45 * dimFactor,
              background:
                'linear-gradient(90deg, transparent 0%, rgba(201,162,94,0.32) 25%, rgba(234,213,167,0.5) 50%, rgba(201,162,94,0.32) 75%, transparent 100%)',
            }}
          />
        </div>
      );

    /* ------------------------------------------------------------------------
       3. HERO BANNER: Delicate Renaissance astrolabe & golden-ratio sketch
       (Zero stock bird cutouts, zero cobwebs)
       ------------------------------------------------------------------------ */
    case 'hero-banner':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[28px] z-[15] ${className}`}
        >
          <svg
            viewBox="0 0 360 160"
            fill="none"
            className="hidden sm:block absolute right-0 top-0 h-full w-auto transition-opacity duration-300"
            style={{ opacity: 0.22 * dimFactor }}
          >
            <g transform="translate(275 80)">
              <circle r="72" stroke={inkStroke} strokeWidth="0.85" />
              <circle r="56" stroke={inkStroke} strokeWidth="0.55" strokeDasharray="3 5" />
              <circle r="34" stroke={inkStroke} strokeWidth="0.7" />
              <line x1="-88" y1="0" x2="88" y2="0" stroke={inkStroke} strokeWidth="0.5" />
              <line x1="0" y1="-88" x2="0" y2="88" stroke={inkStroke} strokeWidth="0.5" />
              <line x1="-54" y1="-54" x2="54" y2="54" stroke={inkStroke} strokeWidth="0.45" />
              <line x1="-54" y1="54" x2="54" y2="-54" stroke={inkStroke} strokeWidth="0.45" />
              <path d="M-34 0 A34 34 0 0 1 0 -34 A56 56 0 0 1 56 22" stroke={inkStroke} strokeWidth="0.9" />
              <circle cx="0" cy="0" r="2.2" fill={inkStroke} />
            </g>
          </svg>
        </div>
      );

    /* ------------------------------------------------------------------------
       4. LEFT CHAMBERS SIDEBAR: Continuous vertical Renaissance compass /
       celestial meridian motif (replaces abruptly cropped snake graphic!)
       ------------------------------------------------------------------------ */
    case 'left-rail':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none hidden lg:block absolute inset-0 overflow-hidden rounded-[26px] z-0 ${className}`}
        >
          <svg
            viewBox="0 0 236 760"
            preserveAspectRatio="xMidYMax slice"
            fill="none"
            className="absolute inset-0 w-full h-full transition-opacity duration-300"
            style={{ opacity: 0.16 * dimFactor }}
          >
            {/* Continuous vertical celestial meridian spine along outer left margin */}
            <line x1="18" y1="28" x2="18" y2="732" stroke={inkStroke} strokeWidth="0.65" />
            <line x1="22" y1="56" x2="22" y2="704" stroke={inkStroke} strokeWidth="0.4" strokeDasharray="2 7" />

            {/* Subtle astronomical degree ticks */}
            {[88, 148, 208, 268, 328, 388, 448, 508, 568, 628].map((y) => (
              <g key={y}>
                <line x1="14" y1={y} x2="24" y2={y} stroke={inkStroke} strokeWidth="0.6" />
                <circle cx="18" cy={y} r="1.2" fill={inkStroke} fillOpacity="0.65" />
              </g>
            ))}

            {/* Graceful uncropped Renaissance compass rose anchored cleanly at the lower foot */}
            <g transform="translate(118 688)">
              <circle r="48" stroke={inkStroke} strokeWidth="0.7" />
              <circle r="36" stroke={inkStroke} strokeWidth="0.5" strokeDasharray="2 4" />
              <circle r="18" stroke={inkStroke} strokeWidth="0.6" />
              <path d="M0 -56 L5 -12 L0 -6 L-5 -12 Z" fill={inkStroke} fillOpacity="0.35" stroke={inkStroke} strokeWidth="0.55" />
              <path d="M0 56 L5 12 L0 6 L-5 12 Z" stroke={inkStroke} strokeWidth="0.55" />
              <path d="M-56 0 L-12 -5 L-6 0 L-12 5 Z" stroke={inkStroke} strokeWidth="0.55" />
              <path d="M56 0 L12 -5 L6 0 L12 5 Z" stroke={inkStroke} strokeWidth="0.55" />
              <line x1="-36" y1="-36" x2="36" y2="36" stroke={inkStroke} strokeWidth="0.45" />
              <line x1="-36" y1="36" x2="36" y2="-36" stroke={inkStroke} strokeWidth="0.45" />
              <circle cx="0" cy="0" r="2.2" fill={inkStroke} />
            </g>
          </svg>
        </div>
      );

    /* ------------------------------------------------------------------------
       5. RIGHT SIDEBAR RAIL: Faint golden-ratio & astrolabe linework
       (Zero cobwebs, zero wall gecko, zero duplicate photos)
       ------------------------------------------------------------------------ */
    case 'right-rail':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none hidden xl:block absolute inset-0 overflow-hidden rounded-[26px] z-0 ${className}`}
        >
          <svg
            viewBox="0 0 268 780"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="absolute inset-0 w-full h-full transition-opacity duration-300"
            style={{ opacity: 0.13 * dimFactor }}
          >
            {/* Upper-right astrolabe quadrant */}
            <g transform="translate(248 24)">
              <circle r="108" stroke={inkStroke} strokeWidth="0.75" />
              <circle r="84" stroke={inkStroke} strokeWidth="0.5" strokeDasharray="3 6" />
              <circle r="54" stroke={inkStroke} strokeWidth="0.6" />
              <line x1="-116" y1="0" x2="0" y2="0" stroke={inkStroke} strokeWidth="0.5" />
              <line x1="0" y1="0" x2="0" y2="116" stroke={inkStroke} strokeWidth="0.5" />
              <line x1="-82" y1="82" x2="0" y2="0" stroke={inkStroke} strokeWidth="0.45" />
            </g>

            {/* Subtle golden-ratio vertical calibration along right edge */}
            <line x1="252" y1="150" x2="252" y2="730" stroke={inkStroke} strokeWidth="0.55" strokeDasharray="2 8" />
          </svg>
        </div>
      );

    /* ------------------------------------------------------------------------
       6. BOTTOM FLOATING DOCK: Hairline burnished-bronze top rim sheen
       ------------------------------------------------------------------------ */
    case 'dock-mist':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[inherit] z-[15] ${className}`}
        >
          <div
            className="absolute inset-x-10 top-0 h-[1px]"
            style={{
              opacity: 0.42 * dimFactor,
              background:
                'linear-gradient(90deg, transparent 0%, rgba(201,162,94,0.34) 30%, rgba(234,213,167,0.52) 50%, rgba(201,162,94,0.34) 70%, transparent 100%)',
            }}
          />
        </div>
      );

    default:
      return null;
  }
};
