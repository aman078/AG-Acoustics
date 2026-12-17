import { RAGAS_DATABASE, SEMITONES_MAP } from '../data/ragas';
import { calculateSmartCapo, transposeChord, CapoRecommendation } from '../data/popularSongs';
import { getSharedAudioContext } from './audioContext';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const SARGAM_BY_SEMITONE: Record<number, { short: string; label: string }> = {
  0: { short: 'S', label: 'Sa' },
  1: { short: 'r', label: 'komal Re' },
  2: { short: 'R', label: 'Re' },
  3: { short: 'g', label: 'komal Ga' },
  4: { short: 'G', label: 'Ga' },
  5: { short: 'M', label: 'Ma' },
  6: { short: "M'", label: 'tivra Ma' },
  7: { short: 'P', label: 'Pa' },
  8: { short: 'd', label: 'komal Dha' },
  9: { short: 'D', label: 'Dha' },
  10: { short: 'n', label: 'komal Ni' },
  11: { short: 'N', label: 'Ni' },
};

const WESTERN_SCALES: { name: string; intervals: number[] }[] = [
  { name: 'Major Pentatonic', intervals: [0, 2, 4, 7, 9] },
  { name: 'Minor Pentatonic', intervals: [0, 3, 5, 7, 10] },
  { name: 'Major (Ionian)', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { name: 'Natural Minor (Aeolian)', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { name: 'Dorian', intervals: [0, 2, 3, 5, 7, 9, 10] },
  { name: 'Mixolydian', intervals: [0, 2, 4, 5, 7, 9, 10] },
  { name: 'Harmonic Minor', intervals: [0, 2, 3, 5, 7, 8, 11] },
];

// Standard guitar open strings (High e4 down to Low E2)
const GUITAR_STRINGS = [
  { stringNum: 1, name: 'e', midi: 64 },
  { stringNum: 2, name: 'B', midi: 59 },
  { stringNum: 3, name: 'G', midi: 55 },
  { stringNum: 4, name: 'D', midi: 50 },
  { stringNum: 5, name: 'A', midi: 45 },
  { stringNum: 6, name: 'E', midi: 40 },
];

export interface CapturedNote {
  id: string;
  midi: number;
  noteName: string;
  octave: number;
  fullName: string;
  pitchClass: number;
  freq: number;
  startMs: number;
  durationMs: number;
}

export interface ChordBarSuggestion {
  chord: string;
  roman: string;
  startMs: number;
  durationMs: number;
  noteNames: string[];
}

export interface SongHarmonyAnalysis {
  keyRoot: string;
  mode: 'Major' | 'Minor';
  displayKey: string;
  relativeKey: string;
  chords: ChordBarSuggestion[];
  uniqueChords: string[];
  capo: CapoRecommendation | null;
  capoChords: string[];
}

export interface SavedMelodyIdea {
  id: string;
  title: string;
  createdAt: number;
  rootKey: string;
  keyLabel?: string;
  chords?: string[];
  hasAudio?: boolean;
  notes: CapturedNote[];
}

export interface ScaleRagaMatch {
  scaleName: string;
  scaleScore: number;
  topRagas: { name: string; hindiName: string; score: number; rasa: string }[];
  suggestedRootKey: string;
}

export interface GuitarFretPosition {
  stringName: string;
  stringNum: number;
  fret: number;
  label: string; // e.g. "B:5"
}

export function freqToMidi(freq: number, refA4 = 440): number {
  return Math.round(12 * Math.log2(freq / refA4) + 69);
}

export function midiToNoteInfo(midi: number, refA4 = 440) {
  const pitchClass = ((midi % 12) + 12) % 12;
  const noteName = NOTE_NAMES[pitchClass];
  const octave = Math.floor(midi / 12) - 1;
  const freq = Number((refA4 * Math.pow(2, (midi - 69) / 12)).toFixed(2));
  return {
    midi,
    pitchClass,
    noteName,
    octave,
    fullName: `${noteName}${octave}`,
    freq,
  };
}

export function getIndianSargamForPitch(pitchClass: number, rootKey: string) {
  const rootSemitone = SEMITONES_MAP[rootKey] ?? 0;
  const interval = ((pitchClass - rootSemitone) % 12 + 12) % 12;
  return SARGAM_BY_SEMITONE[interval] || { short: 'S', label: 'Sa' };
}

/**
 * Stateful frame-by-frame vocal hum tracker.
 * Applies median smoothing, octave-glitch suppression, and minimum hold duration
 * so brief breaths or vocal scoops never pollute the melody transcription.
 */
export class HumMelodyTracker {
  private midiHistory: number[] = [];
  private candidateMidi: number | null = null;
  private candidateStartMs: number = 0;

  private activeNote: CapturedNote | null = null;
  private notes: CapturedNote[] = [];
  private lastVoiceMs: number = 0;
  private counter: number = 0;

  // Thresholds tuned specifically for vocal humming / whistling
  private readonly minHoldMs = 85;
  private readonly silenceBreakMs = 135;

  public reset() {
    this.midiHistory = [];
    this.candidateMidi = null;
    this.candidateStartMs = 0;
    this.activeNote = null;
    this.notes = [];
    this.lastVoiceMs = 0;
    this.counter = 0;
  }

  public processFrame(
    freq: number | null,
    clarity: number,
    rms: number,
    elapsedMs: number,
    refA4 = 440
  ): { currentMidi: number | null; notes: CapturedNote[] } {
    const hasVoice = freq !== null && clarity >= 0.62 && rms >= 0.015 && freq >= 70 && freq <= 1050;

    if (!hasVoice) {
      this.midiHistory = [];
      this.candidateMidi = null;

      if (this.activeNote && elapsedMs - this.lastVoiceMs > this.silenceBreakMs) {
        this.finalizeActiveNote(this.lastVoiceMs);
      }
      return { currentMidi: null, notes: this.notes };
    }

    this.lastVoiceMs = elapsedMs;
    const rawMidi = freqToMidi(freq, refA4);

    // Median filter over 3 samples to strip vibrato spikes and consonant glitches
    this.midiHistory.push(rawMidi);
    if (this.midiHistory.length > 3) {
      this.midiHistory.shift();
    }

    let smoothedMidi = rawMidi;
    if (this.midiHistory.length === 3) {
      const sorted = [...this.midiHistory].sort((a, b) => a - b);
      smoothedMidi = sorted[1];
    }

    // If continuing the exact active note, extend it seamlessly
    if (this.activeNote && smoothedMidi === this.activeNote.midi) {
      this.activeNote.durationMs = Math.max(80, Math.round(elapsedMs - this.activeNote.startMs));
      this.candidateMidi = null;
      return { currentMidi: smoothedMidi, notes: this.notes };
    }

    // Wait for stability on a new candidate pitch before locking note onset
    if (this.candidateMidi !== smoothedMidi) {
      this.candidateMidi = smoothedMidi;
      this.candidateStartMs = elapsedMs;
      return { currentMidi: this.activeNote?.midi ?? smoothedMidi, notes: this.notes };
    }

    const holdDuration = elapsedMs - this.candidateStartMs;
    if (holdDuration >= this.minHoldMs) {
      if (this.activeNote) {
        this.finalizeActiveNote(this.candidateStartMs);
      }

      const info = midiToNoteInfo(smoothedMidi, refA4);
      this.counter++;
      this.activeNote = {
        id: `n-${this.counter}-${Date.now()}`,
        midi: smoothedMidi,
        noteName: info.noteName,
        octave: info.octave,
        fullName: info.fullName,
        pitchClass: info.pitchClass,
        freq: info.freq,
        startMs: Math.round(this.candidateStartMs),
        durationMs: Math.round(holdDuration),
      };
      this.notes = [...this.notes, this.activeNote];
      this.candidateMidi = null;
    }

    return { currentMidi: smoothedMidi, notes: this.notes };
  }

  private finalizeActiveNote(endMs: number) {
    if (!this.activeNote) return;
    this.activeNote.durationMs = Math.max(90, Math.round(endMs - this.activeNote.startMs));
    this.activeNote = null;
  }

  public finish(finalElapsedMs: number): CapturedNote[] {
    if (this.activeNote) {
      this.finalizeActiveNote(Math.max(finalElapsedMs, this.lastVoiceMs));
    }
    // Filter out tiny stray blips under 85ms
    this.notes = this.notes.filter((n) => n.durationMs >= 85);
    return [...this.notes];
  }
}

/**
 * Finds the best matching Western scales and Indian Classical Raags
 * from a list of captured notes relative to the chosen Root Key (Sa).
 */
export function analyzeMelodyScaleAndRaags(
  notes: CapturedNote[],
  rootKey: string
): ScaleRagaMatch | null {
  if (!notes.length) return null;

  const uniquePitchClasses = Array.from(new Set(notes.map((n) => n.pitchClass)));

  // Suggest likely Root Key based on longest sustained/final note (Nyas/Sa tonic heuristic)
  const durationByPc = new Map<number, number>();
  notes.forEach((n, idx) => {
    const weight = n.durationMs * (idx === notes.length - 1 ? 1.6 : 1);
    durationByPc.set(n.pitchClass, (durationByPc.get(n.pitchClass) || 0) + weight);
  });
  let bestTonicPc = notes[notes.length - 1].pitchClass;
  let maxWeight = -1;
  durationByPc.forEach((w, pc) => {
    if (w > maxWeight) {
      maxWeight = w;
      bestTonicPc = pc;
    }
  });
  const suggestedRootKey = NOTE_NAMES[bestTonicPc];

  const rootSemitone = SEMITONES_MAP[rootKey] ?? 0;
  const relativeIntervals = uniquePitchClasses.map((pc) => ((pc - rootSemitone) % 12 + 12) % 12);

  // Match Western Scales
  let bestScaleName = 'Chromatic / Free';
  let bestScaleScore = 0;

  for (const sc of WESTERN_SCALES) {
    const matchedCount = relativeIntervals.filter((iv) => sc.intervals.includes(iv)).length;
    const precision = matchedCount / Math.max(1, relativeIntervals.length);
    const coverage = matchedCount / sc.intervals.length;
    const score = Math.round((precision * 0.78 + coverage * 0.22) * 100);
    if (score > bestScaleScore) {
      bestScaleScore = score;
      bestScaleName = `${rootKey} ${sc.name}`;
    }
  }

  // Match Indian Classical Raags
  const ragaScores = RAGAS_DATABASE.map((raga) => {
    const matchedCount = relativeIntervals.filter((iv) =>
      raga.scaleIntervalOffsets.includes(iv)
    ).length;
    const precision = matchedCount / Math.max(1, relativeIntervals.length);
    const coverage = matchedCount / Math.max(1, raga.scaleIntervalOffsets.length);
    const score = Math.round((precision * 0.8 + coverage * 0.2) * 100);
    return {
      name: raga.name,
      hindiName: raga.hindiName,
      score,
      rasa: raga.rasa,
    };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    scaleName: bestScaleName,
    scaleScore: bestScaleScore,
    topRagas: ragaScores,
    suggestedRootKey,
  };
}

/**
 * Maps captured MIDI notes onto ergonomic standard-tuning Guitar fret positions
 * by minimizing large fret jumps across adjacent notes.
 */
export function mapMelodyToGuitarFrets(notes: CapturedNote[]): GuitarFretPosition[] {
  let prevFret = 5; // Default comfortable middle position anchor

  return notes.map((note) => {
    // Allow octave shift (-12 or +12) only if note sits outside guitar range (E2=40 to B5=83)
    let targetMidi = note.midi;
    while (targetMidi < 40) targetMidi += 12;
    while (targetMidi > 83) targetMidi -= 12;

    const candidates: { stringName: string; stringNum: number; fret: number; cost: number }[] = [];
    for (const s of GUITAR_STRINGS) {
      const fret = targetMidi - s.midi;
      if (fret >= 0 && fret <= 15) {
        const jumpCost = Math.abs(fret - prevFret);
        const openBonus = fret === 0 ? -0.5 : 0;
        const positionPenalty = fret > 12 ? 3 : 0;
        candidates.push({
          stringName: s.name,
          stringNum: s.stringNum,
          fret,
          cost: jumpCost + openBonus + positionPenalty,
        });
      }
    }

    candidates.sort((a, b) => a.cost - b.cost);
    const chosen = candidates[0] || { stringName: 'G', stringNum: 3, fret: 0, cost: 0 };
    if (chosen.fret > 0) prevFret = chosen.fret;

    return {
      stringName: chosen.stringName,
      stringNum: chosen.stringNum,
      fret: chosen.fret,
      label: `${chosen.stringName}:${chosen.fret}`,
    };
  });
}

/**
 * Plays a single warm acoustic note (used when tapping any detected note chip)
 */
export function playSingleMelodyNote(freq: number, durationSec = 0.45) {
  try {
    const ctx = getSharedAudioContext();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + durationSec);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    osc1.connect(filter);
    osc2.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.02);
    osc2.stop(now + durationSec + 0.02);
  } catch {}
}

/**
 * Infers exact Song Key (Major/Minor) and a playable diatonic Guitar Chord progression
 * synced to the melodic phrases of the hummed recording, plus Smart Capo open shapes.
 */
export function detectSongKeyAndChords(
  notes: CapturedNote[],
  preferredRootKey?: string
): SongHarmonyAnalysis | null {
  if (!notes.length) return null;

  const durationByPc = new Array<number>(12).fill(0);
  let totalDur = 0;
  notes.forEach((n) => {
    const dur = Math.max(80, n.durationMs);
    durationByPc[n.pitchClass] += dur;
    totalDur += dur;
  });
  if (totalDur <= 0) return null;

  const firstPc = notes[0].pitchClass;
  const lastPc = notes[notes.length - 1].pitchClass;

  const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
  const MAJOR_TRIAD = [0, 4, 7];
  const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10];
  const MINOR_TRIAD = [0, 3, 7];

  let bestRootIdx = 0;
  let bestMode: 'Major' | 'Minor' = 'Major';
  let bestKeyScore = -Infinity;

  for (let root = 0; root < 12; root++) {
    for (const mode of ['Major', 'Minor'] as const) {
      const scaleSet = new Set((mode === 'Major' ? MAJOR_SCALE : MINOR_SCALE).map((i) => (root + i) % 12));
      const triadSet = new Set((mode === 'Major' ? MAJOR_TRIAD : MINOR_TRIAD).map((i) => (root + i) % 12));

      let scaleDur = 0;
      let triadDur = 0;
      for (let pc = 0; pc < 12; pc++) {
        if (scaleSet.has(pc)) scaleDur += durationByPc[pc];
        if (triadSet.has(pc)) triadDur += durationByPc[pc];
      }

      const fifthPc = (root + 7) % 12;
      let cadenceBonus = 0;
      if (lastPc === root) cadenceBonus += 0.14;
      else if (lastPc === fifthPc) cadenceBonus += 0.06;
      if (firstPc === root) cadenceBonus += 0.06;
      else if (firstPc === fifthPc) cadenceBonus += 0.03;

      // Gentle tie-breaker if user picked a matching root key manually
      let userRootBonus = 0;
      if (preferredRootKey && NOTE_NAMES[root] === preferredRootKey) {
        userRootBonus = 0.04;
      }

      const score = (scaleDur / totalDur) * 0.65 + (triadDur / totalDur) * 0.25 + cadenceBonus + userRootBonus;
      if (score > bestKeyScore) {
        bestKeyScore = score;
        bestRootIdx = root;
        bestMode = mode;
      }
    }
  }

  const keyRoot = NOTE_NAMES[bestRootIdx];
  const displayKey = `${keyRoot} ${bestMode}`;
  const relativeIdx = bestMode === 'Major' ? (bestRootIdx + 9) % 12 : (bestRootIdx + 3) % 12;
  const relativeKey = `${NOTE_NAMES[relativeIdx]} ${bestMode === 'Major' ? 'Minor' : 'Major'}`;

  // Build 6 primary diatonic chords in the detected key
  const diatonicChords =
    bestMode === 'Major'
      ? [
          { roman: 'I', chord: NOTE_NAMES[bestRootIdx], tones: [0, 4, 7].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'ii', chord: `${NOTE_NAMES[(bestRootIdx + 2) % 12]}m`, tones: [2, 5, 9].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'iii', chord: `${NOTE_NAMES[(bestRootIdx + 4) % 12]}m`, tones: [4, 7, 11].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'IV', chord: NOTE_NAMES[(bestRootIdx + 5) % 12], tones: [5, 9, 0].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'V', chord: NOTE_NAMES[(bestRootIdx + 7) % 12], tones: [7, 11, 2].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'vi', chord: `${NOTE_NAMES[(bestRootIdx + 9) % 12]}m`, tones: [9, 0, 4].map((i) => (bestRootIdx + i) % 12) },
        ]
      : [
          { roman: 'i', chord: `${NOTE_NAMES[bestRootIdx]}m`, tones: [0, 3, 7].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'III', chord: NOTE_NAMES[(bestRootIdx + 3) % 12], tones: [3, 7, 10].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'iv', chord: `${NOTE_NAMES[(bestRootIdx + 5) % 12]}m`, tones: [5, 8, 0].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'v', chord: `${NOTE_NAMES[(bestRootIdx + 7) % 12]}m`, tones: [7, 10, 2].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'VI', chord: NOTE_NAMES[(bestRootIdx + 8) % 12], tones: [8, 0, 3].map((i) => (bestRootIdx + i) % 12) },
          { roman: 'VII', chord: NOTE_NAMES[(bestRootIdx + 10) % 12], tones: [10, 2, 5].map((i) => (bestRootIdx + i) % 12) },
        ];

  // Segment melody into musical phrase bars (splitting on rest >= 320ms or span >= 1750ms)
  const bars: CapturedNote[][] = [];
  let currBar: CapturedNote[] = [];
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i];
    if (currBar.length === 0) {
      currBar.push(n);
      continue;
    }
    const prev = currBar[currBar.length - 1];
    const gap = n.startMs - (prev.startMs + prev.durationMs);
    const barSpan = n.startMs - currBar[0].startMs;
    if ((gap >= 320 || barSpan >= 1750) && currBar.length >= 1) {
      bars.push(currBar);
      currBar = [n];
    } else {
      currBar.push(n);
    }
  }
  if (currBar.length > 0) {
    if (bars.length > 0 && currBar.length === 1 && currBar[0].durationMs < 200) {
      bars[bars.length - 1].push(currBar[0]);
    } else {
      bars.push(currBar);
    }
  }

  let prevChord = '';
  const chordBars: ChordBarSuggestion[] = bars.map((barNotes, barIdx) => {
    const isEdgeBar = barIdx === 0 || barIdx === bars.length - 1;
    let bestChord = diatonicChords[0];
    let bestScore = -Infinity;

    for (let cIdx = 0; cIdx < diatonicChords.length; cIdx++) {
      const candidate = diatonicChords[cIdx];
      let score = 0;

      for (const n of barNotes) {
        const w = Math.max(0.2, n.durationMs / 400);
        if (n.pitchClass === candidate.tones[0]) score += 3.0 * w;
        else if (n.pitchClass === candidate.tones[1]) score += 2.3 * w;
        else if (n.pitchClass === candidate.tones[2]) score += 2.0 * w;
        else if (n.pitchClass === (candidate.tones[0] + 1) % 12 && n.durationMs >= 160) score -= 1.2 * w;
        else score += 0.4 * w;
      }

      // Natural tonic anchor on opening/ending phrase & slight encouragement for harmonic movement
      if (isEdgeBar && cIdx === 0) score += 0.65;
      if (bars.length > 1 && candidate.chord !== prevChord) score += 0.25;

      if (score > bestScore) {
        bestScore = score;
        bestChord = candidate;
      }
    }

    prevChord = bestChord.chord;
    const barStart = barNotes[0].startMs;
    const lastN = barNotes[barNotes.length - 1];
    const barDur = Math.max(400, lastN.startMs + lastN.durationMs - barStart);

    return {
      chord: bestChord.chord,
      roman: bestChord.roman,
      startMs: barStart,
      durationMs: barDur,
      noteNames: Array.from(new Set(barNotes.map((bn) => bn.noteName))),
    };
  });

  const uniqueChords: string[] = [];
  for (const b of chordBars) {
    if (!uniqueChords.includes(b.chord)) uniqueChords.push(b.chord);
  }

  const capoKeyArg = bestMode === 'Minor' ? `${keyRoot}m` : keyRoot;
  const capo = calculateSmartCapo(capoKeyArg, 0);
  const capoChords =
    capo && capo.fret > 0
      ? uniqueChords.map((ch) => transposeChord(ch, -capo.fret))
      : uniqueChords;

  return {
    keyRoot,
    mode: bestMode,
    displayKey,
    relativeKey,
    chords: chordBars,
    uniqueChords,
    capo,
    capoChords,
  };
}

/**
 * Plays back a captured sequence of notes cleanly for ear-training verification,
 * optionally strumming suggested guitar chords underneath each phrase.
 * Returns a cancel function to stop playback immediately.
 */
export function playCapturedMelody(
  notes: CapturedNote[],
  speedMultiplier = 1,
  onStep: (index: number | null) => void,
  chords?: ChordBarSuggestion[],
  onChordStep?: (barIndex: number | null) => void,
  strumChordFn?: (chordName: string) => void
): () => void {
  if (!notes.length) {
    onStep(null);
    onChordStep?.(null);
    return () => {};
  }

  const timers: any[] = [];
  const baseStartMs = notes[0].startMs;
  const speed = Math.max(0.5, Math.min(2, speedMultiplier));

  let maxEndMs = 0;

  if (chords && chords.length > 0 && strumChordFn) {
    chords.forEach((bar, bIdx) => {
      const offsetMs = Math.max(0, (bar.startMs - baseStartMs) / speed);
      const t = setTimeout(() => {
        onChordStep?.(bIdx);
        strumChordFn(bar.chord);
      }, offsetMs);
      timers.push(t);
    });
  }

  notes.forEach((n, idx) => {
    const offsetMs = Math.max(0, (n.startMs - baseStartMs) / speed);
    const durSec = Math.max(0.18, Math.min(1.6, (n.durationMs / 1000) / speed));
    const endMs = offsetMs + durSec * 1000;
    if (endMs > maxEndMs) maxEndMs = endMs;

    const t = setTimeout(() => {
      onStep(idx);
      playSingleMelodyNote(n.freq, durSec);
    }, offsetMs);
    timers.push(t);
  });

  const endTimer = setTimeout(() => {
    onStep(null);
    onChordStep?.(null);
  }, maxEndMs + 160);
  timers.push(endTimer);

  return () => {
    timers.forEach((t) => clearTimeout(t));
    onStep(null);
    onChordStep?.(null);
  };
}
