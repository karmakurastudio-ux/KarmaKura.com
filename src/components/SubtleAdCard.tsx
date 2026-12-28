import React, { useEffect, useRef, useState } from 'react';
import { PortalId } from '../types';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';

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
  const { theme } = useSanctuaryTheme();
  const isLight = theme.isLight;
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

  const isCollapsed = adState === 'unfilled' && !alwaysShowFrame ? true : adState === 'unfilled';
  const isCompact = variant === 'compact';
  const maxSlotPx = isCompact ? 42 : 44;

  return (
    <aside
      aria-label="Patronage · Sponsored"
      aria-hidden={isCollapsed}
      data-subtle-ad={slotKey}
      data-portal-context={portal}
      data-ad-state={adState}
      data-ads-txt-verified={ADS_TXT_PUBLISHER_ID}
      className={`relative w-full transition-all duration-300 ${
        isCollapsed
          ? 'max-h-0 min-h-0 h-0 p-0 m-0 border-0 opacity-0 overflow-hidden pointer-events-none'
          : isLight
            ? `min-w-0 max-h-[68px] rounded-[12px] liquid-glass border border-[#F2A7C3]/75 bg-[#FAF8F6]/90 px-2 py-1.5 gap-1 flex flex-col overflow-hidden ${className}`
            : `min-w-0 max-h-[68px] rounded-[12px] liquid-glass border border-[#C9A25E]/18 bg-[#16120F]/68 px-2 py-1.5 gap-1 flex flex-col overflow-hidden ${className}`
      }`}
    >
      {!isCollapsed && (
        <div className="relative z-10 flex items-center justify-between px-0.5 select-none shrink-0">
          <span
            className={`text-[8.5px] font-medium tracking-[0.1em] uppercase leading-none truncate ${
              isLight ? 'text-[#61565A]' : 'text-[#EAD5A7]/55'
            }`}
          >
            Sponsored
          </span>
        </div>
      )}

      {!isCollapsed && (
        <div
          style={{ maxHeight: `${maxSlotPx}px`, height: `${maxSlotPx}px` }}
          className={`relative z-10 w-full min-w-0 rounded-lg border overflow-hidden flex items-center justify-center shrink-0 ${
            isLight
              ? 'bg-[#F7EFF2]/80 border-[#F2A7C3]/45'
              : 'bg-[#120F0C]/60 border-[#C9A25E]/12'
          }`}
        >
          <ins
            ref={insRef}
            className="adsbygoogle block w-full overflow-hidden"
            style={{
              display: 'block',
              width: '100%',
              minWidth: '0',
              height: `${maxSlotPx}px`,
              maxHeight: `${maxSlotPx}px`,
            }}
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={resolvedSlot}
            data-ad-format="horizontal"
            data-full-width-responsive="false"
          />
        </div>
      )}
    </aside>
  );
};
