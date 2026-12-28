import { useCallback, useEffect, useState } from 'react';
import { auth } from './firebase';
import { PortalId } from '../types';

export type PatronChamberId =
  | 'oracle_scanner'
  | 'ghost_mirror'
  | 'threshold_check'
  | 'cleanser_reset'
  | 'sign_ledger'
  | 'private_vault';

export const PATRON_CHAMBER_IDS: ReadonlyArray<PatronChamberId> = [
  'oracle_scanner',
  'ghost_mirror',
  'threshold_check',
  'cleanser_reset',
  'sign_ledger',
  'private_vault',
];

export function isPatronChamber(portal: PortalId): portal is PatronChamberId {
  return (PATRON_CHAMBER_IDS as ReadonlyArray<string>).includes(portal);
}

export const FOUNDER_EMAILS: ReadonlyArray<string> = ['karmakurastudio@gmail.com'];
const PATRON_TRIALS_STORAGE_KEY = 'karmakura_patron_trials_v1';

export function isFounderAccount(email?: string | null, uid?: string | null): boolean {
  const normalized = (email || '').trim().toLowerCase();
  if (normalized && FOUNDER_EMAILS.includes(normalized)) {
    return true;
  }
  const envUidsRaw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String((import.meta.env as Record<string, string | undefined>).VITE_FOUNDER_UIDS || '')
      : '';
  if (uid && envUidsRaw) {
    const allowedUids = envUidsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (allowedUids.includes(uid)) return true;
  }
  return false;
}

function readTrialMap(): Partial<Record<PatronChamberId, number>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PATRON_TRIALS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<Record<PatronChamberId, number>>) : {};
  } catch {
    return {};
  }
}

export function getPatronTrialStatus(chamber: PatronChamberId): {
  used: boolean;
  remaining: number;
} {
  const map = readTrialMap();
  const usedCount = Number(map[chamber] || 0);
  return {
    used: usedCount >= 1,
    remaining: usedCount >= 1 ? 0 : 1,
  };
}

export function consumePatronTrial(chamber: PatronChamberId): void {
  if (typeof window === 'undefined') return;
  try {
    const map = readTrialMap();
    map[chamber] = Math.max(1, Number(map[chamber] || 0));
    window.localStorage.setItem(PATRON_TRIALS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function hasPatronChamberAccess(
  chamber: PatronChamberId,
  status: PatronStatusState,
  signedInEmail?: string | null,
  uid?: string | null
): boolean {
  if (status.unlocked) return true;
  if (isFounderAccount(signedInEmail || status.email, uid)) return true;
  return !getPatronTrialStatus(chamber).used;
}

export interface GiftPassItem {
  code: string;
  issuerEmail: string;
  recipientName: string;
  dedication: string;
  createdAt: string;
  redeemedByEmail?: string;
  redeemedAt?: string;
}

export interface ConciergeRequestItem {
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

export interface PatronStatusState {
  loading: boolean;
  unlocked: boolean;
  email: string | null;
  tier: 'founder' | 'seasonal' | 'lifetime' | 'gift' | null;
  keyCode: string | null;
  unlockedAt: string | null;
  verifiedByBackend: boolean;
  issuedPasses: GiftPassItem[];
  conciergeRequests: ConciergeRequestItem[];
  error: string | null;
}

export interface VaultTicketRecord {
  id: string;
  serial: string;
  chamber: PatronChamberId;
  badge: string;
  title: string;
  verdict?: string;
  summary: string;
  groundingStep?: string;
  metaLine: string;
  createdAt: string;
}

const VAULT_TICKETS_STORAGE_KEY = 'karmakura_patron_vault_tickets_v1';
const SIGN_LEDGER_STORAGE_KEY = 'karmakura_synchronicity_ledger_v1';
const PATRON_STATUS_EVENT = 'karmakura:patron-status-changed';
const VAULT_TICKETS_EVENT = 'karmakura:vault-tickets-changed';

let sharedStatus: PatronStatusState = {
  loading: false,
  unlocked: false,
  email: null,
  tier: null,
  keyCode: null,
  unlockedAt: null,
  verifiedByBackend: false,
  issuedPasses: [],
  conciergeRequests: [],
  error: null,
};

function notifyStatusListeners(next: PatronStatusState): void {
  sharedStatus = next;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PATRON_STATUS_EVENT));
  }
}

async function getBearerHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with your Google or email account first.');
  }
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function refreshPatronStatusFromBackend(): Promise<PatronStatusState> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    const guestState: PatronStatusState = {
      loading: false,
      unlocked: false,
      email: null,
      tier: null,
      keyCode: null,
      unlockedAt: null,
      verifiedByBackend: false,
      issuedPasses: [],
      conciergeRequests: [],
      error: null,
    };
    notifyStatusListeners(guestState);
    return guestState;
  }

  notifyStatusListeners({ ...sharedStatus, loading: true, error: null });
  try {
    const headers = await getBearerHeaders();
    const resp = await fetch('/api/patron/status', { method: 'GET', headers });
    const data = (await resp.json()) as Partial<PatronStatusState> & { error?: string };
    if (!resp.ok) {
      throw new Error(data.error || 'Could not verify Patron Key status.');
    }
    const next: PatronStatusState = {
      loading: false,
      unlocked: Boolean(data.unlocked),
      email: data.email || user.email.toLowerCase(),
      tier: data.tier || null,
      keyCode: data.keyCode || null,
      unlockedAt: data.unlockedAt || null,
      verifiedByBackend: Boolean(data.verifiedByBackend),
      issuedPasses: Array.isArray(data.issuedPasses) ? data.issuedPasses : [],
      conciergeRequests: Array.isArray(data.conciergeRequests) ? data.conciergeRequests : [],
      error: null,
    };
    notifyStatusListeners(next);
    return next;
  } catch (err) {
    const failed: PatronStatusState = {
      ...sharedStatus,
      loading: false,
      email: user.email.toLowerCase(),
      error: err instanceof Error ? err.message : 'Unable to reach Patron Key verification.',
    };
    notifyStatusListeners(failed);
    return failed;
  }
}

export async function redeemPatronCodeOnBackend(
  code: string
): Promise<{ ok: boolean; message?: string; error?: string }> {
  try {
    const headers = await getBearerHeaders();
    const resp = await fetch('/api/patron/redeem', {
      method: 'POST',
      headers,
      body: JSON.stringify({ code: code.trim().toUpperCase() }),
    });
    const data = (await resp.json()) as {
      ok?: boolean;
      message?: string;
      error?: string;
      status?: Partial<PatronStatusState>;
    };
    if (!resp.ok) {
      return { ok: false, error: data.error || 'Code could not be verified.' };
    }
    if (data.status) {
      notifyStatusListeners({
        loading: false,
        unlocked: Boolean(data.status.unlocked),
        email: data.status.email || sharedStatus.email,
        tier: data.status.tier || null,
        keyCode: data.status.keyCode || null,
        unlockedAt: data.status.unlockedAt || null,
        verifiedByBackend: true,
        issuedPasses: Array.isArray(data.status.issuedPasses) ? data.status.issuedPasses : [],
        conciergeRequests: Array.isArray(data.status.conciergeRequests)
          ? data.status.conciergeRequests
          : [],
        error: null,
      });
    } else {
      await refreshPatronStatusFromBackend();
    }
    return { ok: true, message: data.message || 'Patron Key unlocked for your account.' };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to redeem code right now.',
    };
  }
}

export async function activatePatronTierOnBackend(
  tier: 'seasonal' | 'lifetime'
): Promise<{ ok: boolean; error?: string }> {
  try {
    const headers = await getBearerHeaders();
    const resp = await fetch('/api/patron/activate', {
      method: 'POST',
      headers,
      body: JSON.stringify({ tier }),
    });
    const data = (await resp.json()) as {
      ok?: boolean;
      error?: string;
      status?: Partial<PatronStatusState>;
    };
    if (!resp.ok) {
      return { ok: false, error: data.error || 'Could not activate Patron Key.' };
    }
    if (data.status) {
      notifyStatusListeners({
        loading: false,
        unlocked: Boolean(data.status.unlocked),
        email: data.status.email || sharedStatus.email,
        tier: data.status.tier || null,
        keyCode: data.status.keyCode || null,
        unlockedAt: data.status.unlockedAt || null,
        verifiedByBackend: true,
        issuedPasses: Array.isArray(data.status.issuedPasses) ? data.status.issuedPasses : [],
        conciergeRequests: Array.isArray(data.status.conciergeRequests)
          ? data.status.conciergeRequests
          : [],
        error: null,
      });
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Patron Key activation failed.',
    };
  }
}

export async function mintGiftPassOnBackend(
  recipientName: string,
  dedication: string
): Promise<{ ok: boolean; pass?: GiftPassItem; error?: string }> {
  try {
    const headers = await getBearerHeaders();
    const resp = await fetch('/api/patron/gift-pass', {
      method: 'POST',
      headers,
      body: JSON.stringify({ recipientName, dedication }),
    });
    const data = (await resp.json()) as {
      ok?: boolean;
      pass?: GiftPassItem;
      error?: string;
      status?: Partial<PatronStatusState>;
    };
    if (!resp.ok) {
      return { ok: false, error: data.error || 'Could not create Gift Pass.' };
    }
    if (data.status) {
      notifyStatusListeners({
        ...sharedStatus,
        loading: false,
        issuedPasses: Array.isArray(data.status.issuedPasses)
          ? data.status.issuedPasses
          : sharedStatus.issuedPasses,
      });
    }
    return { ok: true, pass: data.pass };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to mint Gift Pass.',
    };
  }
}

export async function submitConciergeRequestToBackend(payload: {
  offering: 'natal_book' | 'live_reading' | 'engraved_artifact';
  clientName: string;
  contactEmail: string;
  natalSummary: string;
  notes: string;
}): Promise<{ ok: boolean; request?: ConciergeRequestItem; error?: string }> {
  try {
    const headers = await getBearerHeaders();
    const resp = await fetch('/api/patron/concierge', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const data = (await resp.json()) as {
      ok?: boolean;
      request?: ConciergeRequestItem;
      error?: string;
      status?: Partial<PatronStatusState>;
    };
    if (!resp.ok) {
      return { ok: false, error: data.error || 'Could not record concierge request.' };
    }
    if (data.status) {
      notifyStatusListeners({
        ...sharedStatus,
        loading: false,
        conciergeRequests: Array.isArray(data.status.conciergeRequests)
          ? data.status.conciergeRequests
          : sharedStatus.conciergeRequests,
      });
    }
    return { ok: true, request: data.request };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to send concierge request.',
    };
  }
}

export function usePatronAccess(signedInEmail?: string | null) {
  const [status, setStatus] = useState<PatronStatusState>(() => sharedStatus);

  useEffect(() => {
    const sync = () => setStatus({ ...sharedStatus });
    window.addEventListener(PATRON_STATUS_EVENT, sync);
    return () => window.removeEventListener(PATRON_STATUS_EVENT, sync);
  }, []);

  useEffect(() => {
    void refreshPatronStatusFromBackend();
  }, [signedInEmail]);

  const refresh = useCallback(() => refreshPatronStatusFromBackend(), []);

  return { status, refresh };
}

// --- Zero-Upload Local Vault Ticket Archive (Pure Text + Seal Metadata Only) ---
export function loadVaultTickets(): VaultTicketRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(VAULT_TICKETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VaultTicketRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveVaultTicket(
  ticket: Omit<VaultTicketRecord, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
): VaultTicketRecord {
  const entry: VaultTicketRecord = {
    ...ticket,
    id: ticket.id || `vt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: ticket.createdAt || new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    const existing = loadVaultTickets();
    const next = [entry, ...existing.filter((item) => item.serial !== entry.serial)].slice(0, 60);
    try {
      window.localStorage.setItem(VAULT_TICKETS_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(VAULT_TICKETS_EVENT));
    } catch {
      // ignore storage quota failures
    }
  }
  return entry;
}

export function deleteVaultTicket(id: string): VaultTicketRecord[] {
  const next = loadVaultTickets().filter((t) => t.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VAULT_TICKETS_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(VAULT_TICKETS_EVENT));
    } catch {
      // ignore
    }
  }
  return next;
}

export function subscribeVaultTickets(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(VAULT_TICKETS_EVENT, listener);
  return () => window.removeEventListener(VAULT_TICKETS_EVENT, listener);
}

// --- Synchronicity & Repeat-Sign Ledger Storage (100% Local Zero-Upload) ---
export interface SignLedgerEntry {
  id: string;
  signKey: string;
  signLabel: string;
  category: 'number' | 'dream' | 'coincidence' | 'nature' | 'object';
  stressLevel: 'calm' | 'tired' | 'anxious' | 'rushed';
  timeSlot: 'morning' | 'afternoon' | 'evening' | 'late_night';
  note: string;
  createdAt: string;
}

export function loadSignLedgerEntries(): SignLedgerEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SIGN_LEDGER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SignLedgerEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveSignLedgerEntries(entries: SignLedgerEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SIGN_LEDGER_STORAGE_KEY, JSON.stringify(entries.slice(0, 120)));
  } catch {
    // ignore
  }
}
