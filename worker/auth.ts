import {
  ALLOWED_ORIGINS,
  SESSION_COOKIE,
  clientIp,
  clip,
  cookieDomainForRequest,
  isSameOrigin,
  isSecure,
  json,
  nowIso,
  parseCookies,
  rateLimit,
  randomHex,
  randomOtp,
  safeEqual,
  serializeCookie,
  sha256Hex,
  signValue,
  verifySigned,
} from './util';

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  auth_provider: 'google' | 'otp';
  tier: 'free' | 'paid';
  ai_credits_remaining: number;
}

const SESSION_TTL_SECONDS = 30 * 24 * 3600;
const OTP_TTL_SECONDS = 10 * 60;
const OTP_MAX_ATTEMPTS = 5;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

const USER_COLUMNS = 'id, email, name, avatar_url, auth_provider, tier, ai_credits_remaining';

function publicOrigin(request: Request, env: Env): string {
  const reqOrigin = new URL(request.url).origin.replace(/\/$/, '');
  const configured = (env.PUBLIC_ORIGIN || '').replace(/\/$/, '');
  // On production apex or www hosts, always anchor OAuth callbacks to the canonical
  // PUBLIC_ORIGIN (https://www.karmakura.com) while sharing Domain=.karmakura.com cookies.
  if (ALLOWED_ORIGINS.has(reqOrigin)) {
    return ALLOWED_ORIGINS.has(configured) ? configured : reqOrigin;
  }
  return configured || reqOrigin;
}

function publicUser(user: SessionUser, env: Env) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatar_url,
    authProvider: user.auth_provider,
    tier: user.tier,
    aiCreditsRemaining: user.ai_credits_remaining,
    isAdmin: Boolean(env.ADMIN_EMAIL) && user.email === env.ADMIN_EMAIL!.trim().toLowerCase(),
  };
}

// ------------------------------------------------------------------ sessions

/** Resolves the signed session cookie to a user (one indexed D1 read, no writes). */
export async function getSessionUser(request: Request, env: Env): Promise<SessionUser | null> {
  const raw = parseCookies(request)[SESSION_COOKIE];
  if (!raw || !env.SESSION_SECRET) return null;
  const sessionId = await verifySigned(env.SESSION_SECRET, decodeURIComponent(raw));
  if (!sessionId) return null;
  return env.DB.prepare(
    `SELECT u.id, u.email, u.name, u.avatar_url, u.auth_provider, u.tier, u.ai_credits_remaining
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.id = ?1 AND s.expires_at > ?2`
  )
    .bind(sessionId, nowIso())
    .first<SessionUser>();
}

async function createSession(userId: string, env: Env, request: Request): Promise<string> {
  const id = randomHex(32);
  const created = nowIso();
  const expires = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  await env.DB.prepare('INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?1, ?2, ?3, ?4)')
    .bind(id, userId, expires, created)
    .run();
  const signed = await signValue(env.SESSION_SECRET, id);
  return serializeCookie(SESSION_COOKIE, encodeURIComponent(signed), {
    maxAge: SESSION_TTL_SECONDS,
    secure: isSecure(request),
    domain: cookieDomainForRequest(request),
  });
}

function clearSessionCookies(request: Request): string[] {
  const secure = isSecure(request);
  const domain = cookieDomainForRequest(request);
  const cookies = [serializeCookie(SESSION_COOKIE, '', { maxAge: 0, secure })];
  if (domain) {
    cookies.push(serializeCookie(SESSION_COOKIE, '', { maxAge: 0, secure, domain }));
  }
  return cookies;
}

function appendSetCookies(headers: Headers, cookies: string[]): void {
  for (const cookie of cookies) {
    headers.append('Set-Cookie', cookie);
  }
}

async function upsertUser(
  env: Env,
  profile: { email: string; name?: string | null; avatarUrl?: string | null; provider: 'google' | 'otp' }
): Promise<SessionUser> {
  const now = nowIso();
  const email = profile.email.toLowerCase();
  // Existing accounts keep their original auth_provider; Google sign-ins refresh name/avatar.
  await env.DB.prepare(
    `INSERT INTO users (id, email, name, avatar_url, auth_provider, tier, ai_credits_remaining, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, 'free', 0, ?6, ?6)
     ON CONFLICT(email) DO UPDATE SET
       name = COALESCE(excluded.name, users.name),
       avatar_url = COALESCE(excluded.avatar_url, users.avatar_url),
       updated_at = excluded.updated_at
      WHERE excluded.auth_provider = 'google'`
  )
    .bind(crypto.randomUUID(), email, profile.name ?? null, profile.avatarUrl ?? null, profile.provider, now)
    .run();
  const user = await env.DB.prepare(`SELECT ${USER_COLUMNS} FROM users WHERE email = ?1`)
    .bind(email)
    .first<SessionUser>();
  if (!user) throw new Error('User upsert failed.');
  return user;
}

function otpHash(env: Env, email: string, code: string): Promise<string> {
  // Keyed with the server secret so a leaked table cannot be brute-forced offline (only 1M codes exist).
  return sha256Hex(`otp:v1:${env.SESSION_SECRET}:${email}:${code}`);
}

// ----------------------------------------------------------------------- OTP

async function sendOtpEmail(
  env: Env,
  email: string,
  code: string
): Promise<'sent' | 'logged' | 'unconfigured' | 'failed'> {
  if (!env.RESEND_API_KEY) {
    if (env.DEV_LOG_OTP === 'true') {
      console.log(`[dev] OTP for ${email}: ${code}`);
      return 'logged';
    }
    return 'unconfigured';
  }
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [email],
      subject: `Your Karmakura sign-in code: ${code}`,
      text: `Your Karmakura sign-in code is ${code}. It expires in 10 minutes.\n\nIf you did not request it, you can safely ignore this email.`,
      html:
        `<div style="font-family:system-ui,sans-serif;max-width:420px;margin:auto">` +
        `<h2 style="margin:0 0 12px">Karmakura sign-in</h2>` +
        `<p>Your one-time code is</p>` +
        `<p style="font-size:32px;letter-spacing:8px;font-weight:700">${code}</p>` +
        `<p style="color:#666">It expires in 10 minutes. If you did not request it, ignore this email.</p></div>`,
    }),
  });
  return resp.ok ? 'sent' : 'failed';
}

async function otpRequest(request: Request, env: Env): Promise<Response> {
  const limited = await rateLimit(env.RL_AUTH, [`auth:ip:${clientIp(request)}`]);
  if (limited) return limited;

  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = clip(body?.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return json({ error: 'A valid email address is required.' }, 400);

  const limitedEmail = await rateLimit(env.RL_OTP_EMAIL, [`otp:email:${email}`]);
  if (limitedEmail) return limitedEmail;

  const code = randomOtp();
  const expires = new Date(Date.now() + OTP_TTL_SECONDS * 1000).toISOString();
  await env.DB.prepare(
    `INSERT INTO otp_codes (email, code_hash, expires_at, attempts) VALUES (?1, ?2, ?3, 0)
     ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0`
  )
    .bind(email, await otpHash(env, email, code), expires)
    .run();

  const result = await sendOtpEmail(env, email, code);
  if (result === 'unconfigured' || result === 'failed') {
    await env.DB.prepare('DELETE FROM otp_codes WHERE email = ?1').bind(email).run();
    return json(
      {
        error:
          result === 'unconfigured'
            ? 'Email sign-in is not configured yet.'
            : 'Could not send the email. Please try again.',
      },
      result === 'unconfigured' ? 503 : 502
    );
  }
  return json({ ok: true, expiresInSeconds: OTP_TTL_SECONDS });
}

async function otpVerify(request: Request, env: Env): Promise<Response> {
  const limited = await rateLimit(env.RL_AUTH, [`auth:ip:${clientIp(request)}`]);
  if (limited) return limited;

  const body = (await request.json().catch(() => null)) as { email?: unknown; code?: unknown } | null;
  const email = clip(body?.email, 254).toLowerCase();
  const code = clip(body?.code, 6);
  if (!EMAIL_RE.test(email) || !/^\d{6}$/.test(code)) {
    return json({ error: 'Email and a 6-digit code are required.' }, 400);
  }

  // Count the attempt first (atomically), so parallel guesses cannot exceed the cap.
  const row = await env.DB.prepare(
    `UPDATE otp_codes SET attempts = attempts + 1
      WHERE email = ?1 AND attempts < ?2 AND expires_at > ?3
  RETURNING code_hash`
  )
    .bind(email, OTP_MAX_ATTEMPTS, nowIso())
    .first<{ code_hash: string }>();

  if (!row) {
    return json({ error: 'Invalid or expired code. Please request a new one.' }, 400);
  }
  if (!safeEqual(row.code_hash, await otpHash(env, email, code))) {
    return json({ error: 'Invalid or expired code.' }, 400);
  }

  await env.DB.prepare('DELETE FROM otp_codes WHERE email = ?1').bind(email).run();
  const user = await upsertUser(env, { email, provider: 'otp' });
  const cookie = await createSession(user.id, env, request);
  return json({ ok: true, user: publicUser(user, env) }, 200, { 'Set-Cookie': cookie });
}

// -------------------------------------------------------------------- Google

const OAUTH_COOKIE = 'kk_oauth';

function base64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function googleStart(request: Request, env: Env): Promise<Response> {
  const limited = await rateLimit(env.RL_AUTH, [`auth:ip:${clientIp(request)}`]);
  if (limited) return limited;
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return json({ error: 'Google sign-in is not configured yet.' }, 503);
  }

  const state = randomHex(16);
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = base64Url(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
  );

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: `${publicOrigin(request, env)}/api/auth/google/callback`,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  const cookie = serializeCookie(
    OAUTH_COOKIE,
    encodeURIComponent(await signValue(env.SESSION_SECRET, `${state}:${verifier}`)),
    {
      maxAge: 600,
      path: '/api/auth/google',
      secure: isSecure(request),
      domain: cookieDomainForRequest(request),
    }
  );
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
      'Set-Cookie': cookie,
      'Cache-Control': 'no-store',
    },
  });
}

async function googleCallback(request: Request, env: Env): Promise<Response> {
  const limited = await rateLimit(env.RL_AUTH, [`auth:ip:${clientIp(request)}`]);
  if (limited) return limited;
  const url = new URL(request.url);
  const origin = publicOrigin(request, env);
  const clearOauthCookies = (): string[] => {
    const secure = isSecure(request);
    const domain = cookieDomainForRequest(request);
    const list = [serializeCookie(OAUTH_COOKIE, '', { maxAge: 0, path: '/api/auth/google', secure })];
    if (domain) {
      list.push(serializeCookie(OAUTH_COOKIE, '', { maxAge: 0, path: '/api/auth/google', secure, domain }));
    }
    return list;
  };
  const fail = (reason: string) => {
    const headers = new Headers({
      Location: `${origin}/?auth_error=${encodeURIComponent(reason)}`,
      'Cache-Control': 'no-store',
    });
    appendSetCookies(headers, clearOauthCookies());
    return new Response(null, { status: 302, headers });
  };

  if (url.searchParams.get('error')) return fail('google_denied');
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const rawCookie = parseCookies(request)[OAUTH_COOKIE];
  if (!code || !state || !rawCookie || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return fail('google_invalid');
  }

  const stored = await verifySigned(env.SESSION_SECRET, decodeURIComponent(rawCookie));
  const [cookieState, verifier] = (stored || '').split(':');
  if (!cookieState || !verifier || !safeEqual(cookieState, state)) return fail('google_state');

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${origin}/api/auth/google/callback`,
      grant_type: 'authorization_code',
      code_verifier: verifier,
    }),
  });
  if (!tokenResp.ok) return fail('google_token');
  const { access_token } = (await tokenResp.json()) as { access_token?: string };
  if (!access_token) return fail('google_token');

  // Fetched server-to-server over TLS straight from Google, so the profile is trustworthy.
  const infoResp = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!infoResp.ok) return fail('google_profile');
  const info = (await infoResp.json()) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };
  if (!info.email || info.email_verified !== true) return fail('google_unverified');

  const user = await upsertUser(env, {
    email: info.email,
    name: info.name ? clip(info.name, 120) : null,
    avatarUrl: info.picture && info.picture.startsWith('https://') ? info.picture.slice(0, 500) : null,
    provider: 'google',
  });
  const headers = new Headers({ Location: `${origin}/`, 'Cache-Control': 'no-store' });
  headers.append('Set-Cookie', await createSession(user.id, env, request));
  appendSetCookies(headers, clearOauthCookies());
  return new Response(null, { status: 302, headers });
}

// ------------------------------------------------------------ me/logout/delete

async function me(request: Request, env: Env): Promise<Response> {
  const user = await getSessionUser(request, env);
  if (!user) return json({ error: 'Not signed in.' }, 401);
  return json({ user: publicUser(user, env) });
}

async function logout(request: Request, env: Env): Promise<Response> {
  const raw = parseCookies(request)[SESSION_COOKIE];
  if (raw && env.SESSION_SECRET) {
    const id = await verifySigned(env.SESSION_SECRET, decodeURIComponent(raw));
    if (id) await env.DB.prepare('DELETE FROM sessions WHERE id = ?1').bind(id).run();
  }
  const res = json({ ok: true }, 200);
  const headers = new Headers(res.headers);
  appendSetCookies(headers, clearSessionCookies(request));
  return new Response(res.body, { status: 200, headers });
}

/** GDPR erasure: removes the account and everything attached to it. */
async function deleteProfile(request: Request, env: Env): Promise<Response> {
  const user = await getSessionUser(request, env);
  if (!user) return json({ error: 'Not signed in.' }, 401);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM readings WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM diplomas WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM otp_codes WHERE email = ?1').bind(user.email),
    env.DB.prepare('DELETE FROM users WHERE id = ?1').bind(user.id),
  ]);
  const res = json({ ok: true, deleted: true }, 200);
  const headers = new Headers(res.headers);
  appendSetCookies(headers, clearSessionCookies(request));
  return new Response(res.body, { status: 200, headers });
}

// -------------------------------------------------------------------- router

export async function handleAuthRoute(
  request: Request,
  env: Env,
  pathname: string
): Promise<Response | null> {
  const method = request.method;
  const isAuthPath = pathname.startsWith('/api/auth/') || pathname === '/api/user/profile';
  if (!isAuthPath) return null;

  if (method !== 'GET' && method !== 'HEAD' && !isSameOrigin(request)) {
    return json({ error: 'Forbidden origin.' }, 403);
  }
  if (!env.SESSION_SECRET) return json({ error: 'Authentication is not configured.' }, 503);

  if (pathname === '/api/auth/otp/request' && method === 'POST') return otpRequest(request, env);
  if (pathname === '/api/auth/otp/verify' && method === 'POST') return otpVerify(request, env);
  if (pathname === '/api/auth/google' && method === 'GET') return googleStart(request, env);
  if (pathname === '/api/auth/google/callback' && method === 'GET') return googleCallback(request, env);
  if (pathname === '/api/auth/me' && method === 'GET') return me(request, env);
  if (pathname === '/api/auth/logout' && method === 'POST') return logout(request, env);
  if (pathname === '/api/user/profile' && method === 'DELETE') return deleteProfile(request, env);
  return json({ error: 'Not found.' }, 404);
}

/** Daily cron: purge expired sessions and OTP codes. */
export async function purgeExpired(env: Env): Promise<void> {
  const now = nowIso();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?1').bind(now),
    env.DB.prepare('DELETE FROM otp_codes WHERE expires_at < ?1').bind(now),
  ]);
}
