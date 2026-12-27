import React, { useEffect, useRef, useState } from 'react';
import {
  Bird,
  BookOpen,
  Cat,
  CloudRain,
  Dog,
  EyeOff,
  Leaf,
  MoveHorizontal,
  Pause,
  PawPrint,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { jungleAudioEngine, JungleAudioState } from '../lib/jungleAudioEngine';
import {
  AnimalCompanionRecord,
  AnimalSpecies,
  CompanionAnchorPosition,
  DEFAULT_OPEN_COMPANIONS,
} from '../types/animalCompanion';
import { Companion3DKind } from './SanctuaryCompanion3D';

interface JungleGlassDockProps {
  companion: Companion3DKind;
  publishedCompanions?: AnimalCompanionRecord[];
  onSelectCompanion: (next: Companion3DKind) => void;
  anchorPosition?: CompanionAnchorPosition;
  onChangeAnchorPosition?: (next: CompanionAnchorPosition) => void;
  focusReadingMode: boolean;
  onToggleFocusReadingMode: () => void;
  reducedMotionOverride?: boolean;
  onToggleReducedMotionOverride?: () => void;
  cosmeticGoldenCollar: boolean;
  onToggleCosmeticGoldenCollar: () => void;
  cosmeticFireflyGlow: boolean;
  onToggleCosmeticFireflyGlow: () => void;
  isAdmin?: boolean;
  onOpenAdminStudio?: () => void;
}

const GLASS_STYLE: React.CSSProperties = {
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
};

function SpeciesIcon({ species, className }: { species: AnimalSpecies; className?: string }) {
  if (species === 'cat') return <Cat className={className} />;
  if (species === 'bird') return <Bird className={className} />;
  if (species === 'dog') return <Dog className={className} />;
  return <PawPrint className={className} />;
}

export const JungleGlassDock: React.FC<JungleGlassDockProps> = ({
  companion,
  publishedCompanions = DEFAULT_OPEN_COMPANIONS,
  onSelectCompanion,
  anchorPosition = 'bottom-right',
  onChangeAnchorPosition,
  focusReadingMode,
  onToggleFocusReadingMode,
  reducedMotionOverride = false,
  onToggleReducedMotionOverride,
  cosmeticGoldenCollar,
  onToggleCosmeticGoldenCollar,
  cosmeticFireflyGlow,
  onToggleCosmeticFireflyGlow,
  isAdmin = false,
  onOpenAdminStudio,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [activePopover, setActivePopover] = useState<'none' | 'pets' | 'mix'>('none');
  const [audioState, setAudioState] = useState<JungleAudioState>(() => jungleAudioEngine.getState());
  const dockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return jungleAudioEngine.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    if (activePopover === 'none') return;
    const onOutside = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setActivePopover('none');
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePopover('none');
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [activePopover]);

  const list = publishedCompanions.length > 0 ? publishedCompanions : DEFAULT_OPEN_COMPANIONS;

  const cycleCorner = () => {
    if (!onChangeAnchorPosition) return;
    onChangeAnchorPosition(anchorPosition === 'bottom-right' ? 'bottom-left' : 'bottom-right');
  };

  return (
    <div
      ref={dockRef}
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 pointer-events-auto"
    >
      {/* Compact Frosted Published Companion Selector */}
      {expanded && activePopover === 'pets' && (
        <div
          style={GLASS_STYLE}
          role="dialog"
          aria-label="Choose virtual companion"
          className="p-2.5 rounded-3xl bg-[#FDF8F4]/86 dark:bg-[#1E191B]/88 border border-stone-200/70 dark:border-stone-700/70 shadow-[0_12px_36px_rgba(120,88,78,0.18)] w-[272px]"
        >
          <div className="px-1.5 pb-2 flex items-center justify-between text-[11px] text-stone-600 dark:text-stone-300">
            <span className="font-medium">Virtual Companions</span>
            <span className="font-mono-tabular opacity-75">{list.length} active</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 max-h-60 overflow-y-auto">
            {list.map((item) => {
              const active = companion === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={`${item.name} · ${item.personality}`}
                  aria-label={item.name}
                  onClick={() => {
                    onSelectCompanion(item.id);
                    setActivePopover('none');
                  }}
                  className={`flex flex-col items-center justify-center gap-1 p-2 rounded-2xl transition-all min-h-[54px] ${
                    active
                      ? 'bg-[#E9CFC5]/85 dark:bg-[#8E625B]/60 text-[#5A342C] dark:text-[#FCEEE8]'
                      : 'text-[#6A5752] dark:text-[#D5C5BF] hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  <SpeciesIcon species={item.species} className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] leading-snug whitespace-normal text-center">
                    {item.name}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              title="Hide companion"
              aria-label="Hide companion"
              onClick={() => {
                onSelectCompanion('none');
                setActivePopover('none');
              }}
              className={`flex flex-col items-center justify-center gap-1 p-2 rounded-2xl transition-all min-h-[54px] ${
                companion === 'none'
                  ? 'bg-[#E9CFC5]/85 dark:bg-[#8E625B]/60 text-[#5A342C] dark:text-[#FCEEE8]'
                  : 'text-[#8C7A75] dark:text-[#B4A39D] hover:bg-white/60 dark:hover:bg-white/10'
              }`}
            >
              <EyeOff className="w-4 h-4 shrink-0" />
              <span className="text-[10px] leading-tight">Hide</span>
            </button>
          </div>
        </div>
      )}

      {/* Minimal Frosted Volume, Placement & Comfort Popover */}
      {expanded && activePopover === 'mix' && (
        <div
          style={GLASS_STYLE}
          role="dialog"
          aria-label="Companion comfort, position and audio controls"
          className="w-64 p-3.5 rounded-3xl bg-[#FDF8F4]/88 dark:bg-[#1E191B]/90 border border-stone-200/70 dark:border-stone-700/70 shadow-[0_14px_38px_rgba(120,88,78,0.20)] space-y-3 text-[#4A3B37] dark:text-[#EFE4DF]"
        >
          <div className="space-y-2">
            <label className="flex items-center justify-between text-[11px] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CloudRain className="w-3.5 h-3.5 text-teal-600 dark:text-teal-300" />
                Rainforest ASMR
              </span>
              <span className="font-mono-tabular opacity-75">
                {Math.round(audioState.asmrVolume * 100)}%
              </span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audioState.asmrVolume * 100)}
              onChange={(e) => jungleAudioEngine.setAsmrVolume(Number(e.target.value) / 100)}
              aria-label="Rainforest ASMR volume"
              className="w-full accent-teal-600 cursor-pointer h-1.5"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between text-[11px] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-rose-500 dark:text-rose-300" />
                Companion Sound Cues
              </span>
              <span className="font-mono-tabular opacity-75">
                {Math.round(audioState.sfxVolume * 100)}%
              </span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audioState.sfxVolume * 100)}
              onChange={(e) => jungleAudioEngine.setSfxVolume(Number(e.target.value) / 100)}
              aria-label="Companion sound effects volume"
              className="w-full accent-rose-500 cursor-pointer h-1.5"
            />
          </div>

          {/* Placement & Reduced Motion Controls */}
          <div className="pt-2 border-t border-black/5 dark:border-white/10 space-y-1.5">
            {onChangeAnchorPosition && (
              <button
                type="button"
                onClick={cycleCorner}
                className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-xl text-[11px] font-medium bg-white/60 dark:bg-white/5 hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MoveHorizontal className="w-3.5 h-3.5 text-stone-500" />
                  Corner Position
                </span>
                <span className="opacity-75">
                  {anchorPosition === 'bottom-left' ? 'Bottom Left' : 'Bottom Right'}
                </span>
              </button>
            )}

            {onToggleReducedMotionOverride && (
              <button
                type="button"
                onClick={onToggleReducedMotionOverride}
                className={`w-full flex items-center justify-between py-1.5 px-2.5 rounded-xl text-[11px] font-medium transition-colors ${
                  reducedMotionOverride
                    ? 'bg-teal-600/20 dark:bg-teal-400/20 text-teal-900 dark:text-teal-200'
                    : 'bg-white/60 dark:bg-white/5 hover:bg-white/90 dark:hover:bg-white/10'
                }`}
              >
                <span>Still Portrait (Low Power)</span>
                <span>{reducedMotionOverride ? 'On' : 'Off'}</span>
              </button>
            )}
          </div>

          {/* Optional Cosmetics */}
          <div className="pt-2 border-t border-black/5 dark:border-white/10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleCosmeticGoldenCollar}
              className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-medium transition-colors whitespace-nowrap ${
                cosmeticGoldenCollar
                  ? 'bg-amber-200/80 dark:bg-amber-700/50 text-amber-950 dark:text-amber-100'
                  : 'bg-white/55 dark:bg-white/5 hover:bg-white/85 dark:hover:bg-white/10'
              }`}
            >
              Gold Collar
            </button>
            <button
              type="button"
              onClick={onToggleCosmeticFireflyGlow}
              className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-medium transition-colors whitespace-nowrap ${
                cosmeticFireflyGlow
                  ? 'bg-amber-200/80 dark:bg-amber-700/50 text-amber-950 dark:text-amber-100'
                  : 'bg-white/55 dark:bg-white/5 hover:bg-white/85 dark:hover:bg-white/10'
              }`}
            >
              Firefly Glow
            </button>
          </div>
        </div>
      )}

      {/* Main Collapsible Ultra-Transparent Glass Mini-Control Dock */}
      {!expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          style={GLASS_STYLE}
          aria-label="Open 3D companion and ambience controls"
          title="Virtual Companion & Ambience"
          className="relative w-11 h-11 rounded-full bg-[#FDF8F4]/72 dark:bg-[#1E191B]/76 border border-stone-200/60 dark:border-stone-700/60 shadow-[0_8px_28px_rgba(148,107,96,0.22)] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center text-[#7A4F47] dark:text-[#EED9D2]"
        >
          <PawPrint className="w-4 h-4 -translate-x-0.5" />
          <Leaf className="w-3 h-3 text-teal-600 dark:text-teal-300 -ml-1 -mt-2" />
        </button>
      ) : (
        <div
          style={GLASS_STYLE}
          role="toolbar"
          aria-label="Virtual Companion Controls"
          className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#FDF8F4]/76 dark:bg-[#1E191B]/80 border border-stone-200/60 dark:border-stone-700/60 shadow-[0_10px_32px_rgba(148,107,96,0.20)] text-[#5B453F] dark:text-[#EFE2DD]"
        >
          {/* Companion Selector */}
          <button
            type="button"
            title="Choose Companion"
            aria-label="Choose Companion"
            onClick={() => setActivePopover((p) => (p === 'pets' ? 'none' : 'pets'))}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              activePopover === 'pets'
                ? 'bg-[#E9CFC5]/85 dark:bg-[#8E625B]/60 text-[#4E2A22] dark:text-white'
                : 'hover:bg-white/55 dark:hover:bg-white/10'
            }`}
          >
            <PawPrint className="w-4 h-4" />
          </button>

          {/* Focus / Reading Card Anchor */}
          <button
            type="button"
            title={focusReadingMode ? 'Focus Anchor Active' : 'Anchor Companion to Reading Card'}
            aria-label="Toggle Focus Reading Anchor"
            aria-pressed={focusReadingMode}
            onClick={onToggleFocusReadingMode}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              focusReadingMode
                ? 'bg-teal-600/20 dark:bg-teal-400/25 text-teal-800 dark:text-teal-200'
                : 'hover:bg-white/55 dark:hover:bg-white/10'
            }`}
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Rainforest ASMR Toggle */}
          <button
            type="button"
            title={audioState.asmrPlaying ? 'Pause Jungle ASMR' : 'Play Jungle ASMR'}
            aria-label="Toggle Jungle Rainforest ASMR"
            aria-pressed={audioState.asmrPlaying}
            onClick={() => jungleAudioEngine.setAsmrPlaying(!audioState.asmrPlaying)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              audioState.asmrPlaying
                ? 'bg-emerald-600/20 dark:bg-emerald-400/25 text-emerald-800 dark:text-emerald-200'
                : 'hover:bg-white/55 dark:hover:bg-white/10'
            }`}
          >
            {audioState.asmrPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <CloudRain className="w-4 h-4" />
            )}
          </button>

          {/* Companion Sound Cues Toggle */}
          <button
            type="button"
            title={audioState.sfxEnabled ? 'Mute Companion Sound Cues' : 'Enable Companion Sound Cues'}
            aria-label="Toggle Companion Sound Effects"
            aria-pressed={audioState.sfxEnabled}
            onClick={() => jungleAudioEngine.setSfxEnabled(!audioState.sfxEnabled)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              audioState.sfxEnabled
                ? 'bg-rose-500/20 dark:bg-rose-400/25 text-rose-800 dark:text-rose-200'
                : 'hover:bg-white/55 dark:hover:bg-white/10'
            }`}
          >
            {audioState.sfxEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Firefly Glow Toggle */}
          <button
            type="button"
            title="Toggle Firefly Glow"
            aria-label="Toggle Firefly Glow"
            aria-pressed={cosmeticFireflyGlow}
            onClick={onToggleCosmeticFireflyGlow}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              cosmeticFireflyGlow
                ? 'bg-amber-400/25 text-amber-800 dark:text-amber-200'
                : 'hover:bg-white/55 dark:hover:bg-white/10'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </button>

          {/* Mix, Position & Low-Power Popover */}
          <button
            type="button"
            title="Sound, Corner Position & Display"
            aria-label="Open Companion Settings"
            onClick={() => setActivePopover((p) => (p === 'mix' ? 'none' : 'mix'))}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              activePopover === 'mix'
                ? 'bg-[#E9CFC5]/85 dark:bg-[#8E625B]/60 text-[#4E2A22] dark:text-white'
                : 'hover:bg-white/55 dark:hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {/* Verified Admin Only: Open Companion Studio Drawer */}
          {isAdmin && onOpenAdminStudio && (
            <button
              type="button"
              title="Open Admin Companion Studio"
              aria-label="Open Admin Companion Studio"
              onClick={() => {
                setActivePopover('none');
                onOpenAdminStudio();
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-teal-700 dark:text-teal-300 hover:bg-teal-500/15 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          )}

          {/* Collapse */}
          <button
            type="button"
            title="Collapse Controls"
            aria-label="Collapse Controls"
            onClick={() => {
              setActivePopover('none');
              setExpanded(false);
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#8B756E] dark:text-[#BDAEA8] hover:bg-white/55 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
