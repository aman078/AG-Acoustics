import { AdMob, BannerAdOptions, BannerAdSize, BannerAdPosition, BannerAdPluginEvents } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

// Production AdMob IDs from user's AdMob console
export const ADMOB_APP_ID = 'ca-app-pub-1302813574487271~9581525201';
export const ADMOB_BOTTOM_BANNER_ID = 'ca-app-pub-1302813574487271/1054674638';

let isAdMobInitialized = false;
let isBannerVisible = false;

/**
 * Initialize Google AdMob on native Android
 */
export async function initAdMob(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    // In web browsers, AdMob native SDK is not supported (AdSense is used on web)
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
    });

    AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (err) => {
      console.warn('[AdMob] Banner failed to load:', err);
      isBannerVisible = false;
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
 * Hide bottom banner (e.g. during full-screen modal practice)
 */
export async function hideBottomBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform() || !isBannerVisible) return;

  try {
    await AdMob.hideBanner();
    isBannerVisible = false;
  } catch (err) {
    console.warn('[AdMob] Hide banner warning:', err);
  }
}

/**
 * Resume/show banner
 */
export async function resumeBottomBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    await AdMob.resumeBanner();
    isBannerVisible = true;
  } catch {
    // If not yet shown, request show
    await showBottomBanner();
  }
}
