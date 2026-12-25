/**
 * Indian Classical Taal Definitions & High-Presence Acoustic Tabla Sound Engine
 * Provides authentic rhythmic cycles (Matras, Vibhags, Bols, Sam, Tali, Khali)
 * and physical leather-skin synthesis with punchy mobile/laptop speaker saturation.
 */

export type BolType = 'dha' | 'dhin' | 'tin' | 'ta' | 'ge' | 'ke' | 'na';

export interface TaalMatra {
  index: number;       // 1-based matra number (1..N)
  bol: string;         // 'Dha', 'Dhin', 'Tin', 'Ta', etc.
  type: BolType;
  mark: 'sam' | 'tali' | 'khali' | 'none'; // 'sam' (X), 'tali' (2, 3), 'khali' (0)
  vibhagIndex: number; // which division it belongs to
}

export interface TaalPreset {
  id: string;
  name: string;
  hindiName: string;
  totalMatras: number;
  description: string;
  structure: string; // e.g. "4+4+4+4"
  defaultBpm: number;
  matras: TaalMatra[];
}

export const TAAL_PRESETS: TaalPreset[] = [
  {
    id: 'teentaal',
    name: 'Teentaal (Tintal)',
    hindiName: 'तीनताल',
    totalMatras: 16,
    structure: '4 + 4 + 4 + 4',
    defaultBpm: 90,
    description: 'The king of Hindustani Taals. 16 beats with 3 Talis and 1 Khali.',
    matras: [
      // Vibhag 1 (Sam / Tali 1)
      { index: 1, bol: 'Dha', type: 'dha', mark: 'sam', vibhagIndex: 0 },
      { index: 2, bol: 'Dhin', type: 'dhin', mark: 'none', vibhagIndex: 0 },
      { index: 3, bol: 'Dhin', type: 'dhin', mark: 'none', vibhagIndex: 0 },
      { index: 4, bol: 'Dha', type: 'dha', mark: 'none', vibhagIndex: 0 },
      // Vibhag 2 (Tali 2)
      { index: 5, bol: 'Dha', type: 'dha', mark: 'tali', vibhagIndex: 1 },
      { index: 6, bol: 'Dhin', type: 'dhin', mark: 'none', vibhagIndex: 1 },
      { index: 7, bol: 'Dhin', type: 'dhin', mark: 'none', vibhagIndex: 1 },
      { index: 8, bol: 'Dha', type: 'dha', mark: 'none', vibhagIndex: 1 },
      // Vibhag 3 (Khali 0)
      { index: 9, bol: 'Dha', type: 'dha', mark: 'khali', vibhagIndex: 2 },
      { index: 10, bol: 'Tin', type: 'tin', mark: 'none', vibhagIndex: 2 },
      { index: 11, bol: 'Tin', type: 'tin', mark: 'none', vibhagIndex: 2 },
      { index: 12, bol: 'Ta', type: 'ta', mark: 'none', vibhagIndex: 2 },
      // Vibhag 4 (Tali 3)
      { index: 13, bol: 'Ta', type: 'ta', mark: 'tali', vibhagIndex: 3 },
      { index: 14, bol: 'Dhin', type: 'dhin', mark: 'none', vibhagIndex: 3 },
      { index: 15, bol: 'Dhin', type: 'dhin', mark: 'none', vibhagIndex: 3 },
      { index: 16, bol: 'Dha', type: 'dha', mark: 'none', vibhagIndex: 3 },
    ],
  },
  {
    id: 'keherwa',
    name: 'Keherwa (Kaharwa)',
    hindiName: 'कहरवा',
    totalMatras: 8,
    structure: '4 + 4',
    defaultBpm: 108,
    description: 'Energetic 8-beat cycle common in Ghazals, Bhajans, Folk, and Bollywood.',
    matras: [
      // Vibhag 1 (Sam)
      { index: 1, bol: 'Dha', type: 'dha', mark: 'sam', vibhagIndex: 0 },
      { index: 2, bol: 'Ge', type: 'ge', mark: 'none', vibhagIndex: 0 },
      { index: 3, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 0 },
      { index: 4, bol: 'Ti', type: 'tin', mark: 'none', vibhagIndex: 0 },
      // Vibhag 2 (Khali)
      { index: 5, bol: 'Na', type: 'na', mark: 'khali', vibhagIndex: 1 },
      { index: 6, bol: 'Ke', type: 'ke', mark: 'none', vibhagIndex: 1 },
      { index: 7, bol: 'Dhi', type: 'dhin', mark: 'none', vibhagIndex: 1 },
      { index: 8, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 1 },
    ],
  },
  {
    id: 'dadra',
    name: 'Dadra',
    hindiName: 'दादरा',
    totalMatras: 6,
    structure: '3 + 3',
    defaultBpm: 120,
    description: 'Lilting 6-beat waltz-like rhythm (3/4 & 6/8 acoustic guitar feel).',
    matras: [
      // Vibhag 1 (Sam)
      { index: 1, bol: 'Dha', type: 'dha', mark: 'sam', vibhagIndex: 0 },
      { index: 2, bol: 'Dhi', type: 'dhin', mark: 'none', vibhagIndex: 0 },
      { index: 3, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 0 },
      // Vibhag 2 (Khali)
      { index: 4, bol: 'Dha', type: 'dha', mark: 'khali', vibhagIndex: 1 },
      { index: 5, bol: 'Tu', type: 'tin', mark: 'none', vibhagIndex: 1 },
      { index: 6, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 1 },
    ],
  },
  {
    id: 'rupak',
    name: 'Rupak',
    hindiName: 'रूपक',
    totalMatras: 7,
    structure: '3 + 2 + 2',
    defaultBpm: 84,
    description: 'Unique asymmetrical 7-beat cycle that begins on a Khali wave.',
    matras: [
      // Vibhag 1 (Khali / Sam)
      { index: 1, bol: 'Tin', type: 'tin', mark: 'sam', vibhagIndex: 0 },
      { index: 2, bol: 'Tin', type: 'tin', mark: 'none', vibhagIndex: 0 },
      { index: 3, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 0 },
      // Vibhag 2 (Tali 1)
      { index: 4, bol: 'Dhin', type: 'dhin', mark: 'tali', vibhagIndex: 1 },
      { index: 5, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 1 },
      // Vibhag 3 (Tali 2)
      { index: 6, bol: 'Dhin', type: 'dhin', mark: 'tali', vibhagIndex: 2 },
      { index: 7, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 2 },
    ],
  },
  {
    id: 'ektaal',
    name: 'Ektaal (Ektal)',
    hindiName: 'एकताल',
    totalMatras: 12,
    structure: '2 + 2 + 2 + 2 + 2 + 2',
    defaultBpm: 72,
    description: 'Majestic 12-beat cycle for contemplative classical khayal and slow raag practice.',
    matras: [
      { index: 1, bol: 'Dhin', type: 'dhin', mark: 'sam', vibhagIndex: 0 },
      { index: 2, bol: 'Dhin', type: 'dhin', mark: 'none', vibhagIndex: 0 },
      { index: 3, bol: 'Dha', type: 'dha', mark: 'khali', vibhagIndex: 1 },
      { index: 4, bol: 'Ge', type: 'ge', mark: 'none', vibhagIndex: 1 },
      { index: 5, bol: 'Tu', type: 'tin', mark: 'tali', vibhagIndex: 2 },
      { index: 6, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 2 },
      { index: 7, bol: 'Kat', type: 'ke', mark: 'khali', vibhagIndex: 3 },
      { index: 8, bol: 'Ta', type: 'ta', mark: 'none', vibhagIndex: 3 },
      { index: 9, bol: 'Dha', type: 'dha', mark: 'tali', vibhagIndex: 4 },
      { index: 10, bol: 'Ge', type: 'ge', mark: 'none', vibhagIndex: 4 },
      { index: 11, bol: 'Dhi', type: 'dhin', mark: 'tali', vibhagIndex: 5 },
      { index: 12, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 5 },
    ],
  },
  {
    id: 'jhaptal',
    name: 'Jhaptal',
    hindiName: 'झपताल',
    totalMatras: 10,
    structure: '2 + 3 + 2 + 3',
    defaultBpm: 80,
    description: 'Pensive 10-beat rhythm with rich contrast between 2-beat and 3-beat vibhags.',
    matras: [
      { index: 1, bol: 'Dhi', type: 'dhin', mark: 'sam', vibhagIndex: 0 },
      { index: 2, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 0 },
      { index: 3, bol: 'Dhi', type: 'dhin', mark: 'tali', vibhagIndex: 1 },
      { index: 4, bol: 'Dhi', type: 'dhin', mark: 'none', vibhagIndex: 1 },
      { index: 5, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 1 },
      { index: 6, bol: 'Ti', type: 'tin', mark: 'khali', vibhagIndex: 2 },
      { index: 7, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 2 },
      { index: 8, bol: 'Dhi', type: 'dhin', mark: 'tali', vibhagIndex: 3 },
      { index: 9, bol: 'Dhi', type: 'dhin', mark: 'none', vibhagIndex: 3 },
      { index: 10, bol: 'Na', type: 'na', mark: 'none', vibhagIndex: 3 },
    ],
  },
];

// Pre-generated leather slap noise buffer for realistic fingertip parchment strike
let cachedNoiseBuffer: AudioBuffer | null = null;
function getLeatherNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const bufferSize = Math.floor(ctx.sampleRate * 0.05); // 50ms transient
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    // Pinkish filtered noise with punchy attack
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

// Authentic Dayān octave-3 root reference frequencies (multiplied by 2 internally to C4–B4)
const DAYAN_ROOT_HZ: Record<string, number> = {
  C: 130.81,
  'C#': 138.59,
  Db: 138.59,
  D: 146.83,
  'D#': 155.56,
  Eb: 155.56,
  E: 164.81,
  F: 174.61,
  'F#': 185.00,
  Gb: 185.00,
  G: 196.00,
  'G#': 207.65,
  Ab: 207.65,
  A: 220.00,
  'A#': 233.08,
  Bb: 233.08,
  B: 246.94,
};

export function getDayanPitchHz(rootKey: string): number {
  return DAYAN_ROOT_HZ[rootKey] || 146.83;
}

// --- Real Recorded Studio Tabla Samples (MIT-licensed from oormicreations/naad) ---
const TABLA_SAMPLE_URLS: Record<BolType, string> = {
  dha: '/audio/tabla/dha01.wav',
  dhin: '/audio/tabla/dhin01.wav',
  tin: '/audio/tabla/tin01.wav',
  ta: '/audio/tabla/ta01.wav',
  na: '/audio/tabla/na01.wav',
  ge: '/audio/tabla/ge01.wav',
  ke: '/audio/tabla/ke01.wav',
};

const sampleCacheMap = new WeakMap<AudioContext, Map<BolType, AudioBuffer>>();
const sampleLoadingMap = new WeakMap<AudioContext, Promise<void>>();

export function areTablaSamplesReady(ctx: AudioContext): boolean {
  const cache = sampleCacheMap.get(ctx);
  return !!cache && cache.size >= 5;
}

export function preloadTablaSamples(ctx: AudioContext): Promise<void> {
  const existing = sampleLoadingMap.get(ctx);
  if (existing) return existing;

  let cache = sampleCacheMap.get(ctx);
  if (!cache) {
    cache = new Map<BolType, AudioBuffer>();
    sampleCacheMap.set(ctx, cache);
  }

  const entries = Object.entries(TABLA_SAMPLE_URLS) as [BolType, string][];
  const promise = Promise.all(
    entries.map(async ([bol, url]) => {
      if (cache!.has(bol)) return;
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        cache!.set(bol, decoded);
      } catch (err) {
        console.warn(`Tabla sample failed to load (${bol}):`, err);
      }
    })
  ).then(() => undefined);

  sampleLoadingMap.set(ctx, promise);
  return promise;
}

/**
 * Plays authentic studio-recorded Tabla WAV samples through the shared warm compressor bus.
 * Falls back transparently to the DSP synthesizer if samples have not finished decoding yet.
 */
export function playTablaSampleStroke(
  ctx: AudioContext,
  bolType: BolType,
  time: number,
  basePitchHz = 146.83,
  volume = 1.0,
  bayanBoost = 1.0
) {
  const cache = sampleCacheMap.get(ctx);
  const buffer = cache?.get(bolType);
  if (!buffer) {
    // Trigger background preload and fall back seamlessly so there is zero silence
    preloadTablaSamples(ctx).catch(() => {});
    playSyntheticTablaStroke(ctx, bolType, time, basePitchHz, volume, bayanBoost);
    return;
  }

  const master = Math.max(0, Math.min(1.5, volume));
  if (master <= 0.001) return;

  const bus = getTablaOutputBus(ctx);
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  // Keep pure Bayān bass strokes ('ge', 'ke') unshifted for maximum deep thump;
  // Gently pitch-shift Dayān/composite strokes relative to D (146.83 Hz) within natural bounds.
  const isPureBayan = bolType === 'ge' || bolType === 'ke';
  if (!isPureBayan) {
    const ratio = basePitchHz / 146.83;
    const minRate = bolType === 'dha' || bolType === 'dhin' ? 0.84 : 0.78;
    const maxRate = bolType === 'dha' || bolType === 'dhin' ? 1.26 : 1.35;
    source.playbackRate.setValueAtTime(Math.max(minRate, Math.min(maxRate, ratio)), time);
  }

  const gain = ctx.createGain();
  const hasBass = bolType === 'dha' || bolType === 'dhin' || bolType === 'ge' || bolType === 'ke';
  const effectiveBass = hasBass ? Math.max(0.5, Math.min(1.4, bayanBoost)) : 1.0;
  gain.gain.setValueAtTime(master * (bolType === 'ke' ? 0.9 : 1.0) * effectiveBass, time);

  // Subtle low-shelf boost on bass strokes when user cranks Bayān Thump above 100%
  if (hasBass && bayanBoost > 1.0) {
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.setValueAtTime(160, time);
    lowShelf.gain.setValueAtTime((bayanBoost - 1.0) * 14, time);
    source.connect(lowShelf);
    lowShelf.connect(gain);
  } else {
    source.connect(gain);
  }

  gain.connect(bus);
  source.start(time);
}

// Shared soft-saturation + DynamicsCompressorNode bus so tabla hits loud & warm without clipping
const tablaBusMap = new WeakMap<AudioContext, GainNode>();

function makeWarmCurve(amount = 2.6): Float32Array<ArrayBuffer> {
  const samples = 256;
  const curve = new Float32Array(samples) as Float32Array<ArrayBuffer>;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * amount);
  }
  return curve;
}

function getTablaOutputBus(ctx: AudioContext): GainNode {
  const existing = tablaBusMap.get(ctx);
  if (existing) return existing;

  const inputGain = ctx.createGain();
  inputGain.gain.value = 1.0;

  const shaper = ctx.createWaveShaper();
  shaper.curve = makeWarmCurve(1.8);
  shaper.oversample = '2x';

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, ctx.currentTime);
  compressor.knee.setValueAtTime(14, ctx.currentTime);
  compressor.ratio.setValueAtTime(4, ctx.currentTime);
  compressor.attack.setValueAtTime(0.003, ctx.currentTime);
  compressor.release.setValueAtTime(0.14, ctx.currentTime);

  const makeup = ctx.createGain();
  makeup.gain.value = 1.35;

  inputGain.connect(shaper);
  shaper.connect(compressor);
  compressor.connect(makeup);
  makeup.connect(ctx.destination);

  tablaBusMap.set(ctx, inputGain);
  return inputGain;
}

/**
 * High-Presence Acoustic Tabla sound generator with physical speaker saturation:
 * Tuned dynamically to the active Root Key (Sa) on the Dayān while keeping the Bayān deep and punchy.
 */
export function playSyntheticTablaStroke(
  ctx: AudioContext,
  bolType: BolType,
  time: number,
  basePitchHz = 146.83, // Default D3 Dayān tuning (multiplied by 2 => D4)
  volume = 1.0,
  bayanBoost = 1.0
) {
  const master = Math.max(0, Math.min(1.5, volume));
  if (master <= 0.001) return;
  const bass = Math.max(0.2, Math.min(1.8, bayanBoost));
  const bus = getTablaOutputBus(ctx);

  switch (bolType) {
    case 'dha': {
      // Dha = Dayān (Ta/Na rim) + Bayān (deep resonant Ghumki thump with mid-bass punch)
      playBayanGhumki(ctx, bus, time, 134, 56, 0.46, 1.05 * master * bass);
      playDayanKinar(ctx, bus, time, basePitchHz * 2, 0.24, 0.95 * master);
      playLeatherSlap(ctx, bus, time, 0.42 * master);
      break;
    }
    case 'dhin': {
      // Dhin = Open Dayān ring (Sur) + deep Bayān resonance
      playBayanGhumki(ctx, bus, time, 138, 62, 0.50, 0.95 * master * bass);
      playDayanSur(ctx, bus, time, basePitchHz * 2, 0.46, 1.0 * master);
      playLeatherSlap(ctx, bus, time, 0.34 * master);
      break;
    }
    case 'ge': {
      // Ge = Deep open Bayān bass glide alone with chest-thumping punch
      playBayanGhumki(ctx, bus, time, 132, 52, 0.48, 1.15 * master * bass);
      playLeatherSlap(ctx, bus, time, 0.36 * master);
      break;
    }
    case 'tin': {
      // Tin = Open ringing Dayān resonant tone on Syahi (no bass)
      playDayanSur(ctx, bus, time, basePitchHz * 2, 0.42, 0.98 * master);
      playLeatherSlap(ctx, bus, time, 0.28 * master);
      break;
    }
    case 'ta':
    case 'na': {
      // Ta / Na = Crisp, high-presence metallic rim strike on the Kinar border
      playDayanKinar(ctx, bus, time, basePitchHz * 2.0, 0.22, 1.05 * master);
      playLeatherSlap(ctx, bus, time, 0.46 * master);
      break;
    }
    case 'ke': {
      // Ke = Flat, muted flat-hand slap on Bayān skin
      playMutedSlap(ctx, bus, time, master * bass);
      break;
    }
  }
}

/**
 * Bayān (Bass Kettle Drum) with Speaker Harmonic Saturation:
 * Combines deep sub-bass glide (132Hz -> 56Hz) with a strong 2nd harmonic punch
 * so small phone & laptop speakers project an audible, warm tabla thump.
 */
function playBayanGhumki(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  startFreq: number,
  endFreq: number,
  duration: number,
  gainLevel: number
) {
  const oscSub = ctx.createOscillator();
  const oscPunch = ctx.createOscillator();
  const punchGain = ctx.createGain();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, time);
  filter.frequency.exponentialRampToValueAtTime(145, time + duration);
  filter.Q.setValueAtTime(2.2, time);

  // Fundamental thump with authentic downward pitch bend
  oscSub.type = 'sine';
  oscSub.frequency.setValueAtTime(startFreq, time);
  oscSub.frequency.exponentialRampToValueAtTime(endFreq, time + duration * 0.78);

  // Speaker punch harmonic (projects clearly in 120Hz-260Hz on phones/laptops)
  oscPunch.type = 'triangle';
  oscPunch.frequency.setValueAtTime(startFreq * 1.9, time);
  oscPunch.frequency.exponentialRampToValueAtTime(endFreq * 1.9, time + duration * 0.6);
  punchGain.gain.setValueAtTime(0.42, time);

  // Punchy attack envelope
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainLevel, time + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  oscSub.connect(filter);
  oscPunch.connect(punchGain);
  punchGain.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  oscSub.start(time);
  oscPunch.start(time);
  oscSub.stop(time + duration + 0.02);
  oscPunch.stop(time + duration + 0.02);
}

/**
 * Dayān Open Ring (Sur / Syahi Strike):
 * Authentic inharmonic iron-paste modal partials (1.0x, 1.59x, 2.13x, 2.91x).
 */
function playDayanSur(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  freq: number,
  duration: number,
  gainLevel: number
) {
  const modes = [
    { ratio: 1.0, type: 'sine' as OscillatorType, level: 0.72, decay: 1.0 },
    { ratio: 1.59, type: 'triangle' as OscillatorType, level: 0.28, decay: 0.62 },
    { ratio: 2.13, type: 'sine' as OscillatorType, level: 0.16, decay: 0.45 },
    { ratio: 2.91, type: 'sine' as OscillatorType, level: 0.09, decay: 0.30 },
  ];

  const master = ctx.createGain();
  master.gain.setValueAtTime(gainLevel, time);
  master.connect(dest);

  for (const mode of modes) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const modeDur = duration * mode.decay;

    osc.type = mode.type;
    osc.frequency.setValueAtTime(freq * mode.ratio * 1.015, time);
    osc.frequency.exponentialRampToValueAtTime(freq * mode.ratio, time + 0.025);

    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(mode.level, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.001, time + modeDur);

    osc.connect(g);
    g.connect(master);

    osc.start(time);
    osc.stop(time + modeDur + 0.02);
  }
}

/**
 * Dayān Rim Strike (Kinar / Na / Ta):
 * Snappy, singing acoustic rim slap with tuned harmonic ring.
 */
function playDayanKinar(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  freq: number,
  duration: number,
  gainLevel: number
) {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const g1 = ctx.createGain();
  const g2 = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq * 1.85, time);
  filter.Q.setValueAtTime(1.6, time);

  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq * 1.02, time);
  osc1.frequency.exponentialRampToValueAtTime(freq, time + 0.015);

  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2.13, time);

  g1.gain.setValueAtTime(0.001, time);
  g1.gain.linearRampToValueAtTime(gainLevel * 0.8, time + 0.002);
  g1.gain.exponentialRampToValueAtTime(0.001, time + duration);

  g2.gain.setValueAtTime(0.001, time);
  g2.gain.linearRampToValueAtTime(gainLevel * 0.55, time + 0.002);
  g2.gain.exponentialRampToValueAtTime(0.001, time + duration * 0.72);

  osc1.connect(g1);
  g1.connect(dest);
  osc2.connect(filter);
  filter.connect(g2);
  g2.connect(dest);

  osc1.start(time);
  osc2.start(time);
  osc1.stop(time + duration + 0.02);
  osc2.stop(time + duration + 0.02);
}

/**
 * Finger Slap Transient on Goat Skin (Sharp transient impact)
 */
function playLeatherSlap(ctx: AudioContext, dest: AudioNode, time: number, level: number) {
  try {
    const noise = ctx.createBufferSource();
    noise.buffer = getLeatherNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, time);
    filter.Q.setValueAtTime(1.4, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.032);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    noise.start(time);
    noise.stop(time + 0.04);
  } catch {}
}

/**
 * Muted 'Ke' slap simulation: flat hand striking dough skin with distinct acoustic crack
 */
function playMutedSlap(ctx: AudioContext, dest: AudioNode, time: number, level: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(210, time);

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(155, time);
  osc.frequency.exponentialRampToValueAtTime(55, time + 0.065);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(0.75 * level, time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.065);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  playLeatherSlap(ctx, dest, time, 0.42 * level);

  osc.start(time);
  osc.stop(time + 0.075);
}
