import type { SessionUser } from './auth';

export const SESSION_COOKIE = 'kk_session';

const enc = new TextEncoder();

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

export function clip(value: unknown, max: number): string {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function clientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

// ------------------------------------------------------------------ crypto

export function toHex(bytes: ArrayBuffer | Uint8Array): string {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomHex(byteLength: number): string {
  return toHex(crypto.getRandomValues(new Uint8Array(byteLength)));
}

/** Uniform random 6-digit string (rejection sampling, no modulo bias). */
export function randomOtp(): string {
  const limit = Math.floor(0x100000000 / 1_000_000) * 1_000_000;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return String(buf[0] % 1_000_000).padStart(6, '0');
}

export async function sha256Hex(input: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', enc.encode(input)));
}

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string): boolean {
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.byteLength !== bb.byteLength) return false;
  return crypto.subtle.timingSafeEqual(ab, bb);
}

export async function signValue(secret: string, value: string): Promise<string> {
  return `${value}.${await hmacHex(secret, `v1:${value}`)}`;
}

export async function verifySigned(secret: string, signed: string): Promise<string | null> {
  const idx = signed.lastIndexOf('.');
  if (idx < 1) return null;
  const value = signed.slice(0, idx);
  const expected = await hmacHex(secret, `v1:${value}`);
  return safeEqual(signed.slice(idx + 1), expected) ? value : null;
}

// ----------------------------------------------------------------- cookies

export function parseCookies(request: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

export const ALLOWED_ORIGINS = new Set([
  'https://karmakura.com',
  'https://www.karmakura.com',
]);

/**
 * Returns the apex cookie domain ('.karmakura.com') on production requests so
 * session and OAuth state cookies work identically across karmakura.com and
 * www.karmakura.com. Returns undefined on localhost / preview hosts.
 */
export function cookieDomainForRequest(request: Request): string | undefined {
  try {
    const host = new URL(request.url).hostname.toLowerCase();
    if (host === 'karmakura.com' || host.endsWith('.karmakura.com')) {
      return '.karmakura.com';
    }
  } catch {
    // ignore malformed URL
  }
  return undefined;
}

export function serializeCookie(
  name: string,
  value: string,
  opts: { maxAge: number; path?: string; secure: boolean; domain?: string }
): string {
  return (
    `${name}=${value}; Path=${opts.path ?? '/'}; Max-Age=${opts.maxAge}; HttpOnly; SameSite=Lax` +
    (opts.domain ? `; Domain=${opts.domain}` : '') +
    (opts.secure ? '; Secure' : '')
  );
}

export function isSecure(request: Request): boolean {
  return new URL(request.url).protocol === 'https:';
}

// ------------------------------------------------------------ rate limiting

/**
 * Applies a Workers rate-limit binding to each key (e.g. IP and user id).
 * Returns a 429 response when any key is over its limit, otherwise null.
 * A missing binding (e.g. a stripped-down local config) fails open.
 */
export async function rateLimit(
  limiter: RateLimit | undefined,
  keys: Array<string | null | undefined>
): Promise<Response | null> {
  if (!limiter) return null;
  for (const key of keys) {
    if (!key) continue;
    const { success } = await limiter.limit({ key });
    if (!success) {
      return json({ error: 'Too many requests. Please slow down and try again shortly.' }, 429, {
        'Retry-After': '30',
      });
    }
  }
  return null;
}

export function userKey(user: SessionUser | null): string | null {
  return user ? `user:${user.id}` : null;
}

// --------------------------------------------------------------- csrf/origin

/**
 * Browsers always send Origin on cross-origin and same-origin unsafe requests, so
 * this (together with SameSite=Lax cookies) blocks cross-site request forgery.
 * Allows both apex (https://karmakura.com) and www (https://www.karmakura.com)
 * so production requests never fail due to www vs non-www mismatches.
 * Requests without an Origin header (curl, server-to-server) are not browser CSRF vectors.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    if (originUrl.host === reqUrl.host) return true;
    return ALLOWED_ORIGINS.has(originUrl.origin) && ALLOWED_ORIGINS.has(reqUrl.origin);
  } catch {
    return false;
  }
}

export function getAllowedCorsOrigin(request?: Request): string | null {
  if (!request) return null;
  const origin = request.headers.get('Origin');
  if (!origin) return null;
  if (ALLOWED_ORIGINS.has(origin)) return origin;
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    if (originUrl.origin === reqUrl.origin) return originUrl.origin;
  } catch {
    return null;
  }
  return null;
}

// ------------------------------------------------------------ API headers

export function withApiHeaders(response: Response, request?: Request): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Strict-Transport-Security', 'max-age=31536000');
  headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");

  const allowedOrigin = getAllowedCorsOrigin(request);
  if (allowedOrigin) {
    headers.set('Access-Control-Allow-Origin', allowedOrigin);
    headers.set('Access-Control-Allow-Credentials', 'true');
    headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    headers.set('Access-Control-Max-Age', '86400');
    const existingVary = headers.get('Vary');
    if (!existingVary) {
      headers.set('Vary', 'Origin');
    } else if (!existingVary.toLowerCase().includes('origin')) {
      headers.set('Vary', `${existingVary}, Origin`);
    }
  }

  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
