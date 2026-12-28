import React, { useEffect, useState } from 'react';
import {
  Check,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { PORTALS, t } from '../lib/i18n';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import {
  activatePatronTierOnBackend,
  PATRON_CHAMBER_IDS,
  PatronChamberId,
  PatronStatusState,
  redeemPatronCodeOnBackend,
} from '../lib/patronKeyStore';
import { PortalVisualIcon } from './PortalVisualIcon';

interface PatronKeyGateProps {
  chamber: PatronChamberId;
  lang: Language;
  profile: UserProfile;
  patronStatus: PatronStatusState;
  isGoogleAuth: boolean;
  googleUserEmail?: string;
  onRequestSignIn: () => void;
  onSelectChamber: (portal: PatronChamberId) => void;
  initialCode?: string;
  trialAvailable?: boolean;
  onUseFreeTry?: () => void;
}

const CHAMBER_HIGHLIGHT_COPY: Record<PatronChamberId, { value: string; privacy: string }> = {
  oracle_scanner: {
    value: 'Front-camera or photo palm, face & iris fortune-machine ritual with night-vision optics, auto-lock stillness capture, super-zoom, and a printed keepsake ticket.',
    privacy: 'Camera & photo analysis stay 100% inside your browser canvas — zero raw images leave your device.',
  },
  ghost_mirror: {
    value: 'Live silvered silhouette reflection that answers when spoken to, pins background motion in laser-blue squares, supports stereo dual-mic listening, and reveals a quiet-room sensor strip.',
    privacy: 'Live video and microphone streams stay strictly on-device — zero audio or camera uploads.',
  },
  threshold_check: {
    value: 'Combines your natal date, local weather & lunar state, and an optional quick room-atmosphere check into a grounded Proceed / Pause / Shift Timing seal before trips, leases, or major meetings.',
    privacy: 'Optional ambient room check computes acoustic stillness locally in-browser with zero recording.',
  },
  cleanser_reset: {
    value: 'Guided 60-second candle & breath cadence after arguments, heavy rooms, or draining crowds, closing with a personal boundary statement and sealed reset ticket.',
    privacy: 'Gentle synthesized audio and reset tickets stay private on your device.',
  },
  sign_ledger: {
    value: 'One-tap log for repeating numbers, vivid dreams, and uncanny coincidences that separates fatigue/stress clusters from rare one-offs with a calm closing note.',
    privacy: 'Your sign ledger is stored privately on-device for calm pattern review.',
  },
  private_vault: {
    value: 'Your personal memory archive of saved tickets, shareable backend-verified Gift Passes, bespoke non-automated concierge commissions, and account-linked Patron Key access.',
    privacy: 'Only verified account codes and text dossiers touch the backend — never raw media.',
  },
};

export const PatronKeyGate: React.FC<PatronKeyGateProps> = ({
  chamber,
  lang,
  profile,
  patronStatus,
  isGoogleAuth,
  googleUserEmail,
  onRequestSignIn,
  onSelectChamber,
  initialCode = '',
  trialAvailable = false,
  onUseFreeTry,
}) => {
  const [codeInput, setCodeInput] = useState(initialCode);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [selectedTier, setSelectedTier] = useState<'seasonal' | 'lifetime'>('seasonal');

  useEffect(() => {
    if (initialCode) setCodeInput(initialCode);
  }, [initialCode]);

  const meta = PORTALS[chamber];
  const atmosphere = CHAMBER_ATMOSPHERE[chamber];
  const detail = CHAMBER_HIGHLIGHT_COPY[chamber];
  const signedEmail = googleUserEmail || (isGoogleAuth ? profile.email : '');

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setBusy(true);
    setFeedback(null);
    const res = await redeemPatronCodeOnBackend(codeInput);
    setBusy(false);
    if (res.ok) {
      setFeedback({ kind: 'ok', text: res.message || 'Patron Key verified and unlocked.' });
      setCodeInput('');
    } else {
      setFeedback({ kind: 'error', text: res.error || 'Unable to verify code.' });
    }
  };

  const handleActivate = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await activatePatronTierOnBackend(selectedTier);
    setBusy(false);
    if (res.ok) {
      setFeedback({ kind: 'ok', text: 'Patron Key issued and bound to your verified email.' });
    } else {
      setFeedback({ kind: 'error', text: res.error || 'Could not activate Patron Key.' });
    }
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Chamber Hero Header with Museum Scrim */}
      <div className="relative rounded-2xl overflow-hidden border border-[#C9A25E]/28 bg-[#120F0C]">
        <img
          src={atmosphere.banner}
          alt={atmosphere.alt}
          referrerPolicy="no-referrer"
          className="w-full h-44 sm:h-52 object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D0A08] via-[#0D0A08]/65 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-[#EAD5A7]/85">
            <KeyRound className="w-3.5 h-3.5 text-[#C9A25E]" />
            <span>
              {t(lang, {
                th: 'ห้องพิเศษ Patron Key · เชื่อมกับอีเมลของคุณ',
                ja: 'パトロンキー専用室・アカウント紐付け認証',
                ko: '패트론 키 전용 공간 · 이메일 계정 연동',
                zh: '贊助金鑰專屬殿堂 · 綁定登入信箱驗證',
                vi: 'Phòng Patron Key · Liên kết tài khoản email',
                hi: 'पैट्रन की कक्ष · ईमेल खाते से सत्यापित',
                es: 'Cámara Patron Key · Vinculada a tu correo',
                en: 'Patron Key Chamber · Account-Linked Access',
              })}
            </span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8F1E3] tracking-tight">
                {meta.title[lang]}
              </h1>
              <p className="text-xs sm:text-sm text-[#D6C9B8] mt-1 max-w-2xl leading-relaxed">
                {detail.value}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Unlock Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Account-Linked Unlock & Code Redemption */}
        <div className="lg:col-span-7 rounded-2xl border border-[#C9A25E]/25 bg-[#14100D]/92 backdrop-blur-xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F6EFE2]">
                  {t(lang, {
                    th: 'ปลดล็อกทั้ง 6 ห้องพิเศษด้วย Patron Key เดียว',
                    ja: '1つのパトロンキーで全6室を解放',
                    ko: '하나의 패트론 키로 6개 전용 공간 해제',
                    zh: '一把贊助金鑰，解鎖全部 6 座專屬殿堂',
                    vi: 'Một Patron Key mở khóa trọn 6 phòng chuyên sâu',
                    hi: 'एक पैट्रन की से सभी 6 विशेष कक्ष खोलें',
                    es: 'Desbloquea las 6 cámaras con una sola Patron Key',
                    en: 'One Patron Key Unlocks All 6 Dedicated Chambers',
                  })}
                </h2>
                <p className="text-xs text-[#BEB0A0] mt-1 leading-relaxed">
                  Core Karmakura chambers (Tarot, Birthday, Body Clock, Wisdom, Dreams, Crystals, Lottery, Horoscope, Ouija) remain free forever. Patron Key access is verified on the backend and tied strictly to your signed-in account.
                </p>
              </div>
              <Lock className="w-4 h-4 text-[#C9A25E] shrink-0 mt-1" />
            </div>

            {trialAvailable && onUseFreeTry && (
              <div className="rounded-xl border border-[#C9A25E]/45 bg-gradient-to-r from-[#C9A25E]/[0.16] via-[#C9A25E]/[0.08] to-transparent p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-semibold text-[#FFF4DC] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#EAD5A7] shrink-0" />
                    <span>
                      {t(lang, {
                        th: 'ทดลองใช้ฟรี 1 ครั้งสำหรับห้องนี้',
                        ja: 'この部屋を1回無料でお試し',
                        ko: '이 공간 1회 무료 체험 가능',
                        zh: '此殿堂開放 1 次免費體驗',
                        vi: 'Dùng thử miễn phí 1 lần phòng này',
                        hi: 'इस कक्ष का 1 निःशुल्क अनुभव',
                        es: 'Prueba gratis esta cámara 1 vez',
                        en: '1 Free Try Included for This Chamber',
                      })}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D8CBB8]">
                    {t(lang, {
                      th: 'สัมผัสประสบการณ์เต็มรูปแบบได้ทันทีโดยไม่ต้องใช้การ์ด',
                      ja: 'お支払い前に1回だけ体験できます',
                      ko: '결제 전 1회 자유롭게 체험해 보세요',
                      zh: '無須先行解鎖即可完整體驗一次',
                      vi: 'Trải nghiệm trọn vẹn 1 lần trước khi mở khóa',
                      hi: 'अनलॉक करने से पहले एक बार पूरा अनुभव करें',
                      es: 'Explora la cámara una vez antes de desbloquearla',
                      en: 'Try once free (1/1 remaining) before unlocking Patron Key.',
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onUseFreeTry}
                  className="px-4 py-2 rounded-full bg-[#C9A25E] hover:bg-[#D8B46F] text-[#120F0C] text-xs font-bold whitespace-nowrap shrink-0 transition-colors min-h-[36px] shadow-[0_6px_18px_rgba(201,162,94,0.28)]"
                >
                  {t(lang, {
                    th: 'ลองฟรีเลย',
                    ja: '無料で試す',
                    ko: '무료 체험하기',
                    zh: '立即免費體驗',
                    vi: 'Thử miễn phí',
                    hi: 'मुफ़्त आज़माएँ',
                    es: 'Probar gratis',
                    en: 'Try Once Free',
                  })}
                </button>
              </div>
            )}

            {!isGoogleAuth || !signedEmail ? (
              <div className="rounded-xl border border-[#C9A25E]/30 bg-[#1B1510]/85 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F3DFB6]">
                  <UserCheck className="w-4 h-4 text-[#C9A25E]" />
                  <span>Step 1 · Sign in with Google or Email</span>
                </div>
                <p className="text-xs text-[#C7B9A8] leading-relaxed">
                  Unlocks and Gift Passes attach directly to your verified Gmail or email account so your Vault stays yours across devices.
                </p>
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="px-4 py-2.5 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] text-[#120F0C] text-xs font-bold transition-colors min-h-[42px]"
                >
                  Sign in with Google / Email
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[#D9CCB9] pb-3 border-b border-white/[0.08]">
                  <span>Signed-in account</span>
                  <span className="font-mono-tabular text-[#F3DFB6] truncate max-w-[240px]">
                    {signedEmail}
                  </span>
                </div>

                {/* Tier Selection & Backend Issuance */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    aria-pressed={selectedTier === 'seasonal'}
                    onClick={() => setSelectedTier('seasonal')}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      selectedTier === 'seasonal'
                        ? 'border-[#C9A25E]/70 bg-[#C9A25E]/[0.12]'
                        : 'border-white/[0.09] bg-white/[0.02] hover:border-[#C9A25E]/35'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F6EFE2]">Seasonal Patron Key</span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#EAD5A7]">$19</span>
                    </div>
                    <p className="text-[11px] text-[#B9AC9C] mt-1">
                      Full access to all 6 chambers + 2 shareable Gift Passes
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={selectedTier === 'lifetime'}
                    onClick={() => setSelectedTier('lifetime')}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      selectedTier === 'lifetime'
                        ? 'border-[#C9A25E]/70 bg-[#C9A25E]/[0.12]'
                        : 'border-white/[0.09] bg-white/[0.02] hover:border-[#C9A25E]/35'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F6EFE2]">Lifetime Sanctuary Key</span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#EAD5A7]">$79</span>
                    </div>
                    <p className="text-[11px] text-[#B9AC9C] mt-1">
                      Permanent account unlock + Vault archive & concierge priority
                    </p>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={busy || patronStatus.loading}
                  onClick={() => void handleActivate()}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#C9A25E] hover:bg-[#D8B46F] disabled:opacity-50 text-[#120F0C] text-xs font-bold transition-colors min-h-[42px] inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {busy
                      ? 'Verifying with backend...'
                      : `Activate ${selectedTier === 'lifetime' ? 'Lifetime' : 'Seasonal'} Patron Key for ${signedEmail}`}
                  </span>
                </button>

                {/* Redeem Gift Pass / Studio Code */}
                <form onSubmit={handleRedeem} className="pt-3 border-t border-white/[0.08] space-y-2">
                  <label className="block text-[11px] text-[#BEB0A0]" htmlFor="patron-code-input">
                    Have a Gift Pass or Patron Key code?
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="patron-code-input"
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                      placeholder="KK-GIFT-XXXX-XXXX"
                      maxLength={32}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#C9A25E]/25 bg-[#0E0B09] text-xs font-mono-tabular text-[#F6EFE2] placeholder:text-[#7A6E62] focus:outline-none focus:border-[#C9A25E]/65 min-h-[40px]"
                    />
                    <button
                      type="submit"
                      disabled={busy || !codeInput.trim()}
                      className="px-4 py-2 rounded-xl border border-[#C9A25E]/40 bg-[#C9A25E]/15 hover:bg-[#C9A25E]/25 disabled:opacity-45 text-[#F5E3BC] text-xs font-semibold whitespace-nowrap shrink-0 min-h-[40px] transition-colors"
                    >
                      Verify Code
                    </button>
                  </div>
                </form>

                {feedback && (
                  <p
                    role="status"
                    className={`text-xs ${
                      feedback.kind === 'ok' ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-start gap-2.5 pt-3 border-t border-white/[0.08] text-[11.5px] text-[#B8AA9A]">
            <ShieldCheck className="w-4 h-4 text-[#C9A25E] shrink-0 mt-0.5" />
            <span>{detail.privacy}</span>
          </div>
        </div>

        {/* Right: Clean Index of All 6 Patron Key Chambers */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#120E0B]/88 p-5 space-y-3">
          <div className="text-xs font-medium text-[#EAD5A7]">
            Included in Patron Key ({PATRON_CHAMBER_IDS.length} Chambers)
          </div>
          <div className="divide-y divide-white/[0.07]">
            {PATRON_CHAMBER_IDS.map((id) => {
              const active = id === chamber;
              const pMeta = PORTALS[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectChamber(id)}
                  className={`w-full py-2.5 px-2 -mx-2 rounded-lg text-left flex items-start gap-3 transition-colors ${
                    active ? 'bg-[#C9A25E]/[0.11]' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="mt-0.5 text-[#C9A25E] shrink-0">
                    <PortalVisualIcon portal={id} className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F6EFE2] truncate">
                        {pMeta.shortTitle[lang]}
                      </span>
                      {active && <Check className="w-3.5 h-3.5 text-[#C9A25E] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[#A99B8C] line-clamp-1 mt-0.5">
                      {pMeta.tagline[lang]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
