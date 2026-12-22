import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  ADMIN_EMAIL,
  ALL_PERSONALITIES,
  AnimalBehaviorConfig,
  AnimalCompanionRecord,
  AnimalPersonality,
  AnimalSpecies,
  AnimationClipMap,
  CompanionAnchorPosition,
  DEFAULT_GLOBAL_COMPANION_SETTINGS,
  DEFAULT_OPEN_COMPANIONS,
  DiscoverySearchResult,
  GlobalCompanionSettings,
  RenderQuality,
  SPECIES_FALLBACK_PORTRAITS,
} from '../types/animalCompanion';

const VALID_SPECIES: AnimalSpecies[] = ['dog', 'cat', 'bird', 'fox', 'other'];
const VALID_QUALITIES: RenderQuality[] = ['auto', 'high', 'medium', 'low'];
const VALID_POSITIONS: CompanionAnchorPosition[] = [
  'bottom-right',
  'bottom-left',
  'reading-anchor',
];

export function isVerifiedAdminUser(user: User | null): boolean {
  if (!user || !user.email || !user.emailVerified) return false;
  return user.email.toLowerCase() === ADMIN_EMAIL;
}

function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || `companion_${Date.now()}`;
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function parseCompanionDoc(id: string, data: Record<string, unknown>): AnimalCompanionRecord {
  const species: AnimalSpecies = VALID_SPECIES.includes(data.species as AnimalSpecies)
    ? (data.species as AnimalSpecies)
    : 'dog';
  const personality: AnimalPersonality = ALL_PERSONALITIES.includes(
    data.personality as AnimalPersonality
  )
    ? (data.personality as AnimalPersonality)
    : 'calm';

  const rawBehavior = (data.behaviorConfig || {}) as Record<string, unknown>;
  const behaviorConfig: AnimalBehaviorConfig = {
    scale: clampNum(rawBehavior.scale, 0.4, 2.5, 1.0),
    yOffset: clampNum(rawBehavior.yOffset, -1, 1.5, 0),
    rotationY: clampNum(rawBehavior.rotationY, -Math.PI, Math.PI, 0.35),
    gazeStrength: clampNum(rawBehavior.gazeStrength, 0, 1.5, 0.72),
    blinkRate: clampNum(rawBehavior.blinkRate, 0.05, 0.8, 0.22),
    breathingIntensity: clampNum(rawBehavior.breathingIntensity, 0, 2, 1.0),
    soundProfile:
      rawBehavior.soundProfile === 'dog' ||
      rawBehavior.soundProfile === 'cat' ||
      rawBehavior.soundProfile === 'bird' ||
      rawBehavior.soundProfile === 'gentle'
        ? rawBehavior.soundProfile
        : species === 'cat'
          ? 'cat'
          : species === 'bird'
            ? 'bird'
            : 'dog',
  };

  const rawLicense = (data.license || {}) as Record<string, unknown>;
  const rawAnimMap = (data.animationMap || {}) as Record<string, unknown>;
  const animationMap: AnimationClipMap = {};
  (['idle', 'walk', 'run', 'sit', 'sleep', 'stretch', 'curious', 'happy'] as const).forEach((k) => {
    if (typeof rawAnimMap[k] === 'string' && rawAnimMap[k]) {
      animationMap[k] = String(rawAnimMap[k]).slice(0, 120);
    }
  });

  const createdTs =
    data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : undefined;
  const updatedTs =
    data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : undefined;

  return {
    id,
    name: String(data.name || 'Unnamed Companion').slice(0, 80),
    species,
    description: String(data.description || '').slice(0, 320),
    published: Boolean(data.published),
    qualityTier: data.qualityTier === 'photorealistic' ? 'photorealistic' : 'verified-open-rig',
    modelUrl: String(data.modelUrl || ''),
    localFileName: typeof data.localFileName === 'string' ? data.localFileName : undefined,
    thumbnailUrl:
      typeof data.thumbnailUrl === 'string' && data.thumbnailUrl
        ? data.thumbnailUrl
        : SPECIES_FALLBACK_PORTRAITS[species],
    fileFormat: data.fileFormat === 'gltf' ? 'gltf' : 'glb',
    fileSizeBytes: Math.max(0, Math.floor(Number(data.fileSizeBytes || 0))),
    triangleCount: Math.max(0, Math.floor(Number(data.triangleCount || 0))),
    boneCount: Math.max(0, Math.floor(Number(data.boneCount || 0))),
    availableClips: Array.isArray(data.availableClips)
      ? data.availableClips.map((c) => String(c).slice(0, 120)).slice(0, 40)
      : [],
    animationMap,
    personality,
    behaviorConfig,
    license: {
      licenseType: String(rawLicense.licenseType || 'Unknown License').slice(0, 80),
      author: String(rawLicense.author || 'Unknown Creator').slice(0, 100),
      sourcePlatform: String(rawLicense.sourcePlatform || 'Direct Upload').slice(0, 80),
      sourceUrl: String(rawLicense.sourceUrl || '').slice(0, 400),
      attributionText: String(rawLicense.attributionText || '').slice(0, 240),
      commercialAllowed: rawLicense.commercialAllowed !== false,
      verifiedAt: String(rawLicense.verifiedAt || new Date().toISOString()).slice(0, 40),
    },
    createdAt: createdTs,
    updatedAt: updatedTs,
  };
}

/**
 * Real-time subscription to Firestore companion records merged cleanly with verified open starter models.
 */
export function subscribeCompanions(
  onUpdate: (companions: AnimalCompanionRecord[]) => void,
  includeUnpublished: boolean
): () => void {
  const colRef = collection(db, 'animalCompanions');
  const targetQuery = includeUnpublished ? colRef : query(colRef, where('published', '==', true));
  return onSnapshot(
    targetQuery,
    (snap) => {
      const firestoreItems = snap.docs
        .map((d) => parseCompanionDoc(d.id, d.data() as Record<string, unknown>))
        .filter((item) => includeUnpublished || item.published);

      const byId = new Map<string, AnimalCompanionRecord>();
      // Seed verified open starters first; any Firestore doc with the same ID overrides them
      DEFAULT_OPEN_COMPANIONS.forEach((starter) => {
        if (includeUnpublished || starter.published) {
          byId.set(starter.id, starter);
        }
      });
      firestoreItems.forEach((item) => {
        byId.set(item.id, item);
      });

      onUpdate(Array.from(byId.values()));
    },
    () => {
      // Graceful fallback to verified open starter catalog if Firestore is offline or rules deny unpublished list
      onUpdate(DEFAULT_OPEN_COMPANIONS.filter((c) => includeUnpublished || c.published));
    }
  );
}

/**
 * Real-time subscription to global site companion settings (`animalSettings/global`).
 */
export function subscribeGlobalCompanionSettings(
  onUpdate: (settings: GlobalCompanionSettings) => void
): () => void {
  const ref = doc(db, 'animalSettings', 'global');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(DEFAULT_GLOBAL_COMPANION_SETTINGS);
        return;
      }
      const d = snap.data() as Record<string, unknown>;
      onUpdate({
        activeCompanionId:
          typeof d.activeCompanionId === 'string' && d.activeCompanionId
            ? d.activeCompanionId
            : DEFAULT_GLOBAL_COMPANION_SETTINGS.activeCompanionId,
        enabledByDefault: d.enabledByDefault !== false,
        defaultPosition: VALID_POSITIONS.includes(d.defaultPosition as CompanionAnchorPosition)
          ? (d.defaultPosition as CompanionAnchorPosition)
          : DEFAULT_GLOBAL_COMPANION_SETTINGS.defaultPosition,
        defaultQuality: VALID_QUALITIES.includes(d.defaultQuality as RenderQuality)
          ? (d.defaultQuality as RenderQuality)
          : DEFAULT_GLOBAL_COMPANION_SETTINGS.defaultQuality,
        soundEnabledByDefault: Boolean(d.soundEnabledByDefault),
        updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toDate().toISOString() : undefined,
      });
    },
    () => {
      onUpdate(DEFAULT_GLOBAL_COMPANION_SETTINGS);
    }
  );
}

/**
 * Admin-only: Create or update an animal companion record in Firestore.
 */
export async function saveCompanionRecord(record: AnimalCompanionRecord): Promise<void> {
  const id = sanitizeDocId(record.id);
  const path = `animalCompanions/${id}`;
  const ref = doc(db, 'animalCompanions', id);

  const cleanAnimMap: Record<string, string> = {};
  (['idle', 'walk', 'run', 'sit', 'sleep', 'stretch', 'curious', 'happy'] as const).forEach((k) => {
    const val = record.animationMap[k];
    if (typeof val === 'string' && val.trim()) {
      cleanAnimMap[k] = val.trim().slice(0, 120);
    }
  });

  const payload: Record<string, unknown> = {
    id,
    name: record.name.trim().slice(0, 80) || 'Companion',
    species: VALID_SPECIES.includes(record.species) ? record.species : 'dog',
    description: (record.description || '').trim().slice(0, 320),
    published: Boolean(record.published),
    qualityTier: record.qualityTier === 'photorealistic' ? 'photorealistic' : 'verified-open-rig',
    modelUrl: record.modelUrl.trim().slice(0, 500),
    thumbnailUrl: (record.thumbnailUrl || SPECIES_FALLBACK_PORTRAITS[record.species]).slice(0, 500),
    fileFormat: record.fileFormat === 'gltf' ? 'gltf' : 'glb',
    fileSizeBytes: Math.max(0, Math.min(50000000, Math.floor(record.fileSizeBytes || 0))),
    triangleCount: Math.max(0, Math.min(5000000, Math.floor(record.triangleCount || 0))),
    boneCount: Math.max(0, Math.min(1000, Math.floor(record.boneCount || 0))),
    availableClips: (record.availableClips || []).map((c) => String(c).slice(0, 120)).slice(0, 40),
    animationMap: cleanAnimMap,
    personality: ALL_PERSONALITIES.includes(record.personality) ? record.personality : 'calm',
    behaviorConfig: {
      scale: clampNum(record.behaviorConfig.scale, 0.4, 2.5, 1.0),
      yOffset: clampNum(record.behaviorConfig.yOffset, -1, 1.5, 0),
      rotationY: clampNum(record.behaviorConfig.rotationY, -Math.PI, Math.PI, 0.35),
      gazeStrength: clampNum(record.behaviorConfig.gazeStrength, 0, 1.5, 0.72),
      blinkRate: clampNum(record.behaviorConfig.blinkRate, 0.05, 0.8, 0.22),
      breathingIntensity: clampNum(record.behaviorConfig.breathingIntensity, 0, 2, 1.0),
      soundProfile: record.behaviorConfig.soundProfile || 'dog',
    },
    license: {
      licenseType: (record.license.licenseType || 'CC0 1.0').trim().slice(0, 80),
      author: (record.license.author || 'Unknown').trim().slice(0, 100),
      sourcePlatform: (record.license.sourcePlatform || 'Direct Upload').trim().slice(0, 80),
      sourceUrl: (record.license.sourceUrl || '').trim().slice(0, 400),
      attributionText: (record.license.attributionText || '').trim().slice(0, 240),
      commercialAllowed: record.license.commercialAllowed !== false,
      verifiedAt: (record.license.verifiedAt || new Date().toISOString()).slice(0, 40),
    },
    updatedAt: serverTimestamp(),
  };

  if (record.localFileName && /^[a-zA-Z0-9_-]+\.glb$/.test(record.localFileName)) {
    payload.localFileName = record.localFileName;
  }

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      const updatePayload = { ...payload };
      delete updatePayload.id;
      await updateDoc(ref, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Admin-only: Delete a companion record from Firestore (and remove local uploaded file if any).
 */
export async function deleteCompanionRecord(record: AnimalCompanionRecord): Promise<void> {
  const id = sanitizeDocId(record.id);
  const path = `animalCompanions/${id}`;
  try {
    await deleteDoc(doc(db, 'animalCompanions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  if (record.localFileName && /^[a-zA-Z0-9_-]+\.glb$/.test(record.localFileName)) {
    try {
      await adminApiFetch(`/api/admin/animals/file/${encodeURIComponent(record.localFileName)}`, {
        method: 'DELETE',
      });
    } catch {
      // Local file cleanup is best-effort if already removed
    }
  }
}

/**
 * Admin-only: Save global companion settings (`animalSettings/global`).
 */
export async function saveGlobalCompanionSettings(
  settings: GlobalCompanionSettings
): Promise<void> {
  const path = 'animalSettings/global';
  try {
    await setDoc(doc(db, 'animalSettings', 'global'), {
      activeCompanionId: sanitizeDocId(settings.activeCompanionId),
      enabledByDefault: Boolean(settings.enabledByDefault),
      defaultPosition: VALID_POSITIONS.includes(settings.defaultPosition)
        ? settings.defaultPosition
        : 'bottom-right',
      defaultQuality: VALID_QUALITIES.includes(settings.defaultQuality)
        ? settings.defaultQuality
        : 'auto',
      soundEnabledByDefault: Boolean(settings.soundEnabledByDefault),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Authenticated Express Admin API Client ---
export async function adminApiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in with your verified admin Google account first.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
}

export async function discoverOpenAnimalModels(params: {
  q?: string;
  species?: string;
  source?: string;
  animatedOnly?: boolean;
}): Promise<{
  items: DiscoverySearchResult[];
  sources: { openCatalog: boolean; sketchfabPublicSearch: boolean; polyPizzaConfigured: boolean };
}> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.species && params.species !== 'all') qs.set('species', params.species);
  if (params.source && params.source !== 'all') qs.set('source', params.source);
  if (params.animatedOnly === false) qs.set('animatedOnly', 'false');

  const resp = await adminApiFetch(`/api/admin/animals/discover?${qs.toString()}`);
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || 'Asset discovery failed.');
  }
  return data;
}

export interface ServerGlbUploadResult {
  ok: boolean;
  fileName: string;
  modelUrl: string;
  metadata: {
    fileFormat: 'glb';
    fileSizeBytes: number;
    availableClips: string[];
    triangleCount: number;
    boneCount: number;
    meshCount: number;
    hasDraco: boolean;
    hasKtx2: boolean;
    generator: string;
  };
}

export async function uploadGlbFileToServer(file: File): Promise<ServerGlbUploadResult> {
  const buf = await file.arrayBuffer();
  const resp = await adminApiFetch('/api/admin/animals/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'model/gltf-binary' },
    body: buf,
  });
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || 'Failed to validate and upload .glb model.');
  }
  return data as ServerGlbUploadResult;
}

export async function importModelUrlToServer(url: string): Promise<ServerGlbUploadResult> {
  const resp = await adminApiFetch('/api/admin/animals/import-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || 'Failed to import model URL.');
  }
  return data as ServerGlbUploadResult;
}
