/**
 * Procedural Web Audio API Ambient Soundscape & Companion Foley Engine (Zero MP3 Downloads).
 *
 * Provides 8 switchable ambient soundscapes with smooth crossfading:
 *  1. jungle       — Jungle Breeze
 *  2. night_rain   — Night Rain on Roof
 *  3. ocean        — Deep Ocean Tide
 *  4. fireplace    — Fireplace Crackle
 *  5. temple_bowl  — Temple Singing Bowl
 *  6. observatory  — Observatory Wind & Clockwork
 *  7. celestial    — Celestial Drone
 *  8. mute         — Silence / Mute
 *
 * Features:
 * - Soft tab pairing that crossfades when auto-pairing is active without ever overriding
 *   a user's manual selection or mute state.
 * - Smooth TTS auto-ducking whenever Listen Aloud (Woman / Man / Wizard) speaks.
 * - Strict autoplay safety: AudioContext is created/resumed only on explicit user click/tap.
 */

import { Language, PortalId } from '../types';

export type AmbientSoundscapeId =
  | 'jungle'
  | 'night_rain'
  | 'ocean'
  | 'fireplace'
  | 'temple_bowl'
  | 'observatory'
  | 'celestial'
  | 'mute';

export interface AmbientSoundscapeMeta {
  id: AmbientSoundscapeId;
  labels: Record<Language, string>;
}

export const AMBIENT_SOUNDSCAPES: AmbientSoundscapeMeta[] = [
  {
    id: 'jungle',
    labels: {
      en: 'Jungle Breeze',
      th: 'สายลมป่าฝน',
      ja: 'ジャングルのそよ風',
      ko: '정글 산들바람',
      zh: '雨林微風',
      vi: 'Gió Rừng Nhiệt Đới',
      hi: 'जंगल की बयार',
      es: 'Brisa de la Selva',
    },
  },
  {
    id: 'night_rain',
    labels: {
      en: 'Night Rain on Roof',
      th: 'ฝนตกบนหลังคายามค่ำ',
      ja: '屋根を打つ夜の雨',
      ko: '지붕 위 밤비',
      zh: '夜雨落簷',
      vi: 'Mưa Đêm Trên Mái',
      hi: 'छत पर रात की बारिश',
      es: 'Lluvia Nocturna',
    },
  },
  {
    id: 'ocean',
    labels: {
      en: 'Deep Ocean Tide',
      th: 'คลื่นมหาสมุทรลึก',
      ja: '深い海の潮騒',
      ko: '깊은 바다 파도',
      zh: '深海潮汐',
      vi: 'Thủy Triều Đại Dương',
      hi: 'गहरा समुद्री ज्वार',
      es: 'Marea del Océano',
    },
  },
  {
    id: 'fireplace',
    labels: {
      en: 'Fireplace Crackle',
      th: 'เสียงฟืนเตาผิง',
      ja: '暖炉の焚き火',
      ko: '벽난로 장작불',
      zh: '壁爐柴火聲',
      vi: 'Lửa Lò Sưởi Tí Tách',
      hi: 'अंगीठी की चटख',
      es: 'Fuego de Chimenea',
    },
  },
  {
    id: 'temple_bowl',
    labels: {
      en: 'Temple Singing Bowl',
      th: 'ขันทิเบตแห่งอาราม',
      ja: '寺院のシンギングボウル',
      ko: '사원 싱잉볼',
      zh: '古寺頌缽',
      vi: 'Chuông Xoay Thiền Viện',
      hi: 'मंदिर का सिंगिंग बाउल',
      es: 'Cuenco Tibetano',
    },
  },
  {
    id: 'observatory',
    labels: {
      en: 'Observatory Wind & Clockwork',
      th: 'สายลมหอดูดาวและนาฬิกากล',
      ja: '天文台の風と時計仕掛け',
      ko: '천문대 바람과 시계태엽',
      zh: '天文台夜風與齒輪鐘',
      vi: 'Gió Đài Thiên Văn & Đồng Hồ',
      hi: 'वेधशाला पवन व घड़ी',
      es: 'Viento y Relojería',
    },
  },
  {
    id: 'celestial',
    labels: {
      en: 'Celestial Drone',
      th: 'เสียงกังวานแห่งดารา',
      ja: '星界のドローン',
      ko: '천상의 드론',
      zh: '星際和鳴',
      vi: 'Âm Vang Tinh Tú',
      hi: 'खगोलीय नाद',
      es: 'Armonía Celestial',
    },
  },
  {
    id: 'mute',
    labels: {
      en: 'Silence / Mute',
      th: 'เงียบ / ปิดเสียง',
      ja: '無音・ミュート',
      ko: '무음 / 끄기',
      zh: '靜音',
      vi: 'Im Lặng / Tắt Tiếng',
      hi: 'मौन / म्यूट',
      es: 'Silencio / Silenciar',
    },
  },
];

export function getDefaultSoundscapeForPortal(portal: PortalId | string): Exclude<AmbientSoundscapeId, 'mute'> {
  switch (portal) {
    case 'meridian':
      return 'observatory';
    case 'dream':
      return 'night_rain';
    case 'tarot':
    case 'wisdom':
      return 'temple_bowl';
    case 'crystal':
    case 'horoscope':
    case 'archetype':
    case 'holistic':
      return 'celestial';
    case 'ouija':
      return 'fireplace';
    case 'birthday':
      return 'ocean';
    default:
      return 'jungle';
  }
}

export type JungleSfxKind =
  | 'footstep'
  | 'vocalize'
  | 'wingbeat'
  | 'climb'
  | 'jump'
  | 'petted'
  | 'purr'
  | 'dog_sigh'
  | 'bird_chirp'
  | 'leaf_rustle'
  | 'easter_egg';

export const SLEEP_TIMER_PRESETS = [15, 30, 60] as const;

export function formatSleepRemaining(endMs: number | null, nowMs = Date.now()): string {
  if (!endMs) return '';
  const totalSec = Math.max(0, Math.ceil((endMs - nowMs) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface JungleAudioState {
  activeSoundscape: AmbientSoundscapeId;
  asmrPlaying: boolean;
  asmrVolume: number; // 0..1 master ambient volume
  sfxEnabled: boolean;
  sfxVolume: number; // 0..1
  focusModeMix: boolean;
  voiceDucking: boolean;
  manualOverride: boolean;
  softTabPairing: boolean;
  activeNodeCount: number;
  sleepTimerMinutes: number | null;
  sleepTimerEndMs: number | null;
}

export interface AmbientAudioDiagnostics {
  soundscape: AmbientSoundscapeId;
  playing: boolean;
  contextState: AudioContextState | 'uninitialized';
  activeNodeCount: number;
  activeSourceCount: number;
  voiceDucked: boolean;
  masterGain: number;
  sceneGain: number;
}

type StateListener = (state: JungleAudioState) => void;

const STORAGE_AUDIO_PREFS_KEY = 'karmakura_auto_audio_prefs_v3';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function normalizeBufferRms(buffer: AudioBuffer, targetRms: number): AudioBuffer {
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const out = buffer.getChannelData(ch);
    let sumSq = 0;
    for (let i = 0; i < out.length; i++) {
      sumSq += out[i] * out[i];
    }
    const rms = Math.sqrt(sumSq / Math.max(1, out.length));
    const scale = rms > 1e-6 ? targetRms / rms : 1;
    for (let i = 0; i < out.length; i++) {
      out[i] = clamp(out[i] * scale, -0.94, 0.94);
    }
  }
  return buffer;
}

function createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      out[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
    }
  }
  return normalizeBufferRms(buffer, 0.28);
}

function createBrownNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      out[i] = lastOut;
    }
  }
  return normalizeBufferRms(buffer, 0.28);
}

function createWhiteNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      out[i] = Math.random() * 2 - 1;
    }
  }
  return normalizeBufferRms(buffer, 0.26);
}

interface ActiveSceneHandle {
  id: Exclude<AmbientSoundscapeId, 'mute'>;
  gain: GainNode;
  sources: AudioScheduledSourceNode[];
  activeNodes: AudioNode[];
  timers: number[];
  disposed: boolean;
}

class AutomaticJungleAudioEngine {
  private state: JungleAudioState = {
    activeSoundscape: 'mute',
    asmrPlaying: false,
    asmrVolume: 0.45,
    sfxEnabled: false,
    sfxVolume: 0.45,
    focusModeMix: false,
    voiceDucking: false,
    manualOverride: false,
    softTabPairing: true,
    activeNodeCount: 0,
    sleepTimerMinutes: null,
    sleepTimerEndMs: null,
  };

  private listeners = new Set<StateListener>();
  private ctx: AudioContext | null = null;
  private userUnlocked = false;
  private spellPuffEnabled = true;
  private pinkBuffer: AudioBuffer | null = null;
  private brownBuffer: AudioBuffer | null = null;
  private whiteBuffer: AudioBuffer | null = null;

  // Shared master bus + gentle soft-limiter for smooth TTS auto-ducking & zero clipping
  private ambienceMasterGain: GainNode | null = null;
  private ambienceLimiter: DynamicsCompressorNode | null = null;
  private duckRestoreTimer: number | null = null;
  private sleepTimerHandle: number | null = null;

  // Currently playing procedural soundscape handle
  private currentScene: ActiveSceneHandle | null = null;
  private lastNonMuteSoundscape: Exclude<AmbientSoundscapeId, 'mute'> = 'jungle';
  private purrTimer: number | null = null;
  private lastFootstepMs = 0;

  constructor() {
    this.hydratePrefs();
  }

  private hydratePrefs() {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_AUDIO_PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<JungleAudioState> & {
        lastNonMuteSoundscape?: Exclude<AmbientSoundscapeId, 'mute'>;
      };
      if (typeof parsed.asmrVolume === 'number') {
        this.state.asmrVolume = clamp(parsed.asmrVolume, 0, 1);
      }
      if (typeof parsed.sfxVolume === 'number') {
        this.state.sfxVolume = clamp(parsed.sfxVolume, 0, 1);
      }
      if (typeof parsed.softTabPairing === 'boolean') {
        this.state.softTabPairing = parsed.softTabPairing;
      }
      if (parsed.lastNonMuteSoundscape) {
        this.lastNonMuteSoundscape = parsed.lastNonMuteSoundscape;
      }
    } catch {
      // ignore storage errors
    }
  }

  private savePrefs() {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        STORAGE_AUDIO_PREFS_KEY,
        JSON.stringify({
          asmrVolume: this.state.asmrVolume,
          sfxVolume: this.state.sfxVolume,
          softTabPairing: this.state.softTabPairing,
          lastNonMuteSoundscape: this.lastNonMuteSoundscape,
        })
      );
    } catch {
      // ignore
    }
  }

  private emit() {
    const snap: JungleAudioState = { ...this.state };
    this.listeners.forEach((fn) => fn(snap));
  }

  public subscribe(fn: StateListener): () => void {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => {
      this.listeners.delete(fn);
    };
  }

  public getState(): JungleAudioState {
    return { ...this.state };
  }

  /**
   * Compact programmatic activeNode verification check for automated audits & debugging
   * (never rendered as clutter in UI).
   */
  public getActiveAudioDiagnostics(): AmbientAudioDiagnostics {
    const activeNodeCount = this.currentScene?.disposed
      ? 0
      : this.currentScene?.activeNodes.length ?? 0;
    const activeSourceCount = this.currentScene?.disposed
      ? 0
      : this.currentScene?.sources.length ?? 0;
    return {
      soundscape: this.state.activeSoundscape,
      playing: this.state.asmrPlaying,
      contextState: this.ctx ? this.ctx.state : 'uninitialized',
      activeNodeCount,
      activeSourceCount,
      voiceDucked: this.state.voiceDucking,
      masterGain: this.ambienceMasterGain ? Number(this.ambienceMasterGain.gain.value.toFixed(3)) : 0,
      sceneGain:
        this.currentScene && !this.currentScene.disposed
          ? Number(this.currentScene.gain.gain.value.toFixed(3))
          : 0,
    };
  }

  /**
   * Autoplay safety: Only creates/resumes AudioContext when triggered from an
   * explicit user interaction (`fromUserGesture = true`).
   */
  private ensureContext(fromUserGesture = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (fromUserGesture) {
      this.userUnlocked = true;
    }
    if (!this.userUnlocked) return null;

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx
          .resume()
          .then(() => {
            if (this.ctx && this.currentScene && !this.currentScene.disposed && this.state.asmrPlaying) {
              this.currentScene.gain.gain.setTargetAtTime(
                this.targetSceneGain(),
                this.ctx.currentTime,
                0.18
              );
            }
          })
          .catch(() => {});
      }
      if (!this.ambienceMasterGain) {
        const masterBus = this.ctx.createGain();
        masterBus.gain.setValueAtTime(this.state.voiceDucking ? 0.18 : 1.0, this.ctx.currentTime);
        const limiter = this.ctx.createDynamicsCompressor();
        limiter.threshold.value = -10;
        limiter.knee.value = 12;
        limiter.ratio.value = 4;
        limiter.attack.value = 0.015;
        limiter.release.value = 0.25;
        masterBus.connect(limiter);
        limiter.connect(this.ctx.destination);
        this.ambienceMasterGain = masterBus;
        this.ambienceLimiter = limiter;
      }
      if (!this.pinkBuffer) this.pinkBuffer = createPinkNoiseBuffer(this.ctx, 6);
      if (!this.brownBuffer) this.brownBuffer = createBrownNoiseBuffer(this.ctx, 6);
      if (!this.whiteBuffer) this.whiteBuffer = createWhiteNoiseBuffer(this.ctx, 4);
      return this.ctx;
    } catch {
      return null;
    }
  }

  private targetSceneGain(): number {
    let gain = this.state.asmrVolume * 0.78;
    if (this.state.focusModeMix) gain *= 0.62;
    return Math.max(0.0001, gain);
  }

  private fadeOutAndDisposeScene(handle: ActiveSceneHandle | null, fadeSec = 0.85) {
    if (!handle) return;
    handle.disposed = true;
    handle.timers.forEach((id) => window.clearTimeout(id));
    handle.timers = [];

    const ctx = this.ctx;
    if (!ctx) {
      handle.sources.forEach((s) => {
        try {
          s.stop();
          s.disconnect();
        } catch {
          // ignore
        }
      });
      handle.activeNodes = [];
      return;
    }

    const now = ctx.currentTime;
    try {
      handle.gain.gain.cancelScheduledValues(now);
      handle.gain.gain.setValueAtTime(Math.max(0.0001, handle.gain.gain.value), now);
      handle.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
    } catch {
      // ignore
    }

    const cleanupDelay = Math.round((fadeSec + 0.08) * 1000);
    window.setTimeout(() => {
      handle.sources.forEach((src) => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
      });
      handle.activeNodes.forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      });
      handle.activeNodes = [];
      try {
        handle.gain.disconnect();
      } catch {
        // ignore
      }
    }, cleanupDelay);
  }

  private buildSoundscapeScene(
    id: Exclude<AmbientSoundscapeId, 'mute'>,
    fromUserGesture: boolean
  ): ActiveSceneHandle | null {
    const ctx = this.ensureContext(fromUserGesture);
    const out = this.ambienceMasterGain;
    if (!ctx || !out || !this.pinkBuffer || !this.brownBuffer || !this.whiteBuffer) {
      return null;
    }

    const sceneGain = ctx.createGain();
    const now = ctx.currentTime;
    sceneGain.gain.setValueAtTime(0.0001, now);
    sceneGain.gain.setTargetAtTime(this.targetSceneGain(), now, 0.32);
    sceneGain.connect(out);

    const handle: ActiveSceneHandle = {
      id,
      gain: sceneGain,
      sources: [],
      activeNodes: [sceneGain],
      timers: [],
      disposed: false,
    };

    const trackNodes = (...nodes: AudioNode[]) => {
      handle.activeNodes.push(...nodes);
    };

    const scheduleLoop = (delayFn: () => number, action: () => void) => {
      const next = () => {
        if (handle.disposed) return;
        const tid = window.setTimeout(() => {
          if (handle.disposed || !this.ctx) return;
          action();
          next();
        }, delayFn());
        handle.timers.push(tid);
      };
      next();
    };

    if (id === 'jungle') {
      // 1. Soft swaying canopy breeze (brown noise + slow LFO)
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = this.brownBuffer;
      windSrc.loop = true;
      const windBP = ctx.createBiquadFilter();
      windBP.type = 'bandpass';
      windBP.frequency.value = 300;
      windBP.Q.value = 1.25;
      const windLfo = ctx.createOscillator();
      windLfo.frequency.value = 0.09;
      const windLfoDepth = ctx.createGain();
      windLfoDepth.gain.value = 125;
      windLfo.connect(windLfoDepth);
      windLfoDepth.connect(windBP.frequency);
      const windGain = ctx.createGain();
      windGain.gain.value = 0.48;
      windSrc.connect(windBP);
      windBP.connect(windGain);
      windGain.connect(sceneGain);
      windSrc.start();
      windLfo.start();

      // 2. Gentle foliage rustle + woodland stream
      const leafSrc = ctx.createBufferSource();
      leafSrc.buffer = this.pinkBuffer;
      leafSrc.loop = true;
      const leafBP = ctx.createBiquadFilter();
      leafBP.type = 'bandpass';
      leafBP.frequency.value = 1350;
      leafBP.Q.value = 1.4;
      const leafGain = ctx.createGain();
      leafGain.gain.value = 0.24;
      leafSrc.connect(leafBP);
      leafBP.connect(leafGain);
      leafGain.connect(sceneGain);
      leafSrc.start();

      handle.sources.push(windSrc, windLfo, leafSrc);
      trackNodes(windSrc, windBP, windLfo, windLfoDepth, windGain, leafSrc, leafBP, leafGain);

      // 3. Distant gentle woodland birds
      scheduleLoop(
        () => 2800 + Math.random() * 4400,
        () => this.triggerDistantBirdPhrase(sceneGain, 0.34)
      );
      return handle;
    }

    if (id === 'night_rain') {
      // 1. Steady soft rain patter on roof (filtered pink noise)
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.pinkBuffer;
      rainSrc.loop = true;
      const rainLP = ctx.createBiquadFilter();
      rainLP.type = 'lowpass';
      rainLP.frequency.value = 2600;
      const rainHP = ctx.createBiquadFilter();
      rainHP.type = 'highpass';
      rainHP.frequency.value = 320;
      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.62;
      rainSrc.connect(rainLP);
      rainLP.connect(rainHP);
      rainHP.connect(rainGain);
      rainGain.connect(sceneGain);
      rainSrc.start();

      // 2. Warm low roof-attic resonance
      const rumbleSrc = ctx.createBufferSource();
      rumbleSrc.buffer = this.brownBuffer;
      rumbleSrc.loop = true;
      const rumbleLP = ctx.createBiquadFilter();
      rumbleLP.type = 'lowpass';
      rumbleLP.frequency.value = 210;
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0.42;
      rumbleSrc.connect(rumbleLP);
      rumbleLP.connect(rumbleGain);
      rumbleGain.connect(sceneGain);
      rumbleSrc.start();

      handle.sources.push(rainSrc, rumbleSrc);
      trackNodes(rainSrc, rainLP, rainHP, rainGain, rumbleSrc, rumbleLP, rumbleGain);

      // 3. Subtle stochastic roof raindrops
      scheduleLoop(
        () => 240 + Math.random() * 620,
        () => {
          const t = ctx.currentTime;
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = 'sine';
          const f = 920 + Math.random() * 980;
          osc.frequency.setValueAtTime(f, t);
          osc.frequency.exponentialRampToValueAtTime(f * 0.58, t + 0.055);
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(0.065, t + 0.006);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
          osc.connect(env);
          env.connect(sceneGain);
          osc.start(t);
          osc.stop(t + 0.075);
        }
      );
      return handle;
    }

    if (id === 'ocean') {
      // Deep rhythmic surf swell modulated by slow 0.105 Hz tidal LFO
      const surfSrc = ctx.createBufferSource();
      surfSrc.buffer = this.brownBuffer;
      surfSrc.loop = true;
      const surfLP = ctx.createBiquadFilter();
      surfLP.type = 'lowpass';
      surfLP.frequency.value = 460;

      const surfGain = ctx.createGain();
      surfGain.gain.value = 0.52;

      const tideLfo = ctx.createOscillator();
      tideLfo.type = 'sine';
      tideLfo.frequency.value = 0.105; // ~9.5s wave cycle
      const tideAmp = ctx.createGain();
      tideAmp.gain.value = 0.28;
      tideLfo.connect(tideAmp);
      tideAmp.connect(surfGain.gain);

      const tideFilterAmp = ctx.createGain();
      tideFilterAmp.gain.value = 260;
      tideLfo.connect(tideFilterAmp);
      tideFilterAmp.connect(surfLP.frequency);

      surfSrc.connect(surfLP);
      surfLP.connect(surfGain);
      surfGain.connect(sceneGain);

      // Frothy foam wash layer
      const foamSrc = ctx.createBufferSource();
      foamSrc.buffer = this.pinkBuffer;
      foamSrc.loop = true;
      const foamBP = ctx.createBiquadFilter();
      foamBP.type = 'bandpass';
      foamBP.frequency.value = 1150;
      foamBP.Q.value = 0.9;
      const foamGain = ctx.createGain();
      foamGain.gain.value = 0.24;
      const foamMod = ctx.createGain();
      foamMod.gain.value = 0.14;
      tideLfo.connect(foamMod);
      foamMod.connect(foamGain.gain);
      foamSrc.connect(foamBP);
      foamBP.connect(foamGain);
      foamGain.connect(sceneGain);

      surfSrc.start();
      foamSrc.start();
      tideLfo.start();
      handle.sources.push(surfSrc, foamSrc, tideLfo);
      trackNodes(
        surfSrc,
        surfLP,
        surfGain,
        tideLfo,
        tideAmp,
        tideFilterAmp,
        foamSrc,
        foamBP,
        foamGain,
        foamMod
      );
      return handle;
    }

    if (id === 'fireplace') {
      // 1. Warm cozy hearth low roar
      const hearthSrc = ctx.createBufferSource();
      hearthSrc.buffer = this.brownBuffer;
      hearthSrc.loop = true;
      const hearthLP = ctx.createBiquadFilter();
      hearthLP.type = 'lowpass';
      hearthLP.frequency.value = 260;
      const flickerLfo = ctx.createOscillator();
      flickerLfo.frequency.value = 0.42;
      const flickerAmp = ctx.createGain();
      flickerAmp.gain.value = 0.14;
      const hearthGain = ctx.createGain();
      hearthGain.gain.value = 0.62;
      flickerLfo.connect(flickerAmp);
      flickerAmp.connect(hearthGain.gain);
      hearthSrc.connect(hearthLP);
      hearthLP.connect(hearthGain);
      hearthGain.connect(sceneGain);
      hearthSrc.start();
      flickerLfo.start();
      handle.sources.push(hearthSrc, flickerLfo);
      trackNodes(hearthSrc, hearthLP, flickerLfo, flickerAmp, hearthGain);

      // 2. Stochastic crisp wood pops & ember crackles
      scheduleLoop(
        () => 140 + Math.random() * 580,
        () => {
          if (!this.whiteBuffer) return;
          const t = ctx.currentTime;
          const popSrc = ctx.createBufferSource();
          popSrc.buffer = this.whiteBuffer;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1800 + Math.random() * 2600;
          bp.Q.value = 2.4;
          const env = ctx.createGain();
          const peak = 0.14 + Math.random() * 0.22;
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(peak, t + 0.004);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 0.025 + Math.random() * 0.03);
          popSrc.connect(bp);
          bp.connect(env);
          env.connect(sceneGain);
          popSrc.start(t, Math.random() * 2, 0.06);
        }
      );
      return handle;
    }

    if (id === 'temple_bowl') {
      // 1. Warm continuous 216Hz + 432Hz resonant singing bowl drone
      const freqs = [216, 432, 648];
      const weights = [0.24, 0.13, 0.055];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = weights[idx];
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.14 + idx * 0.07;
        const lfoG = ctx.createGain();
        lfoG.gain.value = weights[idx] * 0.35;
        lfo.connect(lfoG);
        lfoG.connect(g.gain);
        osc.connect(g);
        g.connect(sceneGain);
        osc.start();
        lfo.start();
        handle.sources.push(osc, lfo);
        trackNodes(osc, g, lfo, lfoG);
      });

      // 2. Periodic meditative bronze singing bowl strike
      const triggerBowlStrike = () => {
        const t = ctx.currentTime;
        const base = [288, 324, 432][Math.floor(Math.random() * 3)];
        [1, 2.756, 5.404].forEach((ratio, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = base * ratio;
          const env = ctx.createGain();
          const peak = idx === 0 ? 0.18 : idx === 1 ? 0.065 : 0.025;
          const dur = idx === 0 ? 5.6 : idx === 1 ? 3.4 : 2.1;
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(peak, t + 0.06);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          osc.connect(env);
          env.connect(sceneGain);
          osc.start(t);
          osc.stop(t + dur + 0.05);
        });
      };
      triggerBowlStrike();
      scheduleLoop(() => 5600 + Math.random() * 4200, triggerBowlStrike);
      return handle;
    }

    if (id === 'observatory') {
      // 1. High-altitude observatory night wind
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = this.pinkBuffer;
      windSrc.loop = true;
      const windBP = ctx.createBiquadFilter();
      windBP.type = 'bandpass';
      windBP.frequency.value = 540;
      windBP.Q.value = 3.2;
      const windLfo = ctx.createOscillator();
      windLfo.frequency.value = 0.07;
      const windSweep = ctx.createGain();
      windSweep.gain.value = 260;
      windLfo.connect(windSweep);
      windSweep.connect(windBP.frequency);
      const windGain = ctx.createGain();
      windGain.gain.value = 0.48;
      windSrc.connect(windBP);
      windBP.connect(windGain);
      windGain.connect(sceneGain);

      // 2. Deep obsidian stone dome sub-hum
      const humOsc = ctx.createOscillator();
      humOsc.type = 'sine';
      humOsc.frequency.value = 65.4;
      const humGain = ctx.createGain();
      humGain.gain.value = 0.16;
      humOsc.connect(humGain);
      humGain.connect(sceneGain);

      windSrc.start();
      windLfo.start();
      humOsc.start();
      handle.sources.push(windSrc, windLfo, humOsc);
      trackNodes(windSrc, windBP, windLfo, windSweep, windGain, humOsc, humGain);

      // 3. Delicate brass escapement clockwork tick-tock every 1000ms
      let isTick = true;
      scheduleLoop(
        () => 1000,
        () => {
          const t = ctx.currentTime;
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(isTick ? 1680 : 1340, t);
          osc.frequency.exponentialRampToValueAtTime(isTick ? 620 : 480, t + 0.024);
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(0.11, t + 0.002);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
          osc.connect(env);
          env.connect(sceneGain);
          osc.start(t);
          osc.stop(t + 0.04);
          isTick = !isTick;
        }
      );
      return handle;
    }

    // celestial — Lush detuned harmonic pad chord in fifths/octaves + subtle shimmer chimes
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 820;
    const shimmerLfo = ctx.createOscillator();
    shimmerLfo.frequency.value = 0.065;
    const shimmerAmp = ctx.createGain();
    shimmerAmp.gain.value = 340;
    shimmerLfo.connect(shimmerAmp);
    shimmerAmp.connect(padFilter.frequency);
    padFilter.connect(sceneGain);
    shimmerLfo.start();
    handle.sources.push(shimmerLfo);
    trackNodes(padFilter, shimmerLfo, shimmerAmp);

    const chord = [130.81, 196.0, 261.63, 392.0, 393.4];
    chord.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = idx < 2 ? 0.18 : 0.075;
      osc.connect(g);
      g.connect(padFilter);
      osc.start();
      handle.sources.push(osc);
      trackNodes(osc, g);
    });

    scheduleLoop(
      () => 3600 + Math.random() * 4400,
      () => {
        const t = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66];
        const freq = notes[Math.floor(Math.random() * notes.length)];
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.068, t + 0.14);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
        osc.connect(env);
        env.connect(sceneGain);
        osc.start(t);
        osc.stop(t + 2.7);
      }
    );
    return handle;
  }

  /**
   * User selects a soundscape chip (or Silence / Mute) from the floating dock.
   * Unlocks Web Audio safely on first gesture and locks manualOverride so tab
   * switching never overrides the user's explicit choice or mute state.
   */
  public selectSoundscape(
    id: AmbientSoundscapeId,
    options?: { isManual?: boolean; fromUserGesture?: boolean }
  ) {
    const isManual = options?.isManual ?? true;
    const fromUserGesture = options?.fromUserGesture ?? isManual;
    if (isManual) {
      this.state.manualOverride = true;
    }

    if (id === 'mute') {
      this.clearSleepTimerInternal();
      this.fadeOutAndDisposeScene(this.currentScene, 0.65);
      this.currentScene = null;
      this.state.activeSoundscape = 'mute';
      this.state.asmrPlaying = false;
      this.state.activeNodeCount = 0;
      this.emit();
      return;
    }

    this.lastNonMuteSoundscape = id;
    this.savePrefs();

    if (this.currentScene?.id === id && this.state.asmrPlaying && this.currentScene.activeNodes.length > 0) {
      this.ensureContext(fromUserGesture);
      this.emit();
      return;
    }

    const outgoing = this.currentScene;
    const incoming = this.buildSoundscapeScene(id, fromUserGesture);
    if (!incoming || incoming.activeNodes.length === 0 || incoming.sources.length === 0) {
      if (fromUserGesture) {
        console.error(`[Karmakura Ambient] Soundscape "${id}" failed activeNode check (0 active nodes).`);
      }
      return;
    }

    this.currentScene = incoming;
    this.fadeOutAndDisposeScene(outgoing, 0.85);
    this.state.activeSoundscape = id;
    this.state.asmrPlaying = true;
    this.state.activeNodeCount = incoming.activeNodes.length;
    console.info(
      `[Karmakura Ambient] Active soundscape="${id}" | activeNodes=${incoming.activeNodes.length} | sources=${incoming.sources.length} | ctx=${this.ctx?.state || 'unknown'}`
    );
    this.emit();
  }

  /**
   * Soft tab pairing: crossfades to the tab's matching soundscape ONLY when
   * ambient audio is already actively playing, softTabPairing is enabled, and
   * the user has not manually locked a specific soundscape or muted audio.
   */
  public syncSoftTabPairing(portal: PortalId | string) {
    if (!this.userUnlocked) return;
    if (!this.state.softTabPairing) return;
    if (this.state.manualOverride) return;
    if (!this.state.asmrPlaying || this.state.activeSoundscape === 'mute') return;

    const paired = getDefaultSoundscapeForPortal(portal);
    if (paired === this.state.activeSoundscape) return;

    this.selectSoundscape(paired, { isManual: false, fromUserGesture: false });
  }

  /**
   * Guided Journey vertical soundscape sync:
   * Crossfades to the realm's designated soundscape (Observatory Wind, Temple Bowl,
   * Night Rain, Celestial Chimes) while strictly respecting explicit mute state and
   * preserving TTS auto-ducking.
   */
  public syncJourneySoundscape(
    targetSoundscape: Exclude<AmbientSoundscapeId, 'mute'>,
    options?: { fromUserGesture?: boolean; startIfNotMuted?: boolean }
  ) {
    const fromUserGesture = options?.fromUserGesture ?? false;
    const startIfNotMuted = options?.startIfNotMuted ?? false;

    // Never override an explicit mute selection
    if (this.state.manualOverride && this.state.activeSoundscape === 'mute') {
      return;
    }

    if (!this.state.asmrPlaying) {
      if (!startIfNotMuted || !fromUserGesture) return;
    }

    if (this.state.activeSoundscape === targetSoundscape && this.state.asmrPlaying) {
      return;
    }

    this.selectSoundscape(targetSoundscape, {
      isManual: false,
      fromUserGesture,
    });
  }

  /**
   * Toggle auto-matching tabs (enabling clears manualOverride so switching tabs
   * crossfades softly to matching soundscapes; if active, immediately pairs current tab).
   */
  public setSoftTabPairing(enabled: boolean, currentPortal?: PortalId | string) {
    this.state.softTabPairing = enabled;
    if (enabled) {
      this.state.manualOverride = false;
      if (this.state.asmrPlaying && currentPortal) {
        const paired = getDefaultSoundscapeForPortal(currentPortal);
        if (paired !== this.state.activeSoundscape) {
          this.selectSoundscape(paired, { isManual: false, fromUserGesture: true });
        }
      }
    }
    this.savePrefs();
    this.emit();
  }

  /**
   * Backwards-compatible toggle used by existing controls.
   */
  public setAsmrPlaying(playing: boolean, currentPortal?: PortalId | string) {
    if (!playing) {
      this.selectSoundscape('mute', { isManual: true, fromUserGesture: true });
      return;
    }
    const target =
      this.state.softTabPairing && !this.state.manualOverride && currentPortal
        ? getDefaultSoundscapeForPortal(currentPortal)
        : this.lastNonMuteSoundscape;
    this.selectSoundscape(target, { isManual: false, fromUserGesture: true });
  }

  public setAsmrVolume(volume: number) {
    this.state.asmrVolume = clamp(volume, 0, 1);
    this.savePrefs();
    if (this.state.asmrPlaying) {
      this.ensureContext(true);
    }
    if (this.ctx && this.currentScene && this.state.asmrPlaying) {
      const now = this.ctx.currentTime;
      this.currentScene.gain.gain.cancelScheduledValues(now);
      this.currentScene.gain.gain.setTargetAtTime(this.targetSceneGain(), now, 0.08);
    }
    this.emit();
  }

  private clearSleepTimerInternal() {
    if (this.sleepTimerHandle !== null) {
      window.clearTimeout(this.sleepTimerHandle);
      this.sleepTimerHandle = null;
    }
    this.state.sleepTimerMinutes = null;
    this.state.sleepTimerEndMs = null;
  }

  /**
   * Local-first Sleep Timer: keeps soothing ambience playing and then gently
   * fades out over 6 seconds to silence when the countdown completes.
   */
  public setSleepTimer(minutes: number | null, currentPortal?: PortalId | string) {
    this.clearSleepTimerInternal();
    if (!minutes || minutes <= 0) {
      this.emit();
      return;
    }

    // If ambience is currently silent, gently start a soundscape on this user gesture
    if (!this.state.asmrPlaying || this.state.activeSoundscape === 'mute') {
      const target =
        this.state.softTabPairing && !this.state.manualOverride && currentPortal
          ? getDefaultSoundscapeForPortal(currentPortal)
          : this.lastNonMuteSoundscape;
      this.selectSoundscape(target, { isManual: false, fromUserGesture: true });
    }

    const durationMs = Math.round(minutes * 60 * 1000);
    this.state.sleepTimerMinutes = minutes;
    this.state.sleepTimerEndMs = Date.now() + durationMs;

    this.sleepTimerHandle = window.setTimeout(() => {
      this.sleepTimerHandle = null;
      this.state.sleepTimerMinutes = null;
      this.state.sleepTimerEndMs = null;
      this.fadeOutAndDisposeScene(this.currentScene, 6.0);
      this.currentScene = null;
      this.state.activeSoundscape = 'mute';
      this.state.asmrPlaying = false;
      this.state.activeNodeCount = 0;
      this.emit();
    }, durationMs);

    this.emit();
  }

  public setFocusModeMix(active: boolean) {
    if (this.state.focusModeMix === active) return;
    this.state.focusModeMix = active;
    if (this.ctx && this.currentScene && this.state.asmrPlaying) {
      const now = this.ctx.currentTime;
      this.currentScene.gain.gain.cancelScheduledValues(now);
      this.currentScene.gain.gain.setTargetAtTime(this.targetSceneGain(), now, 0.16);
    }
    if (active && this.state.sfxEnabled) {
      this.startGentleFocusPurr();
    } else {
      this.stopGentleFocusPurr();
    }
    this.emit();
  }

  /**
   * Auto-ducking for TTS: Smoothly lowers ambient audio volume whenever
   * Listen Aloud (Woman / Man / Wizard) is speaking, then restores it cleanly
   * once narration finishes.
   */
  public setVoiceDucking(ducked: boolean) {
    if (this.duckRestoreTimer !== null) {
      window.clearTimeout(this.duckRestoreTimer);
      this.duckRestoreTimer = null;
    }

    const wasDucked = this.state.voiceDucking;
    this.state.voiceDucking = ducked;

    const ctx = this.ctx;
    const masterBus = this.ambienceMasterGain;

    if (ducked) {
      if (ctx && masterBus) {
        const now = ctx.currentTime;
        const current = Math.max(0.001, masterBus.gain.value);
        masterBus.gain.cancelScheduledValues(now);
        masterBus.gain.setValueAtTime(current, now);
        masterBus.gain.exponentialRampToValueAtTime(0.18, now + 0.38);
      }
      if (!wasDucked) this.emit();
      return;
    }

    if (ctx && masterBus) {
      this.duckRestoreTimer = window.setTimeout(() => {
        this.duckRestoreTimer = null;
        if (this.state.voiceDucking || !this.ctx || !this.ambienceMasterGain) return;
        const now = this.ctx.currentTime;
        const current = Math.max(0.001, this.ambienceMasterGain.gain.value);
        this.ambienceMasterGain.gain.cancelScheduledValues(now);
        this.ambienceMasterGain.gain.setValueAtTime(current, now);
        this.ambienceMasterGain.gain.exponentialRampToValueAtTime(1.0, now + 1.05);
      }, 320);
    }

    if (wasDucked) this.emit();
  }

  public setSfxEnabled(enabled: boolean) {
    if (enabled) {
      this.ensureContext(true);
    }
    this.state.sfxEnabled = enabled;
    if (enabled && this.state.focusModeMix) {
      this.startGentleFocusPurr();
    } else if (!enabled) {
      this.stopGentleFocusPurr();
    }
    this.emit();
  }

  public setSfxVolume(volume: number) {
    this.state.sfxVolume = clamp(volume, 0, 1);
    this.savePrefs();
    this.emit();
  }

  private startGentleFocusPurr() {
    this.stopGentleFocusPurr();
    this.purrTimer = window.setInterval(() => {
      if (this.state.sfxEnabled && this.state.focusModeMix) {
        this.playSfx('purr');
      }
    }, 5600);
  }

  private stopGentleFocusPurr() {
    if (this.purrTimer !== null) {
      window.clearInterval(this.purrTimer);
      this.purrTimer = null;
    }
  }

  private triggerDistantBirdPhrase(destination: AudioNode, level: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = Math.random() > 0.45 ? 3 : 2;
    const baseFreq = 1950 + Math.random() * 950;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3400;
    lp.connect(destination);

    let offset = 0;
    for (let i = 0; i < notes; i++) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      const f0 = baseFreq * (1 + (i % 2 === 0 ? 0 : 0.18));
      const f1 = f0 * (0.86 + Math.random() * 0.24);
      const dur = 0.11 + Math.random() * 0.08;

      osc.frequency.setValueAtTime(f0, now + offset);
      osc.frequency.exponentialRampToValueAtTime(Math.max(400, f1), now + offset + dur);

      env.gain.setValueAtTime(0.0001, now + offset);
      env.gain.linearRampToValueAtTime(level * 0.14, now + offset + dur * 0.28);
      env.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);

      osc.connect(env);
      env.connect(lp);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
      offset += dur + 0.07 + Math.random() * 0.05;
    }
  }

  public playSfx(kind: JungleSfxKind, forcePreview = false) {
    if (!forcePreview && !this.state.sfxEnabled) return;
    const ctx = this.ensureContext(forcePreview);
    const ambienceOut = this.ambienceMasterGain;
    if (!ctx || !ambienceOut || !this.pinkBuffer || !this.brownBuffer) return;

    if (kind === 'footstep') {
      const nowMs = performance.now();
      if (nowMs - this.lastFootstepMs < 290) return;
      this.lastFootstepMs = nowMs;
    }

    const vol = clamp(this.state.sfxVolume, 0.05, 1) * (forcePreview ? 0.85 : 0.72);
    const now = ctx.currentTime;

    if (kind === 'footstep' || kind === 'jump') {
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = kind === 'jump' ? 320 : 190;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol * (kind === 'jump' ? 0.24 : 0.12), now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'jump' ? 0.12 : 0.07));
      src.connect(lp);
      lp.connect(env);
      env.connect(ambienceOut);
      src.start(now, Math.random() * 3, 0.14);
      return;
    }

    if (kind === 'wingbeat') {
      const src = ctx.createBufferSource();
      src.buffer = this.pinkBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(240, now);
      bp.frequency.exponentialRampToValueAtTime(620, now + 0.09);
      bp.frequency.exponentialRampToValueAtTime(210, now + 0.21);
      bp.Q.value = 1.6;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol * 0.24, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      src.connect(bp);
      bp.connect(env);
      env.connect(ambienceOut);
      src.start(now, Math.random() * 2, 0.25);
      return;
    }

    if (kind === 'leaf_rustle' || kind === 'climb') {
      const src = ctx.createBufferSource();
      src.buffer = this.pinkBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2600, now);
      hp.Q.value = 1.4;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol * 0.18, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      src.connect(hp);
      hp.connect(env);
      env.connect(ambienceOut);
      src.start(now, Math.random() * 3, 0.28);
      return;
    }

    if (kind === 'purr' || kind === 'petted') {
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 115;
      bp.Q.value = 2.4;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 25;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = vol * 0.16;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol * 0.28, now + 0.28);
      env.gain.linearRampToValueAtTime(vol * 0.24, now + 0.95);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      lfo.connect(lfoGain);
      lfoGain.connect(env.gain);
      src.connect(bp);
      bp.connect(env);
      env.connect(ambienceOut);
      src.start(now, Math.random() * 2, 1.5);
      lfo.start(now);
      lfo.stop(now + 1.5);
      return;
    }

    if (kind === 'dog_sigh') {
      const src = ctx.createBufferSource();
      src.buffer = this.pinkBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(580, now);
      bp.frequency.exponentialRampToValueAtTime(240, now + 0.65);
      bp.Q.value = 2.8;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol * 0.24, now + 0.14);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      src.connect(bp);
      bp.connect(env);
      env.connect(ambienceOut);
      src.start(now, Math.random() * 2, 0.78);
      return;
    }

    if (kind === 'bird_chirp' || kind === 'vocalize' || kind === 'easter_egg') {
      this.triggerDistantBirdPhrase(ambienceOut, vol * 0.85);
    }
  }

  /**
   * Subtle ~400ms procedural "Spell-Puff" sound effect for upward collapse &
   * Guided Journey realm transitions:
   * - Soft airy whoosh (bandpass-filtered pink + white noise sweep)
   * - Layered warm crystalline chime/bell overtone (528 Hz + 1056 Hz + 1584 Hz)
   *
   * Strictly respects explicit mute state, never triggers before first user gesture,
   * and keeps gain whisper-low (and further attenuated during TTS narration).
   */
  public setSpellPuffEnabled(enabled: boolean) {
    this.spellPuffEnabled = enabled;
  }

  public playSpellPuff(options?: { fromUserGesture?: boolean }) {
    const fromUserGesture = options?.fromUserGesture ?? false;

    // Respect optional Settings toggle and explicit mute state
    if (!this.spellPuffEnabled) {
      return;
    }
    if (this.state.manualOverride && this.state.activeSoundscape === 'mute') {
      return;
    }

    // Never create/resume AudioContext before the first user gesture
    if (!this.userUnlocked && !fromUserGesture) {
      return;
    }

    const ctx = this.ensureContext(fromUserGesture);
    const out = this.ambienceMasterGain;
    if (!ctx || !out || ctx.state !== 'running' || !this.pinkBuffer || !this.whiteBuffer) {
      return;
    }

    const now = ctx.currentTime;
    const baseLevel = clamp(this.state.asmrVolume, 0.25, 1) * (this.state.voiceDucking ? 0.42 : 1);

    try {
      // 1. Soft ~400ms airy whoosh (filtered pink noise sweep)
      const whooshSrc = ctx.createBufferSource();
      whooshSrc.buffer = this.pinkBuffer;
      const whooshFilter = ctx.createBiquadFilter();
      whooshFilter.type = 'bandpass';
      whooshFilter.Q.value = 1.65;
      whooshFilter.frequency.setValueAtTime(480, now);
      whooshFilter.frequency.exponentialRampToValueAtTime(2150, now + 0.16);
      whooshFilter.frequency.exponentialRampToValueAtTime(860, now + 0.4);

      const whooshGain = ctx.createGain();
      whooshGain.gain.setValueAtTime(0.0001, now);
      whooshGain.gain.linearRampToValueAtTime(0.12 * baseLevel, now + 0.085);
      whooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.41);

      whooshSrc.connect(whooshFilter);
      whooshFilter.connect(whooshGain);
      whooshGain.connect(out);
      whooshSrc.start(now, Math.random() * 2, 0.44);

      // Subtle high-air stardust whisper (filtered white noise)
      const dustSrc = ctx.createBufferSource();
      dustSrc.buffer = this.whiteBuffer;
      const dustFilter = ctx.createBiquadFilter();
      dustFilter.type = 'highpass';
      dustFilter.frequency.setValueAtTime(3400, now);
      const dustGain = ctx.createGain();
      dustGain.gain.setValueAtTime(0.0001, now);
      dustGain.gain.linearRampToValueAtTime(0.032 * baseLevel, now + 0.09);
      dustGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

      dustSrc.connect(dustFilter);
      dustFilter.connect(dustGain);
      dustGain.connect(out);
      dustSrc.start(now, Math.random() * 1.5, 0.36);

      // 2. Warm crystalline chime / bell harmonic overtone (528 Hz + 1056 Hz + 1584 Hz)
      const chimePartials: [number, number, number][] = [
        [528, 0.068 * baseLevel, 0.42],
        [1056, 0.034 * baseLevel, 0.36],
        [1584, 0.016 * baseLevel, 0.28],
      ];

      chimePartials.forEach(([freq, amp, dur], idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.03 + idx * 0.015);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.006, now + dur);

        const env = ctx.createGain();
        const onset = now + 0.03 + idx * 0.015;
        env.gain.setValueAtTime(0.0001, onset);
        env.gain.linearRampToValueAtTime(Math.max(0.0002, amp), onset + 0.025);
        env.gain.exponentialRampToValueAtTime(0.0001, onset + dur);

        osc.connect(env);
        env.connect(out);
        osc.start(onset);
        osc.stop(onset + dur + 0.03);
      });
    } catch {
      // Non-fatal: never interrupt user flow
    }
  }

  /**
   * Brief, subtle resonant chime (~340ms) when switching Sanctuary Themes.
   * Strictly obeys global Silence/Mute and SFX toggle so muted sessions remain silent.
   */
  public playThemeSwitchChime(freqs: [number, number, number] = [528, 660, 792]) {
    if (this.state.activeSoundscape === 'mute') return;
    if (!this.state.asmrPlaying && !this.state.sfxEnabled) return;

    const ctx = this.ensureContext(true);
    const out = this.ambienceMasterGain;
    if (!ctx || !out || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const vol = clamp(this.state.sfxVolume ?? 0.5, 0.1, 1) * (this.state.voiceDucking ? 0.35 : 0.72);

    try {
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 2 ? 'triangle' : 'sine';
        const onset = now + idx * 0.045;
        const dur = 0.28 + idx * 0.06;
        osc.frequency.setValueAtTime(freq, onset);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.004, onset + dur);

        const env = ctx.createGain();
        const peak = Math.max(0.0002, (0.055 / (idx + 1)) * vol);
        env.gain.setValueAtTime(0.0001, onset);
        env.gain.linearRampToValueAtTime(peak, onset + 0.018);
        env.gain.exponentialRampToValueAtTime(0.0001, onset + dur);

        osc.connect(env);
        env.connect(out);
        osc.start(onset);
        osc.stop(onset + dur + 0.03);
      });
    } catch {
      // Non-fatal
    }
  }

  public dispose() {
    this.clearSleepTimerInternal();
    if (this.duckRestoreTimer !== null) {
      window.clearTimeout(this.duckRestoreTimer);
      this.duckRestoreTimer = null;
    }
    this.stopGentleFocusPurr();
    this.fadeOutAndDisposeScene(this.currentScene, 0.05);
    this.currentScene = null;
    if (this.ambienceLimiter) {
      try {
        this.ambienceLimiter.disconnect();
      } catch {
        // ignore
      }
      this.ambienceLimiter = null;
    }
    if (this.ambienceMasterGain) {
      try {
        this.ambienceMasterGain.disconnect();
      } catch {
        // ignore
      }
      this.ambienceMasterGain = null;
    }
    this.state.activeNodeCount = 0;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const jungleAudioEngine = new AutomaticJungleAudioEngine();

if (typeof window !== 'undefined') {
  (window as unknown as { __karmakuraAudioCheck?: () => AmbientAudioDiagnostics }).__karmakuraAudioCheck =
    () => jungleAudioEngine.getActiveAudioDiagnostics();
}
