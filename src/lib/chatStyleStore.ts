import { useEffect, useState } from 'react';
import { jungleAudioEngine } from './jungleAudioEngine';

export type ChatStyleMode = 'ios' | 'android';

const STORAGE_CHAT_STYLE_KEY = 'karmakura_chat_style_v1';

type Listener = (style: ChatStyleMode) => void;
const listeners = new Set<Listener>();

function isValidChatStyle(v: unknown): v is ChatStyleMode {
  return v === 'ios' || v === 'android';
}

let currentStyle: ChatStyleMode = (() => {
  if (typeof window === 'undefined') return 'ios';
  try {
    const saved = window.localStorage.getItem(STORAGE_CHAT_STYLE_KEY);
    if (isValidChatStyle(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'ios';
})();

export function getChatStyle(): ChatStyleMode {
  return currentStyle;
}

export function setChatStyle(next: ChatStyleMode): void {
  if (!isValidChatStyle(next) || next === currentStyle) return;
  currentStyle = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_CHAT_STYLE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }
  listeners.forEach((fn) => fn(next));
}

export function subscribeChatStyle(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useChatStyle(): [ChatStyleMode, (next: ChatStyleMode) => void] {
  const [style, setStyleState] = useState<ChatStyleMode>(() => getChatStyle());
  useEffect(() => {
    setStyleState(getChatStyle());
    return subscribeChatStyle(setStyleState);
  }, []);
  return [style, setChatStyle];
}

/* ============================================================================
   DISTINCT WEB AUDIO API SMS CHIMES (Zero external audio files)
   Obeys global Mute toggle (`jungleAudioEngine.getState().activeSoundscape === 'mute'`).
   ============================================================================ */

let sharedAudioCtx: AudioContext | null = null;

function getChimeAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const audioState = jungleAudioEngine.getState();
    // Respect global Silence / Mute toggle strictly
    if (audioState.activeSoundscape === 'mute') return null;
    if (!sharedAudioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Low-volume outgoing message sound:
 * - iOS: crisp soft upward pop
 * - Android: gentle muted wooden tap
 */
export function playChatSendChime(style: ChatStyleMode): void {
  const ctx = getChimeAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (style === 'ios') {
      // Soft upward bubble pop
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.085);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else {
      // Gentle muted tap
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(290, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.055);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    }
  } catch {
    // Non-fatal audio safeguard
  }
}

/**
 * Low-volume incoming affirming reply chime:
 * - iOS: crisp glassy ascending 3-note tri-tone chime
 * - Android: warm mellow 2-note wooden/kalimba chime
 */
export function playChatReceiveChime(style: ChatStyleMode): void {
  const ctx = getChimeAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    if (style === 'ios') {
      // Crisp, glassy ascending 3-note tri-tone chime (C6 -> E6 -> G6)
      const notes = [1046.5, 1318.51, 1567.98];
      notes.forEach((freq, idx) => {
        const onset = now + idx * 0.075;
        const dur = 0.28;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const env = ctx.createGain();
        const overtoneGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, onset);

        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, onset);
        overtoneGain.gain.setValueAtTime(0.18, onset);

        env.gain.setValueAtTime(0.0001, onset);
        env.gain.linearRampToValueAtTime(0.048, onset + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0001, onset + dur);

        osc.connect(env);
        overtone.connect(overtoneGain);
        overtoneGain.connect(env);
        env.connect(ctx.destination);

        osc.start(onset);
        overtone.start(onset);
        osc.stop(onset + dur + 0.02);
        overtone.stop(onset + dur + 0.02);
      });
    } else {
      // Warm, mellow 2-note wooden/kalimba chime (G4 -> C5)
      const notes = [392.0, 523.25];
      notes.forEach((freq, idx) => {
        const onset = now + idx * 0.11;
        const dur = 0.34;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, onset);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.996, onset + dur);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1150, onset);

        env.gain.setValueAtTime(0.0001, onset);
        env.gain.linearRampToValueAtTime(0.068, onset + 0.014);
        env.gain.exponentialRampToValueAtTime(0.0001, onset + dur);

        osc.connect(filter);
        filter.connect(env);
        env.connect(ctx.destination);

        osc.start(onset);
        osc.stop(onset + dur + 0.03);
      });
    }
  } catch {
    // Non-fatal audio safeguard
  }
}
