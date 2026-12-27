import React, { useEffect, useMemo, useState } from 'react';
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
import {
  loadUnifiedEcosystemProfile,
  requestGlobalPortalNavigation,
  saveArchetypeToEcosystem,
} from '../lib/ecosystemProfileStore';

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

  const setQuestionValue = (val: number) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }));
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
          text: `My 64 Mystic Archetype is ${activeResult.code} (${activeResult.profile.fullName})`,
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
    <div className="h-full min-h-0 flex-1 flex flex-col overflow-hidden">
      {/* ================================================================= */}
      {/* VIEW 1 & 2: LANDING & QUIZ (CONTAINED SCROLL INSIDE STAGE)        */}
      {/* ================================================================= */}
      {(view === 'landing' || view === 'test') && (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain chamber-scrollbar space-y-8 pb-6 pr-0.5">
      {view === 'landing' && (
        <>
          {/* HERO SECTION */}
          <section className="relative overflow-hidden rounded-3xl border border-[#D4AF6A]/28 bg-[#0A0D19] text-[#FAF5EB] shadow-xl">
            {/* Atmospheric astral radial gradients */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 72% 38%, rgba(139, 92, 246, 0.22), transparent 48%), radial-gradient(circle at 24% 22%, rgba(212, 175, 106, 0.16), transparent 44%), linear-gradient(180deg, #090C18 0%, #0E1325 60%, #090B15 100%)',
              }}
            />

            <div className="relative z-10 px-6 sm:px-10 lg:px-12 pt-9 sm:pt-12 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Copy & CTA */}
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#D4AF6A]">
                  6-Axis Mystic Psychometry · 100% Client-Side
                </p>

                <h1
                  className="font-display font-semibold tracking-tight text-[#FFF8EA] leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)' }}
                >
                  64 Mystic Archetype Test
                </h1>

                <p className="text-base sm:text-lg text-[#D5CEC1] max-w-2xl leading-relaxed">
                  Go beyond 16 classical types by mapping all six cosmic axes—Energy, Perception,
                  Judgment, Structure, plus Temperament (A/O) and Resonance (H/C)—for an instant
                  6-letter soul blueprint.
                </p>

                {/* Mode selector + Primary CTA */}
                <div className="pt-2 space-y-4">
                  <div
                    role="group"
                    aria-label="Test length mode"
                    className="inline-flex items-center p-1 rounded-xl bg-white/6 border border-[#D4AF6A]/22"
                  >
                    <button
                      type="button"
                      onClick={() => setMode('quick')}
                      className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                        mode === 'quick'
                          ? 'bg-[#D4AF6A] text-[#0B0E1A] shadow-sm'
                          : 'text-[#D6CFC2] hover:text-white'
                      }`}
                    >
                      Quick Oracle · 24 Questions
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('deep')}
                      className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                        mode === 'deep'
                          ? 'bg-[#D4AF6A] text-[#0B0E1A] shadow-sm'
                          : 'text-[#D6CFC2] hover:text-white'
                      }`}
                    >
                      Deep Grimoire · 60 Questions
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => startTest(mode)}
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#D4AF6A] hover:bg-[#E2C280] text-[#0B0E1A] font-semibold text-sm sm:text-base transition-all shadow-[0_0_28px_rgba(212,175,106,0.28)] active:scale-[0.98]"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Begin the Reading</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {savedResult && (
                      <button
                        type="button"
                        onClick={handleOpenSavedResult}
                        className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl border border-[#D4AF6A]/35 bg-white/5 hover:bg-white/10 text-[#F4DDA8] text-sm font-semibold transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Last Result</span>
                        <span className="font-mono-tabular text-xs opacity-90">
                          ({savedResult.code})
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Central Mystical Visual & Interactive Sample Archetype Code Cluster */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl border border-[#D4AF6A]/24 bg-[#0F1426]/85 p-5 sm:p-6">
                  {/* Interactive 6-axis celestial ring */}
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
                        fill="rgba(167,139,250,0.18)"
                        stroke="#E8C987"
                        strokeWidth="1.5"
                      />
                      <text
                        x="130"
                        y="75"
                        textAnchor="middle"
                        className="fill-[#FFF6E0] font-mono-tabular text-[19px] font-bold"
                      >
                        {featuredProfile.code}
                      </text>
                      <text
                        x="130"
                        y="94"
                        textAnchor="middle"
                        className="fill-[#D4AF6A] text-[9.5px] tracking-[0.12em] uppercase"
                      >
                        {featuredProfile.element}
                      </text>
                      {/* Axis compass letters */}
                      <text x="130" y="13" textAnchor="middle" className="fill-[#B7B0A4] text-[9px] font-mono-tabular">E / I</text>
                      <text x="196" y="48" textAnchor="start" className="fill-[#B7B0A4] text-[9px] font-mono-tabular">S / N</text>
                      <text x="196" y="112" textAnchor="start" className="fill-[#B7B0A4] text-[9px] font-mono-tabular">T / F</text>
                      <text x="130" y="150" textAnchor="middle" className="fill-[#B7B0A4] text-[9px] font-mono-tabular">J / P</text>
                      <text x="64" y="112" textAnchor="end" className="fill-[#B7B0A4] text-[9px] font-mono-tabular">A / O</text>
                      <text x="64" y="48" textAnchor="end" className="fill-[#B7B0A4] text-[9px] font-mono-tabular">H / C</text>
                    </svg>

                    <div className="text-center mb-4">
                      <div className="font-display text-xl font-semibold text-[#FFF4DC]">
                        {featuredProfile.baseTitle}
                      </div>
                      <div className="text-xs text-[#C7BFA9] mt-0.5">
                        {featuredProfile.modifierTitle} · {featuredProfile.spiritAnimal}
                      </div>
                    </div>

                    {/* Interactive Sample Archetype Code Cluster */}
                    <div className="w-full grid grid-cols-3 gap-2">
                      {FEATURED_HERO_CODES.map((code) => {
                        const isSelected = code === featuredCode;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setFeaturedCode(code)}
                            className={`py-2 px-2 rounded-lg border font-mono-tabular text-xs font-semibold transition-all ${
                              isSelected
                                ? 'bg-[#D4AF6A]/20 border-[#D4AF6A] text-[#FFF3D1]'
                                : 'bg-white/4 border-white/12 text-[#C8C1B4] hover:border-[#D4AF6A]/50 hover:text-white'
                            }`}
                          >
                            {code}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3-COLUMN STAT BAR */}
            <div className="relative z-10 border-t border-[#D4AF6A]/20 bg-black/25 px-6 sm:px-10 lg:px-12 py-4 grid grid-cols-3 divide-x divide-[#D4AF6A]/18 text-center">
              <div className="px-2">
                <div className="font-mono-tabular text-lg sm:text-xl font-bold text-[#F3DA9E]">
                  64 Archetypes
                </div>
                <div className="text-[11px] sm:text-xs text-[#B5AEA2] mt-0.5">
                  Distinct soul portraits
                </div>
              </div>
              <div className="px-2">
                <div className="font-mono-tabular text-lg sm:text-xl font-bold text-[#F3DA9E]">
                  Six Dimensions
                </div>
                <div className="text-[11px] sm:text-xs text-[#B5AEA2] mt-0.5">
                  Mind, heart, shadow & aura
                </div>
              </div>
              <div className="px-2">
                <div className="font-mono-tabular text-lg sm:text-xl font-bold text-[#F3DA9E]">
                  Instant Mirror
                </div>
                <div className="text-[11px] sm:text-xs text-[#B5AEA2] mt-0.5">
                  Essence, bonds & keepsake
                </div>
              </div>
            </div>
          </section>

          {/* 3 VALUE CARDS: "WHAT YOUR READING REVEALS" */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#8E6F36] dark:text-[#D4AF6A]">
                  What Your Reading Reveals
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FAF5EA] mt-1">
                  Three Chambers of Self-Knowledge
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#605C55] dark:text-[#A9A296]">
                Private, quiet, and yours alone.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <article className="rounded-2xl border border-black/10 dark:border-[#D4AF6A]/20 bg-white/85 dark:bg-[#111524] p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-xs font-semibold text-[#9A7838] dark:text-[#D4AF6A]">
                      01 · INNER MIRROR
                    </span>
                    <Eye className="w-4 h-4 text-[#9A7838] dark:text-[#D4AF6A]" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#181613] dark:text-[#FFF7E8]">
                    Deep Self-Awareness
                  </h3>
                  <p className="text-sm text-[#4D4A45] dark:text-[#BDB6A8] leading-relaxed">
                    Uncover your core mystic essence, spirit totem, recurring shadow traits under
                    fatigue, and a clear personal growth path tailored to your exact 6-letter code.
                  </p>
                </div>
                <p className="pt-3 border-t border-black/8 dark:border-white/10 text-xs text-[#6B665D] dark:text-[#9A9387]">
                  Core essence · Shadow traits · Personal growth path
                </p>
              </article>

              <article className="rounded-2xl border border-black/10 dark:border-[#D4AF6A]/20 bg-white/85 dark:bg-[#111524] p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-xs font-semibold text-[#9A7838] dark:text-[#D4AF6A]">
                      02 · BOND ALCHEMY
                    </span>
                    <HeartHandshake className="w-4 h-4 text-[#9A7838] dark:text-[#D4AF6A]" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#181613] dark:text-[#FFF7E8]">
                    Soul Relationships
                  </h3>
                  <p className="text-sm text-[#4D4A45] dark:text-[#BDB6A8] leading-relaxed">
                    Decode your communication aura, top compatible 6-letter codes, and relationship
                    friction points—plus test any pairing instantly inside the Compare Two Codes tool.
                  </p>
                </div>
                <p className="pt-3 border-t border-black/8 dark:border-white/10 text-xs text-[#6B665D] dark:text-[#9A9387]">
                  Communication aura · Top compatible codes · Friction points
                </p>
              </article>

              <article className="rounded-2xl border border-black/10 dark:border-[#D4AF6A]/20 bg-white/85 dark:bg-[#111524] p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-xs font-semibold text-[#9A7838] dark:text-[#D4AF6A]">
                      03 · VOCATION & VITALITY
                    </span>
                    <Compass className="w-4 h-4 text-[#9A7838] dark:text-[#D4AF6A]" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#181613] dark:text-[#FFF7E8]">
                    Life Path & Purpose
                  </h3>
                  <p className="text-sm text-[#4D4A45] dark:text-[#BDB6A8] leading-relaxed">
                    Align your natural decision style and daily energy mastery with vocations and
                    creative rituals where your temperament compounds instead of burning out.
                  </p>
                </div>
                <p className="pt-3 border-t border-black/8 dark:border-white/10 text-xs text-[#6B665D] dark:text-[#9A9387]">
                  Aligned vocations · Decision style · Energy mastery
                </p>
              </article>
            </div>
          </section>

          {/* WORLD ARCHETYPE MAP SECTION */}
          <section className="rounded-3xl border border-black/10 dark:border-[#D4AF6A]/22 bg-white/85 dark:bg-[#111524] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#8E6F36] dark:text-[#D4AF6A]">
                  Global Resonance Atlas
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FAF5EA] mt-1">
                  World Archetype Map
                </h2>
                <p className="text-sm text-[#5B5852] dark:text-[#ABA498] mt-1">
                  {activeWorldView.subtitle}
                </p>
              </div>

              {/* 2 Toggleable Views */}
              <div
                role="tablist"
                aria-label="World archetype map axis view"
                className="inline-flex flex-wrap items-center p-1 rounded-xl bg-black/5 dark:bg-white/6 border border-black/10 dark:border-white/12 self-start lg:self-auto"
              >
                {WORLD_ARCHETYPE_VIEWS.map((viewOpt) => {
                  const active = viewOpt.id === worldViewId;
                  return (
                    <button
                      key={viewOpt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setWorldViewId(viewOpt.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                        active
                          ? 'bg-[#181B2B] dark:bg-[#D4AF6A] text-[#FFF7E8] dark:text-[#0B0E1A] shadow-xs'
                          : 'text-[#55524C] dark:text-[#C5BEB1] hover:text-[#141210] dark:hover:text-white'
                      }`}
                    >
                      {viewOpt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-between text-xs font-mono-tabular text-[#67625A] dark:text-[#A8A195] border-b border-black/8 dark:border-white/10 pb-2.5">
              <span>{activeWorldView.leadLabel}</span>
              <span>{activeWorldView.counterLabel}</span>
            </div>

            {/* Ranked Leaderboard with clean percentage bars */}
            <div className="space-y-3.5">
              {activeWorldView.regions.map((item, idx) => (
                <div
                  key={`${activeWorldView.id}-${item.region}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-4 items-center py-2.5 border-b border-black/6 dark:border-white/6 last:border-b-0"
                >
                  <div className="md:col-span-4 flex items-start gap-3">
                    <span className="font-mono-tabular text-xs font-bold text-[#9A7838] dark:text-[#D4AF6A] pt-0.5 w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#181613] dark:text-[#FAF5EA]">
                        {item.region}
                      </div>
                      <div className="text-xs text-[#69655E] dark:text-[#9A9387]">
                        {item.archetypeNote}
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-6 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono-tabular">
                      <span className="font-semibold text-[#8A6728] dark:text-[#F0D596]">
                        {item.leadPct}% {activeWorldView.leadLabel.split(' ')[0]}
                      </span>
                      <span className="text-[#69655E] dark:text-[#9E978B]">
                        {item.counterPct}% {activeWorldView.counterLabel.split(' ')[0]}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full overflow-hidden bg-black/8 dark:bg-white/10 flex">
                      <div
                        className="h-full bg-gradient-to-r from-[#C89B4C] to-[#E5C57F] transition-all duration-500"
                        style={{ width: `${item.leadPct}%` }}
                      />
                      <div
                        className="h-full bg-[#6E6799]/55 dark:bg-[#8A7AC7]/45 transition-all duration-500"
                        style={{ width: `${item.counterPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 flex md:justify-end">
                    <button
                      type="button"
                      onClick={() => handleInspectCodeInCompare(item.leadCode)}
                      title={`Preview ${item.leadCode}`}
                      className="font-mono-tabular text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-black/12 dark:border-[#D4AF6A]/28 text-[#6E5220] dark:text-[#E8C987] hover:bg-[#D4AF6A]/15 transition-colors"
                    >
                      {item.leadCode}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* COMPACT FAQ ACCORDION (4 EXPANDABLE QUESTIONS) */}
          <section className="rounded-3xl border border-black/10 dark:border-[#D4AF6A]/20 bg-white/85 dark:bg-[#111524] p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#8E6F36] dark:text-[#D4AF6A]">
                  Method & Privacy
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FAF5EA] mt-1">
                  Frequently Asked Questions
                </h2>
              </div>
              <button
                type="button"
                onClick={() => startTest(mode)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8E6F36] dark:text-[#E8C987] hover:underline self-start sm:self-auto"
              >
                <span>Start the {mode === 'quick' ? '24-question' : '60-question'} test</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-black/8 dark:divide-white/10">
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
                      <span className="text-sm sm:text-base font-semibold text-[#181613] dark:text-[#F6F0E4] group-hover:text-[#8E6F36] dark:group-hover:text-[#E8C987] transition-colors">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#7A746B] dark:text-[#B8B0A2] transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#9A7838] dark:text-[#D4AF6A]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pt-2.5 pr-6 text-sm text-[#545049] dark:text-[#BDB6A8] leading-relaxed">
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
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A5751] dark:text-[#B8B0A2] hover:text-[#181613] dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <div
              role="group"
              aria-label="Switch test depth"
              className="inline-flex items-center p-1 rounded-xl bg-black/5 dark:bg-white/6 border border-black/10 dark:border-white/12"
            >
              <button
                type="button"
                onClick={() => handleModeSwitchInTest('quick')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'quick'
                    ? 'bg-[#181B2B] dark:bg-[#D4AF6A] text-[#FFF7E8] dark:text-[#0B0E1A]'
                    : 'text-[#5A5751] dark:text-[#B8B0A2]'
                }`}
              >
                Quick Oracle (24)
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitchInTest('deep')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'deep'
                    ? 'bg-[#181B2B] dark:bg-[#D4AF6A] text-[#FFF7E8] dark:text-[#0B0E1A]'
                    : 'text-[#5A5751] dark:text-[#B8B0A2]'
                }`}
              >
                Deep Grimoire (60)
              </button>
            </div>
          </div>

          {/* Progress Bar + Question Counter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono-tabular">
              <span className="text-[#8E6F36] dark:text-[#D4AF6A] font-semibold">
                {currentAxisDef.name} ({currentAxisDef.leftCode}/{currentAxisDef.rightCode})
              </span>
              <span className="text-[#5A5751] dark:text-[#B8B0A2] font-semibold">
                Question {currentIndex + 1} / {questions.length} · {progressPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-black/8 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C89B4C] via-[#E8C987] to-[#A684F0] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Single Question Card */}
          <div className="rounded-3xl border border-black/10 dark:border-[#D4AF6A]/26 bg-white/90 dark:bg-[#101424] p-6 sm:p-9 shadow-lg space-y-7">
            <div className="space-y-2 text-center">
              <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#8E6F36] dark:text-[#D4AF6A]">
                {currentAxisDef.leftMystic} ({currentAxisDef.leftCode}) ↔ {currentAxisDef.rightMystic} (
                {currentAxisDef.rightCode})
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FFF8EA] leading-snug">
                {currentQuestion.prompt}
              </h2>
            </div>

            {/* Dual-Pole Descriptions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setQuestionValue(currentSliderValue <= -2 ? -3 : -2)}
                className={`text-left rounded-2xl border p-4 transition-all ${
                  currentSliderValue < 0
                    ? 'border-[#C89B4C] bg-[#D4AF6A]/12 dark:bg-[#D4AF6A]/14 shadow-xs'
                    : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] hover:border-[#D4AF6A]/45'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono-tabular text-xs font-bold text-[#8E6F36] dark:text-[#E8C987]">
                    {currentAxisDef.leftCode} · {currentAxisDef.leftName}
                  </span>
                  {currentSliderValue < 0 && (
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#8E6F36] dark:text-[#F4DDA8]">
                      +{Math.abs(currentSliderValue)} lean
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#292622] dark:text-[#EBE4D6] leading-relaxed">
                  {currentQuestion.leftLabel}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setQuestionValue(currentSliderValue >= 2 ? 3 : 2)}
                className={`text-left rounded-2xl border p-4 transition-all ${
                  currentSliderValue > 0
                    ? 'border-[#9B7AF2] bg-[#9B7AF2]/12 dark:bg-[#9B7AF2]/16 shadow-xs'
                    : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] hover:border-[#9B7AF2]/45'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono-tabular text-xs font-bold text-[#6748B8] dark:text-[#C4B0FA]">
                    {currentAxisDef.rightCode} · {currentAxisDef.rightName}
                  </span>
                  {currentSliderValue > 0 && (
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#6748B8] dark:text-[#D5C5FF]">
                      +{currentSliderValue} lean
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#292622] dark:text-[#EBE4D6] leading-relaxed">
                  {currentQuestion.rightLabel}
                </p>
              </button>
            </div>

            {/* Smooth Dual-Pole Spectrum Slider */}
            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between text-xs font-medium text-[#6B665D] dark:text-[#A9A296]">
                <span>Strongly {currentAxisDef.leftName}</span>
                <span className="font-mono-tabular text-[#8E6F36] dark:text-[#E8C987] font-semibold">
                  {currentSliderValue === 0
                    ? 'Balanced Center'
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
                  className="w-full h-2.5 rounded-full appearance-none cursor-pointer bg-gradient-to-r from-[#D4AF6A] via-[#94A3B8]/40 to-[#9B7AF2] accent-[#D4AF6A]"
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
                      className={`py-2 rounded-xl border text-[11px] font-mono-tabular font-semibold transition-all ${
                        selected
                          ? isLeft
                            ? 'bg-[#D4AF6A] border-[#D4AF6A] text-[#0B0E1A] shadow-xs'
                            : isRight
                              ? 'bg-[#8E6CE8] border-[#8E6CE8] text-white shadow-xs'
                              : 'bg-[#262B40] dark:bg-white/20 border-[#D4AF6A]/60 text-white'
                          : 'border-black/10 dark:border-white/10 text-[#66625A] dark:text-[#A8A195] hover:border-[#D4AF6A]/50'
                      }`}
                    >
                      {stop.value === 0 ? '0' : stop.value > 0 ? `+${stop.value}` : stop.value}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Controls: Working Back + Next / Reveal */}
            <div className="pt-4 border-t border-black/8 dark:border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBackQuestion}
                disabled={currentIndex === 0}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors ${
                  currentIndex === 0
                    ? 'opacity-40 cursor-not-allowed border-black/10 dark:border-white/10 text-[#7A756C]'
                    : 'border-black/15 dark:border-white/18 text-[#221F1B] dark:text-[#EAE3D5] hover:border-[#D4AF6A]/60'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleNextOrFinish}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D4AF6A] hover:bg-[#E2C280] text-[#0B0E1A] font-semibold text-sm sm:text-base transition-all shadow-sm active:scale-[0.98]"
              >
                <span>
                  {currentIndex < questions.length - 1 ? 'Next Question' : 'Reveal My Archetype'}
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
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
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
                <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                  {activeResult.code
                    .replace('-', '')
                    .split('')
                    .map((letter, idx) => (
                      <span
                        key={`${letter}-${idx}`}
                        className={`w-10 h-12 sm:w-12 sm:h-14 rounded-xl flex items-center justify-center font-mono-tabular text-xl sm:text-2xl font-bold border ${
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
                <div className="font-display text-xl sm:text-2xl font-semibold text-[#F4DDA8]">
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
                  <div className="font-mono-tabular text-sm font-bold tracking-wider text-[#FFF4D6] leading-tight">
                    {activeResult.code}
                  </div>
                  <div className="text-[11px] text-[#D8B4FE] leading-tight">
                    {activeResult.profile.spiritAnimal.split(' · ')[0]} · {activeResult.profile.element}
                  </div>
                </div>
              </div>
            }
            eyebrow={`64-Archetype Signature · ${activeResult.mode === 'deep' ? 'Deep (60)' : 'Quick (24)'}`}
            title={`${activeResult.code} · ${activeResult.profile.baseTitle}`}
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
            drawerTitle="6-Axis Radar, Shadow & Compatibility"
            drawerContent={
              <div className="space-y-6">
          {/* CHARTS GRID: CUSTOM SVG 6-AXIS RADAR + 6 HORIZONTAL DUAL-POLE BARS */}
          <section className="grid grid-cols-1 gap-5">
            <div className="rounded-2xl border border-black/10 dark:border-[#D4AF6A]/20 bg-white/85 dark:bg-[#111524] p-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                  Hexagonal Resonance Map
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#181613] dark:text-[#FAF5EA] mt-0.5">
                  6-Axis Radar Chart
                </h2>
              </div>
              <div className="py-2">
                <HexRadarChart axes={activeResult.axes} />
              </div>
              <p className="text-xs text-[#69655E] dark:text-[#9D978C] text-center">
                Each vertex maps your dominant pole intensity across all six cosmic dimensions.
              </p>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-black/10 dark:border-[#D4AF6A]/20 bg-white/85 dark:bg-[#111524] p-6 space-y-5">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#8E6F36] dark:text-[#D4AF6A]">
                  Spectrum Breakdown
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#181613] dark:text-[#FAF5EA] mt-0.5">
                  Six Dual-Pole Percentage Bars
                </h2>
              </div>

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
                          <span className="font-mono-tabular">{ax.leftCode}</span> · {ax.leftName}{' '}
                          <span className="font-mono-tabular">{ax.leftPct}%</span>
                        </span>
                        <span
                          className={`font-semibold ${
                            !leftWins
                              ? 'text-[#6847B8] dark:text-[#CBB8FF]'
                              : 'text-[#6A665F] dark:text-[#989286]'
                          }`}
                        >
                          <span className="font-mono-tabular">{ax.rightPct}%</span> {ax.rightName} ·{' '}
                          <span className="font-mono-tabular">{ax.rightCode}</span>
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
                        Your Cosmic Modifier (-{activeResult.profile.modifierCode})
                      </h4>
                      <p className="text-sm text-[#494640] dark:text-[#CFC8BA] leading-relaxed">
                        Among the four expressions of{' '}
                        <span className="font-mono-tabular font-semibold text-[#8E6F36] dark:text-[#F0D596]">
                          {activeResult.profile.baseCode}
                        </span>
                        , your{' '}
                        <span className="font-semibold text-[#181613] dark:text-white">
                          -{activeResult.profile.modifierCode} ({activeResult.profile.modifierTitle})
                        </span>{' '}
                        resonance attunes your{' '}
                        <span className="font-medium">{activeResult.profile.element}</span> element
                        through the totem of the{' '}
                        <span className="font-medium">{activeResult.profile.spiritAnimal}</span>.
                      </p>
                      <p className="text-xs text-[#6B665D] dark:text-[#9D978C] pt-2 border-t border-black/8 dark:border-white/10">
                        {activeResult.axes[4].dominantName} Temperament ({activeResult.axes[4].dominantPct}%)
                        · {activeResult.axes[5].dominantName} Resonance ({activeResult.axes[5].dominantPct}%)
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
                            <span className="font-mono-tabular text-sm font-bold text-[#8E6F36] dark:text-[#F3DA9E]">
                              {match.code}
                            </span>
                            <span className="text-[11px] font-medium text-[#6B665D] dark:text-[#ABA498]">
                              {match.bondTitle}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-[#181613] dark:text-[#FAF5EA]">
                            {match.name}
                          </div>
                          <p className="text-xs text-[#5A5751] dark:text-[#B5AEA2] leading-relaxed">
                            {match.reason}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* WORKING MINI "COMPARE TWO CODES" TOOL */}
                  <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#0D1120] text-[#FAF5EB] p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#D4AF6A]">
                          Interactive Compatibility Oracle
                        </p>
                        <h4 className="font-display text-2xl font-semibold text-[#FFF7E8]">
                          Compare Any Two of the 64 Codes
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
                          First Archetype
                        </label>
                        <select
                          id="compare-code-a"
                          value={compareCodeA}
                          onChange={(e) => setCompareCodeA(e.target.value)}
                          className="w-full rounded-xl bg-[#161B30] border border-[#D4AF6A]/30 px-3.5 py-2.5 text-sm text-[#FAF5EA] font-medium focus:outline-none focus:border-[#D4AF6A]"
                        >
                          {ALL_64_ARCHETYPES.map((item) => (
                            <option key={item.code} value={item.code}>
                              {item.code} — {item.baseTitle} ({item.modifierTitle})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-1 flex justify-center pt-4">
                        <button
                          type="button"
                          aria-label="Swap compared archetype codes"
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
                          Second Archetype
                        </label>
                        <select
                          id="compare-code-b"
                          value={compareCodeB}
                          onChange={(e) => setCompareCodeB(e.target.value)}
                          className="w-full rounded-xl bg-[#161B30] border border-[#D4AF6A]/30 px-3.5 py-2.5 text-sm text-[#FAF5EA] font-medium focus:outline-none focus:border-[#D4AF6A]"
                        >
                          {ALL_64_ARCHETYPES.map((item) => (
                            <option key={item.code} value={item.code}>
                              {item.code} — {item.baseTitle} ({item.modifierTitle})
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
                      Environments and creative rhythms tailored to {activeResult.code} (
                      {activeResult.profile.fullName}).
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
                  {activeResult.code} · {activeResult.profile.baseTitle}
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
