import React, { useEffect, useRef, useState } from 'react';
import { Check, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Language, PortalId } from '../types';
import { isRtlLanguage, t } from '../lib/i18n';
import {
  pickSacredText,
  SACRED_TRADITIONS,
  SacredTraditionId,
} from '../data/sacredWisdomData';
import { TraditionGuideSilhouette } from './TraditionGuideSilhouette';

interface TraditionAlignmentSealProps {
  portal: PortalId;
  activeTradition: SacredTraditionId;
  lang: Language;
}

const SealEmblem: React.FC<{
  mode: SacredTraditionId | 'symbolic';
  className?: string;
}> = ({ mode, className = 'w-3.5 h-3.5 shrink-0' }) => {
  if (mode === 'rabbi') {
    // 6-point delicate star / Sefirot mark
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <polygon points="12,3 20,17 4,17" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="12,21 20,7 4,7" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }
  if (mode === 'imam') {
    // 8-point Rub el Hizb geometric star
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" stroke="currentColor" strokeWidth="1.6" />
        <rect
          x="6"
          y="6"
          width="12"
          height="12"
          transform="rotate(45 12 12)"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>
    );
  }
  if (mode === 'monk') {
    // Quiet lotus petal mark
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 4C14.5 7.5 14.5 11.5 12 16C9.5 11.5 9.5 7.5 12 4Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 16C7.8 14.6 5.2 12 4.8 8.8C7.8 9.2 10.2 11.8 12 16Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M12 16C16.2 14.6 18.8 12 19.2 8.8C16.2 9.2 13.8 11.8 12 16Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (mode === 'priest') {
    // Contemplative radiant cross / trefoil
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M12 4V20M6.5 9.5H17.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="12" cy="9.5" r="3.4" stroke="currentColor" strokeWidth="1.3" opacity="0.7" />
      </svg>
    );
  }
  return <Sparkles className={className} />;
};

/**
 * Sleek, low-profile edge-pinned "Tradition Alignment Seal" (compliance marker sticker).
 * Automatically reflects Kosher / Halal / Buddhist Dharma / Christian Contemplative alignment
 * on the Sacred Traditions portal, and switches to "Spiritual & Symbolic Reflection" across
 * Tarot and mystic rooms so visitors clearly distinguish scriptural wisdom from symbolic divination.
 *
 * Mirrors automatically for RTL/LTR and stays clear of mobile bottom bars and floating docks.
 */
export const TraditionAlignmentSeal: React.FC<TraditionAlignmentSealProps> = ({
  portal,
  activeTradition,
  lang,
}) => {
  const rtlMode = isRtlLanguage(lang);
  const [open, setOpen] = useState(false);
  const sealRef = useRef<HTMLDivElement | null>(null);

  const isWisdomPortal = portal === 'wisdom';
  const trad = SACRED_TRADITIONS[activeTradition];
  const mode: SacredTraditionId | 'symbolic' = isWisdomPortal ? activeTradition : 'symbolic';

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (sealRef.current && !sealRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const sealShortLabel = isWisdomPortal
    ? pickSacredText(trad.alignmentSealShort, lang, rtlMode)
    : rtlMode
      ? 'התבוננות רוחנית וסמלית'
      : t(lang, {
          th: 'การสะท้อนใจเชิงสัญลักษณ์',
          ja: '象徴的スピリチュアル内省',
          ko: '상징적 영적 성찰',
          zh: '靈性象徵與內在反思',
          vi: 'Chiêm Nghiệm Biểu Tượng',
          hi: 'आध्यात्मिक व प्रतीकात्मक चिंतन',
          es: 'Reflexión Espiritual y Simbólica',
          en: 'Spiritual & Symbolic Reflection',
        });

  const sealFullTitle = isWisdomPortal
    ? pickSacredText(trad.alignmentSealTitle, lang, rtlMode)
    : sealShortLabel;

  const explanation = isWisdomPortal
    ? pickSacredText(trad.alignmentExplanation, lang, rtlMode)
    : rtlMode
      ? 'אזור זה מוקדש לקריאה סמלית, התבוננות אישית ומיסטיקה מסורתית—ומופרד בבירור ממדור חכמת המסורות והכתבים הקלאסיים.'
      : t(lang, {
          th: 'พื้นที่นี้จัดทำขึ้นเพื่อการสะท้อนใจเชิงสัญลักษณ์ ไพ่ทาโรต์ และศาสตร์พยากรณ์ดั้งเดิม โดยแยกออกจากหมวดคัมภีร์ศาสนาและปัญญาจารีตอย่างชัดเจน',
          ja: 'このセクションはタロットや象徴的な内省のための空間であり、古典聖典に基づく「聖なる伝統の叡智」とは明確に分けて設計されています。',
          ko: '이 공간은 타로와 상징적 성찰을 위한 곳으로, 경전 기반의 「신성한 전통과 영적 지혜」 섹션과 명확히 구분되어 있습니다.',
          zh: '此區域專注於塔羅與象徵性心靈反思，並與引用經典出處的「神聖傳統與靈性智慧」專區清楚區隔。',
          vi: 'Không gian này dành cho chiêm nghiệm biểu tượng và Tarot, tách biệt rõ ràng với chuyên mục Trí Tuệ Truyền Thống dựa trên kinh điển.',
          hi: 'यह अनुभाग प्रतीकात्मक चिंतन और टैरो मार्गदर्शन के लिए है, जिसे शास्त्रीय धार्मिक ग्रंथ अनुभाग से स्पष्ट रूप से अलग रखा गया है।',
          es: 'Esta sección está dedicada a la reflexión simbólica y al Tarot, claramente separada de la sabiduría escritural de Tradiciones Sagradas.',
          en: 'This section offers symbolic divination and personal self-reflection, kept cleanly separate from our verified scriptural Sacred Traditions section.',
        });

  const principles = isWisdomPortal
    ? trad.alignmentPrinciples.map((p) => pickSacredText(p, lang, rtlMode))
    : [
        rtlMode
          ? 'מיועד להתבוננות אישית, השראה ובהירות רגשית'
          : lang === 'th'
            ? 'เพื่อการสะท้อนใจ แรงบันดาลใจ และความกระจ่างทางอารมณ์'
            : 'Crafted for personal reflection, clarity, and gentle self-empowerment',
        rtlMode
          ? 'הפרדה מלאה ממסורות תורה, קוראן, ברית ודהרמה'
          : lang === 'th'
            ? 'แยกพื้นที่ออกจากหมวดคัมภีร์ศาสนาแท้ (โคเชอร์ ฮาลาล พุทธ คริสต์) อย่างชัดเจน'
            : 'Clearly distinguished from verified scriptural & classical religious paths',
        rtlMode
          ? 'אינו מהווה פסיקה דתית, אבחון רפואי או התחייבות עתידית'
          : lang === 'th'
            ? 'มิใช่คำวินิจฉัยทางศาสนาหรือคำแนะนำทางการแพทย์'
            : 'Personal contemplative guidance—not formal religious rulings or advice',
      ];

  // Subtle silhouette palette per active alignment
  const badgeColorClass =
    mode === 'rabbi'
      ? 'bg-[#EEF2FA]/92 dark:bg-[#131A30]/92 text-[#1E3A8A] dark:text-[#C7D6FA] border-[#B7C7EA] dark:border-[#2C3E73]'
      : mode === 'imam'
        ? 'bg-[#EEF6F0]/92 dark:bg-[#122218]/92 text-[#166534] dark:text-[#B9E2C4] border-[#B8D9BE] dark:border-[#274B32]'
        : mode === 'monk'
          ? 'bg-[#EDF7F5]/92 dark:bg-[#112321]/92 text-[#0F766E] dark:text-[#A7E6DC] border-[#B2DDD5] dark:border-[#1E4B45]'
          : mode === 'priest'
            ? 'bg-[#FAF3E6]/92 dark:bg-[#231B13]/92 text-[#92400E] dark:text-[#F0CF95] border-[#E3CCA3] dark:border-[#4F3B24]'
            : 'bg-[#F7F4EE]/92 dark:bg-[#1A1816]/92 text-[#57534E] dark:text-[#D6D3D1] border-stone-300/80 dark:border-stone-700/80';

  // Edge position mirrors cleanly for LTR vs RTL and sits at mid-lower viewport edge
  // (never colliding with top header, bottom sanctuary dock, or bottom-right 3D glass dock)
  const edgeSideClass = rtlMode ? 'left-0 items-start' : 'right-0 items-end';
  const stickerRoundClass = rtlMode
    ? 'rounded-r-xl border-y border-r'
    : 'rounded-l-xl border-y border-l';

  return (
    <div
      ref={sealRef}
      dir={rtlMode ? 'rtl' : 'ltr'}
      className={`fixed top-[56%] sm:top-[52%] -translate-y-1/2 z-30 flex flex-col gap-2 pointer-events-none ${edgeSideClass}`}
    >
      {/* Low-Profile Edge-Pinned Alignment Seal Sticker */}
        <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={sealFullTitle}
        title={sealFullTitle}
        className={`pointer-events-auto group flex items-center gap-1.5 px-2.5 py-2.5 min-h-[44px] shadow-sm hover:shadow-md transition-all focus-visible:outline-2 focus-visible:outline-amber-600 ${stickerRoundClass} ${badgeColorClass}`}
        style={{
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        }}
      >
        {mode !== 'symbolic' ? (
          <TraditionGuideSilhouette tradition={mode} className="w-4 h-4 shrink-0" />
        ) : (
          <SealEmblem mode={mode} className="w-3.5 h-3.5 shrink-0" />
        )}
        <span className="hidden sm:inline text-xs font-medium tracking-tight whitespace-normal leading-snug">
          {sealShortLabel}
        </span>
      </button>

      {/* Click-to-Inspect Respectful Alignment Popover */}
      {open && (
        <div
          role="dialog"
          aria-label={sealFullTitle}
          className={`pointer-events-auto w-[min(86vw,320px)] mx-3 rounded-2xl bg-[#FBF9F5] dark:bg-[#171614] border border-stone-200 dark:border-stone-800 shadow-2xl p-4 space-y-3 text-stone-800 dark:text-stone-100`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`p-1.5 rounded-lg border shrink-0 ${badgeColorClass}`}>
                {mode !== 'symbolic' ? (
                  <TraditionGuideSilhouette tradition={mode} className="w-4 h-4" />
                ) : (
                  <SealEmblem mode={mode} className="w-4 h-4" />
                )}
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-medium text-stone-500 dark:text-stone-400">
                  {rtlMode
                    ? 'חותם שקיפות והתאמה'
                    : lang === 'th'
                      ? 'ตราแสดงแนวทางความน่าเชื่อถือ'
                      : 'Tradition Alignment Seal'}
                </div>
                <div className="text-sm font-semibold leading-snug text-stone-900 dark:text-stone-50">
                  {sealFullTitle}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close alignment details"
              className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300">
            {explanation}
          </p>

          <ul className="space-y-1.5 pt-2 border-t border-stone-200/80 dark:border-stone-800">
            {principles.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-[11px] leading-snug text-stone-600 dark:text-stone-300">
                <Check className="w-3.5 h-3.5 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2 border-t border-stone-200/80 dark:border-stone-800 flex items-center gap-1.5 text-[10px] text-stone-500 dark:text-stone-400">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>
              {rtlMode
                ? 'Karmakura · התבוננות אישית בכבוד למסורת'
                : lang === 'th'
                  ? 'Karmakura · พื้นที่ใคร่ครวญส่วนบุคคลอย่างให้เกียรติทุกความศรัทธา'
                  : 'Karmakura · Respectful personal contemplation, never formal rulings'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
