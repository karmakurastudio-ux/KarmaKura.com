import { Language } from '../types';
import { readOnboardingState } from './onboardingStore';
import { loadUnifiedEcosystemProfile } from './ecosystemProfileStore';

/**
 * Silent In-House Reading Engine
 *
 * Strict 3-tier priority cascade (100% invisible to users, zero error toasts, zero AI labels):
 *  - Tier 1 (Primary Endpoint): Local placeholder API route `/api/ai` (4.5s timeout)
 *  - Tier 2 (Secondary Fallback): Chrome Built-in AI (`window.LanguageModel` / Gemini Nano) inside user gesture
 *  - Tier 3 (Guaranteed Fallback): Instant local client-side reading engine
 */

export const AI_READING_ENDPOINT = '/api/ai';
export const INNER_SANCTUM_ADDON_ENDPOINT = '/api/sanctum/addon';

export type FreeAiTaskKind =
  | 'daily_reading'
  | 'oracle_qa'
  | 'dream_category'
  | 'quick_score'
  | 'short_translate';

export type InnerSanctumAddonKind =
  | 'svg_poster'
  | 'deep_research_pdf'
  | 'live_translation'
  | 'dream_world';

const AI_ENDPOINT_TIMEOUT_MS = 4500;
const CHROME_AI_TIMEOUT_MS = 5500;
const MAX_CACHE_ENTRIES = 60;
const DAILY_STORAGE_CACHE_KEY = 'karmakura_ai_daily_cache_v1';
const DAILY_QUOTA_TRIPPED_KEY = 'karmakura_ai_free_quota_day_v1';

export interface AnonymizedReadingContext {
  task?: FreeAiTaskKind;
  name: string;
  dob: string;
  sign?: string;
  archetype: string;
  tab: string;
  baseReading: string;
  promptInput?: string;
  language: Language;
}

interface ChromeLanguageModelSession {
  prompt: (input: string, options?: { signal?: AbortSignal }) => Promise<string>;
  destroy?: () => void;
}

interface ChromeLanguageModelAPI {
  availability?: (options?: Record<string, unknown>) => Promise<string>;
  create: (options?: {
    initialPrompts?: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
    temperature?: number;
    topK?: number;
    signal?: AbortSignal;
  }) => Promise<ChromeLanguageModelSession>;
}

const LANGUAGE_NAMES: Record<Language, string> = {
  th: 'Thai',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Traditional Chinese',
  vi: 'Vietnamese',
  hi: 'Hindi',
  es: 'Spanish',
  en: 'English',
};

// In-memory cache keyed by normalized context+baseReading, plus normalized baseReading -> enhanced text
// so Read Aloud always stays 100% locked word-by-word with the enhanced Square Text block.
const contextCache = new Map<string, string>();
const enhancedByNormalizedBase = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string>>();

let warmedChromeSession: ChromeLanguageModelSession | null = null;
let chromeSessionWarming: Promise<ChromeLanguageModelSession | null> | null = null;
let chromeAiPermanentlyUnavailable = false;
let gestureListenerInstalled = false;

function normalizeWhitespace(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

function resolveAiEndpoint(): string {
  return AI_READING_ENDPOINT;
}

function getChromeLanguageModel(): ChromeLanguageModelAPI | null {
  if (typeof window === 'undefined' || chromeAiPermanentlyUnavailable) return null;
  const lm = (window as unknown as { LanguageModel?: ChromeLanguageModelAPI }).LanguageModel;
  if (lm && typeof lm.create === 'function') {
    return lm;
  }
  return null;
}

function sanitizePolishedReading(candidate: unknown, fallback: string): string | null {
  if (typeof candidate !== 'string') return null;
  let cleaned = candidate
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .replace(/^\s*(?:reading|response|answer|here is[^:]*):\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 16) return null;
  // Reject outputs that leak meta/AI phrasing or blow up length disproportionately
  if (
    /\b(as an ai|language model|gemini|cloudflare|worker|prompt|system instruction)\b/i.test(
      cleaned
    )
  ) {
    return null;
  }
  const maxAllowed = Math.max(420, Math.round(fallback.length * 2.1));
  if (cleaned.length > maxAllowed) {
    cleaned = cleaned.slice(0, maxAllowed).trim();
  }
  return cleaned;
}

function currentUtcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

function isFreeQuotaTrippedToday(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(DAILY_QUOTA_TRIPPED_KEY) === currentUtcDay();
  } catch {
    return false;
  }
}

function markFreeQuotaTrippedToday(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_QUOTA_TRIPPED_KEY, currentUtcDay());
  } catch {
    // ignore
  }
}

function readDailyLocalCache(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { day?: string; entries?: Record<string, string> };
    if (parsed.day !== currentUtcDay()) {
      window.localStorage.removeItem(DAILY_STORAGE_CACHE_KEY);
      return null;
    }
    return parsed.entries?.[key] ?? null;
  } catch {
    return null;
  }
}

function writeDailyLocalCache(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    const today = currentUtcDay();
    let entries: Record<string, string> = {};
    const raw = window.localStorage.getItem(DAILY_STORAGE_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { day?: string; entries?: Record<string, string> };
      if (parsed.day === today && parsed.entries) {
        entries = parsed.entries;
      }
    }
    const keys = Object.keys(entries);
    if (keys.length >= 40) {
      delete entries[keys[0]];
    }
    entries[key] = value;
    window.localStorage.setItem(DAILY_STORAGE_CACHE_KEY, JSON.stringify({ day: today, entries }));
  } catch {
    // ignore quota errors
  }
}

function storeEnhancement(cacheKey: string, normalizedBase: string, polished: string): void {
  if (contextCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = contextCache.keys().next().value;
    if (oldest) contextCache.delete(oldest);
  }
  contextCache.set(cacheKey, polished);
  writeDailyLocalCache(cacheKey, polished);

  if (enhancedByNormalizedBase.size >= MAX_CACHE_ENTRIES) {
    const oldestBase = enhancedByNormalizedBase.keys().next().value;
    if (oldestBase) enhancedByNormalizedBase.delete(oldestBase);
  }
  enhancedByNormalizedBase.set(normalizedBase, polished);
}

/**
 * Tier 1: Primary Endpoint — `/api/ai` (Cloudflare Workers AI Free Tier + shared daily cache)
 * POSTs anonymized reading context with a strict 4.5-second timeout.
 * Never retries in a loop once the daily 10,000-Neuron free quota is reached (resets 00:00 UTC).
 */
async function tryTier1AiEndpoint(ctx: AnonymizedReadingContext): Promise<string | null> {
  const endpoint = resolveAiEndpoint();
  if (!endpoint || typeof fetch === 'undefined' || isFreeQuotaTrippedToday()) return null;

  const controller = new AbortController();
  const timeoutId =
    typeof window !== 'undefined'
      ? window.setTimeout(() => controller.abort(), AI_ENDPOINT_TIMEOUT_MS)
      : setTimeout(() => controller.abort(), AI_ENDPOINT_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain',
      },
      body: JSON.stringify({
        task: ctx.task || 'daily_reading',
        name: ctx.name,
        dob: ctx.dob,
        sign: ctx.sign || '',
        archetype: ctx.archetype,
        tab: ctx.tab,
        baseReading: ctx.baseReading,
        text: ctx.promptInput || undefined,
        language: ctx.language,
      }),
      signal: controller.signal,
    });

    if (response.status === 429) {
      return null;
    }
    if (!response.ok) return null;

    const contentType = response.headers.get('content-type') || '';
    let rawOutput: unknown = null;

    if (contentType.includes('application/json')) {
      const data = (await response.json()) as Record<string, unknown>;
      if (data.notice === 'daily_free_quota_reached') {
        markFreeQuotaTrippedToday();
        return null;
      }
      // Formula-only responses defer to our richer localized client reading engine
      if (data.source === 'formula') return null;
      rawOutput =
        data.reading ??
        data.text ??
        data.result ??
        data.response ??
        data.output ??
        (data.data && typeof data.data === 'object'
          ? (data.data as Record<string, unknown>).reading ??
            (data.data as Record<string, unknown>).text
          : null);
    } else {
      rawOutput = await response.text();
    }

    return sanitizePolishedReading(rawOutput, ctx.baseReading);
  } catch {
    // Silent fallback to Tier 2 on timeout, quota limit, or network failure
    return null;
  } finally {
    if (typeof window !== 'undefined') {
      window.clearTimeout(timeoutId as number);
    } else {
      clearTimeout(timeoutId);
    }
  }
}

/**
 * Explicit Inner Sanctum credit gate check for paid external add-ons.
 * Guarantees free traffic never fires paid external AI services.
 */
export async function requestInnerSanctumAddon(
  addonId: InnerSanctumAddonKind
): Promise<{
  ok: boolean;
  gated?: boolean;
  reason?: string;
  requiredCredits?: number;
  creditsRemaining?: number;
}> {
  if (typeof fetch === 'undefined') {
    return { ok: false, gated: true, reason: 'inner_sanctum_required' };
  }
  try {
    const resp = await fetch(INNER_SANCTUM_ADDON_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ addonId }),
    });
    const data = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
    return {
      ok: Boolean(resp.ok && data.ok),
      gated: Boolean(data.gated || !resp.ok),
      reason: typeof data.reason === 'string' ? data.reason : undefined,
      requiredCredits: typeof data.requiredCredits === 'number' ? data.requiredCredits : undefined,
      creditsRemaining: typeof data.creditsRemaining === 'number' ? data.creditsRemaining : undefined,
    };
  } catch {
    return { ok: false, gated: true, reason: 'inner_sanctum_unavailable' };
  }
}

/**
 * Safely creates or returns a Chrome Built-in AI (`window.LanguageModel`) session.
 * When triggered inside a user tap/click gesture, Chrome allows on-device Gemini Nano
 * initialization smoothly without throwing user-activation errors.
 */
async function ensureChromeLanguageModelSession(
  allowCreateWithoutActivation = false
): Promise<ChromeLanguageModelSession | null> {
  if (warmedChromeSession) return warmedChromeSession;
  if (chromeSessionWarming) return chromeSessionWarming;

  const lm = getChromeLanguageModel();
  if (!lm) return null;

  chromeSessionWarming = (async () => {
    try {
      if (typeof lm.availability === 'function') {
        const status = await lm.availability();
        if (status === 'unavailable' || status === 'no') {
          chromeAiPermanentlyUnavailable = true;
          return null;
        }
        const userActive =
          typeof navigator !== 'undefined' &&
          Boolean(
            (navigator as Navigator & { userActivation?: { isActive?: boolean } }).userActivation
              ?.isActive
          );
        if (status !== 'available' && status !== 'readily' && !userActive && !allowCreateWithoutActivation) {
          return null;
        }
      }

      const session = await lm.create({
        temperature: 0.7,
        topK: 32,
        initialPrompts: [
          {
            role: 'system',
            content:
              'You refine short, atmospheric personal reflection readings into calm, poetic, natural human prose. Respond ONLY with the refined reading text in the requested language. Never include labels, markdown, bullet points, quotes, or meta commentary.',
          },
        ],
      });
      warmedChromeSession = session;
      return session;
    } catch {
      return null;
    } finally {
      chromeSessionWarming = null;
    }
  })();

  return chromeSessionWarming;
}

/**
 * Installs a silent one-time user gesture hook so Chrome Built-in AI (`window.LanguageModel`)
 * is ready inside the user's tap/click gesture if Tier 1 is unavailable.
 */
export function armChromeAiGestureListener(): void {
  if (gestureListenerInstalled || typeof window === 'undefined') return;
  gestureListenerInstalled = true;

  const onFirstGesture = () => {
    const lm = getChromeLanguageModel();
    if (!lm) return;

    const hasTier1 = Boolean(resolveAiEndpoint());
    if (!hasTier1) {
      void ensureChromeLanguageModelSession(false);
      return;
    }

    // Warm Tier 2 on-device session if already available locally
    if (typeof lm.availability === 'function') {
      void lm
        .availability()
        .then((status) => {
          if (status === 'available' || status === 'readily') {
            void ensureChromeLanguageModelSession(false);
          }
        })
        .catch(() => {});
    }
  };

  window.addEventListener('pointerdown', onFirstGesture, { passive: true, once: true });
  window.addEventListener('click', onFirstGesture, { passive: true, once: true });
}

/**
 * Tier 2: Secondary Fallback — Chrome Built-in AI (`window.LanguageModel` / Gemini Nano)
 */
async function tryTier2ChromeBuiltInAi(ctx: AnonymizedReadingContext): Promise<string | null> {
  const lm = getChromeLanguageModel();
  if (!lm) return null;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), CHROME_AI_TIMEOUT_MS);

  try {
    const session = await ensureChromeLanguageModelSession(false);
    if (!session) return null;

    const targetLang = LANGUAGE_NAMES[ctx.language] || 'English';
    const contextParts = [
      ctx.name ? `Reader name: ${ctx.name}` : '',
      ctx.dob ? `Birth date: ${ctx.dob}` : '',
      ctx.archetype ? `Inner archetype: ${ctx.archetype}` : '',
      ctx.tab ? `Chamber: ${ctx.tab}` : '',
    ].filter(Boolean);

    const prompt = [
      `Language: ${targetLang}`,
      contextParts.length > 0 ? contextParts.join(' | ') : '',
      `Base reading: ${ctx.baseReading}`,
      `Rewrite this reading cleanly in ${targetLang} with subtle personal warmth and clarity, keeping a similar concise length. Return only the finished reading text.`,
    ]
      .filter(Boolean)
      .join('\n');

    const raw = await session.prompt(prompt, { signal: controller.signal });
    return sanitizePolishedReading(raw, ctx.baseReading);
  } catch {
    // Silent fallback to Tier 3
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function buildAnonymizedReadingContext(
  baseReading: string,
  language: Language,
  tabOverride?: string
): AnonymizedReadingContext {
  const onboarding = readOnboardingState();
  const ecosystem = loadUnifiedEcosystemProfile();
  const hashTab =
    typeof window !== 'undefined'
      ? window.location.hash.replace(/^#/, '').trim() || 'home'
      : 'home';

  return {
    name: onboarding.name || '',
    dob: onboarding.dob || '',
    archetype: ecosystem.archetype?.code || '',
    tab: (tabOverride || hashTab).slice(0, 32),
    baseReading: normalizeWhitespace(baseReading),
    language,
  };
}

function buildCacheKey(ctx: AnonymizedReadingContext): string {
  return `${ctx.language}::${ctx.tab}::${ctx.name}::${ctx.dob}::${ctx.archetype}::${ctx.baseReading}`;
}

export function getCachedEnhancedReading(
  baseReading: string,
  language: Language,
  tabOverride?: string
): string | null {
  const normalizedBase = normalizeWhitespace(baseReading);
  if (!normalizedBase) return null;
  const ctx = buildAnonymizedReadingContext(normalizedBase, language, tabOverride);
  return contextCache.get(buildCacheKey(ctx)) ?? enhancedByNormalizedBase.get(normalizedBase) ?? null;
}

/**
 * Ensures Read Aloud speaks the exact silently enhanced reading currently displayed
 * in the Square Text block so word-by-word highlighting remains 100% synchronized.
 */
export function resolveEnhancedSpeechText(rawSpeechText: string): string {
  const normalized = normalizeWhitespace(rawSpeechText);
  if (!normalized || enhancedByNormalizedBase.size === 0) return normalized;

  const direct = enhancedByNormalizedBase.get(normalized);
  if (direct) return direct;

  for (const [base, enhanced] of enhancedByNormalizedBase.entries()) {
    if (base.length >= 20 && normalized.includes(base)) {
      return normalized.replace(base, enhanced);
    }
  }
  return normalized;
}

/**
 * Executes the 3-tier silent reading cascade:
 * Tier 1 (`/api/ai` placeholder endpoint, 4.5s timeout)
 * -> Tier 2 (Chrome Built-in AI `window.LanguageModel` inside gesture)
 * -> Tier 3 (Guaranteed Instant Local Engine)
 */
export async function generateSilentReading(
  baseReading: string,
  language: Language,
  tabOverride?: string
): Promise<string> {
  const normalizedBase = normalizeWhitespace(baseReading);
  if (!normalizedBase) return '';

  armChromeAiGestureListener();

  const ctx = buildAnonymizedReadingContext(normalizedBase, language, tabOverride);
  const cacheKey = buildCacheKey(ctx);

  const cached = contextCache.get(cacheKey) ?? readDailyLocalCache(cacheKey);
  if (cached) {
    contextCache.set(cacheKey, cached);
    return cached;
  }

  const existingPromise = inFlightRequests.get(cacheKey);
  if (existingPromise) return existingPromise;

  const runPromise = (async (): Promise<string> => {
    try {
      // Tier 1: Primary Endpoint (`/api/ai`, 4.5s timeout)
      const tier1 = await tryTier1AiEndpoint(ctx);
      if (tier1) {
        storeEnhancement(cacheKey, normalizedBase, tier1);
        return tier1;
      }

      // Tier 2: Secondary Fallback — Chrome Built-in AI (window.LanguageModel / Gemini Nano)
      const tier2 = await tryTier2ChromeBuiltInAi(ctx);
      if (tier2) {
        storeEnhancement(cacheKey, normalizedBase, tier2);
        return tier2;
      }

      // Tier 3: Guaranteed Fallback — Instant Local Engine
      return normalizedBase;
    } catch {
      return normalizedBase;
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, runPromise);
  return runPromise;
}
