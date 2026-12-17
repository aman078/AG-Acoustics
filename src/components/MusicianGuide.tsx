import React from 'react';
import { BookOpen, ShieldCheck, Music2, Waves, Award, ArrowRight } from 'lucide-react';
import type { PublisherPageId } from './PublisherPages';

interface MusicianGuideProps {
  /** Renders full visible editorial articles on the main landing view so search engines & AdSense reviewers see genuine publisher content, while keeping secondary tool tabs clean. */
  showEditorialContent?: boolean;
  onNavigatePage?: (page: PublisherPageId) => void;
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
  showEditorialContent = true,
  onNavigatePage,
}) => {
  const handleLink = (e: React.MouseEvent, page: PublisherPageId) => {
    if (onNavigatePage) {
      e.preventDefault();
      onNavigatePage(page);
    }
  };

  return (
    <section
      id="musician-guide"
      className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 mt-8 border-t border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300"
    >
      {showEditorialContent && (
        <>
          {/* Editorial Header */}
          <div className="mb-8 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f15a24]/10 text-[#c23b0a] dark:text-[#ff7a45] text-xs font-mono font-bold mb-3 border border-[#f15a24]/25">
              <Award className="w-3.5 h-3.5" />
              <span>OFFICIAL MUSICIAN REFERENCE HANDBOOK</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              AGSoft Acoustics: The Complete Guide to Precision Tuning &amp; Riyaz
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Comprehensive acoustic theory reference for guitarists, vocalists, and Indian classical practitioners.
              Explore strobe pitch physics, standard open string frequencies, tanpura harmonics, and tabla taal cycles.
            </p>
          </div>

          <div className="space-y-8 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {/* Section 1: Pitch Detection */}
            <article className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] shadow-2xs">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-lg mb-3">
                <Music2 className="w-5 h-5 text-[#c23b0a] dark:text-[#f15a24]" />
                <h3>1. The Physics of Acoustic Pitch Detection &amp; Cents Calibration</h3>
              </div>
              <p className="mb-3">
                Acoustic string tuning is grounded in measuring fundamental resonant frequencies against established harmonic standards.
                In standard Western equal temperament, the international concert pitch standard is anchored at <strong>A4 = 440.00 Hz</strong>.
                For standard six-string acoustic and electric guitars, the fundamental open string frequencies are:
              </p>

              {/* Single-Column 6-String Vertical Stack */}
              <div className="flex flex-col space-y-2 my-4 font-mono text-xs">
                {STANDARD_GUITAR_STRINGS.map((str) => (
                  <div
                    key={str.stringLabel}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/5 flex items-center justify-between gap-3"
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
                While basic needle tuners gauge approximate pitch, our real-time Strobe Engine tracks micro-cent phase deviation down to ±0.1 cents.
                Because 100 cents make one musical semitone, tuning within ±0.5 cents keeps full barre chords, capo shapes, and open harmonics ringingly clear across the neck.
              </p>
            </article>

            {/* Section 2: Indian Classical Riyaz */}
            <article className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] shadow-2xs">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-lg mb-3">
                <Waves className="w-5 h-5 text-amber-600 dark:text-amber-500" />
                <h3>2. Indian Classical Riyaz: The Science of Tanpura Harmonics</h3>
              </div>
              <p className="mb-3">
                In Indian classical music (both Hindustani and Carnatic traditions), the <strong>Tanpura (Tambura)</strong> is the foundational acoustic reference drone.
                Unlike equal-tempered digital keyboards, the acoustic gourd and jawari bridge thread create rich natural overtones aligned to Just Intonation:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 dark:text-slate-300 ml-1">
                <li>
                  <strong className="text-slate-900 dark:text-white">Pancham Tuning (Pa - Sa - Sa - Sa):</strong> Standard for ragas containing a natural Fifth (Pa), such as Raga Yaman, Bhairav, and Bilawal.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Madhyam Tuning (Ma - Sa - Sa - Sa):</strong> Used in ragas omitting Pancham or emphasizing Shuddha Ma, such as Raga Malkauns, Chandrakauns, and Bageshri.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Nishad Tuning (Ni - Sa - Sa - Sa):</strong> Tailored for ragas resolving around Nishad, such as Raga Marwa, Puriya, or Sohini.
                </li>
              </ul>
              <p className="mt-3">
                Practicing vocal alankars, guitar improvisations, or flute melodies against a continuous Tanpura drone sharpens pitch stability (<em>swara sthirata</em>) and ear training naturally.
              </p>
            </article>

            {/* Section 3: Tabla Taal Cycles */}
            <article className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] shadow-2xs">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-lg mb-3">
                <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3>3. Tabla Accompaniment &amp; Rhythmic Taal Structures</h3>
              </div>
              <p className="mb-3">
                Rhythmic cycles in Indian music follow <em>Taals</em>—fixed metric patterns organized by accented claps (<em>Tali</em>), unaccented waves (<em>Khali</em>), and the downbeat resolution (<em>Sam</em>):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Teentaal (16 Matras)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">4+4+4+4 cycle. Claps on beats 1, 5, 13; Khali wave on 9. Primary cycle for classical improvisation.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Keherwa (8 Matras)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">4+4 flowing rhythm widely used across Ghazals, Bhajans, and acoustic guitar folk grooves.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Dadra (6 Matras)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">3+3 lilting waltz-like feel popular in semi-classical compositions and acoustic duets.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Rupak (7 Matras)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">3+2+2 asymmetrical structure starting distinctively on a Khali wave at beat 1.</p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="/guides"
                  onClick={(e) => handleLink(e, 'guides')}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#c23b0a] dark:text-[#ff7a45] hover:underline"
                >
                  <span>Read Deep-Dive Guides (Alternate Tunings, Ragas &amp; Hum-to-Notes)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          </div>
        </>
      )}

      {/* Transparency, Legal Links & Publisher Footer (Always Present for Navigation & AdSense) */}
      <footer
        id="legal-footer"
        className={`${showEditorialContent ? 'mt-8' : ''} p-4 sm:p-5 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] space-y-3 text-xs text-slate-600 dark:text-slate-400`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-[#c23b0a] dark:text-[#f15a24]" />
            <span>AGSoft Acoustics — Musician Resources &amp; Privacy</span>
          </div>

          <div role="navigation" aria-label="Site resources and legal links" className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold">
            <a href="/guides" onClick={(e) => handleLink(e, 'guides')} className="text-[#c23b0a] dark:text-[#ff7a45] hover:underline">
              Guides
            </a>
            <a href="/about" onClick={(e) => handleLink(e, 'about')} className="text-slate-700 dark:text-slate-300 hover:text-[#c23b0a] dark:hover:text-[#ff7a45] hover:underline">
              About
            </a>
            <a href="/privacy-policy" onClick={(e) => handleLink(e, 'privacy-policy')} className="text-slate-700 dark:text-slate-300 hover:text-[#c23b0a] dark:hover:text-[#ff7a45] hover:underline">
              Privacy Policy
            </a>
            <a href="/terms" onClick={(e) => handleLink(e, 'terms')} className="text-slate-700 dark:text-slate-300 hover:text-[#c23b0a] dark:hover:text-[#ff7a45] hover:underline">
              Terms
            </a>
            <a href="/contact" onClick={(e) => handleLink(e, 'contact')} className="text-slate-700 dark:text-slate-300 hover:text-[#c23b0a] dark:hover:text-[#ff7a45] hover:underline">
              Contact
            </a>
          </div>
        </div>

        <p>
          <strong className="text-slate-800 dark:text-slate-200">Privacy &amp; Ad Disclosure:</strong> All microphone tuning and melody pitch detection runs locally in browser memory—zero audio is uploaded. We partner with Google AdSense and AdMob to sustain free music tools. Questions:{' '}
          <a
            href="mailto:goyalaman078@gmail.com"
            className="text-[#c23b0a] dark:text-[#ff7a45] hover:underline font-mono font-semibold"
          >
            goyalaman078@gmail.com
          </a>.
        </p>

        <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] text-center text-[11px] text-slate-500 font-mono">
          © {new Date().getFullYear()} AGSoft Acoustics • Precision Audio Engineering by Aman Goyal.
        </div>
      </footer>
    </section>
  );
};
