import React, { useEffect, useRef, useState } from 'react';
import { PortalId } from '../types';

export const ADSENSE_CLIENT_ID = 'ca-pub-9905017422241068';

/**
 * Placeholder for your Google AdSense numeric ad slot ID.
 * Replace this placeholder with the slot ID created in your AdSense console (e.g. '1234567890').
 */
export const RIGHT_PANEL_AD_SLOT_ID = 'YOUR_AD_SLOT_ID';

interface SubtleAdCardProps {
  /** Stable identifier for this placement inside the layout */
  slotKey: string;
  /** Optional AdSense numeric slot ID once created in AdSense console */
  adSlot?: string;
  /** Active chamber context (helpful for layout keying; AdSense auto-reads page context) */
  portal: PortalId;
  /** Keep the subtle frosted-glass Sponsored frame visible on desktop even before an ad fills */
  alwaysShowFrame?: boolean;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

function isRealNumericSlotId(slot?: string): slot is string {
  return Boolean(slot && /^\d{6,}$/.test(slot.trim()));
}

/**
 * Unobtrusive frosted-glass Google AdSense placement.
 * - Uses live publisher ID `ca-pub-9905017422241068`.
 * - Contextual/personalized targeting is managed automatically by Google AdSense
 *   according to user consent and page content.
 * - When `alwaysShowFrame` is enabled, keeps a quiet dark-glass "Sponsored" card
 *   visible on desktop without cluttering or pushing adjacent buttons.
 */
export const SubtleAdCard: React.FC<SubtleAdCardProps> = ({
  slotKey,
  adSlot,
  portal,
  alwaysShowFrame = false,
  className = '',
}) => {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const [adState, setAdState] = useState<'pending' | 'filled' | 'unfilled'>('pending');
  const resolvedSlot = isRealNumericSlotId(adSlot) ? adSlot.trim() : undefined;

  useEffect(() => {
    const el = insRef.current;
    if (!el || typeof window === 'undefined') return;

    const evaluateStatus = () => {
      const status = el.getAttribute('data-ad-status');
      if (status === 'filled') {
        setAdState('filled');
        return;
      }
      if (status === 'unfilled') {
        setAdState('unfilled');
        return;
      }
      const iframe = el.querySelector('iframe');
      if (iframe && iframe.getBoundingClientRect().height >= 40) {
        setAdState('filled');
      }
    };

    const observer = new MutationObserver(() => evaluateStatus());
    observer.observe(el, {
      attributes: true,
      attributeFilter: ['data-ad-status', 'style'],
      childList: true,
      subtree: true,
    });

    if (!pushedRef.current && (resolvedSlot || !alwaysShowFrame)) {
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        setAdState('unfilled');
      }
    }

    // If AdSense has not filled the slot within 4.5s (e.g. pending approval or blocked), mark unfilled
    const fallbackTimer = window.setTimeout(() => {
      evaluateStatus();
      setAdState((prev) => (prev === 'filled' ? 'filled' : 'unfilled'));
    }, 4500);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [slotKey, portal, resolvedSlot, alwaysShowFrame]);

  const isVisible = alwaysShowFrame || adState === 'filled';

  return (
    <aside
      aria-label="Sponsored"
      aria-hidden={!isVisible}
      data-subtle-ad={slotKey}
      data-ad-visible={isVisible ? 'true' : 'false'}
      data-ad-slot-placeholder={resolvedSlot ? undefined : adSlot || RIGHT_PANEL_AD_SLOT_ID}
      className={`transition-all duration-300 ${
        isVisible
          ? `rounded-[22px] liquid-glass border border-white/[0.12] p-3.5 flex flex-col gap-2 min-h-[168px] overflow-hidden ${className}`
          : 'max-h-0 min-h-0 h-0 p-0 m-0 border-0 opacity-0 overflow-hidden pointer-events-none'
      }`}
    >
      <div className="flex items-center justify-between px-0.5 select-none">
        <span className="text-[11px] font-medium text-white/45 tracking-wide">
          Sponsored
        </span>
      </div>
      <div className="relative flex-1 min-h-[120px] w-full overflow-hidden rounded-2xl bg-white/[0.025] border border-white/[0.06] flex items-center justify-center">
        <ins
          ref={insRef}
          className="adsbygoogle block w-full h-full"
          style={{ display: 'block', minHeight: isVisible ? '120px' : '0px' }}
          data-ad-client={ADSENSE_CLIENT_ID}
          {...(resolvedSlot ? { 'data-ad-slot': resolvedSlot } : {})}
          data-ad-format="rectangle, auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};
