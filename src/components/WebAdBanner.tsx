import React, { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';

interface WebAdBannerProps {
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
 * - Auto-hidden on native Android/iOS (where native AdMob runs)
 * - Safe layout that never covers navigation icons, audio canvas, or tuning controls
 * - Guarded against ad blocker exceptions and network failures
 */
export const WebAdBanner: React.FC<WebAdBannerProps> = ({
  slotId,
  className = '',
  format = 'auto',
}) => {
  const adRef = useRef<HTMLModElement | null>(null);
  const isPushed = useRef(false);

  // Strictly render on web browsers; mobile app uses native AdMob SDK
  if (Capacitor.isNativePlatform()) {
    return null;
  }

  useEffect(() => {
    if (isPushed.current) return;
    try {
      if (typeof window !== 'undefined' && adRef.current) {
        // Safe push to Google AdSense execution queue
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        isPushed.current = true;
      }
    } catch {
      // Gracefully catch ad blocker or script-load exceptions
    }
  }, []);

  return (
    <div className={`web-ad-banner-container w-full max-w-4xl mx-auto px-4 py-3 select-none ${className}`}>
      <div className="relative rounded-2xl bg-white/[0.02] dark:bg-black/30 border border-white/[0.06] p-2 sm:p-3 overflow-hidden text-center transition-all">
        {/* Subtle Ad Badge */}
        <div className="text-[9px] font-mono tracking-widest text-slate-500 uppercase mb-1.5 flex items-center justify-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-600 inline-block" />
          <span>ADVERTISEMENT</span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-600 inline-block" />
        </div>

        {/* Google AdSense Responsive Ad Unit */}
        <div className="min-h-[50px] sm:min-h-[90px] flex items-center justify-center overflow-hidden">
          <ins
            ref={adRef}
            className="adsbygoogle"
            style={{ display: 'block', minWidth: '250px' }}
            data-ad-client="ca-pub-1302813574487271"
            data-ad-slot={slotId || "1054674638"}
            data-ad-format={format}
            data-full-width-responsive="true"
          />
        </div>
      </div>
    </div>
  );
};
