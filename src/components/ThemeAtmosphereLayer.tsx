import React, { useEffect, useState } from 'react';
import {
  DEFAULT_SANCTUARY_THEME_ID,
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

export type AtmosphereSlot =
  | 'bottom-canvas'
  | 'top-bar'
  | 'hero-banner'
  | 'left-rail'
  | 'right-rail'
  | 'dock-mist'
  | 'center-frame';

interface ThemeAtmosphereLayerProps {
  slot: AtmosphereSlot;
  themeId?: SanctuaryThemeId;
  className?: string;
}

/* ============================================================================
   1. OLIVE DOVE — High-Detail White Dove Carrying Olive Branch + Drifting Petals
   ============================================================================ */
const OliveDoveArtwork: React.FC<{ className?: string; flip?: boolean }> = ({
  className = '',
  flip = false,
}) => (
  <svg
    viewBox="0 0 220 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="od-wing-grad" x1="20" y1="10" x2="155" y2="110" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="68%" stopColor="#F8F3F1" />
        <stop offset="100%" stopColor="#F1DDE4" />
      </linearGradient>
      <linearGradient id="od-body-grad" x1="70" y1="45" x2="175" y2="115" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="72%" stopColor="#FAF5F4" />
        <stop offset="100%" stopColor="#EBD8DF" />
      </linearGradient>
    </defs>

    {/* Soft rear wing */}
    <path
      d="M114 58C104 34 86 18 61 12C68 27 72 40 72 52C59 42 46 37 32 36C46 53 64 67 86 73Z"
      fill="#F4EAEE"
      stroke="#E6B2C7"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />

    {/* Graceful fan tail feathers */}
    <path
      d="M84 94C64 98 43 108 26 122C41 124 58 121 76 113C66 121 55 128 45 133C64 132 82 124 98 109Z"
      fill="url(#od-body-grad)"
      stroke="#E4B0C5"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path d="M90 100C69 109 54 118 42 126" stroke="#E4B0C5" strokeWidth="0.7" strokeOpacity="0.6" />
    <path d="M94 104C76 115 64 123 55 129" stroke="#E4B0C5" strokeWidth="0.7" strokeOpacity="0.55" />

    {/* Swept dove torso, breast, neck & delicate head */}
    <path
      d="M80 92C89 72 110 60 132 58C144 57 151 50 158 46C165 42 174 44 176 51C177 56 174 60 169 62C164 64 162 72 156 83C147 98 128 108 108 108C96 108 86 103 80 92Z"
      fill="url(#od-body-grad)"
      stroke="#DF9DB8"
      strokeWidth="1.25"
      strokeLinejoin="round"
    />

    {/* Upper primary sweeping wing with individual feather scallops */}
    <path
      d="M126 69C120 42 103 18 76 6C82 22 83 34 79 44C66 31 50 22 33 17C42 32 49 44 51 54C38 48 25 45 14 45C27 60 44 72 64 78C56 79 48 80 41 82C59 88 80 90 102 84C112 81 121 76 126 69Z"
      fill="url(#od-wing-grad)"
      stroke="#DF9DB8"
      strokeWidth="1.25"
      strokeLinejoin="round"
    />
    {/* Fine engraved wing feather lines */}
    <path d="M114 68C96 47 76 31 55 24" stroke="#E4B0C5" strokeWidth="0.75" strokeOpacity="0.6" />
    <path d="M108 72C86 58 62 49 38 47" stroke="#E4B0C5" strokeWidth="0.75" strokeOpacity="0.55" />
    <path d="M102 77C84 72 66 70 48 72" stroke="#E4B0C5" strokeWidth="0.7" strokeOpacity="0.5" />

    {/* Delicate blush-rose beak */}
    <path d="M174 52L187 55.5L173.5 58.2Z" fill="#E89CB8" stroke="#CF7C9C" strokeWidth="0.85" />
    {/* Soft charcoal eye with crisp porcelain catchlight */}
    <circle cx="166.5" cy="51.2" r="2.1" fill="#231F20" />
    <circle cx="167.2" cy="50.5" r="0.65" fill="#FFFFFF" />

    {/* Olive branch carried gracefully in beak */}
    <g>
      <path
        d="M180 56C191 61 201 70 212 82"
        stroke="#5E794E"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M188 61C185 69 180 74 174 78"
        stroke="#5E794E"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <ellipse cx="187" cy="55" rx="5.2" ry="2.2" transform="rotate(-24 187 55)" fill="#7A9A68" stroke="#536E45" strokeWidth="0.7" />
      <ellipse cx="195" cy="61" rx="5.4" ry="2.2" transform="rotate(-12 195 61)" fill="#89A875" stroke="#536E45" strokeWidth="0.7" />
      <ellipse cx="201" cy="70" rx="5.5" ry="2.3" transform="rotate(14 201 70)" fill="#749462" stroke="#536E45" strokeWidth="0.7" />
      <ellipse cx="184" cy="71" rx="5" ry="2.1" transform="rotate(-55 184 71)" fill="#89A875" stroke="#536E45" strokeWidth="0.7" />
      <ellipse cx="194" cy="75" rx="4.8" ry="2" transform="rotate(52 194 75)" fill="#6D8B5B" stroke="#536E45" strokeWidth="0.7" />
      <ellipse cx="209" cy="80" rx="4.6" ry="1.9" transform="rotate(34 209 80)" fill="#7E9E6B" stroke="#536E45" strokeWidth="0.7" />
      {/* Tiny olive berry */}
      <circle cx="190.5" cy="65.5" r="2.1" fill="#5D744E" />
      <circle cx="189.9" cy="64.8" r="0.6" fill="#B5C9A8" />
    </g>
  </svg>
);

/* ============================================================================
   2. MOSS & TIMBER — Detailed Pressed Botanical Fern Silhouette
   ============================================================================ */
const PressedFernArtwork: React.FC<{ className?: string; flip?: boolean }> = ({
  className = '',
  flip = false,
}) => (
  <svg
    viewBox="0 0 180 340"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    <path
      d="M84 334C80 264 78 190 92 108C99 68 108 38 118 14"
      stroke="#C4B08A"
      strokeWidth="2.1"
      strokeOpacity="0.58"
      strokeLinecap="round"
    />
    {[
      { y: 292, x: 81, len: 52, ang: -24, w: 9 },
      { y: 260, x: 80, len: 60, ang: -22, w: 10 },
      { y: 228, x: 80, len: 64, ang: -20, w: 10 },
      { y: 196, x: 82, len: 62, ang: -19, w: 9.5 },
      { y: 164, x: 85, len: 56, ang: -18, w: 8.8 },
      { y: 132, x: 89, len: 48, ang: -16, w: 8 },
      { y: 100, x: 94, len: 39, ang: -14, w: 7 },
      { y: 72, x: 100, len: 30, ang: -12, w: 6 },
      { y: 46, x: 107, len: 21, ang: -10, w: 5 },
    ].map((pin, idx) => (
      <g key={idx}>
        {/* Left leaflet */}
        <path
          d={`M${pin.x} ${pin.y} Q${pin.x - pin.len * 0.5} ${pin.y - pin.w * 1.4} ${pin.x - pin.len} ${pin.y + pin.ang * 0.55} Q${pin.x - pin.len * 0.45} ${pin.y + pin.w * 0.85} ${pin.x} ${pin.y + 3} Z`}
          fill="#2D5742"
          fillOpacity="0.62"
          stroke="#C4B08A"
          strokeWidth="0.7"
          strokeOpacity="0.45"
        />
        {/* Right leaflet */}
        <path
          d={`M${pin.x} ${pin.y - 6} Q${pin.x + pin.len * 0.52} ${pin.y - pin.w * 1.8} ${pin.x + pin.len} ${pin.y + pin.ang * 0.65 - 6} Q${pin.x + pin.len * 0.46} ${pin.y + pin.w * 0.5} ${pin.x} ${pin.y - 3} Z`}
          fill="#244836"
          fillOpacity="0.66"
          stroke="#C4B08A"
          strokeWidth="0.7"
          strokeOpacity="0.42"
        />
      </g>
    ))}
    <circle cx="118" cy="14" r="3.5" fill="#C4B08A" fillOpacity="0.48" />
  </svg>
);

/* ============================================================================
   3. OSSUARY CANDLELIGHT — Intricate Geometric Spiderwebs, Skulls & Candles
   ============================================================================ */
const CornerSpiderweb: React.FC<{ className?: string; flip?: boolean }> = ({
  className = '',
  flip = false,
}) => {
  const spokes = [0, 15, 30, 46, 62, 76, 90];
  const rings = [28, 56, 86, 118, 152, 188];
  const pt = (r: number, deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return [Math.cos(rad) * r, Math.sin(rad) * r];
  };
  return (
    <svg
      viewBox="0 0 210 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      {spokes.map((deg) => {
        const [x, y] = pt(204, deg);
        return (
          <line
            key={deg}
            x1="0"
            y1="0"
            x2={x.toFixed(1)}
            y2={y.toFixed(1)}
            stroke="#E8DEC8"
            strokeWidth="0.75"
            strokeOpacity="0.46"
          />
        );
      })}
      {rings.map((r, rIdx) => {
        let d = '';
        for (let i = 0; i < spokes.length - 1; i++) {
          const [x1, y1] = pt(r, spokes[i]);
          const [x2, y2] = pt(r, spokes[i + 1]);
          const [cx, cy] = pt(r * 0.87, (spokes[i] + spokes[i + 1]) / 2);
          if (i === 0) d += `M ${x1.toFixed(1)} ${y1.toFixed(1)}`;
          d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        }
        return (
          <path
            key={r}
            d={d}
            stroke="#E8DEC8"
            strokeWidth={rIdx % 2 === 0 ? '0.68' : '0.48'}
            strokeOpacity={0.44 - rIdx * 0.04}
          />
        );
      })}
      {/* Subtle hanging silk thread + tiny geometric spider silhouette */}
      <line x1="112" y1="90" x2="112" y2="152" stroke="#E8DEC8" strokeWidth="0.55" strokeOpacity="0.38" />
      <g transform="translate(112, 154)" opacity="0.65">
        <ellipse cx="0" cy="3.5" rx="3.4" ry="4.2" fill="#E8DEC8" />
        <circle cx="0" cy="-2" r="2.1" fill="#E8DEC8" />
        <path
          d="M-2 -1.5 L-7 -5 M-2.5 0 L-8 0 M-2.5 2 L-8 5 M-2 4 L-6 9 M2 -1.5 L7 -5 M2.5 0 L8 0 M2.5 2 L8 5 M2 4 L6 9"
          stroke="#E8DEC8"
          strokeWidth="0.7"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

const AnatomicalOssuaryCorner: React.FC<{ className?: string; flip?: boolean }> = ({
  className = '',
  flip = false,
}) => (
  <svg
    viewBox="0 0 210 250"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="oss-bone" x1="20" y1="30" x2="140" y2="230" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EFE5D0" />
        <stop offset="62%" stopColor="#CFC1A6" />
        <stop offset="100%" stopColor="#7C6D58" />
      </linearGradient>
      <linearGradient id="oss-wax" x1="130" y1="70" x2="175" y2="245" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F0E3C8" />
        <stop offset="55%" stopColor="#CEBC9A" />
        <stop offset="100%" stopColor="#857053" />
      </linearGradient>
      <radialGradient id="oss-flame-halo" cx="152" cy="56" r="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5BA5C" stopOpacity="0.62" />
        <stop offset="48%" stopColor="#D49B4B" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#D49B4B" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Warm candle ambient light pool */}
    <circle cx="152" cy="58" r="56" fill="url(#oss-flame-halo)" className="ossuary-halo-pulse" />

    {/* Tall dripping pillar candle */}
    <g>
      <rect x="136" y="74" width="32" height="170" rx="4" fill="url(#oss-wax)" stroke="#756147" strokeWidth="0.9" />
      {/* Wax rim & molten drips */}
      <ellipse cx="152" cy="74" rx="16" ry="4.5" fill="#F8EFDC" />
      <path
        d="M137 76 Q139 102 141 114 Q143 118 144 102 L144 76 Z M149 77 Q151 96 153 108 Q155 111 156 94 L156 77 Z M161 76 Q162 118 164 134 Q166 138 167 110 L167 76 Z"
        fill="#F4E7CC"
        opacity="0.9"
      />
      {/* Wick */}
      <path d="M152 73 Q153 67 151.5 63" stroke="#1E1612" strokeWidth="1.7" strokeLinecap="round" />
      {/* Animated flickering candle flame */}
      <g className="ossuary-flame-flicker" style={{ transformOrigin: '152px 64px' }}>
        <path
          d="M152 34 C159 46 161 55 159 61 C157.5 65 146.5 65 145 61 C143 55 145 46 152 34 Z"
          fill="#E89A32"
        />
        <path
          d="M152 43 C156 50 156.8 55.5 155.5 59.5 C154.5 62 149.5 62 148.5 59.5 C147.2 55.5 148 50 152 43 Z"
          fill="#FFE9A3"
        />
        <ellipse cx="152" cy="59.5" rx="2.2" ry="3.2" fill="#FFFFFF" opacity="0.9" />
      </g>
      {/* Rising smoke wisps */}
      <path
        d="M152 30 Q146 21 153 12 Q158 5 150 0"
        stroke="#E8DEC8"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
        className="ossuary-smoke-rise"
      />
    </g>

    {/* Secondary shorter taper candle */}
    <g>
      <rect x="174" y="138" width="22" height="106" rx="3" fill="url(#oss-wax)" stroke="#756147" strokeWidth="0.85" />
      <ellipse cx="185" cy="138" rx="11" ry="3.2" fill="#F8EFDC" />
      <path d="M178 140 Q180 158 182 164 Q183 166 184 140 Z" fill="#F4E7CC" opacity="0.85" />
      <line x1="185" y1="137" x2="185" y2="129" stroke="#1E1612" strokeWidth="1.4" strokeLinecap="round" />
      <g className="ossuary-flame-flicker-delayed" style={{ transformOrigin: '185px 129px' }}>
        <path
          d="M185 107 C190 116 191.5 123 190 127 C189 130 181 130 180 127 C178.5 123 180 116 185 107 Z"
          fill="#E89A32"
        />
        <path
          d="M185 114 C188 120 188.5 124 187.5 126.5 C186.5 128 183.5 128 182.5 126.5 C181.5 124 182 120 185 114 Z"
          fill="#FFE9A3"
        />
      </g>
    </g>

    {/* Detailed hand-drawn-style anatomical ribcage arc peeking from lower margin */}
    <g stroke="#CFC1A6" strokeWidth="3.2" strokeLinecap="round" opacity="0.56">
      <path d="M8 242 C24 226 48 218 76 226" />
      <path d="M10 226 C26 210 52 204 82 212" />
      <path d="M14 210 C32 195 58 190 86 198" />
    </g>

    {/* Anatomical Bone-Ivory Skull */}
    <g transform="translate(8, 128)">
      {/* Cranium */}
      <path
        d="M52 8 C26 8 10 27 10 52 C10 68 17 80 26 87 L28 105 C28 110 32 114 37 114 H67 C72 114 76 110 76 105 L78 87 C87 80 94 68 94 52 C94 27 78 8 52 8 Z"
        fill="url(#oss-bone)"
        stroke="#5E5040"
        strokeWidth="1.2"
      />
      {/* Temporal shading & fine skull suture cracks */}
      <path d="M52 10 L50 22 L54 30 L51 39" stroke="#5E5040" strokeWidth="0.9" strokeOpacity="0.55" fill="none" />
      <path d="M26 30 Q34 24 44 26" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.35" fill="none" />
      {/* Zygomatic cheekbone contour */}
      <path d="M16 66 Q24 72 34 74 M88 66 Q80 72 70 74" stroke="#5E5040" strokeWidth="1" strokeOpacity="0.55" fill="none" />
      {/* Deep eye sockets */}
      <ellipse cx="35" cy="56" rx="12" ry="13.5" fill="#181210" stroke="#4D4032" strokeWidth="1.2" />
      <ellipse cx="69" cy="56" rx="12" ry="13.5" fill="#181210" stroke="#4D4032" strokeWidth="1.2" />
      {/* Warm candle glint reflected in sockets */}
      <ellipse cx="39" cy="52" rx="2.3" ry="3.1" fill="#D49B4B" fillOpacity="0.28" />
      <ellipse cx="73" cy="52" rx="2.3" ry="3.1" fill="#D49B4B" fillOpacity="0.28" />
      {/* Inverted-heart nasal cavity */}
      <path d="M52 62 L44.5 78 Q52 83 59.5 78 Z" fill="#181210" />
      <line x1="52" y1="65" x2="52" y2="79" stroke="#7A6B57" strokeWidth="0.9" />
      {/* Upper jaw & sculpted teeth */}
      <path d="M33 93 Q52 99 71 93" stroke="#3D3125" strokeWidth="1.2" fill="none" />
      {[37, 43, 49, 55, 61, 67].map((tx) => (
        <line key={tx} x1={tx} y1="90" x2={tx} y2="111" stroke="#3D3125" strokeWidth="1.15" />
      ))}
    </g>
  </svg>
);

/* ============================================================================
   4. PER-THEME GPU-COMPOSITED AMBIENT MOTION BACKDROP
   ============================================================================ */
const PETALS = [
  { left: '6%', delay: '0s', dur: '16s', size: 9, blush: true },
  { left: '16%', delay: '3.2s', dur: '19s', size: 7, blush: false },
  { left: '28%', delay: '6.5s', dur: '17s', size: 10, blush: true },
  { left: '44%', delay: '1.8s', dur: '21s', size: 8, blush: false },
  { left: '58%', delay: '5.1s', dur: '15.5s', size: 9, blush: true },
  { left: '72%', delay: '8.4s', dur: '18.5s', size: 7, blush: false },
  { left: '84%', delay: '2.7s', dur: '17.5s', size: 10, blush: true },
  { left: '93%', delay: '7.2s', dur: '20s', size: 8, blush: false },
];

const LEAVES = [
  { left: '9%', delay: '0s', dur: '19s', size: 11, color: '#6F9978' },
  { left: '22%', delay: '4.4s', dur: '22s', size: 9, color: '#C4B08A' },
  { left: '38%', delay: '8.1s', dur: '20s', size: 10, color: '#4B7A5C' },
  { left: '61%', delay: '2.6s', dur: '23s', size: 9, color: '#B69D74' },
  { left: '77%', delay: '6.2s', dur: '18.5s', size: 11, color: '#6F9978' },
  { left: '90%', delay: '9.8s', dur: '21s', size: 10, color: '#4B7A5C' },
];

const EMBERS = [
  { left: '8%', delay: '0s', dur: '12s', size: 2.5 },
  { left: '14%', delay: '3.6s', dur: '14s', size: 2 },
  { left: '86%', delay: '1.8s', dur: '13s', size: 2.5 },
  { left: '92%', delay: '5.2s', dur: '11.5s', size: 2 },
  { left: '4%', delay: '7.1s', dur: '15s', size: 1.8 },
  { left: '96%', delay: '8.8s', dur: '14.5s', size: 2.2 },
];

const ThemeAmbientMotionBackdrop: React.FC<{
  theme: SanctuaryThemeConfig;
  dimFactor: number;
}> = ({ theme, dimFactor }) => {
  switch (theme.ambientMotion) {
    case 'olive_petals':
      return (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{ opacity: dimFactor }}
        >
          {/* Subtle porcelain cotton paper grain */}
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                'radial-gradient(rgba(145, 118, 128, 0.14) 0.7px, transparent 0.7px)',
              backgroundSize: '18px 18px',
            }}
          />

          {/* Perched high-detail white dove carrying olive branch in top-right corner */}
          <div className="hidden sm:block absolute top-1 right-2 lg:right-5 w-[150px] lg:w-[196px] opacity-85 olive-dove-hover">
            <OliveDoveArtwork className="w-full h-auto drop-shadow-[0_6px_14px_rgba(220,160,185,0.28)]" />
          </div>

          {/* Second gliding white dove drifting softly along upper-left horizon */}
          <div className="hidden lg:block absolute top-12 left-4 w-[112px] opacity-65 olive-dove-glide">
            <OliveDoveArtwork flip className="w-full h-auto" />
          </div>

          {/* Delicate drifting blush-pink & ivory petals */}
          {PETALS.map((p, idx) => (
            <span
              key={idx}
              className="absolute -top-6 olive-petal-fall"
              style={{
                left: p.left,
                width: p.size,
                height: p.size * 0.65,
                borderRadius: '80% 10% 80% 10%',
                background: p.blush
                  ? 'linear-gradient(135deg, #FAD2E1 0%, #F2A7C3 100%)'
                  : 'linear-gradient(135deg, #FFFFFF 0%, #F2E8E5 100%)',
                boxShadow: p.blush ? '0 0 6px rgba(242,167,195,0.45)' : '0 0 4px rgba(180,150,160,0.25)',
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
            />
          ))}
        </div>
      );

    case 'sonar_ripples':
      return (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{ opacity: 0.9 * dimFactor }}
        >
          {/* Abyssal overhead cold-glass light rays */}
          <div
            className="absolute inset-x-0 top-0 h-[44vh]"
            style={{
              background:
                'conic-gradient(from 165deg at 50% -10%, transparent 0deg, rgba(59,108,183,0.14) 18deg, transparent 36deg, rgba(147,183,234,0.08) 54deg, transparent 74deg)',
            }}
          />

          {/* Slow concentric sonar/abyssal light ripples */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] max-w-[90vw] max-h-[90vw] flex items-center justify-center">
            {[0, 3.2, 6.4].map((delay) => (
              <span
                key={delay}
                className="absolute inset-0 rounded-full border border-[#3B6CB7]/45 theme-ripple-pulse"
                style={{
                  animationDelay: `${delay}s`,
                  boxShadow: 'inset 0 0 18px rgba(59,108,183,0.14)',
                }}
              />
            ))}
          </div>

          {/* Subtle bathymetric arc watermarks in outer corners */}
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="absolute inset-0 w-full h-full opacity-25"
          >
            <g stroke="#3B6CB7" strokeWidth="0.75">
              <circle cx="0" cy="900" r="240" strokeDasharray="4 8" />
              <circle cx="0" cy="900" r="360" strokeOpacity="0.55" />
              <circle cx="1440" cy="0" r="220" strokeDasharray="5 7" />
              <circle cx="1440" cy="0" r="330" strokeOpacity="0.45" />
            </g>
            <g stroke="#93B7EA" strokeWidth="0.55" strokeOpacity="0.4">
              <line x1="28" y1="120" x2="28" y2="760" strokeDasharray="2 10" />
              <line x1="1412" y1="120" x2="1412" y2="760" strokeDasharray="2 10" />
            </g>
          </svg>
        </div>
      );

    case 'fern_leaves':
      return (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{ opacity: dimFactor }}
        >
          {/* Warm brass lantern ambient glow */}
          <div
            className="absolute -left-24 bottom-8 w-[34rem] h-[34rem] rounded-full theme-ambient-breathe"
            style={{
              background:
                'radial-gradient(circle, rgba(196, 176, 138, 0.16) 0%, transparent 66%)',
            }}
          />
          <div
            className="absolute -right-24 top-10 w-[30rem] h-[30rem] rounded-full theme-ambient-breathe"
            style={{
              background:
                'radial-gradient(circle, rgba(45, 92, 68, 0.28) 0%, transparent 68%)',
              animationDelay: '4.5s',
            }}
          />

          {/* Subtle walnut wood-grain lines */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'repeating-linear-gradient(96deg, rgba(196,176,138,0.08) 0px, rgba(196,176,138,0.08) 1px, transparent 1px, transparent 22px)',
            }}
          />

          {/* Pressed fern botanical silhouettes tucked along outer edges */}
          <div className="hidden md:block absolute bottom-0 left-0 w-[145px] lg:w-[178px] opacity-55">
            <PressedFernArtwork className="w-full h-auto" />
          </div>
          <div className="hidden md:block absolute top-0 right-0 w-[132px] lg:w-[162px] opacity-42 rotate-180">
            <PressedFernArtwork flip className="w-full h-auto" />
          </div>

          {/* Slow drifting botanical leaves */}
          {LEAVES.map((l, idx) => (
            <span
              key={idx}
              className="absolute -top-6 olive-petal-fall"
              style={{
                left: l.left,
                width: l.size,
                height: l.size * 0.56,
                borderRadius: '90% 0% 90% 0%',
                backgroundColor: l.color,
                opacity: 0.45,
                animationDelay: l.delay,
                animationDuration: l.dur,
              }}
            />
          ))}
        </div>
      );

    case 'ossuary_candles':
    default:
      return (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{ opacity: dimFactor }}
        >
          {/* Delicate multi-layered geometric spiderwebs tucked strictly into outer top corners */}
          <div className="absolute top-0 left-0 w-[138px] sm:w-[180px] lg:w-[210px] opacity-65">
            <CornerSpiderweb className="w-full h-auto" />
          </div>
          <div className="absolute top-0 right-0 w-[138px] sm:w-[180px] lg:w-[210px] opacity-65">
            <CornerSpiderweb flip className="w-full h-auto" />
          </div>

          {/* Intricate anatomical skulls, ribs & tall dripping flickering pillar candles in bottom margins */}
          <div className="hidden md:block pointer-events-none absolute bottom-0 left-0 z-0 w-[150px] lg:w-[196px] opacity-80">
            <AnatomicalOssuaryCorner className="w-full h-auto" />
          </div>
          <div className="hidden md:block pointer-events-none absolute bottom-0 right-0 z-0 w-[150px] lg:w-[196px] opacity-80">
            <AnatomicalOssuaryCorner flip className="w-full h-auto" />
          </div>

          {/* Warm rising wax embers along outer margins */}
          {EMBERS.map((e, idx) => (
            <span
              key={idx}
              className="absolute bottom-6 rounded-full theme-ember-rise"
              style={{
                left: e.left,
                width: e.size,
                height: e.size,
                backgroundColor: '#F3C170',
                boxShadow: '0 0 8px rgba(212, 155, 75, 0.78)',
                animationDelay: e.delay,
                animationDuration: e.dur,
              }}
            />
          ))}
        </div>
      );
  }
};

/* ============================================================================
   5. CONTEXTUAL MATCHING WEATHER OVERLAY (snow when cold/snowy, rain when wet)
   ============================================================================ */
const SNOW_FLAKES = [
  { left: '8%', delay: '0s', dur: '15s', size: 2.5 },
  { left: '20%', delay: '3.2s', dur: '18s', size: 2 },
  { left: '34%', delay: '6.5s', dur: '16.5s', size: 3 },
  { left: '51%', delay: '2.1s', dur: '19s', size: 2.2 },
  { left: '68%', delay: '5.4s', dur: '15.8s', size: 2.6 },
  { left: '82%', delay: '7.8s', dur: '17.2s', size: 2.1 },
  { left: '93%', delay: '1.2s', dur: '16s', size: 2.8 },
];

const RAIN_STREAKS = [
  { left: '7%', delay: '0s', dur: '2.1s' },
  { left: '19%', delay: '0.6s', dur: '2.4s' },
  { left: '33%', delay: '1.1s', dur: '2.2s' },
  { left: '49%', delay: '0.3s', dur: '2.5s' },
  { left: '63%', delay: '0.9s', dur: '2.0s' },
  { left: '79%', delay: '1.4s', dur: '2.3s' },
  { left: '91%', delay: '0.4s', dur: '2.2s' },
];

const ContextualWeatherOverlay: React.FC<{
  weather: LocalWeatherData | null;
  dimFactor: number;
  isLight: boolean;
}> = ({ weather, dimFactor, isLight }) => {
  if (!weather) return null;
  const cond = weather.mood;
  const isSnow = cond === 'snow' || (typeof weather.tempC === 'number' && weather.tempC <= 2);
  const isRain = !isSnow && (cond === 'rain' || cond === 'storm');

  if (!isSnow && !isRain) return null;

  return (
    <div
      className="absolute inset-0 pointer-events-none transition-opacity duration-500"
      style={{ opacity: dimFactor }}
    >
      {isSnow &&
        SNOW_FLAKES.map((f, idx) => (
          <span
            key={idx}
            className="absolute -top-4 rounded-full theme-snow-fall"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              backgroundColor: isLight ? 'rgba(202, 162, 180, 0.72)' : 'rgba(232, 240, 255, 0.72)',
              animationDelay: f.delay,
              animationDuration: f.dur,
            }}
          />
        ))}
      {isRain &&
        RAIN_STREAKS.map((r, idx) => (
          <span
            key={idx}
            className="absolute -top-10 w-[1px] h-14 theme-rain-fall"
            style={{
              left: r.left,
              background: isLight
                ? 'linear-gradient(180deg, transparent, rgba(111, 139, 95, 0.35), transparent)'
                : 'linear-gradient(180deg, transparent, rgba(147, 183, 234, 0.34), transparent)',
              animationDelay: r.delay,
              animationDuration: r.dur,
            }}
          />
        ))}
    </div>
  );
};

/* ============================================================================
   6. MAIN THEME ATMOSPHERE LAYER
   ============================================================================ */
export const ThemeAtmosphereLayer: React.FC<ThemeAtmosphereLayerProps> = ({
  slot,
  themeId: explicitThemeId,
  className = '',
}) => {
  const { effectiveThemeId } = useSanctuaryTheme();
  const overlayOpen = useSanctuaryOverlayOpen();
  const { flaring } = useSanctuaryEdgeFlare(760);
  const activeId = explicitThemeId || effectiveThemeId;
  const theme = SANCTUARY_THEMES[activeId] || SANCTUARY_THEMES[DEFAULT_SANCTUARY_THEME_ID];
  const [weather, setWeather] = useState<LocalWeatherData | null>(() => getCachedLocalWeather());

  useEffect(() => {
    if (slot !== 'bottom-canvas') return;
    return subscribeLocalWeather(setWeather);
  }, [slot]);

  const dimFactor = overlayOpen ? 0.35 : 1;
  const isLight = theme.isLight;
  const ledStripHorizontal = `linear-gradient(90deg, transparent 0%, ${theme.ledHex}55 20%, ${theme.ledSecondaryHex} 50%, ${theme.ledHex}55 80%, transparent 100%)`;
  const ledStripVertical = `linear-gradient(180deg, transparent 0%, ${theme.ledHex}66 24%, ${theme.ledSecondaryHex} 52%, ${theme.ledHex}66 78%, transparent 100%)`;

  switch (slot) {
    case 'bottom-canvas':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none fixed inset-0 overflow-hidden z-[1] ${className}`}
        >
          {/* Ambient radial aura wash */}
          <div
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              background: theme.ambientOverlay,
              opacity: 0.9 * dimFactor,
            }}
          />

          {/* Bespoke per-theme decorative artwork & motion */}
          <ThemeAmbientMotionBackdrop theme={theme} dimFactor={dimFactor} />

          {/* Matching local weather streaks */}
          <ContextualWeatherOverlay weather={weather} dimFactor={dimFactor} isLight={isLight} />

          {/* Soft vignette tuned to theme polarity */}
          <div
            className="absolute inset-0"
            style={{
              background: isLight
                ? 'radial-gradient(ellipse 88% 78% at 50% 48%, transparent 56%, rgba(242, 167, 195, 0.14) 100%)'
                : 'radial-gradient(ellipse 85% 75% at 50% 48%, transparent 45%, rgba(6, 5, 8, 0.56) 100%)',
            }}
          />
        </div>
      );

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
              opacity: flaring ? 0.96 : (isLight ? 0.72 : 0.44) * dimFactor,
              background: ledStripHorizontal,
              boxShadow: flaring ? `0 0 12px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
          <div
            className="absolute inset-x-6 bottom-0 h-[1px] transition-opacity duration-300"
            style={{
              opacity: flaring ? 0.88 : (isLight ? 0.65 : 0.42) * dimFactor,
              background: ledStripHorizontal,
            }}
          />
        </div>
      );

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
              opacity: flaring ? 0.98 : (isLight ? 0.7 : 0.36) * dimFactor,
              background: ledStripHorizontal,
              boxShadow: flaring ? `0 0 14px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
        </div>
      );

    case 'hero-banner':
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[28px] z-[15] ${className}`}
        >
          <div
            className="absolute inset-x-10 bottom-0 h-[1px]"
            style={{
              opacity: (isLight ? 0.62 : 0.32) * dimFactor,
              background: ledStripHorizontal,
            }}
          />
        </div>
      );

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
              opacity: flaring ? 0.95 : (isLight ? 0.7 : 0.42) * dimFactor,
              background: ledStripVertical,
              boxShadow: flaring ? `0 0 12px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
        </div>
      );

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
              opacity: flaring ? 0.95 : (isLight ? 0.7 : 0.42) * dimFactor,
              background: ledStripVertical,
              boxShadow: flaring ? `0 0 12px ${theme.ledGlowRgba}` : `0 0 6px ${theme.ledGlowRgba}`,
            }}
          />
        </div>
      );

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
              opacity: flaring ? 0.95 : (isLight ? 0.72 : 0.46) * dimFactor,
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
