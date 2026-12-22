import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Language } from '../types';
import {
  speakText,
  SpeechSyncState,
  stopSpeaking,
  subscribeSpeechSync,
} from '../lib/soundAndVoice';

interface InlinePlayButtonProps {
  /** Full text to speak aloud when tapped */
  text: string;
  /** Optional substring probe from the displayed text to keep active state locked with SpeechSync */
  matchProbe?: string;
  lang: Language | string;
  steadySlow?: boolean;
  playBowlChime?: boolean;
  /** High-contrast styling for dark obsidian cards regardless of global theme */
  observatoryDark?: boolean;
  /** Optional callback invoked right before speaking begins (e.g. reveal remaining typewriter text) */
  onBeforePlay?: () => void;
  /** Float cleanly at the top-left start of a paragraph block */
  floatStart?: boolean;
  className?: string;
}

/**
 * Minimal, icon-only Play/Pause trigger placed at the top-left start of a reading,
 * verse, or reflection block. Never auto-plays; toggles synced word-by-word Read Aloud
 * on explicit tap and glows softly in warm gold while speaking.
 */
export const InlinePlayButton: React.FC<InlinePlayButtonProps> = ({
  text,
  matchProbe,
  lang,
  steadySlow = true,
  playBowlChime = false,
  observatoryDark = false,
  onBeforePlay,
  floatStart = true,
  className = '',
}) => {
  const [sync, setSync] = useState<SpeechSyncState | null>(null);
  const [startedHere, setStartedHere] = useState(false);

  useEffect(() => {
    return subscribeSpeechSync((next) => {
      setSync(next);
      if (!next.active) {
        setStartedHere(false);
      }
    });
  }, []);

  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) return null;

  const probeSource = (matchProbe || cleanText).replace(/\s+/g, ' ').trim();
  const probe = probeSource.slice(0, Math.min(28, probeSource.length));
  const matchesStream = Boolean(sync?.active && sync.text && probe && sync.text.includes(probe));
  const isPlaying = Boolean(sync?.active && (matchesStream || startedHere));

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isPlaying) {
      stopSpeaking();
      setStartedHere(false);
      return;
    }
    onBeforePlay?.();
    setStartedHere(true);
    speakText(
      cleanText,
      lang,
      () => setStartedHere(true),
      () => setStartedHere(false),
      { steadySlow, playBowlChime }
    );
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isPlaying ? 'Pause' : 'Play'}
      aria-pressed={isPlaying}
      className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-200 shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] before:content-[''] before:absolute before:-inset-1.5 ${
        floatStart ? 'float-left mr-2.5 mt-0.5 mb-0.5' : ''
      } ${
        isPlaying
          ? 'border-[#D4AF6A] bg-[#D4AF6A]/24 text-[#7A5413] dark:text-[#FFF3D1] shadow-[0_0_14px_rgba(212,175,106,0.5)] ring-1 ring-[#D4AF6A]/45'
          : observatoryDark
            ? 'border-[#D4AF6A]/40 bg-white/[0.06] text-[#E8C987] hover:border-[#D4AF6A] hover:bg-[#D4AF6A]/18'
            : 'border-black/14 dark:border-[#D4AF6A]/35 bg-black/[0.04] dark:bg-white/[0.06] text-[#8A6D3B] dark:text-[#E8C987] hover:border-[#D4AF6A] hover:bg-[#D4AF6A]/14'
      } ${className}`}
    >
      {isPlaying ? (
        <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" aria-hidden="true" />
      )}
    </button>
  );
};
