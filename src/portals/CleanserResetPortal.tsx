import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Flame,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, SavedReading, UserProfile } from '../types';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import { saveVaultTicket } from '../lib/patronKeyStore';
import { t } from '../lib/i18n';

interface CleanserResetPortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onOpenVault?: () => void;
}

type DrainContext = 'argument' | 'crowd' | 'strangers' | 'awkward_night';

const CONTEXT_OPTIONS: Array<{ id: DrainContext; label: string; statement: string }> = [
  {
    id: 'argument',
    label: 'After an Argument',
    statement: 'The tension of that conversation does not follow me into tonight. I return to my own steady pace.',
  },
  {
    id: 'crowd',
    label: 'Heavy Crowd / Commute',
    statement: 'Every borrowed rush and stray mood leaves at the door. My space is quiet and mine again.',
  },
  {
    id: 'strangers',
    label: 'Felt Watched / Off Vibe',
    statement: 'Other people’s projections cannot take root in me. I stand clear, grounded, and unbothered.',
  },
  {
    id: 'awkward_night',
    label: 'Awkward Social Night',
    statement: 'I release every replayed sentence from tonight. The evening is finished and closed cleanly.',
  },
];

function playSoftTempleBowl(freq = 396): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2.01, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);

    osc.connect(gain);
    harmonic.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.5);
    harmonic.stop(now + 2.5);

    window.setTimeout(() => void ctx.close().catch(() => undefined), 2700);
  } catch {
    // ignore audio restrictions
  }
}

export const CleanserResetPortal: React.FC<CleanserResetPortalProps> = ({
  lang,
  profile,
  onSaveReading,
  onOpenVault,
}) => {
  const [contextId, setContextId] = useState<DrainContext>('crowd');
  const [boundaryStatement, setBoundaryStatement] = useState<string>(CONTEXT_OPTIONS[1].statement);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [running, setRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [resetTicket, setResetTicket] = useState<{
    serial: string;
    contextLabel: string;
    statement: string;
    closedAt: string;
  } | null>(null);
  const [saved, setSaved] = useState<boolean>(false);

  const lastCycleRef = useRef<number>(-1);

  const elapsed = 60 - secondsLeft;
  const cycleSec = elapsed % 14; // 4s inhale · 4s hold · 6s exhale
  const breathPhase =
    !running && secondsLeft === 60
      ? 'Press Start for a 60-second candle & breath reset'
      : cycleSec < 4
        ? 'Inhale gently through the nose (4s)'
        : cycleSec < 8
          ? 'Hold softly — let shoulders drop (4s)'
          : 'Exhale slowly — release the room (6s)';

  const issueResetTicket = useCallback(() => {
    const activeCtx = CONTEXT_OPTIONS.find((c) => c.id === contextId) || CONTEXT_OPTIONS[0];
    if (soundEnabled) playSoftTempleBowl(528);
    setResetTicket({
      serial: `CR-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      contextLabel: activeCtx.label,
      statement: boundaryStatement.trim() || activeCtx.statement,
      closedAt: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
    });
    setSaved(false);
  }, [boundaryStatement, contextId, soundEnabled]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setRunning(false);
          issueResetTicket();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [issueResetTicket, running]);

  // Chime softly at the start of each 14s breath cycle
  useEffect(() => {
    if (!running || !soundEnabled) return;
    const cycleIndex = Math.floor(elapsed / 14);
    if (cycleIndex !== lastCycleRef.current) {
      lastCycleRef.current = cycleIndex;
      playSoftTempleBowl(396);
    }
  }, [elapsed, running, soundEnabled]);

  const handleSaveResetTicket = () => {
    if (!resetTicket) return;
    saveVaultTicket({
      serial: resetTicket.serial,
      chamber: 'cleanser_reset',
      badge: 'DAY CLOSED · RESET',
      title: `Post-Crowd Reset · ${resetTicket.contextLabel}`,
      verdict: '60s Boundary Sealed',
      summary: resetTicket.statement,
      groundingStep: 'Wash hands with cool water or step away from screens for 5 minutes.',
      metaLine: `Closed at ${resetTicket.closedAt} · ${(profile.nickname || profile.name || 'Sanctuary Guest').trim()}`,
    });
    onSaveReading({
      portal: 'cleanser_reset',
      title: `Cleanser Reset · ${resetTicket.contextLabel}`,
      summary: resetTicket.statement,
      hint: `Sealed at ${resetTicket.closedAt}`,
    });
    setSaved(true);
  };

  const atmosphere = CHAMBER_ATMOSPHERE.cleanser_reset;
  const progressPct = Math.round(((60 - secondsLeft) / 60) * 100);
  const scaleBreath =
    !running && secondsLeft === 60
      ? 1
      : cycleSec < 4
        ? 1.08
        : cycleSec < 8
          ? 1.08
          : 0.94;

  return (
    <div className="space-y-5 pb-8">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[#C9A25E]/28 bg-[#120F0C]">
        <img
          src={atmosphere.banner}
          alt={atmosphere.alt}
          referrerPolicy="no-referrer"
          className="w-full h-36 sm:h-40 object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D0A08] via-[#0D0A08]/60 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] text-[#EAD5A7]/85">
              Patron Chamber 04 · 60-Second Post-Crowd Reset
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#F8F1E3] mt-0.5">
              {t(lang, {
                th: 'ชำระพลังหนักและรีเซ็ตใจใน 60 วินาที',
                ja: '邪気払い・重い空気の60秒リセット',
                ko: '무거운 기운 · 시선 정화 60초 리셋',
                zh: '重壓氣場與雜念・60 秒燭光淨化室',
                vi: 'Thanh Lọc Nặng Nề Sau Đám Đông (60 Giây)',
                hi: 'दृष्टि व भारी ऊर्जा शुद्धि (60 सेकंड रीसेट)',
                es: 'Limpieza de Mal de Ojo y Ambiente Pesado',
                en: 'Evil Eye & Heavy-Room Cleanser',
              })}
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#C8B9A6]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C9A25E]" />
            <span>Calm audio-visual reset · Zero upload</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Guided 60-Second Candle & Breath Cadence */}
        <div className="lg:col-span-7 rounded-2xl border border-[#C9A25E]/24 bg-[#120E0B]/94 p-5 sm:p-6 flex flex-col items-center justify-between gap-5">
          {/* Trigger Context Selector */}
          <div className="w-full flex flex-wrap items-center justify-center gap-1.5">
            {CONTEXT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={contextId === opt.id}
                onClick={() => {
                  setContextId(opt.id);
                  setBoundaryStatement(opt.statement);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors min-h-[34px] ${
                  contextId === opt.id
                    ? 'bg-[#C9A25E]/22 text-[#FFF4DC] border border-[#C9A25E]/55'
                    : 'text-[#B8AA9A] border border-white/[0.08] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Breath & Candle Flame Visual */}
          <div className="relative flex flex-col items-center justify-center py-4">
            <div
              className="w-40 h-40 rounded-full border border-[#C9A25E]/35 flex items-center justify-center transition-transform duration-1000 ease-in-out motion-reduce:transition-none"
              style={{
                transform: `scale(${scaleBreath})`,
                background:
                  'radial-gradient(circle, rgba(201,162,94,0.24) 0%, rgba(201,162,94,0.06) 55%, rgba(12,10,8,0) 75%)',
              }}
            >
              <div className="w-24 h-24 rounded-full bg-[#19130D] border border-[#C9A25E]/45 flex flex-col items-center justify-center gap-1 shadow-[0_0_32px_rgba(201,162,94,0.22)]">
                <Flame
                  className={`w-7 h-7 transition-opacity ${
                    running ? 'text-[#F3C873] opacity-100' : 'text-[#C9A25E]/80 opacity-85'
                  }`}
                />
                <span className="font-mono-tabular text-lg font-semibold text-[#F8F1E3]">
                  00:{String(secondsLeft).padStart(2, '0')}
                </span>
              </div>
            </div>

            <p className="mt-4 text-sm font-display text-[#F5E6C8] text-center">
              {breathPhase}
            </p>
            <div className="w-56 h-1.5 rounded-full bg-white/[0.08] overflow-hidden mt-3">
              <div
                className="h-full bg-[#C9A25E] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) {
                  setSecondsLeft(60);
                  setResetTicket(null);
                  lastCycleRef.current = -1;
                }
                setRunning((r) => !r);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px]"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{running ? 'Pause Cadence' : secondsLeft < 60 && secondsLeft > 0 ? 'Resume Reset' : 'Begin 60s Reset'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(60);
                lastCycleRef.current = -1;
                setResetTicket(null);
              }}
              aria-label="Restart 60-second timer"
              className="p-2.5 rounded-xl border border-white/12 text-[#C8B9A6] hover:text-white min-h-[40px] min-w-[40px] inline-flex items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'Mute temple bowl tone' : 'Enable temple bowl tone'}
              className="p-2.5 rounded-xl border border-white/12 text-[#C8B9A6] hover:text-white min-h-[40px] min-w-[40px] inline-flex items-center justify-center"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#C9A25E]" /> : <VolumeX className="w-4 h-4" />}
            </button>
            {!resetTicket && (
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  issueResetTicket();
                }}
                className="px-3 py-2 rounded-xl border border-[#C9A25E]/35 text-[#EAD5A7] hover:bg-[#C9A25E]/12 text-xs font-medium min-h-[40px]"
              >
                Seal Reset Ticket Now
              </button>
            )}
          </div>
        </div>

        {/* Right: Boundary Statement & Sealed Reset Ticket */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.09] bg-[#14100D]/92 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="cleanser-boundary-input"
                className="block text-xs font-medium text-[#EAD5A7]"
              >
                Personal Boundary Statement
              </label>
              <textarea
                id="cleanser-boundary-input"
                rows={3}
                maxLength={220}
                value={boundaryStatement}
                onChange={(e) => setBoundaryStatement(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#C9A25E]/22 bg-black/35 text-xs text-[#F5EFE6] leading-relaxed focus:outline-none focus:border-[#C9A25E]/60 resize-none"
              />
            </div>

            {!resetTicket ? (
              <div className="p-4 rounded-xl border border-dashed border-[#C9A25E]/25 text-xs text-[#B5A796] leading-relaxed">
                Complete the 60-second breath cadence (or tap Seal Reset Ticket Now) to print your closing slip and leave the heavy room behind.
              </div>
            ) : (
              <article className="rounded-xl bg-[#F4ECE0] text-[#1A1512] p-4 border border-[#C9A25E]/60 space-y-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.55)]">
                <div className="flex items-center justify-between text-[10.5px] font-mono-tabular uppercase tracking-wider text-[#625241] border-b border-dashed border-[#1A1512]/25 pb-2">
                  <span>RESET TICKET · CLOSED</span>
                  <span>{resetTicket.serial}</span>
                </div>
                <div className="text-[11px] font-medium text-[#6C5840]">
                  {resetTicket.contextLabel} · Closed {resetTicket.closedAt}
                </div>
                <p className="font-display italic text-sm text-[#1A1512] leading-relaxed">
                  “{resetTicket.statement}”
                </p>
                <div className="pt-2 border-t border-dashed border-[#1A1512]/20 text-[11px] text-[#4E4032]">
                  The day is formally closed. Nothing lingering from that room follows you forward.
                </div>
              </article>
            )}
          </div>

          {resetTicket && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={handleSaveResetTicket}
                disabled={saved}
                className="px-3.5 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-70 text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[38px]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saved ? 'Saved in Vault' : 'Save Reset Ticket'}</span>
              </button>
              {saved && onOpenVault && (
                <button
                  type="button"
                  onClick={onOpenVault}
                  className="text-xs text-[#EAD5A7] hover:underline ml-auto"
                >
                  Open Vault
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
