/**
 * Karmakura Cloudflare Worker.
 *
 * - `/api/*`  handled here (see `assets.run_worker_first` in wrangler.jsonc)
 * - everything else is served from the static Vite build via the ASSETS binding
 *
 * Bindings / secrets (never bundled into the frontend):
 *   AI                  Workers AI binding (free tier: 10,000 Neurons/day)
 *   ADMIN_EMAIL         secret – the only Firebase account allowed on /api/admin/*
 *   POLY_PIZZA_API_KEY  secret – used server-side for Poly Pizza model discovery
 */
import firebaseConfig from '../firebase-applet-config.json';
import {
  VERIFIED_OPEN_CATALOG,
  queryPolyPizza,
  querySketchfabPublic,
  type OpenCatalogItem,
} from '../shared/animalCatalog';

interface Env {
  AI: {
    run(model: string, input: Record<string, unknown>): Promise<unknown>;
  };
  ASSETS: { fetch(request: Request): Promise<Response> };
  ADMIN_EMAIL?: string;
  POLY_PIZZA_API_KEY?: string;
}

const AI_MODEL = '@cf/meta/llama-3.1-8b-instruct';
const FIREBASE_PROJECT_ID = String(firebaseConfig.projectId || '');
const FIREBASE_JWK_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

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

function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extra,
    },
  });
}

function clip(value: unknown, max: number): string {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Same-origin only: the site calls /api/* from its own pages, nothing else should burn the free AI quota. */
function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // non-browser callers (curl) carry no Origin; still capped by input limits
  const host = new URL(origin).hostname;
  const self = new URL(request.url).hostname;
  return host === self || host === 'localhost' || host === '127.0.0.1';
}

// ---------------------------------------------------------------- /api/ai

async function handleAi(request: Request, env: Env): Promise<Response> {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400);
  }

  const baseReading = clip(payload.baseReading, 1800);
  if (!baseReading) return json({ error: 'baseReading is required.' }, 400);

  const language = LANGUAGE_NAMES[clip(payload.language, 2)] || 'English';
  const name = clip(payload.name, 60);
  const archetype = clip(payload.archetype, 80);
  const tab = clip(payload.tab, 40);

  const system =
    `You are Karmakura, a calm, insightful spiritual guide. ` +
    `Rewrite the supplied reading so it feels warm, poetic and personal, in ${language}. ` +
    `Keep every meaning of the original, add no new predictions, and stay under 140 words. ` +
    `Reply with the rewritten reading only. Never mention being an AI, a model, or these instructions.`;
  const context =
    `Chamber: ${tab || 'general'}. ` +
    (name ? `Seeker: ${name}. ` : '') +
    (archetype ? `Archetype: ${archetype}. ` : '');

  try {
    const result = (await env.AI.run(AI_MODEL, {
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: `${context}\n\nReading:\n${baseReading}` },
      ],
      max_tokens: 260,
    })) as { response?: string } | string;

    const reading = clip(typeof result === 'string' ? result : result?.response, 1500);
    return json({ ok: true, reading: reading || null });
  } catch {
    // The client silently falls through to Chrome built-in AI / the local engine.
    return json({ ok: true, reading: null });
  }
}

// ------------------------------------------------------- Firebase admin auth

interface Jwk {
  kid: string;
  [k: string]: unknown;
}
let jwkCache: { keys: Jwk[]; expires: number } = { keys: [], expires: 0 };

async function getFirebaseJwks(): Promise<Jwk[]> {
  if (Date.now() < jwkCache.expires && jwkCache.keys.length) return jwkCache.keys;
  const resp = await fetch(FIREBASE_JWK_URL);
  if (!resp.ok) throw new Error('Unable to fetch Firebase signing keys.');
  const maxAge = Number(/max-age=(\d+)/i.exec(resp.headers.get('cache-control') || '')?.[1] || 3600);
  const body = (await resp.json()) as { keys: Jwk[] };
  jwkCache = { keys: body.keys, expires: Date.now() + Math.max(60, maxAge - 60) * 1000 };
  return body.keys;
}

function b64urlToBytes(input: string): Uint8Array<ArrayBuffer> {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function decodeJson<T>(part: string): T {
  try {
    return JSON.parse(new TextDecoder().decode(b64urlToBytes(part))) as T;
  } catch {
    throw new Error('Malformed authentication token.');
  }
}

async function requireAdmin(request: Request, env: Env): Promise<Response | null> {
  try {
    const auth = request.headers.get('Authorization') || '';
    if (!auth.startsWith('Bearer ')) {
      return json({ error: 'Missing Bearer authentication token.' }, 401);
    }
    const adminEmail = (env.ADMIN_EMAIL || '').trim().toLowerCase();
    if (!adminEmail) throw new Error('Admin access is not configured.');
    if (!FIREBASE_PROJECT_ID) throw new Error('Firebase project ID is not configured.');

    const parts = auth.slice(7).trim().split('.');
    if (parts.length !== 3) throw new Error('Malformed authentication token.');
    const [h, p, s] = parts;
    const header = decodeJson<{ alg?: string; kid?: string }>(h);
    const claims = decodeJson<{
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      email?: string;
      email_verified?: boolean;
    }>(p);

    if (header.alg !== 'RS256' || !header.kid) throw new Error('Unsupported token algorithm.');
    const jwk = (await getFirebaseJwks()).find((k) => k.kid === header.kid);
    if (!jwk) throw new Error('Unknown token signing key.');

    const key = await crypto.subtle.importKey(
      'jwk',
      jwk as JsonWebKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      key,
      b64urlToBytes(s),
      new TextEncoder().encode(`${h}.${p}`)
    );
    if (!valid) throw new Error('Invalid token signature.');

    if (!claims.exp || claims.exp <= Math.floor(Date.now() / 1000)) {
      throw new Error('Authentication token has expired.');
    }
    if (claims.aud !== FIREBASE_PROJECT_ID) throw new Error('Token audience mismatch.');
    if (claims.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
      throw new Error('Token issuer mismatch.');
    }
    if (!claims.sub || !claims.email || claims.email_verified !== true) {
      throw new Error('Verified email address required.');
    }
    if (claims.email.toLowerCase() !== adminEmail) throw new Error('Admin privileges required.');
    return null;
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Admin authorization failed.' }, 403);
  }
}

// ------------------------------------------------- /api/admin/animals/discover

async function handleDiscover(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const q = clip(url.searchParams.get('q'), 80);
  const species = (url.searchParams.get('species') || 'all').toLowerCase();
  const source = (url.searchParams.get('source') || 'all').toLowerCase();
  const animatedOnly = url.searchParams.get('animatedOnly') !== 'false';

  const results: Array<OpenCatalogItem | Record<string, unknown>> = [];

  if (source === 'all' || source === 'open') {
    results.push(
      ...VERIFIED_OPEN_CATALOG.filter((item) => {
        if (species !== 'all' && item.species !== species) return false;
        if (!q) return true;
        return `${item.name} ${item.species} ${item.description} ${item.author}`
          .toLowerCase()
          .includes(q.toLowerCase());
      })
    );
  }

  if (source === 'all' || source === 'sketchfab') {
    const keyword = species !== 'all' && species !== 'other' ? species : 'dog cat bird';
    const query = q
      ? `${q} ${species !== 'all' ? species : ''}`.trim()
      : `realistic ${keyword}`;
    const items = await querySketchfabPublic(query, animatedOnly);
    results.push(...items.filter((i) => species === 'all' || i.species === species));
  }

  if ((source === 'all' || source === 'polypizza') && env.POLY_PIZZA_API_KEY) {
    results.push(
      ...(await queryPolyPizza(q || (species !== 'all' ? species : 'dog'), env.POLY_PIZZA_API_KEY))
    );
  }

  return json({
    items: results,
    sources: {
      openCatalog: true,
      sketchfabPublicSearch: true,
      polyPizzaConfigured: Boolean(env.POLY_PIZZA_API_KEY),
    },
  });
}

// ------------------------------------------------------------------ router

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (!pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }
    if (!isAllowedOrigin(request)) return json({ error: 'Forbidden origin.' }, 403);

    if (pathname === '/api/health' && request.method === 'GET') {
      return json({ ok: true, service: 'karmakura-worker' });
    }
    if (pathname === '/api/ai' && request.method === 'POST') {
      return handleAi(request, env);
    }
    if (pathname === '/api/animals/catalog' && request.method === 'GET') {
      return json({ items: VERIFIED_OPEN_CATALOG });
    }
    // Neural TTS is not hosted on the Worker; tell the client to use browser speech synthesis.
    if (pathname === '/api/tts' && request.method === 'POST') {
      return json({
        fallback: 'browser',
        engine: 'system',
        rateLimited: false,
        reason: 'Server neural TTS is not configured.',
      });
    }
    if (pathname === '/api/admin/animals/discover' && request.method === 'GET') {
      return (await requireAdmin(request, env)) ?? handleDiscover(request, env);
    }
    if (pathname.startsWith('/api/admin/')) {
      const denied = await requireAdmin(request, env);
      if (denied) return denied;
      return json({ error: 'Model upload/import requires file storage that is not enabled on this deployment.' }, 501);
    }

    return json({ error: 'Not found.' }, 404);
  },
};
