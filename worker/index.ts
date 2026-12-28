/**
 * Karmakura Cloudflare Worker.
 *
 *  - `/api/*` is handled here (wrangler.toml: assets.run_worker_first)
 *  - everything else is served straight from the static Vite build (no Worker invocation)
 *
 * Bindings: DB (D1), AI (Workers AI), RL_* (rate limiters), ASSETS.
 * Secrets: SESSION_SECRET, ADMIN_EMAIL, GOOGLE_CLIENT_ID/SECRET, RESEND_API_KEY, POLY_PIZZA_API_KEY.
 */
import { VERIFIED_OPEN_CATALOG } from '../shared/animalCatalog';
import { handleAi, handleSanctumAddon } from './ai';
import { handleDiscover, requireAdmin } from './admin';
import { handleAuthRoute } from './auth';
import { handleTts } from './tts';
import { getAllowedCorsOrigin, json, withApiHeaders } from './util';

async function route(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);

  const authResponse = await handleAuthRoute(request, env, pathname);
  if (authResponse) return authResponse;

  if (pathname === '/api/health' && request.method === 'GET') {
    return json({ ok: true, service: 'karmakura-worker' });
  }
  if (pathname === '/api/ai' && request.method === 'POST') return handleAi(request, env);
  if (pathname === '/api/sanctum/addon' && request.method === 'POST') {
    return handleSanctumAddon(request, env);
  }
  if (pathname === '/api/tts' && request.method === 'POST') return handleTts(request, env);
  if (pathname === '/api/animals/catalog' && request.method === 'GET') {
    return json({ items: VERIFIED_OPEN_CATALOG });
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
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method === 'OPTIONS') {
      const allowed = getAllowedCorsOrigin(request);
      if (request.headers.get('Origin') && !allowed) {
        return withApiHeaders(json({ error: 'Forbidden origin.' }, 403), request);
      }
      return withApiHeaders(new Response(null, { status: 204 }), request);
    }
    try {
      return withApiHeaders(await route(request, env), request);
    } catch (err) {
      console.error(JSON.stringify({ msg: 'unhandled', path: pathname, error: String(err) }));
      return withApiHeaders(json({ error: 'Internal error.' }, 500), request);
    }
  },
} satisfies ExportedHandler<Env>;
