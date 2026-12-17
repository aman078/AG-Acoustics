import React, { useState } from 'react';
import { BookOpen, ShieldCheck, Music2, Waves, Award, ChevronDown, ChevronUp } from 'lucide-react';

interface MusicianGuideProps {
  isExpanded?: boolean;
  onToggleExpanded?: () => void;
}

const STANDARD_GUITAR_STRINGS = [
  { stringLabel: 'String 6 (E2 — Low E)', freq: '82.41 Hz' },
  { stringLabel: 'String 5 (A2)', freq: '110.00 Hz' },
  { stringLabel: 'String 4 (D3)', freq: '146.83 Hz' },
  { stringLabel: 'String 3 (G3)', freq: '196.00 Hz' },
  { stringLabel: 'String 2 (B3)', freq: '246.94 Hz' },
  { stringLabel: 'String 1 (E4 — High e)', freq: '329.63 Hz' },
];

export const MusicianGuide: React.FC<MusicianGuideProps> = ({
  isExpanded: controlledExpanded,
  onToggleExpanded,
}) => {
  const [internalExpanded, setInternalExpanded] = useState<boolean>(false);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const handleToggle = () => {
    if (onToggleExpanded) {
      onToggleExpanded();
    } else {
      setInternalExpanded((prev) => !prev);
    }
  };

  return (
    <section
      id="musician-guide"
      className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 mt-6 border-t border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300"
    >
      {/* Collapsible Official Musician Reference Handbook Accordion Card */}
      <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs overflow-hidden transition-all">
        <button
          onClick={handleToggle}
          aria-expanded={isExpanded}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition cursor-pointer select-none"
        >
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#f15a24]/10 text-[#c23b0a] dark:text-[#ff7a45] text-[10px] font-mono font-bold mb-1.5 border border-[#f15a24]/25">
              <Award className="w-3 h-3" />
              <span>OFFICIAL MUSICIAN REFERENCE HANDBOOK</span>
            </div>
            <h2 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              AGSoft Acoustics: The Complete Guide to Precision Tuning & Riyaz
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              {isExpanded
                ? 'Tap to collapse pitch physics, tanpura harmonic theory & taal reference.'
                : 'Tap to expand guitar string frequencies, strobe pitch physics, tanpura tuning & taal guides.'}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-xs font-mono font-bold text-[#c23b0a] dark:text-[#ff7a45]">
            <span className="hidden sm:inline">{isExpanded ? 'Collapse' : 'Read Guide'}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {isExpanded && (
          <div className="p-4 sm:p-6 pt-2 border-t border-slate-200 dark:border-white/[0.06] space-y-8 text-sm leading-relaxed text-slate-700 dark:text-slate-300 animate-fadeIn">
            {/* Section 1: Pitch Detection */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base sm:text-lg mb-3">
                <Music2 className="w-5 h-5 text-[#c23b0a] dark:text-[#f15a24]" />
                <h3>1. The Physics of Acoustic Pitch Detection & Cents Calibration</h3>
              </div>
              <p className="mb-3">
                Acoustic string tuning is grounded in measuring fundamental resonant frequencies against established harmonic standards.
                In standard Western equal temperament, the international concert pitch standard is anchored at <strong>A4 = 440.00 Hz</strong>.
                For standard six-string acoustic and electric guitars, the fundamental open string frequencies are:
              </p>

              {/* Single-Column 6-String Vertical Stack (String 6 to String 1) */}
              <div className="flex flex-col space-y-2 my-4 font-mono text-xs">
                {STANDARD_GUITAR_STRINGS.map((str) => (
                  <div
                    key={str.stringLabel}
                    className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/40 border border-slate-200 dark:border-white/5 flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <span className="text-[#c23b0a] dark:text-[#ff7a45] font-bold">
                      {str.stringLabel}
                    </span>
                    <span className="text-slate-900 dark:text-slate-100 font-extrabold">
                      {str.freq}
                    </span>
                  </div>
                ))}
              </div>

              <p>
                While standard needle tuners gauge approximate frequency, our real-time Strobe Engine evaluates phase rotation and micro-cent deviation.
                Because 100 cents represent one musical semitone, tuning down to ±0.5 cents guarantees that full-fretboard barre chords, harmonics, and open-string resonance remain crystal clean.
              </p>
            </div>

            {/* Section 2: Indian Classical Riyaz */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base sm:text-lg mb-3">
                <Waves className="w-5 h-5 text-amber-600 dark:text-amber-500" />
                <h3>2. Indian Classical Riyaz: The Science of Tanpura Harmonics</h3>
              </div>
              <p className="mb-3">
                In Indian classical music (both Hindustani and Carnatic traditions), the <strong>Tanpura (Tambura)</strong> is the essential acoustic reference.
                Unlike equal-tempered pianos or synthesizers, the acoustic Tanpura generates a rich cascade of harmonic overtones via the bridge jawari thread.
                The four strings are custom-tuned to reflect the tonal center and dominant swaras of the practicing Raga:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 dark:text-slate-300 ml-2">
                <li>
                  <strong className="text-slate-900 dark:text-white">Pancham Tuning (Pa - Sa - Sa - Sa):</strong> Standard for ragas with a natural Fifth (Pa), such as Raga Yaman, Bhairav, and Bilawal.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Madhyam Tuning (Ma - Sa - Sa - Sa):</strong> Employed in ragas omitting Pancham or emphasizing the Fourth (Shuddha Ma), such as Raga Malkauns, Chandrakauns, and Bageshri.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Nishad Tuning (Ni - Sa - Sa - Sa):</strong> Ideal for ragas centered around the major Seventh (Teevra Ni), such as Raga Marwa, Puriya, or Sohini.
                </li>
              </ul>
              <p className="mt-3">
                Practicing vocal alankars, swara sthirata (pitch stability), and bandish with persistent background Tanpura aligns the performer&apos;s intonation to pure Just Intonation (shrutis).
              </p>
            </div>

            {/* Section 3: Tabla Taal Cycles */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base sm:text-lg mb-3">
                <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3>3. Tabla Accompaniment & Rhythmic Taal Structures</h3>
              </div>
              <p className="mb-3">
                Rhythmic cycles in Indian music are structured around Taals—fixed metric patterns with specified claps (Tali), waves (Khali), and the primary downbeat (Sam).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3">
                <div className="p-3.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/5">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Teentaal (16 Matras)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">4+4+4+4 cycle. Claps on 1, 5, 13; Wave on 9. Fundamental for Khayal and instrumental gat.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/5">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Keherwa (8 Matras)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">4+4 fast lyrical rhythm widely used in Ghazals, Bhajans, and acoustic folk songs.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/5">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Dadra (6 Matras)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">3+3 syncopated rhythmic structure popular in light classical and acoustic duets.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/5">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Rupak (7 Matras)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">3+2+2 asymmetrical cycle starting uniquely on an unaccented Khali wave at beat 1.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 4: Privacy Policy, About Us & Terms (Always accessible for Google AdSense & Publisher Compliance) */}
      <div
        id="legal-footer"
        className="mt-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] space-y-2.5 text-xs text-slate-600 dark:text-slate-400"
      >
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
          <ShieldCheck className="w-4 h-4 text-[#c23b0a] dark:text-[#f15a24]" />
          <h3>Transparency, Privacy Policy & Terms of Service</h3>
        </div>
        <p>
          <strong className="text-slate-800 dark:text-slate-200">About AGSoft Acoustics:</strong> AGSoft Acoustics is an independent, ad-supported audio utility developed by Aman Goyal to provide precision pitch detection and riyaz tools worldwide.
        </p>
        <p>
          <strong className="text-slate-800 dark:text-slate-200">Microphone Privacy:</strong> Microphone permission is used strictly to calculate real-time pitch in client-side Web Audio API memory and is never uploaded or stored on external servers.
        </p>
        <p>
          <strong className="text-slate-800 dark:text-slate-200">Google Advertising & Cookies:</strong> We partner with Google AdSense and AdMob to serve non-intrusive advertisements. Contact:{' '}
          <a
            href="mailto:goyalaman078@gmail.com"
            className="text-[#c23b0a] dark:text-[#ff7a45] hover:underline font-mono font-semibold"
          >
            goyalaman078@gmail.com
          </a>.
        </p>
      </div>

      {/* Copyright Footer */}
      <footer className="mt-5 pt-4 border-t border-slate-200 dark:border-white/[0.06] text-center text-xs text-slate-500 font-mono">
        <p>© {new Date().getFullYear()} AGSoft Acoustics. All rights reserved. Precision Audio Engineering.</p>
      </footer>
    </section>
  );
};
