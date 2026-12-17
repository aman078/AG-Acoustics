import React, { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';

interface WebAdBannerProps {
  /** Must be a genuine Google AdSense Web Display Ad Unit slot ID (NOT an AdMob mobile unit ID) */
  slotId?: string;
  className?: string;
  format?: 'auto' | 'horizontal' | 'rectangle';
}

declare global {
  interface Window {
    adsbygoogle?: any[];
  }
}

/**
 * Responsive Google AdSense Banner Component for Web Browsers.
 * - Strictly disabled on native Android/iOS (native AdMob handles mobile app ads)
 * - Only renders a manual <ins> unit when a valid Web AdSense slotId is supplied,
 *   allowing AdSense Auto Ads to operate cleanly without mismatched AdMob slot requests.
 */
export const WebAdBanner: React.FC<WebAdBannerProps> = ({
  slotId,
  className = '',
  format = 'auto',
}) => {
  const adRef = useRef<HTMLModElement | null>(null);
  const isPushed = useRef(false);

  useEffect(() => {
    if (Capacitor.isNativePlatform() || !slotId || isPushed.current) return;
    try {
      if (typeof window !== 'undefined' && adRef.current) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        isPushed.current = true;
      }
    } catch {
      // Gracefully catch ad blocker or script-load exceptions
    }
  }, [slotId]);

  if (Capacitor.isNativePlatform() || !slotId) {
    return null;
  }

  return (
    <div className={`web-ad-banner-container w-full max-w-4xl mx-auto px-4 py-3 select-none ${className}`}>
      <div className="relative rounded-2xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.06] p-2 sm:p-3 overflow-hidden text-center transition-all">
        <div className="text-[9px] font-mono tracking-widest text-slate-500 uppercase mb-1.5 flex items-center justify-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 inline-block" />
          <span>ADVERTISEMENT</span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 inline-block" />
        </div>

        <div className="min-h-[50px] sm:min-h-[90px] flex items-center justify-center overflow-hidden">
          <ins
            ref={adRef}
            className="adsbygoogle"
            style={{ display: 'block', minWidth: '250px' }}
            data-ad-client="ca-pub-1302813574487271"
            data-ad-slot={slotId}
            data-ad-format={format}
            data-full-width-responsive="true"
          />
        </div>
      </div>
    </div>
  );
};
