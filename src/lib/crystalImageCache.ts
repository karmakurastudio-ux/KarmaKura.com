export type CrystalImageStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface CrystalImageState {
  status: CrystalImageStatus;
  src: string | null;
  error: string | null;
  cached?: boolean;
}

const STORAGE_PREFIX = 'karmakura_crystal_img_v1:';
const INDEX_KEY = 'karmakura_crystal_img_v1_index';
const MAX_LOCAL_ENTRIES = 16;

const memoryCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<{ imageUrl: string; cached: boolean }>>();

export function getCrystalCacheKey(mineralIdOrName: string): string {
  return mineralIdOrName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function readIndex(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function writeIndex(keys: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INDEX_KEY, JSON.stringify(keys));
  } catch {
    // ignore storage quota errors
  }
}

export function readCachedCrystalImage(mineralIdOrName: string): string | null {
  const key = getCrystalCacheKey(mineralIdOrName);
  if (!key) return null;

  const memHit = memoryCache.get(key);
  if (memHit) return memHit;

  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (stored && stored.startsWith('data:image/')) {
        memoryCache.set(key, stored);
        return stored;
      }
    } catch {
      // ignore storage access errors
    }
  }
  return null;
}

export function evictCachedCrystalImage(mineralIdOrName: string): void {
  const key = getCrystalCacheKey(mineralIdOrName);
  if (!key) return;
  memoryCache.delete(key);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      writeIndex(readIndex().filter((k) => k !== key));
    } catch {
      // ignore
    }
  }
}

function writeCachedCrystalImage(key: string, dataUrl: string): void {
  if (!key || !dataUrl.startsWith('data:image/')) return;
  memoryCache.set(key, dataUrl);

  if (typeof window === 'undefined') return;

  const index = readIndex().filter((k) => k !== key);
  index.push(key);

  // Trim oldest entries before writing
  while (index.length > MAX_LOCAL_ENTRIES) {
    const oldest = index.shift();
    if (oldest) {
      try {
        window.localStorage.removeItem(`${STORAGE_PREFIX}${oldest}`);
      } catch {
        // ignore
      }
    }
  }

  // Attempt write, evicting older cached crystal photos if localStorage quota is full
  while (index.length >= 1) {
    try {
      window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, dataUrl);
      writeIndex(index);
      return;
    } catch {
      const oldest = index.shift();
      if (!oldest || oldest === key) return;
      try {
        window.localStorage.removeItem(`${STORAGE_PREFIX}${oldest}`);
      } catch {
        // ignore
      }
    }
  }
}

export interface CrystalImageRequestParams {
  mineralId: string;
  mineralName: string;
  mineralFormula: string;
  colorHint?: string;
  forceRefresh?: boolean;
}

export async function requestCrystalImage(
  params: CrystalImageRequestParams
): Promise<{ imageUrl: string; cached: boolean }> {
  const key = getCrystalCacheKey(params.mineralId || params.mineralName);
  if (!key) {
    throw new Error('Missing mineral identifier for image generation.');
  }

  if (!params.forceRefresh) {
    const cached = readCachedCrystalImage(key);
    if (cached) {
      return { imageUrl: cached, cached: true };
    }
    const existing = inFlightRequests.get(key);
    if (existing) {
      return existing;
    }
  } else {
    evictCachedCrystalImage(key);
  }

  const task = (async () => {
    const resp = await fetch('/api/crystal/image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mineralId: params.mineralId,
        mineralName: params.mineralName,
        mineralFormula: params.mineralFormula,
        colorHint: params.colorHint || '',
        forceRefresh: Boolean(params.forceRefresh),
      }),
    });

    const data = (await resp.json().catch(() => ({}))) as {
      imageUrl?: string;
      cached?: boolean;
      error?: string;
    };

    if (!resp.ok) {
      throw new Error(
        data.error || `Unable to load crystal specimen photograph (HTTP ${resp.status}).`
      );
    }

    if (!data.imageUrl || typeof data.imageUrl !== 'string' || !data.imageUrl.startsWith('data:image/')) {
      throw new Error('Server returned an invalid crystal image response.');
    }

    writeCachedCrystalImage(key, data.imageUrl);
    return { imageUrl: data.imageUrl, cached: Boolean(data.cached) };
  })().finally(() => {
    inFlightRequests.delete(key);
  });

  inFlightRequests.set(key, task);
  return task;
}
