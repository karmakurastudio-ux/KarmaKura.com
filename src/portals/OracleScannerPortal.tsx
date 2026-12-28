import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Eye,
  Hand,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Language, SavedReading, UserProfile } from '../types';
import { computeDobAstrology } from '../lib/astrology';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import { saveVaultTicket } from '../lib/patronKeyStore';
import { KeepsakeGiftModal, KeepsakeTriggerButton } from '../components/KeepsakeGiftModal';
import { t } from '../lib/i18n';

interface OracleScannerPortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onOpenVault?: () => void;
}

type ScanMode = 'palm' | 'face' | 'iris';
type OpticsFilter = 'ir_phosphor' | 'amber_thermal' | 'silver_codex';
type MoodKey = 'clarity' | 'love' | 'career' | 'protection' | 'release';

interface DispensedTicket {
  serial: string;
  mode: ScanMode;
  mood: MoodKey;
  optics: OpticsFilter;
  stillnessScore: number;
  symmetryScore: number;
  luminanceIndex: number;
  headline: string;
  readingBody: string;
  groundingStep: string;
  luckyCipher: string;
  zodiacLine: string;
  issuedAt: string;
}

const MOOD_OPTIONS: Array<{ id: MoodKey; label: string }> = [
  { id: 'clarity', label: 'Clarity' },
  { id: 'love', label: 'Heart & Bond' },
  { id: 'career', label: 'Work & Money' },
  { id: 'protection', label: 'Protection' },
  { id: 'release', label: 'Letting Go' },
];

function playMechanicalShutterChime(enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Soft brass shutter click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(520, now);
    clickOsc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
    clickGain.gain.setValueAtTime(0.09, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    clickOsc.connect(clickGain).connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.06);

    // Warm brass ticket-dispense chime
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(587.33, now + 0.07);
    chimeOsc.frequency.setValueAtTime(880, now + 0.16);
    chimeGain.gain.setValueAtTime(0.001, now + 0.07);
    chimeGain.gain.linearRampToValueAtTime(0.06, now + 0.1);
    chimeGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
    chimeOsc.connect(chimeGain).connect(ctx.destination);
    chimeOsc.start(now + 0.07);
    chimeOsc.stop(now + 0.6);

    window.setTimeout(() => void ctx.close().catch(() => undefined), 750);
  } catch {
    // ignore audio restrictions
  }
}

function buildTicketReading(params: {
  mode: ScanMode;
  mood: MoodKey;
  optics: OpticsFilter;
  stillnessScore: number;
  symmetryScore: number;
  luminanceIndex: number;
  profile: UserProfile;
}): DispensedTicket {
  const { mode, mood, optics, stillnessScore, symmetryScore, luminanceIndex, profile } = params;
  const astro = computeDobAstrology(profile.dob);
  const seed =
    Math.round(stillnessScore * 7 + symmetryScore * 13 + luminanceIndex * 5) +
    (astro?.lifePathNumber || 7) * 11 +
    new Date().getDate();

  const headlines: Record<ScanMode, string[]> = {
    palm: [
      'A Quiet Fork Opens Ahead of the Old Ridge',
      'Steady Palm Lines Favor One Deliberate Turn',
      'The Heart Arc Signals Warm Return After Restraint',
    ],
    face: [
      'Calm Brow Geometry Marks an Unhurried Threshold',
      'Balanced Facial Meridian Holds Firm Under Pressure',
      'Luminous Cheekbone Axis Invites Candor Over Armor',
    ],
    iris: [
      'Clear Radial Ring Points Toward One Undivided Focus',
      'Deep Collarette Pattern Rewards Watching Before Acting',
      'Golden Aperture Alignment Confirms Quiet Readiness',
    ],
  };

  const moodFrames: Record<MoodKey, { body: string; step: string }> = {
    clarity: {
      body: 'Your optical reading shows a high-focus silhouette with very little scattered noise. The hesitation you feel is not a warning against moving—it is simply the mind waiting for one clean yes instead of three partial compromises.',
      step: 'Write down the single question you want answered in 10 words or fewer, then act on the first honest answer before dusk.',
    },
    love: {
      body: 'Warm balance across the central axis suggests openness tempered by cautious memory. Someone around you responds far better to calm consistency than to testing or silence.',
      step: 'Offer one clear, unguarded sentence today instead of waiting to see if the other person guesses your mood.',
    },
    career: {
      body: 'Sharp line definition favors methodical leverage over sudden leaps. A smaller, well-timed move this week protects both your energy and your bargaining position.',
      step: 'Lock one concrete deliverable or boundary on your calendar before accepting any new obligation.',
    },
    protection: {
      body: 'The outer ring holds steady even under low-light contrast. Keep your plans close for the next 48 hours and avoid oversharing unfinished intentions with anxious rooms.',
      step: 'Step back from one noisy conversation today and keep your next decision strictly between trusted eyes.',
    },
    release: {
      body: 'Your stillness lock settled quickly, showing readiness to put down an old loop that no longer earns its keep. Closure arrives when you stop re-auditing yesterday.',
      step: 'Archive or delete one lingering reminder tonight and mark the chapter formally closed.',
    },
  };

  const name = (profile.nickname || profile.name || 'Traveler').trim();
  const zodiacLine = astro
    ? `${astro.westernSign.name.en} · ${astro.asianZodiac.name.en} · Life Path #${astro.lifePathNumber}`
    : `${name} · Present Moment Alignment`;

  const cipherDigits = [
    String(((seed + 11) % 89) + 10),
    String(((seed * 3 + 7) % 89) + 10),
    String(((seed * 5 + 19) % 89) + 10),
  ].join(' · ');

  const modeLead =
    mode === 'palm'
      ? 'Palm Meridian Scan'
      : mode === 'face'
        ? 'Vitruvian Face Aura'
        : 'Iris Aperture Ring';

  const frame = moodFrames[mood];
  const headlineList = headlines[mode];
  const headline = headlineList[seed % headlineList.length];

  return {
    serial: `OS-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    mode,
    mood,
    optics,
    stillnessScore,
    symmetryScore,
    luminanceIndex,
    headline,
    readingBody: `${modeLead} for ${name}: ${frame.body}`,
    groundingStep: frame.step,
    luckyCipher: cipherDigits,
    zodiacLine,
    issuedAt: new Date().toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

export const OracleScannerPortal: React.FC<OracleScannerPortalProps> = ({
  lang,
  profile,
  onSaveReading,
  onOpenVault,
}) => {
  const [scanMode, setScanMode] = useState<ScanMode>('palm');
  const [opticsFilter, setOpticsFilter] = useState<OpticsFilter>('ir_phosphor');
  const [mood, setMood] = useState<MoodKey>('clarity');
  const [zoomTarget, setZoomTarget] = useState<number>(1.35);
  const [autoLockEnabled, setAutoLockEnabled] = useState<boolean>(true);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [stillnessPct, setStillnessPct] = useState<number>(0);
  const [lockedSnapshotUrl, setLockedSnapshotUrl] = useState<string | null>(null);
  const [ticket, setTicket] = useState<DispensedTicket | null>(null);
  const [savedToVault, setSavedToVault] = useState<boolean>(false);
  const [keepsakeOpen, setKeepsakeOpen] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevLumaRef = useRef<Uint8ClampedArray | null>(null);
  const smoothZoomRef = useRef<number>(1.35);
  const zoomTargetRef = useRef<number>(1.35);
  const stillnessRef = useRef<number>(0);
  const lockTriggeredRef = useRef<boolean>(false);
  const uploadedImgRef = useRef<HTMLImageElement | null>(null);
  const metricsRef = useRef<{ symmetry: number; luminance: number }>({
    symmetry: 86,
    luminance: 62,
  });

  useEffect(() => {
    zoomTargetRef.current = zoomTarget;
  }, [zoomTarget]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
    };
  }, [stopCamera, uploadedPhotoUrl]);

  const dispenseTicketNow = useCallback(
    (stillnessScoreOverride?: number) => {
      const canvas = canvasRef.current;
      let snapUrl: string | null = null;
      if (canvas) {
        try {
          snapUrl = canvas.toDataURL('image/jpeg', 0.86);
        } catch {
          snapUrl = null;
        }
      }
      playMechanicalShutterChime(profile.soundFx !== false);
      const nextTicket = buildTicketReading({
        mode: scanMode,
        mood,
        optics: opticsFilter,
        stillnessScore: Math.round(stillnessScoreOverride ?? Math.max(82, stillnessRef.current || 91)),
        symmetryScore: metricsRef.current.symmetry,
        luminanceIndex: metricsRef.current.luminance,
        profile,
      });
      setLockedSnapshotUrl(snapUrl);
      setTicket(nextTicket);
      setSavedToVault(false);
    },
    [mood, opticsFilter, profile, scanMode]
  );

  const handleStartCamera = async () => {
    setCameraError(null);
    setTicket(null);
    setLockedSnapshotUrl(null);
    setUploadedPhotoUrl(null);
    uploadedImgRef.current = null;
    stillnessRef.current = 0;
    lockTriggeredRef.current = false;
    setStillnessPct(0);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is unavailable in this browser. Upload a local photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('Camera permission was not granted. You can upload a local photo instead—nothing ever leaves your device.');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    setCameraError(null);
    setTicket(null);
    setLockedSnapshotUrl(null);
    stillnessRef.current = 100;
    setStillnessPct(100);

    const url = URL.createObjectURL(file);
    if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
    setUploadedPhotoUrl(url);

    const img = new Image();
    img.onload = () => {
      uploadedImgRef.current = img;
    };
    img.src = url;
  };

  // Real-time local optics renderer (IR / Thermal / Silver Codex + Smooth Super-Zoom + Stillness Auto-Lock)
  useEffect(() => {
    if (!cameraActive && !uploadedPhotoUrl) return;
    let rafId = 0;

    if (!sampleCanvasRef.current) {
      const sc = document.createElement('canvas');
      sc.width = 64;
      sc.height = 48;
      sampleCanvasRef.current = sc;
    }

    const renderFrame = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      const source: HTMLVideoElement | HTMLImageElement | null = cameraActive
        ? videoRef.current
        : uploadedImgRef.current;

      if (canvas && ctx && source) {
        const srcW =
          source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
        const srcH =
          source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;

        if (srcW > 0 && srcH > 0) {
          // Smooth super-zoom interpolation
          smoothZoomRef.current += (zoomTargetRef.current - smoothZoomRef.current) * 0.12;
          const z = Math.max(1, Math.min(4, smoothZoomRef.current));

          const cropW = srcW / z;
          const cropH = srcH / z;
          const sx = (srcW - cropW) / 2;
          const sy = (srcH - cropH) / 2;

          ctx.save();
          if (cameraActive) {
            // Mirror front camera naturally
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(source, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
          ctx.restore();

          // Apply local pixel LUT (IR Phosphor / Amber Thermal / Silver Codex)
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          let sumLuma = 0;
          let leftSum = 0;
          let rightSum = 0;
          const halfW = canvas.width >> 1;

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const luma = 0.299 * r + 0.587 * g + 0.114 * b;
            sumLuma += luma;
            const px = (i >> 2) % canvas.width;
            if (px < halfW) leftSum += luma;
            else rightSum += luma;

            const boosted = Math.min(255, Math.max(0, (luma - 128) * 1.24 + 132));
            if (opticsFilter === 'ir_phosphor') {
              data[i] = boosted * 0.24;
              data[i + 1] = Math.min(255, boosted * 1.06 + 10);
              data[i + 2] = boosted * 0.52;
            } else if (opticsFilter === 'amber_thermal') {
              data[i] = Math.min(255, boosted * 1.15 + 12);
              data[i + 1] = boosted * 0.78;
              data[i + 2] = boosted * 0.34;
            } else {
              // Silver Codex
              data[i] = Math.min(255, boosted * 0.96);
              data[i + 1] = Math.min(255, boosted * 0.93);
              data[i + 2] = Math.min(255, boosted * 0.86);
            }
          }
          ctx.putImageData(imgData, 0, 0);

          const pxCount = canvas.width * canvas.height;
          const avgLuma = Math.round((sumLuma / pxCount / 255) * 100);
          const symRatio =
            1 - Math.min(0.45, Math.abs(leftSum - rightSum) / Math.max(1, leftSum + rightSum));
          metricsRef.current = {
            symmetry: Math.round(68 + symRatio * 30),
            luminance: Math.max(18, Math.min(96, avgLuma)),
          };

          // Subtle horizontal scanlines + optical vignette
          ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
          for (let y = 0; y < canvas.height; y += 4) {
            ctx.fillRect(0, y, canvas.width, 1);
          }
          const vig = ctx.createRadialGradient(
            canvas.width / 2,
            canvas.height / 2,
            canvas.height * 0.22,
            canvas.width / 2,
            canvas.height / 2,
            canvas.width * 0.62
          );
          vig.addColorStop(0, 'rgba(0,0,0,0)');
          vig.addColorStop(1, 'rgba(5,4,3,0.72)');
          ctx.fillStyle = vig;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Mode-specific Renaissance optical reticle
          const cx = canvas.width / 2;
          const cy = canvas.height / 2;
          const strokeGold =
            opticsFilter === 'ir_phosphor'
              ? 'rgba(134, 239, 172, 0.78)'
              : 'rgba(201, 162, 94, 0.82)';

          ctx.strokeStyle = strokeGold;
          ctx.lineWidth = 1.25;

          if (scanMode === 'iris') {
            ctx.beginPath();
            ctx.arc(cx, cy, 78, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.setLineDash([4, 4]);
            ctx.arc(cx, cy, 42, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            for (let a = 0; a < 12; a++) {
              const rad = (a * Math.PI) / 6;
              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(rad) * 46, cy + Math.sin(rad) * 46);
              ctx.lineTo(cx + Math.cos(rad) * 84, cy + Math.sin(rad) * 84);
              ctx.stroke();
            }
          } else if (scanMode === 'face') {
            ctx.beginPath();
            ctx.ellipse(cx, cy, 74, 98, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx, cy - 108);
            ctx.lineTo(cx, cy + 108);
            ctx.moveTo(cx - 82, cy - 14);
            ctx.lineTo(cx + 82, cy - 14);
            ctx.stroke();
          } else {
            // Palm meridian guide
            ctx.beginPath();
            ctx.roundRect(cx - 82, cy - 98, 164, 196, 26);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx - 52, cy - 18);
            ctx.quadraticCurveTo(cx, cy - 36, cx + 52, cy - 12);
            ctx.moveTo(cx - 48, cy + 12);
            ctx.quadraticCurveTo(cx + 6, cy + 2, cx + 48, cy + 28);
            ctx.stroke();
          }

          // Stillness auto-lock ring progress (live camera only)
          if (cameraActive && autoLockEnabled && !lockTriggeredRef.current) {
            const sc = sampleCanvasRef.current;
            const sctx = sc?.getContext('2d', { willReadFrequently: true });
            if (sc && sctx) {
              sctx.drawImage(canvas, 0, 0, sc.width, sc.height);
              const sample = sctx.getImageData(0, 0, sc.width, sc.height).data;
              const prev = prevLumaRef.current;
              if (prev && prev.length === sample.length) {
                let diff = 0;
                for (let i = 0; i < sample.length; i += 4) {
                  diff += Math.abs(sample[i + 1] - prev[i + 1]);
                }
                const avgDiff = diff / (sc.width * sc.height);
                if (avgDiff < 10.5) {
                  stillnessRef.current = Math.min(100, stillnessRef.current + 1.85);
                } else {
                  stillnessRef.current = Math.max(0, stillnessRef.current - 3.6);
                }
                const pct = Math.round(stillnessRef.current);
                setStillnessPct(pct);

                // Draw outer stillness progress arc
                ctx.beginPath();
                ctx.strokeStyle = strokeGold;
                ctx.lineWidth = 3;
                ctx.arc(
                  cx,
                  cy,
                  112,
                  -Math.PI / 2,
                  -Math.PI / 2 + (Math.PI * 2 * stillnessRef.current) / 100
                );
                ctx.stroke();

                if (stillnessRef.current >= 100) {
                  lockTriggeredRef.current = true;
                  dispenseTicketNow(98);
                }
              }
              prevLumaRef.current = new Uint8ClampedArray(sample);
            }
          }
        }
      }

      if (cameraActive) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoLockEnabled, cameraActive, dispenseTicketNow, opticsFilter, scanMode, uploadedPhotoUrl]);

  const handleSaveTicket = () => {
    if (!ticket) return;
    saveVaultTicket({
      serial: ticket.serial,
      chamber: 'oracle_scanner',
      badge: `${ticket.mode.toUpperCase()} · ${ticket.mood.toUpperCase()}`,
      title: ticket.headline,
      verdict: `Cipher ${ticket.luckyCipher}`,
      summary: ticket.readingBody,
      groundingStep: ticket.groundingStep,
      metaLine: `${ticket.zodiacLine} · Stillness ${ticket.stillnessScore}%`,
    });
    onSaveReading({
      portal: 'oracle_scanner',
      title: `Oracle Scanner (${ticket.mode}) · ${ticket.headline}`,
      summary: ticket.readingBody,
      hint: ticket.groundingStep,
      numbers: ticket.luckyCipher.split(' · '),
    });
    setSavedToVault(true);
  };

  const atmosphere = CHAMBER_ATMOSPHERE.oracle_scanner;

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
              Patron Chamber 01 · Local Fortune-Machine Optics
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#F8F1E3] mt-0.5">
              {t(lang, {
                th: 'เครื่องสแกนพยากรณ์ (ฝ่ามือ ใบหน้า และม่านตา)',
                ja: 'オラクル・スキャナー（手相・人相・虹彩）',
                ko: '오라클 스캐너 (손금 · 관상 · 홍채)',
                zh: '神諭光學儀（手相・面相・虹膜）',
                vi: 'Máy Quét Tiên Tri (Chỉ Tay · Diện Tướng · Mống Mắt)',
                hi: 'ओरेकल स्कैनर (हस्तरेखा · मुख · आइरिस)',
                es: 'Escáner Oracular (Palma, Rostro e Iris)',
                en: 'The Oracle Scanner',
              })}
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#C8B9A6]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C9A25E]" />
            <span>100% local camera · Zero raw uploads</span>
          </div>
        </div>
      </div>

      {/* Mode & Mood Controls */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#14100D]/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/[0.08]">
            {(
              [
                { id: 'palm', label: 'Palm', icon: <Hand className="w-3.5 h-3.5" /> },
                { id: 'face', label: 'Face', icon: <ScanFace className="w-3.5 h-3.5" /> },
                { id: 'iris', label: 'Iris', icon: <Eye className="w-3.5 h-3.5" /> },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={scanMode === item.id}
                onClick={() => {
                  setScanMode(item.id);
                  setTicket(null);
                  lockTriggeredRef.current = false;
                  stillnessRef.current = 0;
                  setStillnessPct(0);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors min-h-[34px] ${
                  scanMode === item.id
                    ? 'bg-[#C9A25E] text-[#120F0C] font-semibold'
                    : 'text-[#CFC2B2] hover:text-[#F8F1E3]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mood === m.id}
                onClick={() => setMood(m.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors min-h-[34px] ${
                  mood === m.id
                    ? 'bg-[#C9A25E]/20 text-[#F5E3BC] border border-[#C9A25E]/50'
                    : 'text-[#B5A796] border border-white/[0.07] hover:text-[#F5E3BC]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Optical Machine + Printed Ticket Dispenser */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Optical Chamber */}
        <div className="lg:col-span-7 rounded-2xl border border-[#C9A25E]/25 bg-[#110D0A]/95 p-4 sm:p-5 flex flex-col gap-4">
          <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#080706] border border-[#C9A25E]/20 flex items-center justify-center">
            <video ref={videoRef} playsInline muted className="hidden" />
            <canvas
              ref={canvasRef}
              width={640}
              height={480}
              className={`w-full h-full object-cover ${
                cameraActive || uploadedPhotoUrl ? 'block' : 'hidden'
              }`}
            />

            {!cameraActive && !uploadedPhotoUrl && (
              <div className="p-6 text-center space-y-3 max-w-sm">
                <div className="w-12 h-12 mx-auto rounded-full border border-[#C9A25E]/40 bg-[#C9A25E]/10 flex items-center justify-center text-[#EAD5A7]">
                  <Camera className="w-5 h-5" />
                </div>
                <div className="font-display text-base font-semibold text-[#F6EFE2]">
                  Opt-In Local Fortune Lens
                </div>
                <p className="text-xs text-[#B9AC9C] leading-relaxed">
                  Align your {scanMode} inside the brass reticle. Hold steady to trigger auto-lock, or upload a local photo—all optics run directly in your browser.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleStartCamera()}
                    className="px-4 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Enable Front Camera</span>
                  </button>
                  <label className="px-3.5 py-2 rounded-xl border border-[#C9A25E]/35 bg-white/[0.04] hover:bg-white/[0.08] text-[#F5E3BC] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[40px]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => dispenseTicketNow(92)}
                  className="text-[11px] text-[#C9A25E] hover:underline pt-1"
                >
                  Or dispense a camera-free profile reading ticket
                </button>
              </div>
            )}

            {/* Top Optical Telemetry Overlay */}
            {(cameraActive || uploadedPhotoUrl) && (
              <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[#EAD5A7] pointer-events-none">
                <span className="px-2 py-0.5 rounded bg-black/65 border border-white/10">
                  {opticsFilter === 'ir_phosphor'
                    ? 'IR NIGHT-VISION'
                    : opticsFilter === 'amber_thermal'
                      ? 'AMBER THERMAL'
                      : 'SILVER CODEX'}{' '}
                  · {zoomTarget.toFixed(1)}x
                </span>
                {cameraActive && autoLockEnabled && (
                  <span className="px-2 py-0.5 rounded bg-black/65 border border-white/10">
                    {stillnessPct >= 100
                      ? 'LOCKED'
                      : `HOLD STILL ${stillnessPct}%`}
                  </span>
                )}
              </div>
            )}
          </div>

          {cameraError && (
            <p className="text-xs text-amber-300">{cameraError}</p>
          )}

          {/* Optics Controls: IR Filter, Smooth Super-Zoom, Auto-Lock & Shutter */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-black/40 border border-white/[0.08]">
                {(
                  [
                    { id: 'ir_phosphor', label: 'Night-Vision IR' },
                    { id: 'amber_thermal', label: 'Amber IR' },
                    { id: 'silver_codex', label: 'Silver Codex' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={opticsFilter === f.id}
                    onClick={() => setOpticsFilter(f.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                      opticsFilter === f.id
                        ? 'bg-[#C9A25E]/25 text-[#F6EFE2]'
                        : 'text-[#A89A8B] hover:text-[#F6EFE2]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#CFC2B2] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoLockEnabled}
                  onChange={(e) => {
                    setAutoLockEnabled(e.target.checked);
                    lockTriggeredRef.current = false;
                    stillnessRef.current = 0;
                    setStillnessPct(0);
                  }}
                  className="accent-[#C9A25E]"
                />
                <span>Auto-lock when still</span>
              </label>
            </div>

            {/* Smooth Super-Zoom Slider */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoomTarget((z) => Math.max(1, Number((z - 0.3).toFixed(2))))}
                className="p-2 rounded-lg border border-white/10 text-[#D6C9B8] hover:text-white min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-[#B5A796]">
                  <span>Super-Zoom Optics</span>
                  <span className="font-mono-tabular text-[#EAD5A7]">{zoomTarget.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.1}
                  value={zoomTarget}
                  onChange={(e) => setZoomTarget(Number(e.target.value))}
                  aria-label="Optical super-zoom"
                  className="w-full accent-[#C9A25E]"
                />
              </div>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoomTarget((z) => Math.min(4, Number((z + 0.3).toFixed(2))))}
                className="p-2 rounded-lg border border-white/10 text-[#D6C9B8] hover:text-white min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Action Row */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  lockTriggeredRef.current = true;
                  dispenseTicketNow();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Capture & Dispense Ticket</span>
              </button>
              {cameraActive ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-3.5 py-2.5 rounded-xl border border-white/15 text-[#D8CBB9] hover:text-white text-xs font-medium min-h-[40px]"
                >
                  Pause Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleStartCamera()}
                  className="px-3.5 py-2.5 rounded-xl border border-white/15 text-[#D8CBB9] hover:text-white text-xs font-medium min-h-[40px]"
                >
                  Start Camera
                </button>
              )}
              <label className="px-3.5 py-2.5 rounded-xl border border-white/15 text-[#D8CBB9] hover:text-white text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 min-h-[40px]">
                <Upload className="w-3.5 h-3.5" />
                <span>Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Printed-Style Keepsake Ticket Dispenser */}
        <div className="lg:col-span-5 rounded-2xl border border-[#C9A25E]/25 bg-[#14100D]/92 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#C9A25E]">
              <span className="font-medium">Printed Ticket Slot</span>
              <span className="font-mono-tabular text-[11px] text-[#A89A8B]">
                {ticket ? ticket.serial : 'READY'}
              </span>
            </div>

            {/* Brass Slot Visual */}
            <div
              aria-hidden="true"
              className="h-2.5 rounded-full bg-gradient-to-b from-[#070504] to-[#231B13] border border-[#C9A25E]/35 shadow-inner"
            />

            {!ticket ? (
              <div className="py-10 text-center space-y-2 border border-dashed border-[#C9A25E]/20 rounded-xl px-4">
                <p className="font-display text-sm text-[#EAD5A7]">
                  Awaiting Optical Lock
                </p>
                <p className="text-xs text-[#A99B8C] leading-relaxed">
                  Hold still inside the reticle or tap Capture & Dispense Ticket to print your keepsake fortune slip.
                </p>
              </div>
            ) : (
              <article className="rounded-xl bg-[#F4ECE0] text-[#1A1512] p-4 sm:p-5 shadow-[0_18px_40px_rgba(0,0,0,0.65)] border border-[#C9A25E]/60 space-y-3">
                <div className="flex items-center justify-between border-b border-dashed border-[#1A1512]/25 pb-2 text-[10.5px] font-mono-tabular uppercase tracking-wider text-[#5A4B3B]">
                  <span>KARMAKURA · {ticket.mode}</span>
                  <span>{ticket.serial}</span>
                </div>

                {lockedSnapshotUrl && (
                  <div className="rounded-lg overflow-hidden border border-[#1A1512]/20 bg-[#120F0C]">
                    <img
                      src={lockedSnapshotUrl}
                      alt="Local optical capture preview (never uploaded)"
                      className="w-full h-28 object-cover opacity-90"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <div className="text-[11px] text-[#6B5A48]">{ticket.zodiacLine}</div>
                  <h3 className="font-display text-lg font-semibold leading-snug text-[#16110D]">
                    {ticket.headline}
                  </h3>
                </div>

                <p className="text-xs leading-relaxed text-[#2C241D]">{ticket.readingBody}</p>

                <div className="pt-2 border-t border-dashed border-[#1A1512]/20 space-y-1">
                  <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#6E5940]">
                    Practical Step
                  </div>
                  <p className="text-xs text-[#221B15] leading-relaxed">{ticket.groundingStep}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#1A1512]/25 text-[11px] font-mono-tabular text-[#534332]">
                  <span>Cipher: {ticket.luckyCipher}</span>
                  <span>
                    Stillness {ticket.stillnessScore}% · {ticket.issuedAt}
                  </span>
                </div>
              </article>
            )}
          </div>

          {ticket && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={handleSaveTicket}
                disabled={savedToVault}
                className="px-3.5 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-70 text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[38px]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savedToVault ? 'Saved in Vault' : 'Save Ticket to Vault'}</span>
              </button>
              <KeepsakeTriggerButton lang={lang} onClick={() => setKeepsakeOpen(true)} />
              <button
                type="button"
                onClick={() => {
                  setTicket(null);
                  setLockedSnapshotUrl(null);
                  lockTriggeredRef.current = false;
                  stillnessRef.current = 0;
                  setStillnessPct(0);
                }}
                className="p-2 rounded-xl border border-white/12 text-[#C8B9A6] hover:text-white min-h-[38px] min-w-[38px] inline-flex items-center justify-center"
                aria-label="New scan"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              {savedToVault && onOpenVault && (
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

      {ticket && (
        <KeepsakeGiftModal
          open={keepsakeOpen}
          onClose={() => setKeepsakeOpen(false)}
          lang={lang}
          profile={profile}
          payload={{
            chamber: 'oracle_scanner',
            chamberLabel: 'The Oracle Scanner',
            readingTitle: ticket.headline,
            excerpt: `${ticket.readingBody} ${ticket.groundingStep}`,
            symbolLine: `${ticket.zodiacLine} · Cipher ${ticket.luckyCipher}`,
          }}
        />
      )}
    </div>
  );
};
