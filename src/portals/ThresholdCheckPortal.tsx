import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  CloudSun,
  Compass,
  Mic,
  Moon,
  ShieldCheck,
} from 'lucide-react';
import { Language, SavedReading, UserProfile } from '../types';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import { computeDobAstrology } from '../lib/astrology';
import {
  fetchInitialLocalWeather,
  getCachedLocalWeather,
  LocalWeatherData,
} from '../lib/weatherService';
import { saveVaultTicket } from '../lib/patronKeyStore';
import { t } from '../lib/i18n';

interface ThresholdCheckPortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onOpenVault?: () => void;
}

type ThresholdKind = 'trip' | 'lease' | 'meeting' | 'move';
type FeelingTone = 'checking' | 'mild_unease' | 'strong_pause';
type SealVerdict = 'PROCEED' | 'PAUSE' | 'SHIFT TIMING';

interface ThresholdSealResult {
  serial: string;
  verdict: SealVerdict;
  headline: string;
  rationale: string;
  timingWindow: string;
  groundingStep: string;
  lunarLabel: string;
  weatherLabel: string;
  roomLabel: string;
}

function getLunarPhaseInfo(date: Date): { name: string; illumination: number; stabilityBonus: number } {
  const synodicMonth = 29.53058867;
  // Known new moon reference: 2000-01-06 18:14 UTC
  const refMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diffDays = (date.getTime() - refMs) / 86400000;
  const age = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseRatio = age / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(phaseRatio * Math.PI * 2)) / 2) * 100);

  if (age < 1.85 || age > 27.68) return { name: 'New Moon', illumination, stabilityBonus: 1 };
  if (age < 7.38) return { name: 'Waxing Crescent', illumination, stabilityBonus: 2 };
  if (age < 11.07) return { name: 'First Quarter', illumination, stabilityBonus: 1 };
  if (age < 14.77) return { name: 'Waxing Gibbous', illumination, stabilityBonus: 2 };
  if (age < 16.61) return { name: 'Full Moon', illumination, stabilityBonus: -1 };
  if (age < 22.15) return { name: 'Waning Gibbous', illumination, stabilityBonus: 1 };
  if (age < 25.84) return { name: 'Last Quarter', illumination, stabilityBonus: 0 };
  return { name: 'Waning Crescent', illumination, stabilityBonus: 0 };
}

export const ThresholdCheckPortal: React.FC<ThresholdCheckPortalProps> = ({
  lang,
  profile,
  onSaveReading,
  onOpenVault,
}) => {
  const [kind, setKind] = useState<ThresholdKind>('trip');
  const [feeling, setFeeling] = useState<FeelingTone>('mild_unease');
  const [contextNote, setContextNote] = useState<string>('');
  const [weather, setWeather] = useState<LocalWeatherData | null>(() => getCachedLocalWeather());
  const [roomCheckState, setRoomCheckState] = useState<'idle' | 'sampling' | 'done'>('idle');
  const [roomAtmosphere, setRoomAtmosphere] = useState<{ label: string; score: number }>({
    label: 'Unmeasured (Calm Baseline)',
    score: 1,
  });
  const [seal, setSeal] = useState<ThresholdSealResult | null>(null);
  const [saved, setSaved] = useState<boolean>(false);

  const sampleCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let active = true;
    void fetchInitialLocalWeather().then((w) => {
      if (active && w) setWeather(w);
    });
    return () => {
      active = false;
      sampleCleanupRef.current?.();
    };
  }, []);

  const lunar = useMemo(() => getLunarPhaseInfo(new Date()), []);
  const astro = useMemo(() => computeDobAstrology(profile.dob), [profile.dob]);

  const runLocalRoomCheck = async () => {
    sampleCleanupRef.current?.();
    setRoomCheckState('sampling');

    if (!navigator.mediaDevices?.getUserMedia) {
      window.setTimeout(() => {
        setRoomAtmosphere({ label: 'Quiet Baseline · No Mic Needed', score: 1 });
        setRoomCheckState('done');
      }, 900);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);

      const buf = new Uint8Array(analyser.fftSize);
      const samples: number[] = [];
      const interval = window.setInterval(() => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        samples.push(Math.sqrt(sum / buf.length));
      }, 150);

      const finish = () => {
        window.clearInterval(interval);
        stream.getTracks().forEach((tr) => tr.stop());
        void ctx.close().catch(() => undefined);
      };

      const timeout = window.setTimeout(() => {
        finish();
        const avg = samples.reduce((a, b) => a + b, 0) / Math.max(1, samples.length);
        const variance =
          samples.reduce((a, b) => a + Math.abs(b - avg), 0) / Math.max(1, samples.length);
        if (avg < 0.03 && variance < 0.015) {
          setRoomAtmosphere({ label: 'Still & Steady Room', score: 2 });
        } else if (avg < 0.09) {
          setRoomAtmosphere({ label: 'Active Everyday Room', score: 1 });
        } else {
          setRoomAtmosphere({ label: 'Noisy / Restless Air', score: -1 });
        }
        setRoomCheckState('done');
      }, 2800);

      sampleCleanupRef.current = () => {
        window.clearTimeout(timeout);
        finish();
      };
    } catch {
      setRoomAtmosphere({ label: 'Manual Calm Baseline', score: 1 });
      setRoomCheckState('done');
    }
  };

  const castThresholdSeal = () => {
    const today = new Date();
    const dayScore = ((today.getDate() + (astro?.lifePathNumber || 5)) % 3) - 1; // -1..1
    const weatherTemp = weather?.tempC;
    const weatherConditionText = weather?.conditionLabel?.[lang] || weather?.conditionLabel?.en || '';
    const weatherPenalty =
      weather && /storm|thunder|heavy rain|fog/i.test(weatherConditionText) ? -1 : 1;
    const feelingWeight = feeling === 'checking' ? 2 : feeling === 'mild_unease' ? 0 : -2;
    const total = lunar.stabilityBonus + roomAtmosphere.score + weatherPenalty + feelingWeight + dayScore;

    let verdict: SealVerdict = 'PROCEED';
    if (total <= -1) verdict = 'PAUSE';
    else if (total <= 2) verdict = 'SHIFT TIMING';

    const kindLabel =
      kind === 'trip'
        ? 'Trip / Departure'
        : kind === 'lease'
          ? 'Lease / Signing'
          : kind === 'meeting'
            ? 'Major Meeting'
            : 'Move / Handover';

    const groundingSteps: Record<ThresholdKind, string> = {
      trip: 'Check passport/keys/charger in one single sweep, drink half a glass of water, and leave 10 minutes unhurried.',
      lease: 'Re-read the termination, deposit, and renewal lines aloud once before putting ink to paper.',
      meeting: 'Write your 2 non-negotiable points on a small note and take three slow exhales before entering.',
      move: 'Photograph meters/locks once and keep one quiet bag with essentials within arm’s reach.',
    };

    const headlineMap: Record<SealVerdict, string> = {
      PROCEED: `${kindLabel} Clear — Walk Out Without Looking Back`,
      'SHIFT TIMING': `${kindLabel} Favors a 15–30 Minute Buffer`,
      PAUSE: `${kindLabel} Calls for a Calm Verification Pause`,
    };

    const timingMap: Record<SealVerdict, string> = {
      PROCEED: 'Current window is clean and open.',
      'SHIFT TIMING': 'Delay stepping out or signing by 15–30 minutes until rushed tension drops.',
      PAUSE: 'Hold signing or departure until one concrete detail is double-checked in daylight.',
    };

    const weatherText = weather
      ? `${weather.city || 'Local'} · ${weatherTemp ?? '--'}°C · ${weatherConditionText || 'Clear'}`
      : 'Local Sky · Clear Baseline';

    const rationale =
      verdict === 'PROCEED'
        ? `Your ${lunar.name} (${lunar.illumination}%) sky state, ${weatherText}, and ${roomAtmosphere.label.toLowerCase()} show no friction. The sudden hesitation reads as ordinary pre-departure adrenaline, not an omen against going.`
        : verdict === 'SHIFT TIMING'
          ? `Under a ${lunar.name} (${lunar.illumination}%) with ${roomAtmosphere.label.toLowerCase()}, moving while hurried amplifies second-guessing. A brief buffer resets both your nervous system and the timing.`
          : `Strong internal hesitation paired with ${roomAtmosphere.label.toLowerCase()} is a cue to inspect facts rather than force speed. Pause briefly, verify the single thing nagging at you, then decide cleanly.`;

    setSeal({
      serial: `TH-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      verdict,
      headline: headlineMap[verdict],
      rationale: contextNote.trim() ? `"${contextNote.trim()}" — ${rationale}` : rationale,
      timingWindow: timingMap[verdict],
      groundingStep: groundingSteps[kind],
      lunarLabel: `${lunar.name} (${lunar.illumination}%)`,
      weatherLabel: weatherText,
      roomLabel: roomAtmosphere.label,
    });
    setSaved(false);
  };

  const handleSaveSeal = () => {
    if (!seal) return;
    saveVaultTicket({
      serial: seal.serial,
      chamber: 'threshold_check',
      badge: seal.verdict,
      title: seal.headline,
      verdict: seal.verdict,
      summary: seal.rationale,
      groundingStep: seal.groundingStep,
      metaLine: `${seal.lunarLabel} · ${seal.roomLabel}`,
    });
    onSaveReading({
      portal: 'threshold_check',
      title: `Threshold Seal (${seal.verdict}) · ${seal.headline}`,
      summary: seal.rationale,
      hint: seal.groundingStep,
    });
    setSaved(true);
  };

  const atmosphere = CHAMBER_ATMOSPHERE.threshold_check;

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
              Patron Chamber 03 · Before Leaving or Signing
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#F8F1E3] mt-0.5">
              {t(lang, {
                th: 'ตรวจลางก่อนออกเดินทางหรือเซ็นสัญญา',
                ja: '出発・契約前の節目チェック',
                ko: '출발 · 서명 전 문턱 징조 점검',
                zh: '啟程與簽約前的臨門徵兆檢核',
                vi: 'Kiểm Tra Điềm Lành Trước Khi Lên Đường & Ký Kết',
                hi: 'प्रस्थान व अनुबंध से पहले शकुन जाँच',
                es: 'Chequeo de Umbral y Viaje',
                en: 'Threshold & Travel Omen Check',
              })}
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#C8B9A6]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C9A25E]" />
            <span>Grounded seal · Zero audio upload</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Inputs + Local Context */}
        <div className="lg:col-span-7 rounded-2xl border border-[#C9A25E]/22 bg-[#14100D]/92 p-5 space-y-5">
          {/* Live Context Strip (Unboxed clean metadata) */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#CFC2B2] pb-3 border-b border-white/[0.08]">
            <span className="inline-flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-[#C9A25E]" />
              <span>{lunar.name} · {lunar.illumination}%</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <CloudSun className="w-3.5 h-3.5 text-[#C9A25E]" />
              <span>
                {weather
                  ? `${weather.city || 'Local'} ${weather.tempC ?? '--'}°C`
                  : 'Local sky synced'}
              </span>
            </span>
            {astro && (
              <>
                <span aria-hidden="true">·</span>
                <span>{astro.westernSign.name.en} · Path #{astro.lifePathNumber}</span>
              </>
            )}
          </div>

          {/* What are you stepping into? */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#EAD5A7]">1. What threshold are you about to cross?</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'trip', label: 'Trip / Flight' },
                  { id: 'lease', label: 'Lease / Contract' },
                  { id: 'meeting', label: 'Big Meeting' },
                  { id: 'move', label: 'Move / Keys' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={kind === item.id}
                  onClick={() => setKind(item.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors min-h-[40px] ${
                    kind === item.id
                      ? 'border-[#C9A25E]/70 bg-[#C9A25E]/18 text-[#FFF4DC]'
                      : 'border-white/[0.08] bg-white/[0.02] text-[#C8B9A6] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gut Feeling */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#EAD5A7]">2. How does the hesitation feel right now?</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'checking', label: 'Just double-checking' },
                  { id: 'mild_unease', label: 'Sudden uneasy feeling' },
                  { id: 'strong_pause', label: 'Strong pull to wait' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={feeling === f.id}
                  onClick={() => setFeeling(f.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors min-h-[40px] ${
                    feeling === f.id
                      ? 'border-[#C9A25E]/70 bg-[#C9A25E]/18 text-[#FFF4DC]'
                      : 'border-white/[0.08] bg-white/[0.02] text-[#C8B9A6] hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Note */}
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#EAD5A7]">3. Optional note (kept strictly local)</span>
            <input
              type="text"
              value={contextNote}
              onChange={(e) => setContextNote(e.target.value)}
              maxLength={120}
              placeholder="e.g., Signing 12-month apartment lease at 4:00 PM"
              className="w-full px-3 py-2.5 rounded-xl border border-white/12 bg-black/35 text-xs text-[#F5EFE6] placeholder:text-[#7E7266] focus:outline-none focus:border-[#C9A25E]/60"
            />
          </label>

          {/* Optional 3-Second Room Atmosphere Check */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-white/[0.08] bg-black/30">
            <div className="space-y-0.5">
              <div className="text-xs font-medium text-[#F5EFE6]">
                Quick Room-Atmosphere Check (Optional · 3 sec)
              </div>
              <div className="text-[11px] text-[#B5A796]">
                {roomCheckState === 'sampling'
                  ? 'Listening locally for ambient steadiness...'
                  : `Current reading: ${roomAtmosphere.label}`}
              </div>
            </div>
            <button
              type="button"
              disabled={roomCheckState === 'sampling'}
              onClick={() => void runLocalRoomCheck()}
              className="px-3.5 py-2 rounded-xl border border-[#C9A25E]/35 bg-[#C9A25E]/12 hover:bg-[#C9A25E]/22 disabled:opacity-50 text-[#F5E3BC] text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px]"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{roomCheckState === 'sampling' ? 'Sampling...' : 'Check Room Air'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={castThresholdSeal}
            className="w-full py-2.5 px-4 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] text-[#120F0C] text-xs font-bold inline-flex items-center justify-center gap-2 min-h-[42px]"
          >
            <Compass className="w-4 h-4" />
            <span>Issue Threshold Seal</span>
          </button>
        </div>

        {/* Right: Proceed / Pause / Shift Timing Seal */}
        <div className="lg:col-span-5 rounded-2xl border border-[#C9A25E]/25 bg-[#120E0B]/92 p-5 flex flex-col justify-between gap-4">
          {!seal ? (
            <div className="my-auto py-10 text-center space-y-2">
              <Compass className="w-8 h-8 text-[#C9A25E]/70 mx-auto" />
              <h2 className="font-display text-base font-semibold text-[#EAD5A7]">
                Ready for Your Threshold Seal
              </h2>
              <p className="text-xs text-[#A89A8B] max-w-xs mx-auto leading-relaxed">
                Receive a grounded Proceed, Shift Timing, or Pause verdict plus one practical step before you step out or sign.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#A89A8B]">
                <span>THRESHOLD SEAL</span>
                <span>{seal.serial}</span>
              </div>

              <div
                className={`rounded-xl p-4 border text-center space-y-1 ${
                  seal.verdict === 'PROCEED'
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                    : seal.verdict === 'SHIFT TIMING'
                      ? 'border-[#C9A25E]/55 bg-[#C9A25E]/15 text-[#FFF4DC]'
                      : 'border-rose-400/45 bg-rose-500/12 text-rose-100'
                }`}
              >
                <div className="text-[10.5px] font-mono-tabular tracking-[0.2em] uppercase opacity-80">
                  Verdict
                </div>
                <div className="font-display text-2xl font-semibold tracking-wide">
                  {seal.verdict}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-semibold text-[#F6EFE2]">
                  {seal.headline}
                </h3>
                <p className="text-xs text-[#CFC2B2] leading-relaxed">{seal.rationale}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/35 border border-white/[0.08] space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#EAD5A7]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Timing Guidance</span>
                </div>
                <p className="text-xs text-[#D8CBB9]">{seal.timingWindow}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#C9A25E]/[0.08] border border-[#C9A25E]/25 space-y-1.5">
                <div className="text-[11px] font-semibold text-[#EAD5A7]">
                  One Practical Grounding Step
                </div>
                <p className="text-xs text-[#F3ECE0] leading-relaxed">{seal.groundingStep}</p>
              </div>
            </div>
          )}

          {seal && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={handleSaveSeal}
                disabled={saved}
                className="px-3.5 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-70 text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[38px]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saved ? 'Sealed in Vault' : 'Save Seal to Vault'}</span>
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
