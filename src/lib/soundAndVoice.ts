import { Language } from '../types';
import { jungleAudioEngine } from './jungleAudioEngine';
import { readOnboardingState } from './onboardingStore';
import { resolveEnhancedSpeechText } from './inHouseReadingEngine';

export type VoicePersona = 'woman' | 'man' | 'wizard' | 'oracle' | 'ghost' | 'off';
export type VoiceSpeed = 'slow' | 'natural' | 'brisk';
export type VoiceEngineMode = 'idle' | 'loading_neural' | 'neural' | 'system';
export type VoiceEnginePreference = 'browser_first' | 'neural_first';

export const VOICE_SPEED_MULTIPLIER: Record<VoiceSpeed, number> = {
  slow: 0.85,
  natural: 1.0,
  brisk: 1.15,
};

export interface SpeakOptions {
  persona?: VoicePersona;
  /** Play the 432Hz/648Hz sacred singing-bowl intro chime (auto-enabled for Wizard & Sacred Traditions) */
  playBowlChime?: boolean;
  /** Speak at a calm, slow-and-steady deliberate cadence synced with live writing */
  steadySlow?: boolean;
  /** Optional explicit user display name for personalized narration */
  userName?: string;
}

export function formatPersonalizedSpeech(
  text: string,
  userName: string | undefined,
  lang: Language
): string {
  const clean = text.trim();
  if (!clean) return '';
  const name = (userName || '').trim();
  if (!name) return clean;
  if (clean.toLowerCase().includes(name.toLowerCase())) return clean;

  const prefixes: Record<Language, string> = {
    th: `สำหรับคุณ${name} `,
    ja: `${name}さんへ。`,
    ko: `${name}님을 위한 메시지입니다. `,
    zh: `獻給${name}：`,
    vi: `Dành riêng cho ${name}. `,
    hi: `${name} के लिए। `,
    es: `Para ${name}. `,
    en: `For ${name}. `,
  };
  return `${prefixes[lang] ?? prefixes.en}${clean}`;
}

const STORAGE_PERSONA_KEY = 'karmakura_voice_persona_v1';
const STORAGE_SPEED_KEY = 'karmakura_voice_speed_v1';
const STORAGE_ENGINE_PREF_KEY = 'karmakura_voice_engine_pref_v1';
const STORAGE_CUSTOM_TTS_URL_KEY = 'karmakura_custom_tts_url_v1';

export function getCustomNeuralTtsUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(STORAGE_CUSTOM_TTS_URL_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setCustomNeuralTtsUrl(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = url.trim();
    if (clean) window.localStorage.setItem(STORAGE_CUSTOM_TTS_URL_KEY, clean);
    else window.localStorage.removeItem(STORAGE_CUSTOM_TTS_URL_KEY);
  } catch {
    // ignore
  }
}

const LANG_TO_BCP47: Record<string, string> = {
  th: 'th-TH',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-TW',
  vi: 'vi-VN',
  hi: 'hi-IN',
  es: 'es-ES',
  en: 'en-US',
  he: 'he-IL',
  ar: 'ar-SA',
  fr: 'fr-FR',
};

export function getSpeechLocaleForLang(lang?: string): string {
  const base = (lang || 'en').toLowerCase().split(/[-_]/)[0];
  return LANG_TO_BCP47[base] || 'en-US';
}

const AUDIO_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 days

function sanitizeAudioCookieSlug(key: string): string {
  return (key || 'default')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'default';
}

/**
 * Checks whether an automatic atmospheric audio cue or narration for a given
 * section has already played once, persisted via cookie so it won't auto-repeat
 * on page reload or tab revisit. Manual Play button clicks always bypass this.
 */
export function hasAudioCuePlayed(sectionKey: string): boolean {
  if (typeof document === 'undefined') return false;
  const cookieName = `karmakura_tts_played_${sanitizeAudioCookieSlug(sectionKey)}`;
  return document.cookie
    .split(';')
    .some((part) => part.trim() === `${cookieName}=1`);
}

/**
 * Marks a section's automatic narration cue as played for 30 days.
 */
export function markAudioCuePlayed(sectionKey: string): void {
  if (typeof document === 'undefined') return;
  const cookieName = `karmakura_tts_played_${sanitizeAudioCookieSlug(sectionKey)}`;
  document.cookie = `${cookieName}=1; max-age=${AUDIO_COOKIE_MAX_AGE_SEC}; path=/; SameSite=Lax`;
}

const FEMALE_VOICE_HINTS = [
  'natural', 'enhanced', 'premium', 'serena', 'samantha', 'kanya', 'victoria', 'karen', 'moira', 'tessa', 'fiona', 'zira',
  'aria', 'jenny', 'natasha', 'kyoko', 'yuna', 'mei-jia', 'tingting', 'lekha',
  'monica', 'paulina', 'carmit', 'female', 'woman', 'google us english', 'premwadee', 'achara',
];

const DEEP_WIZARD_VOICE_HINTS = [
  'google uk english male', 'daniel', 'george', 'arthur', 'oliver', 'microsoft george', 'microsoft ryan',
  'microsoft guy', 'alex', 'aaron', 'lee', 'malcolm', 'gordon', 'bruce', 'ralph', 'natural', 'enhanced',
  'premium', 'david', 'mark', 'ryan', 'otoya', 'jorge', 'diego', 'thomas', 'niwat', 'male', 'man',
];

const MALE_VOICE_HINTS = [
  'daniel', 'george', 'arthur', 'oliver', 'alex', 'fred', 'david', 'mark', 'guy', 'ryan',
  'otoya', 'jorge', 'diego', 'thomas', 'male', 'man', 'narat', 'niwat', 'asaf',
];

export interface SpeechSyncState {
  active: boolean;
  text: string;
  charIndex: number;
  charLength?: number;
  progress: number; // 0..1
  persona: VoicePersona;
  engine: VoiceEngineMode;
  activeLang: string;
  provider?: 'gemini-tts' | 'browser-speechSynthesis';
  tier?: 'eco' | 'pro' | 'system';
  model?: string;
  voice?: string;
}

type SyncListener = (state: SpeechSyncState) => void;
type PersonaListener = (persona: VoicePersona) => void;
type SpeedListener = (speed: VoiceSpeed) => void;
type EnginePrefListener = (pref: VoiceEnginePreference) => void;

const syncListeners = new Set<SyncListener>();
const personaListeners = new Set<PersonaListener>();
const speedListeners = new Set<SpeedListener>();
const enginePrefListeners = new Set<EnginePrefListener>();

function loadInitialPersona(): VoicePersona {
  if (typeof window === 'undefined') return 'wizard';
  try {
    const saved = window.localStorage.getItem(STORAGE_PERSONA_KEY);
    if (
      saved === 'woman' ||
      saved === 'man' ||
      saved === 'wizard' ||
      saved === 'oracle' ||
      saved === 'ghost' ||
      saved === 'off'
    ) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'wizard';
}

function loadInitialSpeed(): VoiceSpeed {
  if (typeof window === 'undefined') return 'natural';
  try {
    const saved = window.localStorage.getItem(STORAGE_SPEED_KEY);
    if (saved === 'slow' || saved === 'natural' || saved === 'brisk') return saved;
  } catch {
    // ignore
  }
  return 'natural';
}

function loadInitialEnginePreference(): VoiceEnginePreference {
  if (typeof window === 'undefined') return 'browser_first';
  try {
    const saved = window.localStorage.getItem(STORAGE_ENGINE_PREF_KEY);
    if (saved === 'browser_first' || saved === 'neural_first') return saved;
  } catch {
    // ignore
  }
  return 'browser_first';
}

let activePersona: VoicePersona = loadInitialPersona();
let activeSpeed: VoiceSpeed = loadInitialSpeed();
let activeEnginePreference: VoiceEnginePreference = loadInitialEnginePreference();

let currentSyncState: SpeechSyncState = {
  active: false,
  text: '',
  charIndex: 0,
  progress: 0,
  persona: activePersona,
  engine: 'idle',
  activeLang: 'en',
};

let fallbackProgressTimer: number | null = null;
let pendingChimeTimer: number | null = null;
let activeAudioCtx: AudioContext | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let activeFetchController: AbortController | null = null;
let speakSessionId = 0;
let userAudioUnlocked = false;
let audioUnlockListenersBound = false;

export function markUserAudioUnlocked(): void {
  userAudioUnlocked = true;
}

export function hasUserUnlockedAudio(): boolean {
  return userAudioUnlocked;
}

export function bindGlobalAudioUnlockListener(): void {
  if (typeof window === 'undefined' || audioUnlockListenersBound) return;
  audioUnlockListenersBound = true;
  const unlock = () => {
    userAudioUnlocked = true;
  };
  window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
  window.addEventListener('keydown', unlock, { passive: true, capture: true });
  window.addEventListener('touchstart', unlock, { passive: true, capture: true });
}

if (typeof window !== 'undefined') {
  bindGlobalAudioUnlockListener();
}

interface DecodedNeuralEntry {
  buffer: AudioBuffer;
  model: string;
  tier: 'eco' | 'pro';
  voice: string;
  lang: string;
}

interface NeuralFetchOutcome {
  entry: DecodedNeuralEntry | null;
  cached?: boolean;
  failureReason?: string;
}

// Fast in-memory client cache of decoded WAV AudioBuffers (instant replay, zero lag)
const decodedBufferCache = new Map<string, DecodedNeuralEntry>();
const MAX_DECODED_CACHE = 24;
let neuralCooldownUntil = 0;

/**
 * Reusable Parallel Dry / Wet Studio-Grade Mystic Chamber Graph:
 *
 * - Dry Path (100% Clean Voice): voiceInput -> dryGain (1.0) -> destination
 * - Wet Mystic Chamber Path:
 *     chamberInput -> preDelay (35ms) -> HPF (280 Hz) -> LPF (4500 Hz)
 *     -> parallel:
 *          1) Synthetic Stereo Impulse Response ConvolverNode (1.4s smooth exponential decay)
 *          2) Subtle single slapback feedback tap (DelayNode at 0.18s, feedback 0.15)
 *     -> chamberOut -> destination
 * - Voice Wet Send: voiceInput -> voiceWetSend -> chamberInput
 *     - Woman / Man: voiceWetSend = 0 (bypassed cleanly)
 *     - Wizard: smoothly ramps to 0.20 over 0.1s via linearRampToValueAtTime
 * - Singing Bowl Chime Send: chime -> chimeWetSend (~0.22) -> chamberInput
 */
interface MysticChamberAudioGraph {
  ctx: AudioContext;
  voiceInput: GainNode;
  dryGain: GainNode;
  voiceWetSend: GainNode;
  chamberInput: GainNode;
}

let mysticChamberGraph: MysticChamberAudioGraph | null = null;

function emitSyncState(next: SpeechSyncState) {
  currentSyncState = next;
  syncListeners.forEach((fn) => fn(next));
}

export function subscribeSpeechSync(listener: SyncListener): () => void {
  syncListeners.add(listener);
  listener(currentSyncState);
  return () => {
    syncListeners.delete(listener);
  };
}

export function getVoicePersona(): VoicePersona {
  return activePersona;
}

export function setVoicePersona(next: VoicePersona): void {
  if (activePersona === next) return;
  activePersona = next;
  try {
    window.localStorage.setItem(STORAGE_PERSONA_KEY, next);
  } catch {
    // ignore
  }
  applyPersonaReverbSend(next);
  personaListeners.forEach((fn) => fn(next));
  emitSyncState({ ...currentSyncState, persona: next });
}

export function subscribeVoicePersona(listener: PersonaListener): () => void {
  personaListeners.add(listener);
  listener(activePersona);
  return () => {
    personaListeners.delete(listener);
  };
}

export function getVoiceSpeed(): VoiceSpeed {
  return activeSpeed;
}

export function setVoiceSpeed(next: VoiceSpeed): void {
  if (activeSpeed === next) return;
  activeSpeed = next;
  try {
    window.localStorage.setItem(STORAGE_SPEED_KEY, next);
  } catch {
    // ignore
  }
  speedListeners.forEach((fn) => fn(next));
}

export function subscribeVoiceSpeed(listener: SpeedListener): () => void {
  speedListeners.add(listener);
  listener(activeSpeed);
  return () => {
    speedListeners.delete(listener);
  };
}

export function getVoiceEnginePreference(): VoiceEnginePreference {
  return activeEnginePreference;
}

export function setVoiceEnginePreference(next: VoiceEnginePreference): void {
  if (activeEnginePreference === next) return;
  activeEnginePreference = next;
  try {
    window.localStorage.setItem(STORAGE_ENGINE_PREF_KEY, next);
  } catch {
    // ignore
  }
  enginePrefListeners.forEach((fn) => fn(next));
}

export function subscribeVoiceEnginePreference(listener: EnginePrefListener): () => void {
  enginePrefListeners.add(listener);
  listener(activeEnginePreference);
  return () => {
    enginePrefListeners.delete(listener);
  };
}

function clearFallbackTimer() {
  if (fallbackProgressTimer !== null) {
    window.clearInterval(fallbackProgressTimer);
    fallbackProgressTimer = null;
  }
}

function clearPendingChimeTimer() {
  if (pendingChimeTimer !== null) {
    window.clearTimeout(pendingChimeTimer);
    pendingChimeTimer = null;
  }
}

function stopNeuralAudio() {
  if (activeFetchController) {
    try {
      activeFetchController.abort();
    } catch {
      // ignore
    }
    activeFetchController = null;
  }
  if (activeBufferSource) {
    try {
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
      // ignore
    }
    activeBufferSource = null;
  }
}

function ensureVoiceAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!activeAudioCtx) {
    activeAudioCtx = new AudioCtx();
  }
  if (activeAudioCtx.state === 'suspended') {
    void activeAudioCtx.resume().catch(() => {});
  }
  return activeAudioCtx;
}

function createSyntheticChamberImpulseResponse(
  ctx: AudioContext,
  durationSec = 1.4
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);
  const attackSamples = Math.max(1, Math.floor(sampleRate * 0.008));

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lpState = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const onset = i < attackSamples ? i / attackSamples : 1;
      const decay = Math.exp(-5.4 * t) * Math.pow(1 - t, 0.7);
      const white = Math.random() * 2 - 1;
      lpState = lpState * 0.32 + white * 0.68;
      data[i] = lpState * onset * decay * 0.75;
    }
  }
  return impulse;
}

function ensureMysticChamberGraph(): MysticChamberAudioGraph | null {
  const ctx = ensureVoiceAudioContext();
  if (!ctx) return null;

  if (mysticChamberGraph && mysticChamberGraph.ctx === ctx) {
    return mysticChamberGraph;
  }

  const voiceInput = ctx.createGain();
  voiceInput.gain.value = 1.0;

  // 1. Dry Path (100% Clean Voice untouched directly to output)
  const dryGain = ctx.createGain();
  dryGain.gain.value = 1.0;
  voiceInput.connect(dryGain);
  dryGain.connect(ctx.destination);

  // 2. Wet Mystic Chamber Bus
  const chamberInput = ctx.createGain();
  chamberInput.gain.value = 1.0;

  const voiceWetSend = ctx.createGain();
  voiceWetSend.gain.value = 0;
  voiceInput.connect(voiceWetSend);
  voiceWetSend.connect(chamberInput);

  // Pre-Delay: 35ms (0.035s)
  const preDelay = ctx.createDelay(0.25);
  preDelay.delayTime.value = 0.035;

  // Wet-only Band Limiting: HPF 280 Hz + LPF 4500 Hz
  const wetHPF = ctx.createBiquadFilter();
  wetHPF.type = 'highpass';
  wetHPF.frequency.value = 280;
  wetHPF.Q.value = 0.707;

  const wetLPF = ctx.createBiquadFilter();
  wetLPF.type = 'lowpass';
  wetLPF.frequency.value = 4500;
  wetLPF.Q.value = 0.707;

  chamberInput.connect(preDelay);
  preDelay.connect(wetHPF);
  wetHPF.connect(wetLPF);

  // Parallel A: 1.4s Smooth Exponential Decay Chamber Convolver
  const convolver = ctx.createConvolver();
  convolver.buffer = createSyntheticChamberImpulseResponse(ctx, 1.4);
  const convolverMix = ctx.createGain();
  convolverMix.gain.value = 0.85;
  wetLPF.connect(convolver);
  convolver.connect(convolverMix);
  convolverMix.connect(ctx.destination);

  // Parallel B: Subtle Single Slapback Feedback Tap (0.18s delay, 0.15 feedback)
  const slapDelay = ctx.createDelay(0.5);
  slapDelay.delayTime.value = 0.18;
  const slapFeedback = ctx.createGain();
  slapFeedback.gain.value = 0.15;
  const slapMix = ctx.createGain();
  slapMix.gain.value = 0.34;

  wetLPF.connect(slapDelay);
  slapDelay.connect(slapFeedback);
  slapFeedback.connect(slapDelay);
  slapDelay.connect(slapMix);
  slapMix.connect(ctx.destination);

  mysticChamberGraph = {
    ctx,
    voiceInput,
    dryGain,
    voiceWetSend,
    chamberInput,
  };

  return mysticChamberGraph;
}

function applyPersonaReverbSend(persona: VoicePersona): void {
  if (!mysticChamberGraph) return;
  const { ctx, voiceWetSend } = mysticChamberGraph;
  const now = ctx.currentTime;
  voiceWetSend.gain.cancelScheduledValues(now);
  voiceWetSend.gain.setValueAtTime(voiceWetSend.gain.value, now);
  if (persona === 'wizard') {
    voiceWetSend.gain.linearRampToValueAtTime(0.20, now + 0.1);
  } else {
    voiceWetSend.gain.linearRampToValueAtTime(0, now + 0.04);
  }
}

/**
 * Plays a gentle, sacred singing-bowl / temple-chime intro tone:
 * 432 Hz fundamental + 648 Hz fifth overtone (~30%), 0.02s attack, 1.8s smooth decay,
 * lightly routed (~0.22) through the Mystic Chamber reverb.
 */
function playSacredBowlChime(): void {
  const graph = ensureMysticChamberGraph();
  if (!graph) return;
  const { ctx, chamberInput } = graph;
  const now = ctx.currentTime;

  const masterChime = ctx.createGain();
  masterChime.gain.setValueAtTime(0.0001, now);
  masterChime.gain.linearRampToValueAtTime(0.145, now + 0.02);
  masterChime.gain.exponentialRampToValueAtTime(0.0001, now + 1.82);

  const oscFundSine = ctx.createOscillator();
  oscFundSine.type = 'sine';
  oscFundSine.frequency.setValueAtTime(432, now);
  const fundSineGain = ctx.createGain();
  fundSineGain.gain.value = 0.82;

  const oscFundTri = ctx.createOscillator();
  oscFundTri.type = 'triangle';
  oscFundTri.frequency.setValueAtTime(432, now);
  const fundTriLP = ctx.createBiquadFilter();
  fundTriLP.type = 'lowpass';
  fundTriLP.frequency.value = 920;
  const fundTriGain = ctx.createGain();
  fundTriGain.gain.value = 0.18;

  const oscFifth = ctx.createOscillator();
  oscFifth.type = 'sine';
  oscFifth.frequency.setValueAtTime(648, now);
  const fifthGain = ctx.createGain();
  fifthGain.gain.setValueAtTime(0.30, now);
  fifthGain.gain.exponentialRampToValueAtTime(0.06, now + 1.5);

  oscFundSine.connect(fundSineGain);
  fundSineGain.connect(masterChime);

  oscFundTri.connect(fundTriLP);
  fundTriLP.connect(fundTriGain);
  fundTriGain.connect(masterChime);

  oscFifth.connect(fifthGain);
  fifthGain.connect(masterChime);

  const chimeDry = ctx.createGain();
  chimeDry.gain.value = 1.0;
  masterChime.connect(chimeDry);
  chimeDry.connect(ctx.destination);

  const chimeWet = ctx.createGain();
  chimeWet.gain.value = 0.22;
  masterChime.connect(chimeWet);
  chimeWet.connect(chamberInput);

  oscFundSine.start(now);
  oscFundTri.start(now);
  oscFifth.start(now);

  const stopAt = now + 1.9;
  oscFundSine.stop(stopAt);
  oscFundTri.stop(stopAt);
  oscFifth.stop(stopAt);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function playDecodedAudioBufferWithPersona(
  entry: DecodedNeuralEntry,
  cached: boolean,
  persona: VoicePersona,
  cleanText: string,
  langCode: string,
  sessionId: number,
  onStart?: () => void,
  onEnd?: () => void
) {
  const graph = ensureMysticChamberGraph();
  if (!graph) {
    jungleAudioEngine.setVoiceDucking(false);
    onEnd?.();
    return;
  }
  const { ctx, voiceInput } = graph;
  const { buffer: audioBuffer, model, tier, voice, lang: resolvedLocale } = entry;

  console.info(
    `[Karmakura TTS] Playing neural narration | engine=gemini-tts | tier=${tier} | model=${model} | voice=${voice} | persona=${persona} | lang=${resolvedLocale} | cached=${cached}`
  );

  // Apply persona-specific wet chamber send (0 for Woman/Man; 0.1s ramp to 0.20 for Wizard)
  applyPersonaReverbSend(persona);

  const src = ctx.createBufferSource();
  src.buffer = audioBuffer;
  // Combine persona gravitas with user-selected reading pace
  const baseRate = persona === 'wizard' ? 0.94 : 1.0;
  const speedMul = VOICE_SPEED_MULTIPLIER[activeSpeed] ?? 1.0;
  src.playbackRate.value = Number((baseRate * speedMul).toFixed(3));
  activeBufferSource = src;

  src.connect(voiceInput);

  const durationMs = Math.max(850, (audioBuffer.duration / src.playbackRate.value) * 1000);
  const startMs = Date.now();

  jungleAudioEngine.setVoiceDucking(true);
  emitSyncState({
    active: true,
    text: cleanText,
    charIndex: 0,
    progress: 0,
    persona,
    engine: 'neural',
    activeLang: langCode,
    provider: 'gemini-tts',
    tier,
    model,
    voice,
  });
  onStart?.();

  clearFallbackTimer();
  fallbackProgressTimer = window.setInterval(() => {
    if (sessionId !== speakSessionId) return;
    const ratio = Math.min(0.995, (Date.now() - startMs) / durationMs);
    emitSyncState({
      active: true,
      text: cleanText,
      charIndex: Math.floor(ratio * cleanText.length),
      progress: ratio,
      persona,
      engine: 'neural',
      activeLang: langCode,
      provider: 'gemini-tts',
      tier,
      model,
      voice,
    });
  }, 55);

  src.onended = () => {
    if (sessionId !== speakSessionId) return;
    clearFallbackTimer();
    activeBufferSource = null;
    jungleAudioEngine.setVoiceDucking(false);
    emitSyncState({
      active: false,
      text: '',
      charIndex: 0,
      progress: 0,
      persona,
      engine: 'neural',
      activeLang: langCode,
      provider: 'gemini-tts',
      tier,
      model,
      voice,
    });
    onEnd?.();
  };

  src.start();
}

async function fetchServerNeuralBuffer(
  cleanText: string,
  langCode: string,
  persona: VoicePersona,
  steadySlow: boolean,
  signal: AbortSignal
): Promise<NeuralFetchOutcome> {
  const cacheKey = `${langCode}::${persona}::${steadySlow ? 's' : 'n'}::${cleanText}`;
  const cached = decodedBufferCache.get(cacheKey);
  if (cached) {
    return { entry: cached, cached: true };
  }

  if (Date.now() < neuralCooldownUntil) {
    return { entry: null, failureReason: 'neural quota cooldown' };
  }

  const graph = ensureMysticChamberGraph();
  if (!graph) {
    return { entry: null, failureReason: 'Web Audio API unavailable for decoding neural TTS' };
  }

  try {
    const resp = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: cleanText,
        lang: langCode,
        persona,
        steadySlow,
      }),
      signal,
    });

    if (!resp.ok) {
      if (resp.status === 429) {
        neuralCooldownUntil = Date.now() + 15 * 60 * 1000;
      }
      let detail = `HTTP ${resp.status}`;
      try {
        const errBody = (await resp.json()) as { error?: string };
        if (errBody?.error) detail = `${detail}: ${errBody.error}`;
      } catch {
        // ignore JSON parse error on non-JSON error body
      }
      return { entry: null, failureReason: detail };
    }

    const data = (await resp.json()) as {
      audioBase64?: string;
      fallback?: string;
      rateLimited?: boolean;
      retryAfterMs?: number;
      cached?: boolean;
      tier?: 'eco' | 'pro';
      model?: string;
      voice?: string;
      lang?: string;
      mode?: 'browser' | 'neural';
      reason?: string;
    };

    if (data?.mode === 'browser' || data?.fallback === 'browser' || !data?.audioBase64) {
      // Free tier: the server tells us up-front to use the built-in browser voice, so stop asking for a while.
      if (data?.reason === 'free_tier') {
        neuralCooldownUntil = Date.now() + 5 * 60 * 1000;
      }
      if (data?.rateLimited) {
        const rawWait = Number(data.retryAfterMs || 0);
        const clampedMs = Math.min(Math.max(rawWait || 15 * 60 * 1000, 60 * 1000), 6 * 60 * 60 * 1000);
        neuralCooldownUntil = Date.now() + clampedMs;
      }
      return {
        entry: null,
        failureReason: data?.rateLimited ? 'neural quota cooldown' : 'browser fallback',
      };
    }

    const wavBytes = base64ToArrayBuffer(data.audioBase64);
    const decoded = await graph.ctx.decodeAudioData(wavBytes.slice(0));

    const entry: DecodedNeuralEntry = {
      buffer: decoded,
      model: data.model || 'gemini-3.8-flash-lite-tts',
      tier: data.tier === 'pro' ? 'pro' : 'eco',
      voice:
        data.voice ||
        (persona === 'wizard' ? 'Fenrir' : persona === 'man' ? 'Charon' : 'Kore'),
      lang: data.lang || getSpeechLocaleForLang(langCode),
    };

    if (decodedBufferCache.size >= MAX_DECODED_CACHE) {
      const oldestKey = decodedBufferCache.keys().next().value;
      if (oldestKey) decodedBufferCache.delete(oldestKey);
    }
    decodedBufferCache.set(cacheKey, entry);
    return { entry, cached: Boolean(data.cached) };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { entry: null, failureReason: msg };
  }
}

function scoreVoiceQuality(v: SpeechSynthesisVoice, hints: string[]): number {
  const name = v.name.toLowerCase();
  let score = 0;
  // Prioritize higher-craft neural/enhanced/natural voices over robotic defaults
  if (name.includes('neural') || name.includes('natural')) score += 40;
  if (name.includes('enhanced') || name.includes('premium') || name.includes('wavenet')) score += 30;
  if (name.includes('google uk english male') || name.includes('daniel') || name.includes('george')) score += 28;
  if (name.includes('google ')) score += 16;
  if (name.includes('microsoft ')) score += 10;
  if (name.includes('espeak') || name.includes('robot') || name.includes('compact')) score -= 35;
  const hintIdx = hints.findIndex((h) => name.includes(h));
  if (hintIdx >= 0) score += Math.max(8, 32 - hintIdx);
  if (v.localService) score += 2;
  return score;
}

function pickBestSystemVoice(
  voices: SpeechSynthesisVoice[],
  langCode: string,
  targetBcp47: string,
  persona: VoicePersona
): SpeechSynthesisVoice | undefined {
  const langLower = langCode.toLowerCase();
  const bcpLower = targetBcp47.toLowerCase();
  const matching = voices.filter(
    (v) =>
      v.lang.toLowerCase() === bcpLower ||
      v.lang.toLowerCase().startsWith(`${langLower}-`) ||
      v.lang.toLowerCase() === langLower
  );
  if (matching.length === 0) return undefined;

  const hints =
    persona === 'wizard'
      ? DEEP_WIZARD_VOICE_HINTS
      : persona === 'oracle' || persona === 'woman'
        ? FEMALE_VOICE_HINTS
        : persona === 'ghost'
          ? [...FEMALE_VOICE_HINTS.slice(0, 6), ...DEEP_WIZARD_VOICE_HINTS.slice(0, 6)]
          : MALE_VOICE_HINTS;

  return [...matching].sort((a, b) => scoreVoiceQuality(b, hints) - scoreVoiceQuality(a, hints))[0];
}

function getSystemVoicesReady(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.onvoiceschanged = null;
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.onvoiceschanged = done;
    window.setTimeout(done, 250);
  });
}

async function speakWithSystemSynthesis(
  cleanText: string,
  langCode: string,
  persona: VoicePersona,
  sessionId: number,
  onStart?: () => void,
  onEnd?: () => void,
  steadySlow = false,
  fallbackReason?: string
): Promise<boolean> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.info(
      `[Karmakura TTS] Last-resort fallback unavailable (no browser speechSynthesis) | lang=${langCode} | reason=${fallbackReason || 'neural unavailable'}`
    );
    jungleAudioEngine.setVoiceDucking(false);
    emitSyncState({
      active: false,
      text: '',
      charIndex: 0,
      progress: 0,
      persona,
      engine: 'idle',
      activeLang: langCode,
    });
    onEnd?.();
    return false;
  }

  try {
    const voices = await getSystemVoicesReady();
    if (sessionId !== speakSessionId) return false;

    const targetBcp47 = getSpeechLocaleForLang(langCode);
    const bestVoice = pickBestSystemVoice(voices, langCode, targetBcp47, persona);

    // STRICT LANGUAGE SAFETY: Never feed Thai/CJK/Hindi/Vietnamese text to an English system voice
    // (which produces unreadable gibberish). Only speak natively when a matching language voice exists.
    if (!bestVoice && langCode !== 'en') {
      console.info(
        `[Karmakura TTS] Skipped last-resort fallback (no native browser voice for ${targetBcp47}) | persona=${persona} | reason=${fallbackReason || 'neural unavailable'}`
      );
      jungleAudioEngine.setVoiceDucking(false);
      emitSyncState({
        active: false,
        text: '',
        charIndex: 0,
        progress: 0,
        persona,
        engine: 'idle',
        activeLang: langCode,
      });
      onEnd?.();
      return false;
    }

    const voiceLabel = bestVoice?.name || `default(${targetBcp47})`;
    console.info(
      `[Karmakura TTS] Playing last-resort fallback | engine=browser-speechSynthesis | voice=${voiceLabel} | persona=${persona} | lang=${targetBcp47} | reason=${fallbackReason || 'neural TTS unavailable'}`
    );

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetBcp47;

    const speedMul = VOICE_SPEED_MULTIPLIER[activeSpeed] ?? 1.0;
    if (persona === 'woman' || persona === 'oracle') {
      const base = steadySlow ? 0.87 : langCode === 'th' || langCode === 'he' ? 0.92 : 0.94;
      utterance.rate = Math.min(1.45, Math.max(0.65, base * speedMul));
      utterance.pitch = persona === 'oracle' ? 0.96 : 1.02;
      utterance.volume = 0.96;
    } else if (persona === 'ghost') {
      const base = steadySlow ? 0.78 : 0.84;
      utterance.rate = Math.min(1.35, Math.max(0.6, base * speedMul));
      utterance.pitch = 0.68;
      utterance.volume = 0.78;
    } else if (persona === 'man') {
      const base = steadySlow ? 0.84 : 0.9;
      utterance.rate = Math.min(1.45, Math.max(0.65, base * speedMul));
      utterance.pitch = 0.82;
      utterance.volume = 1.0;
    } else {
      // Deep authoritative wizard / sage voice
      const base = steadySlow ? 0.76 : 0.83;
      utterance.rate = Math.min(1.38, Math.max(0.62, base * speedMul));
      utterance.pitch = 0.72;
      utterance.volume = 1.0;
    }

    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    let boundaryFired = false;
    const startTime = Date.now();
    const charsPerSec =
      langCode === 'en' || langCode === 'es' || langCode === 'fr'
        ? 13.5 * utterance.rate
        : langCode === 'vi' || langCode === 'hi' || langCode === 'he'
          ? 11.5 * utterance.rate
          : langCode === 'th'
            ? 10.5 * utterance.rate
            : 7.5 * utterance.rate;
    const estDurationMs = Math.max(1600, (cleanText.length / Math.max(4, charsPerSec)) * 1000);

    utterance.onstart = () => {
      if (sessionId !== speakSessionId) return;
      jungleAudioEngine.setVoiceDucking(true);
      emitSyncState({
        active: true,
        text: cleanText,
        charIndex: 0,
        progress: 0,
        persona,
        engine: 'system',
        activeLang: langCode,
        provider: 'browser-speechSynthesis',
        tier: 'system',
        model: 'speechSynthesis',
        voice: voiceLabel,
      });
      onStart?.();

      clearFallbackTimer();
      fallbackProgressTimer = window.setInterval(() => {
        if (boundaryFired || sessionId !== speakSessionId) return;
        const ratio = Math.min(0.995, (Date.now() - startTime) / estDurationMs);
        emitSyncState({
          active: true,
          text: cleanText,
          charIndex: Math.floor(ratio * cleanText.length),
          progress: ratio,
          persona,
          engine: 'system',
          activeLang: langCode,
          provider: 'browser-speechSynthesis',
          tier: 'system',
          model: 'speechSynthesis',
          voice: voiceLabel,
        });
      }, 55);
    };

    utterance.onboundary = (event) => {
      if (sessionId !== speakSessionId) return;
      if (typeof event.charIndex === 'number') {
        boundaryFired = true;
        const idx = Math.min(cleanText.length, Math.max(0, event.charIndex));
        const charLength =
          typeof event.charLength === 'number' && event.charLength > 0
            ? event.charLength
            : undefined;
        emitSyncState({
          active: true,
          text: cleanText,
          charIndex: idx,
          charLength,
          progress: cleanText.length > 0 ? idx / cleanText.length : 0,
          persona,
          engine: 'system',
          activeLang: langCode,
          provider: 'browser-speechSynthesis',
          tier: 'system',
          model: 'speechSynthesis',
          voice: voiceLabel,
        });
      }
    };

    const finish = () => {
      if (sessionId !== speakSessionId) return;
      clearFallbackTimer();
      jungleAudioEngine.setVoiceDucking(false);
      emitSyncState({
        active: false,
        text: '',
        charIndex: 0,
        progress: 0,
        persona,
        engine: 'system',
        activeLang: langCode,
        provider: 'browser-speechSynthesis',
        tier: 'system',
        model: 'speechSynthesis',
        voice: voiceLabel,
      });
      onEnd?.();
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    clearFallbackTimer();
    jungleAudioEngine.setVoiceDucking(false);
    emitSyncState({
      active: false,
      text: '',
      charIndex: 0,
      progress: 0,
      persona,
      engine: 'system',
      activeLang: langCode,
      provider: 'browser-speechSynthesis',
      tier: 'system',
      model: 'speechSynthesis',
    });
    onEnd?.();
    return false;
  }
}

/**
 * Legacy synthetic sound effects remain intentionally silent.
 */
export function playSanctuaryTone(
  _kind: 'chime' | 'card' | 'wood' | 'crystal' | 'bell',
  _enabled: boolean
): void {
  // Intentionally silent
}

/**
 * Strict TTS Allowlist/Sanitizer:
 * Strips UI labels, stage directions, headers, card metadata, buttons, and
 * instructional prompts so read-aloud only speaks natural scripture or reflection.
 */
const TTS_UI_NOISE_PATTERNS: RegExp[] = [
  /\[[^\]]*\]/g,
  /\(\s*(?:pause|breathe|whisper|slowly|aloud|repeat|inhale|exhale|optional|tip|note|stage direction)[^)]*\)/gi,
  /\b(?:Study House Voice|Torah\s*&\s*Mussar Reflection|Scripture,\s*Context\s*&\s*Practice|Historical\s*&\s*Scriptural Context|One Simple Daily Practice|Boundary Note|Keep This Message|Mark Today['’]s Practice Complete|Complete Practice|Practice Completed Today|Bookmarks?|Bookmarked|Bookmark Verse|Save to Journal|Saved to Journal|Create 9:16 Illuminated Share Card|9:16 Card|Copy Citation|Show Hebrew|Hide Hebrew|Read Psalm 23 Slowly Aloud|Read Slowly Aloud|Recite Along|Line-by-Line Echo|Hebrew Only|English Only|No Hebrew voice installed)\b[:·\-—\s]*/gi,
  /[•●○▶⏸⏹■◆◇✦✨]/g,
  /\s*[·|]\s*/g,
];

export function sanitizeTtsText(raw: string): string {
  if (!raw) return '';
  let out = raw;
  for (const pattern of TTS_UI_NOISE_PATTERNS) {
    out = out.replace(pattern, ' ');
  }
  // Remove leading UI numbering like "01." / "02."
  out = out.replace(/^\s*\d{1,2}[.)]\s+/g, '');
  // Normalize Hebrew sof pasuq (׃) so TTS pauses cleanly instead of reading punctuation
  out = out.replace(/׃/g, '. ');
  out = out.replace(/\s+([,.;:!?])/g, '$1');
  out = out.replace(/\.{2,}/g, '.');
  out = out.replace(/\s+/g, ' ').trim();
  // Trim dangling leading separators left after stripping a header
  out = out.replace(/^[:\-—.,;\s]+/, '').trim();
  return out;
}

export interface SpeakableSegment {
  text: string;
  /** Explicit BCP-47 tag (e.g. 'he-IL', 'en-US') */
  lang: string;
  /** Optional explicit rate override (e.g. 0.78 for slow Hebrew recitation) */
  rate?: number;
  /** Pause duration after this segment before the next begins */
  pauseAfterMs?: number;
  persona?: VoicePersona;
}

const voiceAvailabilityCache = new Map<string, boolean>();

function findMatchingSystemVoice(
  voices: SpeechSynthesisVoice[],
  langTag: string
): SpeechSynthesisVoice | undefined {
  const norm = langTag.toLowerCase();
  const base = norm.split('-')[0];
  return (
    voices.find((v) => v.lang.toLowerCase() === norm) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(`${base}-`)) ||
    voices.find((v) => v.lang.toLowerCase() === base)
  );
}

export function hasInstalledVoiceForLangSync(langCode: string): boolean | null {
  const base = String(langCode || 'en').toLowerCase().split('-')[0];
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    return voiceAvailabilityCache.has(base) ? voiceAvailabilityCache.get(base)! : null;
  }
  const ok = Boolean(findMatchingSystemVoice(voices, langCode));
  voiceAvailabilityCache.set(base, ok);
  return ok;
}

export async function hasInstalledVoiceForLang(langCode: string): Promise<boolean> {
  const base = String(langCode || 'en').toLowerCase().split('-')[0];
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const voices = await getSystemVoicesReady();
  const ok = Boolean(findMatchingSystemVoice(voices, langCode));
  voiceAvailabilityCache.set(base, ok);
  return ok;
}

let activeSegmentPauseTimer: number | null = null;

function clearSegmentPauseTimer(): void {
  if (activeSegmentPauseTimer !== null) {
    window.clearTimeout(activeSegmentPauseTimer);
    activeSegmentPauseTimer = null;
  }
}

export interface SpeakSegmentsOptions {
  persona?: VoicePersona;
  onSegmentStart?: (index: number, segment: SpeakableSegment) => void;
  onMissingVoice?: (langCode: string) => void;
  onEnd?: () => void;
}

/**
 * Plays explicit language-tagged segments sequentially in a single pass.
 * Non-English segments (such as Hebrew `he-IL`) are skipped cleanly when no
 * native voice is installed so broken English phonetics are never spoken.
 */
export function speakSegments(
  segments: SpeakableSegment[],
  options: SpeakSegmentsOptions = {}
): { stop: () => void } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || segments.length === 0) {
    options.onEnd?.();
    return { stop: () => {} };
  }

  const persona = options.persona || activePersona;
  if (persona === 'off') {
    options.onEnd?.();
    return { stop: () => {} };
  }

  stopSpeaking();
  const sessionId = ++speakSessionId;
  let cancelled = false;

  const stop = () => {
    cancelled = true;
    clearSegmentPauseTimer();
    if (sessionId === speakSessionId) {
      stopSpeaking();
    }
  };

  void getSystemVoicesReady().then((voices) => {
    if (cancelled || sessionId !== speakSessionId) return;

    const runIndex = (idx: number) => {
      if (cancelled || sessionId !== speakSessionId) return;
      if (idx >= segments.length) {
        jungleAudioEngine.setVoiceDucking(false);
        emitSyncState({
          active: false,
          text: '',
          charIndex: 0,
          progress: 0,
          persona,
          engine: 'system',
          activeLang: currentSyncState.activeLang,
        });
        options.onEnd?.();
        return;
      }

      const seg = segments[idx];
      const segLangTag = seg.lang || 'en-US';
      const segLangCode = segLangTag.toLowerCase().split('-')[0];
      const cleanSegText = sanitizeTtsText(seg.text);

      if (!cleanSegText) {
        runIndex(idx + 1);
        return;
      }

      const segPersona = seg.persona || persona;
      const targetBcp47 =
        segLangTag.includes('-') ? segLangTag : getSpeechLocaleForLang(segLangCode);
      const bestVoice = pickBestSystemVoice(voices, segLangCode, targetBcp47, segPersona);

      // Strict language routing: never feed Hebrew or other non-English scripts to an English voice.
      if (!bestVoice && segLangCode !== 'en') {
        voiceAvailabilityCache.set(segLangCode, false);
        options.onMissingVoice?.(segLangCode);
        runIndex(idx + 1);
        return;
      }

      if (bestVoice) {
        voiceAvailabilityCache.set(segLangCode, true);
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanSegText);
        utterance.lang = targetBcp47;
        if (bestVoice) utterance.voice = bestVoice;

        const baseRate =
          typeof seg.rate === 'number'
            ? seg.rate
            : segLangCode === 'he'
              ? 0.8
              : 0.92;
        const speedMul = VOICE_SPEED_MULTIPLIER[activeSpeed] ?? 1.0;
        utterance.rate = Math.min(1.4, Math.max(0.6, baseRate * speedMul));
        utterance.pitch =
          segPersona === 'wizard'
            ? 0.78
            : segPersona === 'ghost'
              ? 0.72
              : segPersona === 'man'
                ? 0.85
                : 0.98;
        utterance.volume = 1.0;

        utterance.onstart = () => {
          if (cancelled || sessionId !== speakSessionId) return;
          jungleAudioEngine.setVoiceDucking(true);
          emitSyncState({
            active: true,
            text: cleanSegText,
            charIndex: 0,
            progress: idx / Math.max(1, segments.length),
            persona: segPersona,
            engine: 'system',
            activeLang: segLangCode,
            provider: 'browser-speechSynthesis',
            tier: 'system',
            model: 'speechSynthesis',
            voice: bestVoice?.name || `default(${targetBcp47})`,
          });
          options.onSegmentStart?.(idx, seg);
        };

        let advanced = false;
        const next = () => {
          if (advanced) return;
          advanced = true;
          if (cancelled || sessionId !== speakSessionId) return;
          const gap = Math.max(0, seg.pauseAfterMs ?? 0);
          if (gap > 0 && idx < segments.length - 1) {
            clearSegmentPauseTimer();
            activeSegmentPauseTimer = window.setTimeout(() => {
              activeSegmentPauseTimer = null;
              runIndex(idx + 1);
            }, gap);
          } else {
            runIndex(idx + 1);
          }
        };

        utterance.onend = next;
        utterance.onerror = next;
        window.speechSynthesis.speak(utterance);
      } catch {
        runIndex(idx + 1);
      }
    };

    runIndex(0);
  });

  return { stop };
}

/**
 * Speaks text aloud in 100% native pronunciation for the active language using
 * server-side Gemini 3.8 Flash Lite TTS routed through the parallel Dry/Wet
 * Mystic Chamber Web Audio graph (zero browser WASM freeze, zero Thai gibberish).
 *
 * - Dry Path (1.0) + Wet Mystic Chamber Path (Wizard ramps to 0.20 over 0.1s; Woman/Man 0).
 * - 432Hz/648Hz sacred singing-bowl chime + 0.65s lead-in for Wizard & Sacred Traditions.
 * - Smooth Jungle ASMR ducking (to 22% over 0.45s; swells back over 1.1s after 0.35s breath).
 */
export function speakText(
  text: string,
  lang: Language | 'he' | 'fr' | string,
  onStart?: () => void,
  onEnd?: () => void,
  personaOrOptions?: VoicePersona | SpeakOptions
): boolean {
  if (typeof window === 'undefined') {
    onEnd?.();
    return false;
  }

  const opts: SpeakOptions =
    typeof personaOrOptions === 'string'
      ? { persona: personaOrOptions }
      : personaOrOptions || {};

  const persona = opts.persona || activePersona;
  if (persona === 'off') {
    onEnd?.();
    return false;
  }
  const shouldPlayBowlChime = persona === 'wizard' || persona === 'ghost' || Boolean(opts.playBowlChime);
  const steadySlow = Boolean(opts.steadySlow);
  const sanitized = sanitizeTtsText(text);
  const rawText = resolveEnhancedSpeechText(sanitized);
  const langCode = String(lang || 'en').toLowerCase().slice(0, 2);
  const resolvedUserName = (opts.userName ?? readOnboardingState().name ?? '').trim();
  const supportedLang: Language = (
    ['th', 'ja', 'ko', 'zh', 'vi', 'hi', 'es', 'en'].includes(langCode) ? langCode : 'en'
  ) as Language;
  const cleanText = formatPersonalizedSpeech(rawText, resolvedUserName, supportedLang);

  stopSpeaking();
  const sessionId = ++speakSessionId;

  if (!cleanText) {
    onEnd?.();
    return false;
  }

  // Unlock AudioContext immediately on user gesture
  ensureMysticChamberGraph();
  // Smoothly duck Jungle ASMR ambience to 22%
  jungleAudioEngine.setVoiceDucking(true);

  const useBrowserFirst = activeEnginePreference === 'browser_first';
  const controller = useBrowserFirst ? null : new AbortController();
  activeFetchController = controller;

  let startedNotified = false;
  const notifyStartOnce = () => {
    if (startedNotified) return;
    startedNotified = true;
    onStart?.();
  };

  // Only hit server neural TTS when the user explicitly opts into Neural Voice mode.
  const neuralPromise = useBrowserFirst || !controller
    ? null
    : fetchServerNeuralBuffer(
        cleanText,
        langCode,
        persona,
        steadySlow,
        controller.signal
      );

  const launchVoice = () => {
    if (sessionId !== speakSessionId) return;

    if (!neuralPromise) {
      void speakWithSystemSynthesis(
        cleanText,
        langCode,
        persona,
        sessionId,
        notifyStartOnce,
        onEnd,
        steadySlow,
        'instant browser voice mode'
      );
      return;
    }

    emitSyncState({
      active: true,
      text: cleanText,
      charIndex: 0,
      progress: 0,
      persona,
      engine: 'loading_neural',
      activeLang: langCode,
    });
    notifyStartOnce();

    void neuralPromise.then((outcome) => {
      if (sessionId !== speakSessionId) return;
      if (outcome.entry) {
        playDecodedAudioBufferWithPersona(
          outcome.entry,
          Boolean(outcome.cached),
          persona,
          cleanText,
          langCode,
          sessionId,
          notifyStartOnce,
          onEnd
        );
      } else {
        void speakWithSystemSynthesis(
          cleanText,
          langCode,
          persona,
          sessionId,
          notifyStartOnce,
          onEnd,
          steadySlow,
          outcome.failureReason
        );
      }
    });
  };

  if (shouldPlayBowlChime) {
    playSacredBowlChime();
    emitSyncState({
      active: true,
      text: cleanText,
      charIndex: 0,
      progress: 0,
      persona,
      engine: useBrowserFirst ? 'system' : 'neural',
      activeLang: langCode,
    });
    notifyStartOnce();

    clearPendingChimeTimer();
    pendingChimeTimer = window.setTimeout(() => {
      pendingChimeTimer = null;
      launchVoice();
    }, 650);
    return true;
  }

  launchVoice();
  return true;
}

export function stopSpeaking(): void {
  speakSessionId += 1;
  clearPendingChimeTimer();
  clearFallbackTimer();
  clearSegmentPauseTimer();
  try {
    stopNeuralAudio();
  } catch {
    // ignore Web Audio stop errors
  }
  try {
    jungleAudioEngine.setVoiceDucking(false);
  } catch {
    // ignore audio ducking errors
  }
  emitSyncState({
    active: false,
    text: '',
    charIndex: 0,
    progress: 0,
    persona: activePersona,
    engine: currentSyncState.engine === 'idle' ? 'idle' : currentSyncState.engine,
    activeLang: currentSyncState.activeLang,
  });
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore SpeechSynthesis cancel errors
  }
}

/**
 * Plays a short, atmospheric sample line for testing the selected voice persona.
 */
export function previewVoicePersona(persona: VoicePersona, lang: Language = 'en'): boolean {
  if (persona === 'off') {
    stopSpeaking();
    return false;
  }
  const samples: Record<Exclude<VoicePersona, 'off'>, Record<Language, string>> = {
    wizard: {
      en: 'Step softly, traveler. The ancient constellations are listening.',
      th: 'ก้าวเข้ามาอย่างสงบเถิด ดวงดาวโบราณกำลังรับฟังเสียงของคุณ',
      ja: '静かに歩み寄りなさい。古の星々があなたの声を聴いています。',
      ko: '조용히 다가오세요. 고대의 별들이 당신의 이야기를 듣고 있습니다.',
      zh: '輕聲前行吧，古老的星辰正傾聽著你的心念。',
      vi: 'Hãy bước thật khẽ. Những vì sao cổ xưa đang lắng nghe bạn.',
      hi: 'शांत होकर आगे बढ़ो। प्राचीन नक्षत्र तुम्हारी पुकार सुन रहे हैं।',
      es: 'Avanza en silencio. Las constelaciones antiguas te escuchan.',
    },
    oracle: {
      en: 'Be still and notice what feels clear right now.',
      th: 'หายใจช้าๆ แล้วสังเกตสิ่งที่ใจคุณรู้ชัดเจนในเวลานี้',
      ja: '心を静め、今もっとも澄み渡る感覚に気づいてください。',
      ko: '마음을 고요히 하고 지금 가장 선명하게 느껴지는 것을 바라보세요.',
      zh: '靜下心來，感受此刻最清晰而溫柔的指引。',
      vi: 'Hãy tĩnh tâm và lắng nghe điều rõ ràng nhất lúc này.',
      hi: 'शांत रहो और महसूस करो कि अभी क्या सबसे स्पष्ट है।',
      es: 'Guarda silencio y observa lo que ahora se siente claro.',
    },
    ghost: {
      en: 'Listen closely… a whisper lingers beneath the candlelight.',
      th: 'ลองฟังให้ดี… มีเสียงกระซิบแผ่วเบาอยู่ใต้แสงเทียน',
      ja: '耳を澄ませて… 燭光の奥から小さな囁きが届いています。',
      ko: '귀를 기울여 보세요… 촛불 아래 낮은 속삭임이 남아 있습니다.',
      zh: '仔細聽……燭影深處傳來一絲低語。',
      vi: 'Lắng nghe thật kỹ… có tiếng thì thầm nơi ánh nến.',
      hi: 'ध्यान से सुनो… मोमबत्ती की लौ के नीचे एक फुसफुसाहट है।',
      es: 'Escucha de cerca… un susurro permanece bajo la vela.',
    },
    man: {
      en: 'Steady breath, steady mind. The path unfolds one step at a time.',
      th: 'ลมหายใจมั่นคง ใจสงบ เส้นทางจะค่อยๆ เปิดออกทีละก้าว',
      ja: '穏やかな呼吸と心で。道は一歩ずつ開けていきます。',
      ko: '차분한 호흡으로 걸어가세요. 길은 한 걸음씩 열립니다.',
      zh: '呼吸平穩，心念澄明，前路自會一步步展開。',
      vi: 'Hít thở vững vàng. Con đường sẽ mở ra từng bước một.',
      hi: 'स्थिर श्वास, शांत मन। मार्ग एक-एक कदम खुलता है।',
      es: 'Respiración firme y mente serena. El camino se abre paso a paso.',
    },
    woman: {
      en: 'Welcome back to your quiet space under the stars.',
      th: 'ยินดีต้อนรับกลับสู่พื้นที่สงบใต้แสงดาวของคุณ',
      ja: '星明かりの下の、静かなあなたの場所へおかえりなさい。',
      ko: '별빛 아래 고요한 당신의 공간에 오신 것을 환영합니다.',
      zh: '歡迎回到星光下的寧靜聖殿。',
      vi: 'Chào mừng bạn trở lại không gian bình yên dưới bầu trời sao.',
      hi: 'तारों के नीचे अपने शांत स्थान में आपका स्वागत है।',
      es: 'Bienvenido de nuevo a tu espacio sereno bajo las estrellas.',
    },
  };
  const line = samples[persona]?.[lang] || samples[persona]?.en || samples.wizard.en;
  return speakText(line, lang, undefined, undefined, { persona, playBowlChime: persona === 'wizard' });
}
