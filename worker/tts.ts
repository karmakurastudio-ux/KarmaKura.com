import { getSessionUser } from './auth';
import { clientIp, clip, isSameOrigin, json, rateLimit, toHex, userKey } from './util';

const MAX_TTS_CHARS = 600;

type Persona = 'woman' | 'man' | 'wizard';

// Neural voices by language. Everything else (and any failure) falls back to the browser voice.
//   en -> Deepgram Aura-1 (named speakers)
//   es -> Deepgram Aura-2 (Spanish)
//   zh/ja/ko -> MeloTTS. NOTE: Cloudflare lists MeloTTS as deprecated (2026-11-20); it is attempted
//   best-effort and falls back to browser speech if the model has been retired.
const AURA1_SPEAKER: Record<Persona, string> = { woman: 'asteria', man: 'orion', wizard: 'zeus' };

/** Browser (free) response. The frontend speaks with window.speechSynthesis at a calm 0.9 rate. */
function browserMode(reason: string): Response {
  return json({
    mode: 'browser',
    // Kept for compatibility with the existing client fallback handling.
    fallback: 'browser',
    engine: 'system',
    rate: 0.9,
    rateLimited: false,
    reason,
  });
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

/** Workers AI TTS models return a Response, a stream, raw bytes or `{ audio: base64 }` depending on the model. */
async function toAudioBytes(result: unknown): Promise<Uint8Array<ArrayBuffer> | null> {
  if (!result) return null;
  if (result instanceof Response) return new Uint8Array(await result.arrayBuffer());
  if (result instanceof ReadableStream) return new Uint8Array(await new Response(result).arrayBuffer());
  if (result instanceof ArrayBuffer) return new Uint8Array(result);
  if (result instanceof Uint8Array) return new Uint8Array(result);
  const audio = (result as { audio?: unknown }).audio;
  if (typeof audio === 'string') return base64ToBytes(audio);
  return null;
}

export async function handleTts(request: Request, env: Env): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: 'Forbidden origin.' }, 403);

  const user = env.SESSION_SECRET ? await getSessionUser(request, env) : null;
  const limited = await rateLimit(env.RL_TTS, [`tts:ip:${clientIp(request)}`, userKey(user) && `tts:${userKey(user)}`]);
  if (limited) return limited;

  // FREE / guest: never touches Workers AI.
  if (!user || user.tier !== 'paid') return browserMode('free_tier');

  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const text = clip(raw?.text, MAX_TTS_CHARS);
  if (!text) return json({ error: 'Text is required for speech generation.' }, 400);
  const lang = clip(raw?.lang, 2).toLowerCase() || 'en';
  const persona = (['woman', 'man', 'wizard'].includes(String(raw?.persona)) ? raw?.persona : 'woman') as Persona;

  try {
    let model: string;
    let input: Record<string, unknown>;
    if (lang === 'en') {
      model = '@cf/deepgram/aura-1';
      input = { text, speaker: AURA1_SPEAKER[persona], encoding: 'mp3' };
    } else if (lang === 'es') {
      model = '@cf/deepgram/aura-2-es';
      input = { text, encoding: 'mp3' };
    } else if (lang === 'zh' || lang === 'ja' || lang === 'ko') {
      model = '@cf/myshell-ai/melotts';
      input = { prompt: text, lang };
    } else {
      return browserMode('language_not_supported_by_neural_tts');
    }

    // Some audio models only honour the raw-response option; fall back to the default output shape.
    const run = env.AI.run.bind(env.AI) as (m: string, i: unknown, o?: unknown) => Promise<unknown>;
    const result = await run(model, input, { returnRawResponse: true }).catch(() => run(model, input));
    const bytes = await toAudioBytes(result);
    if (!bytes || bytes.byteLength === 0) return browserMode('neural_tts_empty');

    // Optional binary streaming for non-JSON clients.
    if ((request.headers.get('Accept') || '').includes('audio/mpeg')) {
      return new Response(bytes, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
    }
    return json({
      mode: 'neural',
      audioBase64: bytesToBase64(bytes),
      contentType: 'audio/mpeg',
      model,
      tier: 'eco',
      voice: model.includes('aura-1') ? AURA1_SPEAKER[persona] : 'default',
      lang,
      // Stable digest so the client can cache decoded audio.
      digest: toHex(await crypto.subtle.digest('SHA-256', bytes)).slice(0, 16),
    });
  } catch (err) {
    console.error(JSON.stringify({ msg: 'tts_failed', error: String(err) }));
    return browserMode('neural_tts_unavailable');
  }
}
