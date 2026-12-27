import React, { useState } from 'react';
import { AVATARS } from '../lib/i18n';

export const KarmakuraLogoMark: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="kk-sacred-gold" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F3E0B2" />
        <stop offset="50%" stopColor="#D4AF6A" />
        <stop offset="100%" stopColor="#A68241" />
      </linearGradient>
    </defs>
    <rect
      x="2"
      y="2"
      width="60"
      height="60"
      rx="14"
      className="fill-[#121626]"
      stroke="url(#kk-sacred-gold)"
      strokeWidth="2"
    />
    <circle cx="32" cy="32" r="20.5" stroke="url(#kk-sacred-gold)" strokeWidth="1.15" strokeOpacity="0.45" />
    <path
      d="M37 15.5C29 17.8 24 24.2 24 32C24 39.8 29 46.2 37 48.5C26.8 47.8 18.5 40.8 18.5 32C18.5 23.2 26.8 16.2 37 15.5Z"
      fill="url(#kk-sacred-gold)"
    />
    <path
      d="M38.5 22.5L40.5 28.8L46.5 31L40.5 33.2L38.5 39.5L36.5 33.2L30.5 31L36.5 28.8L38.5 22.5Z"
      fill="#F7F1E3"
    />
  </svg>
);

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
