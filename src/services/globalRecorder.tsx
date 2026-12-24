import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { deleteHumAudioBlob, getHumAudioBlob, saveHumAudioBlob } from './humStorage';

export interface SavedVoiceTake {
  id: string;
  title: string;
  songTitle?: string;
  songArtist?: string;
  sourceTab?: string;
  createdAt: number;
  durationSec: number;
  mimeType: string;
  savedFilePath?: string;
}

export interface StartRecordingOptions {
  songTitle?: string;
  songArtist?: string;
  sourceTab?: string;
  onBeforeStart?: () => void;
}

interface GlobalRecorderContextValue {
  isRecording: boolean;
  elapsedSec: number;
  rmsLevel: number;
  micError: string | null;
  recordingLabel: string | null;
  savedTakes: SavedVoiceTake[];
  autoSaveToDevice: boolean;
  setAutoSaveToDevice: (enabled: boolean) => void;
  exportNotice: string | null;
  isTakesDrawerOpen: boolean;
  setIsTakesDrawerOpen: (open: boolean) => void;
  lastSavedTake: SavedVoiceTake | null;
  clearLastSavedNotice: () => void;
  activeTakeId: string | null;
  isPlayingTake: boolean;
  playbackTimeSec: number;
  playbackDurationSec: number;
  startRecording: (options?: StartRecordingOptions) => Promise<void>;
  stopRecording: () => void;
  discardRecording: () => void;
  togglePlayTake: (take: SavedVoiceTake) => Promise<void>;
  stopTakePlayback: () => void;
  renameTake: (id: string, title: string) => void;
  deleteTake: (id: string) => Promise<void>;
  downloadTake: (take: SavedVoiceTake) => Promise<void>;
}

const TAKES_STORAGE_KEY = 'agsoft_voice_takes_v1';
const AUTO_SAVE_KEY = 'agsoft_auto_save_takes_v1';
const MAX_RECORDING_SEC = 900; // 15 minutes max safety cap for full songs

const GlobalRecorderContext = createContext<GlobalRecorderContextValue | null>(null);

export function formatTakeTimer(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function getFileExtensionForMime(mimeType: string): string {
  const lower = (mimeType || '').toLowerCase();
  if (lower.includes('mp4') || lower.includes('m4a') || lower.includes('aac')) return 'm4a';
  if (lower.includes('ogg')) return 'ogg';
  if (lower.includes('wav')) return 'wav';
  return 'webm';
}

function pickBestAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {}
  }
  return '';
}

function computeRms(buf: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buf.length; i++) {
    sum += buf[i] * buf[i];
  }
  return Math.sqrt(sum / buf.length);
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read audio blob'));
    reader.readAsDataURL(blob);
  });
}

function buildSafeFileName(title: string, mimeType: string, uniqueSuffix?: string): string {
  const ext = getFileExtensionForMime(mimeType);
  const cleaned = (title || 'agsoft-recording')
    .replace(/[^a-z0-9-_ ]/gi, '')
    .trim()
    .replace(/\s+/g, ' ');
  const base = cleaned || 'agsoft-recording';
  return uniqueSuffix ? `${base}-${uniqueSuffix}.${ext}` : `${base}.${ext}`;
}

async function saveTakeBlobToDevice(
  blob: Blob,
  title: string,
  mimeType: string,
  uniqueSuffix?: string
): Promise<string | null> {
  const fileName = buildSafeFileName(title, blob.type || mimeType, uniqueSuffix);

  if (Capacitor.isNativePlatform()) {
    try {
      const base64Data = await blobToBase64(blob);
      const folderPath = `AGSoft Acoustics/${fileName}`;
      await Filesystem.writeFile({
        path: folderPath,
        data: base64Data,
        directory: Directory.Documents,
        recursive: true,
      });
      return `Documents/${folderPath}`;
    } catch {
      try {
        const base64Data = await blobToBase64(blob);
        await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Data,
          recursive: true,
        });
        return `App Data/${fileName}`;
      } catch (err) {
        console.warn('Native filesystem save failed:', err);
        return null;
      }
    }
  }

  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return fileName;
  } catch (err) {
    console.warn('Browser download failed:', err);
    return null;
  }
}

export const GlobalRecorderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [rmsLevel, setRmsLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [recordingLabel, setRecordingLabel] = useState<string | null>(null);

  const [savedTakes, setSavedTakes] = useState<SavedVoiceTake[]>(() => {
    try {
      const raw = localStorage.getItem(TAKES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [autoSaveToDevice, setAutoSaveToDeviceState] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(AUTO_SAVE_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });
  const autoSaveRef = useRef<boolean>(autoSaveToDevice);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const exportNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showExportNotice = useCallback((message: string) => {
    setExportNotice(message);
    if (exportNoticeTimerRef.current) clearTimeout(exportNoticeTimerRef.current);
    exportNoticeTimerRef.current = setTimeout(() => setExportNotice(null), 4500);
  }, []);

  const setAutoSaveToDevice = useCallback((enabled: boolean) => {
    setAutoSaveToDeviceState(enabled);
    autoSaveRef.current = enabled;
    try {
      localStorage.setItem(AUTO_SAVE_KEY, String(enabled));
    } catch {}
  }, []);

  const [isTakesDrawerOpen, setIsTakesDrawerOpen] = useState(false);
  const [lastSavedTake, setLastSavedTake] = useState<SavedVoiceTake | null>(null);

  // Playback state
  const [activeTakeId, setActiveTakeId] = useState<string | null>(null);
  const [isPlayingTake, setIsPlayingTake] = useState(false);
  const [playbackTimeSec, setPlaybackTimeSec] = useState(0);
  const [playbackDurationSec, setPlaybackDurationSec] = useState(0);

  // Mutable refs for active recording session
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const meterBufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const shouldSaveOnStopRef = useRef<boolean>(true);
  const pendingMetaRef = useRef<Omit<SavedVoiceTake, 'id' | 'createdAt' | 'durationSec' | 'mimeType'>>({
    title: 'Vocal Take',
  });
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Playback refs
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const playbackUrlRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TAKES_STORAGE_KEY, JSON.stringify(savedTakes));
    } catch {}
  }, [savedTakes]);

  const stopTakePlayback = useCallback(() => {
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.currentTime = 0;
      } catch {}
      audioElRef.current = null;
    }
    if (playbackUrlRef.current) {
      URL.revokeObjectURL(playbackUrlRef.current);
      playbackUrlRef.current = null;
    }
    setIsPlayingTake(false);
    setActiveTakeId(null);
    setPlaybackTimeSec(0);
    setPlaybackDurationSec(0);
  }, []);

  const releaseRecorderResources = useCallback(() => {
    if (meterRafRef.current) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    meterBufferRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      shouldSaveOnStopRef.current = false;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }
      releaseRecorderResources();
      stopTakePlayback();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, [releaseRecorderResources, stopTakePlayback]);

  const finalizeRecording = useCallback(
    (save: boolean) => {
      shouldSaveOnStopRef.current = save;
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          releaseRecorderResources();
        }
      } else {
        releaseRecorderResources();
      }
      setIsRecording(false);
      setRmsLevel(0);
      setRecordingLabel(null);
    },
    [releaseRecorderResources]
  );

  const stopRecording = useCallback(() => {
    finalizeRecording(true);
  }, [finalizeRecording]);

  const discardRecording = useCallback(() => {
    finalizeRecording(false);
  }, [finalizeRecording]);

  const startRecording = useCallback(
    async (options?: StartRecordingOptions) => {
      if (isRecording) return;

      stopTakePlayback();
      setMicError(null);
      setLastSavedTake(null);
      options?.onBeforeStart?.();

      const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const songTitle = options?.songTitle?.trim();
      const baseTitle = songTitle ? `${songTitle} • Vocal Take` : `Vocal Take • ${timeLabel}`;
      pendingMetaRef.current = {
        title: baseTitle,
        songTitle: songTitle || undefined,
        songArtist: options?.songArtist?.trim() || undefined,
        sourceTab: options?.sourceTab,
      };
      setRecordingLabel(songTitle || 'Quick Recording');

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setMicError('Microphone recording is not supported in this browser.');
        return;
      }
      if (typeof MediaRecorder === 'undefined') {
        setMicError('Audio recorder is not available on this device.');
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
            },
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        }

        micStreamRef.current = stream;

        // Visual RMS meter using temporary AudioContext
        try {
          const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 1024;
          source.connect(analyser);
          analyserRef.current = analyser;
          meterBufferRef.current = new Float32Array(analyser.fftSize) as Float32Array<ArrayBuffer>;
        } catch {
          analyserRef.current = null;
        }

        const chosenMime = pickBestAudioMimeType();
        const recorder = chosenMime
          ? new MediaRecorder(stream, { mimeType: chosenMime })
          : new MediaRecorder(stream);

        chunksRef.current = [];
        shouldSaveOnStopRef.current = true;
        startTimeRef.current = performance.now();
        setElapsedSec(0);

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          const save = shouldSaveOnStopRef.current;
          const chunks = chunksRef.current;
          const actualMime = recorder.mimeType || chosenMime || 'audio/webm';
          const durationSec = Math.max(1, Math.round((performance.now() - startTimeRef.current) / 1000));

          releaseRecorderResources();
          mediaRecorderRef.current = null;
          chunksRef.current = [];

          if (!save || chunks.length === 0) return;

          const blob = new Blob(chunks, { type: actualMime });
          if (blob.size === 0) return;

          const newId = `take-${Date.now()}`;
          await saveHumAudioBlob(newId, blob);

          let savedFilePath: string | undefined;
          if (autoSaveRef.current) {
            const suffix = String(Date.now()).slice(-4);
            const path = await saveTakeBlobToDevice(blob, pendingMetaRef.current.title, actualMime, suffix);
            if (path) {
              savedFilePath = path;
              showExportNotice(
                Capacitor.isNativePlatform()
                  ? `Saved to ${path}`
                  : `Downloaded ${path}`
              );
            }
          }

          const savedTake: SavedVoiceTake = {
            id: newId,
            title: pendingMetaRef.current.title,
            songTitle: pendingMetaRef.current.songTitle,
            songArtist: pendingMetaRef.current.songArtist,
            sourceTab: pendingMetaRef.current.sourceTab,
            createdAt: Date.now(),
            durationSec,
            mimeType: actualMime,
            savedFilePath,
          };

          setSavedTakes((prev) => [savedTake, ...prev].slice(0, 50));
          setLastSavedTake(savedTake);
          if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
          noticeTimerRef.current = setTimeout(() => {
            setLastSavedTake(null);
          }, 5000);
        };

        recorder.start(250);
        mediaRecorderRef.current = recorder;
        setIsRecording(true);

        timerIntervalRef.current = setInterval(() => {
          const secs = Math.floor((performance.now() - startTimeRef.current) / 1000);
          setElapsedSec(secs);
          if (secs >= MAX_RECORDING_SEC) {
            finalizeRecording(true);
          }
        }, 250);

        const tickMeter = () => {
          if (!analyserRef.current || !meterBufferRef.current) return;
          analyserRef.current.getFloatTimeDomainData(meterBufferRef.current);
          setRmsLevel(computeRms(meterBufferRef.current));
          meterRafRef.current = requestAnimationFrame(tickMeter);
        };
        if (analyserRef.current) {
          meterRafRef.current = requestAnimationFrame(tickMeter);
        }
      } catch (err) {
        releaseRecorderResources();
        setIsRecording(false);
        setRecordingLabel(null);
        const message = err instanceof Error ? err.message : 'Microphone permission denied';
        setMicError(message);
      }
    },
    [finalizeRecording, isRecording, releaseRecorderResources, stopTakePlayback]
  );

  const togglePlayTake = useCallback(
    async (take: SavedVoiceTake) => {
      if (activeTakeId === take.id && audioElRef.current) {
        if (isPlayingTake) {
          audioElRef.current.pause();
          setIsPlayingTake(false);
        } else {
          await audioElRef.current.play().catch(() => {});
          setIsPlayingTake(true);
        }
        return;
      }

      stopTakePlayback();
      const blob = await getHumAudioBlob(take.id);
      if (!blob) {
        setMicError('Audio file could not be loaded from device storage.');
        return;
      }

      const url = URL.createObjectURL(blob);
      playbackUrlRef.current = url;
      const audio = new Audio(url);
      audioElRef.current = audio;
      setActiveTakeId(take.id);
      setPlaybackDurationSec(take.durationSec || 0);

      audio.ontimeupdate = () => {
        setPlaybackTimeSec(audio.currentTime || 0);
        if (audio.duration && Number.isFinite(audio.duration)) {
          setPlaybackDurationSec(audio.duration);
        }
      };
      audio.onended = () => {
        setIsPlayingTake(false);
        setPlaybackTimeSec(0);
      };

      try {
        await audio.play();
        setIsPlayingTake(true);
      } catch {
        setIsPlayingTake(false);
      }
    },
    [activeTakeId, isPlayingTake, stopTakePlayback]
  );

  const renameTake = useCallback((id: string, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setSavedTakes((prev) => prev.map((t) => (t.id === id ? { ...t, title: clean } : t)));
  }, []);

  const deleteTake = useCallback(
    async (id: string) => {
      if (activeTakeId === id) {
        stopTakePlayback();
      }
      await deleteHumAudioBlob(id);
      setSavedTakes((prev) => prev.filter((t) => t.id !== id));
    },
    [activeTakeId, stopTakePlayback]
  );

  const downloadTake = useCallback(async (take: SavedVoiceTake) => {
    const blob = await getHumAudioBlob(take.id);
    if (!blob) return;
    const savedPath = await saveTakeBlobToDevice(blob, take.title, blob.type || take.mimeType);
    if (savedPath) {
      showExportNotice(
        Capacitor.isNativePlatform()
          ? `Saved to ${savedPath}`
          : `Downloaded ${savedPath}`
      );
    } else {
      setMicError('Could not save recording to phone storage.');
    }
  }, [showExportNotice]);

  return (
    <GlobalRecorderContext.Provider
      value={{
        isRecording,
        elapsedSec,
        rmsLevel,
        micError,
        recordingLabel,
        savedTakes,
        autoSaveToDevice,
        setAutoSaveToDevice,
        exportNotice,
        isTakesDrawerOpen,
        setIsTakesDrawerOpen,
        lastSavedTake,
        clearLastSavedNotice: () => setLastSavedTake(null),
        activeTakeId,
        isPlayingTake,
        playbackTimeSec,
        playbackDurationSec,
        startRecording,
        stopRecording,
        discardRecording,
        togglePlayTake,
        stopTakePlayback,
        renameTake,
        deleteTake,
        downloadTake,
      }}
    >
      {children}
    </GlobalRecorderContext.Provider>
  );
};

export function useGlobalRecorder(): GlobalRecorderContextValue {
  const ctx = useContext(GlobalRecorderContext);
  if (!ctx) {
    throw new Error('useGlobalRecorder must be used inside GlobalRecorderProvider');
  }
  return ctx;
}
