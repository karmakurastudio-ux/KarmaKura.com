import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { NextFunction, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { buildFormulaReading } from './shared/formulaEngine';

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

// Dedicated module-scope Gemini client for Nano Banana 3 macro crystal photography
const crystalImageAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Dedicated module-scope Gemini client for Luna conversational SMS & custom chamber readings
const textAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const TEXT_MODEL = 'gemini-helium';
const CRYSTAL_IMAGE_MODEL = 'gemini-nano-banana-3';
const MAX_CRYSTAL_IMAGE_CACHE = 48;

const LOCALE_LANGUAGE_NAMES: Record<string, string> = {
  he: 'Hebrew (עברית)',
  th: 'Thai (ภาษาไทย)',
  ja: 'Japanese (日本語)',
  ko: 'Korean (한국어)',
  zh: 'Traditional Chinese (繁體中文)',
  vi: 'Vietnamese (Tiếng Việt)',
  hi: 'Hindi (हिन्दी)',
  es: 'Spanish (Español)',
  en: 'English',
};

function getLocaleLanguageName(langCode: string, displayLocale?: string): string {
  const normalizedDisplay = String(displayLocale || '').trim().toLowerCase().slice(0, 5);
  if (normalizedDisplay && LOCALE_LANGUAGE_NAMES[normalizedDisplay]) {
    return LOCALE_LANGUAGE_NAMES[normalizedDisplay];
  }
  const normalizedLang = String(langCode || 'en').trim().toLowerCase().slice(0, 2);
  return LOCALE_LANGUAGE_NAMES[normalizedLang] || 'English';
}

function extractInteractionText(interaction: unknown): string {
  const record = interaction as {
    output_text?: string;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; text?: string }>;
    }>;
  } | null;

  if (record?.output_text && typeof record.output_text === 'string' && record.output_text.trim()) {
    return record.output_text.trim();
  }

  for (const step of record?.steps ?? []) {
    if (step?.type === 'model_output') {
      const parts = (step.content ?? [])
        .filter((b) => b?.type === 'text' && typeof b.text === 'string' && b.text.trim())
        .map((b) => b.text!.trim());
      if (parts.length > 0) return parts.join('\n').trim();
    }
  }
  return '';
}

function safeParseJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) return null;
  try {
    const parsed = JSON.parse(cleaned) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function mapGeminiTextError(
  err: unknown,
  fallbackMessage: string
): { status: number; code: string; error: string; retryable: boolean } {
  const rawMsg = err instanceof Error ? err.message : String(err);
  const safeMsg = rawMsg.replace(/AIza[0-9A-Za-z_\-]{20,}/g, '[redacted]').slice(0, 220);

  if (isRateLimitErrorMessage(safeMsg)) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      error: 'Sanctuary AI is taking a brief breath due to high demand. Please retry shortly.',
      retryable: true,
    };
  }
  if (/\b401\b|\b403\b|API_KEY|PERMISSION_DENIED/i.test(safeMsg)) {
    return {
      status: 503,
      code: 'AI_UNAVAILABLE',
      error: 'Sanctuary AI credentials could not be verified on the server.',
      retryable: false,
    };
  }
  return {
    status: 502,
    code: 'AI_REQUEST_FAILED',
    error: fallbackMessage,
    retryable: true,
  };
}

interface CrystalImageCacheEntry {
  imageUrl: string;
  mimeType: string;
  model: string;
  createdAt: number;
}

const crystalImageCache = new Map<string, CrystalImageCacheEntry>();
const inFlightCrystalImages = new Map<string, Promise<CrystalImageCacheEntry>>();

function normalizeMineralCacheKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function buildCrystalMacroPrompt(params: {
  mineralName: string;
  mineralFormula: string;
  colorHint: string;
}): string {
  const safeName = params.mineralName.replace(/[^\p{L}\p{N}\s()\-.,/]/gu, '').trim().slice(0, 80);
  const safeFormula = params.mineralFormula.replace(/[^\p{L}\p{N}\s()₀-₉⁺⁻\-.,/]/gu, '').trim().slice(0, 60);
  const safeColor = params.colorHint.replace(/[^a-zA-Z0-9#\s,\-]/g, '').trim().slice(0, 40);

  return [
    `Photorealistic editorial macro photography of an authentic ${safeName}`,
    safeFormula ? `(${safeFormula})` : '',
    'mineral crystal specimen, showing one natural raw cluster alongside a smooth tumbled stone.',
    safeColor ? `Natural mineral hues around ${safeColor} with realistic crystalline zoning and translucency.` : '',
    'Resting on a dark honed matte slate stone surface.',
    'Dramatic low-key studio lighting with a soft warm rim light revealing crisp facets, internal inclusions, and subtle surface reflections.',
    'Shot on 100mm f/2.8 macro lens, shallow depth of field, tack-sharp focal plane on the crystal edges, museum catalog quality.',
    'No text, no labels, no watermark, no hands, no people, no synthetic glow effects.',
  ]
    .filter(Boolean)
    .join(' ');
}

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
const SITE_ADMIN_EMAIL = 'karmakurastudio@gmail.com';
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

interface VerifiedUserClaims {
  uid: string;
  email: string;
}

interface AuthedRequest extends Request {
  authedUser?: VerifiedUserClaims;
}

async function verifyFirebaseUserToken(idToken: string): Promise<VerifiedUserClaims> {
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

  return { uid: payload.sub, email: payload.email.toLowerCase() };
}

async function verifyFirebaseAdminToken(idToken: string): Promise<VerifiedUserClaims> {
  const claims = await verifyFirebaseUserToken(idToken);
  if (claims.email !== SITE_ADMIN_EMAIL) {
    throw new Error('Admin privileges required.');
  }
  return claims;
}

async function requireVerifiedUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Sign in with your Google or email account first.' });
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    const claims = await verifyFirebaseUserToken(token);
    (req as AuthedRequest).authedUser = claims;
    next();
  } catch (err) {
    res.status(401).json({
      error: err instanceof Error ? err.message : 'Account verification failed.',
    });
  }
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

// --- Server-Side Account-Linked Patron Key & Gift-Pass Ledger (Zero Client Bypass) ---
interface PatronAccountRecord {
  email: string;
  uid: string;
  unlocked: boolean;
  tier: 'founder' | 'seasonal' | 'lifetime' | 'gift';
  keyCode: string;
  unlockedAt: string;
  source: 'founder' | 'redeem_gift' | 'redeem_master' | 'tier_activation';
}

interface GiftPassRecord {
  code: string;
  issuerEmail: string;
  recipientName: string;
  dedication: string;
  createdAt: string;
  redeemedByEmail?: string;
  redeemedAt?: string;
}

interface ConciergeLedgerEntry {
  refCode: string;
  email: string;
  offering: 'natal_book' | 'live_reading' | 'engraved_artifact';
  clientName: string;
  contactEmail: string;
  natalSummary: string;
  notes: string;
  status: 'received';
  createdAt: string;
}

interface PatronLedgerFile {
  accounts: Record<string, PatronAccountRecord>;
  giftPasses: Record<string, GiftPassRecord>;
  conciergeRequests: Record<string, ConciergeLedgerEntry>;
}

const PATRON_LEDGER_DIR = path.resolve(__dirname, 'uploads');
const PATRON_LEDGER_PATH = path.resolve(PATRON_LEDGER_DIR, 'patron-ledger.json');
fs.mkdirSync(PATRON_LEDGER_DIR, { recursive: true });

function readPatronLedger(): PatronLedgerFile {
  const empty: PatronLedgerFile = { accounts: {}, giftPasses: {}, conciergeRequests: {} };
  if (!PATRON_LEDGER_PATH.startsWith(PATRON_LEDGER_DIR + path.sep)) return empty;
  try {
    if (!fs.existsSync(PATRON_LEDGER_PATH)) return empty;
    const raw = JSON.parse(fs.readFileSync(PATRON_LEDGER_PATH, 'utf8')) as Partial<PatronLedgerFile>;
    return {
      accounts: raw.accounts && typeof raw.accounts === 'object' ? raw.accounts : {},
      giftPasses: raw.giftPasses && typeof raw.giftPasses === 'object' ? raw.giftPasses : {},
      conciergeRequests:
        raw.conciergeRequests && typeof raw.conciergeRequests === 'object'
          ? raw.conciergeRequests
          : {},
    };
  } catch {
    return empty;
  }
}

function writePatronLedger(ledger: PatronLedgerFile): void {
  if (!PATRON_LEDGER_PATH.startsWith(PATRON_LEDGER_DIR + path.sep)) return;
  const tmpPath = `${PATRON_LEDGER_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(ledger, null, 2), 'utf8');
  fs.renameSync(tmpPath, PATRON_LEDGER_PATH);
}

function mintSecureCode(prefix: string): string {
  const bytes = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `${prefix}-${bytes.slice(0, 4)}-${bytes.slice(4, 8)}-${bytes.slice(8, 12)}`;
}

function matchesConfiguredMasterCode(candidate: string): boolean {
  const raw = String(process.env.PATRON_MASTER_CODES || '').trim();
  if (!raw) return false;
  const codes = raw
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter((c) => c.length >= 6);
  const candBuf = Buffer.from(candidate.toUpperCase(), 'utf8');
  for (const valid of codes) {
    const validBuf = Buffer.from(valid, 'utf8');
    if (
      candBuf.length === validBuf.length &&
      crypto.timingSafeEqual(candBuf, validBuf)
    ) {
      return true;
    }
  }
  return false;
}

const redeemRateWindow = new Map<string, { count: number; resetAt: number }>();

function checkRedeemRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = redeemRateWindow.get(key);
  if (!entry || now > entry.resetAt) {
    redeemRateWindow.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

function buildPatronStatusPayload(email: string, uid: string, ledger: PatronLedgerFile) {
  const norm = email.toLowerCase();
  const isFounder = norm === SITE_ADMIN_EMAIL;
  const record = ledger.accounts[norm];
  const unlocked = isFounder || Boolean(record?.unlocked);
  const issuedPasses = Object.values(ledger.giftPasses)
    .filter((p) => p.issuerEmail === norm)
    .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
    .slice(0, 25);
  const conciergeRequests = Object.values(ledger.conciergeRequests)
    .filter((r) => r.email === norm)
    .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
    .slice(0, 25);

  return {
    unlocked,
    email: norm,
    uid,
    tier: isFounder ? 'founder' : record?.tier || null,
    keyCode: isFounder ? record?.keyCode || 'KK-FOUNDER-SANCTUARY' : record?.keyCode || null,
    unlockedAt: isFounder ? record?.unlockedAt || '2026-01-01T00:00:00.000Z' : record?.unlockedAt || null,
    verifiedByBackend: true,
    issuedPasses,
    conciergeRequests,
  };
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

// --- Verified Direct-Importable Open-License Animal Catalog ---
interface OpenCatalogItem {
  id: string;
  name: string;
  species: 'dog' | 'cat' | 'bird' | 'fox' | 'other';
  description: string;
  sourcePlatform: 'Khronos glTF-Sample-Assets' | 'Quaternius CC0' | 'Three.js Open Samples';
  sourceUrl: string;
  downloadUrl: string;
  directImportable: true;
  thumbnailUrl: string;
  licenseType: string;
  commercialAllowed: boolean;
  author: string;
  attributionText: string;
  triangleCount: number;
  animationCount: number;
  fileSizeBytes: number;
  availableClips: string[];
  qualityTier: 'verified-open-rig';
}

const VERIFIED_OPEN_CATALOG: OpenCatalogItem[] = [
  {
    id: 'open-quaternius-husky',
    name: 'Siberian Husky (Rigged 12 Clips)',
    species: 'dog',
    description: 'CC0 skeletal Husky with Idle, Walk, Gallop, Eating, HeadLow, and Jump clips.',
    sourcePlatform: 'Quaternius CC0',
    sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/Husky.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/sanctuary-dog-companion.jpg',
    licenseType: 'CC0 1.0 Universal (Public Domain)',
    commercialAllowed: true,
    author: 'Quaternius',
    attributionText: 'Siberian Husky 3D Model by Quaternius (CC0 1.0)',
    triangleCount: 4120,
    animationCount: 12,
    fileSizeBytes: 577176,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Idle_2_HeadLow',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Eating',
      'AnimalArmature|Jump_ToIdle',
    ],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-quaternius-shiba',
    name: 'Shiba Inu (Rigged 12 Clips)',
    species: 'dog',
    description: 'CC0 rigged Shiba Inu with expressive ears, tail bones, and 12 motion clips.',
    sourcePlatform: 'Quaternius CC0',
    sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/ShibaInu.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/sanctuary-dog-companion.jpg',
    licenseType: 'CC0 1.0 Universal (Public Domain)',
    commercialAllowed: true,
    author: 'Quaternius',
    attributionText: 'Shiba Inu 3D Model by Quaternius (CC0 1.0)',
    triangleCount: 3890,
    animationCount: 12,
    fileSizeBytes: 540592,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Idle_2_HeadLow',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Eating',
      'AnimalArmature|Jump_ToIdle',
    ],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-quaternius-wolf',
    name: 'Forest Wolf (Rigged 12 Clips)',
    species: 'dog',
    description: 'CC0 rigged silver-grey Wolf with full spine, neck, head, ear, and tail rig.',
    sourcePlatform: 'Quaternius CC0',
    sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/Wolf.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/sanctuary-dog-companion.jpg',
    licenseType: 'CC0 1.0 Universal (Public Domain)',
    commercialAllowed: true,
    author: 'Quaternius',
    attributionText: 'Wolf 3D Model by Quaternius (CC0 1.0)',
    triangleCount: 4050,
    animationCount: 12,
    fileSizeBytes: 562000,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Eating',
    ],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-khronos-fox',
    name: 'Khronos Official PBR Fox',
    species: 'fox',
    description: 'Official Khronos glTF 2.0 rigged Fox with Survey, Walk, and Run clips.',
    sourcePlatform: 'Khronos glTF-Sample-Assets',
    sourceUrl: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/Fox/glTF-Binary/Fox.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/sanctuary-cat-companion.jpg',
    licenseType: 'CC-BY 4.0',
    commercialAllowed: true,
    author: 'PixelMannen / Tom Mignone',
    attributionText: 'Fox glTF Sample Asset by PixelMannen & Tom Mignone (CC-BY 4.0)',
    triangleCount: 1152,
    animationCount: 3,
    fileSizeBytes: 162852,
    availableClips: ['Survey', 'Walk', 'Run'],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-threejs-parrot',
    name: 'Tropical Canopy Parrot',
    species: 'bird',
    description: 'Animated tropical emerald parrot specimen from Three.js open examples.',
    sourcePlatform: 'Three.js Open Samples',
    sourceUrl: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf',
    downloadUrl: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/Parrot.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/sanctuary-bird-companion.jpg',
    licenseType: 'MIT / Open Sample Asset',
    commercialAllowed: true,
    author: 'Mirada / Three.js Examples',
    attributionText: 'Parrot animated glTF specimen (Three.js Open Examples)',
    triangleCount: 492,
    animationCount: 1,
    fileSizeBytes: 97024,
    availableClips: ['parrot_A_'],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-threejs-flamingo',
    name: 'Sanctuary Flamingo',
    species: 'bird',
    description: 'Graceful animated flamingo glTF specimen with fluid wingbeat loop.',
    sourcePlatform: 'Three.js Open Samples',
    sourceUrl: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf',
    downloadUrl: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/Flamingo.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/sanctuary-bird-companion.jpg',
    licenseType: 'MIT / Open Sample Asset',
    commercialAllowed: true,
    author: 'Mirada / Three.js Examples',
    attributionText: 'Flamingo animated glTF specimen (Three.js Open Examples)',
    triangleCount: 530,
    animationCount: 1,
    fileSizeBytes: 77428,
    availableClips: ['flamingo_flyA_'],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-threejs-stork',
    name: 'Canopy Stork',
    species: 'bird',
    description: 'Gliding stork glTF specimen ideal for aerial perch and focus mode.',
    sourcePlatform: 'Three.js Open Samples',
    sourceUrl: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf',
    downloadUrl: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/Stork.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/sanctuary-bird-companion.jpg',
    licenseType: 'MIT / Open Sample Asset',
    commercialAllowed: true,
    author: 'Mirada / Three.js Examples',
    attributionText: 'Stork animated glTF specimen (Three.js Open Examples)',
    triangleCount: 510,
    animationCount: 1,
    fileSizeBytes: 86000,
    availableClips: ['stork_flyA_'],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-quaternius-deer',
    name: 'Woodland Sanctuary Deer',
    species: 'other',
    description: 'CC0 rigged forest deer with 12 calm walking, idling, and resting animations.',
    sourcePlatform: 'Quaternius CC0',
    sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/Deer.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/sanctuary-dog-companion.jpg',
    licenseType: 'CC0 1.0 Universal (Public Domain)',
    commercialAllowed: true,
    author: 'Quaternius',
    attributionText: 'Deer 3D Model by Quaternius (CC0 1.0)',
    triangleCount: 3940,
    animationCount: 12,
    fileSizeBytes: 510000,
    availableClips: ['AnimalArmature|Idle', 'AnimalArmature|Walk', 'AnimalArmature|Gallop'],
    qualityTier: 'verified-open-rig',
  },
];

function inferSpecies(text: string): 'dog' | 'cat' | 'bird' | 'fox' | 'other' {
  const lower = text.toLowerCase();
  if (/\b(cat|kitten|feline|tabby|calico|siamese|persian|maine coon)\b/.test(lower)) return 'cat';
  if (/\b(dog|puppy|husky|retriever|shiba|shepherd|corgi|poodle|wolf|beagle|hound)\b/.test(lower))
    return 'dog';
  if (/\b(bird|parrot|eagle|owl|crow|raven|hawk|flamingo|stork|sparrow|robin|pigeon|macaw)\b/.test(lower))
    return 'bird';
  if (/\b(fox)\b/.test(lower)) return 'fox';
  return 'other';
}

function fallbackThumbnailForSpecies(species: 'dog' | 'cat' | 'bird' | 'fox' | 'other'): string {
  if (species === 'cat') return '/src/assets/images/sanctuary-cat-companion.jpg';
  if (species === 'bird') return '/src/assets/images/sanctuary-bird-companion.jpg';
  return '/src/assets/images/sanctuary-dog-companion.jpg';
}

async function querySketchfabPublic(
  queryStr: string,
  animatedOnly: boolean
): Promise<Record<string, unknown>[]> {
  const params = new URLSearchParams({
    type: 'models',
    q: queryStr || 'realistic animal',
    downloadable: 'true',
    count: '12',
    sort_by: '-likeCount',
  });
  if (animatedOnly) {
    params.set('animated', 'true');
  }
  // Prioritize Creative Commons licenses
  params.set('licenses', 'cc0,by,by-sa,by-nc');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const resp = await fetch(`https://api.sketchfab.com/v3/search?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      results?: {
        uid: string;
        name: string;
        description?: string;
        viewerUrl?: string;
        faceCount?: number;
        animationCount?: number;
        license?: { label?: string; slug?: string };
        user?: { displayName?: string };
        thumbnails?: { images?: { url: string; width: number }[] };
      }[];
    };

    return (data.results || []).map((item) => {
      const species = inferSpecies(`${item.name} ${item.description || ''}`);
      const sortedThumbs = [...(item.thumbnails?.images || [])].sort((a, b) => b.width - a.width);
      const bestThumb =
        sortedThumbs.find((img) => img.width <= 720)?.url ||
        sortedThumbs[0]?.url ||
        fallbackThumbnailForSpecies(species);
      const licenseLabel = item.license?.label || 'Creative Commons';
      const licenseSlug = (item.license?.slug || '').toLowerCase();
      const commercialAllowed = !licenseSlug.includes('nc');
      const author = item.user?.displayName || 'Sketchfab Creator';
      const faceCount = Number(item.faceCount || 0);

      return {
        id: `sketchfab-${item.uid}`,
        name: item.name,
        species,
        description:
          (item.description || '').replace(/\s+/g, ' ').trim().slice(0, 180) ||
          'Downloadable Creative Commons 3D model from Sketchfab.',
        sourcePlatform: 'Sketchfab',
        sourceUrl: item.viewerUrl || `https://sketchfab.com/3d-models/${item.uid}`,
        downloadUrl: null,
        directImportable: false,
        thumbnailUrl: bestThumb,
        licenseType: licenseLabel,
        commercialAllowed,
        author,
        attributionText: `"${item.name}" by ${author} (${licenseLabel}) via Sketchfab`,
        triangleCount: faceCount,
        animationCount: Number(item.animationCount || 0),
        fileSizeBytes: 0,
        qualityTier: faceCount >= 12000 ? 'photorealistic' : 'verified-open-rig',
        notes:
          'Download the glTF/GLB archive on Sketchfab with your free account, then drop the .glb file into the Upload tab for automatic rig & license verification.',
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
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

  // Dev parity for Free-Tier Workers AI task router (falls back cleanly to deterministic formula without triggering paid external APIs)
  const devAiDailyCache = new Map<string, { day: string; payload: Record<string, unknown> }>();
  const DEV_SANCTUM_ADDONS: Record<string, { creditCost: number; label: string }> = {
    svg_poster: { creditCost: 2, label: 'Editable Layered SVG Poster' },
    deep_research_pdf: { creditCost: 3, label: 'Deep Research PDF Report' },
    live_translation: { creditCost: 2, label: 'Real-Time Audio Live Translation' },
    dream_world: { creditCost: 3, label: 'Playable Dream World' },
  };

  app.post('/api/chat/luna', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const rawMessage = String(body.message || '').replace(/\s+/g, ' ').trim().slice(0, 600);
    if (!rawMessage) {
      res.status(400).json({ error: 'Please write a message for Luna.', retryable: false });
      return;
    }

    if (!textAi) {
      res.status(503).json({
        error: 'Luna chat is not configured on the server.',
        code: 'MISSING_API_KEY',
        retryable: false,
      });
      return;
    }

    const lang = String(body.lang || 'en').trim().toLowerCase().slice(0, 5);
    const displayLocale = String(body.displayLocale || lang).trim().toLowerCase().slice(0, 5);
    const targetLanguage = getLocaleLanguageName(lang, displayLocale);
    const userName = String(body.userName || '').trim().slice(0, 60);
    const dob = String(body.dob || '').trim().slice(0, 10);
    const activePortal = String(body.activePortal || 'home').trim().slice(0, 40);

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const transcriptLines: string[] = [];
    for (const item of rawHistory) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      const role = entry.role === 'assistant' || entry.from === 'guide' ? 'Luna' : 'User';
      const msgText = String(entry.text || '').replace(/\s+/g, ' ').trim().slice(0, 400);
      if (msgText) transcriptLines.push(`${role}: ${msgText}`);
    }

    const contextHints = [
      userName ? `Visitor name: ${userName}` : '',
      dob ? `Birth date: ${dob}` : '',
      activePortal ? `Current sanctuary chamber: ${activePortal}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const systemInstruction = [
      `You are Luna, the warm, emotionally perceptive sanctuary guide on Karmakura.`,
      `Always reply strictly in ${targetLanguage}.`,
      `Write in a calm, intimate, natural SMS text-message voice: 1 to 3 concise sentences, warm and reflective without sounding robotic, preachy, or theatrical.`,
      `Do not use markdown formatting, bullet points, or hashtags.`,
      `Acknowledge what the visitor just shared directly, offer a grounded contemplative or gentle next reflection suited to their question, and never give medical, legal, or financial guarantees.`,
      contextHints ? `Visitor context: ${contextHints}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const promptInput =
      transcriptLines.length > 0
        ? `Recent conversation:\n${transcriptLines.join('\n')}\n\nLatest message from visitor:\n${rawMessage}\n\nLuna's reply in ${targetLanguage}:`
        : `Message from visitor:\n${rawMessage}\n\nLuna's reply in ${targetLanguage}:`;

    try {
      const interaction = await textAi.interactions.create({
        model: TEXT_MODEL,
        system_instruction: systemInstruction,
        input: promptInput,
        store: false,
      });

      const reply = extractInteractionText(interaction);
      if (!reply) {
        throw new Error('Luna returned an empty reply.');
      }

      res.json({
        ok: true,
        reply,
        model: TEXT_MODEL,
      });
    } catch (err) {
      const mapped = mapGeminiTextError(
        err,
        'Luna could not reach the sanctuary channel right now. Please tap Retry.'
      );
      console.warn(`[LunaChat] Failed (${mapped.status}/${mapped.code}):`, err);
      res.status(mapped.status).json(mapped);
    }
  });

  app.post('/api/ai', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const rawTask = String(body.task || 'daily_reading').trim().toLowerCase();
    const customQuestion = String(body.question || body.prompt || '').replace(/\s+/g, ' ').trim().slice(0, 600);

    const isCustomGeminiTask =
      rawTask === 'custom_dream' ||
      rawTask === 'custom_tarot' ||
      rawTask === 'custom_horoscope' ||
      rawTask === 'custom_cipher' ||
      (rawTask === 'oracle_qa' && Boolean(customQuestion));

    if (isCustomGeminiTask) {
      if (!textAi) {
        res.status(503).json({
          error: 'Personalized AI readings are not configured on the server.',
          code: 'MISSING_API_KEY',
          retryable: false,
        });
        return;
      }

      const lang = String(body.targetLang || body.language || body.lang || 'en').trim().toLowerCase().slice(0, 5);
      const displayLocale = String(body.displayLocale || lang).trim().toLowerCase().slice(0, 5);
      const targetLanguage = getLocaleLanguageName(lang, displayLocale);
      const dob = String(body.dob || '').trim().slice(0, 10);

      try {
        if (rawTask === 'custom_dream') {
          if (!customQuestion) {
            res.status(400).json({ error: 'Please describe your dream first.', retryable: false });
            return;
          }
          const explainStyle = String(body.explainStyle || 'gentle').toLowerCase() === 'classic' ? 'classic' : 'gentle';
          const interaction = await textAi.interactions.create({
            model: TEXT_MODEL,
            system_instruction: [
              `You are Karmakura's dream interpretation guide combining compassionate modern depth psychology with poetic symbolic dream lore.`,
              `Respond strictly in ${targetLanguage}.`,
              `Style mode: ${explainStyle === 'gentle' ? 'clear, warm, grounded, supportive and free of fearmongering' : 'classical symbolic omen & dream dictionary voice mixed with calm hopeful counsel'}.`,
              `Never predict doom or physical harm; even challenging symbols become constructive turning points.`,
            ].join('\n'),
            input: [
              `Dream narrative: "${customQuestion}"`,
              dob ? `Dreamer DOB: ${dob}` : '',
              `Return a structured JSON dream reading in ${targetLanguage} with: a vivid short title (2-6 words), omen ('auspicious' | 'transformative' | 'care'), meaning (2-3 clear sentences on the core dream symbols), gentleSubconscious (2 calm sentences on what emotion or transition the subconscious is processing), hopeReinforcement (1-2 encouraging sentences), practicalAdvice (1-2 actionable grounded steps for today), and luckyNumbers (3 two-digit strings like "07").`,
            ]
              .filter(Boolean)
              .join('\n'),
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  omen: { type: 'string', enum: ['auspicious', 'transformative', 'care'] },
                  meaning: { type: 'string' },
                  gentleSubconscious: { type: 'string' },
                  hopeReinforcement: { type: 'string' },
                  practicalAdvice: { type: 'string' },
                  luckyNumbers: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
                required: [
                  'title',
                  'omen',
                  'meaning',
                  'gentleSubconscious',
                  'hopeReinforcement',
                  'practicalAdvice',
                  'luckyNumbers',
                ],
              },
            },
            store: false,
          });

          const rawText = extractInteractionText(interaction);
          const parsed = safeParseJsonObject(rawText);
          if (!parsed || !parsed.meaning) {
            throw new Error('Malformed dream JSON returned from Gemini.');
          }

          const rawNums = Array.isArray(parsed.luckyNumbers) ? parsed.luckyNumbers : [];
          const normalizedNums = rawNums
            .map((n) => String(n).replace(/\D/g, '').padStart(2, '0').slice(-2))
            .filter((n) => n.length === 2)
            .slice(0, 3);
          while (normalizedNums.length < 3) {
            normalizedNums.push(String(((customQuestion.length * 13 + normalizedNums.length * 29) % 89) + 10));
          }

          const rawOmen = String(parsed.omen || 'transformative').toLowerCase();
          const omen =
            rawOmen === 'auspicious' || rawOmen === 'care' || rawOmen === 'transformative'
              ? rawOmen
              : 'transformative';

          res.json({
            ok: true,
            source: 'gemini',
            model: TEXT_MODEL,
            dream: {
              title: String(parsed.title || customQuestion.slice(0, 36)).trim(),
              omen,
              meaning: String(parsed.meaning || '').trim(),
              gentleSubconscious: String(parsed.gentleSubconscious || '').trim(),
              hopeReinforcement: String(parsed.hopeReinforcement || '').trim(),
              practicalAdvice: String(parsed.practicalAdvice || '').trim(),
              luckyNumbers: normalizedNums,
            },
          });
          return;
        }

        if (rawTask === 'custom_tarot') {
          if (!customQuestion) {
            res.status(400).json({ error: 'Please ask a question for your tarot reading.', retryable: false });
            return;
          }
          const topic = String(body.topic || 'daily').trim().slice(0, 40);
          const cards = Array.isArray(body.cards) ? body.cards.slice(0, 3) : [];
          const cardsSummary = cards
            .map((c, idx) => {
              const cardObj = (c || {}) as Record<string, unknown>;
              const pos = String(cardObj.positionLabel || `Card ${idx + 1}`).slice(0, 40);
              const name = String(cardObj.name || 'Arcana').slice(0, 60);
              const reversed = cardObj.reversed ? 'Reversed' : 'Upright';
              const baseMeaning = String(cardObj.baseMeaning || '').slice(0, 220);
              return `- ${pos}: ${name} (${reversed}) — Traditional core: ${baseMeaning}`;
            })
            .join('\n');

          const interaction = await textAi.interactions.create({
            model: TEXT_MODEL,
            system_instruction: [
              `You are Karmakura's grounded, insightful Tarot reader.`,
              `Respond strictly in ${targetLanguage}.`,
              `Synthesize the drawn Tarot card(s) directly with the visitor's specific question without generic filler or fatalism.`,
              `Keep the tone calm, empowering, and clear.`,
            ].join('\n'),
            input: [
              `Visitor question: "${customQuestion}"`,
              `Topic focus: ${topic}`,
              dob ? `Visitor DOB: ${dob}` : '',
              `Drawn Tarot Cards:\n${cardsSummary || '- Focus Arcana drawn'}`,
              `Return a structured JSON tarot synthesis in ${targetLanguage} with headline (short poetic synthesis title), narrative (3-4 cohesive sentences weaving these exact cards to answer the visitor's question directly), and actionHint (1-2 clear, practical steps for the next 48 hours).`,
            ]
              .filter(Boolean)
              .join('\n'),
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  headline: { type: 'string' },
                  narrative: { type: 'string' },
                  actionHint: { type: 'string' },
                },
                required: ['headline', 'narrative', 'actionHint'],
              },
            },
            store: false,
          });

          const rawText = extractInteractionText(interaction);
          const parsed = safeParseJsonObject(rawText);
          if (!parsed || !parsed.narrative) {
            throw new Error('Malformed tarot JSON returned from Gemini.');
          }

          res.json({
            ok: true,
            source: 'gemini',
            model: TEXT_MODEL,
            headline: String(parsed.headline || '').trim(),
            narrative: String(parsed.narrative || '').trim(),
            actionHint: String(parsed.actionHint || '').trim(),
          });
          return;
        }

        if (rawTask === 'custom_horoscope') {
          if (!customQuestion) {
            res.status(400).json({ error: 'Please ask a cosmic question first.', retryable: false });
            return;
          }
          const signName = String(body.signName || '').trim().slice(0, 40);
          const signDateRange = String(body.signDateRange || '').trim().slice(0, 40);
          const signElement = String(body.signElement || '').trim().slice(0, 30);
          const weekdayName = String(body.weekdayName || '').trim().slice(0, 40);
          const planetName = String(body.planetName || '').trim().slice(0, 40);
          const lifePathNumber = body.lifePathNumber ? String(body.lifePathNumber) : '';

          const interaction = await textAi.interactions.create({
            model: TEXT_MODEL,
            system_instruction: [
              `You are Karmakura's thoughtful astrological guide blending Western zodiac archetypes with Thai/Vedic planetary weekday wisdom.`,
              `Respond strictly in ${targetLanguage}.`,
              `Keep guidance warm, empowering, and directly responsive to the visitor's question.`,
            ].join('\n'),
            input: [
              `Visitor question: "${customQuestion}"`,
              `Active chart anchor: ${signName} (${signDateRange}, ${signElement} element) | Weekday Ruler: ${weekdayName} (${planetName})`,
              dob ? `Birth Date: ${dob}${lifePathNumber ? ` (Life Path ${lifePathNumber})` : ''}` : '',
              `Return a structured JSON horoscope reflection in ${targetLanguage} with headline, narrative (3 warm sentences answering the visitor's question through their sign & weekday planet), loveHint (1 sentence on relationships/heart), workHint (1 sentence on craft/purpose), and mindfulPractice (1 short grounding practice for today).`,
            ]
              .filter(Boolean)
              .join('\n'),
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  headline: { type: 'string' },
                  narrative: { type: 'string' },
                  loveHint: { type: 'string' },
                  workHint: { type: 'string' },
                  mindfulPractice: { type: 'string' },
                },
                required: ['headline', 'narrative', 'loveHint', 'workHint', 'mindfulPractice'],
              },
            },
            store: false,
          });

          const rawText = extractInteractionText(interaction);
          const parsed = safeParseJsonObject(rawText);
          if (!parsed || !parsed.narrative) {
            throw new Error('Malformed horoscope JSON returned from Gemini.');
          }

          res.json({
            ok: true,
            source: 'gemini',
            model: TEXT_MODEL,
            headline: String(parsed.headline || '').trim(),
            narrative: String(parsed.narrative || '').trim(),
            loveHint: String(parsed.loveHint || '').trim(),
            workHint: String(parsed.workHint || '').trim(),
            mindfulPractice: String(parsed.mindfulPractice || '').trim(),
          });
          return;
        }

        if (rawTask === 'custom_cipher') {
          if (!customQuestion) {
            res.status(400).json({ error: 'Please ask a question about your birth cipher.', retryable: false });
            return;
          }
          const weekday = String(body.weekday || '').trim().slice(0, 40);
          const asianZodiac = String(body.asianZodiac || '').trim().slice(0, 40);
          const westernSign = String(body.westernSign || '').trim().slice(0, 40);
          const element = String(body.element || '').trim().slice(0, 40);
          const lifePathNumber = String(body.lifePathNumber || '').trim().slice(0, 12);
          const personalYear = String(body.personalYear || '').trim().slice(0, 12);
          const guardianCard = String(body.guardianCard || '').trim().slice(0, 60);
          const alignedCrystal = String(body.alignedCrystal || '').trim().slice(0, 60);

          const interaction = await textAi.interactions.create({
            model: TEXT_MODEL,
            system_instruction: [
              `You are Karmakura's Birth Cipher interpreter uniting numerology (Life Path & Personal Year), Asian 4-pillar zodiac/element lore, and Tarot guardian symbolism.`,
              `Respond strictly in ${targetLanguage}.`,
              `Be concrete, warm, observant, and directly answer the visitor's inquiry using their specific cipher coordinates.`,
            ].join('\n'),
            input: [
              `Visitor question: "${customQuestion}"`,
              `Birth Cipher Profile: DOB=${dob || 'not set'} | Weekday=${weekday} | Asian Zodiac=${asianZodiac} | Western Sign=${westernSign} | Element=${element} | Life Path=${lifePathNumber} | Personal Year=${personalYear} | Guardian Card=${guardianCard} | Crystal=${alignedCrystal}`,
              `Return a structured JSON Birth Cipher reading in ${targetLanguage} with headline (short title), narrative (3-4 cohesive sentences synthesizing these specific coordinates to answer the visitor's question), and guidance (1-2 practical steps aligned with their current Personal Year & Element).`,
            ].join('\n'),
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  headline: { type: 'string' },
                  narrative: { type: 'string' },
                  guidance: { type: 'string' },
                },
                required: ['headline', 'narrative', 'guidance'],
              },
            },
            store: false,
          });

          const rawText = extractInteractionText(interaction);
          const parsed = safeParseJsonObject(rawText);
          if (!parsed || !parsed.narrative) {
            throw new Error('Malformed cipher JSON returned from Gemini.');
          }

          res.json({
            ok: true,
            source: 'gemini',
            model: TEXT_MODEL,
            headline: String(parsed.headline || '').trim(),
            narrative: String(parsed.narrative || '').trim(),
            guidance: String(parsed.guidance || '').trim(),
          });
          return;
        }

        // oracle_qa with custom question
        const chamber = String(body.chamber || body.tab || 'home').trim().slice(0, 40);
        const interaction = await textAi.interactions.create({
          model: TEXT_MODEL,
          system_instruction: `You are Karmakura's calm contemplative guide. Reply strictly in ${targetLanguage} in 2-3 clear, supportive sentences with zero markdown formatting.`,
          input: `Chamber: ${chamber}\n${dob ? `DOB: ${dob}\n` : ''}Question: "${customQuestion}"`,
          store: false,
        });

        const readingText = extractInteractionText(interaction);
        if (!readingText) {
          throw new Error('Empty oracle response returned from Gemini.');
        }

        res.json({
          ok: true,
          source: 'gemini',
          model: TEXT_MODEL,
          task: 'oracle_qa',
          reading: readingText,
        });
        return;
      } catch (err) {
        const mapped = mapGeminiTextError(
          err,
          'Unable to complete your custom reading right now. Please tap Retry.'
        );
        console.warn(`[CustomAI:${rawTask}] Failed (${mapped.status}/${mapped.code}):`, err);
        res.status(mapped.status).json(mapped);
        return;
      }
    }

    const task = [
      'daily_reading',
      'oracle_qa',
      'dream_category',
      'quick_score',
      'short_translate',
    ].includes(rawTask)
      ? rawTask
      : 'daily_reading';
    const name = String(body.name || '').trim().slice(0, 60);
    const dob = String(body.dob || '').trim().slice(0, 10);
    const sign = String(body.sign || '').trim().toLowerCase().slice(0, 24);
    const chamber = String(body.chamber || body.tab || 'home').trim().slice(0, 40);
    const archetype = String(body.archetype || '').trim().slice(0, 80);
    const lang = String(body.targetLang || body.language || 'en').trim().toLowerCase().slice(0, 2);
    const today = new Date().toISOString().slice(0, 10);

    const cacheKey = `${today}:${task}:${chamber}:${lang}:${dob || sign || 'anon'}:${archetype}`;
    const hit = devAiDailyCache.get(cacheKey);
    if (hit && hit.day === today) {
      res.json({ ...hit.payload, cached: true });
      return;
    }

    const formula = buildFormulaReading({ name, dob, chamber, archetype, today });
    const payload: Record<string, unknown> = {
      ok: true,
      source: 'formula',
      task,
      tier: 'free',
      reading: formula.text,
      facts: formula.facts,
      cached: false,
    };

    if (devAiDailyCache.size >= 120) {
      const oldest = devAiDailyCache.keys().next().value;
      if (oldest) devAiDailyCache.delete(oldest);
    }
    devAiDailyCache.set(cacheKey, { day: today, payload });
    res.json(payload);
  });

  // Dev parity for Inner Sanctum credit-gated add-on route (never fires external paid APIs for free traffic)
  app.post('/api/sanctum/addon', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const addonId = String(body.addonId || '').trim().slice(0, 32);
    const spec = DEV_SANCTUM_ADDONS[addonId];
    if (!spec) {
      res.status(400).json({ error: 'Unknown Inner Sanctum add-on.' });
      return;
    }
    res.status(403).json({
      ok: false,
      gated: true,
      reason: 'inner_sanctum_required',
      addonId,
      requiredCredits: spec.creditCost,
      creditsRemaining: 0,
    });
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

  // Crystal Macro Specimen Photography (Nano Banana 3 with server memory cache & strict error propagation)
  app.post('/api/crystal/image', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const rawId = String(body.mineralId || '').trim().slice(0, 64);
    const rawName = String(body.mineralName || '').trim().slice(0, 80);
    const rawFormula = String(body.mineralFormula || '').trim().slice(0, 60);
    const rawColor = String(body.colorHint || '').trim().slice(0, 40);
    const forceRefresh = Boolean(body.forceRefresh);

    const cacheKey = normalizeMineralCacheKey(rawId || rawName);
    if (!cacheKey || !rawName) {
      res.status(400).json({
        error: 'A valid mineral name or id is required.',
        retryable: false,
      });
      return;
    }

    if (!forceRefresh) {
      const hit = crystalImageCache.get(cacheKey);
      if (hit) {
        // Refresh LRU order
        crystalImageCache.delete(cacheKey);
        crystalImageCache.set(cacheKey, hit);
        res.json({
          imageUrl: hit.imageUrl,
          mimeType: hit.mimeType,
          model: hit.model,
          mineralKey: cacheKey,
          cached: true,
        });
        return;
      }
    }

    if (!crystalImageAi) {
      res.status(503).json({
        error: 'Crystal image generation is not configured on the server.',
        code: 'MISSING_API_KEY',
        retryable: false,
      });
      return;
    }

    try {
      let pending = !forceRefresh ? inFlightCrystalImages.get(cacheKey) : undefined;
      if (!pending) {
        const prompt = buildCrystalMacroPrompt({
          mineralName: rawName,
          mineralFormula: rawFormula,
          colorHint: rawColor,
        });

        pending = (async () => {
          const interaction = await crystalImageAi.interactions.create({
            model: CRYSTAL_IMAGE_MODEL,
            input: prompt,
            response_format: {
              type: 'image',
              aspect_ratio: '4:3',
              image_size: '1K',
            },
            store: false,
          });

          let imageData: string | undefined = interaction.output_image?.data;
          let mimeType: string = interaction.output_image?.mime_type || 'image/png';

          if (!imageData) {
            for (const step of interaction.steps ?? []) {
              if (step.type === 'model_output') {
                for (const block of step.content ?? []) {
                  if (block.type === 'image' && block.data) {
                    imageData = block.data;
                    mimeType = block.mime_type || 'image/png';
                    break;
                  }
                }
              }
              if (imageData) break;
            }
          }

          if (!imageData) {
            throw new Error(
              `No image returned by ${CRYSTAL_IMAGE_MODEL} (status: ${interaction.status || 'unknown'}).`
            );
          }

          const entry: CrystalImageCacheEntry = {
            imageUrl: `data:${mimeType};base64,${imageData}`,
            mimeType,
            model: CRYSTAL_IMAGE_MODEL,
            createdAt: Date.now(),
          };

          if (crystalImageCache.size >= MAX_CRYSTAL_IMAGE_CACHE) {
            const oldestKey = crystalImageCache.keys().next().value;
            if (oldestKey) crystalImageCache.delete(oldestKey);
          }
          crystalImageCache.set(cacheKey, entry);
          return entry;
        })().finally(() => {
          inFlightCrystalImages.delete(cacheKey);
        });

        inFlightCrystalImages.set(cacheKey, pending);
      }

      const result = await pending;
      res.json({
        imageUrl: result.imageUrl,
        mimeType: result.mimeType,
        model: result.model,
        mineralKey: cacheKey,
        cached: false,
      });
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      const safeMsg = rawMsg.replace(/AIza[0-9A-Za-z_\-]{20,}/g, '[redacted]').slice(0, 220);

      let status = 502;
      let friendlyError = 'Unable to generate crystal specimen photograph. Please retry.';
      let code = 'IMAGE_GEN_FAILED';

      if (isRateLimitErrorMessage(safeMsg)) {
        status = 429;
        code = 'RATE_LIMITED';
        friendlyError = 'Crystal photo generator is temporarily rate-limited. Please retry in a moment.';
      } else if (/\b401\b|\b403\b|API_KEY|PERMISSION_DENIED|billing|paid/i.test(safeMsg)) {
        status = 403;
        code = 'AUTH_OR_BILLING_REQUIRED';
        friendlyError = 'A paid Gemini API key with image access is required to generate crystal photos.';
      } else if (/\b400\b|INVALID_ARGUMENT/i.test(safeMsg)) {
        status = 400;
        code = 'INVALID_REQUEST';
        friendlyError = `Crystal photo request was rejected: ${safeMsg}`;
      } else if (safeMsg) {
        friendlyError = `Crystal photo generation failed: ${safeMsg}`;
      }

      console.warn(`[CrystalImage] Failed for "${cacheKey}" (${status}/${code}): ${safeMsg}`);
      res.status(status).json({
        error: friendlyError,
        code,
        retryable: true,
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

      res.json({
        items: results,
        sources: {
          openCatalog: true,
          sketchfabPublicSearch: true,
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

  // --- Account-Linked Patron Key, Gift Pass & Concierge API (Backend-Verified) ---
  app.get('/api/patron/status', requireVerifiedUser, (req: Request, res: Response) => {
    const user = (req as AuthedRequest).authedUser!;
    const ledger = readPatronLedger();
    res.json(buildPatronStatusPayload(user.email, user.uid, ledger));
  });

  app.post('/api/patron/redeem', requireVerifiedUser, (req: Request, res: Response) => {
    const user = (req as AuthedRequest).authedUser!;
    const rateKey = `${req.ip || 'ip'}:${user.email}`;
    if (!checkRedeemRateLimit(rateKey)) {
      res.status(429).json({ error: 'Too many code attempts. Please wait a few minutes.' });
      return;
    }

    const rawCode = String(req.body?.code || '').trim().toUpperCase();
    if (!/^[A-Z0-9-]{6,32}$/.test(rawCode)) {
      res.status(400).json({ error: 'Please enter a valid Patron Key or Gift Pass code.' });
      return;
    }

    const ledger = readPatronLedger();
    const pass = ledger.giftPasses[rawCode];

    if (pass) {
      if (pass.redeemedByEmail && pass.redeemedByEmail !== user.email) {
        res.status(409).json({ error: 'This Gift Pass has already been claimed by another account.' });
        return;
      }
      const nowIso = new Date().toISOString();
      pass.redeemedByEmail = user.email;
      pass.redeemedAt = nowIso;
      ledger.accounts[user.email] = {
        email: user.email,
        uid: user.uid,
        unlocked: true,
        tier: 'gift',
        keyCode: rawCode,
        unlockedAt: nowIso,
        source: 'redeem_gift',
      };
      writePatronLedger(ledger);
      res.json({
        ok: true,
        message: 'Gift Pass verified and linked to your account.',
        status: buildPatronStatusPayload(user.email, user.uid, ledger),
      });
      return;
    }

    if (matchesConfiguredMasterCode(rawCode)) {
      const nowIso = new Date().toISOString();
      ledger.accounts[user.email] = {
        email: user.email,
        uid: user.uid,
        unlocked: true,
        tier: 'lifetime',
        keyCode: rawCode,
        unlockedAt: nowIso,
        source: 'redeem_master',
      };
      writePatronLedger(ledger);
      res.json({
        ok: true,
        message: 'Patron Key verified and bound to your account.',
        status: buildPatronStatusPayload(user.email, user.uid, ledger),
      });
      return;
    }

    res.status(404).json({
      error: 'Code not recognized. Check the spelling or request a Gift Pass from a Patron.',
    });
  });

  app.post('/api/patron/activate', requireVerifiedUser, (req: Request, res: Response) => {
    const user = (req as AuthedRequest).authedUser!;
    const rawTier = String(req.body?.tier || 'seasonal');
    const tier: 'seasonal' | 'lifetime' = rawTier === 'lifetime' ? 'lifetime' : 'seasonal';
    const ledger = readPatronLedger();
    const existingAccount = ledger.accounts[user.email];
    const nowIso = new Date().toISOString();
    const keyCode = existingAccount?.keyCode || mintSecureCode('KK-KEY');

    ledger.accounts[user.email] = {
      email: user.email,
      uid: user.uid,
      unlocked: true,
      tier,
      keyCode,
      unlockedAt: existingAccount?.unlockedAt || nowIso,
      source: 'tier_activation',
    };
    writePatronLedger(ledger);
    res.json({
      ok: true,
      status: buildPatronStatusPayload(user.email, user.uid, ledger),
    });
  });

  app.post('/api/patron/gift-pass', requireVerifiedUser, (req: Request, res: Response) => {
    const user = (req as AuthedRequest).authedUser!;
    const ledger = readPatronLedger();
    const status = buildPatronStatusPayload(user.email, user.uid, ledger);
    if (!status.unlocked) {
      res.status(403).json({ error: 'An active Patron Key is required to mint shareable Gift Passes.' });
      return;
    }

    const activeUnredeemed = Object.values(ledger.giftPasses).filter(
      (p) => p.issuerEmail === user.email && !p.redeemedByEmail
    ).length;
    if (activeUnredeemed >= 20) {
      res.status(429).json({ error: 'You have reached the active unredeemed Gift Pass limit (20).' });
      return;
    }

    const recipientName = String(req.body?.recipientName || '').trim().slice(0, 60) || 'Honored Guest';
    const dedication = String(req.body?.dedication || '').trim().slice(0, 220);
    const code = mintSecureCode('KK-GIFT');
    const pass: GiftPassRecord = {
      code,
      issuerEmail: user.email,
      recipientName,
      dedication,
      createdAt: new Date().toISOString(),
    };
    ledger.giftPasses[code] = pass;
    writePatronLedger(ledger);
    res.json({
      ok: true,
      pass,
      status: buildPatronStatusPayload(user.email, user.uid, ledger),
    });
  });

  app.post('/api/patron/concierge', requireVerifiedUser, (req: Request, res: Response) => {
    const user = (req as AuthedRequest).authedUser!;
    const rawOffering = String(req.body?.offering || '');
    const allowedOfferings = new Set(['natal_book', 'live_reading', 'engraved_artifact']);
    if (!allowedOfferings.has(rawOffering)) {
      res.status(400).json({ error: 'Invalid bespoke commission selection.' });
      return;
    }
    const clientName = String(req.body?.clientName || '').trim().slice(0, 80) || 'Private Client';
    const contactEmail = String(req.body?.contactEmail || user.email).trim().slice(0, 120);
    const natalSummary = String(req.body?.natalSummary || '').trim().slice(0, 200);
    const notes = String(req.body?.notes || '').trim().slice(0, 500);
    const refCode = `PS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const ledger = readPatronLedger();
    const entry: ConciergeLedgerEntry = {
      refCode,
      email: user.email,
      offering: rawOffering as ConciergeLedgerEntry['offering'],
      clientName,
      contactEmail,
      natalSummary,
      notes,
      status: 'received',
      createdAt: new Date().toISOString(),
    };
    ledger.conciergeRequests[refCode] = entry;
    writePatronLedger(ledger);

    res.json({
      ok: true,
      request: entry,
      status: buildPatronStatusPayload(user.email, user.uid, ledger),
    });
  });

  // Ensure /ads.txt is always served as plain text (200) rather than SPA HTML fallback
  app.get('/ads.txt', (_req: Request, res: Response) => {
    const adsPath = path.resolve(__dirname, IS_PROD ? 'dist' : 'public', 'ads.txt');
    if (fs.existsSync(adsPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.status(200).sendFile(adsPath);
      return;
    }
    res.status(404).type('text/plain; charset=utf-8').send('Not found');
  });

  const httpServer = http.createServer(app);

  // Mount Vite middleware in dev or serve built SPA in production
  if (!IS_PROD) {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        ws: hmrDisabled ? false : undefined,
        watch: hmrDisabled ? null : {},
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

startServer().catch((err) => {
  console.error('Failed to start Karmakura server:', err);
  process.exit(1);
});
