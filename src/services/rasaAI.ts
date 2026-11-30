import { RAGAS_DATABASE, Raga } from '../data/ragas';

export interface RasaAnalysisResult {
  primaryRaga: Raga;
  secondaryRaga: Raga;
  suggestedRagas: Raga[];
  detectedEmotion: string;
  detectedKeywords: string[];
  empatheticReflection: string;
  timeContext: string;
  userPromptPreview: string;
}

// Global browser SpeechRecognition interface
interface IWindow extends Window {
  webkitSpeechRecognition: any;
  SpeechRecognition: any;
}

/**
 * Native Speech-to-Text Listener with Accumulating Transcripts
 */
export class SpeechService {
  private recognition: any = null;
  private isListening: boolean = false;
  private onResultCallback: ((accumulatedText: string, isFinal: boolean) => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;
  private onEndCallback: (() => void) | null = null;
  private basePrefix: string = '';

  constructor() {
    const win = window as unknown as IWindow;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (SpeechRec) {
      this.recognition = new SpeechRec();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        let currentSessionTranscript = '';
        let isFinal = false;

        // Iterate through all results from the current speech session
        for (let i = 0; i < event.results.length; ++i) {
          currentSessionTranscript += event.results[i][0].transcript;
          if (event.results[i].isFinal) isFinal = true;
        }

        const trimmedCurrent = currentSessionTranscript.trim();
        const fullAccumulated = this.basePrefix
          ? `${this.basePrefix} ${trimmedCurrent}`
          : trimmedCurrent;

        if (this.onResultCallback) {
          this.onResultCallback(fullAccumulated, isFinal);
        }
      };

      this.recognition.onerror = (event: any) => {
        if (this.onErrorCallback) {
          this.onErrorCallback(event.error || 'Speech recognition error');
        }
        this.isListening = false;
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (this.onEndCallback) {
          this.onEndCallback();
        }
      };
    }
  }

  public isSupported(): boolean {
    return this.recognition !== null;
  }

  public start(
    existingText: string,
    onResult: (accumulatedText: string, isFinal: boolean) => void,
    onError?: (err: string) => void,
    onEnd?: () => void
  ) {
    if (!this.recognition) {
      if (onError) onError('Speech recognition is not supported in this browser.');
      return;
    }
    if (this.isListening) return;

    this.basePrefix = existingText.trim();
    this.onResultCallback = onResult;
    this.onErrorCallback = onError || null;
    this.onEndCallback = onEnd || null;

    try {
      this.recognition.start();
      this.isListening = true;
    } catch (e) {
      console.warn('Speech start error:', e);
    }
  }

  public stop() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch {}
      this.isListening = false;
    }
  }

  public getIsListening(): boolean {
    return this.isListening;
  }
}

export const speechService = new SpeechService();

/**
 * Get current time of day label and hour
 */
export function getCurrentTimeContext(): { hour: number; label: string; period: string } {
  const now = new Date();
  const hour = now.getHours();

  if (hour >= 5 && hour < 9) {
    return { hour, label: 'Dawn & Early Morning', period: 'Morning Prahar' };
  } else if (hour >= 9 && hour < 12) {
    return { hour, label: 'Late Morning Sun', period: 'Morning Prahar' };
  } else if (hour >= 12 && hour < 16) {
    return { hour, label: 'Bright Afternoon', period: 'Afternoon Prahar' };
  } else if (hour >= 16 && hour < 19) {
    return { hour, label: 'Sunset & Dusk (Sandhya)', period: 'Twilight Prahar' };
  } else if (hour >= 19 && hour < 22) {
    return { hour, label: 'Quiet Evening', period: 'Evening Prahar' };
  } else if (hour >= 22 || hour < 2) {
    return { hour, label: 'Late Night', period: 'Night Prahar' };
  } else {
    return { hour, label: 'Deep Midnight & Pre-Dawn', period: 'Midnight Prahar' };
  }
}

/**
 * Map of phonetic aliases and variations to exact Raag IDs
 */
export const RAGA_NAME_ALIASES: Record<string, string[]> = {
  janasammohini: ['janasammohini', 'jan sammohini', 'jan mohini', 'janmohini', 'janasamohini', 'jan samohini', 'mohini', 'sammohini'],
  bhairav: ['bhairav', 'raag bhairav', 'rag bhairav', 'bhairo', 'ahil bhairav'],
  shivaranjani: ['shivaranjani', 'shivranjani', 'shivarangini', 'shiv ranjani', 'shivranjini'],
  bageshri: ['bageshri', 'bageshree', 'bagesree', 'bagesri', 'raag bageshri'],
  yaman: ['yaman', 'kalyan', 'yaman kalyan', 'aimon', 'yeman'],
  bhairavi: ['bhairavi', 'mishra bhairavi', 'bhairvee', 'bheravi'],
  darbari: ['darbari', 'darbari kanada', 'durbari', 'darbari kannada'],
  kafi: ['kafi', 'raag kafi', 'kaafi'],
  bhopali: ['bhopali', 'bhupali', 'bhoop', 'bhoopali', 'bhupal'],
  malkauns: ['malkauns', 'malkosh', 'malkaus', 'malkosh'],
  khamaj: ['khamaj', 'khamaaj', 'kamach'],
  bilawal: ['bilawal', 'alhaiya bilawal', 'bilaawal', 'bilaval'],
};

/**
 * Detect if text explicitly asks for a particular Raag (e.g. "I want Rag Jan Mohini", "play yaman")
 */
export function findRagaByQuery(rawQuery: string): Raga | null {
  const clean = rawQuery.toLowerCase().trim();
  if (!clean) return null;

  // 1. Remove conversational filler phrases: "i want", "play", "show me", "can you give me", "tune to"
  const stripped = clean
    .replace(/\b(i want|please show|play|search|tune to|give me|find|can i have|show me|look for)\b/gi, '')
    .trim();

  // 2. Check alias map with word boundaries or substring match
  for (const [raagId, aliases] of Object.entries(RAGA_NAME_ALIASES)) {
    for (const alias of aliases) {
      const aliasRegex = new RegExp(`(^|\\b|राग|raag|rag|raga\\s*)${alias}(\\b|$)`, 'i');
      if (aliasRegex.test(clean) || aliasRegex.test(stripped) || clean.includes(alias)) {
        const found = RAGAS_DATABASE.find((r) => r.id === raagId);
        if (found) return found;
      }
    }
  }

  // 3. Check direct names and hindi names in RAGAS_DATABASE
  for (const raga of RAGAS_DATABASE) {
    const nameLower = raga.name.toLowerCase();
    const cleanRagaName = nameLower.replace(/^raag\s+/i, '').trim();
    if (
      clean.includes(cleanRagaName) ||
      stripped.includes(cleanRagaName) ||
      clean.includes(raga.id) ||
      (raga.hindiName && clean.includes(raga.hindiName))
    ) {
      return raga;
    }
  }

  return null;
}

/**
 * Filter and rank Ragas from the database matching an instant search query
 */
export function searchRagas(query: string): Raga[] {
  const clean = query.toLowerCase().trim();
  if (!clean) return RAGAS_DATABASE;

  const stripped = clean.replace(/\b(raag|rag|raga)\b/gi, '').trim();

  return RAGAS_DATABASE.filter((r) => {
    // 1. Check ID and English/Hindi Name
    if (r.id.toLowerCase().includes(clean) || r.id.toLowerCase().includes(stripped)) return true;
    if (r.name.toLowerCase().includes(clean) || r.name.toLowerCase().includes(stripped)) return true;
    if (r.hindiName && r.hindiName.includes(clean)) return true;

    // 2. Check Aliases
    const aliases = RAGA_NAME_ALIASES[r.id] || [];
    if (aliases.some((a) => a.includes(clean) || a.includes(stripped) || clean.includes(a))) return true;

    // 3. Check Thaat and Rasa
    if (r.thaat && r.thaat.toLowerCase().includes(stripped)) return true;
    if (r.rasa && r.rasa.toLowerCase().includes(stripped)) return true;

    // 4. Check Mood Keywords
    if (r.moodKeywords && r.moodKeywords.some((k) => k.toLowerCase().includes(stripped))) return true;

    return false;
  });
}

/**
 * Get curated Raags matching the current exact local hour (Prahar)
 */
export function getRagasForCurrentTime(hour: number = new Date().getHours()): Raga[] {
  const matches = RAGAS_DATABASE.filter((r) => {
    const [startH, endH] = r.idealHours;
    if (startH <= endH) {
      return hour >= startH && hour <= endH;
    } else {
      return hour >= startH || hour <= endH;
    }
  });

  if (matches.length > 0) return matches;

  // Fallback if between edge hours: return relevant daylight or nocturnal raags
  if (hour >= 6 && hour < 18) {
    return RAGAS_DATABASE.filter((r) => ['bilawal', 'bhopali', 'bhairavi', 'bhairav'].includes(r.id));
  } else {
    return RAGAS_DATABASE.filter((r) => ['yaman', 'janasammohini', 'darbari', 'khamaj', 'kafi', 'bageshri', 'shivaranjani'].includes(r.id));
  }
}

/**
 * Analyze user's emotional story & match to authentic Indian Raags
 */
export function analyzeMoodAndMatchRaag(storyText: string): RasaAnalysisResult {
  const textClean = storyText.toLowerCase().trim();
  const timeContext = getCurrentTimeContext();
  const currentHour = timeContext.hour;

  // 1. DIRECT RAGA INTENT MATCH (e.g. "I want Rag Jan Mohini", "play yaman", "search bhairav")
  const directRaga = findRagaByQuery(storyText);
  if (directRaga) {
    const otherRagas = RAGAS_DATABASE.filter((r) => r.id !== directRaga.id);
    return {
      primaryRaga: directRaga,
      secondaryRaga: otherRagas[0] || directRaga,
      suggestedRagas: [directRaga, otherRagas[0], otherRagas[1]].filter(Boolean),
      detectedEmotion: `Raag Found: ${directRaga.name}`,
      detectedKeywords: [directRaga.name, 'Direct Raga Request'],
      empatheticReflection: `Found ${directRaga.name} (${directRaga.hindiName}). ${directRaga.summary}`,
      timeContext: `${timeContext.label} (${timeContext.period})`,
      userPromptPreview: storyText.length > 80 ? storyText.slice(0, 80) + '...' : storyText
    };
  }

  // Emotional keyword scoring maps
  const scores: Record<string, number> = {};
  RAGAS_DATABASE.forEach((r) => {
    scores[r.id] = 0;

    // 1. Time of day affinity (+3.5 points if matches current natural hours)
    const [startH, endH] = r.idealHours;
    if (startH <= endH) {
      if (currentHour >= startH && currentHour <= endH) scores[r.id] += 3.5;
    } else {
      // Overnight range, e.g. 23 to 2
      if (currentHour >= startH || currentHour <= endH) scores[r.id] += 3.5;
    }
  });

  // Emotional Keyword dictionary mapping to specific raag flavors
  const keywordMappings: Record<string, string[]> = {
    yaman: [
      'peace', 'peaceful', 'calm', 'serene', 'sunset', 'evening', 'love', 'grateful',
      'romantic', 'relax', 'relaxed', 'unwind', 'soothing', 'gentle', 'blessed', 'happy', 'sweet'
    ],
    janasammohini: [
      'jan mohini', 'janasammohini', 'jan sammohini', 'sweet', 'charming', 'enchanting', 'romantic', 'graceful', 'intoxicating', 'warmth', 'delight'
    ],
    bhairavi: [
      'sad', 'sadness', 'crying', 'cry', 'tears', 'alone', 'lonely', 'breakup', 'heartbreak',
      'hurt', 'pain', 'exhausted', 'tired', 'drained', 'letting go', 'miss', 'missing', 'longing',
      'nostalgic', 'solace', 'bittersweet', 'melancholy', 'lost', 'burnout', 'traffic', 'stress'
    ],
    bhairav: [
      'bhairav', 'prayer', 'sacred', 'spiritual', 'majestic', 'meditative', 'dawn', 'holy', 'contemplative', 'sunrise'
    ],
    shivaranjani: [
      'shivaranjani', 'shivranjani', 'yearning', 'grief', 'tearful', 'crying', 'weeping', 'heartbroken', 'pathos', 'longing', 'tragedy'
    ],
    bageshri: [
      'bageshri', 'bageshree', 'waiting', 'anticipation', 'beloved', 'intimate', 'tender', 'whisper', 'delicate', 'romance'
    ],
    darbari: [
      'midnight', 'insomnia', 'cant sleep', 'dark', 'heavy', 'existential', 'deep', 'overwhelmed',
      'thoughts', 'overthinking', 'heavy heart', 'anxious', 'alone in the dark', 'hollow', 'storm', 'night'
    ],
    kafi: [
      'rain', 'raining', 'monsoon', 'earth', 'wet', 'blues', 'groove', 'chill', 'playful',
      'coffee', 'cozy', 'winter', 'cloudy', 'jam', 'creative', 'alive', 'vibe'
    ],
    bhopali: [
      'confident', 'inspired', 'hope', 'hopeful', 'clear', 'light', 'clean', 'victorious',
      'triumphant', 'energy', 'fresh', 'proud', 'simple', 'honest', 'uplifted'
    ],
    malkauns: [
      'meditation', 'meditating', 'trance', 'silence', 'silent', 'spiritual', 'mystic', 'mystery',
      'intense', 'focus', 'deep work', 'cosmos', 'universe', 'void', 'hypnotic'
    ],
    khamaj: [
      'warm', 'flirtatious', 'spark', 'cozy', 'crush', 'butterflies', 'charming', 'nostalgia',
      'reminiscing', 'old memories', 'laughter', 'candle', 'date'
    ],
    bilawal: [
      'morning', 'fresh start', 'dawn', 'sunrise', 'wake up', 'motivated', 'gym', 'workout',
      'new day', 'excited', 'ready', 'clarity', 'sunshine', 'bright'
    ]
  };

  const detectedKeywords: string[] = [];

  // Score keywords found in user story
  Object.entries(keywordMappings).forEach(([raagId, words]) => {
    words.forEach((w) => {
      const regex = new RegExp(`\\b${w}\\b`, 'i');
      if (regex.test(textClean)) {
        scores[raagId] = (scores[raagId] || 0) + 2.5;
        if (!detectedKeywords.includes(w)) {
          detectedKeywords.push(w);
        }
      }
    });
  });

  // Sort raags by matched score
  const sortedRaags = [...RAGAS_DATABASE].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));

  const primaryRaga = sortedRaags[0] || RAGAS_DATABASE[0];
  const secondaryRaga = sortedRaags[1] || RAGAS_DATABASE[1];
  const suggestedRagas = sortedRaags.slice(0, 3);

  // Synthesize custom empathetic reflection
  let reflection = '';
  if (primaryRaga.id === 'bhairavi') {
    reflection = 'We sense the weight you’ve been carrying today. Bhairavi is your sanctuary tonight—let its gentle minor notes wrap around your tiredness and bring you solace.';
  } else if (primaryRaga.id === 'janasammohini') {
    reflection = 'You are seeking enchanting sweetness and romantic warmth. Janasammohini weaves an intoxicating, gentle melody that bathes the soul in calm delight.';
  } else if (primaryRaga.id === 'bhairav') {
    reflection = 'You are seeking sacred grounding and deep meditation. Bhairav channels the sovereign dawn stillness that awakens consciousness.';
  } else if (primaryRaga.id === 'shivaranjani') {
    reflection = 'There is a deep, poignant longing in your heart. Shivaranjani touches the tender tears of separation and transforms pathos into haunting beauty.';
  } else if (primaryRaga.id === 'bageshri') {
    reflection = 'You are in a space of tender romantic anticipation. Bageshri embodies the delicate poetry of midnight longing and waiting for the beloved.';
  } else if (primaryRaga.id === 'yaman') {
    reflection = 'You’re seeking peace and emotional warmth. Yaman is the classic evening sunset melody, designed to slow your heartbeat and fill the room with serene gratitude.';
  } else if (primaryRaga.id === 'darbari') {
    reflection = 'Your mind is active and deep in thought late at night. Darbari Kanada was played for midnight emperors to still their racing thoughts into deep royal stillness.';
  } else if (primaryRaga.id === 'kafi') {
    reflection = 'There is an earthy, reflective groove in how you feel. Kafi mirrors the warmth of rain on the windowpane—soulful, grounded, and playfully honest.';
  } else if (primaryRaga.id === 'bhopali') {
    reflection = 'You are seeking clarity and inner confidence. Bhopali clears all clutter with 5 pure, uplifting notes that inspire honest momentum.';
  } else if (primaryRaga.id === 'malkauns') {
    reflection = 'You are in a meditative, searching space. Malkauns takes you beyond everyday surface thoughts into deep midnight stillness.';
  } else if (primaryRaga.id === 'khamaj') {
    reflection = 'There is a warm, nostalgic charm in your feeling. Khamaj weaves sweet memories and romantic warmth like candlelight in a quiet room.';
  } else {
    reflection = 'A fresh energy is calling you. Bilawal mirrors the pure clarity of the morning sun cutting through the mist, ready for a new chapter.';
  }

  let emotionLabel = primaryRaga.rasa;
  if (detectedKeywords.length > 0) {
    emotionLabel = `${detectedKeywords.slice(0, 3).map((w) => w.toUpperCase()).join(' • ')} (${primaryRaga.rasa.split('(')[0].trim()})`;
  }

  return {
    primaryRaga,
    secondaryRaga,
    suggestedRagas,
    detectedEmotion: emotionLabel,
    detectedKeywords,
    empatheticReflection: reflection,
    timeContext: `${timeContext.label} (${timeContext.period})`,
    userPromptPreview: storyText.length > 80 ? storyText.slice(0, 80) + '...' : storyText
  };
}
