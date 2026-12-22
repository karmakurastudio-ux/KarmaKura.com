import React from 'react';
import type { SacredTraditionId } from '../data/sacredWisdomData';

interface TraditionGuideSilhouetteProps {
  tradition: SacredTraditionId;
  className?: string;
  /** Render inside a subtle circular badge container for higher scannability */
  framed?: boolean;
  accentColor?: string;
}

/**
 * Anonymous, faceless spiritual-guide & abbot SVG silhouettes for low-text /
 * non-reading scannability next to tradition tags. Uses currentColor so each
 * silhouette stays crisp on parchment, obsidian, or tradition-tinted badges.
 */
export const TraditionGuideSilhouette: React.FC<TraditionGuideSilhouetteProps> = ({
  tradition,
  className = 'w-4 h-4',
  framed = false,
  accentColor,
}) => {
  const renderSvg = (svgClass: string) => {
    switch (tradition) {
      case 'monk':
        // Meditating Buddhist abbot / monk silhouette in draped kasaya robe with folded hands
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={svgClass}
            aria-hidden="true"
          >
            <circle cx="12" cy="6.2" r="3.1" />
            <path d="M7.2 11.4c1.2-1.1 2.9-1.6 4.8-1.6s3.6.5 4.8 1.6c1.2 1.1 2.1 3.2 2.7 5.9.2.9-.4 1.7-1.3 1.9-1.9.4-4 .6-6.2.6s-4.3-.2-6.2-.6c-.9-.2-1.5-1-1.3-1.9.6-2.7 1.5-4.8 2.7-5.9Z" />
            <path
              d="M9.4 10.6 15.8 16.2"
              stroke="rgba(255,255,255,0.32)"
              strokeWidth="1.2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        );
      case 'hindu':
        // Anonymous Rishi / Acharya silhouette with traditional topknot (jata) & lotus posture
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={svgClass}
            aria-hidden="true"
          >
            <ellipse cx="12" cy="3.5" rx="1.65" ry="1.35" />
            <circle cx="12" cy="7.2" r="2.8" />
            <path d="M8.1 11.6c1.1-.9 2.4-1.3 3.9-1.3s2.8.4 3.9 1.3l2.6 5.2c.6 1.2-.2 2.6-1.5 2.7-1.6.2-3.3.3-5 .3s-3.4-.1-5-.3c-1.3-.1-2.1-1.5-1.5-2.7l2.6-5.2Z" />
            <path
              d="M6.5 20.6c1.7-.7 3.6-1 5.5-1s3.8.3 5.5 1"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        );
      case 'tao':
        // Taoist mountain sage silhouette with classic hair bun (ji) and wide-sleeve robe
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={svgClass}
            aria-hidden="true"
          >
            <circle cx="12" cy="3.6" r="1.45" />
            <path d="M9.5 4.4h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="12" cy="7.3" r="2.7" />
            <path d="M6.4 12.2c1.4-1.2 3.4-1.7 5.6-1.7s4.2.5 5.6 1.7l2.2 4.6c.4.8-.1 1.7-1 1.8l-1.9.3-.4 1.9H7.5l-.4-1.9-1.9-.3c-.9-.1-1.4-1-1-1.8l2.2-4.6Z" />
          </svg>
        );
      case 'shinto':
        // Shinto Kannushi guide silhouette with iconic eboshi ceremonial cap & flowing kariginu sleeves
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={svgClass}
            aria-hidden="true"
          >
            <path d="M9.6 5.4c.2-2.2 1.1-3.4 2.4-3.4s2.2 1.2 2.4 3.4H9.6Z" />
            <circle cx="12" cy="7.8" r="2.55" />
            <path d="M5.4 13.3c1.5-1.4 3.8-2.1 6.6-2.1s5.1.7 6.6 2.1l1.2 5.4c.1.7-.4 1.3-1.1 1.3H5.3c-.7 0-1.2-.6-1.1-1.3l1.2-5.4Z" />
          </svg>
        );
      case 'rabbi':
        // Anonymous Rabbinic scholar silhouette with kippah and draped tallit shoulders
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={svgClass}
            aria-hidden="true"
          >
            <path d="M9.2 4.5a3.3 3.3 0 0 1 5.6 0H9.2Z" />
            <circle cx="12" cy="7.4" r="2.8" />
            <path d="M9.7 9.6c.5 1.3 1.3 2 2.3 2s1.8-.7 2.3-2h-4.6Z" />
            <path d="M6.4 13.4c1.3-1.4 3.3-2.1 5.6-2.1s4.3.7 5.6 2.1l1.4 6.1c.1.7-.4 1.3-1.1 1.3H6.1c-.7 0-1.2-.6-1.1-1.3l1.4-6.1Z" />
            <path
              d="M9.2 12.2v8.2M14.8 12.2v8.2"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1.15"
              fill="none"
            />
          </svg>
        );
      case 'priest':
        // Anonymous Christian abbot / contemplative monastic silhouette with hooded cowl
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={svgClass}
            aria-hidden="true"
          >
            <path d="M12 3.2c-2.6 0-4.3 2-4.6 4.7-.1.9.1 1.8.6 2.5C6.3 11.7 5.2 14.3 4.8 19.3c-.1.8.5 1.5 1.3 1.5h11.8c.8 0 1.4-.7 1.3-1.5-.4-5-1.5-7.6-3.2-8.9.5-.7.7-1.6.6-2.5-.3-2.7-2-4.7-4.6-4.7Z" />
            <circle cx="12" cy="7.5" r="2.2" fill="rgba(255,255,255,0.22)" />
          </svg>
        );
      case 'imam':
        // Anonymous Islamic scholar / Sufi guide silhouette with turban (imamah) and cloak
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={svgClass}
            aria-hidden="true"
          >
            <ellipse cx="12" cy="5.2" rx="3.9" ry="2.25" />
            <circle cx="12" cy="8.1" r="2.45" />
            <path d="M6.4 13.4c1.3-1.4 3.3-2 5.6-2s4.3.6 5.6 2l1.4 6c.1.7-.4 1.4-1.1 1.4H6.1c-.7 0-1.2-.7-1.1-1.4l1.4-6Z" />
          </svg>
        );
      case 'oracle':
      default:
        // Anonymous Classical Oracle / Seer silhouette with draped mantle and crescent aura
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={svgClass}
            aria-hidden="true"
          >
            <path
              d="M8.6 4.2a4.6 4.6 0 0 1 6.8 0"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="12" cy="7.4" r="2.75" />
            <path d="M6.6 13.2c1.2-1.4 3.1-2.1 5.4-2.1s4.2.7 5.4 2.1l1.7 6.2c.2.7-.3 1.4-1.1 1.4H6c-.8 0-1.3-.7-1.1-1.4l1.7-6.2Z" />
          </svg>
        );
    }
  };

  if (!framed) {
    return (
      <span
        className="inline-flex items-center justify-center shrink-0"
        style={accentColor ? { color: accentColor } : undefined}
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
        width: '1.65rem',
        height: '1.65rem',
        color: accentColor || 'currentColor',
        borderColor: accentColor ? `${accentColor}44` : 'currentColor',
        backgroundColor: accentColor ? `${accentColor}16` : 'transparent',
      }}
      aria-hidden="true"
    >
      {renderSvg(className)}
    </span>
  );
};
