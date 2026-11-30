export interface Raga {
  id: string;
  name: string;
  hindiName: string;
  prahar: string;
  timeOfDay: string;
  idealHours: [number, number]; // [startHour, endHour] in 24h
  rasa: string; // The primary aesthetic emotion
  moodKeywords: string[];
  summary: string;
  poeticReflection: string;
  westernAnchor: 'C Major' | 'A Minor';
  baseRootKey: 'C' | 'A';
  westernScaleName: string;
  theSimpleTwist: string;
  ascendingRule: string;
  descendingRule: string;
  ascendingIntervals: number[]; // Interval offsets for climbing up
  descendingIntervals: number[]; // Interval offsets for falling down
  ascendingRoman: string; // Western Roman numerals for ascending scale
  descendingRoman: string; // Western Roman numerals for descending scale
  scaleRoman: string[]; // Western Roman numerals for scale degrees
  soulNote: {
    note: string;
    swara: string;
    description: string;
  };
  soulNoteOffset: number; // Semitone offset from Root (Sa)
  tanpuraTuning: 'Pa' | 'Ma' | 'Ni';
  scaleIntervals: string[]; // e.g. ["1", "2", "3", "#4", "5", "6", "7"]
  scaleIntervalOffsets: number[]; // Semitone offsets from Root (Sa)
  scaleNotesAtC: string[]; // notes when Root is C or A
  fretboardPositionsAtC: { string: number; fret: number; note: string; isSoulNote?: boolean; isRoot?: boolean }[];
  signatureRiff: {
    title: string;
    tabDisplay: string[];
    notes: string[];
    frequenciesAtC: number[];
    durations: number[];
    guitarTip: string;
  };
  // Classical Raga Grammar & Anatomy:
  thaat: string;
  thaatMode: string;
  jati: string;
  jatiSummary: string;
  vadi: {
    swara: string;
    roman: string;
    offset: number;
    role: string;
  };
  samvadi: {
    swara: string;
    roman: string;
    offset: number;
    role: string;
  };
  varjit: {
    swaras: string[];
    offsets: number[];
    scope: 'Always Forbidden' | 'Ascending Only' | 'Direct Ascent Avoided' | 'None (All 7 Notes)';
    rule: string;
  };
  nyas: {
    swaras: string[];
    offsets: number[];
    rule: string;
  };
}

export const CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];

export const SEMITONES_MAP: Record<string, number> = {
  'C': 0, 'C#': 1, 'Db': 1,
  'D': 2, 'D#': 3, 'Eb': 3,
  'E': 4,
  'F': 5, 'F#': 6, 'Gb': 6,
  'G': 7, 'G#': 8, 'Ab': 8,
  'A': 9, 'A#': 10, 'Bb': 10,
  'B': 11
};

export const RAGAS_DATABASE: Raga[] = [
  {
    id: 'yaman',
    name: 'Raag Yaman',
    hindiName: 'राग यमन',
    prahar: '1st Prahar of Night (Prathama Prahara)',
    timeOfDay: 'Evening & Sunset (6:00 PM – 9:00 PM)',
    idealHours: [18, 21],
    rasa: 'Shringara (Romantic Devotion) & Shanta (Peace)',
    moodKeywords: ['peaceful', 'romantic', 'evening', 'relaxed', 'grateful', 'sunset', 'unwinding', 'serene', 'love', 'bliss', 'calm'],
    summary: 'The queen of evening serenity. Dissolves the day’s tension into quiet romantic gratitude.',
    poeticReflection: 'As the twilight settles, let the warmth of Yaman melt away the noise of the day into tranquil gratitude.',
    westernAnchor: 'C Major',
    baseRootKey: 'C',
    westernScaleName: 'Lydian Mode',
    theSimpleTwist: 'Take the Major scale you know, but sharpen the 4th note (play #4 instead of 4).',
    ascendingRule: 'Skip Root (Sa) & 5th (Pa): Start on 7th and glide upward',
    descendingRule: 'Full cascade cascading down all 8 notes',
    ascendingIntervals: [11, 2, 4, 6, 9, 11, 0],
    descendingIntervals: [0, 11, 9, 7, 6, 4, 2, 0],
    ascendingRoman: 'VII → II → III → ♯IV → VI → VII → I',
    descendingRoman: 'I → VII → VI → V → ♯IV → III → II → I',
    scaleRoman: ['I', 'II', 'III', '♯IV', 'V', 'VI', 'VII'],
    soulNote: {
      note: 'E',
      swara: 'Ga (Gandhar)',
      description: 'Rest your melody on Ga (Major 3rd). Let it linger and bloom with a gentle vibrato.'
    },
    soulNoteOffset: 4,
    tanpuraTuning: 'Pa',
    scaleIntervals: ['1', '2', '3', '#4', '5', '6', '7'],
    scaleIntervalOffsets: [0, 2, 4, 6, 7, 9, 11],
    scaleNotesAtC: ['C', 'D', 'E', 'F#', 'G', 'A', 'B'],
    fretboardPositionsAtC: [
      { string: 5, fret: 3, note: 'C', isRoot: true },
      { string: 5, fret: 5, note: 'D' },
      { string: 4, fret: 2, note: 'E', isSoulNote: true },
      { string: 4, fret: 4, note: 'F#' },
      { string: 4, fret: 5, note: 'G' },
      { string: 3, fret: 2, note: 'A' },
      { string: 3, fret: 4, note: 'B' },
      { string: 3, fret: 5, note: 'C', isRoot: true },
      { string: 2, fret: 3, note: 'D' },
      { string: 2, fret: 5, note: 'E', isSoulNote: true },
      { string: 1, fret: 2, note: 'F#' },
      { string: 1, fret: 3, note: 'G' },
    ],
    signatureRiff: {
      title: 'The Golden Twilight Glide',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------0--3/5--3---------|',
        'G|---2/4------------4--2---|',
        'D|-------------------------|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['B3', 'D4', 'E4', 'D4', 'B3', 'A3', 'E4'],
      frequenciesAtC: [246.94, 293.66, 329.63, 293.66, 246.94, 220.00, 329.63],
      durations: [0.4, 0.4, 0.8, 0.4, 0.4, 0.5, 1.0],
      guitarTip: 'Slide smoothly into the Ga note and let it breathe with slow finger vibrato.'
    },
    thaat: 'Kalyan',
    thaatMode: 'Lydian Mode (♯4)',
    jati: 'Sampurna - Sampurna',
    jatiSummary: 'Full 7-note Lydian framework with zigzag ascent',
    vadi: {
      swara: 'Ga (Gandhar)',
      roman: 'III',
      offset: 4,
      role: 'King Note — Linger with gentle warmth and vibrato'
    },
    samvadi: {
      swara: 'Ni (Nishad)',
      roman: 'VII',
      offset: 11,
      role: 'Consort Note — Leads upward resolution to Ga'
    },
    varjit: {
      swaras: ['Sa (Ascent)', 'Pa (Ascent)'],
      offsets: [0, 7],
      scope: 'Ascending Only',
      rule: 'Avoid initiating ascending runs on Sa or Pa; start on Ni (7th) instead.'
    },
    nyas: {
      swaras: ['Ga', 'Pa', 'Ni'],
      offsets: [4, 7, 11],
      rule: 'Rest and cadence your guitar licks on Ga (3rd), Pa (5th), or Ni (7th).'
    }
  },
  {
    id: 'bhairavi',
    name: 'Raag Bhairavi',
    hindiName: 'राग भैरवी',
    prahar: 'Morning (or Universal Closing Raag)',
    timeOfDay: 'Early Morning (6:00 AM – 9:00 AM) or Anytime for Solace',
    idealHours: [5, 9],
    rasa: 'Karuna (Tender Pathos) & Vairagya (Detachment/Solace)',
    moodKeywords: ['sad', 'longing', 'melancholy', 'heartbroken', 'lonely', 'solace', 'bittersweet', 'acceptance', 'letting go', 'nostalgic', 'exhausted', 'tired'],
    summary: 'The ultimate solace for a heavy heart. Converts sadness into timeless poetic acceptance.',
    poeticReflection: 'When words fail to carry grief, Bhairavi opens an ancient sanctuary where longing turns into peaceful acceptance.',
    westernAnchor: 'A Minor',
    baseRootKey: 'A',
    westernScaleName: 'Phrygian Mode',
    theSimpleTwist: 'Take the Minor scale you know, but flatten the 2nd note (play b2 instead of 2).',
    ascendingRule: 'Climb with care through all Phrygian intervals',
    descendingRule: 'Full expressive descent: linger tenderly on ♭2 before resolving to Root',
    ascendingIntervals: [0, 1, 3, 5, 7, 8, 10, 0],
    descendingIntervals: [0, 10, 8, 7, 5, 3, 1, 0],
    ascendingRoman: 'I → ♭II → ♭III → IV → V → ♭VI → ♭VII → I',
    descendingRoman: 'I → ♭VII → ♭VI → V → IV → ♭III → ♭II → I',
    scaleRoman: ['I', '♭II', '♭III', 'IV', 'V', '♭VI', '♭VII'],
    soulNote: {
      note: 'C',
      swara: 'Ga (Komal Gandhar)',
      description: 'Linger on Komal Ga (Minor 3rd). Slide gently up from bRe into bGa to create that weeping sitar Meend.'
    },
    soulNoteOffset: 3,
    tanpuraTuning: 'Ma',
    scaleIntervals: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
    scaleIntervalOffsets: [0, 1, 3, 5, 7, 8, 10],
    scaleNotesAtC: ['A', 'Bb', 'C', 'D', 'E', 'F', 'G'],
    fretboardPositionsAtC: [
      { string: 5, fret: 0, note: 'A', isRoot: true },
      { string: 5, fret: 1, note: 'Bb' },
      { string: 5, fret: 3, note: 'C', isSoulNote: true },
      { string: 4, fret: 0, note: 'D' },
      { string: 4, fret: 2, note: 'E' },
      { string: 4, fret: 3, note: 'F' },
      { string: 3, fret: 0, note: 'G' },
      { string: 3, fret: 2, note: 'A', isRoot: true },
      { string: 2, fret: 3, note: 'D' },
      { string: 2, fret: 1, note: 'C', isSoulNote: true },
      { string: 1, fret: 1, note: 'F' },
      { string: 1, fret: 0, note: 'E' }
    ],
    signatureRiff: {
      title: 'Tears into Peace',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------------------------|',
        'G|---2---0h2p0-------------|',
        'D|--------------3---2--0---|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['A3', 'G3', 'A3', 'G3', 'F3', 'E3', 'D3', 'A3'],
      frequenciesAtC: [220.00, 196.00, 220.00, 196.00, 174.61, 164.81, 146.83, 220.00],
      durations: [0.5, 0.3, 0.3, 0.3, 0.5, 0.6, 0.8, 1.0],
      guitarTip: 'Play the bRe to bGa transition with a subtle slide or micro-hammer to evoke the authentic weeping Meend of the sitar.'
    },
    thaat: 'Bhairavi',
    thaatMode: 'Phrygian Mode (♭2, ♭3, ♭6, ♭7)',
    jati: 'Sampurna - Sampurna',
    jatiSummary: 'Full 7-note Phrygian scale of tender solace',
    vadi: {
      swara: 'Ma (Madhyam)',
      roman: 'IV',
      offset: 5,
      role: 'King Note — Deep compassionate resting pillar'
    },
    samvadi: {
      swara: 'Sa (Shadj)',
      roman: 'I',
      offset: 0,
      role: 'Consort Note — Foundational home anchor'
    },
    varjit: {
      swaras: ['None'],
      offsets: [],
      scope: 'None (All 7 Notes)',
      rule: 'No forbidden notes — all 7 chromatic modal notes are embraced.'
    },
    nyas: {
      swaras: ['Sa', 'Ga (♭3)', 'Pa (5)'],
      offsets: [0, 3, 7],
      rule: 'Conclude longing melodies on Sa, flat 3rd (♭Ga), or 5th (Pa).'
    }
  },
  {
    id: 'darbari',
    name: 'Raag Darbari Kanada',
    hindiName: 'राग दरबारी कान्हड़ा',
    prahar: 'Midnight (Madhyaratra)',
    timeOfDay: 'Deep Midnight (11:00 PM – 2:00 AM)',
    idealHours: [23, 2],
    rasa: 'Gambhira (Solemn Majesty) & Karuna (Profound Solitude)',
    moodKeywords: ['midnight', 'insomnia', 'deep', 'existential', 'philosophical', 'quiet', 'solemn', 'alone', 'overwhelmed', 'thoughtful', 'heavy', 'dark'],
    summary: 'Created for Emperor Akbar’s midnight court to still an overburdened emperor’s mind into deep sleep.',
    poeticReflection: 'When the world is asleep and your thoughts feel loud, Darbari grounds the storm with majestic royal gravity.',
    westernAnchor: 'A Minor',
    baseRootKey: 'A',
    westernScaleName: 'Natural Minor with Oscillating 3rd & 6th',
    theSimpleTwist: 'Take the Minor scale, but apply a slow, wide vibrato on the flat 3rd (bGa) and flat 6th (bDha).',
    ascendingRule: 'Climb with majestic royal gravity',
    descendingRule: 'Gliding descent with slow undulations on ♭3 and ♭6',
    ascendingIntervals: [0, 2, 3, 5, 7, 8, 10, 0],
    descendingIntervals: [0, 10, 8, 7, 5, 3, 2, 0],
    ascendingRoman: 'I → II → ♭III → IV → V → ♭VI → ♭VII → I',
    descendingRoman: 'I → ♭VII → ♭VI → V → IV → ♭III → II → I',
    scaleRoman: ['I', 'II', '♭III', 'IV', 'V', '♭VI', '♭VII'],
    soulNote: {
      note: 'D',
      swara: 'Ma (Madhyam)',
      description: 'Anchor on Madhyam (Perfect 4th). Its deep resonant gravity stills the mind instantly.'
    },
    soulNoteOffset: 5,
    tanpuraTuning: 'Pa',
    scaleIntervals: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    scaleIntervalOffsets: [0, 2, 3, 5, 7, 8, 10],
    scaleNotesAtC: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    fretboardPositionsAtC: [
      { string: 5, fret: 0, note: 'A', isRoot: true },
      { string: 5, fret: 2, note: 'B' },
      { string: 5, fret: 3, note: 'C' },
      { string: 4, fret: 0, note: 'D', isSoulNote: true },
      { string: 4, fret: 2, note: 'E' },
      { string: 4, fret: 3, note: 'F' },
      { string: 3, fret: 0, note: 'G' },
      { string: 3, fret: 2, note: 'A', isRoot: true },
      { string: 2, fret: 3, note: 'D', isSoulNote: true },
    ],
    signatureRiff: {
      title: 'Midnight Majesty',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------------------------|',
        'G|---2---0-----------------|',
        'D|----------3~---2---0-----|',
        'A|----------------------0--|',
        'E|-------------------------|'
      ],
      notes: ['A3', 'G3', 'F3', 'E3', 'D3', 'A2'],
      frequenciesAtC: [220.00, 196.00, 174.61, 164.81, 146.83, 110.00],
      durations: [0.6, 0.4, 0.8, 0.5, 0.8, 1.2],
      guitarTip: 'Do not rush. Hit the bDha note and vibrate the string slowly up and down like a heavy swinging bell.'
    },
    thaat: 'Asavari',
    thaatMode: 'Natural Minor / Aeolian Mode (♭3, ♭6, ♭7)',
    jati: 'Sampurna - Sampurna (Vakra)',
    jatiSummary: 'Heptatonic with undulating meends and heavy vibrato',
    vadi: {
      swara: 'Re (Rishabh)',
      roman: 'II',
      offset: 2,
      role: 'King Note — Royal, heavy sustained note'
    },
    samvadi: {
      swara: 'Pa (Pancham)',
      roman: 'V',
      offset: 7,
      role: 'Consort Note — Majestic anchoring consonant'
    },
    varjit: {
      swaras: ['Direct Ascent'],
      offsets: [],
      scope: 'Direct Ascent Avoided',
      rule: 'Avoid straight ladder-like climbs; weave undulating meends (glides) across notes.'
    },
    nyas: {
      swaras: ['Re (2)', 'Pa (5)', 'Sa (1)'],
      offsets: [2, 7, 0],
      rule: 'Rest phrases heavily on Re (2nd) or Pa (5th) with deep vibrato.'
    }
  },
  {
    id: 'kafi',
    name: 'Raag Kafi',
    hindiName: 'राग काफी',
    prahar: 'Late Night (or Monsoon Rain)',
    timeOfDay: 'Late Evening & Night (9:00 PM – Midnight)',
    idealHours: [21, 24],
    rasa: 'Shringara (Sensual Playfulness) & Ananda (Earthy Joy)',
    moodKeywords: ['rain', 'earthy', 'playful', 'sensual', 'groove', 'creative', 'flowing', 'alive', 'cozy', 'warm', 'jamming'],
    summary: 'The soulful folk-blues of India. Rich, earthy, and spontaneous—the exact scale Carlos Santana made famous.',
    poeticReflection: 'Like the smell of wet earth after the first shower, Kafi awakens an effortless, playful groove.',
    westernAnchor: 'A Minor',
    baseRootKey: 'A',
    westernScaleName: 'Dorian Mode',
    theSimpleTwist: 'Take the Minor scale you know, but raise the 6th note (play natural 6th instead of b6).',
    ascendingRule: 'Climb with rhythmic Dorian swing',
    descendingRule: 'Descend effortlessly through bluesy Dorian colors',
    ascendingIntervals: [0, 2, 3, 5, 7, 9, 10, 0],
    descendingIntervals: [0, 10, 9, 7, 5, 3, 2, 0],
    ascendingRoman: 'I → II → ♭III → IV → V → VI → ♭VII → I',
    descendingRoman: 'I → ♭VII → VI → V → IV → ♭III → II → I',
    scaleRoman: ['I', 'II', '♭III', 'IV', 'V', 'VI', '♭VII'],
    soulNote: {
      note: 'E',
      swara: 'Pa (Pancham)',
      description: 'Linger on the 5th (Pa). It gives the scale its solid, joyous heartbeat.'
    },
    soulNoteOffset: 7,
    tanpuraTuning: 'Pa',
    scaleIntervals: ['1', '2', 'b3', '4', '5', '6', 'b7'],
    scaleIntervalOffsets: [0, 2, 3, 5, 7, 9, 10],
    scaleNotesAtC: ['A', 'B', 'C', 'D', 'E', 'F#', 'G'],
    fretboardPositionsAtC: [
      { string: 5, fret: 0, note: 'A', isRoot: true },
      { string: 5, fret: 2, note: 'B' },
      { string: 5, fret: 3, note: 'C' },
      { string: 4, fret: 0, note: 'D' },
      { string: 4, fret: 2, note: 'E', isSoulNote: true },
      { string: 4, fret: 4, note: 'F#' },
      { string: 3, fret: 0, note: 'G' },
      { string: 3, fret: 2, note: 'A', isRoot: true },
    ],
    signatureRiff: {
      title: 'Monsoon Rain Stroll',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------------------------|',
        'G|-------0---2/4---2-------|',
        'D|---0h2---------------2---|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['D3', 'E3', 'G3', 'B3', 'A3', 'E3'],
      frequenciesAtC: [146.83, 164.81, 196.00, 246.94, 220.00, 164.81],
      durations: [0.3, 0.4, 0.4, 0.6, 0.5, 0.9],
      guitarTip: 'Add a little rhythmic bounce and syncopation—this is the quintessential groove raag.'
    },
    thaat: 'Kafi',
    thaatMode: 'Dorian Mode (♭3, ♮6, ♭7)',
    jati: 'Sampurna - Sampurna',
    jatiSummary: 'Full 7-note Heptatonic with bright natural 6th',
    vadi: {
      swara: 'Pa (Pancham)',
      roman: 'V',
      offset: 7,
      role: 'King Note — Uplifting devotional center'
    },
    samvadi: {
      swara: 'Sa (Shadj)',
      roman: 'I',
      offset: 0,
      role: 'Consort Note — Grounded tonal center'
    },
    varjit: {
      swaras: ['None'],
      offsets: [],
      scope: 'None (All 7 Notes)',
      rule: 'All 7 Dorian notes are active without omission.'
    },
    nyas: {
      swaras: ['Sa', 'Ga (♭3)', 'Pa (5)', 'Re (2)'],
      offsets: [0, 3, 7, 2],
      rule: 'Cadence on Pa (5th) or Sa (Root) for sweet resolution.'
    }
  },
  {
    id: 'bhopali',
    name: 'Raag Bhopali',
    hindiName: 'राग भोपाली',
    prahar: 'Evening (Sandhya Prakash)',
    timeOfDay: 'Evening (7:00 PM – 10:00 PM)',
    idealHours: [19, 22],
    rasa: 'Bhakti (Uplifting Devotion) & Shanta (Calm Confidence)',
    moodKeywords: ['confident', 'inspired', 'hopeful', 'clear', 'uplifted', 'simple', 'honest', 'victorious', 'triumphant', 'happy'],
    summary: 'Pure, uncluttered grace. Built on just 5 notes with no dissonances—every single note sounds heavenly.',
    poeticReflection: 'When you strip away complexity, simplicity shines. Bhopali clears the fog and fills you with warm confidence.',
    westernAnchor: 'C Major',
    baseRootKey: 'C',
    westernScaleName: 'Major Pentatonic',
    theSimpleTwist: 'Take the Major scale, but omit the 4th (Ma) and 7th (Ni). Play just 1 - 2 - 3 - 5 - 6.',
    ascendingRule: 'Pure Pentatonic climb (omit 4th & 7th, no half-steps)',
    descendingRule: 'Graceful Pentatonic cascade',
    ascendingIntervals: [0, 2, 4, 7, 9, 0],
    descendingIntervals: [0, 9, 7, 4, 2, 0],
    ascendingRoman: 'I → II → III → V → VI → I',
    descendingRoman: 'I → VI → V → III → II → I',
    scaleRoman: ['I', 'II', 'III', 'V', 'VI'],
    soulNote: {
      note: 'E',
      swara: 'Ga (Gandhar)',
      description: 'Linger on Ga (Major 3rd). It gives Bhopali its bright, noble character.'
    },
    soulNoteOffset: 4,
    tanpuraTuning: 'Pa',
    scaleIntervals: ['1', '2', '3', '5', '6'],
    scaleIntervalOffsets: [0, 2, 4, 7, 9],
    scaleNotesAtC: ['C', 'D', 'E', 'G', 'A'],
    fretboardPositionsAtC: [
      { string: 5, fret: 3, note: 'C', isRoot: true },
      { string: 5, fret: 5, note: 'D' },
      { string: 4, fret: 2, note: 'E', isSoulNote: true },
      { string: 4, fret: 5, note: 'G' },
      { string: 3, fret: 2, note: 'A' },
      { string: 3, fret: 5, note: 'C', isRoot: true },
      { string: 2, fret: 3, note: 'D' },
      { string: 2, fret: 5, note: 'E', isSoulNote: true },
      { string: 1, fret: 3, note: 'G' },
      { string: 1, fret: 5, note: 'A' }
    ],
    signatureRiff: {
      title: 'Noble Dawn of Confidence',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------------------------|',
        'G|---------2---4/5---4--2--|',
        'D|---2--5------------------|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['E3', 'G3', 'A3', 'C4', 'B3', 'A3'],
      frequenciesAtC: [164.81, 196.00, 220.00, 261.63, 246.94, 220.00],
      durations: [0.4, 0.4, 0.5, 0.7, 0.4, 0.9],
      guitarTip: 'Every note here is resonant and harmonically sweet. Let each string ring out fully.'
    },
    thaat: 'Kalyan',
    thaatMode: 'Major Pentatonic (1, 2, 3, 5, 6)',
    jati: 'Audav - Audav',
    jatiSummary: '5 Notes Up, 5 Notes Down (Zero half-steps)',
    vadi: {
      swara: 'Ga (Gandhar)',
      roman: 'III',
      offset: 4,
      role: 'King Note — Bright radiant core note'
    },
    samvadi: {
      swara: 'Dha (Dhaivat)',
      roman: 'VI',
      offset: 9,
      role: 'Consort Note — Joyful uplifting counterpart'
    },
    varjit: {
      swaras: ['Ma (4th)', 'Ni (7th)'],
      offsets: [5, 11],
      scope: 'Always Forbidden',
      rule: 'Strictly avoid the 4th (Ma) and 7th (Ni) — never play them in Bhopali.'
    },
    nyas: {
      swaras: ['Ga (3)', 'Dha (6)', 'Sa (1)'],
      offsets: [4, 9, 0],
      rule: 'Land phrases on Ga (Major 3rd) or Dha (Major 6th).'
    }
  },
  {
    id: 'malkauns',
    name: 'Raag Malkauns',
    hindiName: 'राग मालकौंस',
    prahar: 'Late Night (Tritiya Prahara)',
    timeOfDay: 'Midnight to Pre-Dawn (12:00 AM – 3:00 AM)',
    idealHours: [0, 3],
    rasa: 'Vira (Heroic Depth) & Shanta (Meditative Trance)',
    moodKeywords: ['trance', 'meditation', 'ancient', 'mystical', 'night', 'hypnotic', 'intense', 'deep', 'spiritual', 'silent'],
    summary: 'One of the most ancient ragas in human history. Pure midnight mysticism with raw emotional power.',
    poeticReflection: 'Under the vast, silent night sky, Malkauns draws you inward into a quiet, unwavering trance.',
    westernAnchor: 'A Minor',
    baseRootKey: 'A',
    westernScaleName: 'Minor Pentatonic with flat 6th',
    theSimpleTwist: 'Take Minor Pentatonic, but omit the 2nd (Re) and 5th (Pa). Play only 1 - b3 - 4 - b6 - b7.',
    ascendingRule: 'Ancient 5-note climb (omit 2nd & 5th)',
    descendingRule: 'Meditative descent through 5 deep notes',
    ascendingIntervals: [0, 3, 5, 8, 10, 0],
    descendingIntervals: [0, 10, 8, 5, 3, 0],
    ascendingRoman: 'I → ♭III → IV → ♭VI → ♭VII → I',
    descendingRoman: 'I → ♭VII → ♭VI → IV → ♭III → I',
    scaleRoman: ['I', '♭III', 'IV', '♭VI', '♭VII'],
    soulNote: {
      note: 'D',
      swara: 'Ma (Madhyam)',
      description: 'Linger on Madhyam (4th). It acts as the magnetic center of gravity in the darkness.'
    },
    soulNoteOffset: 5,
    tanpuraTuning: 'Ma',
    scaleIntervals: ['1', 'b3', '4', 'b6', 'b7'],
    scaleIntervalOffsets: [0, 3, 5, 8, 10],
    scaleNotesAtC: ['A', 'C', 'D', 'F', 'G'],
    fretboardPositionsAtC: [
      { string: 5, fret: 0, note: 'A', isRoot: true },
      { string: 5, fret: 3, note: 'C' },
      { string: 4, fret: 0, note: 'D', isSoulNote: true },
      { string: 4, fret: 3, note: 'F' },
      { string: 3, fret: 0, note: 'G' },
      { string: 3, fret: 2, note: 'A', isRoot: true },
      { string: 2, fret: 1, note: 'C' },
      { string: 2, fret: 3, note: 'D', isSoulNote: true },
    ],
    signatureRiff: {
      title: 'The Mystic Trance',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------------------------|',
        'G|---2---0-----------------|',
        'D|----------3---0/2--------|',
        'A|-------------------3--0--|',
        'E|-------------------------|'
      ],
      notes: ['A3', 'G3', 'F3', 'D3', 'C3', 'A2'],
      frequenciesAtC: [220.00, 196.00, 174.61, 146.83, 130.81, 110.00],
      durations: [0.6, 0.4, 0.8, 0.5, 0.5, 1.2],
      guitarTip: 'Notice there is no 5th note (Pa). This absence gives Malkauns its mysterious, bottomless feel.'
    },
    thaat: 'Bhairavi',
    thaatMode: 'Minor Pentatonic with ♭6 (1, ♭3, 4, ♭6, ♭7)',
    jati: 'Audav - Audav',
    jatiSummary: '5 Notes Up, 5 Notes Down (Midnight Trance)',
    vadi: {
      swara: 'Ma (Madhyam)',
      roman: 'IV',
      offset: 5,
      role: 'King Note — Deep contemplative stillness'
    },
    samvadi: {
      swara: 'Sa (Shadj)',
      roman: 'I',
      offset: 0,
      role: 'Consort Note — Infinite ground silence'
    },
    varjit: {
      swaras: ['Re (2nd)', 'Pa (5th)'],
      offsets: [2, 7],
      scope: 'Always Forbidden',
      rule: 'Strictly omit the 2nd (Re) and 5th (Pa) — never touch them in Malkauns.'
    },
    nyas: {
      swaras: ['Ma (4)', 'Sa (1)', 'Ga (♭3)'],
      offsets: [5, 0, 3],
      rule: 'Conclude solemn phrases on Ma (4th) or Sa (Root).'
    }
  },
  {
    id: 'khamaj',
    name: 'Raag Khamaj',
    hindiName: 'राग खमाज',
    prahar: 'Late Evening (Dwitiya Prahara)',
    timeOfDay: 'Late Evening (8:00 PM – 11:00 PM)',
    idealHours: [20, 23],
    rasa: 'Shringara (Sensual Sweetness & Flirtatious Warmth)',
    moodKeywords: ['warm', 'flirtatious', 'sweet', 'nostalgic', 'cozy', 'romantic', 'charming', 'relaxed', 'playful'],
    summary: 'The ultimate Thumri raag. Warm, romantic, and charming, shifting between two colors of the 7th note.',
    poeticReflection: 'Like laughing with an old flame by candlelight, Khamaj is filled with warmth, charm, and sweet longing.',
    westernAnchor: 'C Major',
    baseRootKey: 'C',
    westernScaleName: 'Mixolydian with Dual 7ths',
    theSimpleTwist: 'Play Major going up (using natural 7th), but coming down, switch to flat 7th (bNi).',
    ascendingRule: 'Climb using natural 7th (omit 2nd)',
    descendingRule: 'Descend using sweet flat 7th (♭VII)',
    ascendingIntervals: [0, 4, 5, 7, 9, 11, 0],
    descendingIntervals: [0, 10, 9, 7, 5, 4, 2, 0],
    ascendingRoman: 'I → III → IV → V → VI → VII → I',
    descendingRoman: 'I → ♭VII → VI → V → IV → III → II → I',
    scaleRoman: ['I', 'II', 'III', 'IV', 'V', 'VI', '♭VII / VII'],
    soulNote: {
      note: 'E',
      swara: 'Ga (Gandhar)',
      description: 'Linger on Ga (Major 3rd). It gives Khamaj its sweet, golden warmth.'
    },
    soulNoteOffset: 4,
    tanpuraTuning: 'Ni',
    scaleIntervals: ['1', '2', '3', '4', '5', '6', 'b7/7'],
    scaleIntervalOffsets: [0, 2, 4, 5, 7, 9, 10, 11],
    scaleNotesAtC: ['C', 'D', 'E', 'F', 'G', 'A', 'Bb/B'],
    fretboardPositionsAtC: [
      { string: 5, fret: 3, note: 'C', isRoot: true },
      { string: 4, fret: 2, note: 'E', isSoulNote: true },
      { string: 4, fret: 3, note: 'F' },
      { string: 4, fret: 5, note: 'G' },
      { string: 3, fret: 2, note: 'A' },
      { string: 3, fret: 3, note: 'Bb' },
      { string: 3, fret: 4, note: 'B' },
      { string: 3, fret: 5, note: 'C', isRoot: true },
    ],
    signatureRiff: {
      title: 'Candlelight Thumri',
      tabDisplay: [
        'e|-------------------------|',
        'B|---1---------------------|',
        'G|-------3---2---0---------|',
        'D|-------------------3--2--|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['C4', 'Bb3', 'A3', 'G3', 'F3', 'E3'],
      frequenciesAtC: [261.63, 233.08, 220.00, 196.00, 174.61, 164.81],
      durations: [0.5, 0.4, 0.5, 0.4, 0.5, 1.0],
      guitarTip: 'Notice the contrast: natural 7th when climbing upward, sweet flat 7th when trickling down.'
    },
    thaat: 'Khamaj',
    thaatMode: 'Mixolydian with Dual 7ths',
    jati: 'Shadav - Sampurna',
    jatiSummary: '6 Notes Up (omit Re), 7 Notes Down',
    vadi: {
      swara: 'Ga (Gandhar)',
      roman: 'III',
      offset: 4,
      role: 'King Note — Sensual romantic inflection point'
    },
    samvadi: {
      swara: 'Ni (Nishad)',
      roman: 'VII',
      offset: 11,
      role: 'Consort Note — Playful dual-7th partner'
    },
    varjit: {
      swaras: ['Re (Ascending)'],
      offsets: [2],
      scope: 'Ascending Only',
      rule: 'Skip Re in climbing upward; use Natural 7th going up, Flat 7th falling down.'
    },
    nyas: {
      swaras: ['Ga (3)', 'Ni (7)', 'Pa (5)'],
      offsets: [4, 11, 7],
      rule: 'Rest phrases on Ga (3rd) or Pa (5th).'
    }
  },
  {
    id: 'bilawal',
    name: 'Raag Bilawal',
    hindiName: 'राग बिलावल',
    prahar: 'Morning (Prathama Prahara)',
    timeOfDay: 'Bright Morning (7:00 AM – 10:00 AM)',
    idealHours: [7, 10],
    rasa: 'Shanta (Peaceful Clarity) & Utsaha (Morning Energy)',
    moodKeywords: ['fresh', 'morning', 'energy', 'clear', 'optimistic', 'awakening', 'bright', 'grateful', 'starting', 'new'],
    summary: 'The mother scale of Indian music—the exact pristine Major scale, celebrating dawn and clarity.',
    poeticReflection: 'As the sun cuts through the morning mist, Bilawal clears the mental canvas with pure, untouched light.',
    westernAnchor: 'C Major',
    baseRootKey: 'C',
    westernScaleName: 'Natural Major Scale (Ionian)',
    theSimpleTwist: 'No twists needed! It is the exact natural Major scale you already know by heart.',
    ascendingRule: 'Pure natural Major scale climb',
    descendingRule: 'Pure natural Major scale descent',
    ascendingIntervals: [0, 2, 4, 5, 7, 9, 11, 0],
    descendingIntervals: [0, 11, 9, 7, 5, 4, 2, 0],
    ascendingRoman: 'I → II → III → IV → V → VI → VII → I',
    descendingRoman: 'I → VII → VI → V → IV → III → II → I',
    scaleRoman: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'],
    soulNote: {
      note: 'D',
      swara: 'Re (Rishabh)',
      description: 'Linger on Re (Major 2nd). It gently greets the day with youthful anticipation.'
    },
    soulNoteOffset: 2,
    tanpuraTuning: 'Pa',
    scaleIntervals: ['1', '2', '3', '4', '5', '6', '7'],
    scaleIntervalOffsets: [0, 2, 4, 5, 7, 9, 11],
    scaleNotesAtC: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    fretboardPositionsAtC: [
      { string: 5, fret: 3, note: 'C', isRoot: true },
      { string: 5, fret: 5, note: 'D', isSoulNote: true },
      { string: 4, fret: 2, note: 'E' },
      { string: 4, fret: 3, note: 'F' },
      { string: 4, fret: 5, note: 'G' },
      { string: 3, fret: 2, note: 'A' },
      { string: 3, fret: 4, note: 'B' },
      { string: 3, fret: 5, note: 'C', isRoot: true }
    ],
    signatureRiff: {
      title: 'Morning Awakening',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------0---1-------------|',
        'G|---2-----------2---0-----|',
        'D|----------------------2--|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['A3', 'B3', 'C4', 'A3', 'G3', 'E3'],
      frequenciesAtC: [220.00, 246.94, 261.63, 220.00, 196.00, 164.81],
      durations: [0.4, 0.4, 0.6, 0.4, 0.4, 0.9],
      guitarTip: 'Play with a light, crisp touch. Let the open strings shimmer over the Tanpura drone.'
    },
    thaat: 'Bilawal',
    thaatMode: 'Major / Ionian Mode',
    jati: 'Shadav - Sampurna',
    jatiSummary: '6 Notes Up (indirect 4th), 7 Notes Down',
    vadi: {
      swara: 'Dha (Dhaivat)',
      roman: 'VI',
      offset: 9,
      role: 'King Note — Luminous morning optimism'
    },
    samvadi: {
      swara: 'Ga (Gandhar)',
      roman: 'III',
      offset: 4,
      role: 'Consort Note — Sweet foundational support'
    },
    varjit: {
      swaras: ['Ma (Direct Ascent)'],
      offsets: [5],
      scope: 'Direct Ascent Avoided',
      rule: 'Avoid playing straight direct Ma in ascending runs; curve around it.'
    },
    nyas: {
      swaras: ['Sa (1)', 'Ga (3)', 'Pa (5)', 'Dha (6)'],
      offsets: [0, 4, 7, 9],
      rule: 'Land phrases on Dha (6th), Ga (3rd), or Sa (Root).'
    }
  },
  {
    id: 'janasammohini',
    name: 'Raag Janasammohini (Jan Mohini)',
    hindiName: 'राग जनसंमोहिनी',
    prahar: '2nd Prahar of Night (Dvitiya Prahara)',
    timeOfDay: 'Late Evening & Night (9:00 PM – 12:00 AM)',
    idealHours: [21, 24],
    rasa: 'Shringara (Romantic Devotion) & Shanta (Peaceful Sweetness)',
    moodKeywords: ['jan mohini', 'janasammohini', 'jan sammohini', 'janmohini', 'rag jan mohini', 'raag jan mohini', 'sweet', 'romantic', 'charming', 'enchanting', 'peaceful', 'night', 'graceful', 'soothing', 'devotion', 'calm', 'serenity'],
    summary: 'An enchanting, intensely sweet night raag. Blends the joyful lift of Kalyan with the open warmth of Khamaj, omitting Madhyam.',
    poeticReflection: 'When the night deepens, Janasammohini weaves an intoxicating, gentle sweetness—like moonlight glistening on calm water.',
    westernAnchor: 'C Major',
    baseRootKey: 'C',
    westernScaleName: 'Mixolydian Pentatonic (Major without 4th, with ♭7)',
    theSimpleTwist: 'Play a standard Major scale, but omit the 4th note (F) entirely, and flatten the 7th note (use B♭ instead of B).',
    ascendingRule: 'S R G P D n Ṡ (Hexatonic ascent omitting Ma)',
    descendingRule: 'Ṡ n D P G R S (Descending cascade without Ma)',
    ascendingIntervals: [0, 2, 4, 7, 9, 10, 12],
    descendingIntervals: [12, 10, 9, 7, 4, 2, 0],
    ascendingRoman: 'I → II → III → V → VI → ♭VII → I',
    descendingRoman: 'I → ♭VII → VI → V → III → II → I',
    scaleRoman: ['I', 'II', 'III', 'V', 'VI', '♭VII'],
    soulNote: {
      note: 'E',
      swara: 'Ga (Gandhar)',
      description: 'Ga is the radiant emotional heart of Janasammohini. Lingering on Ga imparts an unmistakable romantic sweetness.'
    },
    soulNoteOffset: 4,
    tanpuraTuning: 'Pa',
    scaleIntervals: ['1', '2', '3', '5', '6', 'b7'],
    scaleIntervalOffsets: [0, 2, 4, 7, 9, 10],
    scaleNotesAtC: ['C', 'D', 'E', 'G', 'A', 'Bb'],
    fretboardPositionsAtC: [
      { string: 5, fret: 3, note: 'C', isRoot: true },
      { string: 5, fret: 5, note: 'D' },
      { string: 4, fret: 2, note: 'E', isSoulNote: true },
      { string: 4, fret: 5, note: 'G' },
      { string: 3, fret: 2, note: 'A' },
      { string: 3, fret: 3, note: 'Bb' },
      { string: 3, fret: 5, note: 'C', isRoot: true },
      { string: 2, fret: 3, note: 'D' },
      { string: 2, fret: 5, note: 'E', isSoulNote: true },
      { string: 1, fret: 3, note: 'G' },
      { string: 1, fret: 5, note: 'A' },
      { string: 1, fret: 6, note: 'Bb' },
    ],
    signatureRiff: {
      title: 'Enchanting Moonlight Glide',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------1--3/5--3---------|',
        'G|---0h2------------2--0---|',
        'D|-------------------------|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['G3', 'A3', 'C4', 'E4', 'D4', 'A3', 'G3'],
      frequenciesAtC: [196.00, 220.00, 261.63, 329.63, 293.66, 220.00, 196.00],
      durations: [0.4, 0.4, 0.5, 0.8, 0.4, 0.4, 0.9],
      guitarTip: 'Glide smoothly from Re (D) up to Ga (E). Emphasize the wide leap over the omitted 4th note to highlight Janasammohini’s distinct fragrance.'
    },
    thaat: 'Kalyan / Khamaj',
    thaatMode: 'Hexatonic Mixolydian (1-2-3-5-6-♭7)',
    jati: 'Shadav - Shadav (6 Notes Ascending & Descending)',
    jatiSummary: '6-note framework omitting Madhyam (Ma) with Komal Nishad (♭7)',
    vadi: {
      swara: 'Ga (Gandhar)',
      roman: 'III',
      offset: 4,
      role: 'King Note — Emotional center evoking sweet romantic devotion'
    },
    samvadi: {
      swara: 'Dha (Dhaivat)',
      roman: 'VI',
      offset: 9,
      role: 'Consort Note — Expansive upper resolution'
    },
    varjit: {
      swaras: ['Ma (Madhyam / 4th)'],
      offsets: [5],
      scope: 'Always Forbidden',
      rule: 'Strictly avoid Madhyam (F); omitting Ma is the defining signature of Janasammohini.'
    },
    nyas: {
      swaras: ['Ga', 'Pa', 'Sa'],
      offsets: [4, 7, 0],
      rule: 'Linger and conclude phrases on Ga (3rd) and Pa (5th).'
    }
  },
  {
    id: 'bhairav',
    name: 'Raag Bhairav',
    hindiName: 'राग भैरव',
    prahar: '1st Prahar of Day / Dawn (Prathama Prahara)',
    timeOfDay: 'Dawn & Sunrise (4:00 AM – 7:00 AM)',
    idealHours: [4, 7],
    rasa: 'Shanta (Deep Serenity), Bhakti (Sacred Devotion) & Majesty',
    moodKeywords: ['bhairav', 'raag bhairav', 'rag bhairav', 'dawn', 'morning', 'sunrise', 'devotion', 'spiritual', 'prayer', 'sacred', 'meditative', 'majestic', 'calm', 'peace'],
    summary: 'The grand primordial morning raag. Awaken consciousness with deep contemplative dignity and solemn peace.',
    poeticReflection: 'In the stillness before the sun rises, Bhairav calls forth a sacred, meditative presence that clears all worldly noise.',
    westernAnchor: 'C Major',
    baseRootKey: 'C',
    westernScaleName: 'Double Harmonic Major (Major with ♭2 and ♭6)',
    theSimpleTwist: 'Play a Major scale, but flatten both the 2nd (D♭) and 6th (A♭) notes, letting them vibrate slowly.',
    ascendingRule: 'S r G M P d N Ṡ (Full 7-note ascent with Komal Re & Komal Dha)',
    descendingRule: 'Ṡ N d P M G r S (Descending cascade with vibrating Komal Dha & Re)',
    ascendingIntervals: [0, 1, 4, 5, 7, 8, 11, 12],
    descendingIntervals: [12, 11, 8, 7, 5, 4, 1, 0],
    ascendingRoman: 'I → ♭II → III → IV → V → ♭VI → VII → I',
    descendingRoman: 'I → VII → ♭VI → V → IV → III → ♭II → I',
    scaleRoman: ['I', '♭II', 'III', 'IV', 'V', '♭VI', 'VII'],
    soulNote: {
      note: 'Ab',
      swara: 'Dha (Komal Dhaivat)',
      description: 'Komal Dhaivat (♭6) is oscillated with a slow, sacred microtonal wave (andolan) that defines Bhairav.'
    },
    soulNoteOffset: 8,
    tanpuraTuning: 'Pa',
    scaleIntervals: ['1', 'b2', '3', '4', '5', 'b6', '7'],
    scaleIntervalOffsets: [0, 1, 4, 5, 7, 8, 11],
    scaleNotesAtC: ['C', 'Db', 'E', 'F', 'G', 'Ab', 'B'],
    fretboardPositionsAtC: [
      { string: 5, fret: 3, note: 'C', isRoot: true },
      { string: 5, fret: 4, note: 'Db' },
      { string: 4, fret: 2, note: 'E' },
      { string: 4, fret: 3, note: 'F' },
      { string: 4, fret: 5, note: 'G' },
      { string: 3, fret: 1, note: 'Ab', isSoulNote: true },
      { string: 3, fret: 4, note: 'B' },
      { string: 3, fret: 5, note: 'C', isRoot: true },
      { string: 2, fret: 2, note: 'Db' },
      { string: 2, fret: 5, note: 'E' },
      { string: 1, fret: 1, note: 'F' },
      { string: 1, fret: 3, note: 'G' },
      { string: 1, fret: 4, note: 'Ab', isSoulNote: true },
    ],
    signatureRiff: {
      title: 'Dawn of Sacred Stillness',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------1--2~--1----------|',
        'G|---0h1-----------1~--0---|',
        'D|-------------------------|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['C4', 'Db4', 'E4', 'F4', 'Db4', 'C4'],
      frequenciesAtC: [261.63, 277.18, 329.63, 349.23, 277.18, 261.63],
      durations: [0.5, 0.8, 0.4, 0.5, 0.8, 1.2],
      guitarTip: 'Use a slow, wide vibrato on Komal Re (D♭) and Komal Dha (A♭) without rushing.'
    },
    thaat: 'Bhairav',
    thaatMode: 'Double Harmonic Major (1-♭2-3-4-5-♭6-7)',
    jati: 'Sampurna - Sampurna (7 Notes Ascending & Descending)',
    jatiSummary: 'Full 7-note classical dawn framework with oscillating Komal Re and Dha',
    vadi: {
      swara: 'Dha (Komal Dhaivat)',
      roman: '♭VI',
      offset: 8,
      role: 'King Note — Slow, deep oscillating wave (andolan)'
    },
    samvadi: {
      swara: 'Re (Komal Rishabh)',
      roman: '♭II',
      offset: 1,
      role: 'Consort Note — Delicate vibrato-laden resolve to Sa'
    },
    varjit: {
      swaras: ['None (Sampurna)'],
      offsets: [],
      scope: 'None (All 7 Notes)',
      rule: 'All seven notes are utilized; the key is the slow, oscillating delivery of Re and Dha.'
    },
    nyas: {
      swaras: ['Sa', 'Re', 'Pa', 'Dha'],
      offsets: [0, 1, 7, 8],
      rule: 'Rest and hold on Komal Re (♭2) and Komal Dha (♭6) with gentle oscillation.'
    }
  },
  {
    id: 'shivaranjani',
    name: 'Raag Shivaranjani',
    hindiName: 'राग शिवरंजनी',
    prahar: '3rd Prahar of Night (Tritiya Prahara)',
    timeOfDay: 'Midnight & Deep Night (11:00 PM – 2:00 AM)',
    idealHours: [23, 2],
    rasa: 'Karuna (Soulful Pathos, Deep Yearning) & Heartfelt Beauty',
    moodKeywords: ['shivaranjani', 'shivranjani', 'rag shivranjani', 'raag shivaranjani', 'melancholy', 'sad', 'yearning', 'soulful', 'heartbreak', 'emotional', 'pathos', 'tearful', 'crying', 'nostalgia', 'deep', 'grief'],
    summary: 'The ultimate song of poignant longing. Five notes that pierce the heart with poetic tenderness and soulful tears.',
    poeticReflection: 'When you are missing someone deeply in the quiet of midnight, Shivaranjani gives voice to the unspoken ache in your heart.',
    westernAnchor: 'C Major',
    baseRootKey: 'C',
    westernScaleName: 'Pentatonic with Minor 3rd (1-2-♭3-5-6)',
    theSimpleTwist: 'Play the Major Pentatonic scale, but flatten the 3rd note (use E♭ instead of E) to unlock deep emotional pathos.',
    ascendingRule: 'S R g P D Ṡ (Omit 4th & 7th notes completely)',
    descendingRule: 'Ṡ D P g R S (5-note descending cascade with weeping Komal Ga)',
    ascendingIntervals: [0, 2, 3, 7, 9, 12],
    descendingIntervals: [12, 9, 7, 3, 2, 0],
    ascendingRoman: 'I → II → ♭III → V → VI → I',
    descendingRoman: 'I → VI → V → ♭III → II → I',
    scaleRoman: ['I', 'II', '♭III', 'V', 'VI'],
    soulNote: {
      note: 'Eb',
      swara: 'Ga (Komal Gandhar)',
      description: 'Komal Ga (♭3) carries the entire emotional weight of Shivaranjani. Touch it with a tender weeping bend from Re.'
    },
    soulNoteOffset: 3,
    tanpuraTuning: 'Pa',
    scaleIntervals: ['1', '2', 'b3', '5', '6'],
    scaleIntervalOffsets: [0, 2, 3, 7, 9],
    scaleNotesAtC: ['C', 'D', 'Eb', 'G', 'A'],
    fretboardPositionsAtC: [
      { string: 5, fret: 3, note: 'C', isRoot: true },
      { string: 5, fret: 5, note: 'D' },
      { string: 4, fret: 1, note: 'Eb', isSoulNote: true },
      { string: 4, fret: 5, note: 'G' },
      { string: 3, fret: 2, note: 'A' },
      { string: 3, fret: 5, note: 'C', isRoot: true },
      { string: 2, fret: 3, note: 'D' },
      { string: 2, fret: 4, note: 'Eb', isSoulNote: true },
      { string: 1, fret: 3, note: 'G' },
      { string: 1, fret: 5, note: 'A' },
    ],
    signatureRiff: {
      title: 'Tears of Midnight Longing',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------1--3/4\\3----------|',
        'G|---0h2----------2--0-----|',
        'D|-------------------------|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['G3', 'A3', 'C4', 'Eb4', 'D4', 'A3', 'G3'],
      frequenciesAtC: [196.00, 220.00, 261.63, 311.13, 293.66, 220.00, 196.00],
      durations: [0.4, 0.4, 0.5, 0.8, 0.4, 0.5, 1.0],
      guitarTip: 'Slide from Re (D) up to Komal Ga (E♭) and slowly release back to Re for an authentic vocal cry.'
    },
    thaat: 'Kafi',
    thaatMode: 'Audav Pentatonic (1-2-♭3-5-6)',
    jati: 'Audav - Audav (5 Notes Ascending & Descending)',
    jatiSummary: 'Strictly 5-note pentatonic omitting both Madhyam (4) and Nishad (7)',
    vadi: {
      swara: 'Pa (Pancham)',
      roman: 'V',
      offset: 7,
      role: 'King Note — Solid anchor of stability in the storm of emotion'
    },
    samvadi: {
      swara: 'Sa (Shadja)',
      roman: 'I',
      offset: 0,
      role: 'Consort Note — Grounding home tonic'
    },
    varjit: {
      swaras: ['Ma (4th)', 'Ni (7th)'],
      offsets: [5, 11],
      scope: 'Always Forbidden',
      rule: 'Never play Madhyam (4) or Nishad (7); keeping the scale purely to 5 notes creates its poignant yearning.'
    },
    nyas: {
      swaras: ['Ga (komal)', 'Pa', 'Sa'],
      offsets: [3, 7, 0],
      rule: 'Pause gently on Komal Ga (♭3) to let the pathos resonate.'
    }
  },
  {
    id: 'bageshri',
    name: 'Raag Bageshri',
    hindiName: 'राग बागेश्री',
    prahar: '2nd Prahar of Night (Dvitiya Prahara)',
    timeOfDay: 'Midnight & Late Night (10:00 PM – 1:00 AM)',
    idealHours: [22, 1],
    rasa: 'Shringara (Romantic Longing, Waiting for the Beloved)',
    moodKeywords: ['bageshri', 'bageshree', 'raag bageshri', 'rag bageshri', 'waiting', 'longing', 'romantic', 'late night', 'midnight', 'tender', 'poetic', 'yearning', 'intimate', 'sweet'],
    summary: 'The tender midnight poetry of anticipation. Expresses the delicate romance of waiting for someone you love.',
    poeticReflection: 'In the quiet midnight hours, Bageshri captures that tender space between longing and sweet romantic reunion.',
    westernAnchor: 'A Minor',
    baseRootKey: 'C',
    westernScaleName: 'Dorian Framework without 5th in Ascent',
    theSimpleTwist: 'Play a natural minor/Dorian scale with a Major 6th, but skip the 5th note (G) during upward melodies.',
    ascendingRule: 'S g M D n Ṡ (Omit Re and Pa in ascent)',
    descendingRule: 'Ṡ n D M g R S (Include Re and Komal Ga; subtle touch of Pa in descent)',
    ascendingIntervals: [0, 3, 5, 9, 10, 12],
    descendingIntervals: [12, 10, 9, 5, 3, 2, 0],
    ascendingRoman: 'I → ♭III → IV → VI → ♭VII → I',
    descendingRoman: 'I → ♭VII → VI → IV → ♭III → II → I',
    scaleRoman: ['I', 'II', '♭III', 'IV', 'VI', '♭VII'],
    soulNote: {
      note: 'F',
      swara: 'Ma (Shuddha Madhyam)',
      description: 'Madhyam (IV) is the radiant jewel of Bageshri. Rest on Ma with a warm, blooming vibrato.'
    },
    soulNoteOffset: 5,
    tanpuraTuning: 'Ma',
    scaleIntervals: ['1', '2', 'b3', '4', '6', 'b7'],
    scaleIntervalOffsets: [0, 2, 3, 5, 9, 10],
    scaleNotesAtC: ['C', 'D', 'Eb', 'F', 'A', 'Bb'],
    fretboardPositionsAtC: [
      { string: 5, fret: 3, note: 'C', isRoot: true },
      { string: 5, fret: 5, note: 'D' },
      { string: 4, fret: 1, note: 'Eb' },
      { string: 4, fret: 3, note: 'F', isSoulNote: true },
      { string: 3, fret: 2, note: 'A' },
      { string: 3, fret: 3, note: 'Bb' },
      { string: 3, fret: 5, note: 'C', isRoot: true },
      { string: 2, fret: 3, note: 'D' },
      { string: 2, fret: 4, note: 'Eb' },
      { string: 1, fret: 1, note: 'F', isSoulNote: true },
      { string: 1, fret: 5, note: 'A' },
      { string: 1, fret: 6, note: 'Bb' },
    ],
    signatureRiff: {
      title: 'Whisper of the Beloved',
      tabDisplay: [
        'e|-------------------------|',
        'B|-------1--1/3------------|',
        'G|---0h1--------3--1--0----|',
        'D|-------------------------|',
        'A|-------------------------|',
        'E|-------------------------|'
      ],
      notes: ['C4', 'Eb4', 'F4', 'A4', 'F4', 'Eb4', 'D4', 'C4'],
      frequenciesAtC: [261.63, 311.13, 349.23, 440.00, 349.23, 311.13, 293.66, 261.63],
      durations: [0.4, 0.4, 0.8, 0.5, 0.4, 0.4, 0.5, 0.9],
      guitarTip: 'Rest your melody on Shuddha Ma (F), letting it ring out with gentle romantic resonance.'
    },
    thaat: 'Kafi',
    thaatMode: 'Audav - Sampurna (Dorian Framework)',
    jati: 'Audav - Sampurna (5 Notes Ascent, 7 Notes Descent)',
    jatiSummary: 'Ascends omitting Re and Pa; descends with graceful inclusion of Re and gentle Pa',
    vadi: {
      swara: 'Ma (Shuddha Madhyam)',
      roman: 'IV',
      offset: 5,
      role: 'King Note — Luminous center of quiet midnight romance'
    },
    samvadi: {
      swara: 'Sa (Shadja)',
      roman: 'I',
      offset: 0,
      role: 'Consort Note — Grounding tonic base'
    },
    varjit: {
      swaras: ['Re (Ascent)', 'Pa (Ascent)'],
      offsets: [2, 7],
      scope: 'Ascending Only',
      rule: 'Skip Re and Pa in ascending phrases (S g M D n Ṡ); Pa is weak and only touched in descent.'
    },
    nyas: {
      swaras: ['Ma', 'Dha', 'Ga (komal)'],
      offsets: [5, 9, 3],
      rule: 'Conclude and sustain your phrases on Madhyam (4th) for authentic Bageshri mood.'
    }
  }
];

/**
 * Get scale notes for any chosen root key
 */
export function getTransposedNotes(raga: Raga, rootKey: string): string[] {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  return raga.scaleIntervalOffsets.map((offset) => CHROMATIC_NOTES[(rootSemi + offset) % 12]);
}

/**
 * Get ascending notes (Aaroh) in Western notation for any chosen root key
 */
export function getTransposedAscendingNotes(raga: Raga, rootKey: string): string[] {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  return raga.ascendingIntervals.map((i) => CHROMATIC_NOTES[(rootSemi + i) % 12]);
}

/**
 * Get descending notes (Avroh) in Western notation for any chosen root key
 */
export function getTransposedDescendingNotes(raga: Raga, rootKey: string): string[] {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  return raga.descendingIntervals.map((i) => CHROMATIC_NOTES[(rootSemi + i) % 12]);
}

/**
 * Get dynamic twist explanation in the chosen root key
 */
export function getTransposedTwist(raga: Raga, rootKey: string): string {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  const getNote = (semi: number) => CHROMATIC_NOTES[(rootSemi + semi) % 12];

  switch (raga.id) {
    case 'yaman':
      return `Take the ${rootKey} Major scale, but sharpen the 4th note: play ${getNote(6)} (#4) instead of ${getNote(5)}.`;
    case 'bhairavi':
      return `Take the ${rootKey} Minor scale, but flatten the 2nd note: play ${getNote(1)} (♭2) instead of ${getNote(2)}.`;
    case 'darbari':
      return `Take the ${rootKey} Minor scale, and apply a slow, wide vibrato on the flat 3rd (${getNote(3)}) and flat 6th (${getNote(8)}).`;
    case 'kafi':
      return `Take the ${rootKey} Minor scale, but raise the 6th note: play natural ${getNote(9)} instead of ${getNote(8)}.`;
    case 'bhopali':
      return `Take the ${rootKey} Major scale, but omit the 4th (${getNote(5)}) and 7th (${getNote(11)}). Play just 5 notes: ${getNote(0)} - ${getNote(2)} - ${getNote(4)} - ${getNote(7)} - ${getNote(9)}.`;
    case 'malkauns':
      return `Take ${rootKey} Minor Pentatonic, but omit the 2nd and 5th. Play only: ${getNote(0)} - ${getNote(3)} - ${getNote(5)} - ${getNote(8)} - ${getNote(10)}.`;
    case 'khamaj':
      return `Play ${rootKey} Major going up (using natural ${getNote(11)}), but coming down switch to flat 7th (${getNote(10)}).`;
    case 'bilawal':
      return `No twists needed! It is the exact pristine natural ${rootKey} Major scale you already know by heart.`;
    default:
      return raga.theSimpleTwist;
  }
}

/**
 * Get Soul Note (Vadi) for any chosen root key
 */
export function getTransposedSoulNote(raga: Raga, rootKey: string): { note: string; swara: string; description: string } {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  const soulNoteName = CHROMATIC_NOTES[(rootSemi + raga.soulNoteOffset) % 12];
  return {
    note: soulNoteName,
    swara: raga.soulNote.swara,
    description: raga.soulNote.description
  };
}

/**
 * Get Transposed Vadi Swara (King Note) with Western Roman & Note Name
 */
export function getTransposedVadi(raga: Raga, rootKey: string): {
  note: string;
  swara: string;
  roman: string;
  role: string;
  offset: number;
} {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  const note = CHROMATIC_NOTES[(rootSemi + raga.vadi.offset) % 12];
  return {
    note,
    swara: raga.vadi.swara,
    roman: raga.vadi.roman,
    role: raga.vadi.role,
    offset: raga.vadi.offset
  };
}

/**
 * Get Transposed Samvadi Swara (Queen / Consort Note) with Western Roman & Note Name
 */
export function getTransposedSamvadi(raga: Raga, rootKey: string): {
  note: string;
  swara: string;
  roman: string;
  role: string;
  offset: number;
} {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  const note = CHROMATIC_NOTES[(rootSemi + raga.samvadi.offset) % 12];
  return {
    note,
    swara: raga.samvadi.swara,
    roman: raga.samvadi.roman,
    role: raga.samvadi.role,
    offset: raga.samvadi.offset
  };
}

/**
 * Get Transposed Varjit Swaras (Omitted / Forbidden Notes) in the current Root Key
 */
export function getTransposedVarjit(raga: Raga, rootKey: string): {
  notes: string[];
  swaras: string[];
  scope: string;
  rule: string;
} {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  const notes = raga.varjit.offsets.map((off) => CHROMATIC_NOTES[(rootSemi + off) % 12]);
  return {
    notes,
    swaras: raga.varjit.swaras,
    scope: raga.varjit.scope,
    rule: raga.varjit.rule
  };
}

/**
 * Get Transposed Nyas Swaras (Landing / Resolution Notes) in the current Root Key
 */
export function getTransposedNyas(raga: Raga, rootKey: string): {
  notes: string[];
  swaras: string[];
  rule: string;
} {
  const rootSemi = SEMITONES_MAP[rootKey] ?? 0;
  const notes = raga.nyas.offsets.map((off) => CHROMATIC_NOTES[(rootSemi + off) % 12]);
  return {
    notes,
    swaras: raga.nyas.swaras,
    rule: raga.nyas.rule
  };
}

/**
 * Dynamically transpose guitar tablature display for any chosen root key
 */
export function getTransposedRiffTab(raga: Raga, targetRootKey: string): string[] {
  const baseSemi = SEMITONES_MAP[raga.baseRootKey] ?? 0;
  const targetSemi = SEMITONES_MAP[targetRootKey] ?? 0;
  let shift = targetSemi - baseSemi;

  while (shift < -2) shift += 12;
  while (shift > 9) shift -= 12;

  return raga.signatureRiff.tabDisplay.map((line) => {
    return line.replace(/(\d+)/g, (match) => {
      const originalFret = parseInt(match, 10);
      let transposedFret = originalFret + shift;
      if (transposedFret < 0) transposedFret += 12;
      return transposedFret.toString();
    });
  });
}

/**
 * Dynamically transpose audio playback frequencies for any chosen root key
 */
export function getTransposedRiffFrequencies(raga: Raga, targetRootKey: string): number[] {
  const baseSemi = SEMITONES_MAP[raga.baseRootKey] ?? 0;
  const targetSemi = SEMITONES_MAP[targetRootKey] ?? 0;
  const semitoneDiff = targetSemi - baseSemi;
  const factor = Math.pow(2, semitoneDiff / 12);
  return raga.signatureRiff.frequenciesAtC.map((f) => f * factor);
}
