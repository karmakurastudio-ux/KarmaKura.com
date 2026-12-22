import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { NextFunction, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  VERIFIED_OPEN_CATALOG,
  queryPolyPizza,
  querySketchfabPublic,
  type OpenCatalogItem,
} from './shared/animalCatalog';

// Dedicated module-scope Gemini v1beta client for crystal-clear multilingual neural TTS
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const TTS_LANG_BCP47: Record<string, string> = {
  th: 'th-TH',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-TW',
  vi: 'vi-VN',
  hi: 'hi-IN',
  es: 'es-ES',
  en: 'en-US',
  he: 'he-IL',
  ar: 'ar-SA',
  fr: 'fr-FR',
};

interface TtsCacheEntry {
  audioBase64: string;
  model: string;
  tier: 'eco' | 'pro';
  voice: string;
  lang: string;
}

const TTS_MODEL_CHAIN: ReadonlyArray<{ tier: 'eco' | 'pro'; model: string }> = [
  { tier: 'eco', model: 'gemini-3.8-flash-lite-tts' },
  { tier: 'pro', model: 'gemini-3.8-flash-tts' },
];

const ttsCache = new Map<string, TtsCacheEntry>();
const MAX_TTS_CACHE = 40;
const ttsModelCooldownUntil = new Map<string, number>();

function isRateLimitErrorMessage(msg: string): boolean {
  return /\b429\b|RESOURCE_EXHAUSTED|rate limit|quota/i.test(msg);
}

function parseRetryAfterMs(msg: string): number {
  const minMs = 60 * 1000;
  const maxMs = 12 * 60 * 60 * 1000;
  const defaultMs = 15 * 60 * 1000;

  const hmsMatch = msg.match(/(?:(\d+)h)?(?:(\d+)m)?(\d+(?:\.\d+)?)s/i);
  if (hmsMatch && (hmsMatch[1] || hmsMatch[2] || hmsMatch[3])) {
    const hours = Number(hmsMatch[1] || 0);
    const mins = Number(hmsMatch[2] || 0);
    const secs = Number(hmsMatch[3] || 0);
    const totalMs = Math.round(((hours * 60 + mins) * 60 + secs) * 1000);
    if (totalMs > 0) {
      return Math.min(maxMs, Math.max(minMs, totalMs));
    }
  }
  return defaultMs;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
// Server-side only. In production this lives in Cloudflare secrets (see worker/index.ts);
// locally it is read from .env / .dev.vars.
const SITE_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'karmakurastudio@gmail.com').trim().toLowerCase();
const MAX_GLB_BYTES = 25 * 1024 * 1024; // 25 MB hard ceiling

// Load Firebase projectId from firebase-applet-config.json (never hardcode secrets)
const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseProjectId: string = (() => {
  try {
    const raw = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));
    return String(raw.projectId || '');
  } catch {
    return '';
  }
})();

// Confined local storage directory for validated .glb animal models
const UPLOADS_DIR = path.resolve(__dirname, 'uploads', 'animals');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Strict HTTPS allowlist for server-side remote model imports (SSRF defense)
const ALLOWED_IMPORT_HOSTS = new Set([
  'cdn.jsdelivr.net',
  'raw.githubusercontent.com',
  'github.com',
  'poly.pizza',
  'static.poly.pizza',
  'media.sketchfab.com',
]);

// --- Cryptographic Firebase ID Token Verification (RS256 via Google Public X.509 Certs) ---
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (Date.now() < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const resp = await fetch(GOOGLE_CERTS_URL);
  if (!resp.ok) {
    throw new Error(`Failed to fetch Google verification certificates (${resp.status})`);
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = (await resp.json()) as Record<string, string>;
  certsExpiresAt = Date.now() + Math.max(60, maxAgeSec - 60) * 1000;
  return cachedCerts;
}

function decodeBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

interface VerifiedAdminClaims {
  uid: string;
  email: string;
}

async function verifyFirebaseAdminToken(idToken: string): Promise<VerifiedAdminClaims> {
  if (!firebaseProjectId) {
    throw new Error('Firebase project ID is not configured on the server.');
  }
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed authentication token.');
  }
  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token algorithm.');
  }

  const certs = await getFirebasePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Unknown token signing key.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const signature = decodeBase64Url(signatureB64);
  if (!verifier.verify(certPem, signature)) {
    throw new Error('Invalid token signature.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('Authentication token has expired.');
  }
  if (payload.aud !== firebaseProjectId) {
    throw new Error('Token audience mismatch.');
  }
  if (payload.iss !== `https://securetoken.google.com/${firebaseProjectId}`) {
    throw new Error('Token issuer mismatch.');
  }
  if (!payload.sub || !payload.email || payload.email_verified !== true) {
    throw new Error('Verified email address required.');
  }
  if (payload.email.toLowerCase() !== SITE_ADMIN_EMAIL) {
    throw new Error('Admin privileges required.');
  }

  return { uid: payload.sub, email: payload.email.toLowerCase() };
}

async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing Bearer authentication token.' });
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    await verifyFirebaseAdminToken(token);
    next();
  } catch (err) {
    res.status(403).json({
      error: err instanceof Error ? err.message : 'Admin authorization failed.',
    });
  }
}

// --- GLB Binary Validation & Metadata Extraction ---
interface ExtractedGlbMetadata {
  fileFormat: 'glb';
  fileSizeBytes: number;
  availableClips: string[];
  triangleCount: number;
  boneCount: number;
  meshCount: number;
  hasDraco: boolean;
  hasKtx2: boolean;
  generator: string;
}

function validateAndExtractGlbMetadata(buf: Buffer): ExtractedGlbMetadata {
  if (buf.length < 28) {
    throw new Error('File is too small to be a valid GLB binary.');
  }
  if (buf.length > MAX_GLB_BYTES) {
    throw new Error(`GLB file exceeds maximum allowed size (${MAX_GLB_BYTES / (1024 * 1024)} MB).`);
  }

  const magic = buf.readUInt32LE(0);
  if (magic !== 0x46546c67) {
    throw new Error('Invalid GLB header: missing glTF binary magic bytes.');
  }
  const version = buf.readUInt32LE(4);
  if (version !== 2) {
    throw new Error(`Unsupported glTF binary version (${version}); glTF 2.0 is required.`);
  }
  const declaredLength = buf.readUInt32LE(8);
  if (declaredLength > buf.length) {
    throw new Error('Corrupted GLB file: truncated binary payload.');
  }

  const jsonChunkLen = buf.readUInt32LE(12);
  const jsonChunkType = buf.readUInt32LE(16);
  if (jsonChunkType !== 0x4e4f534a || 20 + jsonChunkLen > buf.length) {
    throw new Error('Invalid GLB structure: missing JSON metadata chunk.');
  }

  const jsonText = buf.subarray(20, 20 + jsonChunkLen).toString('utf8');
  const gltf = JSON.parse(jsonText) as {
    asset?: { generator?: string };
    extensionsUsed?: string[];
    animations?: { name?: string }[];
    meshes?: { primitives?: { indices?: number; attributes?: { POSITION?: number } }[] }[];
    accessors?: { count?: number }[];
    skins?: { joints?: number[] }[];
  };

  const clips = (gltf.animations || [])
    .map((a, idx) => (typeof a.name === 'string' && a.name.trim() ? a.name.trim() : `Clip_${idx + 1}`))
    .slice(0, 40);

  const accessors = gltf.accessors || [];
  let triangleCount = 0;
  for (const mesh of gltf.meshes || []) {
    for (const prim of mesh.primitives || []) {
      if (typeof prim.indices === 'number' && accessors[prim.indices]?.count) {
        triangleCount += Math.floor((accessors[prim.indices].count || 0) / 3);
      } else if (
        typeof prim.attributes?.POSITION === 'number' &&
        accessors[prim.attributes.POSITION]?.count
      ) {
        triangleCount += Math.floor((accessors[prim.attributes.POSITION].count || 0) / 3);
      }
    }
  }

  const jointSet = new Set<number>();
  for (const skin of gltf.skins || []) {
    for (const j of skin.joints || []) jointSet.add(j);
  }

  const exts = gltf.extensionsUsed || [];
  return {
    fileFormat: 'glb',
    fileSizeBytes: buf.length,
    availableClips: clips,
    triangleCount,
    boneCount: jointSet.size,
    meshCount: (gltf.meshes || []).length,
    hasDraco: exts.includes('KHR_draco_mesh_compression'),
    hasKtx2: exts.includes('KHR_texture_basisu'),
    generator: gltf.asset?.generator || 'glTF 2.0',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // JSON parser for small admin metadata calls
  app.use('/api', express.json({ limit: '1mb' }));

  // Serve validated uploaded/imported .glb files with strict path confinement & long cache
  app.get('/uploads/animals/:filename', (req: Request, res: Response) => {
    const rawName = path.basename(String(req.params.filename || ''));
    if (!/^[a-zA-Z0-9_-]+\.glb$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid model filename.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Model file not found.' });
      return;
    }
    res.setHeader('Content-Type', 'model/gltf-binary');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // Public health check & starter catalog
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'karmakura-companion-server' });
  });

  // Clean placeholder AI reading endpoint (zero required secrets; client falls back gracefully)
  app.post('/api/ai', (_req: Request, res: Response) => {
    res.json({ ok: true, reading: null });
  });

  // Multilingual Neural Text-to-Speech (Eco: Gemini 3.8 Flash Lite TTS -> Pro: Gemini 3.8 Flash TTS failover)
  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      const rawText = String(req.body?.text || '').replace(/\s+/g, ' ').trim();
      const langCode = String(req.body?.lang || 'en').toLowerCase().slice(0, 2);
      const persona = String(req.body?.persona || 'woman').toLowerCase();
      const steadySlow = Boolean(req.body?.steadySlow);
      const preferredQuality = String(req.body?.quality || 'eco').toLowerCase();

      if (!rawText) {
        res.status(400).json({ error: 'Text is required for speech generation.' });
        return;
      }

      if (!audioAi) {
        res.json({
          fallback: 'browser',
          engine: 'system',
          rateLimited: false,
          reason: 'Server neural TTS is not configured.',
        });
        return;
      }

      const safeText = rawText.slice(0, 1200);
      const bcp47 = TTS_LANG_BCP47[langCode] || 'en-US';
      const voice = persona === 'wizard' ? 'Fenrir' : persona === 'man' ? 'Charon' : 'Kore';
      const style =
        persona === 'wizard'
          ? steadySlow
            ? 'Unhurried, wise mystic oracle speaking slowly, warmly, and clearly in native pronunciation'
            : 'Wise, serene mystic oracle speaking clearly and warmly in native pronunciation'
          : persona === 'man'
            ? steadySlow
              ? 'Calm, grounded, unhurried warm narrator with clear native pronunciation'
              : 'Warm, steady, natural native male narrator with crisp diction'
            : steadySlow
              ? 'Gentle, serene, unhurried female sanctuary guide with clear native pronunciation'
              : 'Warm, crystal-clear natural native female guide with comforting tone';

      const cacheKey = `${bcp47}::${voice}::${steadySlow ? 's' : 'n'}::${safeText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({
          audioBase64: cached.audioBase64,
          mimeType: 'audio/wav',
          cached: true,
          engine: 'neural',
          provider: 'gemini-tts',
          tier: cached.tier,
          model: cached.model,
          voice: cached.voice,
          lang: cached.lang,
        });
        return;
      }

      const orderedChain =
        preferredQuality === 'pro'
          ? [...TTS_MODEL_CHAIN].reverse()
          : TTS_MODEL_CHAIN;

      const now = Date.now();
      let sawRateLimit = false;
      let shortestCooldownRemainingMs = 0;

      for (const candidate of orderedChain) {
        const cooldownUntil = ttsModelCooldownUntil.get(candidate.model) || 0;
        if (now < cooldownUntil) {
          sawRateLimit = true;
          const remaining = cooldownUntil - now;
          shortestCooldownRemainingMs =
            shortestCooldownRemainingMs === 0
              ? remaining
              : Math.min(shortestCooldownRemainingMs, remaining);
          continue;
        }

        try {
          const interaction = await audioAi.interactions.create({
            model: candidate.model,
            input: [
              {
                type: 'text',
                text: safeText,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style,
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [
                {
                  language: bcp47,
                  voice,
                },
              ],
            },
            store: false,
          });

          const audioBase64 = interaction.output_audio?.data;
          if (!audioBase64) {
            continue;
          }

          if (ttsCache.size >= MAX_TTS_CACHE) {
            const oldestKey = ttsCache.keys().next().value;
            if (oldestKey) ttsCache.delete(oldestKey);
          }
          ttsCache.set(cacheKey, {
            audioBase64,
            model: candidate.model,
            tier: candidate.tier,
            voice,
            lang: bcp47,
          });

          res.json({
            audioBase64,
            mimeType: 'audio/wav',
            cached: false,
            engine: 'neural',
            provider: 'gemini-tts',
            tier: candidate.tier,
            model: candidate.model,
            voice,
            lang: bcp47,
          });
          return;
        } catch (modelErr) {
          const msg = modelErr instanceof Error ? modelErr.message : String(modelErr);
          if (isRateLimitErrorMessage(msg)) {
            const cooldownMs = parseRetryAfterMs(msg);
            ttsModelCooldownUntil.set(candidate.model, Date.now() + cooldownMs);
            sawRateLimit = true;
            shortestCooldownRemainingMs =
              shortestCooldownRemainingMs === 0
                ? cooldownMs
                : Math.min(shortestCooldownRemainingMs, cooldownMs);
            console.info(
              `[TTS] ${candidate.tier} (${candidate.model}) quota reached; cooling down for ${Math.round(cooldownMs / 60000)}m and failing over.`
            );
          } else {
            console.info(`[TTS] ${candidate.tier} (${candidate.model}) unavailable; trying next tier.`);
          }
        }
      }

      res.json({
        fallback: 'browser',
        engine: 'system',
        rateLimited: sawRateLimit,
        retryAfterMs: sawRateLimit ? shortestCooldownRemainingMs : 0,
      });
    } catch {
      res.json({
        fallback: 'browser',
        engine: 'system',
        rateLimited: false,
        retryAfterMs: 0,
      });
    }
  });

  app.get('/api/animals/catalog', (_req: Request, res: Response) => {
    res.json({ items: VERIFIED_OPEN_CATALOG });
  });

  // Protected Admin Endpoint: Automated Open-License Animal Asset Discovery
  app.get('/api/admin/animals/discover', requireAdmin, async (req: Request, res: Response) => {
    try {
      const q = String(req.query.q || '').trim().slice(0, 80);
      const speciesFilter = String(req.query.species || 'all').toLowerCase();
      const sourceFilter = String(req.query.source || 'all').toLowerCase();
      const animatedOnly = req.query.animatedOnly !== 'false';

      const results: Array<OpenCatalogItem | Record<string, unknown>> = [];

      // 1. Verified Open Direct-Importable Catalog (Khronos / Quaternius CC0 / Three.js)
      if (sourceFilter === 'all' || sourceFilter === 'open') {
        const filteredOpen = VERIFIED_OPEN_CATALOG.filter((item) => {
          if (speciesFilter !== 'all' && item.species !== speciesFilter) return false;
          if (!q) return true;
          const haystack = `${item.name} ${item.species} ${item.description} ${item.author}`.toLowerCase();
          return haystack.includes(q.toLowerCase());
        });
        results.push(...filteredOpen);
      }

      // 2. Live Sketchfab Public Data API v3 Search (downloadable + Creative Commons)
      if (sourceFilter === 'all' || sourceFilter === 'sketchfab') {
        const speciesKeyword =
          speciesFilter !== 'all' && speciesFilter !== 'other' ? speciesFilter : 'dog cat bird';
        const sketchfabQuery = q
          ? `${q} ${speciesFilter !== 'all' ? speciesFilter : ''}`.trim()
          : `realistic ${speciesKeyword}`;
        const sfItems = await querySketchfabPublic(sketchfabQuery, animatedOnly);
        results.push(
          ...sfItems.filter(
            (item) => speciesFilter === 'all' || item.species === speciesFilter
          )
        );
      }

      // 3. Optional Poly Pizza API (server-side secret POLY_PIZZA_API_KEY)
      if ((sourceFilter === 'all' || sourceFilter === 'polypizza') && process.env.POLY_PIZZA_API_KEY) {
        const ppItems = await queryPolyPizza(
          q || (speciesFilter !== 'all' ? speciesFilter : 'dog'),
          process.env.POLY_PIZZA_API_KEY
        );
        results.push(...ppItems);
      }

      res.json({
        items: results,
        sources: {
          openCatalog: true,
          sketchfabPublicSearch: true,
          polyPizzaConfigured: Boolean(process.env.POLY_PIZZA_API_KEY),
        },
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Asset discovery failed.',
      });
    }
  });

  // Protected Admin Endpoint: Direct Binary .GLB Upload with Strict Header & Rig Validation
  app.post(
    '/api/admin/animals/upload',
    requireAdmin,
    express.raw({
      type: ['application/octet-stream', 'model/gltf-binary'],
      limit: `${MAX_GLB_BYTES}`,
    }),
    (req: Request, res: Response) => {
      try {
        const bodyBuf = req.body;
        if (!Buffer.isBuffer(bodyBuf) || bodyBuf.length === 0) {
          res.status(400).json({ error: 'Empty file upload. Please select a valid .glb model.' });
          return;
        }
        const extracted = validateAndExtractGlbMetadata(bodyBuf);
        const safeId = `animal_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
        const fileName = `${safeId}.glb`;
        const destPath = path.resolve(UPLOADS_DIR, fileName);
        if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Unsafe destination path.' });
          return;
        }
        fs.writeFileSync(destPath, bodyBuf);

        res.json({
          ok: true,
          fileName,
          modelUrl: `/uploads/animals/${fileName}`,
          metadata: extracted,
        });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Invalid .glb upload.',
        });
      }
    }
  );

  // Protected Admin Endpoint: Allowlisted HTTPS Model Import (SSRF-safe + Local Caching)
  app.post('/api/admin/animals/import-url', requireAdmin, async (req: Request, res: Response) => {
    try {
      const rawUrl = String(req.body?.url || '').trim();
      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        res.status(400).json({ error: 'Invalid model URL.' });
        return;
      }

      if (parsed.protocol !== 'https:') {
        res.status(400).json({ error: 'Only HTTPS model URLs are permitted.' });
        return;
      }

      const host = parsed.hostname.toLowerCase();
      if (!ALLOWED_IMPORT_HOSTS.has(host)) {
        res.status(400).json({
          error: `Host "${host}" is not on the verified open-license import allowlist. Download the file locally and use the Upload tab instead.`,
        });
        return;
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      let resp: globalThis.Response;
      try {
        resp = await fetch(parsed.toString(), {
          signal: controller.signal,
          redirect: 'follow',
        });
      } finally {
        clearTimeout(timeout);
      }

      if (!resp.ok) {
        res.status(502).json({ error: `Upstream host returned HTTP ${resp.status}.` });
        return;
      }

      const contentLen = Number(resp.headers.get('content-length') || 0);
      if (contentLen > MAX_GLB_BYTES) {
        res.status(413).json({ error: 'Remote model exceeds 25 MB limit.' });
        return;
      }

      const arrayBuf = await resp.arrayBuffer();
      const buf = Buffer.from(arrayBuf);
      const extracted = validateAndExtractGlbMetadata(buf);

      const safeId = `imported_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
      const fileName = `${safeId}.glb`;
      const destPath = path.resolve(UPLOADS_DIR, fileName);
      fs.writeFileSync(destPath, buf);

      res.json({
        ok: true,
        fileName,
        modelUrl: `/uploads/animals/${fileName}`,
        metadata: extracted,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to validate and import remote model.',
      });
    }
  });

  // Protected Admin Endpoint: Safely Remove Local Uploaded Model File
  app.delete('/api/admin/animals/file/:filename', requireAdmin, (req: Request, res: Response) => {
    const rawName = path.basename(String(req.params.filename || ''));
    if (!/^[a-zA-Z0-9_-]+\.glb$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, rawName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Unsafe path.' });
      return;
    }
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    res.json({ ok: true });
  });

  const httpServer = http.createServer(app);

  // Mount Vite middleware in dev or serve built SPA in production
  if (!IS_PROD) {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !hmrDisabled,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Karmakura server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
