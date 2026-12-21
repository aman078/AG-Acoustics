import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Mic,
  Square,
  Play,
  Pause,
  RotateCcw,
  BookmarkPlus,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Guitar,
  Volume2,
  Music,
  Headphones,
  X
} from 'lucide-react';
import { detectPitchMPM, getRMSVolume } from '../audio/pitchDetection';
import { CHROMATIC_NOTES } from '../data/ragas';
import {
  CapturedNote,
  SavedMelodyIdea,
  HumMelodyTracker,
  midiToNoteInfo,
  getIndianSargamForPitch,
  analyzeMelodyScaleAndRaags,
  detectSongKeyAndChords,
  mapMelodyToGuitarFrets,
  playSingleMelodyNote,
  playCapturedMelody,
} from '../audio/melodyCapture';
import { getChordVoicings, strumChordVoicing } from './ChordLibraryModal';
import { saveHumAudioBlob, getHumAudioBlob, deleteHumAudioBlob } from '../services/humStorage';
import { useGlobalRecorder } from '../services/globalRecorder';

interface MelodyStudioProps {
  referenceA4?: number;
}

const STORAGE_KEY = 'agsoft_melody_ideas_v1';

export const MelodyStudio: React.FC<MelodyStudioProps> = ({ referenceA4 = 440 }) => {
  const { isRecording: isGlobalRecording, stopRecording: stopGlobalRecording } = useGlobalRecorder();
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [rmsLevel, setRmsLevel] = useState(0);
  const [liveMidi, setLiveMidi] = useState<number | null>(null);

  const [capturedNotes, setCapturedNotes] = useState<CapturedNote[]>([]);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [currentIdeaId, setCurrentIdeaId] = useState<string | null>(null);
  const [autoSavedNotice, setAutoSavedNotice] = useState<string | null>(null);

  const [rootKey, setRootKey] = useState<string>('C');
  const [notationMode, setNotationMode] = useState<'both' | 'western' | 'sargam'>('both');
  const [showGuitarFrets, setShowGuitarFrets] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [playingNoteIndex, setPlayingNoteIndex] = useState<number | null>(null);
  const [playingChordBarIndex, setPlayingChordBarIndex] = useState<number | null>(null);
  const [inspectedChord, setInspectedChord] = useState<string | null>(null);

  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [playbackMode, setPlaybackMode] = useState<'none' | 'notes' | 'chords_melody'>('none');
  const [copied, setCopied] = useState(false);
  const [ideaTitle, setIdeaTitle] = useState('');

  const [savedIdeas, setSavedIdeas] = useState<SavedMelodyIdea[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioBufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number | null>(null);
  const trackerRef = useRef<HumMelodyTracker>(new HumMelodyTracker());
  const startTimeRef = useRef<number>(0);
  const timerIntervalRef = useRef<any>(null);

  // Voice playback & recorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const pendingSaveIdeaIdRef = useRef<string | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const cancelSynthRef = useRef<(() => void) | null>(null);
  const recordedAudioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    recordedAudioUrlRef.current = recordedAudioUrl;
  }, [recordedAudioUrl]);

  const cleanupRecordingResources = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const stopAllPlayback = useCallback(() => {
    if (cancelSynthRef.current) {
      cancelSynthRef.current();
      cancelSynthRef.current = null;
    }
    setPlaybackMode('none');
    setPlayingNoteIndex(null);
    setPlayingChordBarIndex(null);

    if (voiceAudioRef.current) {
      try {
        voiceAudioRef.current.pause();
        voiceAudioRef.current.currentTime = 0;
      } catch {}
    }
    setIsPlayingVoice(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupRecordingResources();
      stopAllPlayback();
      if (recordedAudioUrlRef.current) {
        URL.revokeObjectURL(recordedAudioUrlRef.current);
      }
    };
  }, [cleanupRecordingResources, stopAllPlayback]);

  // Persist saved ideas metadata cleanly in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIdeas));
    } catch {}
  }, [savedIdeas]);

  const strumGuitarChord = useCallback((chordName: string) => {
    const voicings = getChordVoicings(chordName);
    if (voicings && voicings.length > 0) {
      strumChordVoicing(voicings[0].frets, voicings[0].baseFret);
    }
  }, []);

  const stopRecording = useCallback(() => {
    const elapsedMs = performance.now() - startTimeRef.current;
    const finalNotes = trackerRef.current.finish(elapsedMs);
    setCapturedNotes(finalNotes);

    if (finalNotes.length > 0) {
      const harmony = detectSongKeyAndChords(finalNotes);
      const scaleInfo = analyzeMelodyScaleAndRaags(finalNotes, harmony?.keyRoot || rootKey);
      const resolvedRoot = harmony?.keyRoot || scaleInfo?.suggestedRootKey || rootKey;
      setRootKey(resolvedRoot);

      const newId = `idea-${Date.now()}`;
      pendingSaveIdeaIdRef.current = newId;
      setCurrentIdeaId(newId);

      const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const title = `Song Idea (${harmony?.displayKey || resolvedRoot}) • ${timeLabel}`;
      setIdeaTitle(title);

      const autoSavedIdea: SavedMelodyIdea = {
        id: newId,
        title,
        createdAt: Date.now(),
        rootKey: resolvedRoot,
        keyLabel: harmony?.displayKey || resolvedRoot,
        chords: harmony?.uniqueChords || [],
        hasAudio: !!mediaRecorderRef.current,
        notes: finalNotes,
      };

      setSavedIdeas((prev) => [autoSavedIdea, ...prev].slice(0, 30));
      setAutoSavedNotice('Auto-saved voice, notes & chords offline');
      setTimeout(() => setAutoSavedNotice(null), 3200);
    }

    cleanupRecordingResources();
    setIsRecording(false);
    setLiveMidi(null);
    setRmsLevel(0);
  }, [cleanupRecordingResources, rootKey]);

  const startRecording = async () => {
    if (isGlobalRecording) {
      stopGlobalRecording();
    }
    stopAllPlayback();
    setMicError(null);
    setInspectedChord(null);
    setCurrentIdeaId(null);
    pendingSaveIdeaIdRef.current = null;
    setIdeaTitle('');

    if (recordedAudioUrlRef.current) {
      URL.revokeObjectURL(recordedAudioUrlRef.current);
      setRecordedAudioUrl(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      micStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);
      analyserRef.current = analyser;
      audioBufferRef.current = new Float32Array(analyser.fftSize) as Float32Array<ArrayBuffer>;

      recordedChunksRef.current = [];
      if (typeof MediaRecorder !== 'undefined') {
        try {
          const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', ''];
          let chosenMime = '';
          for (const mime of mimeCandidates) {
            if (!mime || MediaRecorder.isTypeSupported(mime)) {
              chosenMime = mime;
              break;
            }
          }
          const recorder = chosenMime
            ? new MediaRecorder(stream, { mimeType: chosenMime })
            : new MediaRecorder(stream);

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              recordedChunksRef.current.push(ev.data);
            }
          };
          recorder.onstop = () => {
            if (recordedChunksRef.current.length > 0) {
              const blob = new Blob(recordedChunksRef.current, {
                type: recorder.mimeType || 'audio/webm',
              });
              const url = URL.createObjectURL(blob);
              setRecordedAudioUrl(url);

              const saveId = pendingSaveIdeaIdRef.current;
              if (saveId) {
                saveHumAudioBlob(saveId, blob);
                setSavedIdeas((prev) =>
                  prev.map((item) => (item.id === saveId ? { ...item, hasAudio: true } : item))
                );
              }
            }
          };
          recorder.start(250);
          mediaRecorderRef.current = recorder;
        } catch {
          mediaRecorderRef.current = null;
        }
      }

      trackerRef.current.reset();
      setCapturedNotes([]);
      setElapsedSec(0);
      startTimeRef.current = performance.now();
      setIsRecording(true);

      timerIntervalRef.current = setInterval(() => {
        const secs = Math.floor((performance.now() - startTimeRef.current) / 1000);
        setElapsedSec(secs);
        if (secs >= 60) {
          stopRecording();
        }
      }, 250);

      const processFrame = () => {
        if (!analyserRef.current || !audioBufferRef.current || !audioCtxRef.current) return;

        analyserRef.current.getFloatTimeDomainData(audioBufferRef.current);
        const rms = getRMSVolume(audioBufferRef.current);
        setRmsLevel(rms);

        const mpm = detectPitchMPM(
          audioBufferRef.current,
          audioCtxRef.current.sampleRate,
          0.62,
          70,
          1050
        );

        const elapsedMs = performance.now() - startTimeRef.current;
        const result = trackerRef.current.processFrame(
          mpm ? mpm.frequency : null,
          mpm ? mpm.clarity : 0,
          rms,
          elapsedMs,
          referenceA4
        );

        setLiveMidi(result.currentMidi);
        setCapturedNotes(result.notes);

        rafRef.current = requestAnimationFrame(processFrame);
      };

      rafRef.current = requestAnimationFrame(processFrame);
    } catch (err: any) {
      setMicError(err?.message || 'Microphone access denied or unavailable.');
      cleanupRecordingResources();
      setIsRecording(false);
    }
  };

  const scaleMatch = useMemo(() => {
    return analyzeMelodyScaleAndRaags(capturedNotes, rootKey);
  }, [capturedNotes, rootKey]);

  const songHarmony = useMemo(() => {
    return detectSongKeyAndChords(capturedNotes, rootKey);
  }, [capturedNotes, rootKey]);

  const guitarFrets = useMemo(() => {
    return mapMelodyToGuitarFrets(capturedNotes);
  }, [capturedNotes]);

  const handleToggleVoicePlayback = () => {
    if (!recordedAudioUrl) return;

    if (isPlayingVoice && voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current.currentTime = 0;
      setIsPlayingVoice(false);
      return;
    }

    stopAllPlayback();
    const audio = new Audio(recordedAudioUrl);
    voiceAudioRef.current = audio;
    audio.onended = () => setIsPlayingVoice(false);
    audio.onerror = () => setIsPlayingVoice(false);
    audio.play().then(() => setIsPlayingVoice(true)).catch(() => setIsPlayingVoice(false));
  };

  const handleToggleMelodyPlayback = (withChords: boolean) => {
    if (capturedNotes.length === 0) return;
    const targetMode = withChords ? 'chords_melody' : 'notes';

    if (playbackMode === targetMode) {
      stopAllPlayback();
      return;
    }

    stopAllPlayback();
    setPlaybackMode(targetMode);

    cancelSynthRef.current = playCapturedMelody(
      capturedNotes,
      playbackSpeed,
      (stepIdx) => {
        setPlayingNoteIndex(stepIdx);
        if (stepIdx === null) {
          setPlaybackMode('none');
        }
      },
      withChords ? songHarmony?.chords : undefined,
      withChords ? (barIdx) => setPlayingChordBarIndex(barIdx) : undefined,
      withChords ? strumGuitarChord : undefined
    );
  };

  const handleSaveOrRenameIdea = () => {
    if (capturedNotes.length === 0) return;
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const cleanedTitle =
      ideaTitle.trim() || `Song Idea (${songHarmony?.displayKey || rootKey}) • ${timeLabel}`;

    if (currentIdeaId && savedIdeas.some((item) => item.id === currentIdeaId)) {
      setSavedIdeas((prev) =>
        prev.map((item) =>
          item.id === currentIdeaId
            ? {
                ...item,
                title: cleanedTitle,
                rootKey,
                keyLabel: songHarmony?.displayKey || rootKey,
                chords: songHarmony?.uniqueChords || [],
              }
            : item
        )
      );
      setAutoSavedNotice('Updated saved song idea title');
    } else {
      const newId = `idea-${Date.now()}`;
      setCurrentIdeaId(newId);
      const newIdea: SavedMelodyIdea = {
        id: newId,
        title: cleanedTitle,
        createdAt: Date.now(),
        rootKey,
        keyLabel: songHarmony?.displayKey || rootKey,
        chords: songHarmony?.uniqueChords || [],
        hasAudio: !!recordedAudioUrl,
        notes: capturedNotes,
      };
      setSavedIdeas((prev) => [newIdea, ...prev].slice(0, 30));
      setAutoSavedNotice('Saved song idea to library');
    }
    setTimeout(() => setAutoSavedNotice(null), 2500);
  };

  const handleLoadIdea = async (idea: SavedMelodyIdea) => {
    if (isRecording) stopRecording();
    stopAllPlayback();
    setInspectedChord(null);

    if (recordedAudioUrlRef.current) {
      URL.revokeObjectURL(recordedAudioUrlRef.current);
      setRecordedAudioUrl(null);
    }

    setCurrentIdeaId(idea.id);
    setIdeaTitle(idea.title);
    setRootKey(idea.rootKey);
    setCapturedNotes(idea.notes);

    // Restore persisted voice audio blob from IndexedDB if present
    const blob = await getHumAudioBlob(idea.id);
    if (blob) {
      const url = URL.createObjectURL(blob);
      setRecordedAudioUrl(url);
    }
  };

  const handleDeleteIdea = (id: string) => {
    setSavedIdeas((prev) => prev.filter((item) => item.id !== id));
    deleteHumAudioBlob(id);
    if (currentIdeaId === id) {
      setCurrentIdeaId(null);
    }
  };

  const handleCopyNotes = async () => {
    if (!capturedNotes.length) return;
    const westernStr = capturedNotes.map((n) => n.fullName).join(' - ');
    const sargamStr = capturedNotes
      .map((n) => getIndianSargamForPitch(n.pitchClass, rootKey).label)
      .join(' - ');
    const fretStr = guitarFrets.map((f) => f.label).join('  ');
    const chordStr = songHarmony?.chords.map((c) => c.chord).join(' → ') || '';

    const payload = [
      `AGSoft Acoustics • Song Idea (${ideaTitle || 'Untitled'})`,
      songHarmony ? `Detected Song Key: ${songHarmony.displayKey} (Rel: ${songHarmony.relativeKey})` : '',
      chordStr ? `Suggested Guitar Chords: ${chordStr}` : '',
      songHarmony?.capo && songHarmony.capo.fret > 0
        ? `Capo Fret ${songHarmony.capo.fret}: ${songHarmony.capoChords.join(' → ')}`
        : '',
      scaleMatch ? `Scale: ${scaleMatch.scaleName} (${scaleMatch.scaleScore}%)` : '',
      `Western Notes: ${westernStr}`,
      `Sargam (Sa=${rootKey}): ${sargamStr}`,
      `Guitar Frets: ${fretStr}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const inspectedVoicing = useMemo(() => {
    if (!inspectedChord) return null;
    const voicings = getChordVoicings(inspectedChord);
    return voicings && voicings.length > 0 ? voicings[0] : null;
  }, [inspectedChord]);

  const liveNoteInfo = liveMidi !== null ? midiToNoteInfo(liveMidi, referenceA4) : null;
  const liveSargam = liveNoteInfo ? getIndianSargamForPitch(liveNoteInfo.pitchClass, rootKey) : null;

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="w-full flex flex-col space-y-3.5 select-none">
      {/* 1. Primary Hum Recorder & Live Pitch Detector Card */}
      <div className="w-full p-4 sm:p-5 rounded-3xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col items-center space-y-3 relative overflow-hidden">
        <div className="w-full flex items-center justify-between">
          <div>
            <h2 className="text-xs font-mono font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#f15a24]" />
              <span>HUM-TO-SONG STUDIO</span>
            </h2>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Hum a tune — saves audio offline &amp; finds Key, Chords &amp; Notes
            </p>
          </div>
          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200">
            {formatTimer(elapsedSec)}
          </span>
        </div>

        {/* Live Note Bubble while Recording */}
        <div className="w-full py-4 px-4 rounded-2xl bg-slate-50 dark:bg-black/30 border border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-mono border transition-all ${
                liveNoteInfo
                  ? 'bg-[#f15a24]/15 border-[#f15a24] text-[#f15a24] shadow-[0_0_20px_rgba(241,90,36,0.25)]'
                  : 'bg-white dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.08] text-slate-400'
              }`}
            >
              <span className="text-xl font-black leading-none">
                {liveNoteInfo ? liveNoteInfo.noteName : '--'}
              </span>
              <span className="text-[10px] font-bold opacity-80">
                {liveNoteInfo ? `Oct ${liveNoteInfo.octave}` : 'Note'}
              </span>
            </div>

            <div>
              <div className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                {liveNoteInfo && liveSargam
                  ? `Sargam (Sa=${rootKey}): ${liveSargam.label}`
                  : isRecording
                  ? 'Hum or sing clearly...'
                  : capturedNotes.length > 0
                  ? `${capturedNotes.length} notes • ${songHarmony?.displayKey || rootKey}`
                  : 'Tap Record & hum your song idea'}
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-400">VOICE:</span>
                <div className="w-24 sm:w-32 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#f15a24] transition-all duration-75"
                    style={{ width: `${Math.min(100, rmsLevel * 700)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Record / Stop Button */}
          <button
            onClick={isRecording ? stopRecording : startRecording}
            style={{ color: '#ffffff' }}
            className={`px-4 py-3 rounded-2xl font-mono font-black text-xs uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-md shrink-0 ${
              isRecording
                ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse shadow-rose-500/30'
                : 'bg-[#f15a24] hover:bg-[#d94816] text-white shadow-orange-500/30'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-4 h-4 fill-white" />
                <span>STOP</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>RECORD HUM</span>
              </>
            )}
          </button>
        </div>

        {autoSavedNotice && (
          <div className="w-full px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono font-bold flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{autoSavedNotice}</span>
          </div>
        )}

        {micError && (
          <div className="w-full p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-mono">
            {micError}
          </div>
        )}

        {/* Root Key (Sa) Selector for Accurate Sargam & Scale Finder */}
        <div className="w-full pt-1 flex flex-col space-y-1.5">
          <div className="flex items-center justify-between flex-wrap gap-1">
            <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Music className="w-3 h-3 text-[#f15a24]" />
              <span>ROOT KEY (SA = {rootKey}):</span>
            </span>
            {songHarmony && songHarmony.keyRoot !== rootKey && (
              <button
                onClick={() => setRootKey(songHarmony.keyRoot)}
                className="text-[10px] font-mono font-bold text-[#c23b0a] dark:text-[#f15a24] hover:underline cursor-pointer"
              >
                Use Detected Key: {songHarmony.keyRoot}
              </button>
            )}
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1">
            {CHROMATIC_NOTES.map((k) => {
              const isSelected = rootKey === k;
              return (
                <button
                  key={k}
                  onClick={() => setRootKey(k)}
                  style={isSelected ? { color: '#ffffff' } : undefined}
                  className={`py-1 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer border ${
                    isSelected
                      ? 'bg-[#f15a24] text-white border-[#f15a24] shadow-xs'
                      : 'bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.06] text-slate-600 dark:text-slate-300 hover:border-[#f15a24]/40'
                  }`}
                >
                  {k}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Guitar Key & Chord Progression Card */}
      {capturedNotes.length > 0 && songHarmony && (
        <div className="w-full p-4 rounded-3xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-200 dark:border-white/[0.08]">
            <div>
              <div className="text-[10px] font-mono uppercase font-bold text-slate-500 dark:text-slate-400">
                DETECTED GUITAR KEY &amp; CHORDS
              </div>
              <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Key of {songHarmony.displayKey}</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                  Rel: {songHarmony.relativeKey}
                </span>
              </div>
            </div>

            {songHarmony.capo && (
              <div className="text-[11px] font-mono px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 font-bold">
                {songHarmony.capo.fret > 0
                  ? `Capo Fret ${songHarmony.capo.fret}: ${songHarmony.capoChords.join(' • ')}`
                  : 'Open Chords (No Capo)'}
              </div>
            )}
          </div>

          {/* Tappable Guitar Chord Pills Synced to Melody Bars */}
          <div className="flex flex-wrap gap-2">
            {songHarmony.chords.map((bar, idx) => {
              const isActive = playingChordBarIndex === idx || inspectedChord === bar.chord;
              return (
                <button
                  key={`${bar.chord}-${idx}`}
                  onClick={() => {
                    strumGuitarChord(bar.chord);
                    setInspectedChord((prev) => (prev === bar.chord ? null : bar.chord));
                  }}
                  style={isActive ? { color: '#ffffff' } : undefined}
                  className={`px-3.5 py-2 rounded-2xl border font-mono text-left transition cursor-pointer flex flex-col items-center min-w-[70px] ${
                    isActive
                      ? 'bg-[#f15a24] text-white border-[#f15a24] shadow-md scale-[1.03]'
                      : 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white hover:border-[#f15a24]/50'
                  }`}
                  title={`Tap to strum ${bar.chord} and view guitar diagram`}
                >
                  <span className="text-sm font-black leading-tight">{bar.chord}</span>
                  <span
                    className={`text-[9px] font-bold ${
                      isActive ? 'text-orange-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {bar.roman} • {bar.noteNames.slice(0, 3).join('/')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Inline Guitar Chord Diagram Preview */}
          {inspectedChord && inspectedVoicing && (
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <svg width="104" height="118" viewBox="0 0 116 140" className="shrink-0">
                  {inspectedVoicing.baseFret === 1 ? (
                    <rect x="18" y="20" width="80" height="4" rx="1" fill="#f15a24" />
                  ) : (
                    <>
                      <rect x="18" y="20" width="80" height="2" fill="#94a3b8" />
                      <text x="8" y="36" fill="#f15a24" fontSize="10" fontWeight="bold" fontFamily="monospace">
                        {inspectedVoicing.baseFret}fr
                      </text>
                    </>
                  )}
                  {[1, 2, 3, 4, 5].map((f) => (
                    <line key={f} x1="18" y1={22 + f * 22} x2="98" y2={22 + f * 22} stroke="#94a3b8" strokeOpacity="0.4" strokeWidth="1" />
                  ))}
                  {[0, 1, 2, 3, 4, 5].map((s) => (
                    <line key={s} x1={18 + s * 16} y1="22" x2={18 + s * 16} y2="132" stroke="#94a3b8" strokeOpacity="0.6" strokeWidth={1.6 - s * 0.14} />
                  ))}
                  {inspectedVoicing.frets.map((fret, sIdx) => {
                    const x = 18 + sIdx * 16;
                    if (fret === 'x') {
                      return (
                        <text key={sIdx} x={x} y="15" textAnchor="middle" fill="#ef4444" fontSize="10" fontWeight="bold">
                          ✕
                        </text>
                      );
                    }
                    if (fret === 0) {
                      return <circle key={sIdx} cx={x} cy="12" r="3" fill="none" stroke="#f15a24" strokeWidth="1.5" />;
                    }
                    if (typeof fret === 'number' && fret > 0) {
                      const rel = fret - inspectedVoicing.baseFret + 1;
                      if (rel >= 1 && rel <= 5) {
                        const y = 22 + rel * 22 - 11;
                        return <circle key={sIdx} cx={x} cy={y} r="6" fill="#f15a24" />;
                      }
                    }
                    return null;
                  })}
                </svg>

                <div className="font-mono space-y-1">
                  <div className="text-sm font-black text-slate-900 dark:text-white">
                    {inspectedChord} Chord Shape
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Frets (E A D G B e): <strong>{inspectedVoicing.frets.join(' ')}</strong>
                  </div>
                  <button
                    onClick={() => strumGuitarChord(inspectedChord)}
                    className="mt-1 px-2.5 py-1 rounded-lg bg-[#f15a24]/15 text-[#c23b0a] dark:text-[#ff7a45] text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3 h-3" /> Strum Again
                  </button>
                </div>
              </div>

              <button
                onClick={() => setInspectedChord(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer self-start"
                title="Close chord diagram"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="text-[10px] font-mono text-slate-400">
            Tap any chord pill to hear it strummed and see the guitar fingering shape.
          </div>
        </div>
      )}

      {/* 3. Captured Melody Notes, Ear-Training Playback & Guitar Tabs */}
      {capturedNotes.length > 0 && (
        <div className="w-full p-4 rounded-3xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col space-y-3">
          {/* Action Toolbar: Side-by-Side Voice vs Notes vs Chords+Melody Playback */}
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-200 dark:border-white/[0.08]">
            <div className="flex items-center gap-1.5 flex-wrap">
              {recordedAudioUrl && (
                <button
                  onClick={handleToggleVoicePlayback}
                  style={isPlayingVoice ? { color: '#ffffff' } : undefined}
                  className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border ${
                    isPlayingVoice
                      ? 'bg-[#f15a24] text-white border-[#f15a24]'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-[#f15a24]/40'
                  }`}
                >
                  {isPlayingVoice ? <Pause className="w-3.5 h-3.5" /> : <Headphones className="w-3.5 h-3.5 text-[#f15a24]" />}
                  <span>{isPlayingVoice ? 'Stop Hum' : 'My Voice'}</span>
                </button>
              )}

              <button
                onClick={() => handleToggleMelodyPlayback(false)}
                style={playbackMode === 'notes' ? { color: '#ffffff' } : undefined}
                className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border ${
                  playbackMode === 'notes'
                    ? 'bg-[#f15a24] text-white border-[#f15a24]'
                    : 'bg-[#f15a24]/10 text-[#c23b0a] dark:text-[#ff7a45] border-[#f15a24]/30 hover:bg-[#f15a24]/20'
                }`}
              >
                {playbackMode === 'notes' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{playbackMode === 'notes' ? 'Stop' : 'Clean Notes'}</span>
              </button>

              {songHarmony && songHarmony.chords.length > 0 && (
                <button
                  onClick={() => handleToggleMelodyPlayback(true)}
                  style={playbackMode === 'chords_melody' ? { color: '#ffffff' } : undefined}
                  className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border ${
                    playbackMode === 'chords_melody'
                      ? 'bg-[#f15a24] text-white border-[#f15a24]'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                  }`}
                >
                  {playbackMode === 'chords_melody' ? <Pause className="w-3.5 h-3.5" /> : <Guitar className="w-3.5 h-3.5" />}
                  <span>{playbackMode === 'chords_melody' ? 'Stop' : 'Chords + Melody'}</span>
                </button>
              )}

              {/* Speed Selector */}
              <div className="flex items-center rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] p-0.5 text-[10px] font-mono">
                {[0.75, 1, 1.25].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-1.5 py-0.5 rounded-lg font-bold cursor-pointer transition ${
                      playbackSpeed === spd
                        ? 'bg-slate-800 dark:bg-white text-white dark:text-slate-900'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleCopyNotes}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer hover:text-[#f15a24]"
                title="Copy key, chords, notes & guitar frets"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={() => {
                  stopAllPlayback();
                  setCapturedNotes([]);
                  setCurrentIdeaId(null);
                  setInspectedChord(null);
                }}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-500 hover:text-rose-500 cursor-pointer"
                title="Clear current view"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Display Toggles */}
          <div className="flex items-center justify-between flex-wrap gap-2 text-[10px] font-mono">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-0.5 rounded-xl border border-slate-200 dark:border-white/[0.06]">
              {(
                [
                  { id: 'both', label: 'Western + Sargam' },
                  { id: 'western', label: 'Western' },
                  { id: 'sargam', label: 'Sargam' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setNotationMode(mode.id)}
                  style={notationMode === mode.id ? { color: '#ffffff' } : undefined}
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition ${
                    notationMode === mode.id
                      ? 'bg-[#f15a24] text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowGuitarFrets(!showGuitarFrets)}
              className={`px-2.5 py-1 rounded-xl border font-bold flex items-center gap-1 cursor-pointer transition ${
                showGuitarFrets
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                  : 'bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.06] text-slate-500'
              }`}
            >
              <Guitar className="w-3 h-3" />
              <span>Guitar Frets: {showGuitarFrets ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* Transcribed Note Sequence Grid */}
          <div className="flex flex-wrap gap-2 py-1">
            {capturedNotes.map((note, idx) => {
              const sargam = getIndianSargamForPitch(note.pitchClass, rootKey);
              const fretPos = guitarFrets[idx];
              const isPlayingNow = playingNoteIndex === idx;

              return (
                <button
                  key={note.id}
                  onClick={() => {
                    setPlayingNoteIndex(idx);
                    playSingleMelodyNote(note.freq, 0.5);
                    setTimeout(() => setPlayingNoteIndex((curr) => (curr === idx ? null : curr)), 480);
                  }}
                  style={isPlayingNow ? { color: '#ffffff' } : undefined}
                  className={`px-3 py-2 rounded-2xl border font-mono text-left transition-all cursor-pointer flex flex-col items-center min-w-[62px] ${
                    isPlayingNow
                      ? 'bg-[#f15a24] text-white border-[#f15a24] scale-105 shadow-[0_0_16px_rgba(241,90,36,0.4)]'
                      : 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.08] hover:border-[#f15a24]/50'
                  }`}
                  title={`Tap to hear ${note.fullName} (${sargam.label})`}
                >
                  {(notationMode === 'both' || notationMode === 'western') && (
                    <span
                      className={`text-sm font-black leading-tight ${
                        isPlayingNow ? 'text-white' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {note.fullName}
                    </span>
                  )}
                  {(notationMode === 'both' || notationMode === 'sargam') && (
                    <span
                      className={`text-[11px] font-bold ${
                        isPlayingNow ? 'text-orange-100' : 'text-[#c23b0a] dark:text-[#f15a24]'
                      }`}
                    >
                      {sargam.label}
                    </span>
                  )}
                  {showGuitarFrets && fretPos && (
                    <span
                      className={`mt-0.5 text-[9px] px-1.5 py-0.2 rounded font-bold ${
                        isPlayingNow
                          ? 'bg-black/20 text-white'
                          : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {fretPos.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
            <Volume2 className="w-3 h-3 text-[#f15a24]" />
            <span>Tap any note chip to hear its pure pitch. Frets shown as String:Fret (e B G D A E).</span>
          </div>

          {/* Detected Scale & Matching Raags */}
          {scaleMatch && (
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/[0.06] flex flex-col space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
                <span className="text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                  CLOSEST WESTERN SCALE:
                </span>
                <span className="font-black text-[#c23b0a] dark:text-[#f15a24]">
                  {scaleMatch.scaleName} ({scaleMatch.scaleScore}% fit)
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-200/70 dark:border-white/[0.05]">
                <span className="text-[10px] font-mono text-slate-400 font-bold uppercase mr-1">
                  RAAG MATCHES:
                </span>
                {scaleMatch.topRagas.map((r) => (
                  <span
                    key={r.name}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 font-bold"
                  >
                    {r.name} ({r.score}%)
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Save / Rename Song Idea */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={ideaTitle}
              onChange={(e) => setIdeaTitle(e.target.value)}
              placeholder="Name this song idea (e.g. Verse Hook in G)..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#f15a24]"
            />
            <button
              onClick={handleSaveOrRenameIdea}
              style={{ color: '#ffffff' }}
              className="px-3.5 py-2 rounded-xl bg-[#f15a24] hover:bg-[#d94816] text-white font-mono font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition shadow-xs"
            >
              <BookmarkPlus className="w-4 h-4" />
              <span>{currentIdeaId ? 'Rename' : 'Save'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. Saved Songwriting Ideas Sketchbook (Persistent Voice + Chords + Key + Notes) */}
      {savedIdeas.length > 0 && (
        <div className="w-full p-4 rounded-3xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-extrabold uppercase text-slate-800 dark:text-slate-200 tracking-wider">
              SAVED SONG IDEAS SKETCHBOOK ({savedIdeas.length})
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Saved locally on device
            </span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {savedIdeas.map((idea) => {
              const isLoaded = currentIdeaId === idea.id;
              return (
                <div
                  key={idea.id}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition ${
                    isLoaded
                      ? 'bg-[#f15a24]/10 border-[#f15a24]/40'
                      : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.06]'
                  }`}
                >
                  <button
                    onClick={() => handleLoadIdea(idea)}
                    className="flex-1 text-left cursor-pointer min-w-0 space-y-0.5"
                  >
                    <div className="text-xs font-mono font-bold text-slate-900 dark:text-white truncate hover:text-[#f15a24] flex items-center gap-1.5">
                      <span className="truncate">{idea.title}</span>
                      {idea.hasAudio && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold shrink-0">
                          🎙️ Audio
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      {idea.keyLabel ? `Key: ${idea.keyLabel} • ` : `Sa=${idea.rootKey} • `}
                      {idea.chords && idea.chords.length > 0 ? `Chords: ${idea.chords.join(' → ')} • ` : ''}
                      Notes: {idea.notes.slice(0, 6).map((n) => n.noteName).join(' • ')}
                      {idea.notes.length > 6 ? '...' : ''}
                    </div>
                  </button>
                  <button
                    onClick={() => handleDeleteIdea(idea.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                    title="Delete saved song idea"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
