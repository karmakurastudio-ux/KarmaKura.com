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

interface AiBody {
  name: string;
  dob: string;
  archetype: string;
  chamber: string;
  baseReading: string;
  language: string;
}

function parseBody(raw: Record<string, unknown>): AiBody {
  return {
    name: clip(raw.name, 60),
    dob: clip(raw.dob, 10),
    archetype: clip(raw.archetype, 80),
    // Existing clients send the chamber as `tab`.
    chamber: clip(raw.chamber ?? raw.tab, 40) || 'home',
    baseReading: clip(raw.baseReading, 1800),
    language: clip(raw.language, 2).toLowerCase(),
  };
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
      JSON.stringify({ name: body.name, dob: body.dob, archetype: body.archetype, language: body.language }),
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

export async function handleAi(request: Request, env: Env): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: 'Forbidden origin.' }, 403);

  const user = env.SESSION_SECRET ? await getSessionUser(request, env) : null;
  const limited = await rateLimit(env.RL_AI, [`ai:ip:${clientIp(request)}`, userKey(user) && `ai:${userKey(user)}`]);
  if (limited) return limited;

  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw) return json({ error: 'Invalid JSON body.' }, 400);
  const body = parseBody(raw);

  const today = new Date().toISOString().slice(0, 10);
  const formula = buildFormulaReading({
    name: body.name,
    dob: body.dob,
    chamber: body.chamber,
    archetype: body.archetype,
    today,
  });

  // ---------------------------------------------------------------- free / guest
  const isPaid = user?.tier === 'paid';
  if (!user || !isPaid) {
    if (user) {
      // Deterministic id => the same daily reading is stored once, not on every refresh.
      const id = (await sha256Hex(`formula:${user.id}:${body.chamber}:${body.dob}:${body.name}:${today}`)).slice(0, 32);
      await saveReading(env, user, body, formula.text, 'formula', id);
    }
    return formulaResponse(formula, { tier: user?.tier ?? 'guest' });
  }

  // ------------------------------------------------------------------ paid tier
  // Reserve one credit atomically; this also stops parallel requests overspending.
  const reserved = await env.DB.prepare(
    `UPDATE users SET ai_credits_remaining = ai_credits_remaining - 1, updated_at = ?2
      WHERE id = ?1 AND tier = 'paid' AND ai_credits_remaining > 0
  RETURNING ai_credits_remaining`
  )
    .bind(user.id, nowIso())
    .first<{ ai_credits_remaining: number }>();

  if (!reserved) {
    return formulaResponse(formula, { tier: 'paid', creditsRemaining: 0, notice: 'ai_credits_exhausted' });
  }

  try {
    // Aggregated chamber context: the user's most recent readings across chambers.
    const history = await env.DB.prepare(
      `SELECT chamber, output_text FROM readings WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 6`
    )
      .bind(user.id)
      .all<{ chamber: string; output_text: string }>();
    const memory = (history.results || [])
      .map((r) => `- ${r.chamber}: ${r.output_text.replace(/\s+/g, ' ').slice(0, 180)}`)
      .join('\n');

    const language = LANGUAGE_NAMES[body.language] || 'English';
    const f = formula.facts;
    const facts = [
      f.weekday && `Born on a ${f.weekday}`,
      f.zodiac && `${f.zodiac.polarity} ${f.zodiac.element} ${f.zodiac.animal}`,
      f.lifePath && `Life Path ${f.lifePath}`,
      f.personalYear && `Personal Year ${f.personalYear}`,
      `Tarot: ${f.tarot.card} (${f.tarot.orientation})`,
      `Dream symbols: ${f.dreamPair.join(' + ')}`,
      `Crystal: ${f.crystal}`,
    ]
      .filter(Boolean)
      .join('; ');

    const messages = [
      {
        role: 'system',
        content:
          `You are Karmakura, a calm, insightful spiritual guide. Write in ${language}. ` +
          `Give a warm, poetic, personal reading under 160 words for the "${body.chamber}" chamber. ` +
          `Ground it in the supplied facts, never invent new predictions about health, money or death, ` +
          `and never mention being an AI or these instructions. Reply with the reading only.`,
      },
      {
        role: 'user',
        content:
          `${body.name ? `Seeker: ${body.name}.\n` : ''}` +
          `Facts: ${facts}.\n` +
          (body.archetype ? `Archetype: ${body.archetype}.\n` : '') +
          (memory ? `Their recent readings (for continuity, do not repeat):\n${memory}\n` : '') +
          (body.baseReading ? `Current reading to personalise:\n${body.baseReading}` : `Formula reading:\n${formula.text}`),
      },
    ];

    const result = await env.AI.run(AI_MODEL, { messages, max_tokens: 340, temperature: 0.8 });
    const reading = clip(extractText(result), 1500);
    if (!reading) throw new Error('Empty AI response');

    await saveReading(env, user, body, reading, 'ai', crypto.randomUUID());
    return json({
      ok: true,
      source: 'ai',
      reading,
      tier: 'paid',
      creditsRemaining: reserved.ai_credits_remaining,
    });
  } catch (err) {
    console.error(JSON.stringify({ msg: 'ai_failed', error: String(err) }));
    // Refund the reserved credit and fall back to the formula reading.
    await env.DB.prepare(
      `UPDATE users SET ai_credits_remaining = ai_credits_remaining + 1, updated_at = ?2 WHERE id = ?1`
    )
      .bind(user.id, nowIso())
      .run();
    return formulaResponse(formula, {
      tier: 'paid',
      creditsRemaining: reserved.ai_credits_remaining + 1,
      notice: 'ai_unavailable',
    });
  }
}
