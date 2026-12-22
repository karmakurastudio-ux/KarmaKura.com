import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  ElementAffinity,
  GenderOption,
  Language,
  LifeTopic,
  QuestDoor,
  QuestPulse,
  SavedReading,
  TextScale,
  UserProfile,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity verification
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface EmpowermentLogEntry {
  id: string;
  kind: 'reframe' | 'vow' | 'breath' | 'win';
  topic: LifeTopic;
  prompt: string;
  note: string;
  createdAt: string;
}

const VALID_LANGS: Language[] = ['th', 'ja', 'ko', 'zh', 'vi', 'hi', 'es', 'en'];
const VALID_TOPICS: LifeTopic[] = ['family', 'work', 'financial', 'relationship', 'peace'];
const VALID_SCALES: TextScale[] = ['standard', 'comfort', 'large'];
const VALID_GENDERS: GenderOption[] = ['male', 'female', 'other', 'unspecified'];
const VALID_DOORS: QuestDoor[] = ['lantern', 'horizon', 'hearth', 'compass', 'none'];
const VALID_PULSES: QuestPulse[] = ['quiet_hope', 'steady_balance', 'bold_release', 'deep_bond', 'none'];
const VALID_ELEMENTS: ElementAffinity[] = ['fire', 'water', 'air', 'earth', 'none'];

function clampInt(val: number | undefined, min: number, max: number): number {
  const n = Math.floor(Number.isFinite(val) ? Number(val) : 0);
  return Math.max(min, Math.min(max, n));
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || `entry_${Date.now()}`;
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

/**
 * Loads the authenticated user's private profile from Firestore (if it exists).
 */
export async function loadCloudUserProfile(uid: string): Promise<Partial<UserProfile> | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      signedIn: true,
      name: typeof data.displayName === 'string' ? data.displayName : '',
      nickname: typeof data.nickname === 'string' ? data.nickname.slice(0, 40) : '',
      avatarId: typeof data.avatarId === 'string' ? data.avatarId : 'lotus',
      bio: typeof data.bio === 'string' ? data.bio : '',
      dob: typeof data.dob === 'string' ? data.dob : '',
      birthTime: typeof data.birthTime === 'string' ? data.birthTime : '',
      preferredLang: VALID_LANGS.includes(data.preferredLang) ? data.preferredLang : 'th',
      focusTopic: VALID_TOPICS.includes(data.focusTopic) ? data.focusTopic : 'peace',
      textScale: VALID_SCALES.includes(data.textScale) ? data.textScale : 'standard',
      voiceAutoRead: Boolean(data.voiceAutoRead),
      soundFx: data.soundFx !== false,
      deepPasses: clampInt(data.deepPasses, 0, 500),
      checkInStreak: clampInt(data.checkInStreak, 0, 10000),
      lastCheckInDate: typeof data.lastCheckInDate === 'string' ? data.lastCheckInDate : '',
      empowermentCount: clampInt(data.empowermentCount, 0, 10000),
      birthYear:
        typeof data.birthYear === 'number' && data.birthYear >= 1920 && data.birthYear <= 2025
          ? Math.floor(data.birthYear)
          : undefined,
      gender: VALID_GENDERS.includes(data.gender) ? data.gender : 'unspecified',
      region: typeof data.region === 'string' ? data.region.slice(0, 64) : '',
      personalizationConsent: Boolean(data.personalizationConsent),
      questDoor: VALID_DOORS.includes(data.questDoor) ? data.questDoor : 'none',
      questPulse: VALID_PULSES.includes(data.questPulse) ? data.questPulse : 'none',
      resonanceDepth: clampInt(data.resonanceDepth, 0, 1000),
      dominantElement: VALID_ELEMENTS.includes(data.dominantElement) ? data.dominantElement : 'none',
      lastPortalSymbol: typeof data.lastPortalSymbol === 'string' ? data.lastPortalSymbol.slice(0, 80) : '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Creates or updates the authenticated user's profile strictly adhering to firebase-blueprint.json.
 */
export async function syncCloudUserProfile(uid: string, profile: UserProfile): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  const safeFields: Record<string, unknown> = {
    displayName: (profile.name || '').trim().slice(0, 80),
    nickname: (profile.nickname || '').trim().slice(0, 40),
    avatarId: sanitizeId(profile.avatarId || 'lotus').slice(0, 32),
    bio: (profile.bio || '').trim().slice(0, 200),
    dob: (profile.dob || '').slice(0, 10),
    birthTime: (profile.birthTime || '').slice(0, 5),
    preferredLang: VALID_LANGS.includes(profile.preferredLang) ? profile.preferredLang : 'th',
    focusTopic: VALID_TOPICS.includes(profile.focusTopic || 'peace')
      ? (profile.focusTopic as LifeTopic)
      : 'peace',
    textScale: VALID_SCALES.includes(profile.textScale || 'standard')
      ? (profile.textScale as TextScale)
      : 'standard',
    voiceAutoRead: Boolean(profile.voiceAutoRead),
    soundFx: Boolean(profile.soundFx),
    deepPasses: clampInt(profile.deepPasses, 0, 500),
    checkInStreak: clampInt(profile.checkInStreak, 0, 10000),
    lastCheckInDate: (profile.lastCheckInDate || '').slice(0, 10),
    empowermentCount: clampInt(profile.empowermentCount, 0, 10000),
    gender: VALID_GENDERS.includes(profile.gender || 'unspecified') ? profile.gender : 'unspecified',
    region: (profile.region || '').trim().slice(0, 64),
    personalizationConsent: Boolean(profile.personalizationConsent),
    questDoor: VALID_DOORS.includes(profile.questDoor || 'none') ? profile.questDoor : 'none',
    questPulse: VALID_PULSES.includes(profile.questPulse || 'none') ? profile.questPulse : 'none',
    resonanceDepth: clampInt(profile.resonanceDepth, 0, 1000),
    dominantElement: VALID_ELEMENTS.includes(profile.dominantElement || 'none')
      ? profile.dominantElement
      : 'none',
    lastPortalSymbol: (profile.lastPortalSymbol || '').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };

  if (
    typeof profile.birthYear === 'number' &&
    Number.isFinite(profile.birthYear) &&
    profile.birthYear >= 1920 &&
    profile.birthYear <= 2025
  ) {
    safeFields.birthYear = Math.floor(profile.birthYear);
  }

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        ...safeFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, safeFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCloudReadings(uid: string): Promise<SavedReading[]> {
  const path = `users/${uid}/readings`;
  try {
    const q = query(
      collection(db, 'users', uid, 'readings'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : new Date().toISOString();
      return {
        id: d.id,
        portal: data.portal,
        title: String(data.title || ''),
        summary: String(data.summary || ''),
        hint: typeof data.hint === 'string' ? data.hint : undefined,
        numbers: Array.isArray(data.numbers) ? data.numbers.map(String).slice(0, 10) : undefined,
        isDeep: Boolean(data.isDeep),
        createdAt: ts,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudReading(uid: string, entry: SavedReading): Promise<void> {
  const readingId = sanitizeId(entry.id);
  const path = `users/${uid}/readings/${readingId}`;
  try {
    const payload: Record<string, unknown> = {
      userId: uid,
      portal: entry.portal,
      title: entry.title.trim().slice(0, 160) || 'Reading',
      summary: entry.summary.trim().slice(0, 1200) || '-',
      isDeep: Boolean(entry.isDeep),
      createdAt: serverTimestamp(),
    };
    if (entry.hint) {
      payload.hint = entry.hint.trim().slice(0, 400);
    }
    if (entry.numbers && entry.numbers.length > 0) {
      payload.numbers = entry.numbers.slice(0, 10).map((n) => String(n).slice(0, 16));
    }
    await setDoc(doc(db, 'users', uid, 'readings', readingId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudReading(uid: string, readingId: string): Promise<void> {
  const id = sanitizeId(readingId);
  const path = `users/${uid}/readings/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'readings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearCloudReadings(uid: string, readingIds: string[]): Promise<void> {
  for (const rawId of readingIds.slice(0, 40)) {
    const id = sanitizeId(rawId);
    const path = `users/${uid}/readings/${id}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'readings', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

export async function loadCloudEmpowermentLogs(uid: string): Promise<EmpowermentLogEntry[]> {
  const path = `users/${uid}/empowermentLogs`;
  try {
    const q = query(
      collection(db, 'users', uid, 'empowermentLogs'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : new Date().toISOString();
      return {
        id: d.id,
        kind: data.kind,
        topic: data.topic,
        prompt: String(data.prompt || ''),
        note: String(data.note || ''),
        createdAt: ts,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudEmpowermentLog(uid: string, entry: EmpowermentLogEntry): Promise<void> {
  const logId = sanitizeId(entry.id);
  const path = `users/${uid}/empowermentLogs/${logId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'empowermentLogs', logId), {
      userId: uid,
      kind: entry.kind,
      topic: entry.topic,
      prompt: entry.prompt.trim().slice(0, 240) || '-',
      note: entry.note.trim().slice(0, 600) || '-',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
