import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { KeyRound, X } from 'lucide-react';
import { jungleAudioEngine } from '../lib/jungleAudioEngine';
import {
  SANCTUARY_THEMES,
  SanctuaryThemeConfig,
  SanctuaryThemeId,
  useSanctuaryEdgeFlare,
  useSanctuaryOverlayOpen,
  useSanctuaryTheme,
} from '../lib/sanctuaryThemes';
import {
  getCachedLocalWeather,
  LocalWeatherData,
  subscribeLocalWeather,
} from '../lib/weatherService';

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

// Deterministic particle tables (zero Math.random during render; strictly GPU transform/opacity)
const EMBER_MOTES = [
  { left: '8%', size: 4, delay: '0s', dur: '11s' },
  { left: '19%', size: 3, delay: '2.4s', dur: '13s' },
  { left: '31%', size: 5, delay: '5.1s', dur: '12s' },
  { left: '47%', size: 3, delay: '1.3s', dur: '15s' },
  { left: '62%', size: 4, delay: '4.2s', dur: '11.5s' },
  { left: '74%', size: 3, delay: '6.8s', dur: '14s' },
  { left: '86%', size: 5, delay: '3.0s', dur: '12.5s' },
  { left: '93%', size: 3, delay: '7.5s', dur: '13.5s' },
];

const DUST_MOTES = [
  { left: '11%', top: '22%', size: 3, delay: '0s', dur: '16s' },
  { left: '24%', top: '64%', size: 2.5, delay: '3.2s', dur: '19s' },
  { left: '38%', top: '36%', size: 3.5, delay: '1.8s', dur: '17s' },
  { left: '53%', top: '76%', size: 2.5, delay: '5.4s', dur: '21s' },
  { left: '67%', top: '28%', size: 3, delay: '2.6s', dur: '18s' },
  { left: '79%', top: '58%', size: 4, delay: '6.1s', dur: '20s' },
  { left: '88%', top: '19%', size: 2.5, delay: '4.0s', dur: '16.5s' },
  { left: '16%', top: '82%', size: 3, delay: '7.3s', dur: '22s' },
];

const SNOW_FLAKES = [
  { left: '5%', size: 3, delay: '0s', dur: '14s' },
  { left: '14%', size: 2.5, delay: '2.2s', dur: '17s' },
  { left: '23%', size: 3.5, delay: '4.8s', dur: '15s' },
  { left: '34%', size: 2.5, delay: '1.1s', dur: '18s' },
  { left: '44%', size: 3, delay: '6.4s', dur: '16s' },
  { left: '56%', size: 2.5, delay: '3.5s', dur: '19s' },
  { left: '65%', size: 3.5, delay: '0.8s', dur: '15.5s' },
  { left: '76%', size: 2.5, delay: '5.2s', dur: '17.5s' },
  { left: '84%', size: 3, delay: '2.9s', dur: '14.5s' },
  { left: '92%', size: 2.5, delay: '7.1s', dur: '16.5s' },
];

const RAIN_STREAKS = [
  { left: '7%', delay: '0s', dur: '2.4s', height: 42 },
  { left: '16%', delay: '0.6s', dur: '2.1s', height: 36 },
  { left: '26%', delay: '1.3s', dur: '2.6s', height: 48 },
  { left: '37%', delay: '0.3s', dur: '2.2s', height: 40 },
  { left: '49%', delay: '1.1s', dur: '2.5s', height: 44 },
  { left: '61%', delay: '0.8s', dur: '2.3s', height: 38 },
  { left: '72%', delay: '1.7s', dur: '2.4s', height: 46 },
  { left: '83%', delay: '0.4s', dur: '2.1s', height: 38 },
  { left: '91%', delay: '1.4s', dur: '2.6s', height: 44 },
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
  | 'center-frame'
  | 'bottom-canvas'
  | 'dock-mist';

interface ThemeAtmosphereLayerProps {
  slot: AtmosphereSlot;
  /** Optional explicit theme override; defaults to active/preview Sanctuary Theme store */
  themeId?: SanctuaryThemeId;
  className?: string;
}

const ThemeAmbientMotionBackdrop: React.FC<{
  theme: SanctuaryThemeConfig;
  dimFactor: number;
}> = ({ theme, dimFactor }) => {
  switch (theme.ambientMotion) {
    case 'orbit_gold':
      return (
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-500"
          style={{ opacity: 0.45 * dimFactor }}
        >
          {/* Slow celestial atom / orbital rings behind chambers */}
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="absolute inset-0 w-full h-full"
          >
            <g className="theme-orbit-slow" style={{ transformOrigin: '600px 400px' }}>
              <ellipse
                cx="600"
                cy="400"
                rx="430"
                ry="165"
                transform="rotate(-18 600 400)"
                stroke={theme.ledHex}
                strokeWidth="0.7"
                strokeOpacity="0.26"
                strokeDasharray="6 10"
              />
              <circle cx="195" cy="268" r="2.6" fill={theme.ledSecondaryHex} fillOpacity="0.55" />
            </g>
            <g className="theme-orbit-reverse" style={{ transformOrigin: '600px 400px' }}>
              <ellipse
                cx="600"
                cy="400"
                rx="380"
                ry="145"
                transform="rotate(24 600 400)"
                stroke={theme.ledSecondaryHex}
                strokeWidth="0.65"
                strokeOpacity="0.22"
              />
              <circle cx="942" cy="542" r="2.4" fill={theme.ledHex} fillOpacity="0.55" />
            </g>
          </svg>
          <div
            className="absolute inset-0 theme-ambient-breathe"
            style={{
              background:
                'radial-gradient(ellipse 52% 40% at 50% 100%, rgba(212, 175, 106, 0.14) 0%, transparent 72%)',
            }}
          />
        </div>
      );

    case 'ember_drift':
    case 'stitch_sparks':
      return (
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-500"
          style={{ opacity: 0.65 * dimFactor }}
        >
          <div
            className="absolute inset-0 theme-ambient-breathe"
            style={{
              background: `radial-gradient(ellipse 64% 36% at 50% 102%, ${theme.ledGlowRgba} 0%, transparent 72%)`,
              opacity: 0.32,
            }}
          />
          {EMBER_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="absolute bottom-[-12px] rounded-full theme-ember-rise"
              style={{
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                background: idx % 2 === 0 ? theme.ledHex : theme.ledSecondaryHex,
                boxShadow: `0 0 10px ${theme.ledGlowRgba}`,
                animationDelay: m.delay,
                animationDuration: m.dur,
              }}
            />
          ))}
        </div>
      );

    case 'crt_scan':
      return (
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-500"
          style={{ opacity: 0.55 * dimFactor }}
        >
          {/* Faint static CRT horizontal line texture */}
          <div
            className="absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(220,248,232,0.14) 0px, rgba(220,248,232,0.14) 1px, transparent 1px, transparent 4px)',
            }}
          />
          {/* Slow phosphor scanline drift */}
          <div
            className="absolute inset-x-0 top-0 h-28 theme-scan-sweep"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(74, 222, 128, 0.10) 48%, rgba(125, 211, 252, 0.14) 52%, transparent 100%)',
            }}
          />
        </div>
      );

    case 'dust_motes':
      return (
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-500"
          style={{ opacity: 0.65 * dimFactor }}
        >
          {DUST_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="absolute rounded-full theme-dust-drift"
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                background: theme.ledSecondaryHex,
                boxShadow: `0 0 8px ${theme.ledGlowRgba}`,
                animationDelay: m.delay,
                animationDuration: m.dur,
              }}
            />
          ))}
        </div>
      );

    case 'cipher_rings':
      return (
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-500"
          style={{ opacity: 0.36 * dimFactor }}
        >
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="absolute inset-0 w-full h-full"
          >
            <g className="theme-orbit-slow" style={{ transformOrigin: '600px 400px' }}>
              <circle
                cx="600"
                cy="400"
                r="310"
                stroke={theme.ledHex}
                strokeWidth="0.9"
                strokeDasharray="10 14 2 14"
                strokeOpacity="0.4"
              />
            </g>
            <g className="theme-orbit-reverse" style={{ transformOrigin: '600px 400px' }}>
              <circle
                cx="600"
                cy="400"
                r="245"
                stroke={theme.ledSecondaryHex}
                strokeWidth="0.8"
                strokeDasharray="4 10"
                strokeOpacity="0.34"
              />
            </g>
          </svg>
        </div>
      );

    case 'water_ripples':
      return (
        <div
          className="absolute inset-0 overflow-hidden flex items-center justify-center transition-opacity duration-500"
          style={{ opacity: 0.38 * dimFactor }}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="absolute w-[340px] h-[340px] rounded-full theme-ripple-pulse"
              style={{
                border: `1px solid ${theme.ledHex}`,
                animationDelay: `${i * 3.2}s`,
              }}
            />
          ))}
        </div>
      );

    case 'crimson_halo':
      return (
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-500"
          style={{ opacity: 0.52 * dimFactor }}
        >
          <div
            className="absolute inset-0 theme-ambient-breathe"
            style={{
              background:
                'radial-gradient(ellipse 62% 46% at 18% 18%, rgba(225, 29, 72, 0.22) 0%, transparent 65%), radial-gradient(ellipse 56% 42% at 84% 86%, rgba(244, 162, 97, 0.14) 0%, transparent 65%)',
            }}
          />
          {EMBER_MOTES.slice(0, 5).map((m, idx) => (
            <span
              key={idx}
              className="absolute bottom-[-10px] rounded-full theme-ember-rise"
              style={{
                left: m.left,
                width: '3px',
                height: '3px',
                background: idx % 2 === 0 ? '#E11D48' : '#F4A261',
                boxShadow: '0 0 8px rgba(225, 29, 72, 0.65)',
                animationDelay: m.delay,
                animationDuration: m.dur,
              }}
            />
          ))}
        </div>
      );

    case 'ground_fog':
    case 'lunar_sweep':
    default:
      return (
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-500"
          style={{ opacity: 0.45 * dimFactor }}
        >
          <div
            className="absolute inset-y-0 -left-1/4 w-[150%] theme-fog-slide"
            style={{
              background: `radial-gradient(ellipse 46% 36% at 32% 86%, ${theme.fogColorA} 0%, transparent 72%), radial-gradient(ellipse 44% 32% at 72% 24%, ${theme.fogColorB} 0%, transparent 70%)`,
            }}
          />
        </div>
      );
  }
};

const ContextualWeatherOverlay: React.FC<{
  weather: LocalWeatherData | null;
  dimFactor: number;
}> = ({ weather, dimFactor }) => {
  if (!weather) return null;

  const isSnowyCold =
    weather.mood === 'snow' || (typeof weather.tempC === 'number' && weather.tempC <= 2 && weather.mood !== 'clear');
  const isWet = weather.mood === 'rain' || weather.mood === 'storm';

  if (!isSnowyCold && !isWet) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700"
      style={{ opacity: 0.85 * dimFactor }}
    >
      {isSnowyCold &&
        SNOW_FLAKES.map((flake, idx) => (
          <span
            key={`snow-${idx}`}
            className="absolute top-[-10px] rounded-full bg-white/75 theme-snow-fall"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              boxShadow: '0 0 6px rgba(224, 242, 254, 0.55)',
              animationDelay: flake.delay,
              animationDuration: flake.dur,
            }}
          />
        ))}
      {isWet &&
        RAIN_STREAKS.map((drop, idx) => (
          <span
            key={`rain-${idx}`}
            className="absolute top-[-56px] w-[1px] rounded-full theme-rain-fall"
            style={{
              left: drop.left,
              height: `${drop.height}px`,
              background:
                'linear-gradient(180deg, transparent 0%, rgba(186, 230, 253, 0.45) 75%, rgba(224, 242, 254, 0.7) 100%)',
              animationDelay: drop.delay,
              animationDuration: drop.dur,
            }}
          />
        ))}
    </div>
  );
};

/**
 * Leonardo da Vinci / Renaissance Codex Fine-Line Atmosphere Layer
 * + Reactive Theme Ambient Motion, Contextual Local Weather Overlays,
 * and Razor-Sharp 1-2px LED Frame Micro-Accents.
 */
export const ThemeAtmosphereLayer: React.FC<ThemeAtmosphereLayerProps> = ({
  slot,
  themeId: explicitThemeId,
  className = '',
}) => {
  const { effectiveThemeId } = useSanctuaryTheme();
  const overlayOpen = useSanctuaryOverlayOpen();
  const { flaring } = useSanctuaryEdgeFlare(760);
  const activeId = explicitThemeId || effectiveThemeId;
  const theme = SANCTUARY_THEMES[activeId] || SANCTUARY_THEMES.obsidian_blood;
  const [foundRunes, setFoundRunes] = useState<string[]>(() => readFoundRunes());
  const [activeClue, setActiveClue] = useState<EnigmaRuneClue | null>(null);
  const [weather, setWeather] = useState<LocalWeatherData | null>(() => getCachedLocalWeather());

  useEffect(() => {
    if (slot !== 'bottom-canvas') return;
    return subscribeLocalWeather(setWeather);
  }, [slot]);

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

  const dimFactor = overlayOpen ? 0.35 : 1;
  const inkStroke = theme.ledHex || '#C9A25E';
  const ledStripHorizontal = `linear-gradient(90deg, transparent 0%, ${theme.ledHex}55 20%, ${theme.ledSecondaryHex} 50%, ${theme.ledHex}55 80%, transparent 100%)`;
  const ledStripVertical = `linear-gradient(180deg, transparent 0%, ${theme.ledHex}66 24%, ${theme.ledSecondaryHex} 52%, ${theme.ledHex}66 78%, transparent 100%)`;

  switch (slot) {
    /* ------------------------------------------------------------------------
       1. FULL-VIEWPORT CODEX BACKDROP + THEME AMBIENT MOTION + MATCHING WEATHER
       ------------------------------------------------------------------------ */
    case 'bottom-canvas':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none fixed inset-0 overflow-hidden z-[1] ${className}`}
        >
          {/* Theme ambient color wash */}
          {theme.ambientOverlay && (
            <div
              className="absolute inset-0 transition-opacity duration-500"
              style={{
                background: theme.ambientOverlay,
                opacity: 0.85 * dimFactor,
              }}
            />
          )}

          {/* Per-theme subtle GPU-composited ambient motion */}
          <ThemeAmbientMotionBackdrop theme={theme} dimFactor={dimFactor} />

          {/* Contextual weather overlay ONLY when local weather is cold/snowy or wet */}
          <ContextualWeatherOverlay weather={weather} dimFactor={dimFactor} />

          {/* Faint Vitruvian & Astrolabe Drafting Watermark tinted to theme LED ink */}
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

            <line x1="0" y1="450" x2="1440" y2="450" stroke={inkStroke} strokeWidth="0.6" strokeDasharray="3 8" />
            <line x1="720" y1="0" x2="720" y2="900" stroke={inkStroke} strokeWidth="0.6" strokeDasharray="3 8" />

            <g transform="translate(120 820)">
              <circle r="290" stroke={inkStroke} strokeWidth="0.9" />
              <circle r="264" stroke={inkStroke} strokeWidth="0.5" strokeDasharray="4 6" />
              <circle r="196" stroke={inkStroke} strokeWidth="0.65" />
              <path d="M-290 0 H290 M0 -290 V290 M-205 -205 L205 205 M-205 205 L205 -205" stroke={inkStroke} strokeWidth="0.5" />
              <path d="M-264 -92 A280 280 0 0 1 92 -264" stroke={inkStroke} strokeWidth="1" />
            </g>

            <g transform="translate(1310 150)">
              <circle r="240" stroke={inkStroke} strokeWidth="0.9" />
              <rect x="-184" y="-184" width="368" height="368" stroke={inkStroke} strokeWidth="0.65" />
              <circle r="184" stroke={inkStroke} strokeWidth="0.5" strokeDasharray="2 5" />
              <circle r="114" fill="url(#codex-hatch)" fillOpacity="0.35" stroke={inkStroke} strokeWidth="0.55" />
              <line x1="-240" y1="0" x2="240" y2="0" stroke={inkStroke} strokeWidth="0.55" />
              <line x1="0" y1="-240" x2="0" y2="240" stroke={inkStroke} strokeWidth="0.55" />
            </g>

            <path
              d="M 180 760 C 460 660, 880 340, 1260 190"
              stroke={inkStroke}
              strokeWidth="0.7"
              strokeDasharray="6 9"
            />
          </svg>

          {/* Warm chiaroscuro corner vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 75% at 50% 48%, transparent 45%, rgba(10, 8, 6, 0.56) 100%)',
            }}
          />

          {/* Preserve optional Enigma Room hidden folio runes if user enables Escape Room theme */}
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
       2. TOP BAR: Razor-sharp 1.5px theme LED rim along top & bottom edges
       ------------------------------------------------------------------------ */
    case 'top-bar':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[24px] z-0 ${className}`}
        >
          <div
            className={`absolute inset-x-5 top-0 h-[1.5px] transition-opacity duration-300 ${
              flaring ? 'theme-led-flare' : ''
            }`}
            style={{
              opacity: flaring ? 0.96 : 0.44 * dimFactor,
              background: ledStripHorizontal,
              boxShadow: flaring ? `0 0 12px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
          <div
            className="absolute inset-x-6 bottom-0 h-[1px] transition-opacity duration-300"
            style={{
              opacity: flaring ? 0.88 : 0.42 * dimFactor,
              background: ledStripHorizontal,
              boxShadow: flaring ? `0 0 10px ${theme.ledGlowRgba}` : 'none',
            }}
          />
        </div>
      );

    /* ------------------------------------------------------------------------
       3. CENTER CHAMBER SHELL: Subtle top 1.5px LED micro-accent that flares on answer/reveal
       ------------------------------------------------------------------------ */
    case 'center-frame':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[inherit] z-[25] ${className}`}
        >
          <div
            className={`absolute inset-x-8 top-0 h-[1.5px] transition-opacity duration-300 ${
              flaring ? 'theme-led-flare' : ''
            }`}
            style={{
              opacity: flaring ? 0.98 : 0.36 * dimFactor,
              background: ledStripHorizontal,
              boxShadow: flaring ? `0 0 14px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
          <div
            className="absolute inset-x-12 bottom-0 h-[1px] transition-opacity duration-300"
            style={{
              opacity: flaring ? 0.65 : 0.2 * dimFactor,
              background: ledStripHorizontal,
            }}
          />
        </div>
      );

    /* ------------------------------------------------------------------------
       4. HERO BANNER: Delicate Renaissance astrolabe & golden-ratio sketch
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
       5. LEFT CHAMBERS SIDEBAR: Celestial meridian + razor-sharp outer LED edge
       ------------------------------------------------------------------------ */
    case 'left-rail':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none hidden lg:block absolute inset-0 overflow-hidden rounded-[26px] z-0 ${className}`}
        >
          <div
            className={`absolute left-0 inset-y-8 w-[1.5px] transition-opacity duration-300 ${
              flaring ? 'theme-led-flare' : ''
            }`}
            style={{
              opacity: flaring ? 0.95 : 0.42 * dimFactor,
              background: ledStripVertical,
              boxShadow: flaring ? `0 0 12px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
          <svg
            viewBox="0 0 236 760"
            preserveAspectRatio="xMidYMax slice"
            fill="none"
            className="absolute inset-0 w-full h-full transition-opacity duration-300"
            style={{ opacity: 0.16 * dimFactor }}
          >
            <line x1="18" y1="28" x2="18" y2="732" stroke={inkStroke} strokeWidth="0.65" />
            <line x1="22" y1="56" x2="22" y2="704" stroke={inkStroke} strokeWidth="0.4" strokeDasharray="2 7" />

            {[88, 148, 208, 268, 328, 388, 448, 508, 568, 628].map((y) => (
              <g key={y}>
                <line x1="14" y1={y} x2="24" y2={y} stroke={inkStroke} strokeWidth="0.6" />
                <circle cx="18" cy={y} r="1.2" fill={inkStroke} fillOpacity="0.65" />
              </g>
            ))}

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
       6. RIGHT SIDEBAR RAIL: Astrolabe quadrant + razor-sharp outer right LED edge
       ------------------------------------------------------------------------ */
    case 'right-rail':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none hidden xl:block absolute inset-0 overflow-hidden rounded-[26px] z-0 ${className}`}
        >
          <div
            className={`absolute right-0 inset-y-8 w-[1.5px] transition-opacity duration-300 ${
              flaring ? 'theme-led-flare' : ''
            }`}
            style={{
              opacity: flaring ? 0.95 : 0.42 * dimFactor,
              background: ledStripVertical,
              boxShadow: flaring ? `0 0 12px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
          <svg
            viewBox="0 0 268 780"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="absolute inset-0 w-full h-full transition-opacity duration-300"
            style={{ opacity: 0.13 * dimFactor }}
          >
            <g transform="translate(248 24)">
              <circle r="108" stroke={inkStroke} strokeWidth="0.75" />
              <circle r="84" stroke={inkStroke} strokeWidth="0.5" strokeDasharray="3 6" />
              <circle r="54" stroke={inkStroke} strokeWidth="0.6" />
              <line x1="-116" y1="0" x2="0" y2="0" stroke={inkStroke} strokeWidth="0.5" />
              <line x1="0" y1="0" x2="0" y2="116" stroke={inkStroke} strokeWidth="0.5" />
              <line x1="-82" y1="82" x2="0" y2="0" stroke={inkStroke} strokeWidth="0.45" />
            </g>
            <line x1="252" y1="150" x2="252" y2="730" stroke={inkStroke} strokeWidth="0.55" strokeDasharray="2 8" />
          </svg>
        </div>
      );

    /* ------------------------------------------------------------------------
       7. BOTTOM FLOATING DOCK: Razor-sharp theme LED top rim
       ------------------------------------------------------------------------ */
    case 'dock-mist':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[inherit] z-[15] ${className}`}
        >
          <div
            className={`absolute inset-x-10 top-0 h-[1.5px] transition-opacity duration-300 ${
              flaring ? 'theme-led-flare' : ''
            }`}
            style={{
              opacity: flaring ? 0.95 : 0.46 * dimFactor,
              background: ledStripHorizontal,
              boxShadow: flaring ? `0 0 12px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
        </div>
      );

    default:
      return null;
  }
};
