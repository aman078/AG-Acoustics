/**
 * Authentic Acoustic Tanpura Engine
 * Powered by high-fidelity acoustic concert Miraj Tanpura recordings with
 * Dual-Voice Ping-Pong Overlap Crossfade architecture.
 *
 * Eliminates all loop seams, pops, and MP3 padding gaps, keeping the deep
 * Kharaj gourd resonance continuously vibrating beneath incoming plucks
 * matching Tanpura Droid.
 */

import { Capacitor, registerPlugin } from '@capacitor/core';
import { getSharedAudioContext } from './audioContext';

interface TanpuraMediaPluginInterface {
  start(options: { key: string; tuning: string; ragaName?: string; volume: number }): Promise<void>;
  pause(): Promise<void>;
  resume(options?: { key?: string; tuning?: string; ragaName?: string; volume?: number }): Promise<void>;
  updateConfig(options: { key?: string; tuning?: string; ragaName?: string; volume?: number }): Promise<void>;
  stop(): Promise<void>;
  addListener(
    eventName: 'tanpuraStateChanged',
    listenerFunc: (data: { isPlaying: boolean; isPaused: boolean; rootKey: string }) => void
  ): Promise<{ remove: () => void }>;
}

const TanpuraMedia = registerPlugin<TanpuraMediaPluginInterface>('TanpuraMedia');

const CHROMATIC_KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export interface TanpuraConfig {
  rootKey: string; // e.g. 'C', 'C#', 'D', 'E', 'G', 'A'
  firstString: 'Pa' | 'Ma' | 'Ni'; // Tuning for the 1st string
  volume: number; // 0.0 to 1.0
  pluckIntervalMs: number; // Duration between string pulses
  ragaName?: string;
}

const KEY_TO_FILE: Record<string, string> = {
  'C': 'C.mp3',
  'C#': 'CSharp.mp3',
  'Db': 'CSharp.mp3',
  'D': 'D.mp3',
  'D#': 'DSharp.mp3',
  'Eb': 'DSharp.mp3',
  'E': 'E.mp3',
  'F': 'F.mp3',
  'F#': 'FSharp.mp3',
  'Gb': 'FSharp.mp3',
  'G': 'G.mp3',
  'G#': 'GSharp.mp3',
  'Ab': 'GSharp.mp3',
  'A': 'A.mp3',
  'A#': 'Bb.mp3',
  'Bb': 'Bb.mp3',
  'B': 'B.mp3'
};

interface ActiveVoice {
  source: AudioBufferSourceNode;
  gain: GainNode;
  stopTimer: any;
}

class TanpuraEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private pulseTimer: any = null;
  private pingPongTimer: any = null;
  private currentStringStep: number = 0;
  private masterGain: GainNode | null = null;

  // Dual-voice ping-pong overlap
  private activeVoices: Set<ActiveVoice> = new Set();
  private bufferCache: Map<string, AudioBuffer> = new Map();
  private isVoiceAPlaying: boolean = true;
  private readonly overlapSeconds: number = 2.4; // 2.4s seamless acoustic crossfade window

  // HTMLAudioElement ping-pong fallback for environments without AudioBuffer
  private htmlVoiceA: HTMLAudioElement | null = null;
  private htmlVoiceB: HTMLAudioElement | null = null;
  private htmlPingPongTimer: any = null;

  // Web MediaSession & Keep-Alive audio stream for browser lock-screen controls
  private keepAliveAudio: HTMLAudioElement | null = null;
  private keepAliveUrl: string | null = null;
  private mediaSessionSetupDone: boolean = false;
  private nativeListenerRegistered: boolean = false;
  private isPaused: boolean = false;

  private config: TanpuraConfig = {
    rootKey: 'C',
    firstString: 'Pa',
    volume: 0.8,
    pluckIntervalMs: 1300
  };

  private listeners: Set<(step: number, isPlaying: boolean) => void> = new Set();
  private keyListeners: Set<(rootKey: string) => void> = new Set();

  constructor() {
    this.initNativeListener();
  }

  private isNativeAndroid(): boolean {
    try {
      return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
    } catch {
      return false;
    }
  }

  private initNativeListener() {
    if (this.nativeListenerRegistered || !this.isNativeAndroid()) return;
    this.nativeListenerRegistered = true;

    try {
      TanpuraMedia.addListener('tanpuraStateChanged', (data) => {
        const prevKey = this.config.rootKey;
        if (data.rootKey) {
          this.config.rootKey = data.rootKey;
        }
        this.isPlaying = !!data.isPlaying;
        this.isPaused = !!data.isPaused;

        if (this.isPlaying) {
          this.startCyclePulse();
        } else {
          if (this.pulseTimer) {
            clearTimeout(this.pulseTimer);
            this.pulseTimer = null;
          }
          if (!this.isPaused) {
            this.currentStringStep = 0;
          }
        }

        if (data.rootKey && data.rootKey !== prevKey) {
          this.keyListeners.forEach((fn) => fn(data.rootKey));
        }
        this.notify();
      }).catch(() => {});
    } catch {}
  }

  public subscribe(fn: (step: number, isPlaying: boolean) => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public subscribeKey(fn: (rootKey: string) => void) {
    this.keyListeners.add(fn);
    return () => this.keyListeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.currentStringStep, this.isPlaying));
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  public getCurrentConfig(): TanpuraConfig {
    return { ...this.config };
  }

  private initAudioContext() {
    this.ctx = getSharedAudioContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.masterGain && this.ctx) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.config.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
  }

  /**
   * Generates a 1-second silent PCM WAV Blob URL so mobile web browsers
   * activate OS MediaSession lock-screen & notification bar playback controls.
   */
  private getSilentKeepAliveUrl(): string {
    if (this.keepAliveUrl) return this.keepAliveUrl;

    const sampleRate = 8000;
    const numSamples = 8000;
    const buffer = new ArrayBuffer(44 + numSamples);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + numSamples, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true); // 8-bit unsigned
    writeString(36, 'data');
    view.setUint32(40, numSamples, true);

    // 0x80 = exact silence for unsigned 8-bit PCM
    const dataBytes = new Uint8Array(buffer, 44, numSamples);
    dataBytes.fill(0x80);

    const blob = new Blob([buffer], { type: 'audio/wav' });
    this.keepAliveUrl = URL.createObjectURL(blob);
    return this.keepAliveUrl;
  }

  private startWebMediaSessionKeepAlive() {
    if (typeof window === 'undefined' || this.isNativeAndroid()) return;

    try {
      if (!this.keepAliveAudio) {
        this.keepAliveAudio = new Audio(this.getSilentKeepAliveUrl());
        this.keepAliveAudio.loop = true;
        this.keepAliveAudio.volume = 0.01;
        this.keepAliveAudio.setAttribute('playsinline', 'true');
      }
      this.keepAliveAudio.play().catch(() => {});
    } catch {}

    this.updateWebMediaSessionMetadata('playing');
  }

  private pauseWebMediaSessionKeepAlive() {
    if (this.keepAliveAudio) {
      try {
        this.keepAliveAudio.pause();
      } catch {}
    }
    this.updateWebMediaSessionMetadata('paused');
  }

  private stopWebMediaSessionKeepAlive() {
    if (this.keepAliveAudio) {
      try {
        this.keepAliveAudio.pause();
        this.keepAliveAudio.currentTime = 0;
      } catch {}
    }
    this.updateWebMediaSessionMetadata('none');
  }

  private updateWebMediaSessionMetadata(playbackState: 'playing' | 'paused' | 'none') {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || this.isNativeAndroid()) return;

    try {
      const ms = navigator.mediaSession;
      if (playbackState === 'none') {
        ms.playbackState = 'none';
        return;
      }

      if (typeof MediaMetadata !== 'undefined') {
        const subtitle = this.config.ragaName
          ? `${this.config.ragaName} • ${this.config.firstString} Tuning`
          : `Concert Miraj • ${this.config.firstString} Tuning`;

        ms.metadata = new MediaMetadata({
          title: `Tanpura Drone • Key ${this.config.rootKey} (Sa)`,
          artist: `AGSoft Acoustics • ${subtitle}`,
          album: 'Riyaaz Acoustic Suite',
          artwork: [
            { src: './icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: './icon-512.png', sizes: '512x512', type: 'image/png' }
          ]
        });
      }

      ms.playbackState = playbackState;

      if (!this.mediaSessionSetupDone) {
        this.mediaSessionSetupDone = true;
        const safeSetHandler = (action: MediaSessionAction, handler: () => void) => {
          try {
            ms.setActionHandler(action, handler);
          } catch {}
        };

        safeSetHandler('play', () => this.resume());
        safeSetHandler('pause', () => this.pause());
        safeSetHandler('stop', () => this.stop());
        safeSetHandler('previoustrack', () => this.stepKey(-1));
        safeSetHandler('nexttrack', () => this.stepKey(1));
      }
    } catch {}
  }

  public stepKey(delta: number) {
    const idx = CHROMATIC_KEYS.indexOf(this.config.rootKey);
    const currentIdx = idx >= 0 ? idx : 0;
    const nextIdx = (currentIdx + delta + CHROMATIC_KEYS.length) % CHROMATIC_KEYS.length;
    const nextKey = CHROMATIC_KEYS[nextIdx];

    this.setConfig({ rootKey: nextKey });
    this.keyListeners.forEach((fn) => fn(nextKey));
  }

  public setConfig(newConfig: Partial<TanpuraConfig>) {
    const oldKey = this.config.rootKey;
    const oldTuning = this.config.firstString;
    const oldRaga = this.config.ragaName;
    const oldVol = this.config.volume;

    this.config = { ...this.config, ...newConfig };

    // Update volume on running Web Audio
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.config.volume, this.ctx.currentTime, 0.05);
    }
    if (this.htmlVoiceA) this.htmlVoiceA.volume = Math.max(0, Math.min(1, this.config.volume));
    if (this.htmlVoiceB) this.htmlVoiceB.volume = Math.max(0, Math.min(1, this.config.volume));

    if (this.isNativeAndroid()) {
      const changed =
        this.config.rootKey !== oldKey ||
        this.config.firstString !== oldTuning ||
        this.config.ragaName !== oldRaga ||
        this.config.volume !== oldVol;
      if ((this.isPlaying || this.isPaused) && changed) {
        TanpuraMedia.updateConfig({
          key: this.config.rootKey,
          tuning: this.config.firstString,
          ragaName: this.config.ragaName || '',
          volume: this.config.volume
        }).catch(() => {});
      }
      return;
    }

    // If root key changed while playing on Web, smoothly crossfade to the new pitch
    if (newConfig.rootKey && newConfig.rootKey !== oldKey && this.isPlaying) {
      this.switchAcousticKey(newConfig.rootKey);
    }

    if (this.isPlaying || this.isPaused) {
      this.updateWebMediaSessionMetadata(this.isPlaying ? 'playing' : 'paused');
    }
  }

  public start(rootKey?: string) {
    if (rootKey) {
      this.config.rootKey = rootKey;
    }
    this.isPlaying = true;
    this.isPaused = false;
    this.currentStringStep = 0;

    if (this.isNativeAndroid()) {
      this.stopAllVoices();
      TanpuraMedia.start({
        key: this.config.rootKey,
        tuning: this.config.firstString,
        ragaName: this.config.ragaName || '',
        volume: this.config.volume
      }).catch(() => {
        // Fallback to Web Audio if native service fails
        this.initAudioContext();
        this.startDualVoicePingPong(this.config.rootKey);
      });
    } else {
      this.initAudioContext();
      this.startDualVoicePingPong(this.config.rootKey);
      this.startWebMediaSessionKeepAlive();
    }

    // Start visual string indicator sync
    this.startCyclePulse();
    this.notify();
  }

  public pause() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    this.isPaused = true;

    if (this.pulseTimer) {
      clearTimeout(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (this.pingPongTimer) {
      clearTimeout(this.pingPongTimer);
      this.pingPongTimer = null;
    }
    if (this.htmlPingPongTimer) {
      clearTimeout(this.htmlPingPongTimer);
      this.htmlPingPongTimer = null;
    }

    if (this.isNativeAndroid()) {
      TanpuraMedia.pause().catch(() => {});
    } else {
      this.stopAllVoices();
      this.pauseWebMediaSessionKeepAlive();
    }

    this.notify();
  }

  public resume() {
    if (this.isPlaying) return;
    if (this.isNativeAndroid()) {
      this.isPlaying = true;
      this.isPaused = false;
      TanpuraMedia.resume({
        key: this.config.rootKey,
        tuning: this.config.firstString,
        ragaName: this.config.ragaName || '',
        volume: this.config.volume
      }).catch(() => this.start());
      this.startCyclePulse();
      this.notify();
    } else {
      this.start(this.config.rootKey);
    }
  }

  public stop() {
    this.isPlaying = false;
    this.isPaused = false;
    if (this.pulseTimer) {
      clearTimeout(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (this.pingPongTimer) {
      clearTimeout(this.pingPongTimer);
      this.pingPongTimer = null;
    }
    if (this.htmlPingPongTimer) {
      clearTimeout(this.htmlPingPongTimer);
      this.htmlPingPongTimer = null;
    }

    if (this.isNativeAndroid()) {
      TanpuraMedia.stop().catch(() => {});
    }

    this.stopAllVoices();
    this.stopWebMediaSessionKeepAlive();
    this.currentStringStep = 0;
    this.notify();
  }

  public toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
  }

  private startCyclePulse() {
    if (this.pulseTimer) clearTimeout(this.pulseTimer);
    const scheduleNext = () => {
      if (!this.isPlaying) return;
      this.pulseTimer = setTimeout(() => {
        this.currentStringStep = (this.currentStringStep + 1) % 4;
        this.notify();
        scheduleNext();
      }, this.config.pluckIntervalMs);
    };
    scheduleNext();
  }

  /**
   * Dual-Voice Ping-Pong Audio Loop Execution
   * Alternates Voice A and Voice B with a 2.4s overlap window.
   */
  private async startDualVoicePingPong(key: string) {
    this.stopAllVoices();

    const fileName = KEY_TO_FILE[key] || 'C.mp3';
    const audioUrl = `./audio/tanpura/${fileName}`;

    try {
      const buffer = await this.fetchAndDecodeBuffer(key, audioUrl);
      if (!buffer || !this.isPlaying) return;

      this.schedulePingPongBufferVoice(buffer);
    } catch {
      // Graceful fallback to HTML5 Audio ping-pong crossfade
      this.startHtmlPingPong(audioUrl);
    }
  }

  private async fetchAndDecodeBuffer(key: string, url: string): Promise<AudioBuffer | null> {
    if (this.bufferCache.has(key)) {
      return this.bufferCache.get(key)!;
    }

    this.initAudioContext();
    if (!this.ctx) return null;

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const arrayBuffer = await response.arrayBuffer();
      const decodedBuffer = await this.ctx.decodeAudioData(arrayBuffer);
      this.bufferCache.set(key, decodedBuffer);
      return decodedBuffer;
    } catch {
      return null;
    }
  }

  /**
   * Schedules an overlapping buffer voice.
   * Starts a voice, and before it finishes, schedules the next voice so that
   * the Kharaj tail naturally sustains under the new cycle.
   */
  private schedulePingPongBufferVoice(buffer: AudioBuffer) {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const duration = buffer.duration;
    // Overlap duration ensures previous bass tail rings out under new pluck
    const overlap = Math.min(this.overlapSeconds, duration * 0.15);
    const cycleIntervalMs = Math.max(1000, (duration - overlap) * 1000);

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = false; // Never use abrupt hard loop

    const voiceGain = this.ctx.createGain();
    // Smooth fade in over 80ms to prevent click
    voiceGain.gain.setValueAtTime(0.001, now);
    voiceGain.gain.linearRampToValueAtTime(1.0, now + 0.08);

    // Fade out tail over overlap period at the end
    const fadeOutStart = now + duration - overlap;
    voiceGain.gain.setValueAtTime(1.0, fadeOutStart);
    voiceGain.gain.linearRampToValueAtTime(0.0001, now + duration);

    source.connect(voiceGain);
    voiceGain.connect(this.masterGain);
    source.start(now);

    const activeVoice: ActiveVoice = {
      source,
      gain: voiceGain,
      stopTimer: setTimeout(() => {
        try {
          source.stop();
          source.disconnect();
          voiceGain.disconnect();
        } catch {}
        this.activeVoices.delete(activeVoice);
      }, duration * 1000 + 200)
    };

    this.activeVoices.add(activeVoice);

    // Schedule the next overlapping voice exactly (duration - overlap) later
    this.pingPongTimer = setTimeout(() => {
      if (this.isPlaying) {
        this.schedulePingPongBufferVoice(buffer);
      }
    }, cycleIntervalMs);
  }

  /**
   * HTML5 Audio Dual-Voice ping-pong fallback
   */
  private startHtmlPingPong(url: string) {
    this.htmlVoiceA = new Audio(url);
    this.htmlVoiceB = new Audio(url);
    this.htmlVoiceA.volume = Math.max(0, Math.min(1, this.config.volume));
    this.htmlVoiceB.volume = 0;

    this.htmlVoiceA.play().catch(() => {});
    this.isVoiceAPlaying = true;

    const cycleMs = 18600; // ~18.6s cycle before crossfading
    const triggerHtmlPingPong = () => {
      if (!this.isPlaying) return;

      this.htmlPingPongTimer = setTimeout(() => {
        if (!this.isPlaying) return;

        const incoming = this.isVoiceAPlaying ? this.htmlVoiceB : this.htmlVoiceA;
        const outgoing = this.isVoiceAPlaying ? this.htmlVoiceA : this.htmlVoiceB;

        if (incoming && outgoing) {
          incoming.currentTime = 0;
          incoming.volume = 0;
          incoming.play().catch(() => {});

          // Crossfade over 2000ms
          const steps = 10;
          let currentStep = 0;
          const targetVol = this.config.volume;
          const fadeTimer = setInterval(() => {
            currentStep++;
            const ratio = currentStep / steps;
            incoming.volume = Math.min(1, targetVol * ratio);
            outgoing.volume = Math.max(0, targetVol * (1 - ratio));

            if (currentStep >= steps) {
              clearInterval(fadeTimer);
              outgoing.pause();
            }
          }, 200);
        }

        this.isVoiceAPlaying = !this.isVoiceAPlaying;
        triggerHtmlPingPong();
      }, cycleMs);
    };

    triggerHtmlPingPong();
  }

  private switchAcousticKey(newKey: string) {
    // Smooth crossfade out old voices over 350ms
    if (this.ctx) {
      const now = this.ctx.currentTime;
      this.activeVoices.forEach((v) => {
        try {
          v.gain.gain.setValueAtTime(v.gain.gain.value, now);
          v.gain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
          setTimeout(() => {
            try {
              v.source.stop();
              v.source.disconnect();
              v.gain.disconnect();
            } catch {}
          }, 360);
        } catch {}
      });
      this.activeVoices.clear();
    }

    if (this.pingPongTimer) {
      clearTimeout(this.pingPongTimer);
      this.pingPongTimer = null;
    }
    if (this.htmlPingPongTimer) {
      clearTimeout(this.htmlPingPongTimer);
      this.htmlPingPongTimer = null;
    }

    // Immediately start dual-voice ping-pong in the new root key
    this.startDualVoicePingPong(newKey);
  }

  private stopAllVoices() {
    this.activeVoices.forEach((v) => {
      try {
        clearTimeout(v.stopTimer);
        v.source.stop();
        v.source.disconnect();
        v.gain.disconnect();
      } catch {}
    });
    this.activeVoices.clear();

    if (this.htmlVoiceA) {
      try {
        this.htmlVoiceA.pause();
        this.htmlVoiceA.currentTime = 0;
      } catch {}
      this.htmlVoiceA = null;
    }
    if (this.htmlVoiceB) {
      try {
        this.htmlVoiceB.pause();
        this.htmlVoiceB.currentTime = 0;
      } catch {}
      this.htmlVoiceB = null;
    }
  }

  /**
   * Play the 3-Note Magic Riff (Pakad) using warm acoustic guitar string pluck
   */
  public playMagicRiff(frequencies: number[], durations: number[]) {
    this.initAudioContext();
    if (!this.ctx || !this.masterGain) return;

    let timeOffset = 0;
    frequencies.forEach((freq, idx) => {
      const dur = durations[idx] || 0.5;
      setTimeout(() => {
        if (!this.ctx || !this.masterGain) return;
        const now = this.ctx.currentTime;
        const noteGain = this.ctx.createGain();
        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.linearRampToValueAtTime(0.7, now + 0.02);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 1.6);

        // Acoustic guitar string harmonics
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2800, now);
        filter.frequency.exponentialRampToValueAtTime(500, now + dur * 1.6);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + dur * 1.6);
      }, timeOffset * 1000);
      timeOffset += dur;
    });
  }
}

export const tanpura = new TanpuraEngine();
