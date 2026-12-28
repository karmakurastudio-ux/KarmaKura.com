import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import {
  hasAudioCuePlayed,
  hasUserUnlockedAudio,
  markAudioCuePlayed,
  markUserAudioUnlocked,
  speakText,
  stopSpeaking,
  subscribeSpeechSync,
} from '../lib/soundAndVoice';

export interface PaginatedSlideReaderProps {
  /** Unique key per reading/card so pagination & narration reset cleanly */
  readingKey: string | number;
  /** Full text to auto-paginate into calm 35–45 word slides */
  text: string;
  /** Optional alternate narration string; when omitted, each slide speaks its own visible text in lockstep */
  lang: Language;
  accentHex?: string;
  /** Typing speed in ms per character (calm reading pace: 35–45ms/char) */
  speedMs?: number;
  /** Auto-trigger TTS narration on reveal once user audio is unlocked */
  autoSpeak?: boolean;
  /** Persistent cookie key so automatic narration plays at most once per section */
  audioSectionKey?: string;
  /** Play subtle singing bowl chime on first slide narration */
  playBowlChime?: boolean;
  /** Optional dark gothic surface override */
  darkSurface?: boolean;
  /** Callback when speech active state changes */
  onSpeechChange?: (speaking: boolean) => void;
  /** Optional custom font/text class */
  textClassName?: string;
}

const CJK_OR_THAI_LANGS = new Set<Language>(['th', 'ja', 'zh']);

/**
 * Splits long readings into calm, balanced slides (~35–45 words per slide for spaced
 * languages, ~90–120 chars for Thai/Japanese/Chinese) without breaking sentences mid-thought.
 */
export function paginateReadingText(rawText: string, lang: Language): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [''];

  const isCompactScript = CJK_OR_THAI_LANGS.has(lang);

  if (isCompactScript) {
    const maxChars = 115;
    if (cleaned.length <= maxChars + 25) return [cleaned];

    const sentences = cleaned
      .split(/(?<=[。！？!?.\n])\s*|(?<=\s—\s)/)
      .map((s) => s.trim())
      .filter(Boolean);

    const slides: string[] = [];
    let current = '';

    for (const sentence of sentences) {
      if (sentence.length > maxChars + 25) {
        if (current) {
          slides.push(current.trim());
          current = '';
        }
        // Soft split on clause punctuation or spaces
        const clauses = sentence.split(/(?<=[、,，;；\s])/).filter(Boolean);
        let buf = '';
        for (const clause of clauses) {
          if (buf && buf.length + clause.length > maxChars) {
            slides.push(buf.trim());
            buf = clause;
          } else {
            buf += clause;
          }
        }
        if (buf.trim()) slides.push(buf.trim());
        continue;
      }

      if (current && current.length + sentence.length + 1 > maxChars) {
        slides.push(current.trim());
        current = sentence;
      } else {
        current = current ? `${current} ${sentence}` : sentence;
      }
    }
    if (current.trim()) slides.push(current.trim());
    return slides.length > 0 ? slides : [cleaned];
  }

  // Word-based pagination (~35–45 words per slide)
  const targetMinWords = 35;
  const targetMaxWords = 44;
  const totalWords = cleaned.split(/\s+/).length;
  if (totalWords <= targetMaxWords + 4) return [cleaned];

  const sentences = cleaned
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const slides: string[] = [];
  let currentWords: string[] = [];

  const flushCurrent = () => {
    if (currentWords.length > 0) {
      slides.push(currentWords.join(' '));
      currentWords = [];
    }
  };

  for (const sentence of sentences) {
    const sWords = sentence.split(/\s+/).filter(Boolean);

    // If a single sentence is longer than targetMaxWords, chunk cleanly around 38 words
    if (sWords.length > targetMaxWords + 4) {
      if (currentWords.length >= 16) flushCurrent();
      for (let i = 0; i < sWords.length; i += 38) {
        const piece = sWords.slice(i, i + 38);
        if (currentWords.length + piece.length <= targetMaxWords) {
          currentWords.push(...piece);
        } else {
          flushCurrent();
          currentWords.push(...piece);
        }
      }
      continue;
    }

    if (
      currentWords.length > 0 &&
      currentWords.length + sWords.length > targetMaxWords &&
      currentWords.length >= Math.min(20, targetMinWords - 12)
    ) {
      flushCurrent();
    }
    currentWords.push(...sWords);
  }
  flushCurrent();

  // Merge a tiny trailing orphan slide (< 12 words) into the previous slide if reasonable
  if (slides.length > 1) {
    const lastWords = slides[slides.length - 1].split(/\s+/).length;
    const prevWords = slides[slides.length - 2].split(/\s+/).length;
    if (lastWords < 12 && prevWords + lastWords <= 54) {
      const last = slides.pop()!;
      slides[slides.length - 1] = `${slides[slides.length - 1]} ${last}`;
    }
  }

  return slides.length > 0 ? slides : [cleaned];
}

export const PaginatedSlideReader: React.FC<PaginatedSlideReaderProps> = ({
  readingKey,
  text,
  lang,
  accentHex = '#D4AF6A',
  speedMs = 40,
  autoSpeak = true,
  audioSectionKey,
  playBowlChime = false,
  darkSurface = false,
  onSpeechChange,
  textClassName = '',
}) => {
  const cookieKey = audioSectionKey || String(readingKey);
  const slides = useMemo(() => paginateReadingText(text, lang), [text, lang]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [visibleChars, setVisibleChars] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [wordHighlight, setWordHighlight] = useState<{ start: number; end: number } | null>(null);

  const isPausedRef = useRef(false);
  const slideIdxRef = useRef(0);
  const readingKeyRef = useRef(readingKey);
  const advanceTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeUtteranceSlideRef = useRef<number>(-1);

  isPausedRef.current = isPaused;
  slideIdxRef.current = slideIdx;
  readingKeyRef.current = readingKey;

  const activeSlideText = slides[slideIdx] || slides[0] || '';
  const totalSlides = slides.length;

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  // Reset slide index when readingKey changes
  useEffect(() => {
    clearAdvanceTimer();
    stopSpeaking();
    setSlideIdx(0);
    setSlideDir(1);
    setIsPaused(false);
    setIsSpeaking(false);
    setWordHighlight(null);
    activeUtteranceSlideRef.current = -1;
    onSpeechChange?.(false);
  }, [readingKey, clearAdvanceTimer, onSpeechChange]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      clearAdvanceTimer();
      stopSpeaking();
      onSpeechChange?.(false);
    };
  }, [clearAdvanceTimer, onSpeechChange]);

  // Speak a specific slide and auto-advance to next slide upon natural completion
  const speakSlide = useCallback(
    (index: number, fromUserTap = false) => {
      const slideText = slides[index];
      if (!slideText) return;
      if (fromUserTap) markUserAudioUnlocked();
      if (!fromUserTap && !hasUserUnlockedAudio()) return;

      clearAdvanceTimer();
      activeUtteranceSlideRef.current = index;
      const capturedKey = readingKeyRef.current;

      speakText(
        slideText,
        lang,
        () => {
          if (readingKeyRef.current !== capturedKey) return;
          setIsSpeaking(true);
          onSpeechChange?.(true);
        },
        () => {
          if (readingKeyRef.current !== capturedKey) return;
          setWordHighlight(null);
          // Only auto-advance if this utterance still belongs to the active slide and user hasn't paused
          if (
            !isPausedRef.current &&
            activeUtteranceSlideRef.current === index &&
            index < slides.length - 1
          ) {
            advanceTimerRef.current = window.setTimeout(() => {
              if (readingKeyRef.current !== capturedKey || isPausedRef.current) return;
              setSlideDir(1);
              setSlideIdx(index + 1);
            }, 520);
          } else {
            setIsSpeaking(false);
            onSpeechChange?.(false);
          }
        },
        {
          playBowlChime: playBowlChime && index === 0,
          steadySlow: true,
        }
      );
    },
    [slides, lang, playBowlChime, clearAdvanceTimer, onSpeechChange]
  );

  // Trigger auto-narration at most once per section (cookie-gated) when audio is unlocked.
  // Manual Play clicks bypass the cookie so users can always replay anytime.
  useEffect(() => {
    if (!autoSpeak || isPaused || !activeSlideText) return;
    if (!hasUserUnlockedAudio()) return;
    if (slideIdx === 0 && hasAudioCuePlayed(cookieKey)) return;
    const timer = window.setTimeout(() => {
      if (!isPausedRef.current) {
        if (slideIdx === 0) markAudioCuePlayed(cookieKey);
        speakSlide(slideIdx, false);
      }
    }, 90);
    return () => window.clearTimeout(timer);
  }, [readingKey, cookieKey, slideIdx, autoSpeak, isPaused, activeSlideText, speakSlide]);

  // Calm typewriter reveal (35–45ms/char) for the active slide
  useEffect(() => {
    if (!activeSlideText) {
      setVisibleChars(0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.reducedMotion === 'true');

    if (prefersReduced) {
      setVisibleChars(activeSlideText.length);
      return;
    }

    setVisibleChars(0);
    let idx = 0;
    const stepMs = Math.max(35, Math.min(45, speedMs));
    const timer = window.setInterval(() => {
      idx += 1;
      setVisibleChars(idx);
      if (idx >= activeSlideText.length) {
        window.clearInterval(timer);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [readingKey, slideIdx, activeSlideText, speedMs]);

  // Word-by-word highlight sync while speaking
  useEffect(() => {
    return subscribeSpeechSync((state) => {
      if (!state.active || state.text !== activeSlideText) {
        setWordHighlight(null);
        return;
      }
      if (state.charIndex >= 0) {
        const end = Math.min(
          activeSlideText.length,
          state.charIndex + Math.max(1, state.charLength || 6)
        );
        setWordHighlight({ start: state.charIndex, end });
        setVisibleChars((prev) => Math.max(prev, Math.min(activeSlideText.length, end + 14)));
      }
    });
  }, [activeSlideText]);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      if (clamped === slideIdx) return;
      clearAdvanceTimer();
      stopSpeaking();
      setWordHighlight(null);
      setSlideDir(clamped > slideIdx ? 1 : -1);
      setSlideIdx(clamped);
    },
    [slideIdx, totalSlides, clearAdvanceTimer]
  );

  const handleTogglePlayPause = () => {
    markUserAudioUnlocked();
    if (isSpeaking && !isPaused) {
      clearAdvanceTimer();
      activeUtteranceSlideRef.current = -1;
      stopSpeaking();
      setIsPaused(true);
      setIsSpeaking(false);
      setWordHighlight(null);
      onSpeechChange?.(false);
      return;
    }
    setIsPaused(false);
    speakSlide(slideIdx, true);
  };

  const pauseLabel = t(lang, {
    th: 'หยุดเสียงอ่านชั่วคราว',
    ja: '音声を一時停止',
    ko: '낭독 일시정지',
    zh: '暫停朗讀',
    vi: 'Tạm dừng đọc',
    hi: 'रोकें',
    es: 'Pausar lectura',
    en: 'Pause narration',
  });

  const playLabel = t(lang, {
    th: 'ฟังเสียงอ่าน',
    ja: '読み上げを再開',
    ko: '낭독 재생',
    zh: '播放朗讀',
    vi: 'Nghe đọc',
    hi: 'सुनें',
    es: 'Reproducir lectura',
    en: 'Play narration',
  });

  const visibleSlice = activeSlideText.slice(0, visibleChars);
  const isTyping = visibleChars < activeSlideText.length;

  const renderTextBody = () => {
    if (wordHighlight && wordHighlight.start >= 0 && wordHighlight.end <= visibleSlice.length) {
      const before = visibleSlice.slice(0, wordHighlight.start);
      const active = visibleSlice.slice(wordHighlight.start, wordHighlight.end);
      const after = visibleSlice.slice(wordHighlight.end);
      return (
        <>
          {before}
          <mark
            className="rounded px-0.5 transition-colors duration-150 bg-[#D4AF6A]/28 text-current"
            style={{ backgroundColor: `${accentHex}33` }}
          >
            {active}
          </mark>
          {after}
        </>
      );
    }
    return visibleSlice;
  };

  return (
    <div
      data-slide-reader="true"
      onTouchStart={(e) => {
        if (totalSlides <= 1) return;
        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }}
      onTouchEnd={(e) => {
        if (!touchStartRef.current || totalSlides <= 1) return;
        const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
        const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
        touchStartRef.current = null;
        if (Math.abs(dx) > 42 && Math.abs(dy) < 55) {
          e.stopPropagation();
          if (dx < 0 && slideIdx < totalSlides - 1) {
            goToSlide(slideIdx + 1);
          } else if (dx > 0 && slideIdx > 0) {
            goToSlide(slideIdx - 1);
          }
        }
      }}
      className="flex flex-col flex-1 min-h-0 justify-between gap-2.5 select-text"
    >
      {/* Centered Slide Text Area (Zero Scrollbars — Auto-Paginated) */}
      <div className="flex-1 min-h-0 flex items-center">
        <div className="w-full flex items-start gap-2.5 sm:gap-3">
          {/* Compact Top-Left Play/Pause Icon Button directly at start of text */}
          <button
            type="button"
            onClick={handleTogglePlayPause}
            aria-label={isSpeaking && !isPaused ? pauseLabel : playLabel}
            title={isSpeaking && !isPaused ? pauseLabel : playLabel}
            style={
              isSpeaking && !isPaused
                ? {
                    borderColor: accentHex,
                    boxShadow: `0 0 14px ${accentHex}55`,
                  }
                : undefined
            }
            className={`mt-1 inline-flex items-center justify-center w-9 h-9 rounded-full border shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] ${
              isSpeaking && !isPaused
                ? darkSurface
                  ? 'bg-[#D4AF6A]/22 text-[#F9E4B0]'
                  : 'bg-[#D4AF6A]/18 text-[#7A5B1F] dark:text-[#F5DFA9]'
                : darkSurface
                  ? 'border-white/18 bg-white/6 text-[#E8DFD2] hover:border-[#D4AF6A]/65'
                  : 'border-black/14 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] text-[#3F4354] dark:text-[#E2DACB] hover:border-[#D4AF6A]/70'
            }`}
          >
            {isSpeaking && !isPaused ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current translate-x-[0.5px]" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${readingKey}-${slideIdx}`}
                initial={{ opacity: 0, x: slideDir * 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: slideDir * -16 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className={`text-[15px] sm:text-[17px] leading-[1.72] font-medium whitespace-normal break-words ${
                  darkSurface
                    ? 'text-[#F3ECE0]'
                    : 'text-[#1E1C18] dark:text-[#F3EDE2]'
                } ${textClassName}`}
              >
                {renderTextBody()}
                {isTyping && (
                  <span
                    aria-hidden="true"
                    className="inline-block w-[2px] h-[1em] ml-0.5 align-middle rounded-full animate-pulse"
                    style={{ backgroundColor: accentHex }}
                  />
                )}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Minimal Dot Pagination Controls (● ○ ○) when reading spans multiple slides */}
      {totalSlides > 1 && (
        <div className="shrink-0 flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => goToSlide(slideIdx - 1)}
            disabled={slideIdx === 0}
            aria-label="Previous slide"
            className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors disabled:opacity-25 ${
              darkSurface
                ? 'text-[#D6C9B8] hover:bg-white/10'
                : 'text-[#5A5F72] dark:text-[#AFA89C] hover:bg-black/6 dark:hover:bg-white/10'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1" role="tablist" aria-label="Reading slides">
            {slides.map((_, i) => {
              const active = i === slideIdx;
              return (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${i + 1} of ${totalSlides}`}
                  onClick={() => goToSlide(i)}
                  className="inline-flex items-center justify-center min-w-[26px] min-h-[28px] px-1 group focus-visible:outline-2 focus-visible:outline-[#D4AF6A] rounded-full"
                >
                  <span
                    style={{
                      backgroundColor: active ? accentHex : undefined,
                      boxShadow: active ? `0 0 10px ${accentHex}90` : undefined,
                    }}
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      active
                        ? 'w-5 opacity-100'
                        : darkSurface
                          ? 'w-2 bg-white/30 group-hover:bg-white/55'
                          : 'w-2 bg-black/22 dark:bg-white/28 group-hover:bg-black/45 dark:group-hover:bg-white/50'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goToSlide(slideIdx + 1)}
            disabled={slideIdx >= totalSlides - 1}
            aria-label="Next slide"
            className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors disabled:opacity-25 ${
              darkSurface
                ? 'text-[#D6C9B8] hover:bg-white/10'
                : 'text-[#5A5F72] dark:text-[#AFA89C] hover:bg-black/6 dark:hover:bg-white/10'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
