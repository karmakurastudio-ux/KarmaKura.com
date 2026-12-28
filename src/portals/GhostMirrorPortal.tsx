import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Mic,
  MicOff,
  Radio,
  Send,
  ShieldCheck,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, SavedReading, UserProfile } from '../types';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import { saveVaultTicket } from '../lib/patronKeyStore';
import { computeDobAstrology } from '../lib/astrology';
import { t } from '../lib/i18n';

interface GhostMirrorPortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onOpenVault?: () => void;
}

type FolkloreMood = 'gothic' | 'japanese' | 'thai';

interface AnomalyBox {
  id: string;
  col: number;
  row: number;
  intensity: number;
  ttl: number;
}

interface MirrorExchange {
  id: string;
  prompt: string;
  reply: string;
  mood: FolkloreMood;
  time: string;
}

const FOLKLORE_CONFIG: Record<
  FolkloreMood,
  {
    label: string;
    subtitle: string;
    tint: [number, number, number];
    voiceRate: number;
    voicePitch: number;
    replies: string[];
  }
> = {
  gothic: {
    label: 'Gothic Seance',
    subtitle: 'Cold moonlight silver · Victorian parlor glass',
    tint: [172, 198, 224],
    voiceRate: 0.86,
    voicePitch: 0.78,
    replies: [
      'The silvered glass remembers footsteps before they cross the sill. Ask again when the candle ceases to lean.',
      'A draft stirred behind your left shoulder, yet the room intends no harm—only an unfinished promise.',
      'Cold air gathers around old habits, not around you. Name what you are ready to leave behind the glass.',
      'The mirror keeps two reflections: the one hurried by noise, and the quieter witness waiting beneath it.',
    ],
  },
  japanese: {
    label: 'Japanese Kagami',
    subtitle: 'Shoji mist · Moonlit shrine mirror folklore',
    tint: [212, 206, 226],
    voiceRate: 0.84,
    voicePitch: 0.9,
    replies: [
      'In the still kagami, shadows are only ink on wet paper. Bow once to the uncertainty and it loses its weight.',
      'A quiet tsukumogami lingers near the doorway—not an omen of loss, merely a sign to tidy one overlooked corner.',
      'Between the cedar beam and the moonlight, the air settles. What you heard was the house exhaling with you.',
      'Do not chase every shimmer in the corridor; the true reflection appears only when the breath slows.',
    ],
  },
  thai: {
    label: 'Thai Spirit Lamp',
    subtitle: 'Temple incense gloom · Chao Thi twilight folklore',
    tint: [188, 214, 196],
    voiceRate: 0.88,
    voicePitch: 0.82,
    replies: [
      'Beneath the temple eaves, the evening air shifts when guardians pass. Offer calm respect and your threshold remains clear.',
      'The flickering shadow beside the frame carries no ill intent—light a quiet thought of gratitude and let the room soften.',
      'Old house spirits notice restless minds first. Sit softly for three breaths and the heavy feeling will lift on its own.',
      'Nothing stands in your path tonight. Keep your speech gentle and close the door with a steady heart.',
    ],
  },
};

interface BrowserSpeechRec {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string }; isFinal?: boolean }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const GhostMirrorPortal: React.FC<GhostMirrorPortalProps> = ({
  lang,
  profile,
  onSaveReading,
  onOpenVault,
}) => {
  const [folklore, setFolklore] = useState<FolkloreMood>('gothic');
  const [cameraOn, setCameraOn] = useState<boolean>(false);
  const [micOn, setMicOn] = useState<boolean>(false);
  const [stereoMode, setStereoMode] = useState<'stereo' | 'mono' | 'off'>('off');
  const [speechListening, setSpeechListening] = useState<boolean>(false);
  const [voiceReplyOn, setVoiceReplyOn] = useState<boolean>(true);
  const [whisperInput, setWhisperInput] = useState<string>('');
  const [lastMirrorReply, setLastMirrorReply] = useState<string>(
    'The glass is dark and still. Speak softly or tap Awaken Mirror when you are ready.'
  );
  const [exchanges, setExchanges] = useState<MirrorExchange[]>([]);
  const [roomDb, setRoomDb] = useState<number>(-48);
  const [leftLevel, setLeftLevel] = useState<number>(0);
  const [rightLevel, setRightLevel] = useState<number>(0);
  const [anomalyCount, setAnomalyCount] = useState<number>(0);
  const [hardwareNote, setHardwareNote] = useState<string | null>(null);
  const [savedLog, setSavedLog] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<BrowserSpeechRec | null>(null);
  const prevGridRef = useRef<Float32Array | null>(null);
  const anomaliesRef = useRef<AnomalyBox[]>([]);
  const ghostBufferRef = useRef<HTMLCanvasElement | null>(null);
  const folkloreRef = useRef<FolkloreMood>(folklore);

  useEffect(() => {
    folkloreRef.current = folklore;
  }, [folklore]);

  const stopHardware = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setCameraOn(false);
    setMicOn(false);
    setStereoMode('off');
    setSpeechListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopHardware();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopHardware]);

  const speakMirrorReply = useCallback(
    (text: string, activeMood: FolkloreMood) => {
      if (!voiceReplyOn || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const cfg = FOLKLORE_CONFIG[activeMood];
        utter.rate = cfg.voiceRate;
        utter.pitch = cfg.voicePitch;
        utter.volume = 0.85;
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore speech synthesis restrictions
      }
    },
    [voiceReplyOn]
  );

  const handleMirrorReply = useCallback(
    (spokenText: string) => {
      const cleaned = spokenText.trim();
      if (!cleaned) return;
      const activeMood = folkloreRef.current;
      const cfg = FOLKLORE_CONFIG[activeMood];
      const astro = computeDobAstrology(profile.dob);
      const hash = Array.from(cleaned).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const baseReply = cfg.replies[(hash + anomaliesRef.current.length) % cfg.replies.length];
      const signNote = astro ? ` (${astro.westernSign.name.en} reflection)` : '';
      const fullReply = `${baseReply}${anomaliesRef.current.length > 0 ? ' A faint motion square flickered behind you as you spoke.' : ''}${signNote}`;

      setLastMirrorReply(fullReply);
      setExchanges((prev) => [
        {
          id: `gm_${Date.now()}`,
          prompt: cleaned,
          reply: fullReply,
          mood: activeMood,
          time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.slice(0, 11),
      ]);
      setSavedLog(false);
      speakMirrorReply(fullReply, activeMood);
    },
    [profile.dob, speakMirrorReply]
  );

  const startSpeechRecognition = useCallback(() => {
    if (typeof window === 'undefined') return;
    const SR =
      (window as unknown as { SpeechRecognition?: new () => BrowserSpeechRec }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => BrowserSpeechRec }).webkitSpeechRecognition;
    if (!SR) return;
    try {
      const rec = new SR();
      rec.lang = lang === 'en' ? 'en-US' : lang;
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        const lastIdx = ev.results.length - 1;
        const transcript = ev.results[lastIdx]?.[0]?.transcript || '';
        if (transcript.trim()) {
          handleMirrorReply(transcript);
        }
      };
      rec.onerror = () => setSpeechListening(false);
      rec.onend = () => setSpeechListening(false);
      rec.start();
      recognitionRef.current = rec;
      setSpeechListening(true);
    } catch {
      setSpeechListening(false);
    }
  }, [handleMirrorReply, lang]);

  const awakenMirror = async (withAudio: boolean) => {
    stopHardware();
    setHardwareNote(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setHardwareNote('Camera/mic hardware unavailable. Running local atmospheric mirror simulation.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: withAudio
          ? {
              channelCount: { ideal: 2 },
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
            }
          : false,
      });
      streamRef.current = stream;

      const vTracks = stream.getVideoTracks();
      if (vTracks.length > 0 && videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraOn(true);
      }

      const aTracks = stream.getAudioTracks();
      if (withAudio && aTracks.length > 0) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const settings = aTracks[0].getSettings?.();
        const chCount = Math.max(1, settings?.channelCount || src.channelCount || 1);

        const splitter = ctx.createChannelSplitter(2);
        const leftAnalyser = ctx.createAnalyser();
        const rightAnalyser = ctx.createAnalyser();
        leftAnalyser.fftSize = 256;
        rightAnalyser.fftSize = 256;
        src.connect(splitter);
        splitter.connect(leftAnalyser, 0);
        splitter.connect(rightAnalyser, chCount >= 2 ? 1 : 0);

        setMicOn(true);
        setStereoMode(chCount >= 2 ? 'stereo' : 'mono');

        const leftBuf = new Uint8Array(leftAnalyser.fftSize);
        const rightBuf = new Uint8Array(rightAnalyser.fftSize);

        const pollAudio = () => {
          if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
          leftAnalyser.getByteTimeDomainData(leftBuf);
          rightAnalyser.getByteTimeDomainData(rightBuf);

          let sumL = 0;
          let sumR = 0;
          let diffLR = 0;
          for (let i = 0; i < leftBuf.length; i++) {
            const vl = (leftBuf[i] - 128) / 128;
            const vr = (rightBuf[i] - 128) / 128;
            sumL += vl * vl;
            sumR += vr * vr;
            diffLR += Math.abs(vl - vr);
          }
          const rmsL = Math.sqrt(sumL / leftBuf.length);
          const rmsR = Math.sqrt(sumR / rightBuf.length);
          const rmsAvg = (rmsL + rmsR) / 2;
          const db = Math.max(-64, Math.min(-4, Math.round(20 * Math.log10(Math.max(0.0006, rmsAvg)))));

          setRoomDb(db);
          setLeftLevel(Math.min(100, Math.round(rmsL * 320)));
          setRightLevel(Math.min(100, Math.round(rmsR * 320)));
          if (chCount >= 2 && diffLR > 0.001) {
            setStereoMode('stereo');
          }
          window.requestAnimationFrame(pollAudio);
        };
        window.requestAnimationFrame(pollAudio);
        startSpeechRecognition();
      }
    } catch {
      setHardwareNote('Camera or microphone permission was skipped. You can still whisper below using the local mirror glass.');
    }
  };

  // Real-time local Silhouette Reflection + Laser-Blue Anomaly Radar Squares
  useEffect(() => {
    let rafId = 0;
    const COLS = 10;
    const ROWS = 7;

    if (!ghostBufferRef.current) {
      const gb = document.createElement('canvas');
      gb.width = 640;
      gb.height = 480;
      ghostBufferRef.current = gb;
    }

    const drawLoop = (nowMs: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      if (!canvas || !ctx) {
        rafId = window.requestAnimationFrame(drawLoop);
        return;
      }

      const cfg = FOLKLORE_CONFIG[folkloreRef.current];
      const [tr, tg, tb] = cfg.tint;

      if (cameraOn && videoRef.current && videoRef.current.videoWidth > 0) {
        const gb = ghostBufferRef.current!;
        const gctx = gb.getContext('2d', { willReadFrequently: true })!;

        // Mirror camera frame into ghost buffer
        gctx.save();
        gctx.translate(gb.width, 0);
        gctx.scale(-1, 1);
        gctx.drawImage(videoRef.current, 0, 0, gb.width, gb.height);
        gctx.restore();

        const frame = gctx.getImageData(0, 0, gb.width, gb.height);
        const px = frame.data;

        // Compute cell average luma for laser-blue anomaly radar
        const cellW = gb.width / COLS;
        const cellH = gb.height / ROWS;
        const nextGrid = new Float32Array(COLS * ROWS);

        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            let sum = 0;
            let count = 0;
            const startY = Math.floor(r * cellH);
            const startX = Math.floor(c * cellW);
            for (let y = startY; y < startY + cellH; y += 6) {
              for (let x = startX; x < startX + cellW; x += 6) {
                const idx = (y * gb.width + x) * 4;
                sum += 0.299 * px[idx] + 0.587 * px[idx + 1] + 0.114 * px[idx + 2];
                count++;
              }
            }
            nextGrid[r * COLS + c] = sum / Math.max(1, count);
          }
        }

        // Compare against previous grid to pin background movement / shadows
        if (prevGridRef.current) {
          const prev = prevGridRef.current;
          const decayed = anomaliesRef.current
            .map((a) => ({ ...a, ttl: a.ttl - 1 }))
            .filter((a) => a.ttl > 0);

          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              // Favor background periphery & upper shadow zones
              const isCenterSilhouette = c >= 3 && c <= 6 && r >= 2 && r <= 6;
              const delta = Math.abs(nextGrid[r * COLS + c] - prev[r * COLS + c]);
              const threshold = isCenterSilhouette ? 22 : 11.5;
              if (delta > threshold) {
                const id = `${c}_${r}`;
                const existingIdx = decayed.findIndex((a) => a.id === id);
                if (existingIdx >= 0) {
                  decayed[existingIdx] = {
                    ...decayed[existingIdx],
                    intensity: Math.round(delta),
                    ttl: 28,
                  };
                } else if (decayed.length < 5) {
                  decayed.push({
                    id,
                    col: c,
                    row: r,
                    intensity: Math.round(delta),
                    ttl: 28,
                  });
                }
              }
            }
          }
          anomaliesRef.current = decayed;
          setAnomalyCount(decayed.length);
        }
        prevGridRef.current = nextGrid;

        // Render ghostly silvered silhouette + subtle edge luminance
        for (let i = 0; i < px.length; i += 4) {
          const luma = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          const silhouette = Math.max(0, Math.min(255, (luma - 52) * 1.15));
          const mist = Math.pow(silhouette / 255, 1.35);
          px[i] = Math.round(8 + mist * tr * 0.78);
          px[i + 1] = Math.round(9 + mist * tg * 0.8);
          px[i + 2] = Math.round(13 + mist * tb * 0.85);
          px[i + 3] = 225;
        }
        gctx.putImageData(frame, 0, 0);

        // Temporal ghost-trail persistence on main mirror canvas
        ctx.fillStyle = 'rgba(6, 7, 10, 0.22)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.globalAlpha = 0.76;
        ctx.drawImage(gb, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      } else {
        // Atmospheric obsidian mirror idle mist (zero hardware required)
        ctx.fillStyle = '#08090C';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const tSec = nowMs * 0.0005;
        const grad = ctx.createRadialGradient(
          canvas.width * (0.5 + Math.sin(tSec) * 0.08),
          canvas.height * (0.48 + Math.cos(tSec * 0.8) * 0.06),
          20,
          canvas.width * 0.5,
          canvas.height * 0.5,
          canvas.width * 0.52
        );
        grad.addColorStop(0, `rgba(${tr}, ${tg}, ${tb}, 0.14)`);
        grad.addColorStop(0.55, `rgba(${tr}, ${tg}, ${tb}, 0.04)`);
        grad.addColorStop(1, 'rgba(6, 6, 8, 0.96)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Draw Laser-Blue Anomaly Radar Squares pinning background shadows/motion
      const cellW = canvas.width / COLS;
      const cellH = canvas.height / ROWS;
      for (const box of anomaliesRef.current) {
        const alpha = Math.min(1, box.ttl / 18);
        const bx = box.col * cellW + 4;
        const by = box.row * cellH + 4;
        const bw = cellW - 8;
        const bh = cellH - 8;
        const corner = 10;

        ctx.strokeStyle = `rgba(56, 189, 248, ${(0.88 * alpha).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx, by, bw, bh);

        // Crisp laser-blue targeting corner brackets
        ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(bx, by + corner);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx + corner, by);
        ctx.moveTo(bx + bw - corner, by);
        ctx.lineTo(bx + bw, by);
        ctx.lineTo(bx + bw, by + corner);
        ctx.moveTo(bx, by + bh - corner);
        ctx.lineTo(bx, by + bh);
        ctx.lineTo(bx + corner, by + bh);
        ctx.moveTo(bx + bw - corner, by + bh);
        ctx.lineTo(bx + bw, by + bh);
        ctx.lineTo(bx + bw, by + bh - corner);
        ctx.stroke();

        ctx.fillStyle = `rgba(186, 230, 253, ${(0.92 * alpha).toFixed(2)})`;
        ctx.font = '10px monospace';
        ctx.fillText(`S${box.row + 1}${String.fromCharCode(65 + box.col)} · Δ${box.intensity}`, bx + 4, by - 4);
      }

      // Silvered mirror inner bevel frame
      ctx.strokeStyle = 'rgba(201, 162, 94, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

      rafId = window.requestAnimationFrame(drawLoop);
    };

    rafId = window.requestAnimationFrame(drawLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [cameraOn]);

  const isQuietRoom = !micOn || roomDb <= -32;

  const handleSaveEncounter = () => {
    const latest = exchanges[0];
    const serial = `GM-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    saveVaultTicket({
      serial,
      chamber: 'ghost_mirror',
      badge: `${FOLKLORE_CONFIG[folklore].label.toUpperCase()}`,
      title: latest ? `Mirror Reply: "${latest.prompt.slice(0, 48)}"` : `Ghost Mirror Session (${FOLKLORE_CONFIG[folklore].label})`,
      verdict: `Room ${roomDb} dB · ${anomalyCount} shadow pins`,
      summary: latest ? latest.reply : lastMirrorReply,
      groundingStep: 'Close the mirror with a slow exhale; all camera and mic frames stayed strictly on-device.',
      metaLine: `${stereoMode === 'stereo' ? 'Stereo Dual-Mic' : stereoMode === 'mono' ? 'Single-Mic Mono' : 'Silent Mode'} · Zero Raw Upload`,
    });
    onSaveReading({
      portal: 'ghost_mirror',
      title: `Ghost Mirror · ${FOLKLORE_CONFIG[folklore].label}`,
      summary: latest ? latest.reply : lastMirrorReply,
      hint: `Local encounter · Room floor ${roomDb} dB`,
    });
    setSavedLog(true);
  };

  const atmosphere = CHAMBER_ATMOSPHERE.ghost_mirror;

  return (
    <div className="space-y-5 pb-8">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[#C9A25E]/28 bg-[#0E0D11]">
        <img
          src={atmosphere.banner}
          alt={atmosphere.alt}
          referrerPolicy="no-referrer"
          className="w-full h-36 sm:h-40 object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0D] via-[#0A0A0D]/60 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] text-[#B8D7EE]">
              Patron Chamber 02 · Live Silhouette, Voice Reply & Anomaly Radar
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#F6F1E9] mt-0.5">
              {t(lang, {
                th: 'กระจกเงาวิญญาณและเรดาร์จับความผิดปกติ',
                ja: 'ゴースト・ミラー（影鏡・応答・異常レーダー）',
                ko: '고스트 미러 (실루엣 · 음성 응답 · 이상 레이더)',
                zh: '幽影古鏡（剪影回聲與異象雷達）',
                vi: 'Gương U Ảnh (Bóng Phản Chiếu & Radar Dị Thường)',
                hi: 'घोस्ट मिरर (प्रतिबिंब, ध्वनि उत्तर व रडार)',
                es: 'El Espejo Espectral (Silueta, Voz y Radar)',
                en: 'The Ghost Mirror',
              })}
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#C8C3BC]">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
            <span>On-device optics & mic · Zero raw uploads</span>
          </div>
        </div>
      </div>

      {/* Folklore Mood Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#121116]/90 p-3.5">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/45 border border-white/[0.08]">
          {(['gothic', 'japanese', 'thai'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={folklore === m}
              onClick={() => setFolklore(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors min-h-[34px] ${
                folklore === m
                  ? 'bg-[#C9A25E] text-[#120F0C] font-semibold'
                  : 'text-[#CFC8BE] hover:text-white'
              }`}
            >
              {FOLKLORE_CONFIG[m].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!cameraOn ? (
            <>
              <button
                type="button"
                onClick={() => void awakenMirror(true)}
                className="px-3.5 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[38px]"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Awaken Mirror & Mic</span>
              </button>
              <button
                type="button"
                onClick={() => void awakenMirror(false)}
                className="px-3 py-2 rounded-xl border border-white/15 text-[#D8D0C5] hover:text-white text-xs font-medium min-h-[38px]"
              >
                Camera Only
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={stopHardware}
              className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/[0.04] text-[#EAD5A7] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px]"
            >
              <VideoOff className="w-3.5 h-3.5" />
              <span>Veil Mirror</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setVoiceReplyOn((v) => !v)}
            aria-label={voiceReplyOn ? 'Mute mirror voice reply' : 'Enable mirror voice reply'}
            className="p-2 rounded-xl border border-white/12 text-[#CFC8BE] hover:text-white min-h-[38px] min-w-[38px] inline-flex items-center justify-center"
          >
            {voiceReplyOn ? <Volume2 className="w-4 h-4 text-[#C9A25E]" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mirror Viewport + Slim Quiet-Room Atmosphere Sensor Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-[#C9A25E]/25 bg-[#0A0B0F] overflow-hidden flex flex-col">
          <div className="relative aspect-[4/3] w-full bg-[#07080B]">
            <video ref={videoRef} playsInline muted className="hidden" />
            <canvas ref={canvasRef} width={640} height={480} className="w-full h-full object-cover" />

            {/* Top Minimal Telemetry */}
            <div className="absolute top-3 inset-x-3 flex items-center justify-between text-[11px] font-mono-tabular text-sky-200/90 pointer-events-none">
              <span className="px-2 py-0.5 rounded bg-black/65 border border-sky-400/30">
                RADAR · {anomalyCount} {anomalyCount === 1 ? 'PIN' : 'PINS'}
              </span>
              <span className="px-2 py-0.5 rounded bg-black/65 border border-white/15 text-[#EAD5A7]">
                {stereoMode === 'stereo'
                  ? 'STEREO DUAL-MIC'
                  : stereoMode === 'mono'
                    ? '1-MIC MONO FALLBACK'
                    : 'MIC STANDBY'}
              </span>
            </div>

            {/* Etched Mirror Reply Overlay */}
            <div className="absolute inset-x-4 bottom-4 pointer-events-none">
              <div className="rounded-xl bg-[#07080C]/78 backdrop-blur-md border border-white/[0.1] px-4 py-3">
                <p className="font-display italic text-sm text-[#F4EFE6] leading-relaxed">
                  “{lastMirrorReply}”
                </p>
              </div>
            </div>
          </div>

          {/* Slim Bottom Room-Atmosphere Sensor Bar (Highlights When Room Is Quiet) */}
          <div
            className={`px-4 py-2.5 border-t transition-colors flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tabular ${
              isQuietRoom
                ? 'bg-[#0C1520] border-sky-400/35 text-sky-100'
                : 'bg-[#110F14] border-white/[0.08] text-[#A9A29A]'
            }`}
          >
            <div className="inline-flex items-center gap-2">
              <Radio className={`w-3.5 h-3.5 ${isQuietRoom ? 'text-sky-400' : 'text-[#8C847B]'}`} />
              <span>
                {isQuietRoom ? 'Quiet Room · Atmosphere Sensor Active' : 'Room Active · Waiting for Stillness'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span>Floor {roomDb} dB</span>
              <span className="inline-flex items-center gap-1">
                <span>L</span>
                <span className="w-10 h-1.5 rounded-full bg-white/10 overflow-hidden inline-block">
                  <span
                    className="block h-full bg-sky-400 transition-all"
                    style={{ width: `${Math.max(6, leftLevel)}%` }}
                  />
                </span>
                <span>R</span>
                <span className="w-10 h-1.5 rounded-full bg-white/10 overflow-hidden inline-block">
                  <span
                    className="block h-full bg-sky-300 transition-all"
                    style={{ width: `${Math.max(6, rightLevel)}%` }}
                  />
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Voice / Whisper Interaction & Encounter Log */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.09] bg-[#131116]/92 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#F6EFE2]">
                Speak to the Reflection
              </h2>
              <span className="text-[11px] text-[#B8AFA4]">
                {speechListening ? 'Listening...' : FOLKLORE_CONFIG[folklore].subtitle}
              </span>
            </div>

            {hardwareNote && <p className="text-xs text-amber-300">{hardwareNote}</p>}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!whisperInput.trim()) return;
                handleMirrorReply(whisperInput);
                setWhisperInput('');
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={whisperInput}
                onChange={(e) => setWhisperInput(e.target.value)}
                placeholder="Whisper a question to the mirror..."
                maxLength={140}
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-white/15 bg-black/40 text-xs text-[#F5EFE6] placeholder:text-[#7D766F] focus:outline-none focus:border-sky-400/60 min-h-[40px]"
              />
              <button
                type="button"
                onClick={() => {
                  if (speechListening && recognitionRef.current) {
                    recognitionRef.current.stop();
                    setSpeechListening(false);
                  } else {
                    startSpeechRecognition();
                  }
                }}
                aria-label={speechListening ? 'Stop voice listening' : 'Listen to voice'}
                className={`p-2 rounded-xl border min-h-[40px] min-w-[40px] inline-flex items-center justify-center ${
                  speechListening
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                    : 'border-white/15 text-[#CFC8BE] hover:text-white'
                }`}
              >
                {speechListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
              <button
                type="submit"
                disabled={!whisperInput.trim()}
                aria-label="Send whisper"
                className="px-3 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-45 text-[#120F0C] min-h-[40px] inline-flex items-center justify-center"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick Folklore Prompts */}
            <div className="flex flex-wrap gap-1.5">
              {[
                'Is anyone standing behind me?',
                'Why does this room feel heavy?',
                'What should I let go tonight?',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleMirrorReply(q)}
                  className="px-2.5 py-1 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-[11px] text-[#CFC8BE] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Recent Mirror Exchanges */}
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {exchanges.length === 0 ? (
                <p className="text-xs text-[#8E8780] pt-3">
                  Your spoken questions and mirror replies appear here during this local session.
                </p>
              ) : (
                exchanges.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-3 rounded-xl bg-black/35 border border-white/[0.07] space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10.5px] text-[#A29A92]">
                      <span className="truncate font-medium text-[#E8DFD2]">“{ex.prompt}”</span>
                      <span className="font-mono-tabular shrink-0 ml-2">{ex.time}</span>
                    </div>
                    <p className="text-xs text-[#C9C2BA] leading-relaxed">{ex.reply}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={handleSaveEncounter}
              disabled={savedLog}
              className="px-3.5 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-70 text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[38px]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{savedLog ? 'Logged in Vault' : 'Save Encounter Note'}</span>
            </button>
            {savedLog && onOpenVault && (
              <button
                type="button"
                onClick={onOpenVault}
                className="text-xs text-[#EAD5A7] hover:underline ml-auto"
              >
                Open Vault
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
