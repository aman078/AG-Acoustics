import React from 'react';
import { BookOpen, ShieldCheck, Mail, Music2, Waves, Award } from 'lucide-react';

export const MusicianGuide: React.FC = () => {
  return (
    <section id="musician-guide" className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-12 mt-12 border-t border-white/[0.08] text-slate-300">
      {/* Header */}
      <div className="mb-10 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f15a24]/10 text-[#f15a24] text-xs font-mono font-bold mb-3 border border-[#f15a24]/20">
          <Award className="w-3.5 h-3.5" />
          <span>OFFICIAL MUSICIAN REFERENCE HANDBOOK</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          AGSoft Acoustics: The Complete Guide to Precision Tuning & Riyaz
        </h2>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          Comprehensive acoustic theory reference for guitarists, vocalists, and Indian classical practitioners. 
          Learn the physics of strobe pitch detection, tanpura harmonic alignment, tabla taal cycles, and fretboard harmony.
        </p>
      </div>

      <div className="space-y-10 text-sm leading-relaxed text-slate-300">
        {/* Section 1: Pitch Detection */}
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-sm">
          <div className="flex items-center gap-2 text-white font-bold text-lg mb-3">
            <Music2 className="w-5 h-5 text-[#f15a24]" />
            <h3>1. The Physics of Acoustic Pitch Detection & Cents Calibration</h3>
          </div>
          <p className="mb-3">
            Acoustic string tuning is grounded in measuring fundamental resonant frequencies against established harmonic standards. 
            In standard Western equal temperament, the international concert pitch standard is anchored at <strong>A4 = 440.00 Hz</strong>. 
            For standard six-string acoustic and electric guitars, the fundamental open string frequencies are:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 font-mono text-xs">
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-[#f15a24] font-bold">String 6 (E2):</span> 82.41 Hz
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-[#f15a24] font-bold">String 5 (A2):</span> 110.00 Hz
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-[#f15a24] font-bold">String 4 (D3):</span> 146.83 Hz
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-[#f15a24] font-bold">String 3 (G3):</span> 196.00 Hz
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-[#f15a24] font-bold">String 2 (B3):</span> 246.94 Hz
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <span className="text-[#f15a24] font-bold">String 1 (E4):</span> 329.63 Hz
            </div>
          </div>
          <p>
            While standard needle tuners gauge approximate frequency, our real-time Strobe Engine evaluates phase rotation and micro-cent deviation. 
            Because 100 cents represent one musical semitone, tuning down to ±0.5 cents guarantees that full-fretboard barre chords, harmonics, and open-string resonance remain crystal clean.
          </p>
        </div>

        {/* Section 2: Indian Classical Riyaz */}
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-sm">
          <div className="flex items-center gap-2 text-white font-bold text-lg mb-3">
            <Waves className="w-5 h-5 text-amber-500" />
            <h3>2. Indian Classical Riyaz: The Science of Tanpura Harmonics</h3>
          </div>
          <p className="mb-3">
            In Indian classical music (both Hindustani and Carnatic traditions), the <strong>Tanpura (Tambura)</strong> is the essential acoustic reference. 
            Unlike equal-tempered pianos or synthesizers, the acoustic Tanpura generates a rich cascade of harmonic overtones via the bridge jawari thread. 
            The four strings are custom-tuned to reflect the tonal center and dominant swaras of the practicing Raga:
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-300 ml-2">
            <li>
              <strong className="text-white">Pancham Tuning (Pa - Sa - Sa - Sa):</strong> Standard for ragas with a natural Fifth (Pa), such as Raga Yaman, Bhairav, and Bilawal.
            </li>
            <li>
              <strong className="text-white">Madhyam Tuning (Ma - Sa - Sa - Sa):</strong> Employed in ragas omitting Pancham or emphasizing the Fourth (Shuddha Ma), such as Raga Malkauns, Chandrakauns, and Bageshri.
            </li>
            <li>
              <strong className="text-white">Nishad Tuning (Ni - Sa - Sa - Sa):</strong> Ideal for ragas centered around the major Seventh (Teevra Ni), such as Raga Marwa, Puriya, or Sohini.
            </li>
          </ul>
          <p className="mt-3">
            Practicing vocal alankars, swara sthirata (pitch stability), and bandish with persistent background Tanpura aligns the performer's intonation to pure Just Intonation (shrutis).
          </p>
        </div>

        {/* Section 3: Tabla Taal Cycles */}
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-sm">
          <div className="flex items-center gap-2 text-white font-bold text-lg mb-3">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <h3>3. Tabla Accompaniment & Rhythmic Taal Structures</h3>
          </div>
          <p className="mb-3">
            Rhythmic cycles in Indian music are structured around Taals—fixed metric patterns with specified claps (Tali), waves (Khali), and the primary downbeat (Sam).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3">
            <div className="p-3 rounded-lg bg-black/30 border border-white/5">
              <h4 className="font-bold text-white mb-1">Teentaal (16 Matras)</h4>
              <p className="text-xs text-slate-400">4+4+4+4 cycle. Claps on 1, 5, 13; Wave on 9. Fundamental for Khayal and instrumental gat.</p>
            </div>
            <div className="p-3 rounded-lg bg-black/30 border border-white/5">
              <h4 className="font-bold text-white mb-1">Keherwa (8 Matras)</h4>
              <p className="text-xs text-slate-400">4+4 fast lyrical rhythm widely used in Ghazals, Bhajans, and acoustic folk songs.</p>
            </div>
            <div className="p-3 rounded-lg bg-black/30 border border-white/5">
              <h4 className="font-bold text-white mb-1">Dadra (6 Matras)</h4>
              <p className="text-xs text-slate-400">3+3 syncopated rhythmic structure popular in light classical and acoustic duets.</p>
            </div>
            <div className="p-3 rounded-lg bg-black/30 border border-white/5">
              <h4 className="font-bold text-white mb-1">Rupak (7 Matras)</h4>
              <p className="text-xs text-slate-400">3+2+2 asymmetrical cycle starting uniquely on an unaccented Khali wave at beat 1.</p>
            </div>
          </div>
        </div>

        {/* Section 4: Privacy Policy, About Us & Terms (Mandatory for Google AdSense & Publisher Compliance) */}
        <div id="legal-footer" className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <ShieldCheck className="w-5 h-5 text-[#f15a24]" />
            <h3>Transparency, Privacy Policy & Terms of Service</h3>
          </div>
          <p className="text-xs text-slate-400">
            <strong>About AGSoft Acoustics:</strong> AGSoft Acoustics is an independent, ad-supported audio utility developed by Aman Goyal to provide professional, low-latency pitch detection and riyaz tools to musicians worldwide.
          </p>
          <div className="text-xs text-slate-400 space-y-2">
            <p>
              <strong>Microphone Privacy:</strong> AGSoft Acoustics requires microphone permission strictly to calculate real-time pitch frequencies directly inside your browser's Web Audio API. Audio data is processed entirely in volatile client-side memory and is never recorded, transmitted, or stored on external servers.
            </p>
            <p>
              <strong>Google Advertising & Cookies:</strong> We partner with Google AdSense and AdMob to serve non-intrusive advertisements. Google uses cookies and web beacons to serve ads based on your visits to this and other websites. You can manage or disable personalized advertising by visiting Google's Ads Settings.
            </p>
            <p>
              <strong>Contact & Support:</strong> For feedback, feature requests, or privacy inquiries, contact the developer directly at{' '}
              <a href="mailto:goyalaman078@gmail.com" className="text-[#f15a24] hover:underline font-mono">
                goyalaman078@gmail.com
              </a>.
            </p>
          </div>
        </div>
      </div>

      {/* Copyright Footer */}
      <footer className="mt-8 pt-6 border-t border-white/[0.06] text-center text-xs text-slate-500 font-mono">
        <p>© {new Date().getFullYear()} AGSoft Acoustics. All rights reserved. Precision Audio Engineering.</p>
      </footer>
    </section>
  );
};
