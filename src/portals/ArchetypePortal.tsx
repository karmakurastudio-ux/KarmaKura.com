import React, { useEffect, useMemo, useState } from 'react';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  ChevronDown,
  Compass,
  Download,
  Eye,
  Flame,
  HeartHandshake,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { Language, SavedReading, UserProfile } from '../types';
import {
  ALL_64_ARCHETYPES,
  ARCHETYPE_FAQS,
  ArchetypeProfile,
  ArchetypeResult,
  AxisScore,
  compareArchetypeCodes,
  COSMIC_AXES,
  FEATURED_HERO_CODES,
  getQuestionsForMode,
  resolveArchetypeProfile,
  scoreArchetypeTest,
  TestMode,
  WORLD_ARCHETYPE_VIEWS,
} from '../data/archetype64Data';
import { renderArchetypeShareCard } from '../lib/archetypeCardCanvas';
import { jungleAudioEngine } from '../lib/jungleAudioEngine';
import { t } from '../lib/i18n';
import { InlinePlayButton } from '../components/InlinePlayButton';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import {
  loadUnifiedEcosystemProfile,
  requestGlobalPortalNavigation,
  saveArchetypeToEcosystem,
} from '../lib/ecosystemProfileStore';
import {
  subscribeThemeSwitchEvent,
  triggerSanctuaryEdgeFlare,
  useSanctuaryTheme,
} from '../lib/sanctuaryThemes';

interface ArchetypePortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
}

type PortalView = 'landing' | 'test' | 'results';
type AnalysisTab = 'essence' | 'shadow' | 'compatibility' | 'lifepath';

const SLIDER_STOPS: { value: number; short: string }[] = [
  { value: -3, short: 'Strong' },
  { value: -2, short: 'Clear' },
  { value: -1, short: 'Slight' },
  { value: 0, short: 'Center' },
  { value: 1, short: 'Slight' },
  { value: 2, short: 'Clear' },
  { value: 3, short: 'Strong' },
];

interface SegmentedPillOption<T extends string> {
  value: T;
  label: string;
}

function LiquidSegmentedPill<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  compact = false,
}: {
  options: [SegmentedPillOption<T>, SegmentedPillOption<T>];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  compact?: boolean;
}) {
  const activeIdx = value === options[1].value ? 1 : 0;
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`relative inline-grid grid-cols-2 items-center p-1 rounded-full bg-white/[0.06] backdrop-blur-2xl border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_28px_rgba(0,0,0,0.28)] select-none ${
        compact ? 'min-w-[270px] sm:min-w-[300px]' : 'w-full sm:w-auto sm:min-w-[360px]'
      }`}
    >
      {/* Smooth sliding translucent Liquid Glass thumb */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-white/[0.18] backdrop-blur-xl border border-white/[0.26] shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_6px_18px_rgba(0,0,0,0.34)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translate3d(${activeIdx * 100}%, 0, 0)` }}
      />
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 rounded-full text-center whitespace-nowrap transition-colors duration-200 liquid-press ${
              compact ? 'px-3.5 py-1.5 text-xs' : 'px-4 py-2 text-xs sm:text-[13px]'
            } ${
              isActive
                ? 'font-semibold text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]'
                : 'font-medium text-white/65 hover:text-white/90'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}


const TotemCrestSvg: React.FC<{ totemKey: ArchetypeProfile['totemKey']; className?: string }> = ({
  totemKey,
  className = 'w-11 h-11',
}) => {
  // Minimalist geometric gold sigil unique to each spirit totem family
  const variant =
    totemKey === 'owl' || totemKey === 'raven' || totemKey === 'falcon' || totemKey === 'crane'
      ? 'winged'
      : totemKey === 'phoenix' || totemKey === 'butterfly'
        ? 'radiant'
        : totemKey === 'dolphin' || totemKey === 'swan'
          ? 'tide'
          : 'crowned';

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.4" />
      <polygon
        points="32,7 54,19.5 54,44.5 32,57 10,44.5 10,19.5"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      {variant === 'winged' && (
        <>
          <path
            d="M15 29C22 22 28 24 32 32C36 24 42 22 49 29C44 37 38 40 32 45C26 40 20 37 15 29Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="24" r="3" fill="currentColor" />
        </>
      )}
      {variant === 'radiant' && (
        <>
          <path
            d="M32 14L37 27L50 32L37 37L32 50L27 37L14 32L27 27L32 14Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="4.5" fill="currentColor" />
        </>
      )}
      {variant === 'tide' && (
        <>
          <path
            d="M16 34C21 25 27 25 32 32C37 39 43 39 48 30"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M19 42C24 36 29 36 32 40C35 44 40 44 45 38"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="21" r="3.2" fill="currentColor" />
        </>
      )}
      {variant === 'crowned' && (
        <>
          <path
            d="M18 41L22 24L32 31L42 24L46 41H18Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="18" r="2.8" fill="currentColor" />
        </>
      )}
    </svg>
  );
};

const HexRadarChart: React.FC<{ axes: AxisScore[] }> = ({ axes }) => {
  const cx = 180;
  const cy = 166;
  const maxR = 104;

  const ringPoints = (scale: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      return `${(cx + Math.cos(angle) * maxR * scale).toFixed(1)},${(
        cy +
        Math.sin(angle) * maxR * scale
      ).toFixed(1)}`;
    }).join(' ');

  const dataCoords = axes.map((ax, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const norm = Math.max(0.28, ax.dominantPct / 100);
    return {
      x: cx + Math.cos(angle) * maxR * norm,
      y: cy + Math.sin(angle) * maxR * norm,
      lx: cx + Math.cos(angle) * (maxR + 30),
      ly: cy + Math.sin(angle) * (maxR + 24),
      ax,
    };
  });

  const polygonPoints = dataCoords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox="0 0 360 332"
      className="w-full max-w-[360px] mx-auto select-none"
      role="img"
      aria-label="Six-axis mystic archetype radar chart"
    >
      <defs>
        <linearGradient id="archetypeRadarFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E8C987" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#9B7AF2" stopOpacity="0.28" />
        </linearGradient>
      </defs>

      {[0.33, 0.66, 1].map((scale, idx) => (
        <polygon
          key={scale}
          points={ringPoints(scale)}
          fill="none"
          stroke={idx === 2 ? 'rgba(212,175,106,0.45)' : 'rgba(148,163,184,0.22)'}
          strokeWidth={idx === 2 ? 1.4 : 1}
        />
      ))}

      {axes.map((ax, i) => {
        const angle = (Math.PI / 3) * i - Math.PI / 2;
        const ex = cx + Math.cos(angle) * maxR;
        const ey = cy + Math.sin(angle) * maxR;
        return (
          <line
            key={ax.axis}
            x1={cx}
            y1={cy}
            x2={ex}
            y2={ey}
            stroke="rgba(212,175,106,0.22)"
            strokeWidth="1"
          />
        );
      })}

      <polygon
        points={polygonPoints}
        fill="url(#archetypeRadarFill)"
        stroke="#D4AF6A"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {dataCoords.map((pt) => (
        <g key={pt.ax.axis}>
          <circle
            cx={pt.x}
            cy={pt.y}
            r="4.5"
            fill="#FFF5D6"
            stroke="#B8893A"
            strokeWidth="2"
          />
          <text
            x={pt.lx}
            y={pt.ly}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-[#7D5E26] dark:fill-[#F3DA9E] text-[11px] font-bold font-mono-tabular"
          >
            {pt.ax.dominantCode} {pt.ax.dominantPct}%
          </text>
          <text
            x={pt.lx}
            y={pt.ly + 13}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-[#64697B] dark:fill-[#9D978C] text-[9.5px] font-medium"
          >
            {pt.ax.dominantName}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const ArchetypePortal: React.FC<ArchetypePortalProps> = ({ lang, onSaveReading }) => {
  const [savedResult, setSavedResult] = useState<ArchetypeResult | null>(() => {
    return loadUnifiedEcosystemProfile().archetype;
  });

  const [view, setView] = useState<PortalView>('landing');
  const [mode, setMode] = useState<TestMode>('quick');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeResult, setActiveResult] = useState<ArchetypeResult | null>(savedResult);
  const [revealNonce, setRevealNonce] = useState(0);

  // Landing interactive states
  const [featuredCode, setFeaturedCode] = useState<string>('INFJ-OH');
  const [worldViewId, setWorldViewId] = useState<'visionary_grounded' | 'inward_outward'>(
    'visionary_grounded'
  );
  const [openFaqId, setOpenFaqId] = useState<string>(ARCHETYPE_FAQS[0].id);

  // Results interactive states
  const [analysisTab, setAnalysisTab] = useState<AnalysisTab>('essence');
  const [compareCodeA, setCompareCodeA] = useState<string>(savedResult?.code || 'INFJ-OH');
  const [compareCodeB, setCompareCodeB] = useState<string>(
    savedResult?.profile.topCompatible[0]?.code || 'ENFP-AC'
  );
  const [savedToJournal, setSavedToJournal] = useState(false);
  const [showCodeDetails, setShowCodeDetails] = useState(false);

  // Share Card Modal
  const [shareCardUrl, setShareCardUrl] = useState<string | null>(null);
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  const questions = useMemo(() => getQuestionsForMode(mode), [mode]);
  const currentQuestion = questions[Math.min(currentIndex, questions.length - 1)];
  const currentAxisDef = useMemo(
    () => COSMIC_AXES.find((a) => a.id === currentQuestion?.axis) || COSMIC_AXES[0],
    [currentQuestion]
  );

  const featuredProfile = useMemo(() => resolveArchetypeProfile(featuredCode), [featuredCode]);
  const activeWorldView = useMemo(
    () => WORLD_ARCHETYPE_VIEWS.find((v) => v.id === worldViewId) || WORLD_ARCHETYPE_VIEWS[0],
    [worldViewId]
  );
  const comparison = useMemo(
    () => compareArchetypeCodes(compareCodeA, compareCodeB),
    [compareCodeA, compareCodeB]
  );

  useEffect(() => {
    if (!activeResult) return;
    setCompareCodeA(activeResult.code);
    setCompareCodeB(activeResult.profile.topCompatible[0]?.code || 'ENFP-AC');
  }, [activeResult]);

  const startTest = (chosenMode: TestMode = mode) => {
    setMode(chosenMode);
    setAnswers({});
    setCurrentIndex(0);
    setSavedToJournal(false);
    setView('test');
    jungleAudioEngine.playSpellPuff({ fromUserGesture: true });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleModeSwitchInTest = (nextMode: TestMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    const nextQs = getQuestionsForMode(nextMode);
    if (currentIndex >= nextQs.length) {
      setCurrentIndex(nextQs.length - 1);
    }
  };

  const currentSliderValue = currentQuestion ? (answers[currentQuestion.id] ?? 0) : 0;

  const { effectiveTheme } = useSanctuaryTheme();
  const [batteryTickNonce, setBatteryTickNonce] = useState(0);

  useEffect(() => {
    return subscribeThemeSwitchEvent(() => {
      setBatteryTickNonce((n) => n + 1);
    });
  }, []);

  const setQuestionValue = (val: number) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }));
    setBatteryTickNonce((n) => n + 1);
    triggerSanctuaryEdgeFlare('answer');
  };

  const handleNextOrFinish = () => {
    if (!currentQuestion) return;
    // Ensure current question has an explicit value recorded
    const nextAnswers =
      answers[currentQuestion.id] === undefined
        ? { ...answers, [currentQuestion.id]: 0 }
        : answers;
    if (answers[currentQuestion.id] === undefined) {
      setAnswers(nextAnswers);
    }

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setBatteryTickNonce((n) => n + 1);
      triggerSanctuaryEdgeFlare('answer');
      return;
    }

    // Complete reading & persist into unified localStorage ecosystem profile
    const computed = scoreArchetypeTest(nextAnswers, mode);
    saveArchetypeToEcosystem(computed);
    setActiveResult(computed);
    setSavedResult(computed);
    setAnalysisTab('essence');
    setSavedToJournal(false);
    setRevealNonce((n) => n + 1);
    setView('results');
    triggerSanctuaryEdgeFlare('reveal');
    jungleAudioEngine.playSpellPuff({ fromUserGesture: true });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleOpenSavedResult = () => {
    if (!savedResult) return;
    setActiveResult(savedResult);
    setRevealNonce((n) => n + 1);
    setView('results');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleInspectCodeInCompare = (code: string) => {
    if (activeResult) {
      setCompareCodeA(activeResult.code);
      setCompareCodeB(code);
      setAnalysisTab('compatibility');
      setView('results');
    } else {
      setFeaturedCode(code);
    }
  };

  const handleSaveToJournal = () => {
    if (!activeResult || savedToJournal) return;
    onSaveReading({
      portal: 'archetype',
      title: `${activeResult.code} · ${activeResult.profile.fullName}`,
      summary: `${activeResult.profile.spiritAnimal} (${activeResult.profile.element}) — ${activeResult.profile.essenceSummary}`,
    });
    setSavedToJournal(true);
  };

  const handleGenerateShareCard = () => {
    if (!activeResult) return;
    try {
      const dataUrl = renderArchetypeShareCard(activeResult);
      setShareCardUrl(dataUrl);
      setShareNotice(null);
      jungleAudioEngine.playSpellPuff({ fromUserGesture: true });
    } catch {
      setShareNotice('Unable to generate share image on this browser.');
    }
  };

  const handleDownloadShareCard = () => {
    if (!shareCardUrl || !activeResult) return;
    const link = document.createElement('a');
    link.href = shareCardUrl;
    link.download = `karmakura-archetype-${activeResult.code.toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShareNotice('PNG story card downloaded.');
  };

  const handleNativeShareCard = async () => {
    if (!shareCardUrl || !activeResult) return;
    try {
      const res = await fetch(shareCardUrl);
      const blob = await res.blob();
      const file = new File(
        [blob],
        `karmakura-archetype-${activeResult.code.toLowerCase()}.png`,
        { type: 'image/png' }
      );
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${activeResult.code} — ${activeResult.profile.fullName}`,
          text: `My Soul & Personality Quiz match is ${activeResult.profile.fullName}`,
          files: [file],
        });
        setShareNotice('Shared successfully.');
        return;
      }
      handleDownloadShareCard();
    } catch {
      handleDownloadShareCard();
    }
  };

  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="w-full flex flex-col">
      {/* ================================================================= */}
      {/* VIEW 1 & 2: LANDING & QUIZ (SEAMLESS FLOW IN CENTER FRAME)        */}
      {/* ================================================================= */}
      {(view === 'landing' || view === 'test') && (
        <div className="space-y-8 pb-6">
      {view === 'landing' && (
        <>
          {/* HERO SECTION */}
          <section className="relative mb-4 overflow-hidden rounded-[28px] liquid-glass text-[#F5ECE6]">
            <img
              src={CHAMBER_ATMOSPHERE.archetype.banner}
              alt={CHAMBER_ATMOSPHERE.archetype.alt}
              width={1376}
              height={768}
              loading="eager"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-48"
            />
            {/* Translucent velvet-glass vignette */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(11,5,12,0.88) 0%, rgba(28,8,20,0.68) 55%, rgba(12,6,16,0.46) 100%)',
              }}
            />

            <div className="relative z-10 px-6 sm:px-10 lg:px-12 pt-9 sm:pt-11 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Copy & CTA */}
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-medium text-[#E8C987]/90">
                  Your vibe, habits &amp; hidden strengths
                </p>

                <h1
                  className="font-bold tracking-[-0.03em] text-white leading-[1.06]"
                  style={{ fontSize: 'clamp(2.2rem, 4.1vw, 3.45rem)' }}
                >
                  Soul &amp; Personality Quiz
                </h1>

                <p className="text-[15px] sm:text-base font-normal text-white/70 max-w-2xl leading-relaxed">
                  A quick personality &amp; vibe check—no test score, just your mirror.
                </p>

                {/* Apple-style sliding glass pill mode selector + Primary CTA */}
                <div className="pt-1 space-y-4">
                  <LiquidSegmentedPill
                    ariaLabel="Quiz length"
                    value={mode}
                    onChange={(next) => setMode(next)}
                    options={[
                      { value: 'quick', label: 'Quick Match (24)' },
                      { value: 'deep', label: 'Deep Dive (60)' },
                    ]}
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => startTest(mode)}
                      className="liquid-press inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-b from-[#E5C57F] to-[#C89B4C] hover:brightness-105 text-[#0E080A] font-semibold text-sm sm:text-[15px] transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_12px_32px_rgba(212,175,106,0.32)]"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Start Quiz</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {savedResult && (
                      <button
                        type="button"
                        onClick={handleOpenSavedResult}
                        className="liquid-press inline-flex items-center gap-2 px-4.5 py-3.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-white/90 text-sm font-medium transition-all"
                      >
                        <Eye className="w-4 h-4 text-[#E8C987]" />
                        <span>View my last mirror</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Central Visual & Sample Personality Badges */}
              <div className="lg:col-span-5">
                <div className="relative rounded-[24px] liquid-glass p-5 sm:p-6">
                  {/* Interactive vibe ring */}
                  <div className="relative flex flex-col items-center">
                    <svg
                      viewBox="0 0 260 156"
                      className="w-full max-w-[260px] h-auto mb-3"
                      aria-hidden="true"
                    >
                      <circle
                        cx="130"
                        cy="78"
                        r="64"
                        fill="none"
                        stroke="rgba(212,175,106,0.28)"
                        strokeDasharray="3 5"
                      />
                      <polygon
                        points="130,22 178,50 178,106 130,134 82,106 82,50"
                        fill="rgba(212,175,106,0.08)"
                        stroke="rgba(212,175,106,0.55)"
                        strokeWidth="1.2"
                      />
                      <polygon
                        points="130,36 165,58 160,99 130,118 95,97 99,56"
                        fill="rgba(167,139,250,0.2)"
                        stroke="#E8C987"
                        strokeWidth="1.5"
                      />
                      <text
                        x="130"
                        y="75"
                        textAnchor="middle"
                        className={`fill-white font-bold ${showCodeDetails ? 'font-mono-tabular text-[19px]' : 'text-[13px]'}`}
                      >
                        {showCodeDetails
                          ? featuredProfile.code
                          : featuredProfile.spiritAnimal.split(' · ')[0]}
                      </text>
                      <text
                        x="130"
                        y="94"
                        textAnchor="middle"
                        className="fill-[#E8C987] text-[10px] font-medium"
                      >
                        {featuredProfile.element}
                      </text>
                      {/* Compass labels */}
                      <text x="130" y="13" textAnchor="middle" className="fill-white/55 text-[9px]">Energy</text>
                      <text x="196" y="48" textAnchor="start" className="fill-white/55 text-[9px]">Focus</text>
                      <text x="196" y="112" textAnchor="start" className="fill-white/55 text-[9px]">Choices</text>
                      <text x="130" y="150" textAnchor="middle" className="fill-white/55 text-[9px]">Rhythm</text>
                      <text x="64" y="112" textAnchor="end" className="fill-white/55 text-[9px]">Balance</text>
                      <text x="64" y="48" textAnchor="end" className="fill-white/55 text-[9px]">Vibe</text>
                    </svg>

                    <div className="text-center mb-3">
                      <div className="text-lg font-bold tracking-[-0.02em] text-white">
                        {featuredProfile.baseTitle}
                      </div>
                      <div className="text-xs font-normal text-white/65 mt-0.5">
                        {featuredProfile.modifierTitle} · {featuredProfile.spiritAnimal}
                      </div>
                    </div>

                    {/* Interactive Sample Personality Badge Cluster */}
                    <div className="w-full grid grid-cols-3 gap-2">
                      {FEATURED_HERO_CODES.map((code) => {
                        const isSelected = code === featuredCode;
                        const sample = resolveArchetypeProfile(code);
                        const shortBadge = sample.baseTitle.replace(/^The\s+/i, '').split(' ')[0];
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setFeaturedCode(code)}
                            title={sample.baseTitle}
                            className={`liquid-press py-2 px-2 rounded-full border text-xs font-semibold truncate transition-all ${
                              showCodeDetails ? 'font-mono-tabular' : ''
                            } ${
                              isSelected
                                ? 'bg-white/[0.16] border-white/30 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                                : 'bg-white/[0.04] border-white/[0.12] text-white/65 hover:bg-white/[0.09] hover:text-white'
                            }`}
                          >
                            {showCodeDetails ? code : shortBadge}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowCodeDetails((v) => !v)}
                      aria-expanded={showCodeDetails}
                      className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-white/55 hover:text-[#F0D596] transition-colors"
                    >
                      <span>{showCodeDetails ? 'Hide details' : 'Details'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          showCodeDetails ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 3-COLUMN STAT BAR */}
            <div className="relative z-10 border-t border-white/[0.10] bg-white/[0.03] backdrop-blur-xl px-6 sm:px-10 lg:px-12 py-4 grid grid-cols-3 divide-x divide-white/[0.08] text-center">
              <div className="px-2">
                <div className="text-base sm:text-lg font-bold tracking-[-0.02em] text-white">
                  64 personalities
                </div>
                <div className="text-[11px] sm:text-xs font-normal text-white/60 mt-0.5">
                  Fun badge matches
                </div>
              </div>
              <div className="px-2">
                <div className="text-base sm:text-lg font-bold tracking-[-0.02em] text-white">
                  Mind, heart &amp; shadow
                </div>
                <div className="text-[11px] sm:text-xs font-normal text-white/60 mt-0.5">
                  Your habits &amp; strengths
                </div>
              </div>
              <div className="px-2">
                <div className="text-base sm:text-lg font-bold tracking-[-0.02em] text-white">
                  Just your mirror
                </div>
                <div className="text-[11px] sm:text-xs font-normal text-white/60 mt-0.5">
                  No score, private to you
                </div>
              </div>
            </div>
          </section>

          {/* Shared Chamber Prompt Bar directly beneath the hero banner */}
          <div className="space-y-3.5">
            <ChamberPromptBar
              lang={lang}
              heading={t(lang, {
                th: 'เลือกโหมดแบบทดสอบหรือค้นหาต้นแบบจิตวิญญาณ',
                ja: '診断モードや64の原型を選ぶ',
                ko: '퀴즈 모드나 64가지 원형을 선택하세요',
                zh: '選擇測驗模式或搜尋 64 靈魂原型',
                vi: 'Chọn chế độ trắc nghiệm hoặc tìm nguyên mẫu',
                hi: 'क्विज़ मोड या 64 व्यक्तित्व रूप चुनें',
                es: 'Elige tu modo o explora los 64 arquetipos',
                en: 'Which mirror or archetype would you like to explore?',
              })}
              headingIcon={<Compass className="w-4 h-4 text-[#C9A25E]" />}
              presets={[
                {
                  id: 'mode-quick',
                  label: t(lang, { th: 'Quick Match (24 ข้อ)', ja: 'クイック診断 (24問)', ko: '퀵 매치 (24문항)', zh: '快速測驗 (24 題)', vi: 'Trắc nghiệm nhanh (24)', hi: 'क्विक मैच (24)', es: 'Rápido (24 preguntas)', en: 'Quick Match (24 questions)' }),
                  hint: '3 min',
                  dotHex: '#C9A25E',
                },
                {
                  id: 'mode-deep',
                  label: t(lang, { th: 'Deep Dive (60 ข้อ)', ja: 'ディープ診断 (60問)', ko: '딥 다이브 (60문항)', zh: '深度解析 (60 題)', vi: 'Chuyên sâu (60)', hi: 'डीप डाइव (60)', es: 'Profundo (60 preguntas)', en: 'Deep Dive (60 questions)' }),
                  hint: '8 min',
                  dotHex: '#A78BFA',
                },
                ...FEATURED_HERO_CODES.map<ChamberPromptPreset>((code) => {
                  const sample = resolveArchetypeProfile(code);
                  return {
                    id: `code-${code}`,
                    label: sample.baseTitle,
                    hint: `${code} · ${sample.element}`,
                    dotHex: '#E8C987',
                  };
                }),
              ]}
              activePresetId={`code-${featuredCode}`}
              onSelectPreset={(preset) => {
                if (preset.id === 'mode-quick') {
                  setMode('quick');
                  return;
                }
                if (preset.id === 'mode-deep') {
                  setMode('deep');
                  return;
                }
                if (preset.id.startsWith('code-')) {
                  const code = preset.id.slice(5);
                  setFeaturedCode(code);
                  if (savedResult) {
                    handleInspectCodeInCompare(code);
                  }
                }
              }}
              onSubmitText={(text) => {
                const lower = text.trim().toLowerCase();
                const matched = ALL_64_ARCHETYPES.find(
                  (a) =>
                    a.code.toLowerCase() === lower ||
                    a.baseTitle.toLowerCase().includes(lower) ||
                    a.spiritAnimal.toLowerCase().includes(lower)
                );
                if (matched) {
                  setFeaturedCode(matched.code);
                  if (savedResult) {
                    handleInspectCodeInCompare(matched.code);
                  }
                  return;
                }
                if (lower.includes('deep') || lower.includes('60')) {
                  startTest('deep');
                } else {
                  startTest(mode);
                }
              }}
              presetButtonLabel={t(lang, {
                th: 'ต้นแบบ',
                ja: '原型',
                ko: '원형',
                zh: '原型',
                vi: 'Nguyên mẫu',
                hi: 'रूप',
                es: 'Arquetipos',
                en: 'Archetypes',
              })}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <LiquidSegmentedPill
                ariaLabel="Quiz mode"
                value={mode}
                onChange={(next) => setMode(next)}
                options={[
                  { value: 'quick', label: 'Quick Match (24)' },
                  { value: 'deep', label: 'Deep Dive (60)' },
                ]}
              />

              <div className="flex flex-wrap items-center gap-2.5">
                {savedResult && (
                  <button
                    type="button"
                    onClick={handleOpenSavedResult}
                    className="liquid-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16120F]/90 border border-[#C9A25E]/30 hover:border-[#C9A25E]/60 text-[#F3ECE0] text-xs sm:text-sm font-medium transition-all min-h-[42px]"
                  >
                    <Eye className="w-4 h-4 text-[#C9A25E]" />
                    <span>View my last mirror</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startTest(mode)}
                  className="liquid-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#DFBE7B] to-[#C4964B] hover:brightness-105 text-[#14100C] font-semibold text-xs sm:text-sm transition-all min-h-[42px]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Start Quiz</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 3 VALUE CARDS */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white">
              What you’ll see
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <article className="rounded-[24px] liquid-glass p-6 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#E8C987]">01 · Mirror</span>
                  <Eye className="w-4 h-4 text-[#E8C987]/85" />
                </div>
                <h3 className="text-lg font-bold tracking-[-0.02em] text-white">
                  Your hidden strengths
                </h3>
                <p className="text-sm font-normal text-white/68 leading-relaxed">
                  Spot your signature gifts, stress triggers, and simple ways to feel like yourself again.
                </p>
              </article>

              <article className="rounded-[24px] liquid-glass p-6 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#E8C987]">02 · Chemistry</span>
                  <HeartHandshake className="w-4 h-4 text-[#E8C987]/85" />
                </div>
                <h3 className="text-lg font-bold tracking-[-0.02em] text-white">
                  Who clicks with you
                </h3>
                <p className="text-sm font-normal text-white/68 leading-relaxed">
                  See your communication style, best personality matches, and compare any two badges side by side.
                </p>
              </article>

              <article className="rounded-[24px] liquid-glass p-6 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#E8C987]">03 · Flow</span>
                  <Compass className="w-4 h-4 text-[#E8C987]/85" />
                </div>
                <h3 className="text-lg font-bold tracking-[-0.02em] text-white">
                  Where you shine
                </h3>
                <p className="text-sm font-normal text-white/68 leading-relaxed">
                  Match your natural energy and decision style with work and routines that feel effortless.
                </p>
              </article>
            </div>
          </section>

          {/* WORLD VIBE MAP SECTION */}
          <section className="rounded-[28px] liquid-glass p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white">
                  Around the World
                </h2>
                <p className="text-sm font-normal text-white/65 mt-1">
                  {activeWorldView.subtitle}
                </p>
              </div>

              {/* Sliding Pill Segmented Control */}
              <div className="self-start lg:self-auto">
                <LiquidSegmentedPill
                  ariaLabel="World archetype map axis view"
                  compact
                  value={worldViewId}
                  onChange={(next) => setWorldViewId(next)}
                  options={[
                    { value: WORLD_ARCHETYPE_VIEWS[0].id, label: WORLD_ARCHETYPE_VIEWS[0].label },
                    { value: WORLD_ARCHETYPE_VIEWS[1].id, label: WORLD_ARCHETYPE_VIEWS[1].label },
                  ]}
                />
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-between text-xs font-normal text-white/60 border-b border-white/[0.08] pb-2.5">
              <span>{activeWorldView.leadLabel}</span>
              <span>{activeWorldView.counterLabel}</span>
            </div>

            {/* Ranked Leaderboard with clean percentage bars */}
            <div className="space-y-3.5">
              {activeWorldView.regions.map((item, idx) => (
                <div
                  key={`${activeWorldView.id}-${item.region}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-4 items-center py-2.5 border-b border-white/[0.06] last:border-b-0"
                >
                  <div className="md:col-span-4 flex items-start gap-3">
                    <span className="font-mono-tabular text-xs font-semibold text-[#E8C987] pt-0.5 w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {item.region}
                      </div>
                      <div className="text-xs font-normal text-white/60">
                        {item.archetypeNote}
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-6 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono-tabular">
                      <span className="font-semibold text-[#F0D596]">
                        {item.leadPct}% {activeWorldView.leadLabel.split(' ')[0]}
                      </span>
                      <span className="font-normal text-white/60">
                        {item.counterPct}% {activeWorldView.counterLabel.split(' ')[0]}
                      </span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden bg-white/[0.08] flex">
                      <div
                        className="h-full bg-gradient-to-r from-[#C89B4C] to-[#E5C57F] transition-all duration-500"
                        style={{ width: `${item.leadPct}%` }}
                      />
                      <div
                        className="h-full bg-[#A78BFA]/55 transition-all duration-500"
                        style={{ width: `${item.counterPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 flex md:justify-end">
                    <button
                      type="button"
                      onClick={() => handleInspectCodeInCompare(item.leadCode)}
                      title={`Preview ${resolveArchetypeProfile(item.leadCode).baseTitle}`}
                      className={`liquid-press text-xs font-semibold px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.14] text-[#F0D596] hover:bg-white/[0.12] transition-all truncate max-w-full ${
                        showCodeDetails ? 'font-mono-tabular' : ''
                      }`}
                    >
                      {showCodeDetails
                        ? item.leadCode
                        : resolveArchetypeProfile(item.leadCode).baseTitle.replace(/^The\s+/i, '')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* COMPACT FAQ ACCORDION (4 EXPANDABLE QUESTIONS) */}
          <section className="rounded-[28px] liquid-glass p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-white">
                Good to know
              </h2>
              <button
                type="button"
                onClick={() => startTest(mode)}
                className="liquid-press inline-flex items-center gap-1.5 text-sm font-semibold text-[#E8C987] hover:text-[#FFF2CE] self-start sm:self-auto transition-colors"
              >
                <span>Start {mode === 'quick' ? 'Quick Match' : 'Deep Dive'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-white/[0.08]">
              {ARCHETYPE_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-3.5 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="w-full flex items-center justify-between gap-4 text-left py-1 group"
                    >
                      <span className="text-sm sm:text-base font-semibold tracking-[-0.015em] text-white/92 group-hover:text-[#F0D596] transition-colors">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-white/55 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'rotate-180 text-[#E8C987]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pt-2.5 pr-6 text-sm font-normal text-white/65 leading-relaxed">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: THE TEST ENGINE (6 AXES = 64 TYPES)                       */}
      {/* ================================================================= */}
      {view === 'test' && currentQuestion && (
        <section className="max-w-3xl mx-auto space-y-5">
          {/* Top Bar: Mode Toggle + Exit */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setView('landing')}
              className="liquid-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/[0.12] text-sm font-medium text-white/75 hover:text-white hover:bg-white/[0.11] transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <LiquidSegmentedPill
              ariaLabel="Switch quiz length"
              compact
              value={mode}
              onChange={(next) => handleModeSwitchInTest(next)}
              options={[
                { value: 'quick', label: 'Quick Match (24)' },
                { value: 'deep', label: 'Deep Dive (60)' },
              ]}
            />
          </div>

          {/* Progress Bar + Question Counter (Theme-reactive Social Battery & Streak Tick) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span
                className="font-semibold transition-colors duration-300"
                style={{ color: effectiveTheme.ledSecondaryHex }}
              >
                {currentAxisDef.name}
                {showCodeDetails ? ` (${currentAxisDef.leftCode}/${currentAxisDef.rightCode})` : ''}
              </span>
              <span className="font-mono-tabular text-white/65 font-normal">
                {currentIndex + 1} / {questions.length} · {progressPct}%
              </span>
            </div>
            <div className="relative h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="relative h-full rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden"
                style={{
                  width: `${Math.max(progressPct, 4)}%`,
                  background: `linear-gradient(90deg, ${effectiveTheme.ledHex}, ${effectiveTheme.ledSecondaryHex})`,
                  boxShadow: `0 0 10px ${effectiveTheme.ledGlowRgba}`,
                }}
              >
                {batteryTickNonce > 0 && (
                  <span
                    key={batteryTickNonce}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-16 rounded-full theme-battery-tick-sweep"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 50%, transparent 100%)',
                    }}
                  />
                )}
              </div>
              {batteryTickNonce > 0 && (
                <span
                  key={`track-${batteryTickNonce}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-24 rounded-full theme-battery-tick-sweep opacity-45"
                  style={{
                    background: `linear-gradient(90deg, transparent 0%, ${effectiveTheme.ledSecondaryHex} 50%, transparent 100%)`,
                  }}
                />
              )}
            </div>
          </div>

          {/* Single Question Card — True Liquid Glass */}
          <div className="rounded-[28px] liquid-glass p-6 sm:p-9 space-y-7">
            <div className="space-y-2 text-center">
              <p className="text-xs font-normal text-white/60">
                {currentAxisDef.leftName} ↔ {currentAxisDef.rightName}
              </p>
              <h2 className="text-2xl sm:text-[1.85rem] font-bold tracking-[-0.025em] text-white leading-[1.22]">
                {currentQuestion.prompt}
              </h2>
            </div>

            {/* Dual-Pole Descriptions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setQuestionValue(currentSliderValue <= -2 ? -3 : -2)}
                className={`liquid-press text-left rounded-[22px] border p-4.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  currentSliderValue < 0
                    ? 'border-[#E5C57F]/55 bg-[#D4AF6A]/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_rgba(0,0,0,0.26)]'
                    : 'border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.07] hover:border-white/[0.22]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#F0D596]">
                    {showCodeDetails ? `${currentAxisDef.leftCode} · ` : ''}
                    {currentAxisDef.leftName}
                  </span>
                  {currentSliderValue < 0 && (
                    <span className="font-mono-tabular text-[11px] font-medium text-[#F4DDA8]">
                      +{Math.abs(currentSliderValue)} lean
                    </span>
                  )}
                </div>
                <p className="text-sm font-normal text-white/80 leading-relaxed">
                  {currentQuestion.leftLabel}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setQuestionValue(currentSliderValue >= 2 ? 3 : 2)}
                className={`liquid-press text-left rounded-[22px] border p-4.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  currentSliderValue > 0
                    ? 'border-[#B49AF8]/60 bg-[#9B7AF2]/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_rgba(0,0,0,0.26)]'
                    : 'border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.07] hover:border-white/[0.22]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#C8B5FC]">
                    {showCodeDetails ? `${currentAxisDef.rightCode} · ` : ''}
                    {currentAxisDef.rightName}
                  </span>
                  {currentSliderValue > 0 && (
                    <span className="font-mono-tabular text-[11px] font-medium text-[#D5C5FF]">
                      +{currentSliderValue} lean
                    </span>
                  )}
                </div>
                <p className="text-sm font-normal text-white/80 leading-relaxed">
                  {currentQuestion.rightLabel}
                </p>
              </button>
            </div>

            {/* Smooth Dual-Pole Spectrum Slider */}
            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between text-xs font-normal text-white/60">
                <span>Strongly {currentAxisDef.leftName}</span>
                <span className="text-[#F0D596] font-semibold">
                  {currentSliderValue === 0
                    ? 'Balanced center'
                    : currentSliderValue < 0
                      ? `${SLIDER_STOPS[currentSliderValue + 3].short} ${currentAxisDef.leftName}`
                      : `${SLIDER_STOPS[currentSliderValue + 3].short} ${currentAxisDef.rightName}`}
                </span>
                <span>Strongly {currentAxisDef.rightName}</span>
              </div>

              <div className="relative px-1">
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={1}
                  value={currentSliderValue}
                  onChange={(e) => setQuestionValue(Number(e.target.value))}
                  aria-label={`Spectrum slider between ${currentAxisDef.leftName} and ${currentAxisDef.rightName}`}
                  className="w-full h-2.5 rounded-full appearance-none cursor-pointer bg-gradient-to-r from-[#D4AF6A] via-white/20 to-[#9B7AF2] accent-[#E8C987]"
                />
              </div>

              {/* 7 Tactile Spectrum Nodes */}
              <div className="grid grid-cols-7 gap-1.5">
                {SLIDER_STOPS.map((stop) => {
                  const selected = currentSliderValue === stop.value;
                  const isLeft = stop.value < 0;
                  const isRight = stop.value > 0;
                  return (
                    <button
                      key={stop.value}
                      type="button"
                      onClick={() => setQuestionValue(stop.value)}
                      className={`liquid-press py-2 rounded-full border text-[11px] font-mono-tabular font-semibold transition-all ${
                        selected
                          ? isLeft
                            ? 'bg-[#D4AF6A] border-[#F0D596] text-[#0E080A] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                            : isRight
                              ? 'bg-[#8E6CE8] border-[#C4B0FA] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                              : 'bg-white/[0.2] border-white/35 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                          : 'bg-white/[0.04] border-white/[0.12] text-white/60 hover:bg-white/[0.09] hover:text-white'
                      }`}
                    >
                      {stop.value === 0 ? '0' : stop.value > 0 ? `+${stop.value}` : stop.value}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Controls: Working Back + Next / Reveal */}
            <div className="pt-4 border-t border-white/[0.09] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBackQuestion}
                disabled={currentIndex === 0}
                className={`liquid-press inline-flex items-center gap-2 px-4.5 py-3 rounded-full border text-sm font-medium transition-all ${
                  currentIndex === 0
                    ? 'opacity-35 cursor-not-allowed border-white/[0.08] text-white/50'
                    : 'bg-white/[0.06] border-white/[0.14] text-white/85 hover:bg-white/[0.12] hover:text-white'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleNextOrFinish}
                className="liquid-press inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-b from-[#E5C57F] to-[#C89B4C] hover:brightness-105 text-[#0E080A] font-semibold text-sm sm:text-[15px] transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_10px_28px_rgba(212,175,106,0.28)]"
              >
                <span>
                  {currentIndex < questions.length - 1 ? 'Next' : 'See my mirror'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 3: UNIFIED NO-SCROLL REVEAL STAGE -> TOP CORNER DOCK         */}
      {/* ================================================================= */}
      {view === 'results' && activeResult && (
        <div className="w-full flex flex-col">
          <ChamberRevealStage
            revealKey={`arch-${activeResult.code}-${revealNonce}`}
            variant="archetype"
            accentHex="#A855F7"
            lang={lang}
            darkSurface
            playBowlChime
            heroVisual={
              <div className="flex flex-col items-center justify-center text-center gap-3.5 px-4">
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center border border-[#A855F7]/60 bg-[#0D1022]"
                  style={{ boxShadow: '0 0 42px rgba(168,85,247,0.45)' }}
                >
                  <TotemCrestSvg
                    totemKey={activeResult.profile.totemKey}
                    className="w-14 h-14 text-[#E8C987]"
                  />
                </div>
                {showCodeDetails && (
                  <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                    {activeResult.code
                      .replace('-', '')
                      .split('')
                      .map((letter, idx) => (
                        <span
                          key={`${letter}-${idx}`}
                          className={`w-9 h-11 sm:w-11 sm:h-12 rounded-xl flex items-center justify-center font-mono-tabular text-lg sm:text-xl font-bold border ${
                            idx < 4
                              ? 'border-[#D4AF6A]/65 bg-[#15182B] text-[#FFF4D6]'
                              : 'border-[#A855F7]/70 bg-[#1B1230] text-[#E9D5FF]'
                          }`}
                          style={{
                            boxShadow:
                              idx < 4
                                ? '0 0 18px rgba(212,175,106,0.28)'
                                : '0 0 18px rgba(168,85,247,0.38)',
                          }}
                        >
                          {letter}
                        </span>
                      ))}
                  </div>
                )}
                <div className="font-display text-2xl sm:text-3xl font-semibold text-[#F4DDA8]">
                  {activeResult.profile.baseTitle}
                </div>
                <div className="text-xs text-[#C7BED8]">
                  {activeResult.profile.modifierTitle} · {activeResult.profile.spiritAnimal}
                </div>
              </div>
            }
            dockedVisual={
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border border-[#A855F7]/45 bg-[#120F24]">
                <TotemCrestSvg
                  totemKey={activeResult.profile.totemKey}
                  className="w-8 h-8 text-[#E8C987] shrink-0"
                />
                <div className="min-w-0 text-left">
                  <div className="text-sm font-bold text-[#FFF4D6] leading-tight">
                    {showCodeDetails ? activeResult.code : activeResult.profile.baseTitle}
                  </div>
                  <div className="text-[11px] text-[#D8B4FE] leading-tight">
                    {activeResult.profile.spiritAnimal.split(' · ')[0]} · {activeResult.profile.element}
                  </div>
                </div>
              </div>
            }
            eyebrow={`Soul & Personality Quiz · ${activeResult.mode === 'deep' ? 'Deep Dive (60)' : 'Quick Match (24)'}`}
            title={
              showCodeDetails
                ? `${activeResult.code} · ${activeResult.profile.baseTitle}`
                : activeResult.profile.baseTitle
            }
            subtitle={`${activeResult.profile.modifierTitle} · ${activeResult.profile.spiritAnimal}`}
            narrativeText={`${activeResult.profile.essenceSummary} ${activeResult.profile.growthPath} ${activeResult.profile.energyMastery}`}
            footerActions={
              <>
                <button
                  type="button"
                  onClick={() => setView('landing')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.04] text-xs font-semibold text-[#D6CFC2] hover:bg-white/10 min-h-[38px] transition-colors"
                >
                  <span>Overview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCodeDetails((v) => !v)}
                  aria-expanded={showCodeDetails}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold min-h-[38px] transition-colors ${
                    showCodeDetails
                      ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/18 text-[#F4DDA8]'
                      : 'border-white/15 bg-white/[0.04] text-[#D6CFC2] hover:bg-white/10'
                  }`}
                >
                  <span>{showCodeDetails ? 'Hide details' : 'Details'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => startTest(activeResult.mode)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.04] text-xs font-semibold text-[#D6CFC2] hover:bg-white/10 min-h-[38px] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateShareCard}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D4AF6A] hover:bg-[#E2C280] text-[#0B0E1A] font-semibold text-xs min-h-[38px] transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>9:16 Card</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveToJournal}
                  disabled={savedToJournal}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold min-h-[38px] transition-colors ${
                    savedToJournal
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-[#D4AF6A]/40 bg-white/[0.05] hover:bg-white/10 text-[#F4DDA8]'
                  }`}
                >
                  {savedToJournal ? (
                    <>
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => requestGlobalPortalNavigation('holistic')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#A684F0]/55 bg-[#A684F0]/18 hover:bg-[#A684F0]/28 text-[#EDE5FF] text-xs font-semibold min-h-[38px] transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E8C987]" />
                  <span>
                    {t(lang, {
                      th: 'รายงานองค์รวม',
                      ja: '統合レポート',
                      ko: '통합 리포트',
                      zh: '綜合報告',
                      vi: 'Báo Cáo',
                      hi: 'रिपोर्ट',
                      es: 'Informe',
                      en: 'Diploma',
                    })}
                  </span>
                </button>
              </>
            }
            drawerTitle="Your Vibe, Shadow & Matches"
            drawerContent={
              <div className="space-y-6">
          {/* CHARTS GRID */}
          <section className="grid grid-cols-1 gap-5">
            <div className="rounded-2xl border border-black/10 dark:border-[#D4AF6A]/20 bg-white/85 dark:bg-[#111524] p-5 flex flex-col justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#181613] dark:text-[#FAF5EA]">
                Your Vibe Map
              </h2>
              <div className="py-2">
                <HexRadarChart axes={activeResult.axes} />
              </div>
              <p className="text-xs text-[#69655E] dark:text-[#9D978C] text-center">
                A snapshot of your energy, focus, choices, and calm.
              </p>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-black/10 dark:border-[#D4AF6A]/20 bg-white/85 dark:bg-[#111524] p-6 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#181613] dark:text-[#FAF5EA]">
                Mind, heart &amp; shadow
              </h2>

              <div className="space-y-4">
                {activeResult.axes.map((ax) => {
                  const leftWins = ax.leftPct >= ax.rightPct;
                  return (
                    <div key={ax.axis} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span
                          className={`font-semibold ${
                            leftWins
                              ? 'text-[#8B6727] dark:text-[#F4DDA8]'
                              : 'text-[#6A665F] dark:text-[#989286]'
                          }`}
                        >
                          {showCodeDetails && <span className="font-mono-tabular">{ax.leftCode} · </span>}
                          {ax.leftName} <span className="font-mono-tabular">{ax.leftPct}%</span>
                        </span>
                        <span
                          className={`font-semibold ${
                            !leftWins
                              ? 'text-[#6847B8] dark:text-[#CBB8FF]'
                              : 'text-[#6A665F] dark:text-[#989286]'
                          }`}
                        >
                          <span className="font-mono-tabular">{ax.rightPct}%</span> {ax.rightName}
                          {showCodeDetails && <span className="font-mono-tabular"> · {ax.rightCode}</span>}
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-black/8 dark:bg-white/10 overflow-hidden flex">
                        <div
                          className={`h-full transition-all duration-500 ${
                            leftWins
                              ? 'bg-gradient-to-r from-[#C69745] to-[#E9C985]'
                              : 'bg-black/10 dark:bg-white/10'
                          }`}
                          style={{ width: `${ax.leftPct}%` }}
                        />
                        <div
                          className={`h-full transition-all duration-500 ${
                            !leftWins
                              ? 'bg-gradient-to-r from-[#7F61D6] to-[#B095FA]'
                              : 'bg-black/10 dark:bg-white/10'
                          }`}
                          style={{ width: `${ax.rightPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* TABBED DEEP READING (CORE ESSENCE, SHADOW WORK, COMPATIBILITY, LIFE PATH) */}
          <section className="rounded-3xl border border-black/10 dark:border-[#D4AF6A]/22 bg-white/85 dark:bg-[#111524] overflow-hidden">
            {/* Tab Bar */}
            <div
              role="tablist"
              aria-label="Deep archetype reading sections"
              className="flex items-center gap-1 p-2 sm:p-3 border-b border-black/8 dark:border-white/10 overflow-x-auto no-scrollbar bg-black/[0.02] dark:bg-white/[0.02]"
            >
              {(
                [
                  { id: 'essence', label: 'Core Essence', icon: Sparkles },
                  { id: 'shadow', label: 'Shadow Work', icon: ShieldAlert },
                  { id: 'compatibility', label: 'Compatibility', icon: HeartHandshake },
                  { id: 'lifepath', label: 'Life Path', icon: Flame },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = analysisTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setAnalysisTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                      active
                        ? 'bg-[#181B2B] dark:bg-[#D4AF6A] text-[#FFF7E8] dark:text-[#0B0E1A] shadow-xs'
                        : 'text-[#5A5751] dark:text-[#B8B0A2] hover:bg-black/5 dark:hover:bg-white/6'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Panels */}
            <div className="p-6 sm:p-8">
              {/* TAB 1: CORE ESSENCE */}
              {analysisTab === 'essence' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FFF7E8]">
                      {activeResult.profile.fullName}
                    </h3>
                    <div className="flow-root">
                      <InlinePlayButton
                        text={`${activeResult.code}, ${activeResult.profile.fullName}. ${activeResult.profile.essenceSummary}`}
                        matchProbe={activeResult.profile.essenceSummary}
                        lang={lang}
                        playBowlChime
                      />
                      <p className="text-sm sm:text-base text-[#494640] dark:text-[#CFC8BA] leading-relaxed">
                        {activeResult.profile.essenceSummary}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-5 space-y-3">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                        Signature Strengths
                      </h4>
                      <ul className="space-y-2.5">
                        {activeResult.profile.coreStrengths.map((str) => (
                          <li
                            key={str}
                            className="flex items-start gap-2.5 text-sm text-[#292622] dark:text-[#EAE3D5]"
                          >
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#D4AF6A] shrink-0" />
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-5 space-y-3">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                        Your Vibe Badge
                      </h4>
                      <p className="text-sm text-[#494640] dark:text-[#CFC8BA] leading-relaxed">
                        Your{' '}
                        <span className="font-semibold text-[#181613] dark:text-white">
                          {activeResult.profile.modifierTitle}
                          {showCodeDetails ? ` (-${activeResult.profile.modifierCode})` : ''}
                        </span>{' '}
                        style blends <span className="font-medium">{activeResult.profile.element}</span>{' '}
                        energy with the <span className="font-medium">{activeResult.profile.spiritAnimal}</span>.
                      </p>
                      <p className="text-xs text-[#6B665D] dark:text-[#9D978C] pt-2 border-t border-black/8 dark:border-white/10">
                        {activeResult.axes[4].dominantName} ({activeResult.axes[4].dominantPct}%)
                        · {activeResult.axes[5].dominantName} ({activeResult.axes[5].dominantPct}%)
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SHADOW WORK */}
              {analysisTab === 'shadow' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FFF7E8]">
                      Shadow Patterns & Integration Path
                    </h3>
                    <p className="text-sm sm:text-base text-[#494640] dark:text-[#CFC8BA] leading-relaxed">
                      {activeResult.profile.shadowReflection}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-5 space-y-3">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                        Recurring Shadow Traits
                      </h4>
                      <ul className="space-y-2.5">
                        {activeResult.profile.shadowTraits.map((trait) => (
                          <li
                            key={trait}
                            className="flex items-start gap-2.5 text-sm text-[#292622] dark:text-[#EAE3D5]"
                          >
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#9B7AF2] shrink-0" />
                            <span>{trait}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/8 dark:bg-[#D4AF6A]/10 p-5 space-y-3">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#E8C987]">
                        Personal Growth Practice
                      </h4>
                      <p className="text-sm text-[#2A2620] dark:text-[#F0E8D8] leading-relaxed">
                        {activeResult.profile.growthPath}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: COMPATIBILITY + COMPARE TWO CODES MINI-TOOL */}
              {analysisTab === 'compatibility' && (
                <div className="space-y-7">
                  {/* Communication Aura & Friction Points */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-5 space-y-2">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                        Communication Aura
                      </h4>
                      <p className="text-sm text-[#3A3731] dark:text-[#D9D2C4] leading-relaxed">
                        {activeResult.profile.communicationAura}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-5 space-y-2.5">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                        Relationship Friction Points
                      </h4>
                      <ul className="space-y-2">
                        {activeResult.profile.frictionPoints.map((fp) => (
                          <li
                            key={fp}
                            className="flex items-start gap-2.5 text-sm text-[#3A3731] dark:text-[#D9D2C4]"
                          >
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#9B7AF2] shrink-0" />
                            <span>{fp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Top 3 Compatible Codes */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                        Top Compatible Archetypes
                      </h4>
                      <span className="text-xs text-[#6B665D] dark:text-[#9D978C]">
                        Click any match to inspect in Compare Tool
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      {activeResult.profile.topCompatible.map((match) => (
                        <button
                          key={match.code}
                          type="button"
                          onClick={() => {
                            setCompareCodeA(activeResult.code);
                            setCompareCodeB(match.code);
                          }}
                          className="text-left rounded-2xl border border-black/10 dark:border-[#D4AF6A]/22 hover:border-[#D4AF6A] bg-black/[0.02] dark:bg-white/[0.03] p-4 space-y-1.5 transition-all"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-sm font-bold text-[#8E6F36] dark:text-[#F3DA9E] ${showCodeDetails ? 'font-mono-tabular' : ''}`}>
                              {showCodeDetails ? match.code : match.name}
                            </span>
                            <span className="text-[11px] font-medium text-[#6B665D] dark:text-[#ABA498]">
                              {match.bondTitle}
                            </span>
                          </div>
                          {showCodeDetails && (
                            <div className="text-sm font-semibold text-[#181613] dark:text-[#FAF5EA]">
                              {match.name}
                            </div>
                          )}
                          <p className="text-xs text-[#5A5751] dark:text-[#B5AEA2] leading-relaxed">
                            {match.reason}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* COMPARE TWO PERSONALITIES TOOL */}
                  <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#0D1120] text-[#FAF5EB] p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#D4AF6A]">
                          Check Your Chemistry
                        </p>
                        <h4 className="font-display text-2xl font-semibold text-[#FFF7E8]">
                          Compare Two Personalities
                        </h4>
                      </div>
                      <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F3DA9E]">
                        {comparison.score}%{' '}
                        <span className="text-xs font-sans font-medium text-[#C8C0B2]">
                          {comparison.tier}
                        </span>
                      </div>
                    </div>

                    {/* Selectors */}
                    <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="compare-code-a"
                          className="block text-[11px] font-mono-tabular uppercase tracking-wider text-[#B8B0A2] mb-1.5"
                        >
                          First Person
                        </label>
                        <select
                          id="compare-code-a"
                          value={compareCodeA}
                          onChange={(e) => setCompareCodeA(e.target.value)}
                          className="w-full rounded-xl bg-[#161B30] border border-[#D4AF6A]/30 px-3.5 py-2.5 text-sm text-[#FAF5EA] font-medium focus:outline-none focus:border-[#D4AF6A]"
                        >
                          {ALL_64_ARCHETYPES.map((item) => (
                            <option key={item.code} value={item.code}>
                              {showCodeDetails
                                ? `${item.code} — ${item.baseTitle} (${item.modifierTitle})`
                                : `${item.baseTitle} (${item.modifierTitle})`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-1 flex justify-center pt-4">
                        <button
                          type="button"
                          aria-label="Swap compared personalities"
                          onClick={() => {
                            const prevA = compareCodeA;
                            setCompareCodeA(compareCodeB);
                            setCompareCodeB(prevA);
                          }}
                          className="w-10 h-10 rounded-xl border border-[#D4AF6A]/30 bg-white/5 hover:bg-white/10 text-[#E8C987] flex items-center justify-center transition-colors"
                        >
                          <ArrowLeftRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="sm:col-span-5">
                        <label
                          htmlFor="compare-code-b"
                          className="block text-[11px] font-mono-tabular uppercase tracking-wider text-[#B8B0A2] mb-1.5"
                        >
                          Second Person
                        </label>
                        <select
                          id="compare-code-b"
                          value={compareCodeB}
                          onChange={(e) => setCompareCodeB(e.target.value)}
                          className="w-full rounded-xl bg-[#161B30] border border-[#D4AF6A]/30 px-3.5 py-2.5 text-sm text-[#FAF5EA] font-medium focus:outline-none focus:border-[#D4AF6A]"
                        >
                          {ALL_64_ARCHETYPES.map((item) => (
                            <option key={item.code} value={item.code}>
                              {showCodeDetails
                                ? `${item.code} — ${item.baseTitle} (${item.modifierTitle})`
                                : `${item.baseTitle} (${item.modifierTitle})`}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Compatibility Bar + Summary */}
                    <div className="space-y-2">
                      <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D4AF6A] to-[#A78BFA] transition-all duration-500"
                          style={{ width: `${comparison.score}%` }}
                        />
                      </div>
                      <p className="text-sm text-[#DDD6C8] leading-relaxed">{comparison.summary}</p>
                    </div>

                    {/* Synergies & Frictions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono-tabular uppercase tracking-wider text-[#E8C987]">
                          Shared Synergies
                        </div>
                        <ul className="space-y-2">
                          {comparison.synergies.map((syn) => (
                            <li key={syn} className="text-xs sm:text-sm text-[#E8E1D3] leading-relaxed">
                              · {syn}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 space-y-2">
                        <div className="text-xs font-mono-tabular uppercase tracking-wider text-[#C6B3FA]">
                          Watchpoints & Ritual Advice
                        </div>
                        <ul className="space-y-2">
                          {comparison.frictions.map((fr) => (
                            <li key={fr} className="text-xs sm:text-sm text-[#D7D0C3] leading-relaxed">
                              · {fr}
                            </li>
                          ))}
                        </ul>
                        <p className="pt-2 border-t border-white/10 text-xs text-[#E8C987]">
                          Ritual Tip: {comparison.ritualAdvice}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: LIFE PATH */}
              {analysisTab === 'lifepath' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FFF7E8]">
                      Aligned Vocations & Energy Mastery
                    </h3>
                    <p className="text-sm text-[#5A5751] dark:text-[#B8B0A2]">
                      Spaces and daily rhythms that fit {activeResult.profile.fullName}
                      {showCodeDetails ? ` (${activeResult.code})` : ''}.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {activeResult.profile.alignedVocations.map((vocation, idx) => (
                      <div
                        key={vocation}
                        className="rounded-2xl border border-black/10 dark:border-[#D4AF6A]/20 bg-black/[0.02] dark:bg-white/[0.02] p-4 flex items-center gap-3.5"
                      >
                        <span className="font-mono-tabular text-xs font-bold text-[#8E6F36] dark:text-[#D4AF6A]">
                          0{idx + 1}
                        </span>
                        <span className="text-sm sm:text-base font-semibold text-[#181613] dark:text-[#FAF5EA]">
                          {vocation}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-5 space-y-2">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                        Decision Style
                      </h4>
                      <p className="text-sm text-[#3A3731] dark:text-[#D9D2C4] leading-relaxed">
                        {activeResult.profile.decisionStyle}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#D4AF6A]/28 bg-[#D4AF6A]/8 dark:bg-[#D4AF6A]/10 p-5 space-y-2">
                      <h4 className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#E8C987]">
                        Energy Mastery
                      </h4>
                      <p className="text-sm text-[#2A2620] dark:text-[#F0E8D8] leading-relaxed">
                        {activeResult.profile.energyMastery}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
              </div>
            }
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* 9:16 SHAREABLE ARCHETYPE CARD MODAL                               */}
      {/* ================================================================= */}
      {shareCardUrl && activeResult && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Shareable 9:16 Archetype Story Card"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#D4AF6A]/35 bg-[#0C101E] text-[#FAF5EA] p-5 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono-tabular uppercase tracking-widest text-[#D4AF6A]">
                  9:16 Story Card
                </div>
                <div className="font-display text-xl font-semibold text-[#FFF7E8]">
                  {showCodeDetails
                    ? `${activeResult.code} · ${activeResult.profile.baseTitle}`
                    : activeResult.profile.baseTitle}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShareCardUrl(null)}
                aria-label="Close share card modal"
                className="w-9 h-9 rounded-xl border border-white/14 flex items-center justify-center text-[#CFC8BA] hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#D4AF6A]/25 bg-black/40 max-h-[58vh] flex items-center justify-center">
              <img
                src={shareCardUrl}
                alt={`${activeResult.code} Mystic Archetype Story Card`}
                className="w-full h-auto max-h-[58vh] object-contain"
              />
            </div>

            {shareNotice && (
              <p className="text-xs text-center text-[#E8C987] font-medium">{shareNotice}</p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadShareCard}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#D4AF6A] hover:bg-[#E2C280] text-[#0B0E1A] font-semibold text-sm transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG</span>
              </button>
              <button
                type="button"
                onClick={handleNativeShareCard}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#D4AF6A]/40 bg-white/6 hover:bg-white/12 text-[#F5E0AC] font-semibold text-sm transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Story</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
