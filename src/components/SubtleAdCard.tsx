import React, { useEffect, useRef, useState } from 'react';
import { PortalId } from '../types';

export const ADSENSE_CLIENT_ID = 'ca-pub-9905017422241068';
export const ADS_TXT_PUBLISHER_ID = 'pub-9905017422241068';

/**
 * AdSense ad slot IDs for the subtle left and right margin glass placements.
 * Verified via /public/ads.txt (pub-9905017422241068).
 */
export const RIGHT_PANEL_AD_SLOT_ID = 'YOUR_AD_SLOT_ID';
export const LEFT_PANEL_AD_SLOT_ID = 'YOUR_LEFT_AD_SLOT_ID';

interface SubtleAdCardProps {
  /** Stable identifier for this placement inside the layout */
  slotKey: string;
  /** AdSense slot ID */
  adSlot?: string;
  /** Active chamber context (helpful for layout keying; AdSense auto-reads page context) */
  portal: PortalId;
  /** Keep a subtle frosted-glass Sponsored frame visible if ad is blocked or unfilled in preview */
  alwaysShowFrame?: boolean;
  /** 'vertical' for the right sidebar, 'compact' for the quiet left margin */
  variant?: 'vertical' | 'compact';
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

/**
 * Vertical frosted-glass Google AdSense placement for the Sanctuary right sidebar.
 * - Mounts a real `<ins class="adsbygoogle">` unit with explicit responsive dimensions
 *   (`w-full`, `min-width: 160px`, `min-height: 250px` when active) so AdSense never aborts
 *   due to zero width/height.
 * - Guards `(window.adsbygoogle = window.adsbygoogle || []).push({})` via `useRef` + DOM
 *   status checks so React StrictMode double-mounts never throw duplicate-push errors.
 * - If blocked by an ad blocker or unfilled in local/preview mode, gracefully compacts into
 *   a subtle frosted-glass "Sponsored" frame (when `alwaysShowFrame` is true) or collapses
 *   cleanly instead of leaving an empty black void.
 */
export const SubtleAdCard: React.FC<SubtleAdCardProps> = ({
  slotKey,
  adSlot = RIGHT_PANEL_AD_SLOT_ID,
  portal,
  alwaysShowFrame = false,
  variant = 'vertical',
  className = '',
}) => {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const [adState, setAdState] = useState<'pending' | 'filled' | 'unfilled'>('pending');

  const resolvedSlot = (adSlot || RIGHT_PANEL_AD_SLOT_ID).trim();

  useEffect(() => {
    const el = insRef.current;
    if (!el || typeof window === 'undefined') return;

    const evaluateStatus = () => {
      const status = el.getAttribute('data-ad-status');
      if (status === 'filled') {
        setAdState('filled');
        return true;
      }
      if (status === 'unfilled') {
        setAdState('unfilled');
        return true;
      }
      const iframe = el.querySelector('iframe');
      if (iframe && iframe.getBoundingClientRect().height >= 40) {
        setAdState('filled');
        return true;
      }
      return false;
    };

    const observer = new MutationObserver(() => {
      evaluateStatus();
    });
    observer.observe(el, {
      attributes: true,
      attributeFilter: ['data-ad-status', 'data-adsbygoogle-status', 'style'],
      childList: true,
      subtree: true,
    });

    // Safe single-push guard (prevents React StrictMode duplicate-push errors)
    const alreadyProcessed = el.getAttribute('data-adsbygoogle-status') === 'done';
    if (!pushedRef.current && !alreadyProcessed) {
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        setAdState('unfilled');
      }
    } else {
      evaluateStatus();
    }

    // Fallback check: if blocked by ad blocker or unfilled in preview mode after 4s
    const fallbackTimer = window.setTimeout(() => {
      const resolved = evaluateStatus();
      if (!resolved) {
        setAdState((prev) => (prev === 'filled' ? 'filled' : 'unfilled'));
      }
    }, 4000);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [slotKey, resolvedSlot]);

  const isCollapsed = !alwaysShowFrame && adState === 'unfilled';
  const isActiveSlot = adState === 'pending' || adState === 'filled';
  const isCompact = variant === 'compact';

  return (
    <aside
      aria-label="Patronage · Sponsored"
      aria-hidden={isCollapsed}
      data-subtle-ad={slotKey}
      data-portal-context={portal}
      data-ad-state={adState}
      data-ads-txt-verified={ADS_TXT_PUBLISHER_ID}
      className={`relative w-full min-w-[160px] transition-all duration-300 ${
        isCollapsed
          ? 'max-h-0 min-h-0 h-0 p-0 m-0 border-0 opacity-0 overflow-hidden pointer-events-none'
          : `rounded-[20px] liquid-glass border border-[#C9A25E]/20 bg-[#16120F]/72 ${
              isCompact ? 'p-2.5 gap-1.5' : 'p-3 gap-2'
            } flex flex-col overflow-hidden ${
              isCompact
                ? isActiveSlot
                  ? 'min-h-[124px]'
                  : 'min-h-[92px]'
                : isActiveSlot
                  ? 'min-h-[278px]'
                  : 'min-h-[116px]'
            } ${className}`
      }`}
    >
      {/* Subtle Renaissance drafting corner ticks */}
      {!isCollapsed && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-2">
          <span className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#C9A25E]/35 rounded-tl-[4px]" />
          <span className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#C9A25E]/35 rounded-tr-[4px]" />
          <span className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#C9A25E]/35 rounded-bl-[4px]" />
          <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#C9A25E]/35 rounded-br-[4px]" />
        </span>
      )}

      <div className="relative z-10 flex items-center justify-between px-1 select-none">
        <span className="text-[10px] font-medium text-[#EAD5A7]/55 tracking-[0.12em] uppercase">
          Patronage · Sponsored
        </span>
      </div>

      <div
        className={`relative z-10 w-full min-w-[160px] rounded-xl bg-[#120F0C]/65 border border-[#C9A25E]/15 overflow-hidden flex items-center justify-center transition-all duration-300 ${
          isCompact
            ? isActiveSlot
              ? 'min-h-[86px]'
              : 'min-h-[58px]'
            : isActiveSlot
              ? 'min-h-[250px] flex-1'
              : 'min-h-[76px]'
        }`}
      >
        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          style={{
            display: 'block',
            width: '100%',
            minWidth: '160px',
            minHeight: isActiveSlot ? (isCompact ? '86px' : '250px') : '0px',
          }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={resolvedSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />

        {adState === 'unfilled' && alwaysShowFrame && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-3 text-center select-none"
          >
            <svg viewBox="0 0 36 36" fill="none" className={isCompact ? 'w-5 h-5 opacity-35' : 'w-6 h-6 opacity-40'}>
              <circle cx="18" cy="18" r="14" stroke="#C9A25E" strokeWidth="0.9" />
              <circle cx="18" cy="18" r="7" stroke="#C9A25E" strokeWidth="0.7" strokeDasharray="2 2" />
              <path d="M18 3 L20 16 L33 18 L20 20 L18 33 L16 20 L3 18 L16 16 Z" stroke="#EAD5A7" strokeWidth="0.7" />
            </svg>
            <span className="font-display italic text-[11px] text-[#EAD5A7]/42 tracking-wide">
              Patronage · Sponsored
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
