import React, { useEffect, useId, useState } from 'react';
import { AVATARS } from '../lib/i18n';
import {
  SANCTUARY_THEMES,
  SanctuaryThemeId,
  subscribeThemeSwitchEvent,
  ThemeEmblemVariant,
  useSanctuaryTheme,
} from '../lib/sanctuaryThemes';

function renderThemeEmblemGlyph(
  variant: ThemeEmblemVariant,
  primaryFill: string,
  highlight: string
) {
  switch (variant) {
    case 'crimson_sigil':
      return (
        <>
          <polygon
            points="32,12 45,32 32,52 19,32"
            stroke={primaryFill}
            strokeWidth="1.9"
            fill={primaryFill}
            fillOpacity="0.16"
          />
          <path
            d="M32 17C35.8 23.5 39 27.6 39 33C39 37.2 35.9 40.5 32 40.5C28.1 40.5 25 37.2 25 33C25 27.6 28.2 23.5 32 17Z"
            fill={primaryFill}
          />
          <circle cx="32" cy="33" r="2.6" fill={highlight} />
        </>
      );
    case 'cipher_gear':
      return (
        <>
          <circle cx="32" cy="32" r="15.5" stroke={primaryFill} strokeWidth="1.8" strokeDasharray="4 3" />
          <circle cx="32" cy="32" r="10.5" stroke={highlight} strokeWidth="1.1" strokeOpacity="0.7" />
          <circle cx="32" cy="28.5" r="4" fill={primaryFill} />
          <path d="M29.6 31.5H34.4L36 42.5H28L29.6 31.5Z" fill={primaryFill} />
          <circle cx="32" cy="28.5" r="1.4" fill="#0B131A" />
        </>
      );
    case 'crt_ring':
      return (
        <>
          <rect
            x="16"
            y="18"
            width="32"
            height="28"
            rx="7"
            stroke={primaryFill}
            strokeWidth="1.8"
            fill={primaryFill}
            fillOpacity="0.1"
          />
          <line x1="18" y1="26" x2="46" y2="26" stroke={highlight} strokeWidth="0.9" strokeOpacity="0.45" />
          <line x1="18" y1="32" x2="46" y2="32" stroke={primaryFill} strokeWidth="1.2" strokeOpacity="0.7" />
          <line x1="18" y1="38" x2="46" y2="38" stroke={highlight} strokeWidth="0.9" strokeOpacity="0.45" />
          <circle cx="32" cy="32" r="5" stroke={highlight} strokeWidth="1.6" />
          <circle cx="32" cy="32" r="2" fill={highlight} />
        </>
      );
    case 'lantern_seal':
      return (
        <>
          <path d="M25 20H39L42 26V40L37 45H27L22 40V26L25 20Z" stroke={primaryFill} strokeWidth="1.7" fill={primaryFill} fillOpacity="0.14" />
          <path d="M28 16H36M32 13V16" stroke={highlight} strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M32 24.5C34.8 28.4 36.2 31.2 36.2 34.1C36.2 36.7 34.3 38.8 32 38.8C29.7 38.8 27.8 36.7 27.8 34.1C27.8 31.2 29.2 28.4 32 24.5Z"
            fill={highlight}
          />
        </>
      );
    case 'manor_key':
      return (
        <>
          <circle cx="32" cy="23.5" r="7" stroke={primaryFill} strokeWidth="2" />
          <circle cx="32" cy="23.5" r="2.6" fill={highlight} />
          <path d="M32 30.5V47M32 39H38.5M32 43.5H36.5" stroke={primaryFill} strokeWidth="2.1" strokeLinecap="round" />
        </>
      );
    case 'ripple_well':
      return (
        <>
          <ellipse cx="32" cy="39" rx="15" ry="5.5" stroke={primaryFill} strokeWidth="1.4" strokeOpacity="0.85" />
          <ellipse cx="32" cy="39" rx="9" ry="3.1" stroke={highlight} strokeWidth="1.2" strokeOpacity="0.7" />
          <path
            d="M32 16.5C35.2 21.8 37.2 25 37.2 28C37.2 31 34.9 33.2 32 33.2C29.1 33.2 26.8 31 26.8 28C26.8 25 28.8 21.8 32 16.5Z"
            fill={primaryFill}
          />
        </>
      );
    case 'stitched_crest':
      return (
        <>
          <circle cx="32" cy="32" r="14.5" stroke={primaryFill} strokeWidth="1.7" strokeDasharray="3.2 2.4" />
          <circle cx="26.5" cy="26.5" r="2.4" fill={primaryFill} />
          <circle cx="37.5" cy="26.5" r="2.4" fill={primaryFill} />
          <circle cx="26.5" cy="37.5" r="2.4" fill={primaryFill} />
          <circle cx="37.5" cy="37.5" r="2.4" fill={primaryFill} />
          <path d="M26.5 26.5L37.5 37.5M37.5 26.5L26.5 37.5" stroke={highlight} strokeWidth="1.9" strokeLinecap="round" />
        </>
      );
    case 'pine_moon':
      return (
        <>
          <path
            d="M41.5 16.5C36.6 18 33.5 21.8 33.5 26.2C33.5 30.6 36.6 34.4 41.5 35.8C35.6 35.6 31 31.4 31 26.2C31 21 35.6 16.8 41.5 16.5Z"
            fill={highlight}
          />
          <path d="M26 24L33 38H19L26 24Z" fill={primaryFill} />
          <path d="M26 31L35 45H17L26 31Z" fill={primaryFill} fillOpacity="0.85" />
        </>
      );
    case 'eclipse_monochrome':
      return (
        <>
          <circle cx="32" cy="32" r="14.5" stroke={highlight} strokeWidth="1.9" />
          <circle cx="35.5" cy="31" r="11.5" fill="#0B0B0D" />
          <path d="M16 32H11M53 32H48M32 16V11M32 53V48" stroke={primaryFill} strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
    case 'astrolabe':
    default:
      return (
        <>
          <path
            d="M36.8 15.2C28.8 17.6 23.6 24.1 23.6 32C23.6 39.9 28.8 46.4 36.8 48.8C26.4 48.1 18.2 40.9 18.2 32C18.2 23.1 26.4 15.9 36.8 15.2Z"
            fill={primaryFill}
          />
          <path
            d="M39 21.5L41.1 28.3L47.5 30.8L41.1 33.3L39 40.1L36.9 33.3L30.5 30.8L36.9 28.3L39 21.5Z"
            fill={highlight}
          />
        </>
      );
  }
}

export const KarmakuraLogoMark: React.FC<{
  className?: string;
  themeId?: SanctuaryThemeId;
  reactive?: boolean;
}> = ({ className = 'w-9 h-9', themeId: explicitThemeId, reactive = false }) => {
  const uid = useId().replace(/:/g, '');
  const { effectiveThemeId } = useSanctuaryTheme();
  const [pulseTick, setPulseTick] = useState(0);

  useEffect(() => {
    if (!reactive) return;
    return subscribeThemeSwitchEvent(() => {
      setPulseTick((n) => n + 1);
    });
  }, [reactive]);

  const resolvedThemeId = explicitThemeId || (reactive ? effectiveThemeId : 'obsidian_blood');
  const themeCfg = SANCTUARY_THEMES[resolvedThemeId] || SANCTUARY_THEMES.obsidian_blood;

  const strokeGradId = `kk-stroke-${uid}`;
  const bgId = `kk-bg-${uid}`;
  const highlightColor = themeCfg.ledSecondaryHex || '#FFF8E8';

  return (
    <span
      key={reactive ? `${resolvedThemeId}-${pulseTick}` : undefined}
      className={`relative inline-flex items-center justify-center shrink-0 aspect-square ${
        reactive && pulseTick > 0 ? 'theme-emblem-lock-pulse' : ''
      } ${className}`}
    >
      {reactive && pulseTick > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full theme-emblem-ring-burst"
          style={{
            border: `1.5px solid ${themeCfg.ledHex}`,
            boxShadow: `0 0 14px ${themeCfg.ledGlowRgba}`,
          }}
        />
      )}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full shrink-0 aspect-square block transition-transform duration-300"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={strokeGradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={highlightColor} />
            <stop offset="52%" stopColor={themeCfg.ledHex} />
            <stop offset="100%" stopColor={themeCfg.accentHex} />
          </linearGradient>
          <radialGradient id={bgId} cx="32" cy="24" r="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#261E18" />
            <stop offset="68%" stopColor="#14100D" />
            <stop offset="100%" stopColor="#0A0807" />
          </radialGradient>
        </defs>
        <circle
          cx="32"
          cy="32"
          r="29.5"
          fill={`url(#${bgId})`}
          stroke={`url(#${strokeGradId})`}
          strokeWidth="2.2"
        />
        <circle
          cx="32"
          cy="32"
          r="23"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="1"
          strokeOpacity="0.48"
        />
        {renderThemeEmblemGlyph(themeCfg.emblemVariant, `url(#${strokeGradId})`, highlightColor)}
      </svg>
    </span>
  );
};

export const AvatarBadge: React.FC<{
  avatarId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ avatarId, size = 'sm', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const avatar = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
  const dim =
    size === 'lg' ? 'w-14 h-14' : size === 'md' ? 'w-10 h-10' : 'w-8 h-8';

  if (avatar.imageSrc && !imgFailed) {
    return (
      <img
        src={avatar.imageSrc}
        alt={`${avatar.label.en} mystical sanctuary avatar`}
        width={64}
        height={64}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${dim} rounded-xl object-cover border border-slate-300 dark:border-white/15 shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      className={`${dim} rounded-xl inline-flex items-center justify-center border border-slate-300 dark:border-white/15 bg-[#0E1326] text-cyan-300 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="w-3/4 h-3/4" fill="none">
        {avatar.svgType === 'sun' && (
          <>
            <circle cx="16" cy="16" r="5.5" fill="currentColor" />
            <path
              d="M16 4V8M16 24V28M4 16H8M24 16H28M7.5 7.5L10.3 10.3M21.7 21.7L24.5 24.5M24.5 7.5L21.7 10.3M10.3 21.7L7.5 24.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}
        {avatar.svgType === 'naga' && (
          <path
            d="M8 22C8 16 14 16 14 11C14 8 18 7 21 9C24 11 23 16 19 17C16 18 16 22 22 23"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
        {avatar.svgType === 'tiger' && (
          <>
            <path
              d="M8 10L11 13L16 11L21 13L24 10L23 20L16 24L9 20L8 10Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="13" cy="16" r="1.4" fill="currentColor" />
            <circle cx="19" cy="16" r="1.4" fill="currentColor" />
          </>
        )}
        {(avatar.svgType === 'moon' || !avatar.svgType) && (
          <path
            d="M19.5 7.5C14.8 9 12 12.6 12 16.5C12 20.4 14.8 24 19.5 25.5C13.5 25.2 9 21.3 9 16.5C9 11.7 13.5 7.8 19.5 7.5Z"
            fill="currentColor"
          />
        )}
      </svg>
    </span>
  );
};

export const ResilientMedia: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  width?: number;
  height?: number;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  width,
  height,
  loading = 'lazy',
  fetchPriority,
}) => {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 dark:from-[#12182D] dark:to-[#0A0E1C] text-slate-800 dark:text-slate-100 p-6 ${className}`}
      >
        <KarmakuraLogoMark className="w-12 h-12 mb-3" />
        <span className="font-display text-xl font-bold tracking-wide text-center">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};

export const SacredGeometryFigure: React.FC<{
  variant: 'fire' | 'water' | 'air' | 'earth' | 'moon' | 'star' | 'lotus';
  className?: string;
}> = ({ variant, className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
    <circle cx="40" cy="40" r="35" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.4" />
    <circle cx="40" cy="40" r="28" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.2" strokeDasharray="2 3" />
    {variant === 'fire' && (
      <polygon points="40,14 63,56 17,56" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
    )}
    {variant === 'water' && (
      <polygon points="40,66 63,24 17,24" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
    )}
    {variant === 'air' && (
      <>
        <polygon points="40,14 63,56 17,56" stroke="currentColor" strokeWidth="2" />
        <line x1="20" y1="36" x2="60" y2="36" stroke="currentColor" strokeWidth="2" />
      </>
    )}
    {variant === 'earth' && (
      <>
        <polygon points="40,66 63,24 17,24" stroke="currentColor" strokeWidth="2" />
        <line x1="20" y1="45" x2="60" y2="45" stroke="currentColor" strokeWidth="2" />
      </>
    )}
    {variant === 'moon' && (
      <path
        d="M46 18C35 21 29 30 29 40C29 50 35 59 46 62C33 61 23 52 23 40C23 28 33 19 46 18Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.18"
      />
    )}
    {variant === 'star' && (
      <path
        d="M40 14L44.5 35.5L66 40L44.5 44.5L40 66L35.5 44.5L14 40L35.5 35.5L40 14Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.15"
      />
    )}
    {variant === 'lotus' && (
      <>
        <path d="M40 18C47 28 47 42 40 54C33 42 33 28 40 18Z" stroke="currentColor" strokeWidth="1.9" />
        <path d="M40 54C28 48 22 38 22 28C32 32 38 42 40 54Z" stroke="currentColor" strokeWidth="1.9" />
        <path d="M40 54C52 48 58 38 58 28C48 32 42 42 40 54Z" stroke="currentColor" strokeWidth="1.9" />
      </>
    )}
  </svg>
);
