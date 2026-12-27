import React, { useEffect, useRef, useState } from 'react';
import { Language, TarotCardData } from '../types';
import { t } from '../lib/i18n';
import { getTarotAssetManifestEntry, TarotDeckTheme } from '../lib/tarotDeckManifest';

/**
 * Per-card symbolic vector motif so every Major Arcana card displays recognizable
 * symbolic iconography in Cute, Classic, or Gothic style even before .webp artwork
 * is placed in `/assets/tarot/{deck}/{card-id}.webp`.
 */
const ArcanaEmblemSvg: React.FC<{
  cardId: number;
  deck: TarotDeckTheme;
  className?: string;
}> = ({ cardId, deck, className = 'w-24 h-24' }) => {
  const stroke =
    deck === 'cute' ? '#7E5784' : deck === 'gothic' ? '#E8DFD1' : '#3C2D1B';
  const accent =
    deck === 'cute' ? '#F39CB8' : deck === 'gothic' ? '#C73A4E' : '#B58B42';
  const softFill =
    deck === 'cute' ? '#FFE4EE' : deck === 'gothic' ? '#2A1219' : '#E7D8B6';
  const sw = deck === 'cute' ? 2.2 : deck === 'gothic' ? 1.55 : 1.5;

  const renderCoreMotif = () => {
    switch (cardId) {
      case 0: // The Fool — cliff sun & blossom
        return (
          <>
            <circle cx="50" cy="30" r="10" fill={softFill} stroke={accent} strokeWidth={sw} />
            <path d="M50 14v4M50 42v4M34 30h4M62 30h4M39 19l3 3M58 38l3 3M61 19l-3 3M42 38l-3 3" stroke={accent} strokeWidth={sw} strokeLinecap="round" />
            <path d="M22 76 L46 56 L62 68 L78 60 L78 82 L22 82 Z" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <circle cx="48" cy="48" r="5" fill={accent} opacity="0.85" />
          </>
        );
      case 1: // The Magician — infinity & vertical wand
        return (
          <>
            <path d="M32 32 C32 24, 44 24, 50 32 C56 40, 68 40, 68 32 C68 24, 56 24, 50 32 C44 40, 32 40, 32 32 Z" fill="none" stroke={accent} strokeWidth={sw + 0.3} />
            <line x1="50" y1="45" x2="50" y2="80" stroke={stroke} strokeWidth={sw + 0.4} strokeLinecap="round" />
            <polygon points="50,41 54,48 50,55 46,48" fill={accent} />
            <circle cx="32" cy="64" r="5" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <polygon points="68,58 74,69 62,69" fill={softFill} stroke={stroke} strokeWidth={sw} />
          </>
        );
      case 2: // High Priestess — twin pillars & crescent moon
        return (
          <>
            <rect x="24" y="24" width="11" height="54" rx="2" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <rect x="65" y="24" width="11" height="54" rx="2" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <path d="M56 34 A15 15 0 1 0 56 64 A11 11 0 1 1 56 34 Z" fill={accent} stroke={stroke} strokeWidth={sw * 0.7} />
            <circle cx="50" cy="72" r="4" fill={softFill} stroke={accent} strokeWidth={sw} />
          </>
        );
      case 3: // The Empress — crown of stars & Venus emblem
        return (
          <>
            <path d="M28 40 L36 25 L50 34 L64 25 L72 40 Z" fill={softFill} stroke={accent} strokeWidth={sw} strokeLinejoin="round" />
            <circle cx="50" cy="56" r="12" fill="none" stroke={stroke} strokeWidth={sw} />
            <line x1="50" y1="68" x2="50" y2="82" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
            <line x1="42" y1="75" x2="58" y2="75" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          </>
        );
      case 4: // The Emperor — sovereign throne & orb
        return (
          <>
            <rect x="30" y="26" width="40" height="52" rx="3" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <circle cx="50" cy="46" r="11" fill="none" stroke={accent} strokeWidth={sw} />
            <line x1="50" y1="35" x2="50" y2="57" stroke={accent} strokeWidth={sw} />
            <line x1="39" y1="46" x2="61" y2="46" stroke={accent} strokeWidth={sw} />
            <path d="M36 68 H64" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          </>
        );
      case 5: // The Hierophant — crossed sacred keys
        return (
          <>
            <line x1="30" y1="72" x2="70" y2="30" stroke={stroke} strokeWidth={sw + 0.5} strokeLinecap="round" />
            <line x1="70" y1="72" x2="30" y2="30" stroke={accent} strokeWidth={sw + 0.5} strokeLinecap="round" />
            <circle cx="30" cy="72" r="7" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <circle cx="70" cy="72" r="7" fill={softFill} stroke={accent} strokeWidth={sw} />
            <circle cx="50" cy="24" r="5" fill={accent} />
          </>
        );
      case 6: // The Lovers — twin hearts / solar union
        return (
          <>
            <circle cx="50" cy="26" r="8" fill={accent} opacity="0.85" />
            <path d="M50 76 C50 76 24 60 24 44 C24 35 32 30 39 34 C44 37 48 41 50 45 C52 41 56 37 61 34 C68 30 76 35 76 44 C76 60 50 76 50 76 Z" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          </>
        );
      case 7: // The Chariot — canopy & twin wheels
        return (
          <>
            <path d="M26 30 H74 L68 58 H32 Z" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <polygon points="50,35 54,44 63,44 56,50 58,58 50,53 42,58 44,50 37,44 46,44" fill={accent} />
            <circle cx="32" cy="70" r="9" fill="none" stroke={stroke} strokeWidth={sw} />
            <circle cx="68" cy="70" r="9" fill="none" stroke={stroke} strokeWidth={sw} />
          </>
        );
      case 8: // Strength — lemniscate & radiant emblem
        return (
          <>
            <path d="M32 28 C32 21, 44 21, 50 28 C56 35, 68 35, 68 28 C68 21, 56 21, 50 28 C44 35, 32 35, 32 28 Z" fill="none" stroke={accent} strokeWidth={sw + 0.3} />
            <circle cx="50" cy="58" r="18" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <circle cx="50" cy="58" r="9" fill="none" stroke={accent} strokeWidth={sw} />
            <circle cx="50" cy="58" r="3" fill={accent} />
          </>
        );
      case 9: // The Hermit — glowing star lantern
        return (
          <>
            <path d="M40 24 H60" stroke={stroke} strokeWidth={sw + 0.4} strokeLinecap="round" />
            <polygon points="36,36 64,36 60,74 40,74" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <polygon points="50,43 54,53 63,55 54,58 50,67 46,58 37,55 46,53" fill={accent} />
            <line x1="50" y1="24" x2="50" y2="36" stroke={stroke} strokeWidth={sw} />
          </>
        );
      case 10: // Wheel of Fortune — eight-spoke wheel
        return (
          <>
            <circle cx="50" cy="50" r="26" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <circle cx="50" cy="50" r="16" fill="none" stroke={accent} strokeWidth={sw} />
            <line x1="50" y1="24" x2="50" y2="76" stroke={stroke} strokeWidth={sw * 0.85} />
            <line x1="24" y1="50" x2="76" y2="50" stroke={stroke} strokeWidth={sw * 0.85} />
            <line x1="32" y1="32" x2="68" y2="68" stroke={accent} strokeWidth={sw * 0.85} />
            <line x1="68" y1="32" x2="32" y2="68" stroke={accent} strokeWidth={sw * 0.85} />
            <circle cx="50" cy="50" r="5" fill={accent} />
          </>
        );
      case 11: // Justice — sword & balanced scales
        return (
          <>
            <line x1="50" y1="20" x2="50" y2="80" stroke={stroke} strokeWidth={sw + 0.3} strokeLinecap="round" />
            <line x1="26" y1="38" x2="74" y2="38" stroke={accent} strokeWidth={sw + 0.2} strokeLinecap="round" />
            <path d="M26 38 L18 58 H34 Z" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <path d="M74 38 L66 58 H82 Z" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          </>
        );
      case 12: // The Hanged Man — inverted triangle & halo
        return (
          <>
            <line x1="24" y1="24" x2="76" y2="24" stroke={stroke} strokeWidth={sw + 0.5} strokeLinecap="round" />
            <line x1="50" y1="24" x2="50" y2="48" stroke={stroke} strokeWidth={sw} />
            <polygon points="36,44 64,44 50,68" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <circle cx="50" cy="72" r="9" fill="none" stroke={accent} strokeWidth={sw} strokeDasharray="3 2" />
            <circle cx="50" cy="72" r="4" fill={accent} />
          </>
        );
      case 13: // Death — mystic pale rose & crescent eclipse
        return (
          <>
            <circle cx="50" cy="48" r="22" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <circle cx="50" cy="48" r="10" fill={accent} opacity="0.88" />
            <path d="M50 26 C56 36, 56 60, 50 70 C44 60, 44 36, 50 26 Z" fill="none" stroke={stroke} strokeWidth={sw * 0.9} />
            <path d="M28 48 C38 42, 62 42, 72 48 C62 54, 38 54, 28 48 Z" fill="none" stroke={stroke} strokeWidth={sw * 0.9} />
            <line x1="26" y1="76" x2="74" y2="76" stroke={accent} strokeWidth={sw} strokeLinecap="round" />
          </>
        );
      case 14: // Temperance — twin chalices & flowing arc
        return (
          <>
            <polygon points="24,32 42,32 37,48 29,48" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <polygon points="58,56 76,56 71,72 63,72" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <path d="M36 44 C46 44, 54 58, 64 58" fill="none" stroke={accent} strokeWidth={sw + 0.6} strokeLinecap="round" />
            <path d="M39 40 C49 40, 56 54, 66 54" fill="none" stroke={accent} strokeWidth={sw * 0.7} strokeDasharray="3 3" />
          </>
        );
      case 15: // The Devil — twin rings & radiant torch
        return (
          <>
            <polygon points="50,20 57,34 43,34" fill={accent} />
            <line x1="50" y1="34" x2="50" y2="54" stroke={stroke} strokeWidth={sw + 0.4} strokeLinecap="round" />
            <circle cx="36" cy="64" r="11" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <circle cx="64" cy="64" r="11" fill={softFill} stroke={accent} strokeWidth={sw} />
          </>
        );
      case 16: // The Tower — stone spire & lightning bolt
        return (
          <>
            <rect x="38" y="38" width="24" height="42" rx="2" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <path d="M34 38 L40 28 L50 34 L60 28 L66 38 Z" fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <polyline points="72,18 54,38 64,40 44,60" fill="none" stroke={accent} strokeWidth={sw + 0.8} strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 17: // The Star — eight-point guiding star & ripples
        return (
          <>
            <polygon points="50,18 55,38 74,42 55,47 50,66 45,47 26,42 45,38" fill={accent} stroke={stroke} strokeWidth={sw * 0.65} strokeLinejoin="round" />
            <circle cx="28" cy="26" r="2.5" fill={accent} />
            <circle cx="72" cy="26" r="2.5" fill={accent} />
            <path d="M24 74 Q37 69 50 74 T76 74" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
            <path d="M30 81 Q40 77 50 81 T70 81" fill="none" stroke={accent} strokeWidth={sw * 0.9} strokeLinecap="round" />
          </>
        );
      case 18: // The Moon — lunar orb & twin towers
        return (
          <>
            <circle cx="50" cy="34" r="14" fill={softFill} stroke={accent} strokeWidth={sw} />
            <path d="M54 22 A12 12 0 0 0 54 46 A9 9 0 0 1 54 22 Z" fill={accent} />
            <rect x="24" y="52" width="12" height="28" rx="1.5" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <rect x="64" y="52" width="12" height="28" rx="1.5" fill={softFill} stroke={stroke} strokeWidth={sw} />
            <path d="M44 80 Q50 64 56 80" fill="none" stroke={accent} strokeWidth={sw} />
          </>
        );
      case 19: // The Sun — radiant solar disk
        return (
          <>
            <circle cx="50" cy="50" r="16" fill={softFill} stroke={accent} strokeWidth={sw + 0.3} />
            <circle cx="50" cy="50" r="8" fill={accent} opacity="0.85" />
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 50 + Math.cos(angle) * 20;
              const y1 = 50 + Math.sin(angle) * 20;
              const x2 = 50 + Math.cos(angle) * (i % 2 === 0 ? 31 : 26);
              const y2 = 50 + Math.sin(angle) * (i % 2 === 0 ? 31 : 26);
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={i % 2 === 0 ? accent : stroke}
                  strokeWidth={sw}
                  strokeLinecap="round"
                />
              );
            })}
          </>
        );
      case 20: // Judgement — wings & awakening trumpet
        return (
          <>
            <path d="M50 38 C38 24, 24 28, 22 44 C32 42, 40 46, 50 52 C60 46, 68 42, 78 44 C76 28, 62 24, 50 38 Z" fill={softFill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <line x1="50" y1="22" x2="50" y2="74" stroke={accent} strokeWidth={sw + 0.4} strokeLinecap="round" />
            <polygon points="43,72 57,72 50,82" fill={accent} />
          </>
        );
      case 21: // The World — laurel wreath & cosmic center
      default:
        return (
          <>
            <ellipse cx="50" cy="50" rx="22" ry="29" fill={softFill} stroke={accent} strokeWidth={sw + 0.3} />
            <ellipse cx="50" cy="50" rx="15" ry="22" fill="none" stroke={stroke} strokeWidth={sw * 0.85} strokeDasharray="4 3" />
            <polygon points="50,36 55,48 64,50 55,52 50,64 45,52 36,50 45,48" fill={accent} />
            <circle cx="24" cy="24" r="3" fill={stroke} />
            <circle cx="76" cy="24" r="3" fill={stroke} />
            <circle cx="24" cy="76" r="3" fill={stroke} />
            <circle cx="76" cy="76" r="3" fill={stroke} />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {deck === 'cute' && (
        <>
          <circle cx="20" cy="20" r="2.2" fill="#F5A9C4" />
          <circle cx="82" cy="24" r="1.8" fill="#B5A4F2" />
          <path d="M80 74 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2 z" fill="#F6C873" />
          <path d="M18 70 l1.5 3 3 1.5 -3 1.5 -1.5 3 -1.5 -3 -3 -1.5 3 -1.5 z" fill="#B5A4F2" />
        </>
      )}
      {deck === 'gothic' && (
        <>
          <path d="M12 24 V12 H24 M76 12 H88 V24 M12 76 V88 H24 M76 88 H88 V76" fill="none" stroke="#9B2C3E" strokeWidth="1.6" />
          <circle cx="50" cy="11" r="2.2" fill="#C73A4E" />
          <circle cx="50" cy="89" r="2.2" fill="#C73A4E" />
        </>
      )}
      {deck === 'classic' && (
        <>
          <rect x="8" y="8" width="84" height="84" rx="2" fill="none" stroke="#B58B42" strokeWidth="1" strokeDasharray="2 2" opacity="0.65" />
        </>
      )}
      {renderCoreMotif()}
    </svg>
  );
};

/**
 * Deck-styled Tarot card-back used in both the interactive deck fan and undrawn spread slots.
 * Never renders blank even if `/assets/tarot/{deck}/card-back.webp` is not yet generated.
 */
export const TarotDeckCardBack: React.FC<{
  deck: TarotDeckTheme;
  slotNumber: number;
  positionLabel?: string;
  tapHint?: string;
  compact?: boolean;
}> = ({ deck, slotNumber, positionLabel, tapHint, compact = false }) => {
  const frameClass =
    deck === 'cute'
      ? 'bg-gradient-to-b from-[#FFF5F9] via-[#F9EEFB] to-[#EEF4FF] text-[#6B4A73] border-[#E7B5CA]'
      : deck === 'gothic'
        ? 'bg-gradient-to-b from-[#140E18] via-[#0B080E] to-[#050307] text-[#E6DDD0] border-[#8A293B]/65'
        : 'bg-gradient-to-b from-[#192447] via-[#121A34] to-[#0B1022] text-[#E8CD82] border-[#C6A052]/60';

  const innerBorderClass =
    deck === 'cute'
      ? 'border-[#E6A9C5]/70 rounded-xl'
      : deck === 'gothic'
        ? 'border-[#9E2E42]/45 rounded-md'
        : 'border-[#D4AF6A]/45 rounded-lg';

  return (
    <div className={`relative w-full h-full overflow-hidden border ${frameClass}`}>
      <div
        aria-hidden="true"
        className={`absolute ${compact ? 'inset-1.5' : 'inset-2.5'} border pointer-events-none ${innerBorderClass}`}
      />
      {!compact && (
        <div
          aria-hidden="true"
          className={`absolute inset-4 border border-dashed pointer-events-none ${
            deck === 'cute'
              ? 'border-[#C9B3EC]/55 rounded-lg'
              : deck === 'gothic'
                ? 'border-[#E8DFD1]/20 rounded-sm'
                : 'border-[#D4AF6A]/25 rounded-md'
          }`}
        />
      )}

      <div className={`relative z-10 h-full flex flex-col items-center justify-between text-center ${compact ? 'py-2.5 px-1' : 'p-4'}`}>
        <div
          className={`font-mono-tabular tracking-[0.2em] uppercase ${
            compact ? 'text-[10px]' : 'text-[11px]'
          } ${
            deck === 'cute'
              ? 'text-[#9B6B9E]'
              : deck === 'gothic'
                ? 'text-[#D66A7A]'
                : 'text-[#E5C878]/85'
          }`}
        >
          {String(slotNumber).padStart(2, '0')}
        </div>

        <div className="flex flex-col items-center gap-1.5">
          {/* Deck-specific Card-Back Crest SVG */}
          {deck === 'cute' ? (
            <svg viewBox="0 0 64 64" className={compact ? 'w-9 h-9' : 'w-12 h-12'} aria-hidden="true">
              <circle cx="32" cy="32" r="21" fill="#FFE6F0" stroke="#DF95B7" strokeWidth="2" />
              <path d="M36 19 A12 12 0 1 0 36 45 A9 9 0 1 1 36 19 Z" fill="#F4B966" stroke="#B7794B" strokeWidth="1.5" />
              <path d="M44 20 l1.8 3.6 3.6 1.8 -3.6 1.8 -1.8 3.6 -1.8 -3.6 -3.6 -1.8 3.6 -1.8 z" fill="#C49BF2" />
              <circle cx="20" cy="21" r="2" fill="#F39CB8" />
            </svg>
          ) : deck === 'gothic' ? (
            <svg viewBox="0 0 64 64" className={compact ? 'w-9 h-9' : 'w-12 h-12'} aria-hidden="true">
              <polygon points="32,8 52,32 32,56 12,32" fill="#180D14" stroke="#A63246" strokeWidth="1.6" />
              <circle cx="32" cy="28" r="8" fill="#E8DFD1" opacity="0.9" />
              <circle cx="29" cy="27" r="1.7" fill="#140B10" />
              <circle cx="35" cy="27" r="1.7" fill="#140B10" />
              <path d="M28 35 H36 M30 35 V39 M34 35 V39" stroke="#E8DFD1" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M22 44 L42 44" stroke="#C73A4E" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 64 64" className={compact ? 'w-9 h-9' : 'w-12 h-12'} aria-hidden="true">
              <circle cx="32" cy="32" r="22" fill="none" stroke="#D4AF6A" strokeWidth="1.4" />
              <polygon points="32,12 37,27 52,32 37,37 32,52 27,37 12,32 27,27" fill="none" stroke="#E8CD82" strokeWidth="1.4" />
              <circle cx="32" cy="32" r="5" fill="#D4AF6A" opacity="0.85" />
            </svg>
          )}

          {positionLabel && (
            <div
              className={`text-xs font-display font-semibold ${
                deck === 'cute'
                  ? 'text-[#5A3A61]'
                  : deck === 'gothic'
                    ? 'text-[#F0E6D8]'
                    : 'text-[#FAF2DF]'
              }`}
            >
              {positionLabel}
            </div>
          )}
        </div>

        <div
          className={`${compact ? 'text-[9px] tracking-[0.22em]' : 'text-[11px] tracking-wide'} font-semibold ${
            deck === 'cute'
              ? 'text-[#9F6896]'
              : deck === 'gothic'
                ? 'text-[#D89FA8]'
                : 'text-[#D8BC74]/90'
          }`}
        >
          {tapHint || 'KARMA'}
        </div>
      </div>
    </div>
  );
};

/**
 * Multi-deck Tarot card face reading from `/assets/tarot/{deck}/{card-id}.webp`
 * where each illustration carries only the top border Roman numeral (0–XXI)
 * and a blank bottom banner, allowing localized card titles to be overlaid
 * dynamically in any language. The SVG emblem fallback renders strictly if
 * a card image fails to load.
 */
export const TarotDeckCardFace: React.FC<{
  deck: TarotDeckTheme;
  card: TarotCardData;
  reversed: boolean;
  lang: Language;
  positionLabel?: string;
}> = ({ deck, card, reversed, lang, positionLabel }) => {
  const asset = getTarotAssetManifestEntry(deck, card);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgState, setImgState] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setImgState('loaded');
    } else {
      setImgState('loading');
    }
  }, [asset.assetPath]);

  const orientationLabel = reversed
    ? t(lang, { th: 'กลับหัว', ja: '逆位置', ko: '역방향', zh: '逆位', vi: 'Ngược', hi: 'उल्टा', es: 'Invertida', en: 'Reversed' })
    : t(lang, { th: 'ตั้งตรง', ja: '正位置', ko: '정방향', zh: '正位', vi: 'Xuôi', hi: 'सीधा', es: 'Derecho', en: 'Upright' });

  const frameSurface =
    deck === 'cute'
      ? 'bg-gradient-to-b from-[#FFF6FA] via-[#FDF3FA] to-[#F2F6FF]'
      : deck === 'gothic'
        ? 'bg-gradient-to-b from-[#17101B] via-[#0D0910] to-[#060408]'
        : 'bg-gradient-to-b from-[#F5EBD4] via-[#EFE1C3] to-[#E5D3AD]';

  const innerFrameBorder =
    deck === 'cute'
      ? 'border-2 border-[#ECB8CF] rounded-xl'
      : deck === 'gothic'
        ? 'border border-[#9A2D41]/70 rounded-md'
        : 'border border-[#9A7A42]/75 rounded-sm';

  const orientationBadgeClass = reversed
    ? deck === 'cute'
      ? 'bg-[#FFE5EC]/95 text-[#9A2347] border border-[#F0A4BC] shadow-sm'
      : deck === 'gothic'
        ? 'bg-[#641323]/95 text-[#FFE0E6] border border-[#D94A60]/80 shadow-sm'
        : 'bg-[#7A2E1D]/92 text-[#FFF7EE] border border-[#D7A27A]/60 shadow-sm'
    : deck === 'cute'
      ? 'bg-[#EAF9F0]/95 text-[#1B6140] border border-[#A8DEC2] shadow-sm'
      : deck === 'gothic'
        ? 'bg-[#17121D]/92 text-[#EFE5D5] border border-[#C73A4E]/55 shadow-sm'
        : 'bg-[#2C4A3B]/90 text-[#F7F1E2] border border-[#C6A052]/55 shadow-sm';

  const titleBannerClass =
    deck === 'cute'
      ? 'bg-[#FFFBF6]/94 text-[#4B3253] border border-[#E7B6CC] rounded-xl shadow-xs backdrop-blur-[2px]'
      : deck === 'gothic'
        ? 'bg-[#0C0810]/94 text-[#F3E9DB] border border-[#9E2E42]/75 rounded-sm shadow-sm backdrop-blur-[2px]'
        : 'bg-[#F6EBD4]/95 text-[#2C1F10] border border-[#8E6D35]/80 rounded-xs shadow-xs backdrop-blur-[2px]';

  const showFallbackSvg = imgState === 'error';

  return (
    <div className={`relative aspect-[3/4] w-full overflow-hidden ${frameSurface}`}>
      {/* Subtle Deck-Matched Shimmer While WebP Artwork Loads */}
      {imgState === 'loading' && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 animate-pulse ${
            deck === 'cute'
              ? 'bg-gradient-to-br from-[#FFF4F9] via-[#F7ECFC] to-[#EEF5FF]'
              : deck === 'gothic'
                ? 'bg-gradient-to-br from-[#19111E] via-[#0F0A14] to-[#1D0D14]'
                : 'bg-gradient-to-br from-[#F4E9CF] via-[#EAD8B2] to-[#DFC89A]'
          }`}
        />
      )}

      {/* SVG Fallback Layer — Rendered Strictly When Card Artwork Fails to Load */}
      {showFallbackSvg && (
        <div
          aria-hidden="true"
          className={`absolute inset-2 flex flex-col items-center justify-center overflow-hidden ${innerFrameBorder}`}
        >
          {deck === 'gothic' && (
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(199,58,78,0.18),transparent_68%)]" />
          )}
          {deck === 'cute' && (
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.85),transparent_70%)]" />
          )}
          {deck === 'classic' && (
            <div className="pointer-events-none absolute inset-1.5 border border-[#B59254]/45" />
          )}

          <div
            className={`transition-transform duration-500 ${reversed ? 'rotate-180' : ''}`}
          >
            <ArcanaEmblemSvg cardId={card.id} deck={deck} className="w-28 h-28 sm:w-32 sm:h-32" />
          </div>
        </div>
      )}

      {/* Primary Illustrated Artwork Layer (`/assets/tarot/{deck}/{card-id}.webp`) */}
      {!showFallbackSvg && (
        <img
          ref={imgRef}
          src={asset.assetPath}
          alt={`${card.numeral} ${card.name[lang]} — ${deck} Major Arcana Tarot card (${reversed ? 'Reversed' : 'Upright'}) on Karmakura`}
          width={672}
          height={900}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImgState('loaded')}
          onError={() => setImgState('error')}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
            reversed ? 'rotate-180' : ''
          } ${imgState === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      {/* Crisp Corner Status Row (Top Numeral on Fallback or Reversed + Upright/Reversed Corner Badge) */}
      <div className="relative z-10 h-full flex flex-col justify-between p-2.5 sm:p-3">
        <div className="flex items-start justify-between gap-1.5">
          {showFallbackSvg || reversed ? (
            <span
              className={`px-2 py-0.5 rounded text-xs font-semibold tracking-wider ${
                deck === 'classic' ? 'font-display' : 'font-mono-tabular'
              } ${
                deck === 'cute'
                  ? 'bg-white/90 text-[#6A4573] border border-[#E7B6CC] shadow-xs'
                  : deck === 'gothic'
                    ? 'bg-[#120C16]/92 text-[#E8DFD1] border border-[#8A293B]/65 shadow-xs'
                    : 'bg-[#F5EBD4]/94 text-[#3A2916] border border-[#B08E50]/65 shadow-xs'
              }`}
            >
              {card.numeral}
            </span>
          ) : (
            <span aria-hidden="true" />
          )}

          <span
            className={`px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold tracking-wide leading-tight ${orientationBadgeClass}`}
          >
            {reversed ? '↓ ' : '↑ '}
            {orientationLabel}
          </span>
        </div>

        {/* Dynamic International Localized Bottom Title Banner Overlay */}
        <div className={`mx-1.5 sm:mx-2 mb-1 sm:mb-1.5 px-2.5 py-1.5 text-center space-y-0.5 ${titleBannerClass}`}>
          {positionLabel && (
            <div
              className={`text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider leading-tight ${
                deck === 'cute'
                  ? 'text-[#9F5F8E]'
                  : deck === 'gothic'
                    ? 'text-[#DE7082]'
                    : 'text-[#845F28]'
              }`}
            >
              {positionLabel}
            </div>
          )}
          <div className="font-display text-xs sm:text-sm font-semibold leading-snug whitespace-normal">
            {card.name[lang]}
          </div>
        </div>
      </div>
    </div>
  );
};
