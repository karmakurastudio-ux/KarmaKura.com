import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Gift,
  Printer,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { t } from '../lib/i18n';
import { computeDobAstrology } from '../lib/astrology';
import {
  generateKeepsakeSerial,
  KEEPSAKE_PATRON_TIERS,
  KeepsakeChamberId,
  KeepsakePatronTierId,
  KeepsakePayload,
  printArchivalKeepsakePdf,
  renderDaVinciKeepsakePng,
} from '../lib/keepsakeGenerator';
import { recordAnonymousTrendSignal } from '../lib/anonymousTrends';

export interface KeepsakeSeed {
  chamber: KeepsakeChamberId;
  chamberLabel: string;
  headline: string;
  subtitle?: string;
  excerpt: string;
  guidance?: string;
  accentHex?: string;
}

interface KeepsakeTriggerButtonProps {
  lang: Language;
  onClick: () => void;
  variant?: 'icon-pill' | 'quiet-button';
  className?: string;
}

/**
 * Quiet, understated "Gift this Reading / Create Keepsake" icon action
 * placed cleanly inside Summary, Crystals, Birthday, and Tarot chambers.
 * Never mentions prices on the main chamber surface.
 */
export const KeepsakeTriggerButton: React.FC<KeepsakeTriggerButtonProps> = ({
  lang,
  onClick,
  variant = 'quiet-button',
  className = '',
}) => {
  const label = t(lang, {
    th: 'สร้างของขวัญที่ระลึก',
    ja: '記念カードを贈る',
    ko: '기념 카드 선물',
    zh: '製作典藏禮卡',
    vi: 'Tạo Quà Lưu Niệm',
    hi: 'उपहार स्मारिका बनाएँ',
    es: 'Regalar Lectura',
    en: 'Create Keepsake',
  });

  if (variant === 'icon-pill') {
    return (
      <button
        type="button"
        onClick={onClick}
        title={label}
        aria-label={label}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-[#C9A25E]/35 bg-[#C9A25E]/[0.07] text-xs font-semibold text-[#7A5413] dark:text-[#EAD5A7] hover:bg-[#C9A25E]/16 hover:border-[#C9A25E]/60 transition-colors whitespace-nowrap shrink-0 ${className}`}
      >
        <Gift className="w-3.5 h-3.5 shrink-0 text-[#C9A25E]" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#C9A25E]/35 bg-[#C9A25E]/[0.08] text-xs font-semibold text-[#7A5413] dark:text-[#EAD5A7] hover:bg-[#C9A25E]/16 hover:border-[#C9A25E]/60 transition-colors whitespace-nowrap shrink-0 ${className}`}
    >
      <Gift className="w-3.5 h-3.5 shrink-0 text-[#C9A25E]" />
      <span>{label}</span>
    </button>
  );
};

interface KeepsakeGiftModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  profile: UserProfile;
  seed: KeepsakeSeed;
}

export const KeepsakeGiftModal: React.FC<KeepsakeGiftModalProps> = ({
  open,
  onClose,
  lang,
  profile,
  seed,
}) => {
  const defaultName = (profile.nickname || profile.name || '').trim() || 'Sanctuary Guest';
  const [recipientName, setRecipientName] = useState(defaultName);
  const [senderName, setSenderName] = useState('');
  const [dedicationNote, setDedicationNote] = useState('');
  const [selectedTier, setSelectedTier] = useState<KeepsakePatronTierId>('complimentary');
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [pledgeRecorded, setPledgeRecorded] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);

  const astro = useMemo(() => computeDobAstrology(profile.dob), [profile.dob]);

  useEffect(() => {
    if (!open) return;
    setRecipientName((profile.nickname || profile.name || '').trim() || 'Sanctuary Guest');
    setCopiedNotice(false);
    setPledgeRecorded(false);
    setDownloadDone(false);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose, profile.nickname, profile.name]);

  const serialCode = useMemo(
    () => generateKeepsakeSerial(seed.chamber, `${seed.headline}|${recipientName}`),
    [seed.chamber, seed.headline, recipientName]
  );

  const issuedDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const payload: KeepsakePayload = useMemo(
    () => ({
      chamber: seed.chamber,
      chamberLabel: seed.chamberLabel,
      headline: seed.headline,
      subtitle: seed.subtitle,
      excerpt: seed.excerpt,
      guidance: seed.guidance,
      recipientName: recipientName.trim() || defaultName,
      senderName: senderName.trim() || undefined,
      dedicationNote: dedicationNote.trim() || undefined,
      westernSign: astro ? astro.westernSign.name[lang] : undefined,
      westernSymbol: astro ? astro.westernSign.symbol : '✦',
      asianZodiac: astro ? astro.asianZodiac.name[lang] : undefined,
      lifePathNumber: astro ? astro.lifePathNumber : undefined,
      accentHex: seed.accentHex || '#C9A25E',
      editionTier: selectedTier,
      serialCode,
      issuedDate,
      lang,
    }),
    [
      seed,
      recipientName,
      defaultName,
      senderName,
      dedicationNote,
      astro,
      lang,
      selectedTier,
      serialCode,
      issuedDate,
    ]
  );

  if (!open) return null;

  const activeTierMeta =
    KEEPSAKE_PATRON_TIERS.find((item) => item.id === selectedTier) || KEEPSAKE_PATRON_TIERS[0];

  const handleDownloadPng = () => {
    const dataUrl = renderDaVinciKeepsakePng(payload);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `karmakura-keepsake-${seed.chamber}-${serialCode.toLowerCase()}.png`;
    link.click();
    setDownloadDone(true);
    recordAnonymousTrendSignal({ chamber: seed.chamber, keepsakeTier: selectedTier });
    window.setTimeout(() => setDownloadDone(false), 2200);
  };

  const handlePrintPdf = () => {
    printArchivalKeepsakePdf(payload);
    recordAnonymousTrendSignal({ chamber: seed.chamber, keepsakeTier: selectedTier });
  };

  const handleShareOrCopy = async () => {
    const shareText = [
      `Karmakura Keepsake · ${payload.chamberLabel}`,
      `${payload.headline} — Inscribed for ${payload.recipientName}`,
      astro
        ? `${astro.westernSign.name[lang]} · ${astro.asianZodiac.name[lang]} · Life Path #${astro.lifePathNumber}`
        : null,
      payload.dedicationNote ? `“${payload.dedicationNote}”` : null,
      `Folio ${serialCode} · https://karmakura.com`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const dataUrl = renderDaVinciKeepsakePng(payload);
      if (dataUrl && navigator.share && navigator.canShare) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], `karmakura-keepsake-${serialCode.toLowerCase()}.png`, {
          type: 'image/png',
        });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Karmakura Keepsake · ${payload.headline}`,
            text: shareText,
            files: [file],
          });
          recordAnonymousTrendSignal({ chamber: seed.chamber, keepsakeTier: selectedTier });
          return;
        }
      }
      await navigator.clipboard.writeText(shareText);
      setCopiedNotice(true);
      recordAnonymousTrendSignal({ chamber: seed.chamber, keepsakeTier: selectedTier });
      window.setTimeout(() => setCopiedNotice(false), 2200);
    } catch {
      handleDownloadPng();
    }
  };

  const handleIssuePatronTicket = () => {
    setPledgeRecorded(true);
    recordAnonymousTrendSignal({ chamber: seed.chamber, keepsakeTier: selectedTier });
    const subject = encodeURIComponent(
      `Karmakura ${activeTierMeta.editionSeal} (${activeTierMeta.priceLabel}) — ${serialCode}`
    );
    const body = encodeURIComponent(
      [
        `Edition: ${activeTierMeta.title.en} (${activeTierMeta.priceLabel})`,
        `Folio Serial: ${serialCode}`,
        `Chamber: ${seed.chamberLabel}`,
        `Inscribed For: ${payload.recipientName}`,
        astro
          ? `Chart: ${astro.westernSign.name.en} · ${astro.asianZodiac.name.en} · Life Path #${astro.lifePathNumber}`
          : '',
        payload.dedicationNote ? `Dedication: ${payload.dedicationNote}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );
    const mailLink = document.createElement('a');
    mailLink.href = `mailto:patronage@karmakura.com?subject=${subject}&body=${body}`;
    mailLink.click();
  };

  const astroMetaTokens = [
    astro ? `${astro.westernSign.symbol} ${astro.westernSign.name[lang]}` : null,
    astro ? astro.asianZodiac.name[lang] : null,
    astro ? `Life Path ${astro.lifePathNumber}` : null,
  ].filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#070504]/82 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Karmakura Digital Keepsake Studio"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-4xl max-h-[92dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[#13100D]/96 backdrop-blur-2xl border border-[#C9A25E]/28 ring-1 ring-inset ring-white/[0.05] text-[#F3ECE0] shadow-[0_32px_90px_rgba(0,0,0,0.88)] overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#C9A25E]/15 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] tracking-[0.16em] uppercase text-[#C9A25E]/80">
              {t(lang, {
                th: 'ห้องศิลปะโคเด็กซ์ · ของขวัญที่ระลึก',
                ja: 'コデックス記念室 · デジタルギフト',
                ko: '코덱스 기념실 · 디지털 킵세이크',
                zh: '文藝復興手稿典藏 · 贈禮票券',
                vi: 'Xưởng Lưu Niệm Codex · Thiệp Quà Tặng',
                hi: 'कोडेक्स स्मारिका कक्ष · उपहार कार्ड',
                es: 'Atelier Codex · Recuerdo Digital',
                en: 'Renaissance Codex · Digital Keepsake',
              })}
            </div>
            <h2 className="font-display text-lg font-semibold text-[#F7F0E2] truncate">
              {t(lang, {
                th: 'สร้างการ์ดที่ระลึกหรือมอบคำทำนายนี้เป็นของขวัญ',
                ja: 'このリーディングを記念カードとして贈る',
                ko: '이 리딩을 킵세이크 카드로 소장·선물하기',
                zh: '將此段解讀製成典藏手稿卡或贈禮',
                vi: 'Tạo bản lưu niệm hoặc tặng bài đọc này',
                hi: 'इस रीडिंग की स्मारिका बनाएँ या उपहार दें',
                es: 'Crea un recuerdo de archivo o regala esta lectura',
                en: 'Create a Keepsake or Gift this Reading',
              })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keepsake studio"
            className="p-2 rounded-xl text-[#B5A796] hover:text-[#F5E3BC] hover:bg-white/[0.08] min-h-[40px] min-w-[40px] inline-flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-column studio body */}
        <div className="p-5 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 chamber-scrollbar">
          {/* Left: Live Animated Leonardo da Vinci Codex Keepsake Preview */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="relative rounded-2xl p-5 bg-gradient-to-b from-[#211A14] via-[#15110D] to-[#0C0907] border border-[#C9A25E]/38 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col justify-between min-h-[400px]">
              {/* Corner ticks */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-2.5">
                <span className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#EAD5A7]/50" />
                <span className="absolute top-0 right-0 w-3 h-3 border-t border-r border-[#EAD5A7]/50" />
                <span className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#EAD5A7]/50" />
                <span className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#EAD5A7]/50" />
              </span>

              {/* Subtle fine-line parchment hatching */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(125deg, #C9A25E 0, #C9A25E 1px, transparent 1px, transparent 18px)',
                }}
              />

              <div className="relative z-10 text-center space-y-2.5">
                <div className="text-[10px] tracking-[0.2em] uppercase text-[#C9A25E]">
                  KARMAKURA · {activeTierMeta.editionSeal}
                </div>
                <div className="text-[10.5px] tracking-[0.12em] uppercase text-[#EAD5A7]/65">
                  {seed.chamberLabel}
                </div>

                {/* Animated Vitruvian Astrolabe Engraving */}
                <div className="relative mx-auto w-36 h-36 flex items-center justify-center my-2">
                  <svg
                    viewBox="0 0 180 180"
                    fill="none"
                    className="w-full h-full motion-safe:animate-[spin_65s_linear_infinite]"
                    aria-hidden="true"
                  >
                    <circle cx="90" cy="90" r="80" stroke="#C9A25E" strokeOpacity="0.45" strokeWidth="1" />
                    <rect x="33" y="33" width="114" height="114" stroke="#C9A25E" strokeOpacity="0.32" strokeWidth="0.9" />
                    <rect
                      x="33"
                      y="33"
                      width="114"
                      height="114"
                      transform="rotate(45 90 90)"
                      stroke="#EAD5A7"
                      strokeOpacity="0.22"
                      strokeWidth="0.8"
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r="56"
                      stroke="#C9A25E"
                      strokeOpacity="0.45"
                      strokeWidth="0.9"
                      strokeDasharray="3 5"
                    />
                  </svg>
                  <div
                    className="absolute inset-8 rounded-full flex items-center justify-center border border-[#C9A25E]/30"
                    style={{
                      background: `radial-gradient(circle, ${payload.accentHex}2E 0%, transparent 72%)`,
                    }}
                  >
                    <span className="font-display text-3xl text-[#F7E8C7] select-none">
                      {payload.westernSymbol || '✦'}
                    </span>
                  </div>
                </div>

                <p className="font-display italic text-xs text-[#EAD5A7]/80">
                  {t(lang, {
                    th: `จารึกแด่ ${payload.recipientName}`,
                    ja: `${payload.recipientName} へ贈る`,
                    ko: `${payload.recipientName} 님께 바침`,
                    zh: `題贈予 ${payload.recipientName}`,
                    vi: `Khắc ghi cho ${payload.recipientName}`,
                    hi: `${payload.recipientName} के लिए समर्पित`,
                    es: `Inscrito para ${payload.recipientName}`,
                    en: `Inscribed for ${payload.recipientName}`,
                  })}
                </p>

                {astroMetaTokens.length > 0 && (
                  <div className="text-[11px] font-medium text-[#C9A25E] tracking-wide">
                    {astroMetaTokens.join(' · ')}
                  </div>
                )}

                <h3 className="font-display text-xl font-semibold text-[#F8F1E3] leading-snug pt-1">
                  {payload.headline}
                </h3>

                {payload.subtitle && (
                  <p className="font-display italic text-xs text-[#D9BE87]">{payload.subtitle}</p>
                )}

                <div className="w-16 h-px bg-[#C9A25E]/35 mx-auto my-2" aria-hidden="true" />

                <p className="text-xs leading-relaxed text-[#EAE1D3]/85 line-clamp-4 px-1">
                  {payload.excerpt}
                </p>

                {payload.dedicationNote && (
                  <div className="mt-2 px-3 py-2 rounded-lg border border-[#C9A25E]/25 bg-[#C9A25E]/[0.06] text-xs italic text-[#F5E3BC]">
                    “{payload.dedicationNote}”
                    {payload.senderName && (
                      <span className="block not-italic text-[10.5px] text-[#C9A25E] mt-1">
                        — {payload.senderName}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="relative z-10 mt-4 pt-2.5 border-t border-[#C9A25E]/18 flex items-center justify-between text-[10px] font-mono-tabular text-[#EAD5A7]/60">
                <span>FOLIO {serialCode}</span>
                <span>{issuedDate}</span>
              </div>
            </div>

            {/* Instant Unrestricted Export Actions (Zero Hard Gate) */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="py-2.5 px-2.5 rounded-xl bg-[#C9A25E] hover:bg-[#D7B26E] text-[#12100E] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors min-h-[42px]"
              >
                {downloadDone ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                <span>{downloadDone ? 'Saved' : 'Card PNG'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="py-2.5 px-2.5 rounded-xl border border-[#C9A25E]/35 bg-[#1B1612] hover:border-[#C9A25E]/65 text-[#F5E3BC] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors min-h-[42px]"
              >
                <Printer className="w-3.5 h-3.5 text-[#C9A25E]" />
                <span>Archival PDF</span>
              </button>
              <button
                type="button"
                onClick={() => void handleShareOrCopy()}
                className="py-2.5 px-2.5 rounded-xl border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.09] text-[#EAE1D3] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors min-h-[42px]"
              >
                {copiedNotice ? <Check className="w-3.5 h-3.5 text-[#C9A25E]" /> : <Share2 className="w-3.5 h-3.5 text-[#C9A25E]" />}
                <span>{copiedNotice ? 'Copied' : 'Share'}</span>
              </button>
            </div>
          </div>

          {/* Right: Personalization & Optional Patronage Gift Ticket Tiers */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {/* Recipient & Dedication */}
              <div className="p-4 rounded-xl border border-[#C9A25E]/18 bg-[#191511]/80 space-y-3">
                <div className="text-xs font-semibold text-[#EAD5A7]">
                  {t(lang, {
                    th: 'สลักชื่อผู้รับและข้อความอวยพร',
                    ja: '宛名とメッセージの刻印',
                    ko: '받는 분과 헌사 문구',
                    zh: '題名與贈禮祝詞',
                    vi: 'Khắc tên người nhận & lời chúc',
                    hi: 'प्राप्तकर्ता का नाम व संदेश',
                    es: 'Inscripción y dedicatoria personal',
                    en: 'Inscription & Personal Dedication',
                  })}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#B5A796]">
                      {t(lang, {
                        th: 'แด่คุณ',
                        ja: 'お相手の名前',
                        ko: '받는 분',
                        zh: '收禮人姓名',
                        vi: 'Dành tặng',
                        hi: 'प्राप्तकर्ता',
                        es: 'Para',
                        en: 'Inscribed for',
                      })}
                    </span>
                    <input
                      type="text"
                      maxLength={48}
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#C9A25E]/20 bg-[#110E0B] text-xs text-[#F3ECE0] focus:outline-none focus:border-[#C9A25E]/60"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#B5A796]">
                      {t(lang, {
                        th: 'จาก (ไม่บังคับ)',
                        ja: '贈り主（任意）',
                        ko: '보내는 분 (선택)',
                        zh: '贈禮人（選填）',
                        vi: 'Từ (tùy chọn)',
                        hi: 'प्रेषक (वैकल्पिक)',
                        es: 'De parte de (opcional)',
                        en: 'From (optional)',
                      })}
                    </span>
                    <input
                      type="text"
                      maxLength={40}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder={t(lang, {
                        th: 'ชื่อของคุณ',
                        ja: 'あなたのお名前',
                        ko: '보내는 분 이름',
                        zh: '您的署名',
                        vi: 'Tên của bạn',
                        hi: 'आपका नाम',
                        es: 'Tu nombre',
                        en: 'Your signature',
                      })}
                      className="w-full px-3 py-2 rounded-lg border border-[#C9A25E]/20 bg-[#110E0B] text-xs text-[#F3ECE0] placeholder:text-[#7E7266] focus:outline-none focus:border-[#C9A25E]/60"
                    />
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className="text-[11px] text-[#B5A796]">
                    {t(lang, {
                      th: 'ข้อความสั้นๆ บนการ์ด (ไม่บังคับ)',
                      ja: 'ひとこと祝福メッセージ（任意）',
                      ko: '짧은 선물 메시지 (선택)',
                      zh: '手稿贈言（選填）',
                      vi: 'Lời nhắn ngắn (tùy chọn)',
                      hi: 'संक्षिप्त शुभकामना (वैकल्पिक)',
                      es: 'Nota breve en la tarjeta (opcional)',
                      en: 'Dedication line (optional)',
                    })}
                  </span>
                  <input
                    type="text"
                    maxLength={120}
                    value={dedicationNote}
                    onChange={(e) => setDedicationNote(e.target.value)}
                    placeholder={t(lang, {
                      th: 'ขอให้เส้นทางข้างหน้าสว่างไสวและสงบเย็น...',
                      ja: 'これからの歩みが穏やかな光に満ちますように…',
                      ko: '앞으로의 여정에 잔잔한 빛이 함께하길 바랍니다…',
                      zh: '願這段靜謐的星光陪你走過下一季…',
                      vi: 'Chúc hành trình phía trước luôn bình an và sáng tỏ…',
                      hi: 'आपका आने वाला पथ शांति और प्रकाश से भरा हो…',
                      es: 'Que la claridad acompañe cada paso de este ciclo…',
                      en: 'May stillness and clarity accompany your next chapter…',
                    })}
                    className="w-full px-3 py-2 rounded-lg border border-[#C9A25E]/20 bg-[#110E0B] text-xs text-[#F3ECE0] placeholder:text-[#7E7266] focus:outline-none focus:border-[#C9A25E]/60"
                  />
                </label>
              </div>

              {/* Optional Tiered Patronage / Gift Ticket Selector (Strictly Optional) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#EAD5A7] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C9A25E]" />
                    <span>
                      {t(lang, {
                        th: 'ระดับบัตรของขวัญและการอุปถัมภ์ (ไม่บังคับ)',
                        ja: '任意のギフト券・パトロン支援',
                        ko: '선택형 기프트 티켓 · 후원 등급',
                        zh: '自選典藏贈禮票券與贊助層級（非強制）',
                        vi: 'Vé quà tặng & bảo trợ tùy chọn (không bắt buộc)',
                        hi: 'वैकल्पिक उपहार टिकट व संरक्षण स्तर',
                        es: 'Edición de regalo y patrocinio opcional',
                        en: 'Optional Patronage & Gift Ticket Tier',
                      })}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#A99C8B]">
                    {t(lang, {
                      th: 'ดาวน์โหลดฟรีเสมอ',
                      ja: '無料保存は常時解放',
                      ko: '무료 저장 항상 가능',
                      zh: '始終可免費下載',
                      vi: 'Luôn tải miễn phí',
                      hi: 'निःशुल्क डाउनलोड खुला है',
                      es: 'Descarga siempre abierta',
                      en: 'Always free to export',
                    })}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {KEEPSAKE_PATRON_TIERS.map((tier) => {
                    const active = selectedTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedTier(tier.id);
                          setPledgeRecorded(false);
                        }}
                        className={`p-3 rounded-xl border text-left transition-colors space-y-1 ${
                          active
                            ? 'border-[#C9A25E]/65 bg-[#C9A25E]/14 text-[#FFF5DE]'
                            : 'border-white/[0.10] bg-[#191511]/70 text-[#D5CCC0] hover:border-[#C9A25E]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{tier.title[lang]}</span>
                          <span className="font-mono-tabular text-xs font-bold text-[#EAD5A7]">
                            {tier.priceLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#B5A796] leading-snug">
                          {tier.subtitle[lang]}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quiet Patronage Dispatch Row (only shown when a paid gift ticket tier is chosen) */}
            {selectedTier !== 'complimentary' && (
              <div className="p-3.5 rounded-xl border border-[#C9A25E]/30 bg-[#1B1612]/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-semibold text-[#F5E3BC]">
                    {activeTierMeta.title[lang]} · {activeTierMeta.priceLabel}
                  </div>
                  <p className="text-[11px] text-[#B5A796] leading-snug">
                    {pledgeRecorded
                      ? t(lang, {
                          th: 'สร้างคำขอรับบัตรของขวัญเรียบร้อยแล้ว คุณยังสามารถดาวน์โหลดการ์ดและ PDF ได้ทันที',
                          ja: 'ギフト券の案内メールを作成しました。カードとPDFはそのまま保存できます。',
                          ko: '기프트 티켓 안내를 준비했습니다. 카드와 PDF는 지금 바로 저장할 수 있습니다.',
                          zh: '已為您備妥典藏票券信件，您亦可立即下載卡片與 PDF。',
                          vi: 'Đã chuẩn bị thư xác nhận vé quà tặng. Bạn vẫn có thể tải thẻ và PDF ngay.',
                          hi: 'उपहार टिकट विवरण तैयार है। आप कार्ड व PDF तुरंत सहेज सकते हैं।',
                          es: 'Boleto de regalo preparado. Puedes descargar tu tarjeta y PDF de inmediato.',
                          en: 'Gift ticket brief prepared. Your card and archival PDF remain unlocked above.',
                        })
                      : t(lang, {
                          th: 'ออกใบรับรองบัตรของขวัญหมายเลขเฉพาะและส่งรายละเอียดการอุปถัมภ์แบบส่วนตัว',
                          ja: 'シリアル付きギフト券の発行案内をメールで受け取ります（強制課金なし）。',
                          ko: '고유 번호가 각인된 기프트 티켓 발행 안내를 조용히 받아보세요.',
                          zh: '開立專屬編號贈禮票券與聖殿贊助明細（絕無自動扣款或鎖定）。',
                          vi: 'Phát hành vé quà tặng có số sê-ri riêng qua thư điện tử, hoàn toàn tùy chọn.',
                          hi: 'क्रमांकित उपहार टिकट विवरण प्राप्त करें — कोई अनिवार्य भुगतान नहीं।',
                          es: 'Solicita el boleto numerado de patrocinio de forma privada y sin bloqueo.',
                          en: 'Request your numbered gift ticket & patronage receipt privately—no checkout gate.',
                        })}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleIssuePatronTicket}
                    className="px-3.5 py-2 rounded-xl border border-[#C9A25E]/55 bg-[#C9A25E]/18 hover:bg-[#C9A25E]/28 text-[#FFF4DC] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap min-h-[38px]"
                  >
                    <Gift className="w-3.5 h-3.5 text-[#EAD5A7]" />
                    <span>
                      {t(lang, {
                        th: 'ออกบัตรของขวัญ',
                        ja: 'ギフト券を依頼',
                        ko: '티켓 발행 요청',
                        zh: '申請贈禮票券',
                        vi: 'Nhận Vé Quà Tặng',
                        hi: 'टिकट अनुरोध',
                        es: 'Solicitar Boleto',
                        en: 'Issue Gift Ticket',
                      })}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(
                        `Karmakura ${activeTierMeta.editionSeal} (${activeTierMeta.priceLabel}) · Folio ${serialCode} · For ${payload.recipientName}`
                      );
                      setCopiedNotice(true);
                      window.setTimeout(() => setCopiedNotice(false), 2000);
                    }}
                    title="Copy serial code"
                    className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.08] text-[#EAD5A7] min-h-[38px] min-w-[38px] inline-flex items-center justify-center"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
