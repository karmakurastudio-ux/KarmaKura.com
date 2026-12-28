import React from 'react';
import type { SacredTraditionId } from '../data/sacredWisdomData';

interface TraditionGuideSilhouetteProps {
  tradition: SacredTraditionId;
  className?: string;
  /** Render inside a subtle neon-rimmed circular badge container for fast scannability */
  framed?: boolean;
  accentColor?: string;
}

const TRADITION_NEON_ACCENTS: Record<SacredTraditionId, string> = {
  monk: '#FBBF24',   // Warm amber-gold neon (Dharma wheel / lotus)
  hindu: '#FB923C',  // Saffron-coral neon (Trishula trident)
  tao: '#22D3EE',    // Electric cyan neon (Yin-Yang)
  shinto: '#F43F5E', // Vermilion-rose neon (Torii gate)
  rabbi: '#60A5FA',  // Sapphire-blue neon (Star of David)
  priest: '#A78BFA', // Amethyst-violet neon (Cross & chalice)
  imam: '#34D399',   // Emerald-mint neon (Crescent & star)
  oracle: '#E879F9', // Orchid-magenta neon (Temple seal)
};

/**
 * Distinct traditional spiritual symbols rendered in crisp geometric strokes
 * with subtle cyberpunk neon accents for instant visual distinction across the
 * Traditions menu.
 */
export const TraditionGuideSilhouette: React.FC<TraditionGuideSilhouetteProps> = ({
  tradition,
  className = 'w-4 h-4',
  framed = false,
  accentColor,
}) => {
  const neon = accentColor || TRADITION_NEON_ACCENTS[tradition] || '#E879F9';

  const renderSvg = (svgClass: string) => {
    switch (tradition) {
      case 'monk':
        // Eight-spoked Dharma Wheel (Dharmachakra)
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={svgClass}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="7.5" />
            <circle cx="12" cy="12" r="2.2" />
            <line x1="12" y1="2.5" x2="12" y2="9.8" />
            <line x1="12" y1="14.2" x2="12" y2="21.5" />
            <line x1="2.5" y1="12" x2="9.8" y2="12" />
            <line x1="14.2" y1="12" x2="21.5" y2="12" />
            <line x1="5.3" y1="5.3" x2="10.4" y2="10.4" />
            <line x1="13.6" y1="13.6" x2="18.7" y2="18.7" />
            <line x1="18.7" y1="5.3" x2="13.6" y2="10.4" />
            <line x1="10.4" y1="13.6" x2="5.3" y2="18.7" />
          </svg>
        );
      case 'hindu':
        // Sacred Trishula (Trident)
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={svgClass}
            aria-hidden="true"
          >
            <path d="M12 2.8v18.4" />
            <path d="M6.2 6.8c0 3.4 2.4 5.4 5.8 5.4s5.8-2 5.8-5.4" />
            <path d="M10.2 5.2 12 2.6l1.8 2.6" />
            <path d="M8.6 15.8h6.8" />
            <circle cx="12" cy="12.2" r="1.2" fill="currentColor" stroke="none" />
          </svg>
        );
      case 'tao':
        // Yin-Yang Symbol
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            className={svgClass}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="8.8" />
            <path
              d="M12 3.2a8.8 8.8 0 0 1 0 17.6 4.4 4.4 0 0 1 0-8.8 4.4 4.4 0 0 0 0-8.8Z"
              fill="currentColor"
              fillOpacity="0.82"
              stroke="none"
            />
            <circle cx="12" cy="7.6" r="1.35" fill="currentColor" stroke="none" />
            <circle cx="12" cy="16.4" r="1.35" fill="#0B0A10" stroke="none" />
          </svg>
        );
      case 'shinto':
        // Torii Gate
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={svgClass}
            aria-hidden="true"
          >
            <path d="M3.2 6.2c3.2 1.1 14.4 1.1 17.6 0" />
            <path d="M4.8 10h14.4" />
            <path d="M7.6 7.4v13.2" />
            <path d="M16.4 7.4v13.2" />
            <path d="M12 7.2v2.8" />
          </svg>
        );
      case 'rabbi':
        // Star of David (Magen David)
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            className={svgClass}
            aria-hidden="true"
          >
            <polygon points="12,3.4 19.6,16.6 4.4,16.6" />
            <polygon points="12,20.6 4.4,7.4 19.6,7.4" />
          </svg>
        );
      case 'priest':
        // Radiant Cross over Chalice Base
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={svgClass}
            aria-hidden="true"
          >
            <path d="M12 3.2v13.8" />
            <path d="M6.8 8.4h10.4" />
            <path d="M8.5 20.4h7" />
            <path d="M10.2 17.2h3.6" />
          </svg>
        );
      case 'imam':
        // Crescent Moon & Star
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={svgClass}
            aria-hidden="true"
          >
            <path
              d="M15.6 18.2A7.2 7.2 0 1 1 15.6 5.8a5.6 5.6 0 1 0 0 12.4Z"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <polygon
              points="17.2,8.4 17.9,10.2 19.8,10.2 18.3,11.3 18.9,13.1 17.2,12 15.5,13.1 16.1,11.3 14.6,10.2 16.5,10.2"
              fill="currentColor"
              stroke="none"
            />
          </svg>
        );
      case 'oracle':
      default:
        // Temple Seal / Diamond Eye
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={svgClass}
            aria-hidden="true"
          >
            <polygon points="12,3.2 20.8,12 12,20.8 3.2,12" />
            <path d="M7.2 12c1.4-2.1 3-3.1 4.8-3.1s3.4 1 4.8 3.1c-1.4 2.1-3 3.1-4.8 3.1s-3.4-1-4.8-3.1Z" />
            <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          </svg>
        );
    }
  };

  if (!framed) {
    return (
      <span
        className="inline-flex items-center justify-center shrink-0"
        style={{
          color: neon,
          filter: `drop-shadow(0 0 5px ${neon}66)`,
        }}
        aria-hidden="true"
      >
        {renderSvg(className)}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center justify-center rounded-full shrink-0 border"
      style={{
        width: '1.7rem',
        height: '1.7rem',
        color: neon,
        borderColor: `${neon}58`,
        backgroundColor: `${neon}16`,
        boxShadow: `0 0 10px ${neon}33, inset 0 0 6px ${neon}1A`,
      }}
      aria-hidden="true"
    >
      {renderSvg(className)}
    </span>
  );
};
