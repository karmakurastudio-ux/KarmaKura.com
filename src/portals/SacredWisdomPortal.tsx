import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Copy,
  Download,
  Flame,
  Languages,
  Play,
  RotateCcw,
  ScrollText,
  Share2,
  Sparkles,
  Square,
  Sun,
  X,
} from 'lucide-react';
import { Language, SavedReading, UserProfile } from '../types';
import {
  getDailySacredVerse,
  getVerseByTraditionAndFocus,
  pickSacredText,
  SACRED_FOCUS_OPTIONS,
  SACRED_TRADITIONS,
  SACRED_VERSES,
  SacredFocusId,
  SacredTraditionId,
  SacredVerseEntry,
  TRADITION_ORDER,
} from '../data/sacredWisdomData';
import { renderIlluminatedWisdomCard } from '../lib/wisdomCardCanvas';
import { getLanguageDirection, isRtlLanguage, t } from '../lib/i18n';
import { InlinePlayButton } from '../components/InlinePlayButton';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { TraditionGuideSilhouette } from '../components/TraditionGuideSilhouette';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { AcquireMineralLink } from '../components/AcquireMineralLink';
import { getMineralDropForWisdomTradition } from '../lib/curatedMineralAffiliates';
import { recordAnonymousTrendSignal } from '../lib/anonymousTrends';
import {
  hasInstalledVoiceForLang,
  sanitizeTtsText,
  SpeakableSegment,
  speakSegments,
  stopSpeaking,
} from '../lib/soundAndVoice';
import type { JourneyWisdomData } from '../lib/journeyEngine';
import sacredTempleHallImg from '../assets/images/sacred-wisdom-temple-hall.jpg';

interface SacredWisdomPortalProps {
  lang: Language;
  profile: UserProfile;
  activeTradition: SacredTraditionId;
  onChangeTradition: (next: SacredTraditionId) => void;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onJourneyCapture?: (data: JourneyWisdomData) => void;
  cloudStreak?: { count: number; lastDate: string } | null;
  cloudBookmarks?: string[] | null;
  onSyncWisdomState?: (streak: { count: number; lastDate: string }, bookmarks: string[]) => void;
}

const STORAGE_STREAK_KEY = 'karmakura_sacred_streak_v1';
const STORAGE_BOOKMARKS_KEY = 'karmakura_sacred_bookmarks_v1';

interface StreakState {
  count: number;
  lastDate: string; // YYYY-MM-DD
}

const TraditionGeometryEmblem: React.FC<{
  tradition: SacredTraditionId;
  className?: string;
}> = ({ tradition, className = 'w-6 h-6' }) => {
  if (tradition === 'monk') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="12.5" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
        <path
          d="M16 6.5C19 11 19 16 16 21.5C13 16 13 11 16 6.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M16 21.5C11 19.5 8 16.2 7.5 12C11.4 12.6 14 15.8 16 21.5Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M16 21.5C21 19.5 24 16.2 24.5 12C20.6 12.6 18 15.8 16 21.5Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path d="M9 24.5H23" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (tradition === 'rabbi') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="6" r="2" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="10" cy="11.5" r="2" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="22" cy="11.5" r="2" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="16" cy="16" r="2.2" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="10" cy="20.5" r="2" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="22" cy="20.5" r="2" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="16" cy="26" r="2" stroke="currentColor" strokeWidth="1.3" />
        <path
          d="M16 8V13.8M16 18.2V24M11.6 10.4L14.4 7.2M20.4 10.4L17.6 7.2M11.8 12.6L14.3 14.8M20.2 12.6L17.7 14.8M11.8 19.4L14.3 17.2M20.2 19.4L17.7 17.2M11.6 21.8L14.4 24.8M20.4 21.8L17.6 24.8"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.7"
        />
      </svg>
    );
  }
  if (tradition === 'priest') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="12.5" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
        <circle cx="16" cy="12.5" r="5" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
        <path d="M16 5.5V26.5M9.5 12.5H22.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (tradition === 'hindu') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="12.5" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
        <path
          d="M16 7.5C18.5 11.2 19.5 14 16 18.2C12.5 14 13.5 11.2 16 7.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M9 19.5C11.5 22.8 20.5 22.8 23 19.5"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <path d="M12 24.2H20" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    );
  }
  if (tradition === 'tao') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M16 4.5A5.75 5.75 0 0 1 16 16A5.75 5.75 0 0 0 16 27.5"
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <circle cx="16" cy="10.25" r="1.7" fill="currentColor" />
        <circle cx="16" cy="21.75" r="1.7" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  if (tradition === 'shinto') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M6.5 9.5C11 8 21 8 25.5 9.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M8.5 13.5H23.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M11.5 9.8V25.5M20.5 9.8V25.5M16 9.5V13.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      </svg>
    );
  }
  if (tradition === 'oracle') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
        <path
          d="M16 5.5L18.4 13.6L26.5 16L18.4 18.4L16 26.5L13.6 18.4L5.5 16L13.6 13.6L16 5.5Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="16" r="2.2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="8.5" y="8.5" width="15" height="15" stroke="currentColor" strokeWidth="1.35" />
      <rect
        x="8.5"
        y="8.5"
        width="15"
        height="15"
        transform="rotate(45 16 16)"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <circle cx="16" cy="16" r="3.2" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
    </svg>
  );
};

export const SacredWisdomPortal: React.FC<SacredWisdomPortalProps> = ({
  lang,
  profile,
  activeTradition,
  onChangeTradition,
  onSaveReading,
  onJourneyCapture,
  cloudStreak,
  cloudBookmarks,
  onSyncWisdomState,
}) => {
  const rtlMode = isRtlLanguage(lang);
  const autoDir = getLanguageDirection(lang);
  const [focus, setFocus] = useState<SacredFocusId>('peace');
  const [ritualPhase, setRitualPhase] = useState<'ready' | 'illuminating' | 'revealed'>('ready');
  const [showOriginalScript, setShowOriginalScript] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(true);
  const [reciteMode, setReciteMode] = useState<'he' | 'en' | 'echo'>('echo');
  const [isReciting, setIsReciting] = useState(false);
  const [activeReciteLine, setActiveReciteLine] = useState<number | null>(null);
  const [hasHebrewVoice, setHasHebrewVoice] = useState<boolean | null>(null);
  const [missingHebrewBadge, setMissingHebrewBadge] = useState(false);
  const [practiceCompleted, setPracticeCompleted] = useState(false);
  const [savedToJournal, setSavedToJournal] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [setupOverrideOpen, setSetupOverrideOpen] = useState(false);
  const [revealNonce, setRevealNonce] = useState(0);

  // Story Card Generator modal state
  const [cardPreviewUrl, setCardPreviewUrl] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  // Daily Morning Verse Streak & Bookmarks
  const [streak, setStreak] = useState<StreakState>(() => {
    if (typeof window === 'undefined') return { count: 0, lastDate: '' };
    try {
      const raw = window.localStorage.getItem(STORAGE_STREAK_KEY);
      if (raw) return JSON.parse(raw) as StreakState;
    } catch {
      // ignore
    }
    return { count: 0, lastDate: '' };
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      if (raw) return JSON.parse(raw) as string[];
    } catch {
      // ignore
    }
    return [];
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const dailyVerse = useMemo(() => getDailySacredVerse(new Date()), []);
  const trad = SACRED_TRADITIONS[activeTradition];
  const wisdomMineralDrop = useMemo(
    () => getMineralDropForWisdomTradition(activeTradition),
    [activeTradition]
  );
  const activeVerse = useMemo(
    () => getVerseByTraditionAndFocus(activeTradition, focus),
    [activeTradition, focus]
  );

  useEffect(() => {
    if (ritualPhase === 'revealed') {
      recordAnonymousTrendSignal({ chamber: 'wisdom', traditionId: activeTradition });
    }
  }, [ritualPhase, activeTradition]);

  const isBookmarked = bookmarks.includes(activeVerse.id);
  const claimedDailyToday = streak.lastDate === todayStr;
  const isHebrewVerse =
    activeVerse.originalScriptDir === 'rtl' &&
    /hebrew/i.test(activeVerse.originalScriptLabel);

  const stopRecitation = () => {
    stopSpeaking();
    setIsReciting(false);
    setActiveReciteLine(null);
  };

  // Check if a native Hebrew voice is installed (never speak Hebrew through English phonetics)
  useEffect(() => {
    let alive = true;
    const check = () => {
      void hasInstalledVoiceForLang('he-IL').then((ok) => {
        if (!alive) return;
        setHasHebrewVoice(ok);
        if (ok) setMissingHebrewBadge(false);
      });
    };
    check();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', check);
    }
    return () => {
      alive = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener?.('voiceschanged', check);
      }
    };
  }, [activeVerse.id]);

  // Stop speech immediately on verse/tradition/focus switch or unmount
  useEffect(() => {
    stopRecitation();
    setMissingHebrewBadge(false);
    return () => {
      stopSpeaking();
    };
  }, [activeVerse.id, activeTradition, focus]);

  const buildRecitationSegments = (): { segments: SpeakableSegment[]; lineIndexMap: (number | null)[] } => {
    const mode = isHebrewVerse ? reciteMode : 'en';
    const pairedLines =
      activeVerse.recitationLines && activeVerse.recitationLines.length > 0
        ? activeVerse.recitationLines
        : [
            {
              original: activeVerse.originalScript,
              transliteration: activeVerse.transliteration,
              en: activeVerse.quote.en,
            },
          ];

    const segments: SpeakableSegment[] = [];
    const lineIndexMap: (number | null)[] = [];

    if (mode === 'he') {
      if (hasHebrewVoice === false) {
        setMissingHebrewBadge(true);
        return { segments: [], lineIndexMap: [] };
      }
      pairedLines.forEach((line, idx) => {
        segments.push({
          text: line.original,
          lang: 'he-IL',
          rate: 0.8,
          pauseAfterMs: idx < pairedLines.length - 1 ? 450 : 0,
        });
        lineIndexMap.push(idx);
      });
      return { segments, lineIndexMap };
    }

    if (mode === 'en') {
      const enText = sanitizeTtsText(activeVerse.quote.en);
      if (enText) {
        segments.push({ text: enText, lang: 'en-US', rate: 0.94 });
        lineIndexMap.push(null);
      }
      return { segments, lineIndexMap };
    }

    // Line-by-Line Echo: Hebrew line (slow 0.8x) -> pause -> English line (single pass)
    pairedLines.forEach((line, idx) => {
      if (hasHebrewVoice !== false) {
        segments.push({
          text: line.original,
          lang: 'he-IL',
          rate: 0.8,
          pauseAfterMs: 900,
        });
        lineIndexMap.push(idx);
      } else {
        setMissingHebrewBadge(true);
      }
      const enLine = sanitizeTtsText(line.en);
      if (enLine) {
        segments.push({
          text: enLine,
          lang: 'en-US',
          rate: 0.94,
          pauseAfterMs: idx < pairedLines.length - 1 ? 650 : 0,
        });
        lineIndexMap.push(idx);
      }
    });

    return { segments, lineIndexMap };
  };

  const handleStartRecite = () => {
    const { segments, lineIndexMap } = buildRecitationSegments();
    if (segments.length === 0) {
      setIsReciting(false);
      setActiveReciteLine(null);
      return;
    }
    setMissingHebrewBadge(false);
    setIsReciting(true);
    setActiveReciteLine(lineIndexMap[0] ?? null);
    speakSegments(segments, {
      onSegmentStart: (segIdx) => {
        setActiveReciteLine(lineIndexMap[segIdx] ?? null);
      },
      onMissingVoice: (missingLang) => {
        if (missingLang === 'he') setMissingHebrewBadge(true);
      },
      onEnd: () => {
        setIsReciting(false);
        setActiveReciteLine(null);
      },
    });
  };

  const renderReciteAlongBar = (darkSurface: boolean) => {
    const heUnavailable = isHebrewVerse && hasHebrewVoice === false;
    const modeBtn = (id: 'he' | 'en' | 'echo', label: string) => {
      const active = reciteMode === id;
      const disabledMode = id === 'he' && heUnavailable;
      return (
        <button
          key={id}
          type="button"
          disabled={disabledMode}
          onClick={() => {
            stopRecitation();
            setReciteMode(id);
          }}
          style={active && !disabledMode ? { backgroundColor: trad.colors.primary } : undefined}
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap min-h-[28px] disabled:opacity-40 disabled:cursor-not-allowed ${
            active && !disabledMode
              ? 'text-white'
              : darkSurface
                ? 'text-stone-300 hover:bg-white/10'
                : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800'
          }`}
        >
          {label}
        </button>
      );
    };

    return (
      <div
        className={`w-full rounded-2xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${
          darkSurface
            ? 'border-white/12 bg-white/[0.04]'
            : 'border-stone-200/90 dark:border-stone-800 bg-stone-100/70 dark:bg-[#1C1A17]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`text-[11px] font-semibold px-1.5 ${
              darkSurface ? 'text-amber-200/90' : 'text-stone-600 dark:text-amber-200/90'
            }`}
          >
            {tx('Recite Along', 'ฝึกท่องตาม', 'קריאה מודרכת')}
          </span>
          {isHebrewVerse && (
            <div
              className={`inline-flex items-center gap-0.5 rounded-full p-0.5 border ${
                darkSurface ? 'border-white/12 bg-black/25' : 'border-stone-200 dark:border-stone-700 bg-white/70 dark:bg-stone-900/50'
              }`}
            >
              {modeBtn('he', tx('Hebrew Only', 'ฮีบรูเท่านั้น', 'עברית בלבד'))}
              {modeBtn('en', tx('English Only', 'อังกฤษเท่านั้น', 'אנגלית בלבד'))}
              {modeBtn('echo', tx('Line-by-Line Echo', 'ทีละวรรค', 'שורה אחר שורה'))}
            </div>
          )}
          {(heUnavailable || missingHebrewBadge) && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border border-amber-400/40 bg-amber-500/15 text-amber-800 dark:text-amber-200 whitespace-nowrap"
              title="Install a Hebrew system voice to hear Hebrew audio recitation."
            >
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>{tx('No Hebrew voice installed', 'ไม่มีเสียงภาษาฮีบรูในเครื่อง', 'לא הותקן קול עברי במכשיר')}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {isReciting ? (
            <button
              type="button"
              onClick={stopRecitation}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-amber-400/60 bg-amber-500/20 text-amber-900 dark:text-amber-100 hover:bg-amber-500/30 min-h-[30px]"
            >
              <Square className="w-3 h-3 fill-current shrink-0" />
              <span>{tx('Stop', 'หยุด', 'עצור')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartRecite}
              disabled={reciteMode === 'he' && heUnavailable}
              style={{ backgroundColor: trad.colors.primary }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 min-h-[30px]"
            >
              <Play className="w-3 h-3 fill-current shrink-0" />
              <span>{tx('Play', 'เล่น', 'נגן')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleStartRecite}
            disabled={reciteMode === 'he' && heUnavailable}
            aria-label={tx('Replay', 'ฟังซ้ำ', 'קרא שוב')}
            title={tx('Replay / Reread', 'อ่านซ้ำอีกครั้ง', 'קרא שוב')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border disabled:opacity-40 min-h-[30px] transition-colors ${
              darkSurface
                ? 'border-white/15 text-stone-200 hover:bg-white/10'
                : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-stone-800'
            }`}
          >
            <RotateCcw className="w-3 h-3 shrink-0" />
            <span>{tx('Replay', 'อ่านซ้ำ', 'שוב')}</span>
          </button>
        </div>
      </div>
    );
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STREAK_KEY, JSON.stringify(streak));
    } catch {
      // ignore
    }
  }, [streak]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  // Merge cloud streak & bookmarks when signed-in data arrives (never bounces back)
  useEffect(() => {
    if (!cloudStreak) return;
    setStreak((prev) => {
      const cloudNewer = cloudStreak.lastDate > prev.lastDate;
      const cloudHigher = cloudStreak.lastDate === prev.lastDate && cloudStreak.count > prev.count;
      const localEmpty = !prev.lastDate && cloudStreak.count > 0;
      if (cloudNewer || cloudHigher || localEmpty) {
        return { count: cloudStreak.count, lastDate: cloudStreak.lastDate };
      }
      return prev;
    });
  }, [cloudStreak]);

  useEffect(() => {
    if (!cloudBookmarks || cloudBookmarks.length === 0) return;
    setBookmarks((prev) => {
      const merged = Array.from(new Set([...prev, ...cloudBookmarks])).slice(0, 40);
      if (merged.length === prev.length && merged.every((id, i) => id === prev[i])) {
        return prev;
      }
      return merged;
    });
  }, [cloudBookmarks]);

  const tx = (en: string, th: string, he: string) =>
    pickSacredText({ en, th, he }, lang, rtlMode);

  const advanceDailyStreak = () => {
    if (streak.lastDate === todayStr) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const nextCount = streak.lastDate === yesterday ? streak.count + 1 : 1;
    const next = { count: nextCount, lastDate: todayStr };
    setStreak(next);
    onSyncWisdomState?.(next, bookmarks);
  };

  const reportWisdomToJourney = (verse: SacredVerseEntry, tradId: SacredTraditionId) => {
    const meta = SACRED_TRADITIONS[tradId];
    onJourneyCapture?.({
      traditionLabel: pickSacredText(meta.title, lang, rtlMode),
      source: pickSacredText(verse.citation, lang, rtlMode),
      quote: pickSacredText(verse.quote, lang, rtlMode),
      practice: pickSacredText(verse.dailyPracticeSteps, lang, rtlMode),
    });
  };

  const handleSelectTradition = (next: SacredTraditionId) => {
    onChangeTradition(next);
    setRitualPhase('ready');
    setPracticeCompleted(false);
    setSavedToJournal(false);
    reportWisdomToJourney(getVerseByTraditionAndFocus(next, focus), next);
  };

  const handleSelectFocus = (next: SacredFocusId) => {
    setFocus(next);
    setRitualPhase('ready');
    setPracticeCompleted(false);
    setSavedToJournal(false);
    reportWisdomToJourney(getVerseByTraditionAndFocus(activeTradition, next), activeTradition);
  };

  const handlePerformRitualDraw = () => {
    setRitualPhase('illuminating');
    setPracticeCompleted(false);
    setSavedToJournal(false);
    window.setTimeout(() => {
      setRitualPhase('revealed');
      setSetupOverrideOpen(false);
      setRevealNonce((n) => n + 1);
      advanceDailyStreak();
      reportWisdomToJourney(activeVerse, activeTradition);
    }, 620);
  };

  const handleOpenMorningVerse = () => {
    onChangeTradition(dailyVerse.tradition);
    setFocus(dailyVerse.focus);
    setRitualPhase('revealed');
    setSetupOverrideOpen(false);
    setRevealNonce((n) => n + 1);
    setPracticeCompleted(false);
    setSavedToJournal(false);
    advanceDailyStreak();
    reportWisdomToJourney(dailyVerse, dailyVerse.tradition);
  };

  const handleToggleBookmark = (verseId: string) => {
    const next = bookmarks.includes(verseId)
      ? bookmarks.filter((id) => id !== verseId)
      : [verseId, ...bookmarks].slice(0, 40);
    setBookmarks(next);
    onSyncWisdomState?.(streak, next);
  };

  const handleSaveToJournal = () => {
    onSaveReading({
      portal: 'wisdom',
      title: `${pickSacredText(trad.title, lang, rtlMode)} · ${pickSacredText(activeVerse.citation, lang, rtlMode)}`,
      summary: pickSacredText(activeVerse.quote, lang, rtlMode),
      hint: `${pickSacredText(activeVerse.dailyPracticeTitle, lang, rtlMode)}: ${pickSacredText(activeVerse.dailyPracticeSteps, lang, rtlMode)}`,
    });
    setSavedToJournal(true);
  };

  const handleCopyQuote = async () => {
    const text = `“${pickSacredText(activeVerse.quote, lang, rtlMode)}”\n— ${pickSacredText(activeVerse.citation, lang, rtlMode)} (${pickSacredText(trad.title, lang, rtlMode)})\nKarmakura.com`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleGenerateStoryCard = () => {
    const dataUrl = renderIlluminatedWisdomCard({
      verse: activeVerse,
      lang,
      hebrewRtlMode: rtlMode,
      includeOriginalScript: showOriginalScript,
    });
    setCardPreviewUrl(dataUrl);
    setShareFeedback(null);
  };

  const handleDownloadStoryCard = () => {
    if (!cardPreviewUrl) return;
    const link = document.createElement('a');
    link.href = cardPreviewUrl;
    link.download = `karmakura-${activeVerse.tradition}-${activeVerse.focus}.png`;
    link.click();
    setShareFeedback(
      tx(
        'Saved 9:16 Illuminated Card — ready for Stories, WhatsApp, or LINE.',
        'บันทึกการ์ดคำคม 9:16 เรียบร้อยแล้ว พร้อมแชร์ลง Story, LINE หรือ WhatsApp',
        'כרטיס 9:16 נשמר בהצלחה — מוכן לשיתוף בסטורי או בווטסאפ.'
      )
    );
  };

  const handleNativeShareCard = async () => {
    if (!cardPreviewUrl) return;
    const shareText = `“${pickSacredText(activeVerse.quote, lang, rtlMode)}” — ${pickSacredText(activeVerse.citation, lang, rtlMode)} · Karmakura.com`;
    try {
      const res = await fetch(cardPreviewUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-${activeVerse.id}.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Karmakura Sacred Wisdom',
          text: shareText,
          files: [file],
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: 'Karmakura Sacred Wisdom',
          text: shareText,
          url: 'https://karmakura.com/#wisdom',
        });
        return;
      }
    } catch {
      // fall back to download + copy
    }
    handleDownloadStoryCard();
  };

  const bookmarkedVerses: SacredVerseEntry[] = bookmarks
    .map((id) => SACRED_VERSES.find((v) => v.id === id))
    .filter((v): v is SacredVerseEntry => Boolean(v));

  const isStageFocused = ritualPhase === 'revealed' && !setupOverrideOpen;

  return (
    <>
      <SpellPuffStage
        portalId="wisdom"
        lang={lang}
        dir={autoDir}
        isCollapsed={isStageFocused}
        breadcrumbText={`${pickSacredText(trad.title, lang, rtlMode)} · ${pickSacredText(
          activeVerse.citation,
          lang,
          rtlMode
        )}`}
        onExpand={() => setSetupOverrideOpen(true)}
        setupContent={
          <>
            {/* Unified Dark Temple Hall Header Banner */}
            <PortalHeroBanner
        portal="wisdom"
        lang={lang}
        profile={profile}
        imageSrc={sacredTempleHallImg}
      />

      {/* Shared Chamber Prompt Bar directly beneath the hero banner */}
      <ChamberPromptBar
        lang={lang}
        heading={t(lang, {
          th: 'เรื่องใดที่อยู่ในใจคุณวันนี้?',
          ja: '今、あなたの心にある問いは？',
          ko: '오늘 마음에 품고 있는 주제는 무엇인가요?',
          zh: '今天你心中牽掛什麼？',
          vi: 'Điều gì đang ở trong lòng bạn hôm nay?',
          hi: 'आज आपके मन में क्या विषय है?',
          es: '¿Qué llevas hoy en tu corazón?',
          en: 'What is on your heart today?',
        })}
        headingIcon={<BookOpen className="w-4 h-4 text-[#C9A25E]" />}
        presets={SACRED_FOCUS_OPTIONS.map<ChamberPromptPreset>((opt) => ({
          id: opt.id,
          label: pickSacredText(opt.label, lang, rtlMode),
          hint: pickSacredText(opt.prompt, lang, rtlMode),
          dotHex: trad.colors.primary || '#C9A25E',
        }))}
        activePresetId={focus}
        onSelectPreset={(preset) => handleSelectFocus(preset.id as SacredFocusId)}
        onSubmitText={(text) => {
          const lower = text.toLowerCase();
          const matchedTrad = TRADITION_ORDER.find((id) => {
            const item = SACRED_TRADITIONS[id];
            return (
              id.toLowerCase().includes(lower) ||
              pickSacredText(item.title, lang, rtlMode).toLowerCase().includes(lower)
            );
          });
          if (matchedTrad) {
            handleSelectTradition(matchedTrad);
          }
          const matchedFocus = SACRED_FOCUS_OPTIONS.find(
            (opt) =>
              pickSacredText(opt.label, lang, rtlMode).toLowerCase().includes(lower) ||
              pickSacredText(opt.prompt, lang, rtlMode).toLowerCase().includes(lower)
          );
          if (matchedFocus) {
            handleSelectFocus(matchedFocus.id);
          }
          handlePerformRitualDraw();
        }}
        presetButtonLabel={t(lang, {
          th: 'หัวข้อใจ',
          ja: 'テーマ',
          ko: '주제',
          zh: '心境主題',
          vi: 'Chủ đề',
          hi: 'विषय',
          es: 'Enfoque',
          en: 'Focus',
        })}
      />

      {/* Top Utility Ribbon: Daily Morning Verse Streak + Bookmarks + Draw Verse */}
      <section className="rounded-2xl border border-[#C9A25E]/22 bg-[#16120F]/88 backdrop-blur-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: `${SACRED_TRADITIONS[dailyVerse.tradition].colors.primary}20`,
              color: SACRED_TRADITIONS[dailyVerse.tradition].colors.primary,
            }}
          >
            <TraditionGuideSilhouette
              tradition={dailyVerse.tradition}
              className="w-6 h-6"
            />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#A89882]">
              <span className="font-semibold text-[#F3ECE0] inline-flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-[#D8B46D] shrink-0" />
                {tx('Morning Verse & Daily Blessing', 'ข้อคิดยามเช้าและพรประจำวัน', 'פסוק הבוקר וברכה יומית')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {streak.count > 0
                  ? tx(
                      `${streak.count}-day morning streak`,
                      `สะสมต่อเนื่อง ${streak.count} วัน`,
                      `רצף בוקר של ${streak.count} ימים`
                    )
                  : tx('Begin your morning streak', 'เริ่มสะสมพรประจำวันวันนี้', 'התחל רצף התבוננות יומי')}
              </span>
            </div>
            <p className="text-[13px] sm:text-sm text-[#D8CBB8] whitespace-normal leading-snug max-w-xl">
              “{pickSacredText(dailyVerse.quote, lang, rtlMode)}”
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePerformRitualDraw}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold bg-gradient-to-b from-[#DFBE7B] to-[#C4964B] text-[#14100C] hover:brightness-105 transition-all whitespace-normal leading-snug min-h-[42px]"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {tx('Receive Verse', 'รับข้อคิดศักดิ์สิทธิ์', 'קבל פסוק')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenMorningVerse}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-medium border border-[#C9A25E]/30 bg-[#1B1612]/90 text-[#F3ECE0] hover:border-[#C9A25E]/60 transition-colors whitespace-normal leading-snug min-h-[42px]"
          >
            <Flame className="w-4 h-4 text-[#D8B46D] shrink-0" />
            <span>
              {claimedDailyToday
                ? tx('Read Today’s Verse', 'อ่านข้อคิดวันนี้', 'קרא את פסוק היום')
                : tx('Receive Morning Blessing', 'รับพรยามเช้าวันนี้', 'קבל ברכת בוקר')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setBookmarksOpen((v) => !v)}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-medium border border-[#C9A25E]/22 bg-[#14110E]/85 text-[#D8CBB8] hover:border-[#C9A25E]/50 hover:text-[#F3ECE0] transition-colors whitespace-normal leading-snug min-h-[42px]"
          >
            <Bookmark className="w-4 h-4 shrink-0" />
            <span>
              {tx('Bookmarks', 'ที่คั่นข้อคิด', 'סימניות')} ({bookmarks.length})
            </span>
          </button>
        </div>
      </section>

      {/* Collapsible Saved Sacred Bookmarks Shelf */}
      {bookmarksOpen && (
        <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-[#171513] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-display font-semibold text-stone-900 dark:text-stone-100">
              {tx('Bookmarked Verses Across Traditions', 'ข้อคิดศักดิ์สิทธิ์ที่คุณบันทึกไว้', 'פסוקים שמורים ממסורות החכמה')}
            </h2>
            <button
              type="button"
              onClick={() => setBookmarksOpen(false)}
              aria-label="Close bookmarks"
              className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-200/60 dark:hover:bg-stone-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {bookmarkedVerses.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {tx(
                'When a verse speaks to your heart, tap Bookmark to keep it here for quiet mornings.',
                'เมื่อพบข้อคิดที่ตรงใจ แตะ “คั่นไว้” เพื่อเก็บไว้อ่านทบทวนในเช้าวันต่อไป',
                'כאשר פסוק נוגע בלבך, לחץ על שמירה כדי לחזור אליו בבקרים שקטים.'
              )}
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {bookmarkedVerses.map((v) => {
                const vTrad = SACRED_TRADITIONS[v.tradition];
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onChangeTradition(v.tradition);
                      setFocus(v.focus);
                      setRitualPhase('revealed');
                      setSetupOverrideOpen(false);
                      setBookmarksOpen(false);
                    }}
                    className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-[#1E1C1A] hover:border-amber-600/50 text-start transition-colors space-y-2 min-h-[44px]"
                  >
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                      <TraditionGuideSilhouette
                        tradition={v.tradition}
                        framed
                        accentColor={vTrad.colors.primary}
                        className="w-3.5 h-3.5"
                      />
                      <span className="whitespace-normal leading-snug">
                        {pickSacredText(vTrad.title, lang, rtlMode)} · {pickSacredText(v.citation, lang, rtlMode)}
                      </span>
                    </div>
                    <p className="text-[13px] sm:text-sm font-display italic text-stone-800 dark:text-stone-100 whitespace-normal leading-snug">
                      “{pickSacredText(v.quote, lang, rtlMode)}”
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* STEP 1 — Choose Tradition & Heart Focus */}
      <section className="space-y-6">
        <div className="space-y-1.5">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            {tx('01. Choose a Sacred Path', '01. เลือกแนวทางปัญญาที่ต้องการสนทนา', '01. בחר מסורת חכמה')}
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-stone-900 dark:text-stone-50 text-balance">
            {tx(
              'Eight Distinct Classical Traditions, Honored Authentically',
              'แปดสายธารแห่งปัญญาดั้งเดิม คงความแท้และแยกจากกันอย่างให้เกียรติ',
              'שמונה מסורות קלאסיות מובחנות, בשלמותן ובכבודן'
            )}
          </h2>
        </div>

        {/* 8 Distinct Tradition Selector Cards — Single-Column on Mobile/Tablet, 4-Column Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-5">
          {TRADITION_ORDER.map((id) => {
            const item = SACRED_TRADITIONS[id];
            const selected = activeTradition === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTradition(id)}
                style={{
                  borderColor: selected ? item.colors.primary : undefined,
                }}
                className={`group rounded-2xl border p-5 sm:p-6 text-start transition-all flex flex-col justify-between gap-4 min-h-[188px] ${
                  selected
                    ? 'bg-[#FBF9F5] dark:bg-[#1B1917] shadow-md'
                    : 'border-stone-200 dark:border-stone-800 bg-[#FBF9F5]/65 dark:bg-[#171513]/75 hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2">
                      <TraditionGuideSilhouette
                        tradition={id}
                        framed
                        accentColor={item.colors.primary}
                        className="w-4 h-4"
                      />
                      <span
                        style={{ color: item.colors.primary }}
                        className="dark:brightness-125 transition-transform group-hover:scale-105"
                      >
                        <TraditionGeometryEmblem tradition={id} className="w-7 h-7" />
                      </span>
                    </div>
                    <span className="text-xs text-stone-500 dark:text-stone-400">
                      {pickSacredText(item.paletteName, lang, rtlMode)}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-lg font-display font-semibold text-stone-900 dark:text-stone-50 leading-snug">
                      {pickSacredText(item.title, lang, rtlMode)}
                    </div>
                    <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                      {pickSacredText(item.subtitle, lang, rtlMode)}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-200/75 dark:border-stone-800/80 text-xs text-stone-500 dark:text-stone-400 leading-snug">
                  {item.sources.slice(0, 2).join(' · ')}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Tradition Curatorial Profile Strip (Methods & Classical Lineage — Zero Pills) */}
        <div className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-[#FBF9F5]/80 dark:bg-[#171513] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <TraditionGuideSilhouette
                tradition={activeTradition}
                accentColor={trad.colors.primary}
                className="w-4 h-4"
              />
              <span>{tx('Authentic Contemplative Methods', 'แนวทางการใคร่ครวญดั้งเดิม', 'שיטות התבוננות מסורתיות')}</span>
            </div>
            <p className="text-sm sm:text-base text-stone-700 dark:text-stone-200 leading-relaxed">
              {trad.methods.map((m) => pickSacredText(m, lang, rtlMode)).join('  ·  ')}
            </p>
          </div>
          <div className="lg:col-span-5 lg:border-s border-stone-200 dark:border-stone-800 lg:ps-6 space-y-2.5">
            <div className="text-xs text-stone-500 dark:text-stone-400">
              {tx('Classical Figures & Verified Texts', 'ครูอาจารย์และคัมภีร์อ้างอิงแท้', 'חכמים ומקורות קלאסיים מאומתים')}
            </div>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              {trad.figures.join(', ')} — <span className="italic">{trad.sources.join(', ')}</span>
            </p>
          </div>
        </div>
      </section>
          </>
        }
        stageContent={
          isStageFocused && ritualPhase === 'revealed' ? (
            <ChamberRevealStage
              revealKey={`wisdom-${activeVerse.id}-${revealNonce}`}
              variant="wisdom"
              accentHex={trad.colors.primary || '#D4AF6A'}
              lang={lang}
              playBowlChime
              eyebrow={pickSacredText(trad.title, lang, rtlMode)}
              title={pickSacredText(activeVerse.citation, lang, rtlMode)}
              subtitle={pickSacredText(activeVerse.sageAttribution, lang, rtlMode)}
              narrativeText={sanitizeTtsText(pickSacredText(activeVerse.mentorReflection, lang, rtlMode))}
              autoSpeak={false}
              stageControls={
                <div className="space-y-2.5">
                  {activeVerse.recitationLines && activeVerse.recitationLines.length > 0 && isReciting && reciteMode === 'echo' && activeReciteLine !== null && (
                    <div
                      dir="rtl"
                      className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-center space-y-1"
                    >
                      <p
                        style={{ fontFamily: '"Frank Ruhl Libre", Georgia, serif' }}
                        className="text-base sm:text-lg text-amber-100 leading-snug"
                      >
                        {activeVerse.recitationLines[activeReciteLine]?.original}
                      </p>
                      <p dir="ltr" className="text-xs italic text-stone-300">
                        {activeVerse.recitationLines[activeReciteLine]?.en}
                      </p>
                    </div>
                  )}
                  {renderReciteAlongBar(true)}
                </div>
              }
              heroVisual={
                <div
                  className="w-full max-w-2xl rounded-2xl border px-5 py-6 text-center space-y-3 bg-[#FAF6EE] dark:bg-[#141312] shadow-xl"
                  style={{
                    borderColor: `${trad.colors.primary}66`,
                    boxShadow: `0 0 38px ${trad.colors.primary}30`,
                  }}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span style={{ color: trad.colors.primary }}>
                      <TraditionGeometryEmblem tradition={activeTradition} className="w-7 h-7" />
                    </span>
                    <span className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                      {pickSacredText(trad.title, lang, rtlMode)}
                    </span>
                  </div>
                  {showOriginalScript && activeVerse.originalScript && (
                    <div className="space-y-1.5">
                      <p
                        dir={activeVerse.originalScriptDir}
                        style={{
                          fontFamily:
                            activeTradition === 'imam'
                              ? '"Amiri", Georgia, serif'
                              : activeTradition === 'rabbi'
                                ? '"Frank Ruhl Libre", Georgia, serif'
                                : 'var(--font-display)',
                        }}
                        className="text-lg sm:text-2xl text-stone-800 dark:text-amber-100/95 leading-relaxed whitespace-nowrap overflow-x-auto no-scrollbar px-1"
                      >
                        {activeVerse.originalScript}
                      </p>
                      {showTransliteration && activeVerse.transliteration && (
                        <p dir="ltr" className="text-xs italic text-stone-500 dark:text-stone-400">
                          {activeVerse.transliteration}
                        </p>
                      )}
                    </div>
                  )}
                  <p className="font-display italic text-lg sm:text-2xl font-medium text-stone-900 dark:text-stone-50 leading-snug">
                    “{pickSacredText(activeVerse.quote, lang, rtlMode)}”
                  </p>
                  <div className="text-xs font-semibold text-stone-600 dark:text-stone-400">
                    — {pickSacredText(activeVerse.citation, lang, rtlMode)}
                  </div>
                </div>
              }
              dockedVisual={
                <div
                  className="w-full max-w-3xl rounded-xl border px-3.5 py-2.5 flex items-center gap-3 bg-[#FBF8F1] dark:bg-[#191714]"
                  style={{ borderColor: `${trad.colors.primary}45` }}
                >
                  <span style={{ color: trad.colors.primary }} className="shrink-0">
                    <TraditionGeometryEmblem tradition={activeTradition} className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1 text-left">
                    {showOriginalScript && activeVerse.originalScript && (
                      <p
                        dir={activeVerse.originalScriptDir}
                        style={{
                          fontFamily:
                            activeTradition === 'imam'
                              ? '"Amiri", Georgia, serif'
                              : activeTradition === 'rabbi'
                                ? '"Frank Ruhl Libre", Georgia, serif'
                                : 'var(--font-display)',
                        }}
                        className="text-base sm:text-lg text-stone-900 dark:text-amber-100/95 leading-snug whitespace-nowrap overflow-x-auto no-scrollbar text-right"
                      >
                        {activeVerse.originalScript}
                      </p>
                    )}
                    {showTransliteration && activeVerse.transliteration && (
                      <p dir="ltr" className="text-[11px] italic text-stone-500 dark:text-stone-400 truncate">
                        {activeVerse.transliteration}
                      </p>
                    )}
                    <p className="font-display italic text-xs sm:text-sm font-medium text-stone-900 dark:text-stone-100 leading-snug">
                      “{pickSacredText(activeVerse.quote, lang, rtlMode)}”
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400">
                      <span>{pickSacredText(activeVerse.citation, lang, rtlMode)}</span>
                      {activeVerse.transliteration && (
                        <button
                          type="button"
                          onClick={() => setShowTransliteration((v) => !v)}
                          className="text-[11px] underline underline-offset-2 text-amber-700 dark:text-amber-300/90 hover:opacity-80"
                        >
                          {showTransliteration
                            ? tx('Hide transliteration', 'ซ่อนคำอ่าน', 'הסתר תעתיק')
                            : tx('Show transliteration', 'แสดงคำอ่าน', 'הצג תעתיק')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              }
              footerActions={
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setPracticeCompleted(true);
                      advanceDailyStreak();
                    }}
                    style={practiceCompleted ? { backgroundColor: trad.colors.primary } : undefined}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold min-h-[38px] transition-colors ${
                      practiceCompleted
                        ? 'text-white'
                        : 'border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {practiceCompleted
                        ? tx('Practiced', 'ปฏิบัติแล้ว', 'בוצע')
                        : tx('Complete Practice', 'บันทึกการปฏิบัติ', 'סמן תרגול')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateStoryCard}
                    style={{ backgroundColor: trad.colors.primary }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white hover:opacity-95 min-h-[38px] transition-opacity"
                  >
                    <Share2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{tx('9:16 Card', 'การ์ด 9:16', 'כרטיס 9:16')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleBookmark(activeVerse.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[38px] transition-colors"
                  >
                    {isBookmarked ? (
                      <BookmarkCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{isBookmarked ? tx('Saved', 'คั่นแล้ว', 'נשמר') : tx('Bookmark', 'คั่นไว้', 'שמור')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveToJournal}
                    disabled={savedToJournal}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-65 min-h-[38px] transition-colors"
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{savedToJournal ? tx('Journaled', 'ลงสมุดแล้ว', 'ביומן') : tx('Journal', 'ลงสมุด', 'ליומן')}</span>
                  </button>
                </>
              }
              drawerTitle={tx('Scripture, Context & Practice', 'ต้นฉบับ บริบท & แนวปฏิบัติ', 'מקור, הקשר ותרגול יומי')}
              drawerContent={
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowOriginalScript((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[38px]"
                    >
                      <Languages className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {showOriginalScript
                          ? tx(`Hide ${activeVerse.originalScriptLabel}`, 'ซ่อนอักษรต้นฉบับ', `הסתר מקור`)
                          : tx(`Show ${activeVerse.originalScriptLabel}`, 'แสดงอักษรต้นฉบับ', `הצג מקור`)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyQuote()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[38px]"
                    >
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>{copiedQuote ? tx('Copied', 'คัดลอกแล้ว', 'הועתק') : tx('Copy', 'คัดลอก', 'העתק')}</span>
                    </button>
                  </div>

                  {showOriginalScript && (
                    <div
                      dir={activeVerse.originalScriptDir}
                      className="py-3.5 px-4 rounded-2xl bg-stone-100/75 dark:bg-[#1E1B18] space-y-1.5 text-center"
                    >
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        {activeVerse.originalScriptLabel}
                      </div>
                      <p className="text-lg sm:text-xl leading-relaxed text-stone-900 dark:text-amber-100/95">
                        {activeVerse.originalScript}
                      </p>
                      <p dir="ltr" className="text-xs italic text-stone-500 dark:text-stone-400">
                        {activeVerse.transliteration}
                      </p>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-stone-100/70 dark:bg-[#1C1A17] border border-stone-200 dark:border-stone-800 space-y-1.5">
                    <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {tx('Historical & Scriptural Context', 'บริบททางประวัติศาสตร์และคัมภีร์', 'הקשר היסטורי ופרשני')}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      {pickSacredText(activeVerse.scripturalContext, lang, rtlMode)}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#F4F0E7]/75 dark:bg-[#1C1A17] space-y-2.5">
                    <div className="text-xs text-stone-500 dark:text-stone-400">
                      {tx('One Simple Daily Practice', 'แนวทางปฏิบัติเรียบง่ายประจำวัน', 'תרגול יומי פשוט')}
                    </div>
                    <h4 className="text-base font-display font-semibold text-stone-900 dark:text-stone-50">
                      {pickSacredText(activeVerse.dailyPracticeTitle, lang, rtlMode)}
                    </h4>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      {pickSacredText(activeVerse.dailyPracticeSteps, lang, rtlMode)}
                    </p>
                  </div>

                  <ArchetypeLensBox
                    moduleId="wisdom"
                    lang={lang}
                    readingTitle={`${pickSacredText(trad.title, lang, rtlMode)} · ${pickSacredText(activeVerse.dailyPracticeTitle, lang, rtlMode)}`}
                    readingSummary={`${pickSacredText(activeVerse.quote, lang, rtlMode)} ${pickSacredText(activeVerse.mentorReflection, lang, rtlMode)}`}
                    readingHighlight={pickSacredText(activeVerse.dailyPracticeTitle, lang, rtlMode)}
                  />

                  <AcquireMineralLink drop={wisdomMineralDrop} lang={lang} />

                  <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                    {tx(
                      'Boundary Note: Classical scripture citations and contemplative reflections are offered for personal inspiration—not formal religious rulings or sacraments.',
                      'หมายเหตุด้วยความเคารพ: ข้อธรรมและคัมภีร์คลาสสิกจัดทำขึ้นเพื่อการใคร่ครวญและดูแลใจส่วนบุคคล มิใช่คำวินิจฉัยทางศาสนา',
                      'הערת כבוד: מדור המסורות מציע פסוקים מאומתים והתבוננות אישית להשראה יומיומית ואינו מהווה פסיקה דתית.'
                    )}
                  </p>
                </div>
              }
            />
          ) : (
          <div className="space-y-6">
            {/* STEP 2 & 3 — Sacred Draw Ritual Stage -> Illuminated Reading Card */}
            <section
              data-reading-anchor="true"
              className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-[#161412] overflow-hidden shadow-sm"
            >
        {ritualPhase !== 'revealed' ? (
          /* Interactive Sacred Draw / Candle / Scroll / Page Ritual Moment */
          <div className="relative px-6 py-12 sm:py-16 flex flex-col items-center text-center space-y-6">
            {/* Subtle Candlelit Radial Halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-35"
              style={{
                background: `radial-gradient(circle at 50% 38%, ${trad.colors.accent}24 0%, transparent 62%)`,
              }}
            />

            <div
              style={{
                color: trad.colors.primary,
                borderColor: `${trad.colors.accent}55`,
              }}
              className={`relative w-20 h-20 rounded-full border flex items-center justify-center bg-[#F7F3EA] dark:bg-[#1E1B18] transition-transform duration-500 ${
                ritualPhase === 'illuminating' ? 'scale-110 opacity-85' : ''
              }`}
            >
              {trad.ritualKind === 'candle' || trad.ritualKind === 'lantern' ? (
                <Flame
                  className={`w-9 h-9 transition-transform duration-500 ${
                    ritualPhase === 'illuminating' ? 'scale-125 text-amber-500' : ''
                  }`}
                />
              ) : trad.ritualKind === 'scroll' ? (
                <ScrollText className="w-9 h-9" />
              ) : (
                <BookOpen className="w-9 h-9" />
              )}
            </div>

            <div className="relative max-w-xl space-y-2.5">
              <div className="inline-flex items-center justify-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                <TraditionGuideSilhouette
                  tradition={activeTradition}
                  accentColor={trad.colors.primary}
                  className="w-4 h-4"
                />
                <span>
                  {pickSacredText(trad.title, lang, rtlMode)} ·{' '}
                  {pickSacredText(
                    SACRED_FOCUS_OPTIONS.find((f) => f.id === focus)!.label,
                    lang,
                    rtlMode
                  )}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-semibold text-stone-900 dark:text-stone-50 text-balance">
                {pickSacredText(trad.ritualActionLabel, lang, rtlMode)}
              </h3>
              <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
                {pickSacredText(trad.ritualSubtitle, lang, rtlMode)}
              </p>
            </div>

            <button
              type="button"
              disabled={ritualPhase === 'illuminating'}
              onClick={handlePerformRitualDraw}
              style={{ backgroundColor: trad.colors.primary }}
              className="relative inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[13px] sm:text-sm font-medium text-white hover:opacity-95 active:scale-[0.98] transition-all shadow-md min-h-[48px] whitespace-normal leading-snug text-center"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {ritualPhase === 'illuminating'
                  ? tx('Opening verified scripture…', 'กำลังเปิดรับข้อธรรมคลาสสิก…', 'פותח מקור קלאסי מאומת…')
                  : pickSacredText(trad.ritualActionLabel, lang, rtlMode)}
              </span>
            </button>
          </div>
        ) : (
          /* Revealed Verified Scripture + Mentor Reflection + Daily Practice */
          <div className="divide-y divide-stone-200/80 dark:divide-stone-800/80">
            {/* Illuminated Scripture Header & Pull Quote */}
            <div className="p-5 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                  <TraditionGuideSilhouette
                    tradition={activeTradition}
                    framed
                    accentColor={trad.colors.primary}
                    className="w-4 h-4"
                  />
                  <span style={{ color: trad.colors.primary }} className="dark:brightness-125">
                    <TraditionGeometryEmblem tradition={activeTradition} className="w-5 h-5" />
                  </span>
                  <span className="font-semibold text-stone-800 dark:text-stone-200 whitespace-normal leading-snug">
                    {pickSacredText(trad.title, lang, rtlMode)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-normal leading-snug">{pickSacredText(activeVerse.methodName, lang, rtlMode)}</span>
                </div>

                {/* Toggle Original Script Display */}
                <button
                  type="button"
                  onClick={() => setShowOriginalScript((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-normal leading-snug min-h-[42px]"
                >
                  <Languages className="w-4 h-4 shrink-0" />
                  <span>
                    {showOriginalScript
                      ? tx(`Hide ${activeVerse.originalScriptLabel}`, `ซ่อนอักษรต้นฉบับ`, `הסתר מקור (${activeVerse.originalScriptLabel})`)
                      : tx(`Show ${activeVerse.originalScriptLabel}`, `แสดงอักษรต้นฉบับ`, `הצג מקור (${activeVerse.originalScriptLabel})`)}
                  </span>
                </button>
              </div>

              {/* Original Script One-Liner Directly Above English Translation */}
              {showOriginalScript && (
                <div
                  dir={activeVerse.originalScriptDir}
                  className="py-4 px-5 rounded-2xl bg-stone-100/75 dark:bg-[#1E1B18] space-y-2 text-center"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400" dir="ltr">
                    <span>{activeVerse.originalScriptLabel}</span>
                    {activeVerse.transliteration && (
                      <button
                        type="button"
                        onClick={() => setShowTransliteration((v) => !v)}
                        className="underline underline-offset-2 hover:text-stone-800 dark:hover:text-amber-200 transition-colors"
                      >
                        {showTransliteration
                          ? tx('Hide transliteration', 'ซ่อนคำอ่าน', 'הסתר תעתיק')
                          : tx('Show transliteration', 'แสดงคำอ่าน', 'הצג תעתיק')}
                      </button>
                    )}
                  </div>
                  <p
                    style={{
                      fontFamily:
                        activeTradition === 'imam'
                          ? '"Amiri", Georgia, serif'
                          : activeTradition === 'rabbi'
                            ? '"Frank Ruhl Libre", Georgia, serif'
                            : 'var(--font-display)',
                    }}
                    className="text-xl sm:text-2xl leading-relaxed text-stone-900 dark:text-amber-100/95 whitespace-nowrap overflow-x-auto no-scrollbar px-1"
                  >
                    {activeVerse.originalScript}
                  </p>
                  {showTransliteration && (
                    <p
                      dir="ltr"
                      className="text-xs italic text-stone-500 dark:text-stone-400 max-w-2xl mx-auto"
                    >
                      {activeVerse.transliteration}
                    </p>
                  )}
                </div>
              )}

              {/* Editorial Pull Quote with Sanitized Play + Teach-to-Recite Controls */}
              <blockquote className="py-5 border-y border-stone-200/90 dark:border-stone-800 space-y-4">
                <div className="flow-root max-w-3xl mx-auto">
                  <InlinePlayButton
                    text={sanitizeTtsText(pickSacredText(activeVerse.quote, lang, rtlMode))}
                    matchProbe={pickSacredText(activeVerse.quote, lang, rtlMode)}
                    lang={lang}
                    playBowlChime
                  />
                  <p className="text-xl sm:text-3xl font-display italic font-medium leading-snug text-stone-900 dark:text-stone-50 whitespace-normal">
                    “{pickSacredText(activeVerse.quote, lang, rtlMode)}”
                  </p>
                </div>
                <div className="max-w-3xl mx-auto">
                  {renderReciteAlongBar(false)}
                </div>
                <footer className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 space-y-0.5 text-center">
                  <div className="font-semibold text-stone-800 dark:text-stone-200">
                    {pickSacredText(activeVerse.citation, lang, rtlMode)}
                  </div>
                  <div>{pickSacredText(activeVerse.sageAttribution, lang, rtlMode)}</div>
                </footer>
              </blockquote>
            </div>

            {/* Step 3: Compassionate Mentor Reflection & Historical Context (Asymmetric Editorial Grid) */}
            <div className="p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
                  <TraditionGuideSilhouette
                    tradition={activeTradition}
                    accentColor={trad.colors.primary}
                    className="w-4 h-4"
                  />
                  <span>{pickSacredText(trad.mentorVoiceLabel, lang, rtlMode)}</span>
                </div>
                <div className="flow-root">
                  <InlinePlayButton
                    text={sanitizeTtsText(pickSacredText(activeVerse.mentorReflection, lang, rtlMode))}
                    lang={lang}
                    playBowlChime
                  />
                  <p className="sanctuary-prose text-stone-800 dark:text-stone-200 whitespace-normal">
                    {pickSacredText(activeVerse.mentorReflection, lang, rtlMode)}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-200/80 dark:border-stone-800 space-y-1.5">
                  <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                    {tx('Historical & Scriptural Context', 'บริบททางประวัติศาสตร์และคัมภีร์', 'הקשר היסטורי ופרשני')}
                  </div>
                  <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                    {pickSacredText(activeVerse.scripturalContext, lang, rtlMode)}
                  </p>
                </div>
              </div>

              {/* Practical Authentic Daily Practice Panel */}
              <aside className="lg:col-span-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#F4F0E7]/75 dark:bg-[#1C1A17] p-5 sm:p-6 space-y-4">
                <div className="space-y-1">
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    {tx('One Simple Daily Practice', 'แนวทางปฏิบัติเรียบง่ายประจำวัน', 'תרגול יומי פשוט ואותנטי')}
                  </div>
                  <h4 className="text-lg font-display font-semibold text-stone-900 dark:text-stone-50">
                    {pickSacredText(activeVerse.dailyPracticeTitle, lang, rtlMode)}
                  </h4>
                </div>

                <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                  {pickSacredText(activeVerse.dailyPracticeSteps, lang, rtlMode)}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setPracticeCompleted(true);
                    advanceDailyStreak();
                  }}
                  style={practiceCompleted ? { backgroundColor: trad.colors.primary } : undefined}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] ${
                    practiceCompleted
                      ? 'text-white'
                      : 'border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 hover:bg-white dark:hover:bg-stone-800'
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {practiceCompleted
                      ? tx('Practice Completed Today', 'ปฏิบัติเรียบร้อยแล้ววันนี้', 'התרגול הושלם להיום')
                      : tx('Mark Today’s Practice Complete', 'บันทึกว่าได้ปฏิบัติแล้ววันนี้', 'סמן שהתרגול בוצע היום')}
                  </span>
                </button>
              </aside>
            </div>

            {/* Action & Viral Sharing Bar */}
            <div className="px-5 py-5 sm:px-10 bg-[#F5F1E8]/60 dark:bg-[#191715] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerateStoryCard}
                  style={{ backgroundColor: trad.colors.primary }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-medium text-white hover:opacity-95 transition-opacity whitespace-normal leading-snug text-left min-h-[42px]"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>
                    {tx(
                      'Create 9:16 Illuminated Share Card',
                      'สร้างการ์ดคำคม 9:16 สำหรับแชร์ Story / LINE',
                      'צור כרטיס שיתוף מאויר 9:16'
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleBookmark(activeVerse.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-stone-800 transition-colors whitespace-normal leading-snug text-left min-h-[42px]"
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  ) : (
                    <Bookmark className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {isBookmarked
                      ? tx('Bookmarked', 'คั่นไว้แล้ว', 'נשמר בסימניות')
                      : tx('Bookmark Verse', 'คั่นข้อคิดนี้ไว้', 'שמור בסימניות')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveToJournal}
                  disabled={savedToJournal}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-stone-800 disabled:opacity-65 transition-colors whitespace-normal leading-snug text-left min-h-[42px]"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {savedToJournal
                      ? tx('Saved to Journal', 'บันทึกลงสมุดแล้ว', 'נשמר ביומן')
                      : tx('Save to Journal', 'บันทึกลงสมุดใจ', 'שמור ביומן')}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyQuote()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-50 transition-colors whitespace-normal leading-snug min-h-[42px]"
              >
                <Copy className="w-4 h-4 shrink-0" />
                <span>
                  {copiedQuote
                    ? tx('Copied', 'คัดลอกแล้ว', 'הועתק')
                    : tx('Copy Citation', 'คัดลอกข้อความ', 'העתק ציטוט')}
                </span>
              </button>
            </div>

            <div className="px-6 pb-5 sm:px-10 bg-[#F5F1E8]/60 dark:bg-[#191715] space-y-3">
              <ArchetypeLensBox
                moduleId="wisdom"
                lang={lang}
                readingTitle={`${pickSacredText(trad.title, lang, rtlMode)} · ${pickSacredText(activeVerse.dailyPracticeTitle, lang, rtlMode)}`}
                readingSummary={`${pickSacredText(activeVerse.quote, lang, rtlMode)} ${pickSacredText(activeVerse.mentorReflection, lang, rtlMode)}`}
                readingHighlight={pickSacredText(activeVerse.dailyPracticeTitle, lang, rtlMode)}
              />
              <AcquireMineralLink drop={wisdomMineralDrop} lang={lang} />
            </div>
          </div>
        )}
      </section>

      {/* Respectful Boundary Footer */}
      <footer className="pt-2 text-center max-w-2xl mx-auto">
        <p className="text-xs leading-relaxed text-stone-500 dark:text-stone-400">
          {tx(
            'Boundary Note: Sacred Traditions & Spiritual Wisdom on Karmakura offers classical scripture citations and contemplative reflections for personal inspiration and calm daily practice—not formal religious rulings, halakhic or fatwa judgments, confessions, or sacraments.',
            'หมายเหตุด้วยความเคารพ: พื้นที่ปัญญาจารีตบน Karmakura จัดทำขึ้นเพื่อการใคร่ครวญข้อธรรมและคัมภีร์คลาสสิกสำหรับการดูแลใจส่วนบุคคล มิใช่คำวินิจฉัยทางศาสนา พิธีกรรม หรือศีลศักดิ์สิทธิ์',
            'הערת כבוד וגבולות: מדור המסורות והחכמה הרוחנית ב-Karmakura מציע פסוקים מאומתים והתבוננות אישית להשראה יומיומית, ואינו מהווה פסיקה דתית רשמית, פסק הלכה, פתווה או טקס דתי.'
          )}
        </p>
      </footer>
          </div>
          )
        }
      />

      {/* One-Tap 9:16 Illuminated Wisdom Story Card Preview & Export Modal */}
      {cardPreviewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Illuminated Wisdom Story Card"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FBF9F5] dark:bg-[#191715] border border-stone-200 dark:border-stone-800 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-50">
                  {tx('Illuminated 9:16 Story Card', 'การ์ดคำคมวิจิตรขนาด 9:16', 'כרטיס חכמה מאויר 9:16')}
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {pickSacredText(trad.paletteName, lang, rtlMode)} · Karmakura.com
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCardPreviewUrl(null)}
                aria-label="Close card preview"
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center">
              <img
                src={cardPreviewUrl}
                alt="Illuminated Sacred Wisdom Share Card"
                className="max-h-[58vh] w-auto rounded-2xl shadow-lg border border-stone-200 dark:border-stone-800"
              />
            </div>

            {shareFeedback && (
              <p className="text-xs text-center text-teal-800 dark:text-teal-300">
                {shareFeedback}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadStoryCard}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[42px]"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{tx('Download PNG', 'ดาวน์โหลด PNG', 'הורד תמונה')}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleNativeShareCard()}
                style={{ backgroundColor: trad.colors.primary }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium text-white hover:opacity-95 transition-opacity min-h-[42px]"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>{tx('Share Story', 'แชร์เลย', 'שתף בסטורי')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
