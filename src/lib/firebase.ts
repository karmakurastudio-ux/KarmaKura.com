import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithCredential,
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
import { t } from './i18n';
import type { ArchetypeResult } from '../data/archetype64Data';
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
googleProvider.addScope('profile');
googleProvider.addScope('email');

// Persist Google sign-in across reloads and browser restarts
const persistenceReady: Promise<void> =
  typeof window !== 'undefined'
    ? setPersistence(auth, browserLocalPersistence).catch(() =>
        setPersistence(auth, browserSessionPersistence).catch(() => undefined)
      )
    : Promise.resolve();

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

export function getFirebaseAuthErrorCode(error: unknown): string {
  if (!error || typeof error !== 'object') return '';
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' ? code : '';
}

export function isUnauthorizedDomainError(error: unknown): boolean {
  const code = getFirebaseAuthErrorCode(error);
  if (code === 'auth/unauthorized-domain') return true;
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return msg.includes('auth/unauthorized-domain');
}

/**
 * Maps Firebase Authentication errors to calm, user-facing localized copy.
 * Raw Firebase error codes and setup instructions are NEVER exposed in UI copy
 * and are logged via `console.warn` only in development builds.
 */
export function mapFirebaseAuthError(error: unknown, lang: Language): string | null {
  const code = getFirebaseAuthErrorCode(error);
  if (import.meta.env.DEV) {
    console.warn('[Karmakura Auth] Firebase sign-in error:', code || 'unknown', error);
  }

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return null;
  }

  if (code === 'auth/popup-blocked') {
    return t(lang, {
      th: 'เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ กรุณาอนุญาตป๊อปอัปหรือดำเนินการต่อแบบผู้เยี่ยมชม',
      ja: 'サインイン画面がブロックされました。ポップアップを許可するか、ゲストとしてお進みください。',
      ko: '로그인 창이 차단되었습니다. 팝업을 허용하거나 게스트로 계속 진행해 주세요.',
      zh: '瀏覽器封鎖了登入視窗，請允許彈出視窗或先以訪客身分繼續。',
      vi: 'Trình duyệt đã chặn cửa sổ đăng nhập. Vui lòng cho phép popup hoặc tiếp tục dạng Khách.',
      hi: 'ब्राउज़र ने साइन-इन विंडो रोक दी है। पॉपअप की अनुमति दें या अतिथि के रूप में जारी रखें।',
      es: 'Tu navegador bloqueó la ventana de acceso. Permite ventanas emergentes o continúa como invitado.',
      en: 'Your browser blocked the sign-in window. Allow popups or continue as Guest.',
    });
  }

  if (isUnauthorizedDomainError(error)) {
    return t(lang, {
      th: 'การเข้าสู่ระบบด้วย Google ไม่พร้อมใช้งานบนโดเมนนี้ชั่วคราว ดำเนินการต่อแบบผู้เยี่ยมชมหรือลองใหม่ภายหลัง',
      ja: 'このドメインでは現在 Google サインインをご利用いただけません。ゲストとして続けるか、しばらくしてからお試しください。',
      ko: '이 도메인에서는 현재 Google 로그인을 사용할 수 없습니다. 게스트로 계속하거나 잠시 후 다시 시도해 주세요.',
      zh: '此網域暫時無法使用 Google 登入，請先以訪客身分繼續或稍後再試。',
      vi: 'Đăng nhập Google tạm thời không khả dụng trên tên miền này. Hãy tiếp tục dạng Khách hoặc thử lại sau.',
      hi: 'इस डोमेन पर Google साइन-इन अस्थायी रूप से अनुपलब्ध है। अतिथि के रूप में जारी रखें या कुछ समय बाद पुनः प्रयास करें।',
      es: 'El acceso con Google no está disponible temporalmente en este dominio. Continúa como invitado o inténtalo más tarde.',
      en: 'Google Sign-In is temporarily unavailable on this domain. Continue as Guest or try again shortly.',
    });
  }

  if (code === 'auth/network-request-failed') {
    return t(lang, {
      th: 'การเชื่อมต่อขัดข้องชั่วคราว ดำเนินการต่อแบบผู้เยี่ยมชมหรือลองใหม่อีกครั้ง',
      ja: '通信が不安定です。ゲストとして続けるか、しばらくしてからもう一度お試しください。',
      ko: '네트워크 연결이 불안정합니다. 게스트로 계속하거나 잠시 후 다시 시도해 주세요.',
      zh: '網路連線暫時不穩定，請先以訪客身分繼續或稍後重試。',
      vi: 'Kết nối mạng tạm gián đoạn. Hãy tiếp tục dạng Khách hoặc thử lại sau.',
      hi: 'नेटवर्क कनेक्शन अस्थायी रूप से बाधित है। अतिथि के रूप में जारी रखें या पुनः प्रयास करें।',
      es: 'Error temporal de conexión. Continúa como invitado o inténtalo de nuevo.',
      en: 'Connection interrupted. Continue as Guest or try again shortly.',
    });
  }

  return t(lang, {
    th: 'การเข้าสู่ระบบด้วย Google ไม่พร้อมใช้งานชั่วคราว ดำเนินการต่อแบบผู้เยี่ยมชมหรือลองใหม่ภายหลัง',
    ja: 'Google サインインは一時的にご利用いただけません。ゲストとして続けるか、しばらくしてからお試しください。',
    ko: 'Google 로그인이 일시적으로 제한됩니다. 게스트로 계속하거나 잠시 후 다시 시도해 주세요.',
    zh: 'Google 登入暫時無法使用，請先以訪客身分繼續或稍後再試。',
    vi: 'Đăng nhập Google tạm thời không khả dụng. Hãy tiếp tục dạng Khách hoặc thử lại sau.',
    hi: 'Google साइन-इन अस्थायी रूप से अनुपलब्ध है। अतिथि के रूप में जारी रखें या कुछ समय बाद पुनः प्रयास करें।',
    es: 'El acceso con Google no está disponible temporalmente. Continúa como invitado o inténtalo más tarde.',
    en: 'Google Sign-In is temporarily unavailable. Continue as Guest or try again shortly.',
  });
}

export async function signInWithGooglePopup(): Promise<User> {
  await persistenceReady;
  try {
    window.sessionStorage.removeItem('karmakura_manual_signout');
  } catch {
    // ignore storage errors
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export function cancelGoogleAutoSelect(): void {
  if (typeof window === 'undefined') return;
  try {
    const gsi = (window as unknown as {
      google?: { accounts?: { id?: { disableAutoSelect?: () => void; cancel?: () => void } } };
    }).google;
    gsi?.accounts?.id?.disableAutoSelect?.();
    gsi?.accounts?.id?.cancel?.();
  } catch {
    // ignore
  }
}

export async function signOutGoogle(): Promise<void> {
  try {
    window.sessionStorage.setItem('karmakura_manual_signout', '1');
    cancelGoogleAutoSelect();
  } catch {
    // ignore
  }
  await signOut(auth);
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

const ONETAP_SESSION_KEY = 'karmakura_onetap_tried_v1';
let oneTapAttemptedInMemory = false;
let gsiScriptPromise: Promise<boolean> | null = null;

export function deriveDisplayNameFromGoogleUser(user: User | null | undefined): string {
  if (!user) return '';
  const direct = (user.displayName || '').trim();
  if (direct) return direct.slice(0, 60);
  const email = (user.email || '').trim();
  if (!email || !email.includes('@')) return '';
  const prefix = email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .trim();
  if (!prefix) return '';
  return prefix
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
    .slice(0, 60);
}

function loadGoogleIdentityScript(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  const win = window as unknown as { google?: { accounts?: { id?: unknown } } };
  if (win.google?.accounts?.id) {
    return Promise.resolve(true);
  }
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(win.google?.accounts?.id)), {
        once: true,
      });
      existing.addEventListener('error', () => resolve(false), { once: true });
      window.setTimeout(() => resolve(Boolean(win.google?.accounts?.id)), 3500);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(win.google?.accounts?.id));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
    window.setTimeout(() => resolve(Boolean(win.google?.accounts?.id)), 4000);
  });

  return gsiScriptPromise;
}

/**
 * Strictly one-time, zero-error Google One Tap auto-login for top-level visits.
 * Never retries, never loops, skips inside cross-origin iframes and after manual sign-out,
 * and silently falls back to manual Sign-In / Guest mode if unavailable or dismissed.
 */
export async function startGoogleOneTapAutoSignIn(
  onSignedIn?: (user: User) => void
): Promise<void> {
  if (typeof window === 'undefined') return;
  if (oneTapAttemptedInMemory) return;
  if (auth.currentUser) return;

  const clientId = (firebaseConfig as { oAuthClientId?: string }).oAuthClientId?.trim();
  if (!clientId) return;

  // Skip inside embedded iframes where FedCM / One Tap is blocked by browser policies
  try {
    if (window.self !== window.top) return;
  } catch {
    return;
  }

  try {
    if (window.sessionStorage.getItem('karmakura_manual_signout') === '1') {
      cancelGoogleAutoSelect();
      return;
    }
    if (window.sessionStorage.getItem(ONETAP_SESSION_KEY) === '1') {
      return;
    }
    // Latch BEFORE invoking GSI so any error, block, or dismissal can never loop
    oneTapAttemptedInMemory = true;
    window.sessionStorage.setItem(ONETAP_SESSION_KEY, '1');
  } catch {
    oneTapAttemptedInMemory = true;
    return;
  }

  try {
    await persistenceReady;
    if (auth.currentUser) return;

    const loaded = await loadGoogleIdentityScript();
    if (!loaded || auth.currentUser) return;

    const gsi = (window as unknown as {
      google?: {
        accounts?: {
          id?: {
            initialize?: (cfg: Record<string, unknown>) => void;
            prompt?: (cb?: (notification: unknown) => void) => void;
          };
        };
      };
    }).google?.accounts?.id;

    if (!gsi?.initialize || !gsi?.prompt) return;

    gsi.initialize({
      client_id: clientId,
      auto_select: true,
      cancel_on_tap_outside: true,
      context: 'signin',
      use_fedcm_for_prompt: true,
      itp_support: true,
      callback: async (response: { credential?: string }) => {
        if (!response?.credential || auth.currentUser) return;
        try {
          const cred = GoogleAuthProvider.credential(response.credential);
          const result = await signInWithCredential(auth, cred);
          if (result.user) {
            onSignedIn?.(result.user);
          }
        } catch (err) {
          if (import.meta.env.DEV) {
            console.warn('[Karmakura Auth] Google One Tap credential fallback:', getFirebaseAuthErrorCode(err) || 'unknown', err);
          }
          // Silently ignore One Tap credential failures — user can still click Google Sign-In, Email OTP, or Guest
        }
      },
    });

    gsi.prompt(() => {
      // Silently ignore dismissed / suppressed states without showing any error
    });
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('[Karmakura Auth] Google One Tap unavailable:', err);
    }
    // Silent fallback — never surface UI errors for opportunistic auto-login
  }
}

export interface CloudSanctuarySyncData {
  wisdomStreakCount?: number;
  wisdomStreakLastDate?: string;
  wisdomBookmarks?: string[];
  archetypeCode?: string;
  archetypeMode?: 'quick' | 'deep';
  archetypeCompletedAt?: string;
  archetypeLeftPcts?: number[];
}

export interface CloudUserProfileBundle {
  profile: Partial<UserProfile>;
  sync: CloudSanctuarySyncData;
}

/**
 * Loads the authenticated user's private profile and sanctuary sync state in a single read.
 */
export async function loadCloudUserProfileWithSync(
  uid: string
): Promise<CloudUserProfileBundle | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();

    const profile: Partial<UserProfile> = {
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

    const sync: CloudSanctuarySyncData = {};
    if (typeof data.wisdomStreakCount === 'number' && Number.isFinite(data.wisdomStreakCount)) {
      sync.wisdomStreakCount = clampInt(data.wisdomStreakCount, 0, 10000);
    }
    if (typeof data.wisdomStreakLastDate === 'string') {
      sync.wisdomStreakLastDate = data.wisdomStreakLastDate.slice(0, 10);
    }
    if (Array.isArray(data.wisdomBookmarks)) {
      sync.wisdomBookmarks = data.wisdomBookmarks
        .filter((v): v is string => typeof v === 'string' && v.length > 0)
        .map((v) => v.slice(0, 64))
        .slice(0, 40);
    }
    if (typeof data.archetypeCode === 'string' && /^[A-Z]{4}-[A-Z]{2}$/.test(data.archetypeCode)) {
      sync.archetypeCode = data.archetypeCode;
    }
    if (data.archetypeMode === 'quick' || data.archetypeMode === 'deep') {
      sync.archetypeMode = data.archetypeMode;
    }
    if (typeof data.archetypeCompletedAt === 'string') {
      sync.archetypeCompletedAt = data.archetypeCompletedAt.slice(0, 32);
    }
    if (Array.isArray(data.archetypeLeftPcts) && data.archetypeLeftPcts.length === 6) {
      sync.archetypeLeftPcts = data.archetypeLeftPcts.map((n) => clampInt(Number(n), 0, 100));
    }

    return { profile, sync };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Loads the authenticated user's private profile from Firestore (if it exists).
 */
export async function loadCloudUserProfile(uid: string): Promise<Partial<UserProfile> | null> {
  const bundle = await loadCloudUserProfileWithSync(uid);
  return bundle ? bundle.profile : null;
}

/**
 * Persists Sacred Wisdom streak and bookmarks directly on users/{uid}.
 */
export async function syncCloudWisdomState(
  uid: string,
  streak: { count: number; lastDate: string },
  bookmarks: string[]
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const cleanBookmarks = Array.from(new Set(bookmarks))
      .filter((id) => typeof id === 'string' && id.trim().length > 0)
      .map((id) => id.trim().slice(0, 64))
      .slice(0, 40);
    await updateDoc(doc(db, 'users', uid), {
      wisdomStreakCount: clampInt(streak.count, 0, 10000),
      wisdomStreakLastDate: (streak.lastDate || '').slice(0, 10),
      wisdomBookmarks: cleanBookmarks,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Persists compact 64-Archetype summary directly on users/{uid}.
 */
export async function syncCloudArchetypeState(
  uid: string,
  result: ArchetypeResult
): Promise<void> {
  const path = `users/${uid}`;
  const code = (result.code || '').trim().toUpperCase();
  if (!/^[A-Z]{4}-[A-Z]{2}$/.test(code) || !Array.isArray(result.axes) || result.axes.length !== 6) {
    return;
  }
  try {
    await updateDoc(doc(db, 'users', uid), {
      archetypeCode: code,
      archetypeMode: result.mode === 'deep' ? 'deep' : 'quick',
      archetypeCompletedAt: (result.completedAt || new Date().toISOString()).slice(0, 32),
      archetypeLeftPcts: result.axes.map((a) => clampInt(a.leftPct, 0, 100)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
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
