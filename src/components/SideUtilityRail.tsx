import React, { useEffect, useRef, useState } from 'react';
import {
  Bird,
  BookOpen,
  CloudRain,
  Dog,
  Eye,
  EyeOff,
  MessageCircle,
  Moon,
  Pause,
  PawPrint,
  Settings,
  ShieldCheck,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { jungleAudioEngine, JungleAudioState } from '../lib/jungleAudioEngine';
import { AnimalCompanionRecord, DEFAULT_OPEN_COMPANIONS } from '../types/animalCompanion';
import { Companion3DKind } from './SanctuaryCompanion3D';

export interface SideUtilityRailProps {
  hasUnreadDm: boolean;
  onOpenDm: () => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  companion: Companion3DKind;
  publishedCompanions: AnimalCompanionRecord[];
  onSelectCompanion: (next: Companion3DKind) => void;
  showAnimals: boolean;
  onToggleShowAnimals: () => void;
  showBird: boolean;
  onToggleShowBird: () => void;
  isAdmin: boolean;
  onOpenAdminStudio: () => void;
}

/**
 * Calm, zero-text visual-only right-edge icon rail:
 * - DM icon with glowing neon notification light (no text)
 * - Settings gear wheel (no text)
 * - Companion & Rainforest audio visual popover (no text on rail)
 * - Day/Night toggle & Guide icon
 * - Verified Admin Studio shortcut (admin only)
 */
export const SideUtilityRail: React.FC<SideUtilityRailProps> = ({
  hasUnreadDm,
  onOpenDm,
  onOpenSettings,
  onOpenGuide,
  darkMode,
  onToggleDarkMode,
  companion,
  publishedCompanions,
  onSelectCompanion,
  showAnimals,
  onToggleShowAnimals,
  showBird,
  onToggleShowBird,
  isAdmin,
  onOpenAdminStudio,
}) => {
  const [animalMenuOpen, setAnimalMenuOpen] = useState(false);
  const [audioState, setAudioState] = useState<JungleAudioState>(() => jungleAudioEngine.getState());
  const railRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return jungleAudioEngine.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    if (!animalMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (railRef.current && !railRef.current.contains(e.target as Node)) {
        setAnimalMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAnimalMenuOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [animalMenuOpen]);

  const custom3DModels = (publishedCompanions.length > 0 ? publishedCompanions : DEFAULT_OPEN_COMPANIONS).filter(
    (c) => c.qualityTier === 'photorealistic' || c.localFileName
  );

  return (
    <aside
      ref={railRef}
      aria-label="Quick tools"
      className="fixed right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-40 flex items-center gap-2.5 pointer-events-none"
    >
      {/* Compact Visual Companion & Sound Popover (Opens Left of Rail) */}
      {animalMenuOpen && (
        <div
          role="dialog"
          aria-label="Animal companions and ambience"
          style={{
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
          }}
          className="pointer-events-auto neon-trace-box w-56 p-3 rounded-2xl bg-white/92 dark:bg-[#0D1224]/92 border border-slate-200 dark:border-white/15 shadow-2xl space-y-3"
        >
          {/* Visual Icon Toggles Row: Dog, Bird, Rainforest Audio, SFX */}
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={onToggleShowAnimals}
              aria-label="Toggle Golden Retriever"
              title="Golden Retriever"
              data-active={showAnimals ? 'true' : 'false'}
              className={`neon-trace-box h-11 rounded-xl flex items-center justify-center border transition-colors ${
                showAnimals
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-400/60'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-400 border-transparent'
              }`}
            >
              <Dog className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onToggleShowBird}
              aria-label="Toggle flying bird"
              title="Tab Bird"
              data-active={showBird ? 'true' : 'false'}
              className={`neon-trace-box h-11 rounded-xl flex items-center justify-center border transition-colors ${
                showBird
                  ? 'bg-orange-500/20 text-orange-600 dark:text-orange-300 border-orange-400/60'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-400 border-transparent'
              }`}
            >
              <Bird className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => jungleAudioEngine.setAsmrPlaying(!audioState.asmrPlaying)}
              aria-label="Toggle nature rain sound"
              title="Rainforest Sound"
              data-active={audioState.asmrPlaying ? 'true' : 'false'}
              className={`neon-trace-box h-11 rounded-xl flex items-center justify-center border transition-colors ${
                audioState.asmrPlaying
                  ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border-cyan-400/60'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-400 border-transparent'
              }`}
            >
              {audioState.asmrPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <CloudRain className="w-5 h-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => jungleAudioEngine.setSfxEnabled(!audioState.sfxEnabled)}
              aria-label="Toggle animal sound cues"
              title="Animal Cues"
              data-active={audioState.sfxEnabled ? 'true' : 'false'}
              className={`neon-trace-box h-11 rounded-xl flex items-center justify-center border transition-colors ${
                audioState.sfxEnabled
                  ? 'bg-fuchsia-500/20 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-400/60'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-400 border-transparent'
              }`}
            >
              {audioState.sfxEnabled ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Compact Audio Sliders */}
          <div className="space-y-2 pt-1 border-t border-slate-200/80 dark:border-white/10">
            <div className="flex items-center gap-2">
              <CloudRain className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(audioState.asmrVolume * 100)}
                onChange={(e) => jungleAudioEngine.setAsmrVolume(Number(e.target.value) / 100)}
                aria-label="Nature audio volume"
                className="w-full accent-cyan-400 h-1.5 cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-2">
              <Volume2 className="w-3.5 h-3.5 text-fuchsia-500 shrink-0" />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(audioState.sfxVolume * 100)}
                onChange={(e) => jungleAudioEngine.setSfxVolume(Number(e.target.value) / 100)}
                aria-label="Companion sound volume"
                className="w-full accent-fuchsia-400 h-1.5 cursor-pointer"
              />
            </div>
          </div>

          {/* Custom Admin-Uploaded Photorealistic 3D Models (if any uploaded) */}
          {custom3DModels.length > 0 && (
            <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onSelectCompanion('golden-duo')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  companion === 'golden-duo' || companion === 'golden'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-300'
                }`}
              >
                Golden & Bird
              </button>
              {custom3DModels.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCompanion(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-normal leading-snug text-left ${
                    companion === item.id
                      ? 'bg-fuchsia-500/20 text-fuchsia-300'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          )}

          {/* Quick Hide/Show Both */}
          <button
            type="button"
            onClick={() => {
              if (showAnimals || showBird) {
                if (showAnimals) onToggleShowAnimals();
                if (showBird) onToggleShowBird();
              } else {
                onToggleShowAnimals();
                onToggleShowBird();
              }
            }}
            aria-label={showAnimals || showBird ? 'Hide companions' : 'Show companions'}
            className="w-full h-9 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors"
          >
            {showAnimals || showBird ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      )}

      {/* Slim Visual-Only Vertical Side Rail (ZERO Text Labels) */}
      <nav
        aria-label="Side icon controls"
        style={{
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
        className="pointer-events-auto flex flex-col items-center gap-2 p-1.5 rounded-2xl bg-white/85 dark:bg-[#0D1224]/82 border border-slate-200/90 dark:border-white/12 shadow-[0_12px_36px_rgba(0,0,0,0.32)]"
      >
        {/* 1. Direct Messages — Icon Only + Glowing Neon Notification Light */}
        <button
          type="button"
          onClick={onOpenDm}
          aria-label="Direct Messages"
          title="Messages"
          className="neon-trace-box relative w-11 h-11 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
        >
          <MessageCircle className="w-5 h-5 stroke-[2.2]" />
          {hasUnreadDm && (
            <span
              aria-label="New message notification"
              className="neon-notification-light absolute top-2 right-2 w-2.5 h-2.5 rounded-full"
            />
          )}
        </button>

        {/* 2. Settings Gear Wheel — Icon Only */}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Settings"
          className="neon-trace-box w-11 h-11 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-transform hover:rotate-45 duration-300"
        >
          <Settings className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* 3. Living Companions & Nature Audio — Icon Only */}
        <button
          type="button"
          onClick={() => setAnimalMenuOpen((o) => !o)}
          aria-label="Companions and sound"
          aria-expanded={animalMenuOpen}
          title="Companions & Sound"
          data-active={animalMenuOpen ? 'true' : 'false'}
          className={`neon-trace-box w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
            animalMenuOpen
              ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300'
              : 'text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10'
          }`}
        >
          <PawPrint className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* 4. Guide / Symbol Meaning Book — Icon Only */}
        <button
          type="button"
          onClick={onOpenGuide}
          aria-label="Guide"
          title="Guide"
          className="neon-trace-box w-11 h-11 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
        >
          <BookOpen className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* 5. Theme Toggle — Sun/Moon Icon Only */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light' : 'Dark'}
          className="neon-trace-box w-11 h-11 rounded-xl flex items-center justify-center text-amber-500 dark:text-cyan-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
        >
          {darkMode ? (
            <Sun className="w-5 h-5 stroke-[2.2]" />
          ) : (
            <Moon className="w-5 h-5 stroke-[2.2]" />
          )}
        </button>

        {/* 6. Verified Admin Only — 3D Companion Studio Shield Icon */}
        {isAdmin && (
          <button
            type="button"
            onClick={onOpenAdminStudio}
            aria-label="Admin 3D Companion Studio"
            title="Admin Studio"
            className="neon-trace-box w-11 h-11 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/15 transition-colors"
          >
            <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
          </button>
        )}
      </nav>
    </aside>
  );
};
