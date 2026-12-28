import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Crown,
  Gem,
  Gift,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
} from 'lucide-react';
import { Language, PortalId, SavedReading, UserProfile } from '../types';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import { computeDobAstrology } from '../lib/astrology';
import {
  deleteVaultTicket,
  loadVaultTickets,
  mintGiftPassOnBackend,
  PATRON_CHAMBER_IDS,
  PatronChamberId,
  PatronStatusState,
  submitConciergeRequestToBackend,
  subscribeVaultTickets,
  VaultTicketRecord,
} from '../lib/patronKeyStore';
import { KeepsakeGiftModal, KeepsakeTriggerButton } from '../components/KeepsakeGiftModal';
import { PORTALS, t } from '../lib/i18n';

interface PrivateVaultPortalProps {
  lang: Language;
  profile: UserProfile;
  history: SavedReading[];
  patronStatus: PatronStatusState;
  onSelectPortal: (portal: PortalId) => void;
}

type VaultTab = 'tickets' | 'gifts' | 'concierge' | 'key';
type ConciergeOfferingId = 'natal_book' | 'live_reading' | 'engraved_artifact';

const CONCIERGE_OFFERINGS: Array<{
  id: ConciergeOfferingId;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  cadence: string;
}> = [
  {
    id: 'natal_book',
    icon: <BookOpen className="w-4 h-4 text-[#C9A25E]" />,
    title: 'Bespoke Bound Natal Chart Book',
    subtitle:
      'Linen-bound gold-foil monograph typeset individually by a human astrologer with 10-year transits and custom Codex plates.',
    cadence: '4–6 weeks · Hand-numbered',
  },
  {
    id: 'live_reading',
    icon: <Sparkles className="w-4 h-4 text-[#C9A25E]" />,
    title: 'Private Live Reading Session',
    subtitle:
      'Unhurried 75-minute private consultation with a senior astrologer or tarot scholar plus a confidential written dossier.',
    cadence: 'By private appointment · NDA',
  },
  {
    id: 'engraved_artifact',
    icon: <Gem className="w-4 h-4 text-[#C9A25E]" />,
    title: 'Engraved Crystal & Talisman Commission',
    subtitle:
      'Individually sourced museum-grade mineral or engraved natal-constellation talisman prepared by partner ateliers.',
    cadence: 'Insured courier · Provenance cert',
  },
];

export const PrivateVaultPortal: React.FC<PrivateVaultPortalProps> = ({
  lang,
  profile,
  history,
  patronStatus,
  onSelectPortal,
}) => {
  const [activeTab, setActiveTab] = useState<VaultTab>('tickets');
  const [vaultTickets, setVaultTickets] = useState<VaultTicketRecord[]>(() => loadVaultTickets());
  const [chamberFilter, setChamberFilter] = useState<'all' | PatronChamberId>('all');
  const [keepsakeTicket, setKeepsakeTicket] = useState<VaultTicketRecord | null>(null);

  // Gift Pass state
  const [recipientName, setRecipientName] = useState('');
  const [dedication, setDedication] = useState('');
  const [mintBusy, setMintBusy] = useState(false);
  const [mintFeedback, setMintFeedback] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Concierge state
  const [offering, setOffering] = useState<ConciergeOfferingId>('natal_book');
  const [contactEmail, setContactEmail] = useState(patronStatus.email || profile.email || '');
  const [notes, setNotes] = useState('');
  const [conciergeBusy, setConciergeBusy] = useState(false);
  const [conciergeFeedback, setConciergeFeedback] = useState<string | null>(null);

  const astro = useMemo(() => computeDobAstrology(profile.dob), [profile.dob]);

  useEffect(() => {
    const sync = () => setVaultTickets(loadVaultTickets());
    return subscribeVaultTickets(sync);
  }, []);

  useEffect(() => {
    if (patronStatus.email && !contactEmail) {
      setContactEmail(patronStatus.email);
    }
  }, [contactEmail, patronStatus.email]);

  const filteredTickets = useMemo(() => {
    if (chamberFilter === 'all') return vaultTickets;
    return vaultTickets.filter((tk) => tk.chamber === chamberFilter);
  }, [chamberFilter, vaultTickets]);

  const handleMintGiftPass = async (e: React.FormEvent) => {
    e.preventDefault();
    setMintBusy(true);
    setMintFeedback(null);
    const res = await mintGiftPassOnBackend(recipientName, dedication);
    setMintBusy(false);
    if (res.ok && res.pass) {
      setRecipientName('');
      setDedication('');
      setMintFeedback(`Gift Pass ${res.pass.code} created and verified on the backend.`);
    } else {
      setMintFeedback(res.error || 'Could not create Gift Pass.');
    }
  };

  const handleCopyShareLink = async (code: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://karmakura.com';
    const shareUrl = `${origin}/vault?code=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 2200);
    } catch {
      // ignore
    }
  };

  const handleSubmitConcierge = async (e: React.FormEvent) => {
    e.preventDefault();
    setConciergeBusy(true);
    setConciergeFeedback(null);
    const natalSummary = astro
      ? `${profile.dob} · ${astro.westernSign.name.en} · ${astro.asianZodiac.name.en} · Life Path #${astro.lifePathNumber}`
      : profile.dob || 'Not specified';
    const res = await submitConciergeRequestToBackend({
      offering,
      clientName: (profile.nickname || profile.name || 'Private Client').trim(),
      contactEmail: contactEmail.trim() || patronStatus.email || profile.email,
      natalSummary,
      notes: notes.trim(),
    });
    setConciergeBusy(false);
    if (res.ok && res.request) {
      setNotes('');
      setConciergeFeedback(`Private dossier ${res.request.refCode} recorded and linked to ${patronStatus.email}.`);
    } else {
      setConciergeFeedback(res.error || 'Unable to save concierge request.');
    }
  };

  const atmosphere = CHAMBER_ATMOSPHERE.private_vault;

  return (
    <div className="space-y-5 pb-8">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[#C9A25E]/30 bg-[#120F0C]">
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
              Patron Chamber 06 · Concierge, Gifts & Memory Archive
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#F8F1E3] mt-0.5">
              {t(lang, {
                th: 'ห้องนิรภัยส่วนตัวและของขวัญที่ระลึก',
                ja: 'プライベート・サンクチュアリ＆記念金庫',
                ko: '프라이빗 생츄어리 & 킵세이크 금고',
                zh: '私密聖殿與典藏金庫',
                vi: 'Private Sanctuary & Kho Lưu Giữ Kỷ Vật',
                hi: 'प्राइवेट सैंक्चुअरी व स्मृति कोष',
                es: 'Santuario Privado y Bóveda de Recuerdos',
                en: 'Private Sanctuary & Keepsake Vault',
              })}
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular text-[#EAD5A7]">
            <KeyRound className="w-3.5 h-3.5 text-[#C9A25E]" />
            <span>{patronStatus.keyCode || 'VERIFIED PATRON'}</span>
          </div>
        </div>
      </div>

      {/* Vault Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-black/45 border border-white/[0.08] w-fit">
        {(
          [
            { id: 'tickets', label: `Saved Tickets (${vaultTickets.length})`, icon: <Ticket className="w-3.5 h-3.5" /> },
            { id: 'gifts', label: `Gift Passes (${patronStatus.issuedPasses.length})`, icon: <Gift className="w-3.5 h-3.5" /> },
            { id: 'concierge', label: 'Bespoke Concierge', icon: <Crown className="w-3.5 h-3.5" /> },
            { id: 'key', label: 'Patron Key', icon: <KeyRound className="w-3.5 h-3.5" /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors min-h-[36px] ${
              activeTab === tab.id
                ? 'bg-[#C9A25E] text-[#120F0C] font-semibold'
                : 'text-[#CFC2B2] hover:text-white'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: Saved Tickets & Memory Archive */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setChamberFilter('all')}
                className={`px-2.5 py-1.5 rounded-lg text-xs ${
                  chamberFilter === 'all'
                    ? 'bg-[#C9A25E]/20 text-[#FFF4DC] border border-[#C9A25E]/50'
                    : 'text-[#B5A796] border border-white/[0.08] hover:text-white'
                }`}
              >
                All Tickets
              </button>
              {PATRON_CHAMBER_IDS.filter((c) => c !== 'private_vault').map((cid) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setChamberFilter(cid)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap ${
                    chamberFilter === cid
                      ? 'bg-[#C9A25E]/20 text-[#FFF4DC] border border-[#C9A25E]/50'
                      : 'text-[#B5A796] border border-white/[0.08] hover:text-white'
                  }`}
                >
                  {PORTALS[cid].shortTitle[lang]}
                </button>
              ))}
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C9A25E]/25 bg-[#14100D]/70 p-8 text-center space-y-3">
              <p className="font-display text-base text-[#EAD5A7]">Your Keepsake Vault Is Ready</p>
              <p className="text-xs text-[#B5A796] max-w-md mx-auto leading-relaxed">
                Dispense a ticket in The Oracle Scanner, log a Ghost Mirror note, issue a Threshold Seal, complete a 60-second Cleanser Reset, or archive a Sign Ledger note to preserve it here.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectPortal('oracle_scanner')}
                  className="px-3.5 py-2 rounded-xl bg-[#C9A25E] text-[#120F0C] text-xs font-bold min-h-[38px]"
                >
                  Open Oracle Scanner
                </button>
                <button
                  type="button"
                  onClick={() => onSelectPortal('threshold_check')}
                  className="px-3.5 py-2 rounded-xl border border-white/15 text-[#EAD5A7] text-xs font-medium min-h-[38px]"
                >
                  Open Threshold Check
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTickets.map((tk) => (
                <article
                  key={tk.id}
                  className="rounded-2xl border border-[#C9A25E]/22 bg-[#14100D]/92 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#C9A25E]">
                      <span>{tk.badge}</span>
                      <span className="text-[#9F9284]">{tk.serial}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#F6EFE2]">
                      {tk.title}
                    </h3>
                    <p className="text-xs text-[#CFC2B2] leading-relaxed">{tk.summary}</p>
                    {tk.groundingStep && (
                      <p className="text-[11.5px] text-[#EAD5A7]/90 pt-1.5 border-t border-white/[0.07]">
                        {tk.groundingStep}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.07]">
                    <span className="text-[11px] text-[#9A8D7F] truncate">{tk.metaLine}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <KeepsakeTriggerButton
                        lang={lang}
                        variant="icon-pill"
                        onClick={() => setKeepsakeTicket(tk)}
                      />
                      <button
                        type="button"
                        onClick={() => setVaultTickets(deleteVaultTicket(tk.id))}
                        aria-label={`Delete ticket ${tk.serial}`}
                        className="p-2 rounded-lg text-[#8F8275] hover:text-rose-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {history.length > 0 && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#120E0B]/85 p-4 space-y-2.5">
              <div className="text-xs font-medium text-[#EAD5A7]">
                Recent Free Sanctuary Readings ({history.length})
              </div>
              <div className="divide-y divide-white/[0.06]">
                {history.slice(0, 6).map((item) => (
                  <div key={item.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#E9DFD1] truncate">{item.title}</span>
                    <span className="text-[11px] font-mono-tabular text-[#9A8D7F] shrink-0">
                      {item.portal}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Shareable Backend-Verified Gift Passes */}
      {activeTab === 'gifts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <form
            onSubmit={handleMintGiftPass}
            className="lg:col-span-5 rounded-2xl border border-[#C9A25E]/25 bg-[#14100D]/92 p-5 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F6EFE2]">
                Mint a Shareable Gift Pass
              </h2>
              <p className="text-xs text-[#B9AC9C] mt-1 leading-relaxed">
                Generate a single-use backend-verified Gift Pass code. Whoever signs in with their email or Gmail and redeems it receives full Patron Key access.
              </p>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] text-[#BEB0A0]">Recipient name</span>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                maxLength={60}
                placeholder="e.g., Maya"
                className="w-full px-3 py-2 rounded-xl border border-white/12 bg-black/35 text-xs text-[#F5EFE6] placeholder:text-[#7A6E62] focus:outline-none focus:border-[#C9A25E]/60 min-h-[40px]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-[#BEB0A0]">Personal dedication (optional)</span>
              <textarea
                rows={2}
                value={dedication}
                onChange={(e) => setDedication(e.target.value)}
                maxLength={220}
                placeholder="A quiet key for calm evenings ahead."
                className="w-full px-3 py-2 rounded-xl border border-white/12 bg-black/35 text-xs text-[#F5EFE6] placeholder:text-[#7A6E62] focus:outline-none focus:border-[#C9A25E]/60 resize-none"
              />
            </label>

            <button
              type="submit"
              disabled={mintBusy}
              className="w-full py-2.5 px-4 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-50 text-[#120F0C] text-xs font-bold inline-flex items-center justify-center gap-1.5 min-h-[40px]"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>{mintBusy ? 'Minting Pass...' : 'Create Backend-Verified Gift Pass'}</span>
            </button>

            {mintFeedback && <p className="text-xs text-[#EAD5A7]">{mintFeedback}</p>}
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-white/[0.09] bg-[#120E0B]/92 p-5 space-y-3">
            <div className="text-xs font-medium text-[#EAD5A7]">
              Issued Gift Passes ({patronStatus.issuedPasses.length})
            </div>
            {patronStatus.issuedPasses.length === 0 ? (
              <p className="text-xs text-[#9A8D7F] py-6">
                No Gift Passes minted yet. Create one on the left to share a private link with a friend or loved one.
              </p>
            ) : (
              <div className="space-y-2.5">
                {patronStatus.issuedPasses.map((pass) => (
                  <div
                    key={pass.code}
                    className="p-3.5 rounded-xl border border-[#C9A25E]/22 bg-black/30 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs font-semibold text-[#FFF4DC]">
                          {pass.code}
                        </span>
                        <span className="text-[11px] text-[#A89A8B]">· For {pass.recipientName}</span>
                      </div>
                      {pass.dedication && (
                        <p className="text-[11px] text-[#BFB2A3] truncate">{pass.dedication}</p>
                      )}
                      <div className="text-[10.5px] text-[#9A8D7F]">
                        {pass.redeemedByEmail
                          ? `Claimed by ${pass.redeemedByEmail}`
                          : 'Active · Ready to redeem'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopyShareLink(pass.code)}
                      className="px-3 py-1.5 rounded-lg border border-[#C9A25E]/35 bg-[#C9A25E]/12 hover:bg-[#C9A25E]/22 text-[#F5E3BC] text-xs font-semibold inline-flex items-center gap-1.5 min-h-[34px]"
                    >
                      {copiedCode === pass.code ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedCode === pass.code ? 'Link Copied' : 'Copy Invite Link'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Bespoke Private Concierge */}
      {activeTab === 'concierge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 space-y-2.5">
            {CONCIERGE_OFFERINGS.map((item) => {
              const active = offering === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setOffering(item.id)}
                  className={`w-full p-4 rounded-2xl border text-left transition-colors space-y-1.5 ${
                    active
                      ? 'border-[#C9A25E]/65 bg-[#C9A25E]/[0.11]'
                      : 'border-white/[0.08] bg-[#14100D]/85 hover:border-[#C9A25E]/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F6EFE2]">
                      {item.icon}
                      <span>{item.title}</span>
                    </span>
                    <span className="text-[10.5px] font-mono-tabular text-[#C9A25E] shrink-0">
                      {item.cadence}
                    </span>
                  </div>
                  <p className="text-xs text-[#CFC2B2] leading-relaxed">{item.subtitle}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#C9A25E]/24 bg-[#14100D]/92 p-5 space-y-4">
            <form onSubmit={handleSubmitConcierge} className="space-y-3">
              <div className="text-xs font-semibold text-[#EAD5A7]">
                Private Bespoke Commission Request
              </div>
              <label className="block space-y-1">
                <span className="text-[11px] text-[#BEB0A0]">Reply email</span>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-white/12 bg-black/35 text-xs text-[#F5EFE6] focus:outline-none focus:border-[#C9A25E]/60 min-h-[40px]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] text-[#BEB0A0]">Commission notes (timing, dedication, or mineral preference)</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share preferences for your bespoke book, live session, or engraved piece..."
                  className="w-full px-3 py-2 rounded-xl border border-white/12 bg-black/35 text-xs text-[#F5EFE6] placeholder:text-[#7A6E62] focus:outline-none focus:border-[#C9A25E]/60 resize-none"
                />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href="mailto:concierge@karmakura.com?subject=Private%20Sanctuary%20Commission"
                  className="text-xs text-[#C9A25E] hover:underline inline-flex items-center gap-1"
                >
                  <span>concierge@karmakura.com</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="submit"
                  disabled={conciergeBusy}
                  className="px-4 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-50 text-[#120F0C] text-xs font-bold min-h-[38px]"
                >
                  {conciergeBusy ? 'Submitting...' : 'Submit Private Request'}
                </button>
              </div>
              {conciergeFeedback && <p className="text-xs text-emerald-300">{conciergeFeedback}</p>}
            </form>

            {patronStatus.conciergeRequests.length > 0 && (
              <div className="pt-3 border-t border-white/[0.08] space-y-2">
                <div className="text-[11px] font-medium text-[#EAD5A7]">
                  Recorded Dossiers ({patronStatus.conciergeRequests.length})
                </div>
                {patronStatus.conciergeRequests.map((req) => (
                  <div
                    key={req.refCode}
                    className="p-2.5 rounded-xl bg-black/30 border border-white/[0.07] flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-mono-tabular text-[#FFF4DC]">{req.refCode}</span>
                    <span className="text-[#C8B9A6] truncate">{req.offering.replace('_', ' ')}</span>
                    <span className="text-[10.5px] text-emerald-300 shrink-0">{req.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Patron Key & Account Verification */}
      {activeTab === 'key' && (
        <div className="rounded-2xl border border-[#C9A25E]/25 bg-[#14100D]/92 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
            <div>
              <div className="text-xs text-[#C9A25E]">Backend-Verified Account Key</div>
              <div className="font-display text-xl font-semibold text-[#F8F1E3] mt-0.5">
                {patronStatus.email || profile.email}
              </div>
            </div>
            <div className="text-right font-mono-tabular text-xs">
              <div className="text-[#EAD5A7]">{patronStatus.keyCode}</div>
              <div className="text-[11px] text-[#9E9082] capitalize">
                Tier: {patronStatus.tier || 'Patron'} · Active
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PATRON_CHAMBER_IDS.map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => onSelectPortal(cid)}
                className="p-3.5 rounded-xl border border-white/[0.09] bg-black/30 hover:border-[#C9A25E]/45 text-left transition-colors"
              >
                <div className="text-xs font-semibold text-[#F6EFE2]">
                  {PORTALS[cid].shortTitle[lang]}
                </div>
                <div className="text-[11px] text-[#A89A8B] mt-1 line-clamp-2">
                  {PORTALS[cid].tagline[lang]}
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-start gap-2.5 text-xs text-[#B8AA9A] pt-2 border-t border-white/[0.08]">
            <ShieldCheck className="w-4 h-4 text-[#C9A25E] shrink-0 mt-0.5" />
            <span>
              Camera and microphone optics in The Oracle Scanner, The Ghost Mirror, and Threshold Check stay 100% inside your browser with zero raw media uploads. Only your verified Patron Key status, Gift Passes, and Concierge dossiers sync with the backend.
            </span>
          </div>
        </div>
      )}

      {keepsakeTicket && (
        <KeepsakeGiftModal
          open={Boolean(keepsakeTicket)}
          onClose={() => setKeepsakeTicket(null)}
          lang={lang}
          profile={profile}
          seed={{
            chamber: keepsakeTicket.chamber,
            chamberLabel: PORTALS[keepsakeTicket.chamber].shortTitle[lang],
            headline: keepsakeTicket.title,
            subtitle: `${keepsakeTicket.serial} · ${keepsakeTicket.metaLine}`,
            excerpt: `${keepsakeTicket.summary}${keepsakeTicket.groundingStep ? ` ${keepsakeTicket.groundingStep}` : ''}`,
          }}
        />
      )}
    </div>
  );
};
