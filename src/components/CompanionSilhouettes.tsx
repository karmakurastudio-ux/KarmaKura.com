import React from 'react';

export type SilhouetteSpecies =
  | 'dog'
  | 'cat'
  | 'wolf'
  | 'fox'
  | 'owl'
  | 'bird'
  | 'deer'
  | 'turtle'
  | 'dragon';

interface CompanionSilhouetteProps {
  species?: string;
  className?: string;
  accentColor?: string;
}

function normalizeSpecies(raw?: string): SilhouetteSpecies {
  const s = (raw || '').toLowerCase();
  if (s.includes('bird') || s.includes('robin') || s.includes('sparrow') || s.includes('dove') || s.includes('songbird')) return 'bird';
  if (s.includes('owl') || s.includes('eagle') || s.includes('hawk')) return 'owl';
  if (s.includes('cat') || s.includes('feline') || s.includes('tiger') || s.includes('lion')) return 'cat';
  if (s.includes('wolf')) return 'wolf';
  if (s.includes('fox')) return 'fox';
  if (s.includes('deer') || s.includes('stag')) return 'deer';
  if (s.includes('turtle') || s.includes('tortoise')) return 'turtle';
  if (s.includes('dragon') || s.includes('naga')) return 'dragon';
  return 'dog';
}

/**
 * Graceful, non-glitching species silhouette fallback for 3D companions and
 * living sanctuary birds/animals when a GLB lacks valid animation clips, WebGL
 * is unavailable, or a sprite sheet fails to load.
 */
export const CompanionSilhouetteSvg: React.FC<CompanionSilhouetteProps> = ({
  species,
  className = 'w-14 h-14',
  accentColor = '#D4AF6A',
}) => {
  const kind = normalizeSpecies(species);

  switch (kind) {
    case 'bird':
      return (
        <svg viewBox="0 0 64 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 29c4-7 12-13 21-13 5 0 9 2 12 5l6-2-3 6c-1 6-6 11-14 13l-12 2-12 4 4-8-6-2 4-5Z"
            fill={accentColor}
            fillOpacity="0.88"
          />
          <path
            d="M23 23c3-6 9-11 16-14-1 5-4 10-9 14"
            stroke="#FFF4D6"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="43" cy="21" r="1.4" fill="#18120B" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M20 15l5 5h14l5-5 1 11c3 5 4 12 2 20-2 7-8 11-15 11s-13-4-15-11c-2-8-1-15 2-20l1-11Z"
            fill={accentColor}
            fillOpacity="0.86"
          />
          <circle cx="26" cy="28" r="3" fill="#18120B" />
          <circle cx="38" cy="28" r="3" fill="#18120B" />
          <path d="M30 33l2 3 2-3h-4Z" fill="#FFF2CE" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 64 56" fill="none" className={className} aria-hidden="true">
          <path
            d="M20 14l4 8h10l4-8 2 10c4 4 6 10 6 17 0 6-3 10-9 10H22c-6 0-10-4-10-10 0-7 3-13 6-17l2-10Z"
            fill={accentColor}
            fillOpacity="0.88"
          />
          <path
            d="M46 44c6 0 10-4 10-10 0-3-2-5-4-5"
            stroke={accentColor}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'wolf':
    case 'fox':
      return (
        <svg viewBox="0 0 72 54" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 32c3-8 11-12 21-12l9-10 4 7 9 3-2 6-6 3c1 7 1 14 0 20h-6l-2-10-15 1-3 9h-6l1-11-9 2c-2-4-1-8 5-8Z"
            fill={accentColor}
            fillOpacity="0.88"
          />
          <path
            d="M15 33c-5 0-9-3-11-8 5-2 10 0 13 4"
            fill={accentColor}
            fillOpacity="0.72"
          />
        </svg>
      );
    case 'deer':
      return (
        <svg viewBox="0 0 72 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M44 17l-2-8m2 8l6-7M48 22l7 2-1 5-6 1-2 11c0 6 1 12 1 17h-5l-2-12-16 1-3 11h-5l2-16c-3-4-2-10 4-13 6-3 15-3 22-3l4-4Z"
            fill={accentColor}
            fillOpacity="0.86"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 72 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 31c2-11 11-18 22-18s20 7 22 18H14Z"
            fill={accentColor}
            fillOpacity="0.88"
          />
          <circle cx="62" cy="27" r="4.5" fill={accentColor} fillOpacity="0.85" />
          <path
            d="M21 31l-3 8M49 31l3 8"
            stroke={accentColor}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'dragon':
      return (
        <svg viewBox="0 0 72 56" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 40c8-12 18-16 27-14 5-8 12-13 21-12-4 5-5 10-3 14-6 3-11 7-15 13-9 2-19 3-30-1Z"
            fill={accentColor}
            fillOpacity="0.88"
          />
          <path
            d="M25 27c2-9 9-15 18-17-3 6-3 11-1 16"
            stroke="#FFF2CE"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'dog':
    default:
      // Warm Golden Retriever silhouette in calm stride / stance
      return (
        <svg viewBox="0 0 76 54" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 30c3-7 11-11 22-11h9l5-8c3-1 7 0 9 3l5 3c1 2 0 5-3 6l-5 1-2 10 2 14h-6l-2-11-17 1-3 10h-6l1-12-8 1-4-7Z"
            fill={accentColor}
            fillOpacity="0.9"
          />
          <path
            d="M16 30c-5-1-9-4-11-9"
            stroke={accentColor}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};
