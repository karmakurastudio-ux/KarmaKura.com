/**
 * Local persistence for the sanctuary companion's bond & mood meter.
 * Tracks petting, treats, water, and bird interactions so returning users
 * feel their companion remember them — zero backend changes required.
 */

export type CompanionMood = 'sleepy' | 'curious' | 'happy' | 'bonded';

export interface CompanionBondState {
  bond: number; // 0..100
  lastCareAt: number; // epoch ms
  totalPets: number;
  totalTreats: number;
  totalWater: number;
  totalBirdChimes: number;
  lastAction: 'pet' | 'treat' | 'water' | 'bird' | null;
}

const STORAGE_KEY = 'karmakura.companion.bond.v1';

const DEFAULT_STATE: CompanionBondState = {
  bond: 36,
  lastCareAt: Date.now(),
  totalPets: 0,
  totalTreats: 0,
  totalWater: 0,
  totalBirdChimes: 0,
  lastAction: null,
};

type Listener = (next: CompanionBondState) => void;
const listeners = new Set<Listener>();

function clampBond(v: number): number {
  return Math.max(5, Math.min(100, Math.round(v)));
}

export function readCompanionBond(): CompanionBondState {
  if (typeof window === 'undefined') return { ...DEFAULT_STATE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<CompanionBondState>;
    const lastCareAt = typeof parsed.lastCareAt === 'number' ? parsed.lastCareAt : Date.now();
    // Gentle drift only after 36h untouched so returning users see a sleepy pet ready for care
    const elapsedHours = Math.max(0, (Date.now() - lastCareAt) / (1000 * 60 * 60));
    const decay = elapsedHours > 36 ? Math.min(18, Math.floor((elapsedHours - 36) / 12) * 3) : 0;
    return {
      bond: clampBond((typeof parsed.bond === 'number' ? parsed.bond : DEFAULT_STATE.bond) - decay),
      lastCareAt,
      totalPets: typeof parsed.totalPets === 'number' ? parsed.totalPets : 0,
      totalTreats: typeof parsed.totalTreats === 'number' ? parsed.totalTreats : 0,
      totalWater: typeof parsed.totalWater === 'number' ? parsed.totalWater : 0,
      totalBirdChimes: typeof parsed.totalBirdChimes === 'number' ? parsed.totalBirdChimes : 0,
      lastAction:
        parsed.lastAction === 'pet' ||
        parsed.lastAction === 'treat' ||
        parsed.lastAction === 'water' ||
        parsed.lastAction === 'bird'
          ? parsed.lastAction
          : null,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState(next: CompanionBondState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  listeners.forEach((fn) => fn(next));
}

export function recordCompanionCare(
  action: 'pet' | 'treat' | 'water' | 'bird'
): CompanionBondState {
  const cur = readCompanionBond();
  const delta = action === 'treat' ? 8 : action === 'water' ? 6 : action === 'pet' ? 4 : 2;
  const next: CompanionBondState = {
    bond: clampBond(cur.bond + delta),
    lastCareAt: Date.now(),
    totalPets: cur.totalPets + (action === 'pet' ? 1 : 0),
    totalTreats: cur.totalTreats + (action === 'treat' ? 1 : 0),
    totalWater: cur.totalWater + (action === 'water' ? 1 : 0),
    totalBirdChimes: cur.totalBirdChimes + (action === 'bird' ? 1 : 0),
    lastAction: action,
  };
  saveState(next);
  return next;
}

export function subscribeCompanionBond(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCompanionMood(state: CompanionBondState): CompanionMood {
  const elapsedHours = Math.max(0, (Date.now() - state.lastCareAt) / (1000 * 60 * 60));
  if (elapsedHours > 36 && state.bond < 55) return 'sleepy';
  if (state.bond >= 78) return 'bonded';
  if (state.bond >= 50) return 'happy';
  if (state.bond >= 26) return 'curious';
  return 'sleepy';
}

export function getCompanionMoodLabel(mood: CompanionMood): string {
  switch (mood) {
    case 'bonded':
      return 'Bonded';
    case 'happy':
      return 'Happy';
    case 'curious':
      return 'Curious';
    case 'sleepy':
    default:
      return 'Sleepy';
  }
}

export function pulseHaptic(pattern: number | number[] = 14): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore unsupported vibration API
  }
}
