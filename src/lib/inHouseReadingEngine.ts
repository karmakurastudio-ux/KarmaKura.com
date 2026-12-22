import { Language } from '../types';
import { readOnboardingState } from './onboardingStore';
import { loadUnifiedEcosystemProfile } from './ecosystemProfileStore';

/**
 * Silent In-House Reading Engine
 *
 * Strict 3-tier priority cascade (100% invisible to users, zero error toasts, zero AI labels):
 *  - Tier 1 (Production Primary): Cloudflare Workers AI via CLOUDFLARE_AI_ENDPOINT / VITE_CLOUDFLARE_AI_ENDPOINT (4.5s timeout)
 *  - Tier 2 (Secondary Fallback): Chrome Built-in AI (`window.LanguageModel` / Gemini Nano) inside user gesture
 *  - Tier 3 (Guaranteed Fallback): Instant local client-side reading engine
 */

export const CLOUDFLARE_AI_ENDPOINT: string = (
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_CLOUDFLARE_AI_ENDPOINT) ||
  ''
).trim();

const CLOUDFLARE_TIMEOUT_MS = 4500;
const CHROME_AI_TIMEOUT_MS = 5500;
const MAX_CACHE_ENTRIES = 60;

export interface AnonymizedReadingContext {
  name: string;
  dob: string;
  archetype: string;
  tab: string;
  baseReading: string;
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

function resolveCloudflareEndpoint(): string {
  const fromEnv = CLOUDFLARE_AI_ENDPOINT;
  const fromGlobal =
    typeof globalThis !== 'undefined'
      ? (
          (globalThis as unknown as { CLOUDFLARE_AI_ENDPOINT?: string })
            .CLOUDFLARE_AI_ENDPOINT || ''
        ).trim()
      : '';
  const candidate = fromEnv || fromGlobal;
  if (!candidate) return '';
  if (
    candidate.startsWith('https://') ||
    candidate.startsWith('http://') ||
    candidate.startsWith('/')
  ) {
    return candidate;
  }
  return '';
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

function storeEnhancement(cacheKey: string, normalizedBase: string, polished: string): void {
  if (contextCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = contextCache.keys().next().value;
    if (oldest) contextCache.delete(oldest);
  }
  contextCache.set(cacheKey, polished);

  if (enhancedByNormalizedBase.size >= MAX_CACHE_ENTRIES) {
    const oldestBase = enhancedByNormalizedBase.keys().next().value;
    if (oldestBase) enhancedByNormalizedBase.delete(oldestBase);
  }
  enhancedByNormalizedBase.set(normalizedBase, polished);
}

/**
 * Tier 1: Production Primary — Cloudflare Workers AI
 * POSTs anonymized reading context with a strict 4.5-second timeout.
 */
async function tryTier1Cloudflare(ctx: AnonymizedReadingContext): Promise<string | null> {
  const endpoint = resolveCloudflareEndpoint();
  if (!endpoint || typeof fetch === 'undefined') return null;

  const controller = new AbortController();
  const timeoutId =
    typeof window !== 'undefined'
      ? window.setTimeout(() => controller.abort(), CLOUDFLARE_TIMEOUT_MS)
      : setTimeout(() => controller.abort(), CLOUDFLARE_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain',
      },
      body: JSON.stringify({
        name: ctx.name,
        dob: ctx.dob,
        archetype: ctx.archetype,
        tab: ctx.tab,
        baseReading: ctx.baseReading,
        language: ctx.language,
      }),
      signal: controller.signal,
    });

    if (!response.ok) return null;

    const contentType = response.headers.get('content-type') || '';
    let rawOutput: unknown = null;

    if (contentType.includes('application/json')) {
      const data = (await response.json()) as Record<string, unknown>;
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

    const hasTier1 = Boolean(resolveCloudflareEndpoint());
    if (!hasTier1) {
      void ensureChromeLanguageModelSession(false);
      return;
    }

    // If Tier 1 is configured, only warm Tier 2 on-device session if already available locally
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
 * Tier 1 (Cloudflare Workers AI, 4.5s timeout)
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

  const cached = contextCache.get(cacheKey);
  if (cached) return cached;

  const existingPromise = inFlightRequests.get(cacheKey);
  if (existingPromise) return existingPromise;

  const runPromise = (async (): Promise<string> => {
    try {
      // Tier 1: Production Primary — Cloudflare Workers AI (4.5s timeout)
      const tier1 = await tryTier1Cloudflare(ctx);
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
