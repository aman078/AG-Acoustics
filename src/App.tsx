import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Mic, 
  MicOff, 
  SlidersHorizontal, 
  BookOpen, 
  Clock, 
  RotateCcw, 
  Radio, 
  Volume2, 
  Flame, 
  Sparkles,
  Info,
  Music,
  Search,
  CheckCircle2,
  Guitar,
  Download,
  Smartphone,
  Sun,
  Moon,
  Flower2,
  Waves,
  Square,
  FileAudio,
  Check,
  X
} from 'lucide-react';
import { detectPitchMPM, frequencyToNote, calculateCents, getRMSVolume, findMatchingString } from './audio/pitchDetection';
import { tanpura } from './audio/tanpuraEngine';
import { playGuitarStringTone, playInTuneChime, stopToneDrone } from './audio/toneGenerator';
import { TUNINGS, TuningPreset } from './data/tunings';
import { StrobeTuner } from './components/StrobeTuner';
import { HeadstockTuner } from './components/HeadstockTuner';
import { checkForAppUpdate, AppUpdateInfo, CURRENT_APP_VERSION } from './services/updateService';
import { MusicianGuide } from './components/MusicianGuide';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { initAdMob, hideBottomBanner, resumeBottomBanner } from './services/admobService';
import { WebAdBanner } from './components/WebAdBanner';
import type { PublisherPageId } from './components/PublisherPages';
import { useGlobalRecorder, formatTakeTimer } from './services/globalRecorder';
import { SavedTakesModal } from './components/SavedTakesModal';

// High-Performance Dynamic Code-Splitting:
// Heavy modals and tabs are lazy loaded to slash initial bundle size from ~544kB to ~120kB
const MetronomeModal = React.lazy(() => import('./components/MetronomeModal').then(m => ({ default: m.MetronomeModal })));
const ChordLibraryModal = React.lazy(() => import('./components/ChordLibraryModal').then(m => ({ default: m.ChordLibraryModal })));
const TuningModal = React.lazy(() => import('./components/TuningModal').then(m => ({ default: m.TuningModal })));
const SongSearchModal = React.lazy(() => import('./components/SongSearchModal').then(m => ({ default: m.SongSearchModal })));
const RasaView = React.lazy(() => import('./components/RasaView').then(m => ({ default: m.RasaView })));
const MelodyStudio = React.lazy(() => import('./components/MelodyStudio').then(m => ({ default: m.MelodyStudio })));
const PublisherPages = React.lazy(() => import('./components/PublisherPages').then(m => ({ default: m.PublisherPages })));
const InstallModal = React.lazy(() => import('./components/InstallModal').then(m => ({ default: m.InstallModal })));
const AutoUpdateModal = React.lazy(() => import('./components/AutoUpdateModal').then(m => ({ default: m.AutoUpdateModal })));

const PUBLISHER_PATHS: Record<string, PublisherPageId> = {
  '/guides': 'guides',
  '/about': 'about',
  '/privacy-policy': 'privacy-policy',
  '/terms': 'terms',
  '/contact': 'contact',
};

function getPublisherPageFromPath(pathname: string): PublisherPageId | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return PUBLISHER_PATHS[clean] || null;
}

const ViewLoadingFallback: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 min-h-[300px]">
    <div className="w-8 h-8 border-2 border-[#f15a24] border-t-transparent rounded-full animate-spin mb-3"></div>
    <span className="text-[11px] font-mono tracking-widest uppercase opacity-75">Loading View...</span>
  </div>
);

type ActiveTab = 'tuner' | 'songs' | 'metronome' | 'chords' | 'rasa';

export const App: React.FC = () => {
  // Seamless Native Splash Screen Handshake
  // Dismiss native splash screen smoothly as soon as React is mounted
  useEffect(() => {
    const hideSplash = async () => {
      try {
        await SplashScreen.hide({
          fadeOutDuration: 300
        });
      } catch {
        // Fallback for web browser execution
      }
    };

    hideSplash();
    const raf = requestAnimationFrame(() => {
      hideSplash();
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // Initialize Google Mobile Ads (AdMob) on native Android
  useEffect(() => {
    initAdMob();
  }, []);

  // Idle prefetching for sub-views so tab switching is instantaneous
  useEffect(() => {
    const prefetchTimer = setTimeout(() => {
      import('./components/RasaView');
      import('./components/MelodyStudio');
      import('./components/ChordLibraryModal');
      import('./components/SongSearchModal');
      import('./components/MetronomeModal');
      import('./components/TuningModal');
    }, 1500);
    return () => clearTimeout(prefetchTimer);
  }, []);

  // Theme Mode: 'clean' (clean light modern studio) vs 'dark' (obsidian stage)
  const [theme, setTheme] = useState<'clean' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('agsoft_theme');
      return (saved as 'clean' | 'dark') || 'clean';
    } catch {
      return 'clean';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('agsoft_theme', theme);
      if (theme === 'clean') {
        document.documentElement.classList.add('clean-theme');
        document.body.classList.add('clean-theme');
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark');
      } else {
        document.documentElement.classList.remove('clean-theme');
        document.body.classList.remove('clean-theme');
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark');
      }
    } catch (e) {
      console.error(e);
    }
  }, [theme]);

  // Navigation Dock & Publisher Pages
  const [activeTab, setActiveTab] = useState<ActiveTab>('tuner');
  const [activePublisherPage, setActivePublisherPage] = useState<PublisherPageId | null>(() =>
    getPublisherPageFromPath(typeof window !== 'undefined' ? window.location.pathname : '/')
  );
  const [globalTanpuraPlaying, setGlobalTanpuraPlaying] = useState<boolean>(() => tanpura.getIsPlaying());

  const scrollToTop = useCallback(() => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch {}
  }, []);

  const navigatePublisherPage = useCallback((page: PublisherPageId | null) => {
    setActivePublisherPage(page);
    if (!Capacitor.isNativePlatform()) {
      try {
        const targetPath = page ? `/${page}` : '/';
        if (window.location.pathname !== targetPath) {
          window.history.pushState({}, '', targetPath);
        }
      } catch {}
    }
    scrollToTop();
    requestAnimationFrame(scrollToTop);
  }, [scrollToTop]);

  const handleOpenHandbook = useCallback(() => {
    navigatePublisherPage('guides');
  }, [navigatePublisherPage]);

  const handleSelectTab = useCallback((tab: ActiveTab) => {
    setActivePublisherPage(null);
    if (!Capacitor.isNativePlatform()) {
      try {
        if (window.location.pathname !== '/') {
          window.history.pushState({}, '', '/');
        }
      } catch {}
    }
    setActiveTab(tab);
    scrollToTop();
    requestAnimationFrame(scrollToTop);
  }, [scrollToTop]);

  // Browser back/forward navigation support for publisher routes
  useEffect(() => {
    if (Capacitor.isNativePlatform()) return;
    const handlePopState = () => {
      setActivePublisherPage(getPublisherPageFromPath(window.location.pathname));
      scrollToTop();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [scrollToTop]);

  // Ensure any activeTab change starts cleanly at the top
  useEffect(() => {
    scrollToTop();
    const raf = requestAnimationFrame(scrollToTop);
    return () => cancelAnimationFrame(raf);
  }, [activeTab, activePublisherPage, scrollToTop]);

  useEffect(() => {
    const unsub = tanpura.subscribe((_step, playing) => {
      setGlobalTanpuraPlaying(playing);
    });
    return () => {
      unsub();
    };
  }, []);

  // Tuner Modes: 'studio' (GuitarTuna visual headstock) | 'strobe' (Peterson 0.1c Strobe) | 'melody' (Hum-to-Notes)
  const [tunerMode, setTunerMode] = useState<'studio' | 'strobe' | 'melody'>(() => {
    try {
      const saved = localStorage.getItem('agsoft_tuner_mode');
      if (saved === 'studio' || saved === 'strobe' || saved === 'melody') return saved;
    } catch {}
    return 'studio';
  });

  useEffect(() => {
    try {
      localStorage.setItem('agsoft_tuner_mode', tunerMode);
    } catch {}
  }, [tunerMode]);

  // Tuning Preset persistence
  const [currentTuning, setCurrentTuning] = useState<TuningPreset>(() => {
    try {
      const savedId = localStorage.getItem('agsoft_tuning_id');
      if (savedId) {
        const found = TUNINGS.find((t) => t.id === savedId || t.name === savedId);
        if (found) return found;
      }
    } catch {}
    return TUNINGS[0];
  });

  useEffect(() => {
    try {
      localStorage.setItem('agsoft_tuning_id', currentTuning.id);
    } catch {}
  }, [currentTuning]);

  const [activeStringIndex, setActiveStringIndex] = useState<number>(0);

  // Auto String Detection - Defaults to true so the tuner auto detects plucked strings on app launch
  const [isAutoMode, setIsAutoMode] = useState<boolean>(true);

  // Concert Pitch A4 persistence
  const [referenceA4, setReferenceA4] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('agsoft_reference_a4');
      if (saved) {
        const val = Number(saved);
        if (!isNaN(val) && val >= 420 && val <= 460) return val;
      }
    } catch {}
    return 440;
  });

  useEffect(() => {
    try {
      localStorage.setItem('agsoft_reference_a4', String(referenceA4));
    } catch {}
  }, [referenceA4]);

  // Audio State
  const [isListening, setIsListening] = useState<boolean>(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [detectedFreq, setDetectedFreq] = useState<number | null>(null);
  const [detectedClarity, setDetectedClarity] = useState<number>(0);
  const [rmsVolume, setRmsVolume] = useState<number>(0);
  const [detectedNote, setDetectedNote] = useState<string>('');
  const [detectedOctave, setDetectedOctave] = useState<number | null>(null);
  const [centsOffset, setCentsOffset] = useState<number>(0);
  const [targetFreq, setTargetFreq] = useState<number | null>(() => currentTuning?.strings?.[0]?.targetFreq || 82.41);

  // Safety clamp activeStringIndex whenever currentTuning changes
  useEffect(() => {
    if (activeStringIndex >= currentTuning.strings.length) {
      setActiveStringIndex(0);
    }
  }, [currentTuning, activeStringIndex]);

  // Tuning Preset Modal
  const [isTuningModalOpen, setIsTuningModalOpen] = useState<boolean>(false);

  // Auto-Update States
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState<boolean>(false);
  const [isManualUpdateCheck, setIsManualUpdateCheck] = useState<boolean>(false);

  // Background auto-update check on application launch
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const info = await checkForAppUpdate();
        if (info.updateAvailable) {
          setUpdateInfo(info);
          setIsUpdateModalOpen(true);
        }
      } catch {
        // Silent failure in background
      }
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  const handleManualUpdateCheck = async () => {
    setIsCheckingUpdate(true);
    setIsManualUpdateCheck(true);
    setIsUpdateModalOpen(true);
    try {
      const info = await checkForAppUpdate();
      setUpdateInfo(info);
    } catch {
      // ignore
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstall, setCanInstall] = useState<boolean>(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isSongOpen, setIsSongOpen] = useState<boolean>(false);

  const {
    isRecording: isGlobalRecording,
    elapsedSec: globalRecElapsedSec,
    rmsLevel: globalRecRmsLevel,
    micError: globalRecMicError,
    recordingLabel: globalRecLabel,
    savedTakes,
    isTakesDrawerOpen,
    setIsTakesDrawerOpen,
    lastSavedTake,
    clearLastSavedNotice,
    startRecording: startGlobalRecording,
    stopRecording: stopGlobalRecording,
    discardRecording: discardGlobalRecording,
  } = useGlobalRecorder();
  const isGlobalRecordingRef = useRef<boolean>(isGlobalRecording);
  useEffect(() => {
    isGlobalRecordingRef.current = isGlobalRecording;
  }, [isGlobalRecording]);

  // Auto-hide native AdMob banner when full-screen song sheet or dialog modals are active, restoring on close.
  // On Web, also suppress Auto Ads on utility-only views without editorial publisher content.
  const isAnyModalActive = isSongOpen || isTuningModalOpen || isInstallModalOpen || isUpdateModalOpen || isTakesDrawerOpen;
  const isWebUtilityOnlyScreen =
    !Capacitor.isNativePlatform() &&
    !activePublisherPage &&
    (activeTab !== 'tuner' || tunerMode === 'melody');

  useEffect(() => {
    if (isAnyModalActive || isWebUtilityOnlyScreen) {
      hideBottomBanner();
    } else {
      resumeBottomBanner();
    }
  }, [isAnyModalActive, isWebUtilityOnlyScreen]);

  // Android Hardware & Gesture Back Button Handling
  useEffect(() => {
    let listenerHandle: any = null;

    const setupBackButton = async () => {
      try {
        listenerHandle = await CapApp.addListener('backButton', () => {
          if (isSongOpen) {
            // Close the full-screen song sheet or chord inspector
            window.dispatchEvent(new CustomEvent('agsoft_close_song'));
          } else if (isUpdateModalOpen) {
            setIsUpdateModalOpen(false);
          } else if (isTuningModalOpen) {
            setIsTuningModalOpen(false);
          } else if (isInstallModalOpen) {
            setIsInstallModalOpen(false);
          } else if (activeTab !== 'tuner') {
            // Return to the home Tuner tab
            setActiveTab('tuner');
          } else {
            // On home screen with nothing open: exit app
            CapApp.exitApp();
          }
        });
      } catch (err) {
        console.warn('Capacitor App plugin not active:', err);
      }
    };

    setupBackButton();

    return () => {
      if (listenerHandle?.remove) {
        listenerHandle.remove();
      }
    };
  }, [isSongOpen, isTuningModalOpen, isInstallModalOpen, activeTab]);

  useEffect(() => {
    // Detect if running in standalone mode (already installed)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    if (isStandalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstall(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setCanInstall(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleTriggerInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        setIsInstalled(true);
        setCanInstall(false);
        setDeferredPrompt(null);
      }
    } else {
      setIsInstallModalOpen(true);
    }
  };

  // Audio Nodes & Animation
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioBufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const lastChimeTimeRef = useRef<number>(0);
  const inTuneDurationRef = useRef<number>(0);
  const activeTabRef = useRef<ActiveTab>(activeTab);
  const activePublisherPageRef = useRef<PublisherPageId | null>(activePublisherPage);
  const tunerModeRef = useRef<'studio' | 'strobe' | 'melody'>(tunerMode);
  const isStartingMicRef = useRef<boolean>(false);

  // Start / Stop Microphone Stream
  const startListening = async () => {
    // Safety check: Only acquire mic if user is genuinely on Tuner tab in Needle or Strobe mode
    if (
      activePublisherPageRef.current !== null ||
      activeTabRef.current !== 'tuner' ||
      tunerModeRef.current === 'melody' ||
      isSongOpen
    ) return;
    if (isStartingMicRef.current) return;
    isStartingMicRef.current = true;

    try {
      setMicError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      // Post-await safety check: Re-read mutable refs because tab/mode may change while awaiting mic permission
      if (
        activePublisherPageRef.current !== null ||
        (activeTabRef.current as string) !== 'tuner' ||
        (tunerModeRef.current as string) === 'melody' ||
        isSongOpen
      ) {
        stream.getTracks().forEach((track) => {
          track.stop();
          track.enabled = false;
        });
        isStartingMicRef.current = false;
        return;
      }

      mediaStreamRef.current = stream;
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      // Large buffer allows detecting low bass frequencies down to 30Hz
      analyser.fftSize = 4096;
      source.connect(analyser);
      analyserRef.current = analyser;

      audioBufferRef.current = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      setIsListening(true);
    } catch (err: unknown) {
      console.error('Microphone error:', err);
      const msg = err instanceof Error ? err.message : 'Microphone permission denied';
      setMicError(msg);
      setIsListening(false);
    } finally {
      isStartingMicRef.current = false;
    }
  };

  const stopListening = () => {
    isStartingMicRef.current = false;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        track.stop();
        track.enabled = false;
      });
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    stopToneDrone();
    setIsListening(false);
    setDetectedFreq(null);
    setCentsOffset(0);
    setRmsVolume(0);
  };

  // Continuous Pitch Detection Loop
  const processAudio = useCallback(() => {
    if (!analyserRef.current || !audioBufferRef.current || !audioContextRef.current) return;
    if (!isListening || activeTab !== 'tuner' || isSongOpen) return;

    analyserRef.current.getFloatTimeDomainData(audioBufferRef.current);
    const buffer = audioBufferRef.current;
    const sampleRate = audioContextRef.current.sampleRate;

    const volume = getRMSVolume(buffer);
    setRmsVolume(volume);

    // Dynamic noise gate: adapts to prevent room noise & chatter from triggering detection
    const NOISE_GATE = 0.007;
    if (volume < NOISE_GATE) {
      setDetectedClarity(0);
      inTuneDurationRef.current = 0;
      animFrameRef.current = requestAnimationFrame(processAudio);
      return;
    }

    // Tuning-Aware Frequency Range Bounding (GuitarTuna-style noise isolation):
    // Bound detection limits strictly around the chosen tuning's strings rather than generic 50-1200Hz.
    const allStringFreqs = currentTuning.strings.map((s) => s.targetFreq);
    const minTarget = Math.min(...allStringFreqs);
    const maxTarget = Math.max(...allStringFreqs);
    // Allow generous +/- 35% margin around the extreme strings to catch severely out-of-tune pegs
    const tuningMinFreq = Math.max(30, Math.floor(minTarget * 0.65));
    const tuningMaxFreq = Math.min(2000, Math.ceil(maxTarget * 1.35));

    // Run MPM (McLeod Pitch Method) with clarity 0.62 bounded by instrument frequency limits
    const pitchResult = detectPitchMPM(buffer, sampleRate, 0.62, tuningMinFreq, tuningMaxFreq);

    if (pitchResult) {
      const { frequency, clarity } = pitchResult;

      if (isAutoMode) {
        // GuitarTuna-style Catch Window:
        // Match string only if within +/- 85 cents of a valid string in the preset.
        // Background speech, laughing, or room rumble falling in between strings are silently rejected.
        const match = findMatchingString(frequency, currentTuning.strings, 85);

        if (match) {
          setDetectedFreq(frequency);
          setDetectedClarity(clarity);
          setActiveStringIndex(match.index);
          setTargetFreq(match.targetFreq);

          const rawCents = match.cents;
          setCentsOffset((prev) => Number((prev * 0.3 + rawCents * 0.7).toFixed(1)));

          const { noteName, octave } = frequencyToNote(frequency, referenceA4);
          setDetectedNote(noteName);
          setDetectedOctave(octave);

          // Check if string is in tune (within +/- 3 cents)
          if (Math.abs(rawCents) <= 3) {
            inTuneDurationRef.current += 1;
            const now = Date.now();
            if (inTuneDurationRef.current > 8 && now - lastChimeTimeRef.current > 2500) {
              playInTuneChime();
              lastChimeTimeRef.current = now;
            }
          } else {
            inTuneDurationRef.current = 0;
          }
        } else {
          // Pitch was detected, but it doesn't match any guitar string (likely background speech/noise)
          // Keep tuner calm and prevent jitter
          inTuneDurationRef.current = 0;
        }
      } else {
        // Manual mode: locked to activeStringIndex
        const currentTarget = currentTuning.strings[activeStringIndex].targetFreq;
        const rawCents = calculateCents(frequency, currentTarget);

        // In manual mode, reject notes that are vastly off (> 160 cents, i.e., completely different note/voice)
        if (Math.abs(rawCents) <= 160) {
          setDetectedFreq(frequency);
          setDetectedClarity(clarity);
          setTargetFreq(currentTarget);
          setCentsOffset((prev) => Number((prev * 0.3 + rawCents * 0.7).toFixed(1)));

          const { noteName, octave } = frequencyToNote(frequency, referenceA4);
          setDetectedNote(noteName);
          setDetectedOctave(octave);

          if (Math.abs(rawCents) <= 3) {
            inTuneDurationRef.current += 1;
            const now = Date.now();
            if (inTuneDurationRef.current > 8 && now - lastChimeTimeRef.current > 2500) {
              playInTuneChime();
              lastChimeTimeRef.current = now;
            }
          } else {
            inTuneDurationRef.current = 0;
          }
        } else {
          inTuneDurationRef.current = 0;
        }
      }
    } else {
      inTuneDurationRef.current = 0;
    }

    animFrameRef.current = requestAnimationFrame(processAudio);
  }, [currentTuning, activeStringIndex, isAutoMode, referenceA4, isListening, activeTab, isSongOpen]);

  // Auto-start microphone immediately on launch & when on Tuner tab (Android, iOS, Web)
  useEffect(() => {
    activeTabRef.current = activeTab;
    activePublisherPageRef.current = activePublisherPage;
    tunerModeRef.current = tunerMode;
    if (!activePublisherPage && activeTab === 'tuner' && tunerMode !== 'melody' && !isSongOpen && !isGlobalRecording && !isListening) {
      startListening().catch(() => {});
    }

    // Fallback: auto-resume AudioContext or start mic on first tap/interaction
    const handleAutoStartGesture = (e: Event) => {
      // Don't auto-start mic if user tapped on the bottom navigation dock or global recorder controls!
      const target = e.target as HTMLElement | null;
      if (target?.closest('nav') || target?.closest('[data-global-rec]')) return;

      if (
        activePublisherPageRef.current === null &&
        activeTabRef.current === 'tuner' &&
        tunerModeRef.current !== 'melody' &&
        !isSongOpen &&
        !isGlobalRecordingRef.current &&
        !isListening
      ) {
        startListening().catch(() => {});
      } else if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume().catch(() => {});
      }
    };

    window.addEventListener('click', handleAutoStartGesture, { passive: true });
    window.addEventListener('touchstart', handleAutoStartGesture, { passive: true });
    window.addEventListener('pointerdown', handleAutoStartGesture, { passive: true });

    return () => {
      window.removeEventListener('click', handleAutoStartGesture);
      window.removeEventListener('touchstart', handleAutoStartGesture);
      window.removeEventListener('pointerdown', handleAutoStartGesture);
    };
  }, [activeTab, activePublisherPage, tunerMode, isSongOpen, isGlobalRecording, isListening]);

  // Completely shut down tuner microphone & audio processing when leaving Tuner tab, opening a song/guide, switching to Hum-to-Notes, or recording globally
  useEffect(() => {
    activeTabRef.current = activeTab;
    activePublisherPageRef.current = activePublisherPage;
    tunerModeRef.current = tunerMode;
    if (activePublisherPage !== null || activeTab !== 'tuner' || tunerMode === 'melody' || isSongOpen || isGlobalRecording) {
      // Unconditionally terminate mic tracks in ref even if isListening state hasn't updated yet!
      stopListening();
      if (!isGlobalRecording) {
        stopToneDrone();
      }
    }
  }, [activeTab, activePublisherPage, tunerMode, isSongOpen, isGlobalRecording]);

  useEffect(() => {
    if (isListening && !activePublisherPage && activeTab === 'tuner' && tunerMode !== 'melody' && !isSongOpen && !isGlobalRecording) {
      animFrameRef.current = requestAnimationFrame(processAudio);
    }
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isListening, activeTab, activePublisherPage, tunerMode, isSongOpen, isGlobalRecording, processAudio]);

  // Handle tuning change
  const handleSelectTuning = (tuning: TuningPreset) => {
    setCurrentTuning(tuning);
    setActiveStringIndex(0);
    setTargetFreq(tuning.strings[0].targetFreq);
  };

  const handlePlayActiveString = (freq: number) => {
    playGuitarStringTone(freq, 2.0);
  };

  // Status helper calculations (guarded against out-of-bound string indexing)
  const currentTargetString = currentTuning?.strings?.[activeStringIndex] || currentTuning?.strings?.[0] || {
    note: 'E',
    octave: 2,
    targetFreq: 82.41,
    name: 'Low E'
  };
  const isInTune = isListening && detectedFreq && Math.abs(centsOffset) <= 3;
  const isFlat = isListening && detectedFreq && centsOffset < -3;
  const isSharp = isListening && detectedFreq && centsOffset > 3;

  return (
    <div 
      className="min-h-screen min-h-[100dvh] bg-[#07090E] text-slate-100 flex flex-col justify-between selection:bg-[#f15a24] selection:text-white font-sans pb-[calc(max(80px,calc(5rem+env(safe-area-inset-bottom,0px)))+var(--admob-banner-height,0px))] md:pb-8"
    >
      {/* Top Studio Navbar with iOS Notch Safe-Area Inset & Desktop Top Navigation */}
      <header className="border-b border-white/[0.08] bg-[#0A0D15]/90 backdrop-blur-xl sticky top-0 z-40 px-2.5 sm:px-4 pt-[max(12px,env(safe-area-inset-top,0px))] pb-3 overflow-x-clip">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Brand Identity with Zostel Orange Accent */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-[#f15a24] via-amber-500 to-orange-400 p-0.5 flex items-center justify-center shadow-[0_0_20px_rgba(241,90,36,0.35)] shrink-0">
              <div className="w-full h-full bg-[#07090E] rounded-[10px] flex items-center justify-center">
                <Guitar className="w-4 h-4 sm:w-5 sm:h-5 text-[#f15a24]" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold tracking-tight flex items-center gap-1 sm:gap-2 truncate">
                <span className="text-white">AGSOFT</span>
                <span className="text-[#f15a24] tracking-wider font-black">ACOUSTICS</span>
                <span className="hidden xl:inline-block text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-300 border border-white/[0.08]">
                  STUDIO SUITE
                </span>
              </div>
              <div className="text-[9px] sm:text-[10px] text-slate-400 font-mono flex items-center gap-1 sm:gap-1.5 truncate">
                <span className="hidden sm:inline">0.1¢ SCIENTIFIC</span>
                <span className="hidden sm:inline">•</span>
                <button
                  onClick={() => setIsTuningModalOpen(true)}
                  className="hover:text-[#f15a24] underline decoration-slate-600 transition cursor-pointer truncate"
                >
                  A4 = {referenceA4}Hz
                </button>
              </div>
            </div>
          </div>

          {/* Desktop / Laptop Top Navigation Bar (Instant Discovery of All 5 Studios) */}
          <div className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08]">
            {(
              [
                { id: 'tuner', label: 'Tuner', Icon: Guitar },
                { id: 'songs', label: 'Songs', Icon: Music },
                { id: 'metronome', label: 'Metronome', Icon: Clock },
                { id: 'chords', label: 'Chords', Icon: BookOpen },
                { id: 'rasa', label: 'Rasa', Icon: Waves },
              ] as const
            ).map(({ id, label, Icon }) => {
              const isActive = !activePublisherPage && activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    if (id !== 'tuner') {
                      stopListening();
                      stopToneDrone();
                    }
                    handleSelectTab(id);
                  }}
                  style={isActive ? { color: '#ffffff' } : undefined}
                  className={`px-2.5 lg:px-3 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 transition cursor-pointer ${
                    isActive
                      ? 'bg-[#f15a24] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Header Controls: Global Record, Takes, Theme, Handbook, Install, Tuning */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Global Quick Record Button (Always 1-tap away on every tab) */}
            <button
              data-global-rec="true"
              onClick={() => {
                if (isGlobalRecording) {
                  stopGlobalRecording();
                } else {
                  startGlobalRecording({
                    sourceTab: activeTab,
                    onBeforeStart: () => stopListening(),
                  });
                }
              }}
              style={isGlobalRecording ? { color: '#ffffff' } : undefined}
              className={`px-2 sm:px-2.5 py-1.5 rounded-xl border font-mono font-bold text-xs flex items-center gap-1.5 transition cursor-pointer min-h-[36px] ${
                isGlobalRecording
                  ? 'bg-rose-600 hover:bg-rose-700 border-rose-500 text-white animate-pulse shadow-[0_0_16px_rgba(225,29,72,0.45)]'
                  : 'bg-[#f15a24]/15 hover:bg-[#f15a24]/25 border-[#f15a24]/40 text-[#f15a24] dark:text-[#ff7a45]'
              }`}
              title={isGlobalRecording ? 'Stop & Save Recording' : 'Quick Record Voice / Singing Anywhere'}
            >
              {isGlobalRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-white shrink-0" />
                  <span className="text-[11px] font-black">{formatTakeTimer(globalRecElapsedSec)}</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden xl:inline">REC</span>
                </>
              )}
            </button>

            {/* Saved Recordings Drawer Trigger */}
            <button
              data-global-rec="true"
              onClick={() => setIsTakesDrawerOpen(true)}
              className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-[#f15a24] transition cursor-pointer min-h-[36px] flex items-center gap-1"
              title={`Saved Vocal Recordings (${savedTakes.length})`}
            >
              <FileAudio className="w-4 h-4" />
              {savedTakes.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#f15a24] text-white text-[9px] font-mono font-black flex items-center justify-center shadow-xs">
                  {savedTakes.length}
                </span>
              )}
            </button>

            {/* Theme Toggle: Studio Light vs Stage Dark */}
            <button
              onClick={() => setTheme(theme === 'clean' ? 'dark' : 'clean')}
              className={`p-2 rounded-xl border transition cursor-pointer flex items-center gap-1.5 text-xs font-bold min-h-[36px] ${
                theme === 'clean'
                  ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                  : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'
              }`}
              title={theme === 'clean' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'clean' ? <Sun className="w-4 h-4 text-amber-600" /> : <Moon className="w-4 h-4 text-cyan-400" />}
              <span className="hidden xl:inline">{theme === 'clean' ? 'LIGHT' : 'DARK'}</span>
            </button>

            {/* Musician Guides & Reference Link */}
            <a
              href="/guides"
              onClick={(e) => {
                e.preventDefault();
                handleOpenHandbook();
              }}
              className={`hidden sm:flex px-2.5 py-1.5 rounded-xl border font-medium text-xs items-center gap-1.5 transition cursor-pointer min-h-[36px] ${
                activePublisherPage
                  ? 'bg-[#f15a24]/15 border-[#f15a24]/40 text-[#c23b0a] dark:text-[#ff7a45]'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
              }`}
              title="Musician Guides, Physics & Privacy Policy"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#f15a24]" />
              <span className="hidden lg:inline">Guides</span>
            </a>

            {/* Single, Direct 1-Click Install App Button */}
            {!isInstalled && (
              <button
                onClick={handleTriggerInstall}
                className="p-2 xl:px-2.5 xl:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium text-xs flex items-center gap-1.5 transition cursor-pointer min-h-[36px]"
                title="Add to Home Screen / Install App"
              >
                <Download className="w-3.5 h-3.5 text-[#f15a24]" />
                <span className="hidden xl:inline">Install</span>
              </button>
            )}

            {/* Version / Update Action (Only shown when installed or when an update is ready) */}
            {isInstalled && (
              <button
                onClick={handleManualUpdateCheck}
                className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 transition cursor-pointer min-h-[36px]"
                title={
                  updateInfo?.updateAvailable
                    ? `Update Available: v${updateInfo.latestVersionName}`
                    : `AGSoft Acoustics v${CURRENT_APP_VERSION.versionName}`
                }
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                {updateInfo?.updateAvailable && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#f15a24] rounded-full" />
                )}
              </button>
            )}

            <button
              onClick={() => setIsTuningModalOpen(true)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-[#f15a24] transition cursor-pointer min-h-[36px]"
              title="Change Instrument / Alternate Tuning"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Global Persistent Recording / Saved Notice Bar (Visible across all tabs when active) */}
      {(isGlobalRecording || lastSavedTake || globalRecMicError) && !isSongOpen && (
        <div data-global-rec="true" className="max-w-4xl w-full mx-auto px-4 pt-2 -mb-2 z-30 animate-fadeIn">
          {isGlobalRecording ? (
            <div className="w-full py-2 px-3.5 rounded-2xl bg-gradient-to-r from-rose-500/15 via-orange-500/15 to-rose-500/15 border border-rose-500/40 backdrop-blur-md flex items-center justify-between gap-2 shadow-md">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-mono font-black text-rose-500 dark:text-rose-400 shrink-0">
                    REC {formatTakeTimer(globalRecElapsedSec)}
                  </span>
                  <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate hidden sm:inline">
                    • {globalRecLabel || 'Recording audio'}
                  </span>
                </div>
                <div className="w-16 sm:w-24 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden shrink-0">
                  <div
                    className="h-full bg-rose-500 transition-all duration-75"
                    style={{ width: `${Math.min(100, globalRecRmsLevel * 700)}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={stopGlobalRecording}
                  style={{ color: '#ffffff' }}
                  className="px-2.5 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-mono font-black shadow-xs transition cursor-pointer flex items-center gap-1"
                >
                  <Square className="w-3 h-3 fill-white" />
                  <span>SAVE</span>
                </button>
                <button
                  onClick={discardGlobalRecording}
                  className="p-1.5 rounded-xl bg-white/80 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500 transition cursor-pointer"
                  title="Discard Recording"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : lastSavedTake ? (
            <div className="w-full py-2 px-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 backdrop-blur-md flex items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-2 min-w-0 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300">
                <Check className="w-4 h-4 shrink-0" />
                <span className="truncate">Saved: {lastSavedTake.title} ({formatTakeTimer(lastSavedTake.durationSec)})</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => {
                    clearLastSavedNotice();
                    setIsTakesDrawerOpen(true);
                  }}
                  style={{ color: '#ffffff' }}
                  className="px-2.5 py-1 rounded-xl bg-[#f15a24] hover:bg-[#d94816] text-white text-[11px] font-mono font-black cursor-pointer"
                >
                  Open Takes
                </button>
                <button
                  onClick={clearLastSavedNotice}
                  className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full py-2 px-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-mono text-rose-500">
              {globalRecMicError}
            </div>
          )}
        </div>
      )}

      {/* Global Tanpura Persistent Background Floating Bar (Visible when playing outside Rasa tab) */}
      {globalTanpuraPlaying && activeTab !== 'rasa' && (
        <div className="max-w-4xl w-full mx-auto px-4 pt-2 -mb-2 z-30 animate-fadeIn">
          <div className="w-full py-2 px-3.5 rounded-2xl bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-orange-500/15 border border-[#f15a24]/40 backdrop-blur-md flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f15a24] animate-ping shrink-0"></span>
              <span className="text-xs font-mono font-black text-[#f15a24] dark:text-[#ff7a45] flex items-center gap-1.5 truncate">
                <span>🪕 TANPURA DRONE ACTIVE</span>
                <span className="text-[10px] opacity-80 font-normal hidden sm:inline">(Playing across Metronome, Tuner & Songs)</span>
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleSelectTab('rasa')}
                className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 hover:text-[#f15a24] transition cursor-pointer"
              >
                Open Rasa
              </button>
              <button
                onClick={() => tanpura.stop()}
                className="px-2.5 py-1 rounded-xl bg-[#f15a24] hover:bg-[#d94816] text-white text-[11px] font-mono font-black shadow-xs transition cursor-pointer flex items-center gap-1"
              >
                <span>STOP</span>
                <span>✕</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main App Body Depending on Publisher Route OR Active Tab */}
      <main className={`flex-1 ${activeTab === 'chords' && !activePublisherPage ? 'max-w-6xl' : 'max-w-4xl'} w-full mx-auto px-4 py-4 flex flex-col items-center justify-start`}>
        {activePublisherPage ? (
          <React.Suspense fallback={<ViewLoadingFallback />}>
            <PublisherPages
              page={activePublisherPage}
              onNavigatePage={(p) => navigatePublisherPage(p)}
              onBackToApp={() => handleSelectTab('tuner')}
            />
          </React.Suspense>
        ) : (
          <>
            {/* TAB 1: TUNER VIEW */}
            {activeTab === 'tuner' && (
          <div className="w-full max-w-xl mx-auto flex flex-col items-center justify-between flex-1 space-y-3.5">
            {/* Tuner Engine Mode Selector Strip (Instant Thumb Access for Mobile & iPhone) */}
            <div className="w-full grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] shadow-xs">
              <button
                onClick={() => setTunerMode('studio')}
                style={tunerMode === 'studio' ? { color: '#ffffff' } : undefined}
                className={`py-2.5 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  tunerMode === 'studio'
                    ? 'bg-[#f15a24] text-white shadow-md font-extrabold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">NEEDLE</span>
              </button>
              <button
                onClick={() => setTunerMode('strobe')}
                style={tunerMode === 'strobe' ? { color: '#ffffff' } : undefined}
                className={`py-2.5 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  tunerMode === 'strobe'
                    ? 'bg-[#f15a24] text-white shadow-md font-extrabold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                <Radio className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">0.1¢ STROBE</span>
              </button>
              <button
                onClick={() => setTunerMode('melody')}
                style={tunerMode === 'melody' ? { color: '#ffffff' } : undefined}
                className={`py-2.5 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  tunerMode === 'melody'
                    ? 'bg-[#f15a24] text-white shadow-md font-extrabold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                <Mic className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">HUM NOTES</span>
              </button>
            </div>

            {/* Quick Tuning Selector Strip (Hidden in Hum-to-Notes studio) */}
            {tunerMode !== 'melody' && (
              <div className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] shadow-xs">
                <button
                  onClick={() => setIsTuningModalOpen(true)}
                  className="flex items-center gap-2 text-left cursor-pointer group"
                >
                  <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 font-bold">TUNING:</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#f15a24] transition">
                    {currentTuning.name}
                  </span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAutoMode(!isAutoMode)}
                    className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold font-mono transition flex items-center gap-1.5 cursor-pointer ${
                      isAutoMode
                        ? 'bg-[#f15a24]/15 border-[#f15a24]/40 text-[#f15a24] dark:text-[#ff7a45]'
                        : 'bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{isAutoMode ? 'AUTO DETECT' : 'LOCKED'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Mic Permission Warning */}
            {micError && tunerMode !== 'melody' && (
              <div className="w-full p-3.5 rounded-2xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2.5">
                <Info className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{micError}. Please allow microphone access in your browser to tune!</span>
              </div>
            )}

            {/* HERO PITCH DISPLAY (Active in 0.1¢ Strobe Mode; in Studio Mode, Luthier Blueprint contains its integrated HUD) */}
            {tunerMode === 'strobe' && (
              <div className="w-full py-5 px-6 rounded-3xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] shadow-sm dark:shadow-2xl relative overflow-hidden flex flex-col items-center">
                {/* In-Tune Background Ambient Beam */}
                {isInTune && (
                  <div className="absolute inset-0 bg-emerald-500/10 blur-2xl animate-pulse pointer-events-none" />
                )}

                {/* Status Header Badge */}
                <div className="mb-2">
                  {isInTune ? (
                    <span className="px-3.5 py-1 rounded-full bg-emerald-500 text-black text-xs font-extrabold tracking-widest flex items-center gap-1.5 shadow-md animate-bounce">
                      <CheckCircle2 className="w-3.5 h-3.5" /> IN TUNE
                    </span>
                  ) : isFlat ? (
                    <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-[11px] font-bold font-mono tracking-wider">
                      TUNE UP ▲
                    </span>
                  ) : isSharp ? (
                    <span className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30 text-[11px] font-bold font-mono tracking-wider">
                      TUNE DOWN ▼
                    </span>
                  ) : isListening ? (
                    <span className="text-[11px] font-mono font-semibold tracking-widest text-slate-600 dark:text-slate-400 uppercase flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                      LISTENING FOR PLUCK...
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono font-semibold tracking-widest text-slate-500 dark:text-slate-400 uppercase">
                      MICROPHONE PAUSED
                    </span>
                  )}
                </div>

                {/* Big Giant Note Readout */}
                <div className="flex items-baseline justify-center gap-1 my-1">
                  <span className={`text-6xl sm:text-7xl font-extrabold tracking-tighter transition-all duration-150 ${
                    isInTune 
                      ? 'text-emerald-600 dark:text-emerald-400 drop-shadow-[0_0_25px_rgba(16,185,129,0.5)] scale-105' 
                      : isFlat
                      ? 'text-amber-600 dark:text-amber-300'
                      : isSharp
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-900 dark:text-white'
                  }`}>
                    {isListening && detectedNote ? detectedNote : currentTargetString.note}
                  </span>
                  <span className="text-xl sm:text-2xl font-mono font-bold text-slate-500 dark:text-slate-400">
                    {isListening && detectedOctave !== null ? detectedOctave : currentTargetString.octave}
                  </span>
                </div>

                {/* Deviation in Cents & Frequency */}
                <div className="flex items-center gap-4 text-xs font-mono text-slate-600 dark:text-slate-400 mt-1">
                  <span>
                    FREQ: <strong className="text-slate-900 dark:text-white font-bold">{detectedFreq ? `${detectedFreq.toFixed(1)} Hz` : `${currentTargetString.targetFreq.toFixed(1)} Hz`}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    DEV: <strong className={isInTune ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-800 dark:text-slate-200 font-bold'}>
                      {isListening && detectedFreq ? `${centsOffset > 0 ? '+' : ''}${centsOffset.toFixed(1)}¢` : '0.0¢'}
                    </strong>
                  </span>
                </div>

                {/* High-Precision Deviation Visual Bar */}
                <div className="w-full max-w-md mt-4 flex flex-col items-center">
                  <div className="w-full relative h-3 bg-slate-200 dark:bg-slate-950 rounded-full border border-slate-300 dark:border-white/[0.08] overflow-hidden flex items-center">
                    {/* Center In-Tune Mark */}
                    <div className="absolute left-1/2 -translate-x-1/2 w-1.5 h-full bg-emerald-500 z-10 shadow-[0_0_8px_rgba(16,185,129,0.9)]" />
                    {/* Tolerance Window (+/- 3 cents) */}
                    <div className="absolute left-[47%] w-[6%] h-full bg-emerald-500/25 z-0" />
                    
                    {/* Real-time Needle Dot */}
                    {isListening && detectedFreq && (
                      <div
                        className={`absolute top-0 bottom-0 w-2.5 rounded-full transition-all duration-75 shadow-md ${
                          isInTune ? 'bg-emerald-500' : isFlat ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{
                          left: `calc(${Math.min(97, Math.max(3, 50 + centsOffset))}% - 5px)`
                        }}
                      />
                    )}
                  </div>

                  <div className="w-full flex justify-between text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 mt-1 px-1">
                    <span>-50¢ (FLAT)</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">0¢ PERFECT</span>
                    <span>+50¢ (SHARP)</span>
                  </div>
                </div>

                {/* Strobe Mode String Selector Bar */}
                <div className="w-full flex items-center justify-center gap-1.5 pt-4 mt-3 border-t border-slate-200 dark:border-white/[0.08]">
                  {currentTuning.strings.map((str, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveStringIndex(idx);
                        setIsAutoMode(false);
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-mono font-bold transition ${
                        activeStringIndex === idx
                          ? 'bg-cyan-500 text-black font-extrabold shadow-sm'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10'
                      }`}
                    >
                      {str.note}{str.octave}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* DUAL TUNER ENGINE OR HUM-TO-NOTES MELODY STUDIO */}
            {tunerMode === 'melody' ? (
              <div className="w-full flex-1 flex flex-col">
                <React.Suspense fallback={<ViewLoadingFallback />}>
                  <MelodyStudio referenceA4={referenceA4} />
                </React.Suspense>
              </div>
            ) : (
              <>
                <div className="w-full flex-1 flex flex-col items-center justify-center py-0">
                  {tunerMode === 'studio' ? (
                    <HeadstockTuner
                      strings={currentTuning.strings}
                      activeStringIndex={activeStringIndex}
                      onSelectString={(idx) => {
                        setActiveStringIndex(idx);
                        setIsAutoMode(false);
                      }}
                      frequency={isListening ? detectedFreq : null}
                      cents={centsOffset}
                      clarity={detectedClarity}
                      isAutoMode={isAutoMode}
                      onPlayTone={handlePlayActiveString}
                      theme={theme}
                    />
                  ) : (
                    <StrobeTuner
                      frequency={isListening ? detectedFreq : null}
                      targetFreq={targetFreq}
                      noteName={detectedNote}
                      octave={detectedOctave}
                      cents={centsOffset}
                      clarity={detectedClarity}
                    />
                  )}
                </div>

                {/* Seamless, Non-intrusive Mic Signal Status (Auto-Started on all platforms) */}
                <div className="w-full flex items-center justify-center py-1">
                  {isListening ? (
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">MIC LIVE</span>
                      <span>•</span>
                      <span>INPUT:</span>
                      <div className="w-16 h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#f15a24] transition-all duration-75"
                          style={{ width: `${Math.min(100, rmsVolume * 600)}%` }}
                        />
                      </div>
                      <span>{Math.round(rmsVolume * 100)}%</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                      <span>INITIALIZING MICROPHONE...</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Lazy Loaded Sub-Views with Instant Fallback */}
        <React.Suspense fallback={<ViewLoadingFallback />}>
          {/* TAB 2: SONGS & TABS */}
          {activeTab === 'songs' && (
            <div className="w-full h-[calc(100dvh-13.5rem-var(--admob-banner-height,0px))] min-h-[420px] flex flex-col">
              <SongSearchModal
                isOpen={true}
                isEmbedded={true}
                onClose={() => setActiveTab('tuner')}
                onSongStateChange={setIsSongOpen}
              />
            </div>
          )}

          {/* TAB 3: PRO METRONOME */}
          {activeTab === 'metronome' && (
            <div className="w-full h-[calc(100dvh-13.5rem-var(--admob-banner-height,0px))] min-h-[420px] flex items-center justify-center">
              <MetronomeModal
                isOpen={true}
                isEmbedded={true}
                onClose={() => setActiveTab('tuner')}
              />
            </div>
          )}

          {/* TAB 4: CHORD DICTIONARY */}
          {activeTab === 'chords' && (
            <div className="w-full h-[calc(100dvh-13.5rem-var(--admob-banner-height,0px))] min-h-[420px] md:h-auto md:min-h-0 flex flex-col">
              <ChordLibraryModal
                isOpen={true}
                isEmbedded={true}
                onClose={() => setActiveTab('tuner')}
              />
            </div>
          )}

              {/* TAB 5: RASA (SOUL & MOOD RAAGS) */}
              {activeTab === 'rasa' && (
                <div className="w-full flex-1 flex flex-col">
                  <RasaView onBackToTuner={() => handleSelectTab('tuner')} />
                </div>
              )}
            </React.Suspense>
          </>
        )}
      </main>

      {/* Responsive Web AdSense Banner (Auto-hidden on native app & utility-only screens) */}
      <WebAdBanner />

      {/* Educational Musician Handbook (Visible on / landing page for AdSense & SEO, compact links on utility tabs) */}
      <MusicianGuide
        showEditorialContent={activeTab === 'tuner' && !activePublisherPage}
        onNavigatePage={(p) => navigatePublisherPage(p)}
      />

      {/* Persistent Bottom Glass Dock Navigation (Mobile Only — Desktop uses Top Navbar) */}
      <nav 
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.08] bg-[#0A0D15]/95 backdrop-blur-2xl px-2 sm:px-4 pt-2 pb-[max(10px,env(safe-area-inset-bottom,0px))]"
        style={{
          bottom: 'var(--admob-banner-height, 0px)',
          transition: 'bottom 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1 sm:gap-2">
          {/* 1. Tuner */}
          <button
            onClick={() => handleSelectTab('tuner')}
            className={`flex flex-col items-center justify-center py-1.5 px-1 sm:px-2 rounded-2xl transition cursor-pointer ${
              activeTab === 'tuner'
                ? 'bg-[#f15a24]/15 text-[#f15a24] dark:text-[#ff7a45] border border-[#f15a24]/40 shadow-[0_0_15px_rgba(241,90,36,0.25)]'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
            }`}
          >
            <Guitar className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5" />
            <span className="text-[10px] font-bold tracking-tight">Tuner</span>
          </button>

          {/* 2. Songs & Chords */}
          <button
            onClick={() => {
              stopListening();
              stopToneDrone();
              handleSelectTab('songs');
            }}
            className={`flex flex-col items-center justify-center py-1.5 px-1 sm:px-2 rounded-2xl transition cursor-pointer ${
              activeTab === 'songs'
                ? 'bg-[#f15a24]/15 text-[#f15a24] dark:text-[#ff7a45] border border-[#f15a24]/40 shadow-[0_0_15px_rgba(241,90,36,0.25)]'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
            }`}
          >
            <Music className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5" />
            <span className="text-[10px] font-bold tracking-tight">Songs</span>
          </button>

          {/* 3. Metronome */}
          <button
            onClick={() => {
              stopListening();
              stopToneDrone();
              handleSelectTab('metronome');
            }}
            className={`flex flex-col items-center justify-center py-1.5 px-1 sm:px-2 rounded-2xl transition cursor-pointer ${
              activeTab === 'metronome'
                ? 'bg-[#f15a24]/15 text-[#f15a24] dark:text-[#ff7a45] border border-[#f15a24]/40 shadow-[0_0_15px_rgba(241,90,36,0.25)]'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
            }`}
          >
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5" />
            <span className="text-[10px] font-bold tracking-tight">Metronome</span>
          </button>

          {/* 4. Chords */}
          <button
            onClick={() => {
              stopListening();
              stopToneDrone();
              handleSelectTab('chords');
            }}
            className={`flex flex-col items-center justify-center py-1.5 px-1 sm:px-2 rounded-2xl transition cursor-pointer ${
              activeTab === 'chords'
                ? 'bg-[#f15a24]/15 text-[#f15a24] dark:text-[#ff7a45] border border-[#f15a24]/40 shadow-[0_0_15px_rgba(241,90,36,0.25)]'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
            }`}
          >
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5" />
            <span className="text-[10px] font-bold tracking-tight">Chords</span>
          </button>

          {/* 5. Rasa (Soul & Raag) */}
          <button
            onClick={() => {
              stopListening();
              stopToneDrone();
              handleSelectTab('rasa');
            }}
            className={`flex flex-col items-center justify-center py-1.5 px-1 sm:px-2 rounded-2xl transition cursor-pointer ${
              activeTab === 'rasa'
                ? 'bg-[#f15a24]/15 text-[#f15a24] dark:text-[#ff7a45] border border-[#f15a24]/40 shadow-[0_0_15px_rgba(241,90,36,0.25)]'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
            }`}
          >
            <Waves className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5 text-[#f15a24]" />
            <span className="text-[10px] font-bold tracking-tight text-[#f15a24] dark:text-[#ff7a45]">Rasa</span>
          </button>
        </div>
      </nav>

      {/* Dynamic Modals with Suspense */}
      <React.Suspense fallback={null}>
        {isTuningModalOpen && (
          <TuningModal
            isOpen={isTuningModalOpen}
            onClose={() => setIsTuningModalOpen(false)}
            currentTuning={currentTuning}
            onSelectTuning={handleSelectTuning}
            referenceA4={referenceA4}
            onSetReferenceA4={setReferenceA4}
            onCheckForUpdates={handleManualUpdateCheck}
          />
        )}

        {isInstallModalOpen && (
          <InstallModal
            isOpen={isInstallModalOpen}
            onClose={() => setIsInstallModalOpen(false)}
            canInstallPrompt={canInstall}
            onTriggerInstallPrompt={handleTriggerInstall}
          />
        )}

        {isUpdateModalOpen && (
          <AutoUpdateModal
            isOpen={isUpdateModalOpen}
            onClose={() => {
              setIsUpdateModalOpen(false);
              setIsManualUpdateCheck(false);
            }}
            updateInfo={updateInfo}
            isChecking={isCheckingUpdate}
            isManualCheck={isManualUpdateCheck}
          />
        )}
      </React.Suspense>

      <SavedTakesModal onBeforeStartRecording={() => stopListening()} />
    </div>
  );
};
