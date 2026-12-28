import { LifeTopic, PortalId } from '../types';

/**
 * Privacy-Safe Anonymous Aggregate Trend Engine (Strictly Opt-In)
 *
 * Guarantees:
 * - Zero personal identifiers (no uid, email, name, DOB, IP, or raw free-text).
 * - Disabled by default until explicitly opted in by the user in Settings > Sanctuary.
 * - Aggregates strictly into coarse `season × macroRegion` counter buckets so it
 *   builds a clean B2B cultural/seasonal trend asset over time without tracking individuals.
 */

const OPT_IN_STORAGE_KEY = 'karmakura_anon_trends_optin_v1';
const AGGREGATE_STORAGE_KEY = 'karmakura_anon_trend_aggregates_v1';

export type SeasonId = 'winter' | 'spring' | 'summer' | 'autumn';
export type MacroRegionBucket =
  | 'East Asia'
  | 'Southeast Asia'
  | 'South Asia'
  | 'Europe'
  | 'Americas'
  | 'Middle East & Africa'
  | 'Oceania'
  | 'Global';

export interface AnonymousTrendBucket {
  bucketKey: string; // e.g. "2026-winter::East Asia"
  year: number;
  season: SeasonId;
  region: MacroRegionBucket;
  totalSignals: number;
  chambers: Partial<Record<PortalId, number>>;
  moods: Partial<Record<LifeTopic, number>>;
  minerals: Record<string, number>;
  traditions: Record<string, number>;
  keepsakeInterest: Record<string, number>;
  updatedMonth: string; // YYYY-MM only (no day/timestamp precision)
}

export interface AnonymousTrendArchive {
  schemaVersion: '1.0-zero-pii';
  buckets: Record<string, AnonymousTrendBucket>;
}

export interface AnonymousTrendSignalInput {
  chamber: PortalId;
  moodTopic?: LifeTopic;
  mineralId?: string;
  traditionId?: string;
  keepsakeTier?: 'complimentary' | 'tier_9' | 'tier_29' | 'tier_99';
}

type OptInListener = (enabled: boolean) => void;
const optInListeners = new Set<OptInListener>();

export function isAnonymousTrendsOptedIn(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(OPT_IN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAnonymousTrendsOptIn(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) {
      window.localStorage.setItem(OPT_IN_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(OPT_IN_STORAGE_KEY);
    }
  } catch {
    // ignore storage failures
  }
  optInListeners.forEach((cb) => cb(enabled));
}

export function subscribeAnonymousTrendsOptIn(listener: OptInListener): () => void {
  optInListeners.add(listener);
  return () => {
    optInListeners.delete(listener);
  };
}

export function resolveCurrentSeason(date: Date = new Date()): SeasonId {
  const m = date.getUTCMonth() + 1;
  if (m === 12 || m <= 2) return 'winter';
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  return 'autumn';
}

/**
 * Derives a coarse macro-region bucket strictly from the browser IANA timezone prefix.
 * Never reads GPS, IP, city, or user profile fields.
 */
export function resolveCoarseMacroRegion(): MacroRegionBucket {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (!tz) return 'Global';
    if (/^Asia\/(Tokyo|Seoul|Shanghai|Taipei|Hong_Kong|Macau|Chongqing|Harbin)/i.test(tz)) {
      return 'East Asia';
    }
    if (/^Asia\/(Bangkok|Ho_Chi_Minh|Saigon|Singapore|Jakarta|Manila|Kuala_Lumpur|Phnom_Penh|Yangon)/i.test(tz)) {
      return 'Southeast Asia';
    }
    if (/^Asia\/(Kolkata|Calcutta|Mumbai|Dhaka|Karachi|Colombo|Kathmandu)/i.test(tz)) {
      return 'South Asia';
    }
    if (/^Asia\/(Jerusalem|Tel_Aviv|Dubai|Riyadh|Qatar|Amman|Beirut)|^Africa\//i.test(tz)) {
      return 'Middle East & Africa';
    }
    if (/^Europe\//i.test(tz)) return 'Europe';
    if (/^America\//i.test(tz)) return 'Americas';
    if (/^(Australia|Pacific)\//i.test(tz)) return 'Oceania';
    return 'Global';
  } catch {
    return 'Global';
  }
}

export function loadAnonymousTrendArchive(): AnonymousTrendArchive {
  if (typeof window === 'undefined') {
    return { schemaVersion: '1.0-zero-pii', buckets: {} };
  }
  try {
    const raw = window.localStorage.getItem(AGGREGATE_STORAGE_KEY);
    if (!raw) return { schemaVersion: '1.0-zero-pii', buckets: {} };
    const parsed = JSON.parse(raw) as Partial<AnonymousTrendArchive>;
    if (parsed && typeof parsed.buckets === 'object' && parsed.buckets !== null) {
      return {
        schemaVersion: '1.0-zero-pii',
        buckets: parsed.buckets,
      };
    }
  } catch {
    // ignore malformed storage
  }
  return { schemaVersion: '1.0-zero-pii', buckets: {} };
}

export function clearAnonymousTrendArchive(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AGGREGATE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function sanitizeSlug(raw: string | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
  return cleaned || null;
}

/**
 * Records a strictly anonymized, aggregated signal into the coarse season × region bucket.
 * Immediately no-ops if the user has not explicitly opted in.
 */
export function recordAnonymousTrendSignal(input: AnonymousTrendSignalInput): void {
  if (typeof window === 'undefined' || !isAnonymousTrendsOptedIn()) return;

  const now = new Date();
  const year = now.getUTCFullYear();
  const season = resolveCurrentSeason(now);
  const region = resolveCoarseMacroRegion();
  const bucketKey = `${year}-${season}::${region}`;
  const updatedMonth = `${year}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;

  const archive = loadAnonymousTrendArchive();
  const existing: AnonymousTrendBucket = archive.buckets[bucketKey] || {
    bucketKey,
    year,
    season,
    region,
    totalSignals: 0,
    chambers: {},
    moods: {},
    minerals: {},
    traditions: {},
    keepsakeInterest: {},
    updatedMonth,
  };

  existing.totalSignals += 1;
  existing.updatedMonth = updatedMonth;
  existing.chambers[input.chamber] = (existing.chambers[input.chamber] || 0) + 1;

  if (input.moodTopic) {
    existing.moods[input.moodTopic] = (existing.moods[input.moodTopic] || 0) + 1;
  }

  const mineralKey = sanitizeSlug(input.mineralId);
  if (mineralKey) {
    existing.minerals[mineralKey] = (existing.minerals[mineralKey] || 0) + 1;
  }

  const traditionKey = sanitizeSlug(input.traditionId);
  if (traditionKey) {
    existing.traditions[traditionKey] = (existing.traditions[traditionKey] || 0) + 1;
  }

  if (input.keepsakeTier) {
    existing.keepsakeInterest[input.keepsakeTier] =
      (existing.keepsakeInterest[input.keepsakeTier] || 0) + 1;
  }

  archive.buckets[bucketKey] = existing;

  try {
    window.localStorage.setItem(AGGREGATE_STORAGE_KEY, JSON.stringify(archive));
  } catch {
    // ignore quota limits
  }
}

export function getAnonymousTrendSummaryStats(): {
  totalSignals: number;
  bucketCount: number;
  currentBucketKey: string;
} {
  const archive = loadAnonymousTrendArchive();
  const buckets = Object.values(archive.buckets);
  const now = new Date();
  const currentBucketKey = `${now.getUTCFullYear()}-${resolveCurrentSeason(now)}::${resolveCoarseMacroRegion()}`;
  return {
    totalSignals: buckets.reduce((acc, b) => acc + (b.totalSignals || 0), 0),
    bucketCount: buckets.length,
    currentBucketKey,
  };
}

export function downloadAnonymousTrendJson(): void {
  if (typeof window === 'undefined') return;
  const archive = loadAnonymousTrendArchive();
  const payload = {
    source: 'karmakura.com',
    exportedAtMonth: new Date().toISOString().slice(0, 7),
    privacyGuarantee: 'Zero PII · Strictly opt-in aggregated season x macro-region counts',
    ...archive,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `karmakura-anonymous-trends-${payload.exportedAtMonth}.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
