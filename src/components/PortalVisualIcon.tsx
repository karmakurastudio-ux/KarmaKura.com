import React from 'react';
import { PortalId } from '../types';

/**
 * Bold, internationally recognized visual icons (2.15px stroke) so global visitors
 * navigate frictionlessly with instant visual intuition and zero reading overhead.
 */
export const PortalVisualIcon: React.FC<{
  portal: PortalId;
  className?: string;
}> = ({ portal, className = 'w-5 h-5 shrink-0' }) => {
  switch (portal) {
    case 'home':
      // Universal Home roof & door
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 11.2L12 4L20.5 11.2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 9.5V19.5C6 20.1 6.4 20.5 7 20.5H17C17.6 20.5 18 20.1 18 19.5V9.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M10 20.5V14.5H14V20.5" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case 'birthday':
      // International Birthday Cake + Flame
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8C13.3 4.5 13.7 5.7 12 7.2C10.3 5.7 10.7 4.5 12 2.8Z"
            fill="currentColor"
          />
          <path d="M12 7.4V10.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <rect
            x="4"
            y="10.4"
            width="16"
            height="10"
            rx="2.6"
            stroke="currentColor"
            strokeWidth="2.15"
          />
          <path
            d="M4.5 14.8C6.3 16.2 8 13.6 9.8 15C11.5 16.4 13.2 13.6 15 15C16.8 16.4 18.2 14 19.6 14.8"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'meridian':
      // Celestial Meridian Arc & Horizon Reticle
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2.05" />
          <path d="M12 2.5V21.5" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" />
          <path d="M3.5 12H20.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.72" />
          <path
            d="M12 3.5C15.1 6.2 16.4 9 16.4 12C16.4 15 15.1 17.8 12 20.5"
            stroke="currentColor"
            strokeWidth="1.65"
            opacity="0.82"
          />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );

    case 'tarot':
      // Twin Tarot Card + Center Star
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="6.2"
            y="3.2"
            width="11.6"
            height="17.6"
            rx="2.2"
            stroke="currentColor"
            strokeWidth="2.15"
          />
          <path
            d="M12 7.8L13.3 10.8L16.3 12L13.3 13.2L12 16.2L10.7 13.2L7.7 12L10.7 10.8L12 7.8Z"
            fill="currentColor"
          />
          <path
            d="M3.6 7.5V17.6C3.6 18.9 4.5 19.9 5.8 20.2"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.75"
          />
        </svg>
      );

    case 'wisdom':
      // Sacred Lotus / Flame
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.8C14.6 7.2 15 11.2 12 16.2C9 11.2 9.4 7.2 12 3.8Z"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinejoin="round"
          />
          <path
            d="M12 16.2C7.8 14.8 4.8 12.2 4 8.5C7.4 9.1 10 11.8 12 16.2Z"
            stroke="currentColor"
            strokeWidth="2.05"
            strokeLinejoin="round"
          />
          <path
            d="M12 16.2C16.2 14.8 19.2 12.2 20 8.5C16.6 9.1 14 11.8 12 16.2Z"
            stroke="currentColor"
            strokeWidth="2.05"
            strokeLinejoin="round"
          />
          <path d="M5 19.6H19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'dream':
      // Dream Cloud + Crescent Moon
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7.2 19H17C19.3 19 21 17.4 21 15.2C21 13.2 19.6 11.7 17.6 11.5C17 9 14.8 7.2 12 7.2C9.2 7.2 7 9.2 6.6 12C4.7 12.3 3.2 13.8 3.2 15.7C3.2 17.6 5 19 7.2 19Z"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinejoin="round"
          />
          <path
            d="M18.2 3.6C16.8 4.2 16.1 5.6 16.5 7C17.8 7.3 19.1 6.5 19.6 5.2C18.8 5.2 18.2 4.6 18.2 3.6Z"
            fill="currentColor"
          />
        </svg>
      );

    case 'lottery':
      // Four-Leaf Lucky Clover
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="9" cy="9" r="3.3" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="15" cy="9" r="3.3" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="9" cy="14.8" r="3.3" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="15" cy="14.8" r="3.3" stroke="currentColor" strokeWidth="2.1" />
          <path d="M12 16.8C12 19.4 13.2 20.8 15.2 21.4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'crystal':
      // Faceted Crystal Gem
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,2.6 18,8.4 16.4,21 7.6,21 6,8.4"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinejoin="round"
          />
          <path
            d="M12 2.6V21M6 8.4L12 11L18 8.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            opacity="0.85"
          />
        </svg>
      );

    case 'horoscope':
      // Zodiac Orbit & Stars
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="2.1" strokeDasharray="3 2.2" />
          <circle cx="12" cy="12" r="3.4" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="18.4" cy="6.6" r="1.8" fill="currentColor" />
          <circle cx="5.6" cy="17.4" r="1.5" fill="currentColor" />
        </svg>
      );

    case 'ouija':
      // Planchette Eye
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.2C15.8 7.8 19.2 12.2 19.2 16C19.2 18.9 16 20.8 12 20.8C8 20.8 4.8 18.9 4.8 16C4.8 12.2 8.2 7.8 12 3.2Z"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="14.2" r="2.8" stroke="currentColor" strokeWidth="2" />
        </svg>
      );

    case 'archetype':
      // 6-Axis Mystic Hexagon Compass
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5"
            stroke="currentColor"
            strokeWidth="2.05"
            strokeLinejoin="round"
          />
          <polygon
            points="12,7 16,12 12,17 8,12"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            opacity="0.85"
          />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );

    case 'holistic':
      // Holistic Synthesis Constellation Scroll Seal
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
          <path
            d="M12 4.5L14.2 9.8L19.5 12L14.2 14.2L12 19.5L9.8 14.2L4.5 12L9.8 9.8L12 4.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </svg>
      );

    case 'community':
      // Universal Heart / People Circle
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 20C12 20 4.4 15.2 4.4 9.5C4.4 6.9 6.5 4.8 9 4.8C10.5 4.8 11.6 5.6 12 6.8C12.4 5.6 13.5 4.8 15 4.8C17.5 4.8 19.6 6.9 19.6 9.5C19.6 15.2 12 20 12 20Z"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'oracle_scanner':
      // Optical Aperture Lens
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 8V5.5C4 4.7 4.7 4 5.5 4H8M16 4H18.5C19.3 4 20 4.7 20 5.5V8M20 16V18.5C20 19.3 19.3 20 18.5 20H16M8 20H5.5C4.7 20 4 19.3 4 18.5V16" stroke="currentColor" strokeWidth="2.05" strokeLinecap="round" />
          <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        </svg>
      );

    case 'ghost_mirror':
      // Silvered Antique Mirror & Radar Corner
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="3.5" width="14" height="17" rx="7" stroke="currentColor" strokeWidth="2.05" />
          <path d="M9.2 9.5L14.5 6.8M9 14.5L15 11.4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" opacity="0.75" />
          <circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" />
        </svg>
      );

    case 'threshold_check':
      // Threshold Doorway & Compass Star
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6 20V5.5C6 4.7 6.7 4 7.5 4H16.5C17.3 4 18 4.7 18 5.5V20" stroke="currentColor" strokeWidth="2.05" strokeLinecap="round" />
          <path d="M4 20H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="11.5" r="2.6" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );

    case 'cleanser_reset':
      // Single Beeswax Candle Flame
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3.2C14.1 5.8 14.4 8 12 10C9.6 8 9.9 5.8 12 3.2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <rect x="9" y="11.5" width="6" height="9" rx="1.5" stroke="currentColor" strokeWidth="2.05" />
          <path d="M6.5 20.5H17.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'sign_ledger':
      // Archival Pattern Ledger Book
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 4.5H16.5C17.9 4.5 19 5.6 19 7V19.5H7.5C6.1 19.5 5 18.4 5 17V4.5Z" stroke="currentColor" strokeWidth="2.05" strokeLinejoin="round" />
          <path d="M9 9H15M9 12.5H15M9 16H12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'private_vault':
      // Antique Sanctuary Patron Key
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="8.5" cy="12" r="4.2" stroke="currentColor" strokeWidth="2.1" />
          <path d="M12.7 12H20.5M17.5 12V15.2M20 12V14.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
  }
};
