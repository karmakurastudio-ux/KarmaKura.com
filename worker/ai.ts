import { buildFormulaReading, type FormulaReading } from '../shared/formulaEngine';
import { getSessionUser, type SessionUser } from './auth';
import {
  clientIp,
  clip,
  isSameOrigin,
  json,
  nowIso,
  rateLimit,
  sha256Hex,
  userKey,
} from './util';

export const AI_MODEL = '@cf/meta/llama-3.1-8b-instruct-fp8-fast';

/** Cloudflare Workers AI free allowance: 10,000 Neurons/day resetting at 00:00 UTC. */
const DAILY_FREE_NEURON_LIMIT = 10_000;
/** Conservative circuit-breaker ceiling to avoid overrunning the daily free tier. */
const DAILY_FREE_NEURON_SAFE_CAP = 9_600;
const NEURON_BUDGET_CACHE_ORIGIN = 'https://karmakura.internal/neuron-budget';
const AI_RESPONSE_CACHE_ORIGIN = 'https://karmakura.internal/ai-cache';

const LANGUAGE_NAMES: Record<string, string> = {
  th: 'Thai',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Traditional Chinese',
  vi: 'Vietnamese',
  hi: 'Hindi',
  es: 'Spanish',
  en: 'English',
};

export type FreeAiTask =
  | 'daily_reading'
  | 'oracle_qa'
  | 'dream_category'
  | 'quick_score'
  | 'short_translate';

export type InnerSanctumAddonId =
  | 'svg_poster'
  | 'deep_research_pdf'
  | 'live_translation'
  | 'dream_world';

interface TaskPolicy {
  maxTokens: number;
  temperature: number;
  estimatedNeurons: number;
  structuredJson: boolean;
}

/**
 * Tight per-task token & Neuron budgets to preserve the 10,000 daily free Neurons.
 * Structured tasks disable chain-of-thought reasoning and return compact JSON only.
 */
const FREE_TASK_POLICIES: Record<FreeAiTask, TaskPolicy> = {
  daily_reading: { maxTokens: 170, temperature: 0.72, estimatedNeurons: 48, structuredJson: false },
  oracle_qa: { maxTokens: 110, temperature: 0.65, estimatedNeurons: 34, structuredJson: false },
  dream_category: { maxTokens: 90, temperature: 0.2, estimatedNeurons: 28, structuredJson: true },
  quick_score: { maxTokens: 90, temperature: 0.2, estimatedNeurons: 28, structuredJson: true },
  short_translate: { maxTokens: 120, temperature: 0.2, estimatedNeurons: 32, structuredJson: false },
};

export const INNER_SANCTUM_ADDONS: Record<
  InnerSanctumAddonId,
  { creditCost: number; label: string }
> = {
  svg_poster: { creditCost: 2, label: 'Editable Layered SVG Poster' },
  deep_research_pdf: { creditCost: 3, label: 'Deep Research PDF Report' },
  live_translation: { creditCost: 2, label: 'Real-Time Audio Live Translation' },
  dream_world: { creditCost: 3, label: 'Playable Dream World' },
};

interface AiBody {
  task: FreeAiTask;
  name: string;
  dob: string;
  sign: string;
  archetype: string;
  chamber: string;
  baseReading: string;
  promptInput: string;
  language: string;
}

// Per-isolate fast memory mirror (complements Cloudflare Cache API so bursts never re-burn Neurons)
const isolateNeuronBudget = { day: '', used: 0, tripped: false };
const isolateResponseCache = new Map<string, { day: string; payload: Record<string, unknown> }>();
const MAX_ISOLATE_CACHE = 120;

function utcDayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

function nextUtcMidnightIso(now = new Date()): string {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
  return next.toISOString();
}

function secondsUntilUtcMidnight(now = new Date()): number {
  const nextMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0);
  return Math.max(60, Math.ceil((nextMs - now.getTime()) / 1000));
}

function parseTask(rawTask: unknown): FreeAiTask {
  const candidate = String(rawTask ?? '').trim().toLowerCase();
  if (
    candidate === 'daily_reading' ||
    candidate === 'oracle_qa' ||
    candidate === 'dream_category' ||
    candidate === 'quick_score' ||
    candidate === 'short_translate'
  ) {
    return candidate;
  }
  return 'daily_reading';
}

function parseBody(raw: Record<string, unknown>): AiBody {
  const lang = clip(raw.targetLang ?? raw.language, 2).toLowerCase();
  return {
    task: parseTask(raw.task),
    name: clip(raw.name, 60),
    dob: clip(raw.dob, 10),
    sign: clip(raw.sign, 24).toLowerCase(),
    archetype: clip(raw.archetype, 80),
    // Existing clients send the chamber as `tab`.
    chamber: clip(raw.chamber ?? raw.tab, 40) || 'home',
    baseReading: clip(raw.baseReading, 900),
    promptInput: clip(raw.question ?? raw.dreamText ?? raw.text ?? '', 360),
    language: LANGUAGE_NAMES[lang] ? lang : 'en',
  };
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err ?? '');
  return /\b429\b|neuron|quota|limit|rate.?limit|exceeded/i.test(msg);
}

function getDefaultCache(): Cache | null {
  try {
    const c = (caches as unknown as { default?: Cache }).default;
    return c ?? null;
  } catch {
    return null;
  }
}

async function readDailyNeuronState(day: string): Promise<{ used: number; tripped: boolean }> {
  if (isolateNeuronBudget.day !== day) {
    isolateNeuronBudget.day = day;
    isolateNeuronBudget.used = 0;
    isolateNeuronBudget.tripped = false;
  }
  const cache = getDefaultCache();
  if (!cache) return { used: isolateNeuronBudget.used, tripped: isolateNeuronBudget.tripped };

  try {
    const hit = await cache.match(new Request(`${NEURON_BUDGET_CACHE_ORIGIN}/${day}`));
    if (hit) {
      const parsed = (await hit.json()) as { used?: number; tripped?: boolean };
      const used = Math.max(isolateNeuronBudget.used, Number(parsed.used || 0));
      const tripped = Boolean(isolateNeuronBudget.tripped || parsed.tripped || used >= DAILY_FREE_NEURON_SAFE_CAP);
      isolateNeuronBudget.used = used;
      isolateNeuronBudget.tripped = tripped;
      return { used, tripped };
    }
  } catch {
    // ignore cache read failures
  }
  return { used: isolateNeuronBudget.used, tripped: isolateNeuronBudget.tripped };
}

async function recordDailyNeurons(day: string, delta: number, forceTrip = false): Promise<void> {
  if (isolateNeuronBudget.day !== day) {
    isolateNeuronBudget.day = day;
    isolateNeuronBudget.used = 0;
    isolateNeuronBudget.tripped = false;
  }
  isolateNeuronBudget.used = Math.min(DAILY_FREE_NEURON_LIMIT, isolateNeuronBudget.used + Math.max(0, delta));
  if (forceTrip || isolateNeuronBudget.used >= DAILY_FREE_NEURON_SAFE_CAP) {
    isolateNeuronBudget.tripped = true;
  }

  const cache = getDefaultCache();
  if (!cache) return;
  try {
    const ttl = secondsUntilUtcMidnight();
    await cache.put(
      new Request(`${NEURON_BUDGET_CACHE_ORIGIN}/${day}`),
      new Response(JSON.stringify({ used: isolateNeuronBudget.used, tripped: isolateNeuronBudget.tripped }), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${ttl}`,
        },
      })
    );
  } catch {
    // ignore cache write failures
  }
}

async function readCachedAiResponse(
  cacheKey: string,
  day: string
): Promise<Record<string, unknown> | null> {
  const mem = isolateResponseCache.get(cacheKey);
  if (mem && mem.day === day) {
    return mem.payload;
  }
  const cache = getDefaultCache();
  if (!cache) return null;
  try {
    const hit = await cache.match(new Request(`${AI_RESPONSE_CACHE_ORIGIN}/${cacheKey}`));
    if (!hit) return null;
    const payload = (await hit.json()) as Record<string, unknown>;
    if (isolateResponseCache.size >= MAX_ISOLATE_CACHE) {
      const oldest = isolateResponseCache.keys().next().value;
      if (oldest) isolateResponseCache.delete(oldest);
    }
    isolateResponseCache.set(cacheKey, { day, payload });
    return payload;
  } catch {
    return null;
  }
}

async function writeCachedAiResponse(
  cacheKey: string,
  day: string,
  payload: Record<string, unknown>
): Promise<void> {
  if (isolateResponseCache.size >= MAX_ISOLATE_CACHE) {
    const oldest = isolateResponseCache.keys().next().value;
    if (oldest) isolateResponseCache.delete(oldest);
  }
  isolateResponseCache.set(cacheKey, { day, payload });

  const cache = getDefaultCache();
  if (!cache) return;
  try {
    const ttl = secondsUntilUtcMidnight();
    await cache.put(
      new Request(`${AI_RESPONSE_CACHE_ORIGIN}/${cacheKey}`),
      new Response(JSON.stringify(payload), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${ttl}`,
        },
      })
    );
  } catch {
    // ignore cache write failures
  }
}

async function saveReading(
  env: Env,
  user: SessionUser,
  body: AiBody,
  output: string,
  source: 'formula' | 'ai',
  id: string
): Promise<void> {
  await env.DB.prepare(
    `INSERT OR IGNORE INTO readings (id, user_id, chamber, input_json, output_text, source, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
  )
    .bind(
      id,
      user.id,
      body.chamber,
      JSON.stringify({
        task: body.task,
        name: body.name,
        dob: body.dob,
        sign: body.sign,
        archetype: body.archetype,
        language: body.language,
      }),
      output,
      source,
      nowIso()
    )
    .run();
}

function formulaResponse(reading: FormulaReading, extra: Record<string, unknown> = {}): Response {
  return json({ ok: true, source: 'formula', reading: reading.text, facts: reading.facts, ...extra });
}

function extractText(result: unknown): string {
  if (typeof result === 'string') return result;
  const r = result as {
    response?: string;
    choices?: Array<{ message?: { content?: string } }>;
  } | null;
  return r?.response ?? r?.choices?.[0]?.message?.content ?? '';
}

function tryParseCompactJson(raw: string): Record<string, unknown> | null {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(raw.slice(start, end + 1));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // ignore malformed JSON
  }
  return null;
}

function buildCompactMessages(
  body: AiBody,
  formula: FormulaReading,
  memory: string
): Array<{ role: 'system' | 'user'; content: string }> {
  const language = LANGUAGE_NAMES[body.language] || 'English';
  const f = formula.facts;
  const compactFacts = [
    f.weekday && `Day:${f.weekday}`,
    f.zodiac && `Zodiac:${f.zodiac.element} ${f.zodiac.animal}`,
    body.sign && `Sign:${body.sign}`,
    f.lifePath && `LP:${f.lifePath}`,
    f.personalYear && `PY:${f.personalYear}`,
    `Card:${f.tarot.card}(${f.tarot.orientation})`,
    `Stone:${f.crystal}`,
  ]
    .filter(Boolean)
    .join('|');

  switch (body.task) {
    case 'oracle_qa':
      return [
        {
          role: 'system',
          content:
            `Renaissance Codex oracle in ${language}, inspired by Leonardo da Vinci's notebooks: sharp, contemplative, poetic, grounded in keen observation, proportion, symbolism, and unsentimental truth. ` +
            `Reply in 2 concise sentences (<=65 words). Never use pastel wellness clichés, generic weather/morning-dew filler, medical/legal/financial claims, or AI self-reference.`,
        },
        {
          role: 'user',
          content:
            `Chamber:${body.chamber}|${compactFacts}\n` +
            `Question:${body.promptInput || body.baseReading.slice(0, 220)}`,
        },
      ];

    case 'dream_category':
      return [
        {
          role: 'system',
          content:
            `No reasoning. Return ONLY valid compact JSON in ${language} in a sharp, contemplative Da Vinci notebook tone: ` +
            `{"category":"water|flight|shadow|home|journey|nature|other","tone":"calm|hopeful|releasing|curious","summary":"<=22 words","symbols":["s1","s2"]}.`,
        },
        {
          role: 'user',
          content: `Dream:${body.promptInput || body.baseReading.slice(0, 260)}`,
        },
      ];

    case 'quick_score':
      return [
        {
          role: 'system',
          content:
            `No reasoning. Return ONLY valid compact JSON in ${language}: ` +
            `{"harmony":0-100,"clarity":0-100,"momentum":0-100,"note":"<=18 words"}.`,
        },
        {
          role: 'user',
          content: `Seeker:${body.name || 'Guest'}|DOB:${body.dob || 'none'}|${compactFacts}`,
        },
      ];

    case 'short_translate':
      return [
        {
          role: 'system',
          content: `Translate faithfully into natural ${language}. Return translation text only.`,
        },
        {
          role: 'user',
          content: body.promptInput || body.baseReading.slice(0, 320),
        },
      ];

    case 'daily_reading':
    default:
      return [
        {
          role: 'system',
          content:
            `Karmakura Renaissance Codex oracle in ${language}, modeled on Leonardo da Vinci's notebooks: poetic, precise, contemplative, grounded in observation, symbolism, and unsentimental truth. ` +
            `Write a personal "${body.chamber}" reading under 95 words using supplied facts only. Forbid soft wellness clichés, generic weather/morning-dew filler, health/money/death predictions, or AI mention. Reading text only.`,
        },
        {
          role: 'user',
          content:
            `${body.name ? `Name:${body.name}|` : ''}${compactFacts}` +
            `${body.archetype ? `|Type:${body.archetype}` : ''}\n` +
            `${memory ? `Prior:${memory}\n` : ''}` +
            `Seed:${(body.baseReading || formula.text).slice(0, 420)}`,
        },
      ];
  }
}

export async function handleAi(request: Request, env: Env): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: 'Forbidden origin.' }, 403);

  const user = env.SESSION_SECRET ? await getSessionUser(request, env) : null;
  const limited = await rateLimit(env.RL_AI, [`ai:ip:${clientIp(request)}`, userKey(user) && `ai:${userKey(user)}`]);
  if (limited) return limited;

  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw) return json({ error: 'Invalid JSON body.' }, 400);
  const body = parseBody(raw);

  const today = utcDayKey();
  const formula = buildFormulaReading({
    name: body.name,
    dob: body.dob,
    chamber: body.chamber,
    archetype: body.archetype,
    today,
  });

  // Shared daily cache key: dob/sign + chamber + task + lang + YYYY-MM-DD (+ input hash for Q&A/dreams/translations)
  const inputFingerprint =
    body.task === 'daily_reading' || body.task === 'quick_score'
      ? `${body.dob || body.sign || 'anon'}:${body.archetype}`
      : await sha256Hex(`${body.dob || body.sign}:${body.promptInput || body.baseReading.slice(0, 260)}`);

  const cacheKey = (
    await sha256Hex(`v3:${today}:${body.task}:${body.chamber}:${body.language}:${inputFingerprint}`)
  ).slice(0, 40);

  const cachedPayload = await readCachedAiResponse(cacheKey, today);
  if (cachedPayload) {
    return json({
      ...cachedPayload,
      cached: true,
      tier: user?.tier ?? 'free',
    });
  }

  // Check daily 10,000-Neuron free tier budget circuit breaker (resets 00:00 UTC)
  const policy = FREE_TASK_POLICIES[body.task];
  const budgetState = await readDailyNeuronState(today);
  if (!env.AI || budgetState.tripped || budgetState.used + policy.estimatedNeurons > DAILY_FREE_NEURON_SAFE_CAP) {
    if (user) {
      const id = (await sha256Hex(`formula:${user.id}:${body.chamber}:${body.dob}:${body.name}:${today}`)).slice(0, 32);
      await saveReading(env, user, body, formula.text, 'formula', id);
    }
    return formulaResponse(formula, {
      tier: user?.tier ?? 'free',
      task: body.task,
      notice: 'daily_free_quota_reached',
      resetAtUtc: nextUtcMidnightIso(),
      message: 'Today’s free oracle radiance has reached its daily limit and refreshes at 00:00 UTC. Showing your timeless sanctuary formula reading.',
    });
  }

  // Optional compact continuity memory for signed-in paid users only (never burns extra D1 reads for guests)
  let memory = '';
  if (user && user.tier === 'paid') {
    const history = await env.DB.prepare(
      `SELECT chamber, output_text FROM readings WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 3`
    )
      .bind(user.id)
      .all<{ chamber: string; output_text: string }>();
    memory = (history.results || [])
      .map((r) => `${r.chamber}:${r.output_text.replace(/\s+/g, ' ').slice(0, 90)}`)
      .join(' ; ');
  }

  try {
    const messages = buildCompactMessages(body, formula, memory);
    const aiInput: Record<string, unknown> = {
      messages,
      max_tokens: policy.maxTokens,
      temperature: policy.temperature,
    };
    if (policy.structuredJson) {
      aiInput.response_format = { type: 'json_object' };
    }

    const result = await env.AI.run(AI_MODEL, aiInput as Parameters<Ai['run']>[1]);
    const rawOutput = clip(extractText(result), 900);
    if (!rawOutput) throw new Error('Empty AI response');

    await recordDailyNeurons(today, policy.estimatedNeurons, false);

    const structured = policy.structuredJson ? tryParseCompactJson(rawOutput) : null;
    const readingText = structured
      ? clip(String(structured.summary ?? structured.note ?? rawOutput), 400)
      : rawOutput;

    const payload: Record<string, unknown> = {
      ok: true,
      source: 'ai_free',
      task: body.task,
      reading: readingText,
      structured,
      facts: formula.facts,
      cached: false,
    };

    await writeCachedAiResponse(cacheKey, today, payload);

    if (user) {
      const id = (await sha256Hex(`ai:${user.id}:${body.task}:${body.chamber}:${today}:${cacheKey}`)).slice(0, 32);
      await saveReading(env, user, body, readingText, 'ai', id);
    }

    return json({
      ...payload,
      tier: user?.tier ?? 'free',
    });
  } catch (err) {
    const quotaHit = isQuotaError(err);
    console.error(JSON.stringify({ msg: 'ai_free_fallback', task: body.task, quotaHit, error: String(err) }));
    if (quotaHit) {
      await recordDailyNeurons(today, DAILY_FREE_NEURON_LIMIT, true);
    }
    return formulaResponse(formula, {
      tier: user?.tier ?? 'free',
      task: body.task,
      notice: quotaHit ? 'daily_free_quota_reached' : 'ai_unavailable',
      resetAtUtc: quotaHit ? nextUtcMidnightIso() : undefined,
      message: quotaHit
        ? 'Today’s free oracle radiance has reached its daily limit and refreshes at 00:00 UTC. Showing your timeless sanctuary formula reading.'
        : undefined,
    });
  }
}

/**
 * Inner Sanctum Paid Add-On Gate (`POST /api/sanctum/addon`).
 * Strictly requires an authenticated Inner Sanctum (`tier = 'paid'`) account with sufficient
 * Candlelight Credits (`ai_credits_remaining`) before any paid external AI execution is allowed.
 * Free/guest traffic is rejected cleanly with zero external API calls.
 */
export async function handleSanctumAddon(request: Request, env: Env): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: 'Forbidden origin.' }, 403);

  const user = env.SESSION_SECRET ? await getSessionUser(request, env) : null;
  const limited = await rateLimit(env.RL_AI, [
    `sanctum:ip:${clientIp(request)}`,
    userKey(user) && `sanctum:${userKey(user)}`,
  ]);
  if (limited) return limited;

  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw) return json({ error: 'Invalid JSON body.' }, 400);

  const addonId = clip(raw.addonId, 32) as InnerSanctumAddonId;
  const addonSpec = INNER_SANCTUM_ADDONS[addonId];
  if (!addonSpec) {
    return json({ error: 'Unknown Inner Sanctum add-on.' }, 400);
  }

  // Strict server-side gate: never permit free or guest users to trigger paid external APIs
  if (!user || user.tier !== 'paid') {
    return json(
      {
        ok: false,
        gated: true,
        reason: 'inner_sanctum_required',
        addonId,
        requiredCredits: addonSpec.creditCost,
        creditsRemaining: user?.ai_credits_remaining ?? 0,
      },
      403
    );
  }

  // Atomic credit reservation in D1 prevents race conditions and overspending
  const reserved = await env.DB.prepare(
    `UPDATE users
        SET ai_credits_remaining = ai_credits_remaining - ?2, updated_at = ?3
      WHERE id = ?1 AND tier = 'paid' AND ai_credits_remaining >= ?2
     RETURNING ai_credits_remaining`
  )
    .bind(user.id, addonSpec.creditCost, nowIso())
    .first<{ ai_credits_remaining: number }>();

  if (!reserved) {
    return json(
      {
        ok: false,
        gated: true,
        reason: 'insufficient_candlelight_credits',
        addonId,
        requiredCredits: addonSpec.creditCost,
        creditsRemaining: user.ai_credits_remaining,
      },
      402
    );
  }

  return json({
    ok: true,
    authorized: true,
    addonId,
    label: addonSpec.label,
    creditsCharged: addonSpec.creditCost,
    creditsRemaining: reserved.ai_credits_remaining,
  });
}
