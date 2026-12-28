import React from 'react';

interface ZodiacCrestProps {
  signId: string;
  symbol: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIGN_ACCENTS: Record<string, { primary: string; glow: string; stars: [number, number][] }> = {
  aries: { primary: '#E05A5A', glow: 'rgba(201, 24, 52, 0.36)', stars: [[24, 30], [34, 24], [48, 28], [58, 38]] },
  taurus: { primary: '#D4AF6A', glow: 'rgba(212, 175, 106, 0.34)', stars: [[22, 34], [32, 42], [44, 36], [56, 26], [62, 44]] },
  gemini: { primary: '#E6CFA0', glow: 'rgba(230, 207, 160, 0.32)', stars: [[26, 24], [26, 56], [54, 24], [54, 56], [40, 38]] },
  cancer: { primary: '#C996A8', glow: 'rgba(196, 138, 158, 0.34)', stars: [[26, 40], [40, 30], [56, 28], [46, 52]] },
  leo: { primary: '#E8B860', glow: 'rgba(232, 184, 96, 0.38)', stars: [[22, 48], [32, 30], [44, 24], [56, 36], [50, 52]] },
  virgo: { primary: '#C6B48A', glow: 'rgba(198, 180, 138, 0.30)', stars: [[24, 28], [36, 36], [46, 26], [58, 42], [42, 54]] },
  libra: { primary: '#E2C99A', glow: 'rgba(226, 201, 154, 0.32)', stars: [[22, 44], [36, 26], [52, 28], [58, 48]] },
  scorpio: { primary: '#C92C48', glow: 'rgba(201, 24, 52, 0.42)', stars: [[22, 26], [30, 38], [38, 48], [50, 52], [58, 42]] },
  sagittarius: { primary: '#D9865A', glow: 'rgba(217, 134, 90, 0.34)', stars: [[24, 52], [36, 40], [48, 28], [58, 22], [44, 48]] },
  capricorn: { primary: '#C2A878', glow: 'rgba(194, 168, 120, 0.32)', stars: [[22, 32], [34, 48], [48, 46], [58, 30]] },
  aquarius: { primary: '#A8B8CE', glow: 'rgba(168, 184, 206, 0.30)', stars: [[20, 36], [34, 28], [46, 40], [60, 32]] },
  pisces: { primary: '#BFA2C8', glow: 'rgba(191, 162, 200, 0.32)', stars: [[24, 26], [30, 42], [40, 52], [52, 42], [56, 28]] },
};

const SIZE_MAP = {
  sm: 'w-11 h-11 text-lg',
  md: 'w-16 h-16 text-2xl',
  lg: 'w-20 h-20 sm:w-24 sm:h-24 text-3xl sm:text-4xl',
};

/**
 * Bespoke dark gothic-obsidian-and-gold Zodiac Medallion Crest
 * featuring constellation filaments tailored to the user's active sign.
 */
export const ZodiacCrest: React.FC<ZodiacCrestProps> = ({
  signId,
  symbol,
  size = 'md',
  className = '',
}) => {
  const cfg = SIGN_ACCENTS[signId.toLowerCase()] || SIGN_ACCENTS.taurus;
  const linePoints = cfg.stars.map(([x, y]) => `${x},${y}`).join(' ');

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 select-none ${SIZE_MAP[size]} ${className}`}
      style={{
        background:
          'radial-gradient(circle at 32% 28%, rgba(44, 14, 22, 0.96) 0%, rgba(15, 6, 9, 0.98) 65%, rgba(9, 4, 6, 1) 100%)',
        boxShadow: `0 0 28px ${cfg.glow}, inset 0 1px 0 rgba(243, 223, 182, 0.25), inset 0 0 0 1px rgba(212, 175, 106, 0.45)`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" fill="none" className="absolute inset-0 w-full h-full">
        {/* Outer Antique Gold Filigree Ring */}
        <circle cx="40" cy="40" r="37" stroke="#D4AF6A" strokeOpacity="0.48" strokeWidth="1" />
        <circle
          cx="40"
          cy="40"
          r="32"
          stroke={cfg.primary}
          strokeOpacity="0.32"
          strokeWidth="0.75"
          strokeDasharray="2 3.5"
        />
        {/* Cardinal Star Points */}
        <path d="M40 3 L42 9 L40 12 L38 9 Z" fill="#F3DFB6" fillOpacity="0.72" />
        <path d="M40 77 L42 71 L40 68 L38 71 Z" fill="#F3DFB6" fillOpacity="0.55" />
        <path d="M3 40 L9 38 L12 40 L9 42 Z" fill="#F3DFB6" fillOpacity="0.55" />
        <path d="M77 40 L71 38 L68 40 L71 42 Z" fill="#F3DFB6" fillOpacity="0.55" />
        {/* Tailored Constellation Lines */}
        <polyline
          points={linePoints}
          stroke={cfg.primary}
          strokeOpacity="0.52"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {cfg.stars.map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={idx === 0 || idx === cfg.stars.length - 1 ? 1.9 : 1.3}
            fill="#FFF5DC"
            fillOpacity="0.88"
          />
        ))}
      </svg>

      <span
        className="relative z-10 font-display leading-none drop-shadow-[0_2px_10px_rgba(212,175,106,0.55)]"
        style={{ color: '#F7E7C4' }}
      >
        {symbol}
      </span>
    </div>
  );
};
