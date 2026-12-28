import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  Check,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Language, SavedReading, UserProfile } from '../types';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import {
  loadSignLedgerEntries,
  saveSignLedgerEntries,
  saveVaultTicket,
  SignLedgerEntry,
} from '../lib/patronKeyStore';
import { t } from '../lib/i18n';

interface SignLedgerPortalProps {
  lang: Language;
  profile: UserProfile;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onOpenVault?: () => void;
}

const ONE_TAP_SIGNS: Array<{
  key: string;
  label: string;
  category: SignLedgerEntry['category'];
}> = [
  { key: '11:11', label: '11:11', category: 'number' },
  { key: '444', label: '444', category: 'number' },
  { key: '333', label: '333', category: 'number' },
  { key: '222', label: '222', category: 'number' },
  { key: 'vivid_dream', label: 'Vivid Dream', category: 'dream' },
  { key: 'overheard_name', label: 'Overheard Name', category: 'coincidence' },
  { key: 'bird_sign', label: 'Bird / Animal', category: 'nature' },
  { key: 'light_flicker', label: 'Light / Clock Glitch', category: 'object' },
];

function detectCurrentTimeSlot(): SignLedgerEntry['timeSlot'] {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 22) return 'evening';
  return 'late_night';
}

function analyzePatternRelief(entries: SignLedgerEntry[], latest: SignLedgerEntry | null) {
  if (!latest) return null;
  const now = Date.now();
  const sevenDaysMs = 7 * 86400000;
  const sameSignAll = entries.filter((e) => e.signKey === latest.signKey);
  const sameSignRecent = sameSignAll.filter(
    (e) => now - new Date(e.createdAt).getTime() <= sevenDaysMs
  );
  const stressedCount = sameSignRecent.filter(
    (e) => e.stressLevel !== 'calm' || e.timeSlot === 'late_night'
  ).length;
  const distinctDays = new Set(sameSignRecent.map((e) => e.createdAt.slice(0, 10))).size;

  if (sameSignRecent.length <= 1) {
    return {
      verdict: 'Rare One-Off',
      tone: 'calm' as const,
      summary: `"${latest.signLabel}" has only appeared once in the last 7 days. Our brains naturally spotlight odd coincidences, yet a single sighting carries no hidden warning.`,
      closingNote: 'Acknowledge the curiosity, smile once, and let the thought close cleanly—no action required.',
      recentCount: sameSignRecent.length,
      stressPct: stressedCount > 0 ? 100 : 0,
    };
  }

  const stressPct = Math.round((stressedCount / sameSignRecent.length) * 100);

  if (stressPct >= 60) {
    return {
      verdict: 'Habit / Stress Cluster',
      tone: 'cluster' as const,
      summary: `"${latest.signLabel}" appeared ${sameSignRecent.length} times this week, and ${stressPct}% of those logs happened while tired, rushed, anxious, or late at night. That points to pattern-seeking under fatigue rather than a supernatural warning.`,
      closingNote: 'You do not need to decode this number tonight. Treat it as a gentle cue for rest, water, and stepping off your phone.',
      recentCount: sameSignRecent.length,
      stressPct,
    };
  }

  return {
    verdict: distinctDays >= 2 ? 'Calm Recurring Anchor' : 'Same-Day Echo',
    tone: 'anchor' as const,
    summary: `"${latest.signLabel}" showed up ${sameSignRecent.length} times across ${distinctDays} ${distinctDays === 1 ? 'day' : 'days'} while you were mostly calm. Even meaningful-feeling repeats are best treated as neutral mindfulness bells—not pressure or doom.`,
    closingNote: 'Use this repeat simply as a quiet reminder to check your next steady priority and breathe once.',
    recentCount: sameSignRecent.length,
    stressPct,
  };
}

export const SignLedgerPortal: React.FC<SignLedgerPortalProps> = ({
  lang,
  onSaveReading,
  onOpenVault,
}) => {
  const [entries, setEntries] = useState<SignLedgerEntry[]>(() => loadSignLedgerEntries());
  const [stressLevel, setStressLevel] = useState<SignLedgerEntry['stressLevel']>('calm');
  const [customSign, setCustomSign] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [activeEntryId, setActiveEntryId] = useState<string | null>(() => entries[0]?.id || null);
  const [savedToVault, setSavedToVault] = useState<boolean>(false);

  const logSign = (signKey: string, signLabel: string, category: SignLedgerEntry['category']) => {
    const nextEntry: SignLedgerEntry = {
      id: `sl_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      signKey: signKey.toLowerCase().trim(),
      signLabel: signLabel.trim(),
      category,
      stressLevel,
      timeSlot: detectCurrentTimeSlot(),
      note: note.trim().slice(0, 140),
      createdAt: new Date().toISOString(),
    };
    const updated = [nextEntry, ...entries].slice(0, 120);
    setEntries(updated);
    saveSignLedgerEntries(updated);
    setActiveEntryId(nextEntry.id);
    setCustomSign('');
    setNote('');
    setSavedToVault(false);
  };

  const removeEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    saveSignLedgerEntries(updated);
    if (activeEntryId === id) setActiveEntryId(updated[0]?.id || null);
  };

  const activeEntry = useMemo(
    () => entries.find((e) => e.id === activeEntryId) || entries[0] || null,
    [activeEntryId, entries]
  );

  const analysis = useMemo(() => analyzePatternRelief(entries, activeEntry), [activeEntry, entries]);

  const handleSaveClosingNote = () => {
    if (!activeEntry || !analysis) return;
    const serial = `SL-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    saveVaultTicket({
      serial,
      chamber: 'sign_ledger',
      badge: analysis.verdict.toUpperCase(),
      title: `Sign Check: ${activeEntry.signLabel}`,
      verdict: analysis.verdict,
      summary: analysis.summary,
      groundingStep: analysis.closingNote,
      metaLine: `${analysis.recentCount}× in 7 days · Logged ${activeEntry.stressLevel}`,
    });
    onSaveReading({
      portal: 'sign_ledger',
      title: `Sign Ledger (${analysis.verdict}) · ${activeEntry.signLabel}`,
      summary: analysis.summary,
      hint: analysis.closingNote,
    });
    setSavedToVault(true);
  };

  const atmosphere = CHAMBER_ATMOSPHERE.sign_ledger;

  return (
    <div className="space-y-5 pb-8">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[#C9A25E]/28 bg-[#120F0C]">
        <img
          src={atmosphere.banner}
          alt={atmosphere.alt}
          referrerPolicy="no-referrer"
          className="w-full h-36 sm:h-40 object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D0A08] via-[#0D0A08]/60 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] text-[#EAD5A7]/85">
              Patron Chamber 05 · Grounded Pattern Relief
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#F8F1E3] mt-0.5">
              {t(lang, {
                th: 'สมุดบันทึกเลขซ้ำและเหตุบังเอิญ',
                ja: 'シンクロニシティ・反復サイン記録帳',
                ko: '동시성 · 반복 징후 패턴 기록장',
                zh: '共時性與重複徵兆紀事簿',
                vi: 'Sổ Tay Trùng Hợp & Dấu Hiệu Lặp Lại',
                hi: 'संयोग और पुनरावृत्ति संकेत पुस्तिका',
                es: 'Registro de Sincronicidad y Señales',
                en: 'Synchronicity & Repeat-Sign Ledger',
              })}
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#C8B9A6]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C9A25E]" />
            <span>Private on-device pattern ledger</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: One-Tap Sign Logger + History */}
        <div className="lg:col-span-7 rounded-2xl border border-[#C9A25E]/22 bg-[#14100D]/92 p-5 space-y-4">
          {/* Current State Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
            <span className="text-xs font-medium text-[#EAD5A7]">How do you feel right now?</span>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-black/40 border border-white/[0.08]">
              {(
                [
                  { id: 'calm', label: 'Calm' },
                  { id: 'tired', label: 'Tired' },
                  { id: 'anxious', label: 'Anxious' },
                  { id: 'rushed', label: 'Rushed' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={stressLevel === st.id}
                  onClick={() => setStressLevel(st.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                    stressLevel === st.id
                      ? 'bg-[#C9A25E] text-[#120F0C] font-semibold'
                      : 'text-[#BDB0A0] hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* One-Tap Preset Signs */}
          <div className="space-y-2">
            <div className="text-xs text-[#BEB0A0]">Tap any repeating sign to log it instantly:</div>
            <div className="flex flex-wrap gap-2">
              {ONE_TAP_SIGNS.map((sign) => (
                <button
                  key={sign.key}
                  type="button"
                  onClick={() => logSign(sign.key, sign.label, sign.category)}
                  className="px-3 py-2 rounded-xl border border-[#C9A25E]/30 bg-[#C9A25E]/[0.08] hover:bg-[#C9A25E]/20 text-xs font-medium text-[#F5E6C8] transition-colors min-h-[38px]"
                >
                  + {sign.label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Sign Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!customSign.trim()) return;
              logSign(customSign.toLowerCase().replace(/\s+/g, '_'), customSign, 'coincidence');
            }}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1"
          >
            <input
              type="text"
              value={customSign}
              onChange={(e) => setCustomSign(e.target.value)}
              maxLength={48}
              placeholder="Other number, dream, or coincidence..."
              className="sm:col-span-6 px-3 py-2 rounded-xl border border-white/12 bg-black/35 text-xs text-[#F5EFE6] placeholder:text-[#7E7266] focus:outline-none focus:border-[#C9A25E]/60 min-h-[40px]"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={120}
              placeholder="Optional context..."
              className="sm:col-span-4 px-3 py-2 rounded-xl border border-white/12 bg-black/35 text-xs text-[#F5EFE6] placeholder:text-[#7E7266] focus:outline-none focus:border-[#C9A25E]/60 min-h-[40px]"
            />
            <button
              type="submit"
              disabled={!customSign.trim()}
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-45 text-[#120F0C] text-xs font-bold inline-flex items-center justify-center gap-1 min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log</span>
            </button>
          </form>

          {/* Recent Ledger Entries */}
          <div className="pt-2 border-t border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between text-xs text-[#B8AA9A]">
              <span>Recent Ledger ({entries.length})</span>
              <span>Click any entry to test its pattern</span>
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {entries.length === 0 ? (
                <p className="text-xs text-[#8F8275] py-4">
                  No signs logged yet. Tap a preset above whenever a repeating number or coincidence pulls at your attention.
                </p>
              ) : (
                entries.slice(0, 20).map((entry) => {
                  const selected = entry.id === activeEntry?.id;
                  return (
                    <div
                      key={entry.id}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors ${
                        selected
                          ? 'border-[#C9A25E]/55 bg-[#C9A25E]/12'
                          : 'border-white/[0.06] bg-black/25 hover:border-white/15'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveEntryId(entry.id);
                          setSavedToVault(false);
                        }}
                        className="flex-1 text-left min-w-0"
                      >
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#F6EFE2] truncate">
                            {entry.signLabel}
                          </span>
                          <span className="text-[#A89A8B]">·</span>
                          <span className="text-[11px] text-[#B9AC9C] capitalize">
                            {entry.stressLevel}
                          </span>
                          <span className="text-[#A89A8B]">·</span>
                          <span className="text-[11px] font-mono-tabular text-[#9A8D7F]">
                            {new Date(entry.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        {entry.note && (
                          <div className="text-[11px] text-[#A89A8B] truncate mt-0.5">
                            {entry.note}
                          </div>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEntry(entry.id)}
                        aria-label={`Remove ${entry.signLabel}`}
                        className="p-1.5 rounded-lg text-[#8E8174] hover:text-rose-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right: Pattern Check & Calm Closing Note */}
        <div className="lg:col-span-5 rounded-2xl border border-[#C9A25E]/24 bg-[#120E0B]/92 p-5 flex flex-col justify-between gap-4">
          {!analysis || !activeEntry ? (
            <div className="my-auto py-10 text-center space-y-2">
              <BookMarked className="w-8 h-8 text-[#C9A25E]/70 mx-auto" />
              <h2 className="font-display text-base font-semibold text-[#EAD5A7]">
                Test a Sign Against Your Ledger
              </h2>
              <p className="text-xs text-[#A89A8B] max-w-xs mx-auto leading-relaxed">
                Logging a sign in one tap immediately checks whether it clusters around late-night fatigue/stress or is simply a rare one-off.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#A89A8B]">
                <span>PATTERN VERDICT</span>
                <span>{analysis.recentCount}× IN 7 DAYS</span>
              </div>

              <div className="p-4 rounded-xl border border-[#C9A25E]/40 bg-[#C9A25E]/10 space-y-1">
                <div className="text-[11px] text-[#D8CBB9]">Sign: {activeEntry.signLabel}</div>
                <div className="font-display text-xl font-semibold text-[#FFF4DC]">
                  {analysis.verdict}
                </div>
                <div className="text-[11px] font-mono-tabular text-[#C9A25E]">
                  Stress / late-night overlap: {analysis.stressPct}%
                </div>
              </div>

              <p className="text-xs text-[#D6C9B8] leading-relaxed">{analysis.summary}</p>

              <div className="p-3.5 rounded-xl bg-black/35 border border-white/[0.08] space-y-1.5">
                <div className="text-[11px] font-semibold text-[#EAD5A7]">Calm Closing Note</div>
                <p className="text-xs text-[#F3ECE0] leading-relaxed">{analysis.closingNote}</p>
              </div>
            </div>
          )}

          {analysis && activeEntry && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={handleSaveClosingNote}
                disabled={savedToVault}
                className="px-3.5 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-70 text-[#120F0C] text-xs font-bold inline-flex items-center gap-1.5 min-h-[38px]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savedToVault ? 'Archived in Vault' : 'Save Closing Note'}</span>
              </button>
              {savedToVault && onOpenVault && (
                <button
                  type="button"
                  onClick={onOpenVault}
                  className="text-xs text-[#EAD5A7] hover:underline ml-auto"
                >
                  Open Vault
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
