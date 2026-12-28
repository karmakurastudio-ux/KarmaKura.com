import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Language } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import {
  getSpeechLocaleForLang,
  hasAudioCuePlayed,
  hasUserUnlockedAudio,
  markAudioCuePlayed,
  speakText,
  SpeechSyncState,
  subscribeSpeechSync,
} from '../lib/soundAndVoice';
import {
  armChromeAiGestureListener,
  generateSilentReading,
  getCachedEnhancedReading,
} from '../lib/inHouseReadingEngine';
import { InlinePlayButton } from './InlinePlayButton';

function findScrollContainer(el: HTMLElement | null): HTMLElement | Window {
  if (typeof window === 'undefined' || !el) return window;
  let parent = el.parentElement;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const style = window.getComputedStyle(parent);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
      parent.scrollHeight > parent.clientHeight + 4
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return window;
}

interface TypewriterTextProps {
  text: string;
  lang: Language;
  /** Milliseconds per character (defaults to 40ms for calm 35-45ms/char reveal) */
  speedMs?: number;
  className?: string;
  /** Automatically triggers TTS narration once user audio is unlocked */
  autoSpeak?: boolean;
  /** Optional cookie key so automatic narration plays at most once per section */
  audioSectionKey?: string;
  /** Optional override string to speak aloud */
  spokenText?: string;
  /** Gentle steady voice cadence */
  steadySlow?: boolean;
  /** Subtle singing-bowl chime before voice starts */
  playBowlChime?: boolean;
  /** Hide the skip typing link */
  hideSkip?: boolean;
  /** Render without the square reading frame when embedded in a custom box */
  frameless?: boolean;
  /** Hide the top-left inline Play/Pause icon */
  disableAudio?: boolean;
  /** Dark observatory button contrast */
  observatoryDark?: boolean;
  /** Callback when speech state changes */
  onSpeechChange?: (speaking: boolean) => void;
}

interface WordToken {
  text: string;
  /** Character range inside the whitespace-normalized reading string (matches TTS charIndex) */
  normStart: number;
  normEnd: number;
  isWord: boolean;
}

interface SegmenterLike {
  segment: (input: string) => Iterable<{ segment: string; index: number; isWordLike?: boolean }>;
}

interface IntlWithSegmenter {
  Segmenter?: new (locale: string, options: { granularity: 'word' }) => SegmenterLike;
}

/**
 * Splits multilingual text (EN/TH/JA/KO/ZH/VI/HI/ES) into natural word tokens
 * while mapping each token's exact character span inside the normalized speech string
 * so word-by-word read-aloud highlighting locks accurately across every script.
 */
function tokenizeWordsForSync(raw: string, lang: Language): { tokens: WordToken[]; normalized: string } {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (!normalized) return { tokens: [], normalized: '' };

  const tokens: WordToken[] = [];
  const intlSeg = (typeof Intl !== 'undefined' ? (Intl as unknown as IntlWithSegmenter) : null)
    ?.Segmenter;

  if (intlSeg) {
    try {
      const segmenter = new intlSeg(getSpeechLocaleForLang(lang), { granularity: 'word' });
      for (const part of segmenter.segment(normalized)) {
        const start = part.index;
        const end = start + part.segment.length;
        const isWord = Boolean(part.isWordLike) || /[\p{L}\p{N}]/u.test(part.segment);
        tokens.push({
          text: part.segment,
          normStart: start,
          normEnd: end,
          isWord,
        });
      }
      if (tokens.length > 0) {
        return { tokens, normalized };
      }
    } catch {
      // fall through to whitespace tokenizer
    }
  }

  const regex = /(\S+|\s+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(normalized)) !== null) {
    const piece = match[0];
    tokens.push({
      text: piece,
      normStart: match.index,
      normEnd: match.index + piece.length,
      isWord: /\S/.test(piece),
    });
  }
  return { tokens, normalized };
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  lang,
  speedMs = 40,
  className = '',
  autoSpeak = false,
  audioSectionKey,
  spokenText,
  steadySlow = true,
  playBowlChime = false,
  hideSkip = false,
  frameless = false,
  disableAudio = false,
  observatoryDark = false,
  onSpeechChange,
}) => {
  const [displayText, setDisplayText] = useState<string>(
    () => getCachedEnhancedReading(text, lang) || text
  );
  const [visibleLength, setVisibleLength] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const [userScrolledAway, setUserScrolledAway] = useState(false);
  const [speechSync, setSpeechSync] = useState<SpeechSyncState>({
    active: false,
    text: '',
    charIndex: 0,
    progress: 0,
    persona: 'woman',
    engine: 'idle',
    activeLang: lang,
  });

  const onSpeechChangeRef = useRef(onSpeechChange);
  onSpeechChangeRef.current = onSpeechChange;
  const speechActiveRef = useRef(false);
  const autoSpokeKeyRef = useRef<string>('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeWordRef = useRef<HTMLSpanElement | null>(null);
  const programmaticScrollUntilRef = useRef<number>(0);

  useEffect(() => {
    armChromeAiGestureListener();
    return subscribeSpeechSync((next) => {
      speechActiveRef.current = next.active;
      setSpeechSync(next);
    });
  }, []);

  // Silent 3-tier cascade (Cloudflare Workers AI -> Chrome Built-in AI -> Instant Local Engine)
  useEffect(() => {
    const cached = getCachedEnhancedReading(text, lang);
    setDisplayText(cached || text);

    if (cached || text.trim().length < 24) return;

    let cancelled = false;
    void generateSilentReading(text, lang).then((resolved) => {
      if (cancelled || !resolved) return;
      // Avoid swapping mid-speech so active word-by-word highlight never jumps
      if (speechActiveRef.current) return;
      if (resolved !== text.replace(/\s+/g, ' ').trim()) {
        setDisplayText(resolved);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [text, lang]);

  // Gentle character reveal when new reading text appears
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setUserScrolledAway(false);

    if (prefersReduced || speedMs <= 2) {
      setVisibleLength(displayText.length);
      setSkipped(true);
      return;
    }

    setVisibleLength(0);
    setSkipped(false);

    if (!displayText) return;

    const timer = window.setInterval(() => {
      setVisibleLength((prev) => {
        if (prev >= displayText.length) {
          window.clearInterval(timer);
          return displayText.length;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [displayText, speedMs]);

  const { tokens, normalized } = useMemo(
    () => tokenizeWordsForSync(displayText, lang),
    [displayText, lang]
  );

  // Match active Read-Aloud stream against this reading block (handles personalized name prefix)
  const syncMatch = useMemo(() => {
    if (!speechSync.active || !speechSync.text || !normalized) {
      return { isReadingThisBlock: false, activeWordIndex: -1 };
    }

    const probeLen = Math.min(28, normalized.length);
    const probe = normalized.slice(0, probeLen);
    const offset = speechSync.text.indexOf(probe);
    if (offset === -1) {
      return { isReadingThisBlock: false, activeWordIndex: -1 };
    }

    const localChar = speechSync.charIndex - offset;
    if (localChar < -4 || localChar > normalized.length + 14) {
      return { isReadingThisBlock: false, activeWordIndex: -1 };
    }

    const clampedChar = Math.max(0, Math.min(normalized.length - 1, localChar));

    // Exact word token containing the spoken character index
    let found = tokens.findIndex(
      (tok) => tok.isWord && clampedChar >= tok.normStart && clampedChar < tok.normEnd
    );

    // If pointer lands on whitespace/punctuation between words, snap to the nearest word token
    if (found === -1) {
      const nextWord = tokens.findIndex((tok) => tok.isWord && tok.normStart >= clampedChar);
      if (nextWord !== -1) {
        found = nextWord;
      } else {
        for (let i = tokens.length - 1; i >= 0; i--) {
          if (tokens[i].isWord) {
            found = i;
            break;
          }
        }
      }
    }

    return { isReadingThisBlock: true, activeWordIndex: found };
  }, [speechSync, normalized, tokens]);

  // Trigger auto-TTS narration at most once per section (cookie-gated)
  useEffect(() => {
    if (!autoSpeak || disableAudio) return;
    const payload = (spokenText || displayText).trim();
    if (!payload) return;
    if (!hasUserUnlockedAudio()) return;

    const sectionCookie = audioSectionKey || `${lang}_${payload.slice(0, 24)}`;
    if (hasAudioCuePlayed(sectionCookie)) return;

    const dedupeKey = `${lang}::${payload.slice(0, 80)}`;
    if (autoSpokeKeyRef.current === dedupeKey) return;
    autoSpokeKeyRef.current = dedupeKey;
    markAudioCuePlayed(sectionCookie);

    speakText(payload, lang, undefined, undefined, {
      steadySlow,
      playBowlChime,
    });
  }, [autoSpeak, disableAudio, audioSectionKey, spokenText, displayText, lang, steadySlow, playBowlChime]);

  // If live TTS advances past currently typed text, glide the reveal smoothly ahead of the spoken cursor
  useEffect(() => {
    if (!syncMatch.isReadingThisBlock) return;
    if (!autoSpeak && (!skipped || visibleLength < displayText.length)) {
      setSkipped(true);
      setVisibleLength(displayText.length);
      return;
    }
    if (syncMatch.activeWordIndex >= 0 && tokens[syncMatch.activeWordIndex]) {
      const spokenEnd = tokens[syncMatch.activeWordIndex].normEnd;
      if (spokenEnd > visibleLength) {
        setVisibleLength(Math.min(displayText.length, spokenEnd + 18));
      }
    }
  }, [syncMatch.isReadingThisBlock, syncMatch.activeWordIndex, autoSpeak, skipped, visibleLength, displayText.length, tokens]);

  useEffect(() => {
    onSpeechChangeRef.current?.(syncMatch.isReadingThisBlock);
    if (!syncMatch.isReadingThisBlock) {
      setUserScrolledAway(false);
    }
  }, [syncMatch.isReadingThisBlock]);

  // Smoothly center the currently spoken word inside the nearest scroll container or viewport
  const scrollActiveWordIntoCenter = useCallback((forceImmediate = false) => {
    const wordEl = activeWordRef.current;
    if (!wordEl || typeof window === 'undefined') return;

    const scrollParent = findScrollContainer(wordEl);
    const wordRect = wordEl.getBoundingClientRect();
    const wordCenterY = wordRect.top + wordRect.height / 2;

    const targetCenterY =
      scrollParent === window
        ? window.innerHeight * 0.48
        : (() => {
            const pRect = (scrollParent as HTMLElement).getBoundingClientRect();
            return pRect.top + pRect.height * 0.48;
          })();

    const delta = wordCenterY - targetCenterY;
    // Small comfort deadzone so words on the same line do not trigger micro-scrolls
    if (!forceImmediate && Math.abs(delta) < 28) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

    programmaticScrollUntilRef.current = performance.now() + 700;

    if (scrollParent === window) {
      window.scrollBy({ top: delta, behavior });
    } else {
      (scrollParent as HTMLElement).scrollBy({ top: delta, behavior });
    }
  }, []);

  // Pause auto-scroll immediately if the user drags, wheels, or scrolls away manually
  useEffect(() => {
    if (!syncMatch.isReadingThisBlock || typeof window === 'undefined') return;

    const scrollParent = findScrollContainer(containerRef.current);

    const pauseAutoScroll = () => {
      setUserScrolledAway(true);
    };

    const onScroll = () => {
      if (performance.now() > programmaticScrollUntilRef.current) {
        setUserScrolledAway(true);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) {
        setUserScrolledAway(true);
      }
    };

    window.addEventListener('wheel', pauseAutoScroll, { passive: true });
    window.addEventListener('touchmove', pauseAutoScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    scrollParent.addEventListener('scroll', onScroll, { passive: true });
    if (scrollParent !== window) {
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    return () => {
      window.removeEventListener('wheel', pauseAutoScroll);
      window.removeEventListener('touchmove', pauseAutoScroll);
      window.removeEventListener('keydown', onKeyDown);
      scrollParent.removeEventListener('scroll', onScroll);
      if (scrollParent !== window) {
        window.removeEventListener('scroll', onScroll);
      }
    };
  }, [syncMatch.isReadingThisBlock]);

  // Keep the actively spoken word centered smoothly while following
  useEffect(() => {
    if (!syncMatch.isReadingThisBlock || syncMatch.activeWordIndex < 0 || userScrolledAway) {
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      scrollActiveWordIntoCenter(false);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [syncMatch.isReadingThisBlock, syncMatch.activeWordIndex, userScrolledAway, scrollActiveWordIntoCenter]);

  const isDone = skipped || visibleLength >= displayText.length;
  const frameClass = frameless
    ? 'flow-root'
    : 'flow-root rounded-xl border border-black/8 dark:border-[#D4AF6A]/18 bg-[#FAF7F0]/75 dark:bg-[#0D101B]/85 px-4 py-3.5 sm:px-5 sm:py-4';

  const audioPayload = (spokenText || displayText).trim();
  const playControl =
    !disableAudio && audioPayload ? (
      <InlinePlayButton
        text={audioPayload}
        matchProbe={normalized}
        lang={lang}
        steadySlow={steadySlow}
        playBowlChime={playBowlChime}
        observatoryDark={observatoryDark}
        onBeforePlay={() => {
          setSkipped(true);
          setVisibleLength(displayText.length);
        }}
      />
    ) : null;

  if (!isDone) {
    const shown = displayText.slice(0, visibleLength);
    return (
      <div ref={containerRef} className={frameClass}>
        {playControl}
        <p className={`sanctuary-prose leading-[1.85] font-medium whitespace-normal ${className}`}>
          {shown}
          <span
            className="inline-block w-1.5 h-[1.05em] ml-1 align-middle rounded-xs bg-[#D4AF6A] animate-pulse"
            aria-hidden="true"
          />
        </p>
        {!hideSkip && (
          <button
            type="button"
            onClick={() => {
              setSkipped(true);
              setVisibleLength(displayText.length);
            }}
            className="mt-2 text-xs font-semibold text-[#686D7E] hover:text-[#181A22] dark:text-[#A39D90] dark:hover:text-[#E8C987] underline underline-offset-4 transition-colors"
          >
            {UI_COPY[lang].skipTyping}
          </button>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${frameClass}`}>
      {playControl}
      <p className={`sanctuary-prose leading-[1.88] font-medium whitespace-normal ${className}`}>
        {syncMatch.isReadingThisBlock
          ? tokens.map((tok, idx) => {
              if (!tok.isWord) {
                return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
              }
              const isActive = idx === syncMatch.activeWordIndex;
              const isSpoken = syncMatch.activeWordIndex >= 0 && idx < syncMatch.activeWordIndex;
              return (
                <span
                  key={idx}
                  ref={isActive ? activeWordRef : undefined}
                  className={
                    isActive
                      ? 'bg-[#D4AF6A]/30 dark:bg-[#D4AF6A]/34 text-[#141210] dark:text-[#FFF8E8] rounded px-0.5 -mx-0.5 font-semibold transition-colors duration-150'
                      : isSpoken
                        ? 'opacity-100 transition-opacity duration-200'
                        : 'opacity-55 transition-opacity duration-200'
                  }
                >
                  {tok.text}
                </span>
              );
            })
          : normalized}
      </p>
      {syncMatch.isReadingThisBlock && userScrolledAway && (
        <div className="mt-2 flex justify-end clear-both">
          <button
            type="button"
            onClick={() => {
              setUserScrolledAway(false);
              window.requestAnimationFrame(() => scrollActiveWordIntoCenter(true));
            }}
            className="text-[11px] font-semibold text-[#8A6D3B] dark:text-[#E8C987] hover:underline underline-offset-4 transition-colors"
          >
            {t(lang, {
              th: 'กลับไปตามเสียงอ่าน',
              ja: '読み上げ位置に戻る',
              ko: '읽는 위치로 돌아가기',
              zh: '回到朗讀位置',
              vi: 'Theo dõi lại giọng đọc',
              hi: 'पठन पर वापस जाएँ',
              es: 'Seguir la lectura',
              en: 'Follow voice',
            })}
          </button>
        </div>
      )}
    </div>
  );
};
