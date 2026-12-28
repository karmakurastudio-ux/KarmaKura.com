import { GenderOption } from '../types';

export interface OnboardingState {
  completed: boolean;
  name: string;
  dob: string;
  gender: GenderOption;
  updatedAt: number;
}

const STORAGE_KEY = 'karmakura_onboarding_v2';
const LEGACY_PROFILE_KEY = 'karmakura_profile_v1';
const COOKIE_COMPLETED = 'karmakura_onboarded_v2';
const COOKIE_NAME = 'karmakura_user_name';
const COOKIE_DOB = 'karmakura_user_dob';
const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 365; // 1 year

function getCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  try {
    const prefix = `${name}=`;
    const parts = document.cookie.split(';');
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.slice(prefix.length));
      }
    }
  } catch {
    // ignore cookie errors in restricted contexts
  }
  return '';
}

function getProductionCookieDomain(): string {
  if (typeof window === 'undefined') return '';
  try {
    const host = window.location.hostname.toLowerCase();
    if (host === 'karmakura.com' || host.endsWith('.karmakura.com')) {
      return '.karmakura.com';
    }
  } catch {
    // ignore
  }
  return '';
}

function setCookie(name: string, value: string, maxAge = COOKIE_MAX_AGE_SEC): void {
  if (typeof document === 'undefined') return;
  try {
    const domain = getProductionCookieDomain();
    const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
    const domainPart = domain ? `; Domain=${domain}` : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax${domainPart}${secure}`;
  } catch {
    // ignore cookie errors
  }
}

function clearCookie(name: string): void {
  if (typeof document === 'undefined') return;
  try {
    const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=; max-age=0; path=/; SameSite=Lax${secure}`;
    const domain = getProductionCookieDomain();
    if (domain) {
      document.cookie = `${name}=; max-age=0; path=/; SameSite=Lax; Domain=${domain}${secure}`;
    }
  } catch {
    // ignore cookie errors
  }
}

export function readOnboardingState(): OnboardingState {
  if (typeof window === 'undefined') {
    return { completed: false, name: '', dob: '', gender: 'unspecified', updatedAt: 0 };
  }

  let lsState: Partial<OnboardingState> | null = null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      lsState = JSON.parse(raw) as Partial<OnboardingState>;
    }
  } catch {
    lsState = null;
  }

  const cookieCompleted = getCookie(COOKIE_COMPLETED) === '1';
  const cookieName = getCookie(COOKIE_NAME);
  const cookieDob = getCookie(COOKIE_DOB);

  // Gracefully recognize returning users who already saved Name + DOB before v2 onboarding existed
  let legacyName = '';
  let legacyDob = '';
  let legacyGender: GenderOption = 'unspecified';
  try {
    const rawProfile = window.localStorage.getItem(LEGACY_PROFILE_KEY);
    if (rawProfile) {
      const parsed = JSON.parse(rawProfile);
      if (typeof parsed?.nickname === 'string' && parsed.nickname.trim()) {
        legacyName = parsed.nickname.trim();
      } else if (typeof parsed?.name === 'string' && parsed.name.trim()) {
        legacyName = parsed.name.trim();
      }
      if (typeof parsed?.dob === 'string' && parsed.dob.trim()) {
        legacyDob = parsed.dob.trim();
      }
      if (
        parsed?.gender === 'female' ||
        parsed?.gender === 'male' ||
        parsed?.gender === 'other' ||
        parsed?.gender === 'unspecified'
      ) {
        legacyGender = parsed.gender;
      }
    }
  } catch {
    // ignore
  }

  const name = (lsState?.name || cookieName || legacyName || '').trim();
  const dob = (lsState?.dob || cookieDob || legacyDob || '').trim();
  const gender: GenderOption = lsState?.gender || legacyGender || 'unspecified';
  const completed = Boolean(
    lsState?.completed || cookieCompleted || (Boolean(legacyName) && Boolean(legacyDob))
  );

  return {
    completed,
    name,
    dob,
    gender,
    updatedAt: lsState?.updatedAt || 0,
  };
}

export function saveOnboardingState(input: {
  name: string;
  dob: string;
  gender?: GenderOption;
  completed?: boolean;
}): OnboardingState {
  const next: OnboardingState = {
    completed: input.completed ?? true,
    name: input.name.trim().slice(0, 60),
    dob: input.dob.trim(),
    gender: input.gender || 'unspecified',
    updatedAt: Date.now(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.localStorage.setItem('karmakura_onboarded_v1', '1');
    } catch {
      // ignore storage quota errors
    }
  }

  if (next.completed) {
    setCookie(COOKIE_COMPLETED, '1');
  } else {
    clearCookie(COOKIE_COMPLETED);
  }
  setCookie(COOKIE_NAME, next.name);
  setCookie(COOKIE_DOB, next.dob);

  return next;
}

export function clearOnboardingState(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('karmakura_onboarded_v1');
    } catch {
      // ignore
    }
  }
  clearCookie(COOKIE_COMPLETED);
  clearCookie(COOKIE_NAME);
  clearCookie(COOKIE_DOB);
}
