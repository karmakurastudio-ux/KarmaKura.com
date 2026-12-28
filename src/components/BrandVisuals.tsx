import React, { useEffect, useId, useState } from 'react';
import { AVATARS } from '../lib/i18n';
import {
  DEFAULT_SANCTUARY_THEME_ID,
  SANCTUARY_THEMES,
  SanctuaryThemeId,
  subscribeThemeSwitchEvent,
  ThemeEmblemVariant,
  useSanctuaryTheme,
} from '../lib/sanctuaryThemes';

function renderThemeEmblemGlyph(
  variant: ThemeEmblemVariant,
  primaryFill: string,
  highlight: string,
  isLight: boolean
) {
  switch (variant) {
    case 'olive_dove':
      return (
        <>
          {/* Olive sprig curve */}
          <path
            d="M19 39C24 38 30 35 37 30"
            stroke="#6F8B5F"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <ellipse cx="22" cy="36.5" rx="2.8" ry="1.4" transform="rotate(-34 22 36.5)" fill="#7A9A68" />
          <ellipse cx="26.5" cy="39.5" rx="2.6" ry="1.3" transform="rotate(20 26.5 39.5)" fill="#6F8B5F" />
          <ellipse cx="30" cy="33" rx="2.4" ry="1.2" transform="rotate(-48 30 33)" fill="#7A9A68" />
          {/* Graceful white dove silhouette */}
          <path
            d="M44 26C41 25.5 39 27 37.5 29C35.5 24 31.5 18 25.5 16.5C27.5 21 28 24.5 26 27.5C22.5 26.5 18.5 25 15.5 23.5C17 28 19.5 31.5 23.5 33.5C26 37 30.5 38.5 34.5 37.5C38 36.5 40.8 33.2 42 29.8L46 28.4L44 26Z"
            fill={isLight ? '#FFFFFF' : '#FBF9F6'}
            stroke={isLight ? '#D985A7' : primaryFill}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="40.5" cy="27.8" r="1" fill="#231F20" />
          <circle cx="32" cy="32" r="0" fill={highlight} />
        </>
      );
    case 'abyssal_sonar':
      return (
        <>
          <circle cx="32" cy="32" r="16" stroke={primaryFill} strokeWidth="1.3" strokeOpacity="0.6" />
          <circle cx="32" cy="32" r="10.5" stroke={highlight} strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="32" cy="32" r="5" fill={primaryFill} fillOpacity="0.28" stroke={highlight} strokeWidth="1.5" />
          <path d="M32 32L44.5 20.5" stroke={highlight} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.2" fill="#EEF3FB" />
          <circle cx="41.5" cy="23.2" r="1.7" fill="#A7C8F7" />
        </>
      );
    case 'fern_crest':
      return (
        <>
          <path d="M32 49C32 37 32.8 25 35.5 14" stroke={primaryFill} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32.4 41L23 36.5M32.6 35.5L22.5 30.2M33 29.8L24.5 24.5M33.8 24.2L27.2 19.5" stroke={highlight} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M32.4 41L41.5 36.5M32.6 35.5L42.5 30.2M33 29.8L41.5 24.5M33.8 24.2L39.8 19.5" stroke={primaryFill} strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="23.5" cy="36.2" rx="3.2" ry="1.4" transform="rotate(24 23.5 36.2)" fill={highlight} fillOpacity="0.6" />
          <ellipse cx="41" cy="36.2" rx="3.2" ry="1.4" transform="rotate(-24 41 36.2)" fill={primaryFill} fillOpacity="0.6" />
          <ellipse cx="24" cy="30" rx="2.9" ry="1.3" transform="rotate(28 24 30)" fill={highlight} fillOpacity="0.55" />
          <ellipse cx="41.2" cy="30" rx="2.9" ry="1.3" transform="rotate(-28 41.2 30)" fill={primaryFill} fillOpacity="0.55" />
        </>
      );
    case 'ossuary_seal':
    default:
      return (
        <>
          {/* Minimal geometric cardinal star ticks */}
          <path
            d="M32 10.5V14M32 50V53.5M10.5 32H14M50 32H53.5"
            stroke={primaryFill}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.82"
          />
          {/* Zenith diamond star */}
          <path
            d="M32 14.5L33.8 18.2L37.5 20L33.8 21.8L32 25.5L30.2 21.8L26.5 20L30.2 18.2Z"
            fill={primaryFill}
          />
          {/* Delicate crescent moon cradling the celestial eye */}
          <path
            d="M18.5 36.5C21 44 26.8 48.2 32 48.2C37.2 48.2 43 44 45.5 36.5C41.5 41.2 37.2 43.4 32 43.4C26.8 43.4 22.5 41.2 18.5 36.5Z"
            fill={primaryFill}
            fillOpacity="0.92"
          />
          {/* Refined geometric almond eye */}
          <path
            d="M16.5 32.5C20.8 25.8 26 23 32 23C38 23 43.2 25.8 47.5 32.5C43.2 39.2 38 42 32 42C26 42 20.8 39.2 16.5 32.5Z"
            fill="none"
            stroke={primaryFill}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Fine inner iris & radiant pinpoint pupil */}
          <circle
            cx="32"
            cy="32.5"
            r="5.6"
            stroke={primaryFill}
            strokeWidth="1.4"
            fill={primaryFill}
            fillOpacity="0.14"
          />
          <circle cx="32" cy="32.5" r="2.2" fill={highlight} />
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

  const resolvedThemeId = explicitThemeId || (reactive ? effectiveThemeId : DEFAULT_SANCTUARY_THEME_ID);
  const themeCfg = SANCTUARY_THEMES[resolvedThemeId] || SANCTUARY_THEMES[DEFAULT_SANCTUARY_THEME_ID];
  const isLight = themeCfg.isLight;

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
            {isLight ? (
              <>
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="68%" stopColor="#FAF3F5" />
                <stop offset="100%" stopColor="#F3E4EA" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor={themeCfg.surfaceSecondaryHex} />
                <stop offset="68%" stopColor={themeCfg.surfaceHex} />
                <stop offset="100%" stopColor="#070607" />
              </>
            )}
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
        {renderThemeEmblemGlyph(themeCfg.emblemVariant, `url(#${strokeGradId})`, highlightColor, isLight)}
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

  useEffect(() => {
    setImgFailed(false);
  }, [avatarId]);

  const dim =
    size === 'lg' ? 'w-14 h-14' : size === 'md' ? 'w-10 h-10' : 'w-8 h-8';

  if (avatar.imageSrc && !imgFailed) {
    return (
      <img
        src={avatar.imageSrc}
        alt={`${avatar.label.en} mystical sanctuary avatar`}
        width={64}
        height={64}
        loading="eager"
        decoding="sync"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${dim} block rounded-xl object-cover bg-[#1E1914] border border-slate-300 dark:border-white/15 shrink-0 ${className}`}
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
