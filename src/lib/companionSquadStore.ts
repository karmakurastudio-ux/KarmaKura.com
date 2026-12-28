import { useEffect, useState } from 'react';
import type { LivingAnimalKind, LivingBirdKind } from '../components/LivingSanctuaryAnimals';

export type ActiveGroundSpecies = Exclude<LivingAnimalKind, 'none'>;
export type ActiveBirdSpecies = Exclude<LivingBirdKind, 'none'>;

export const MAX_GROUND_SQUAD = 3;
export const MAX_BIRD_SQUAD = 2;

export interface CompanionSquadState {
  groundIds: ActiveGroundSpecies[];
  birdIds: ActiveBirdSpecies[];
}

const STORAGE_KEY = 'karmakura_companion_squad_v1';

const DEFAULT_SQUAD: CompanionSquadState = {
  groundIds: ['golden'],
  birdIds: ['robin', 'dino_bird'],
};

const VALID_GROUND_SET = new Set<string>([
  'golden',
  'wolf',
  'fox',
  'shepherd',
  'cat',
  'rabbit',
  'capybara',
  'turtle',
  'snail',
]);

const VALID_BIRD_SET = new Set<string>([
  'raven',
  'crow',
  'owl',
  'robin',
  'mystic_bird',
  'dino_bird',
]);

function sanitizeSquad(raw: unknown): CompanionSquadState {
  if (!raw || typeof raw !== 'object') return DEFAULT_SQUAD;
  const obj = raw as Partial<CompanionSquadState>;
  const groundIds = Array.isArray(obj.groundIds)
    ? Array.from(
        new Set(obj.groundIds.filter((id): id is ActiveGroundSpecies => VALID_GROUND_SET.has(String(id))))
      ).slice(0, MAX_GROUND_SQUAD)
    : DEFAULT_SQUAD.groundIds;
  const birdIds = Array.isArray(obj.birdIds)
    ? Array.from(
        new Set(obj.birdIds.filter((id): id is ActiveBirdSpecies => VALID_BIRD_SET.has(String(id))))
      ).slice(0, MAX_BIRD_SQUAD)
    : DEFAULT_SQUAD.birdIds;
  return { groundIds, birdIds };
}

let cachedSquad: CompanionSquadState = (() => {
  if (typeof window === 'undefined') return DEFAULT_SQUAD;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SQUAD;
    return sanitizeSquad(JSON.parse(raw));
  } catch {
    return DEFAULT_SQUAD;
  }
})();

type SquadListener = (next: CompanionSquadState) => void;
const listeners = new Set<SquadListener>();

function persistAndEmit(next: CompanionSquadState) {
  cachedSquad = sanitizeSquad(next);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedSquad));
    } catch {
      // ignore storage quota errors
    }
  }
  listeners.forEach((fn) => fn(cachedSquad));
}

export function loadCompanionSquad(): CompanionSquadState {
  return cachedSquad;
}

export function setCompanionSquad(next: CompanionSquadState): void {
  persistAndEmit(next);
}

export function toggleGroundCompanion(id: ActiveGroundSpecies): { added: boolean; capped: boolean } {
  const cur = cachedSquad.groundIds;
  if (cur.includes(id)) {
    persistAndEmit({ ...cachedSquad, groundIds: cur.filter((x) => x !== id) });
    return { added: false, capped: false };
  }
  if (cur.length >= MAX_GROUND_SQUAD) {
    // Rotate oldest out so one-tap switching always feels responsive
    const rotated = [...cur.slice(1), id];
    persistAndEmit({ ...cachedSquad, groundIds: rotated });
    return { added: true, capped: true };
  }
  persistAndEmit({ ...cachedSquad, groundIds: [...cur, id] });
  return { added: true, capped: false };
}

export function toggleSkyBird(id: ActiveBirdSpecies): { added: boolean; capped: boolean } {
  const cur = cachedSquad.birdIds;
  if (cur.includes(id)) {
    persistAndEmit({ ...cachedSquad, birdIds: cur.filter((x) => x !== id) });
    return { added: false, capped: false };
  }
  if (cur.length >= MAX_BIRD_SQUAD) {
    const rotated = [...cur.slice(1), id];
    persistAndEmit({ ...cachedSquad, birdIds: rotated });
    return { added: true, capped: true };
  }
  persistAndEmit({ ...cachedSquad, birdIds: [...cur, id] });
  return { added: true, capped: false };
}

export function clearGroundSquad(): void {
  persistAndEmit({ ...cachedSquad, groundIds: [] });
}

export function clearBirdSquad(): void {
  persistAndEmit({ ...cachedSquad, birdIds: [] });
}

export function subscribeCompanionSquad(listener: SquadListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCompanionSquad() {
  const [squad, setSquad] = useState<CompanionSquadState>(() => loadCompanionSquad());
  useEffect(() => {
    setSquad(loadCompanionSquad());
    return subscribeCompanionSquad(setSquad);
  }, []);
  return {
    squad,
    maxGround: MAX_GROUND_SQUAD,
    maxBird: MAX_BIRD_SQUAD,
    toggleGround: toggleGroundCompanion,
    toggleBird: toggleSkyBird,
    clearGround: clearGroundSquad,
    clearBirds: clearBirdSquad,
    setSquad: setCompanionSquad,
  };
}
