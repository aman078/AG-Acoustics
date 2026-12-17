import { AdMob, BannerAdOptions, BannerAdSize, BannerAdPosition, BannerAdPluginEvents } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

// Production AdMob IDs from user's AdMob console
export const ADMOB_APP_ID = 'ca-app-pub-1302813574487271~9581525201';
export const ADMOB_BOTTOM_BANNER_ID = 'ca-app-pub-1302813574487271/1054674638';

let isAdMobInitialized = false;
let isBannerVisible = false;

// Safe banner height in CSS pixels for standard Android mobile banner (50dp)
export const BANNER_HEIGHT_PX = 50;

let webObserverInitialized = false;
let webMutationObserver: MutationObserver | null = null;
let webResizeListener: (() => void) | null = null;
let webCheckTimer: any = null;
let lastDetectedWebAdHeight = 0;
let lastAppliedBannerCssHeight: number | null = null;

function setBannerHeightCss(heightPx: number) {
  try {
    const normalized = Math.max(0, Math.round(heightPx));
    if (lastAppliedBannerCssHeight !== normalized) {
      lastAppliedBannerCssHeight = normalized;
      document.documentElement.style.setProperty('--admob-banner-height', `${normalized}px`);
    }

    const hasClass = document.body.classList.contains('has-admob-banner');
    if (normalized > 0 && !hasClass) {
      document.body.classList.add('has-admob-banner');
    } else if (normalized === 0 && hasClass) {
      document.body.classList.remove('has-admob-banner');
    }
  } catch {}
}

/**
 * Measures whether Google AdSense has inserted a bottom-anchored mobile ad on the web.
 * Returns the height in px, or 0 if none is detected.
 */
export function measureWebBottomAnchorAd(): number {
  if (typeof document === 'undefined' || typeof window === 'undefined') return 0;
  if (document.body.classList.contains('hide-web-ads')) return 0;

  let maxBottomHeight = 0;

  // 1. Check for Google Auto Ads containers (anchor ads at bottom of viewport)
  const candidateSelectors = [
    'google-auto-placed',
    '.google-auto-placed',
    '[data-ad-anchor]',
    '.adsbygoogle-noab',
    '#aswift_0_host',
    '#aswift_1_host',
    'iframe[id^="aswift_"]'
  ];

  for (const selector of candidateSelectors) {
    const elements = document.querySelectorAll(selector);
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i] as HTMLElement;
      let target: HTMLElement | null = el;
      while (target && target !== document.body && target !== document.documentElement) {
        const style = window.getComputedStyle(target);
        if (style.position === 'fixed') {
          const rect = target.getBoundingClientRect();
          // Verify element is docked near the bottom of viewport
          if (rect.bottom >= window.innerHeight - 10 && rect.top > window.innerHeight / 2 && rect.height > 25) {
            if (rect.height > maxBottomHeight) {
              maxBottomHeight = Math.round(rect.height);
            }
          }
        }
        target = target.parentElement;
      }
    }
  }

  // 2. Check if AdSense set body padding-bottom for anchor ad clearance
  try {
    const bodyPadding = parseFloat(window.getComputedStyle(document.body).paddingBottom || '0');
    if (bodyPadding >= 30 && bodyPadding > maxBottomHeight) {
      maxBottomHeight = Math.round(bodyPadding);
    }
  } catch {}

  return maxBottomHeight;
}

/**
 * Initializes Google AdSense Auto Ads detection for Web browsers.
 * Dynamically elevates the bottom navigation dock whenever Google serves
 * a bottom anchor ad on mobile web, preventing UI collisions.
 */
export function initWebAdSenseProtection(): void {
  if (Capacitor.isNativePlatform() || typeof window === 'undefined' || webObserverInitialized) return;
  webObserverInitialized = true;

  const checkWebAds = () => {
    if (document.body.classList.contains('hide-web-ads')) {
      lastDetectedWebAdHeight = 0;
      setBannerHeightCss(0);
      return;
    }

    const detectedHeight = measureWebBottomAnchorAd();
    if (detectedHeight !== lastDetectedWebAdHeight) {
      lastDetectedWebAdHeight = detectedHeight;
      setBannerHeightCss(detectedHeight);
      if (detectedHeight > 0) {
        console.log(`[AdSense Web] Bottom anchor ad detected (${detectedHeight}px). Elevating navigation dock.`);
      }
    }
  };

  const scheduleWebAdCheck = () => {
    if (webCheckTimer) return;
    webCheckTimer = setTimeout(() => {
      webCheckTimer = null;
      checkWebAds();
    }, 150);
  };

  // Run initial check
  checkWebAds();

  // Observe DOM additions (throttled) for Google auto-placed anchor ads without causing microtask loops
  try {
    webMutationObserver = new MutationObserver(() => {
      scheduleWebAdCheck();
    });
    webMutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  } catch {}

  // Also listen for resize / orientation change events
  webResizeListener = () => scheduleWebAdCheck();
  window.addEventListener('resize', webResizeListener, { passive: true });
}

/**
 * Initialize Google Ads (AdMob on Native Android, AdSense protection on Web)
 */
export async function initAdMob(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    // In web browsers, initialize Google AdSense auto-protection
    initWebAdSenseProtection();
    return;
  }

  if (isAdMobInitialized) return;

  try {
    await AdMob.initialize({
      initializeForTesting: false,
    });
    isAdMobInitialized = true;
    console.log('[AdMob] Google Mobile Ads initialized successfully');

    // Register banner events for logging & tracking
    AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
      console.log('[AdMob] Banner loaded successfully');
      isBannerVisible = true;
      setBannerHeightCss(BANNER_HEIGHT_PX);
    });

    AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (err) => {
      console.warn('[AdMob] Banner failed to load:', err);
      isBannerVisible = false;
      setBannerHeightCss(0);
    });

    // Automatically display the bottom banner on native startup
    await showBottomBanner();
  } catch (err) {
    console.warn('[AdMob] Initialization warning:', err);
  }
}

/**
 * Show production bottom banner ad
 */
export async function showBottomBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    // Proactively elevate the navigation dock before the native view draws
    setBannerHeightCss(BANNER_HEIGHT_PX);

    const options: BannerAdOptions = {
      adId: ADMOB_BOTTOM_BANNER_ID,
      adSize: BannerAdSize.BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: false,
    };

    await AdMob.showBanner(options);
    isBannerVisible = true;
    console.log('[AdMob] Bottom banner requested');
  } catch (err) {
    console.warn('[AdMob] Could not show banner:', err);
  }
}

/**
 * Hide bottom banner (e.g. during full-screen chord sheet playing, practice, or modals)
 * Supports both native AdMob and Web Google AdSense Auto Ads
 */
export async function hideBottomBanner(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    if (!isBannerVisible) return;
    try {
      await AdMob.hideBanner();
      isBannerVisible = false;
      setBannerHeightCss(0);
    } catch (err) {
      console.warn('[AdMob] Hide banner warning:', err);
    }
  } else {
    // Web Google AdSense auto-shielding
    try {
      if (!document.body.classList.contains('hide-web-ads')) {
        document.body.classList.add('hide-web-ads');
      }
      lastDetectedWebAdHeight = 0;
      setBannerHeightCss(0);
    } catch {}
  }
}

/**
 * Resume/show banner (e.g. when exiting full-screen chord sheet or closing modals)
 * Supports both native AdMob and Web Google AdSense Auto Ads
 */
export async function resumeBottomBanner(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await AdMob.resumeBanner();
      isBannerVisible = true;
      setBannerHeightCss(BANNER_HEIGHT_PX);
    } catch {
      // If not yet shown, request show
      await showBottomBanner();
    }
  } else {
    // Web Google AdSense auto-restoration
    try {
      if (document.body.classList.contains('hide-web-ads')) {
        document.body.classList.remove('hide-web-ads');
      }
      const detectedHeight = measureWebBottomAnchorAd();
      lastDetectedWebAdHeight = detectedHeight;
      setBannerHeightCss(detectedHeight);
    } catch {}
  }
}
