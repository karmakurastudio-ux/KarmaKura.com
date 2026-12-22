/**
 * Admin routes (Firebase-authenticated). Only the account matching the ADMIN_EMAIL secret is allowed.
 */
import firebaseConfig from '../firebase-applet-config.json';
import {
  VERIFIED_OPEN_CATALOG,
  queryPolyPizza,
  querySketchfabPublic,
  type OpenCatalogItem,
} from '../shared/animalCatalog';
import { clip, json } from './util';

const FIREBASE_PROJECT_ID = String(firebaseConfig.projectId || '');
const FIREBASE_JWK_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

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

export async function requireAdmin(request: Request, env: Env): Promise<Response | null> {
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
      jwk as unknown as JsonWebKey,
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

export async function handleDiscover(request: Request, env: Env): Promise<Response> {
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

