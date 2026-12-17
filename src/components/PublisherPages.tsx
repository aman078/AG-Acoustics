import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  ShieldCheck,
  Info,
  Mail,
  FileText,
  Music2,
  Waves,
  Mic,
  SlidersHorizontal
} from 'lucide-react';

export type PublisherPageId = 'guides' | 'about' | 'privacy-policy' | 'terms' | 'contact';

interface PublisherPagesProps {
  page: PublisherPageId;
  onNavigatePage: (page: PublisherPageId) => void;
  onBackToApp: () => void;
}

const STANDARD_STRINGS = [
  { label: 'String 6 (E2 — Low E)', freq: '82.41 Hz', note: 'Deep bass anchor' },
  { label: 'String 5 (A2)', freq: '110.00 Hz', note: 'Perfect fourth above E2' },
  { label: 'String 4 (D3)', freq: '146.83 Hz', note: 'Open drop-tuning target (D2 when dropped)' },
  { label: 'String 3 (G3)', freq: '196.00 Hz', note: 'Core midrange melody string' },
  { label: 'String 2 (B3)', freq: '246.94 Hz', note: 'Major third above G3' },
  { label: 'String 1 (E4 — High e)', freq: '329.63 Hz', note: 'Treble reference string' },
];

export const PublisherPages: React.FC<PublisherPagesProps> = ({
  page,
  onNavigatePage,
  onBackToApp,
}) => {
  const navTabs: { id: PublisherPageId; label: string; href: string }[] = [
    { id: 'guides', label: 'Acoustic Guides', href: '/guides' },
    { id: 'about', label: 'About', href: '/about' },
    { id: 'privacy-policy', label: 'Privacy Policy', href: '/privacy-policy' },
    { id: 'terms', label: 'Terms', href: '/terms' },
    { id: 'contact', label: 'Contact', href: '/contact' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col space-y-6 pb-8 text-slate-700 dark:text-slate-300">
      {/* Top Breadcrumb & Subpage Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] shadow-xs">
        <button
          onClick={onBackToApp}
          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-white font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#c23b0a] dark:text-[#f15a24]" />
          <span>Back to Tuner Studio</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {navTabs.map((tab) => {
            const active = page === tab.id;
            return (
              <a
                key={tab.id}
                href={tab.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage(tab.id);
                }}
                style={active ? { color: '#ffffff' } : undefined}
                className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition ${
                  active
                    ? 'bg-[#f15a24] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#c23b0a] dark:hover:text-[#ff7a45] bg-slate-100/70 dark:bg-white/[0.04]'
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </div>
      </div>

      {/* PAGE 1: IN-DEPTH ACOUSTIC & RIYAZ GUIDES */}
      {page === 'guides' && (
        <article className="space-y-6 text-sm leading-relaxed">
          <header className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08]">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f15a24]/10 text-[#c23b0a] dark:text-[#ff7a45] text-[11px] font-mono font-bold mb-3 border border-[#f15a24]/25">
              <BookOpen className="w-3.5 h-3.5" />
              <span>MUSICIAN LEARNING CENTER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              The Complete Guide to Guitar Intonation, Indian Classical Ragas & Ear Training
            </h1>
            <p className="mt-2.5 text-slate-600 dark:text-slate-400">
              Practical acoustic engineering and musical theory written for working guitarists, singers, songwriters, and riyaz practitioners.
            </p>
          </header>

          <section className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Music2 className="w-5 h-5 text-[#c23b0a] dark:text-[#f15a24]" />
              <h2>1. Why 0.1-Cent Strobe Tuning Matters for Clean Chords</h2>
            </div>
            <p>
              Most smartphone needle tuners lock onto an approximate frequency window of ±3 to ±5 cents. While that sounds acceptable on single open strings, slight errors add up quickly once you press down barre chords or play above the 5th fret. For example, if your B string sits +4 cents sharp and your G string sits -4 cents flat, a standard D-major chord at the nut produces an audible beating dissonance of 8 cents.
            </p>
            <p>
              AGSoft Acoustics uses the <strong>McLeod Pitch Method (MPM)</strong> paired with parabolic sub-sample interpolation inside the browser Web Audio API. This prevents false octave jumps on thick wound bass strings (Low E2 and A2) and stabilizes phase rotation to 0.1-cent visual precision at standard concert pitch (<strong>A4 = 440.00 Hz</strong>, adjustable from 432 Hz to 444 Hz).
            </p>

            {/* Single-Column 6-String Table */}
            <div className="flex flex-col space-y-2 pt-2 font-mono text-xs">
              {STANDARD_STRINGS.map((str) => (
                <div
                  key={str.label}
                  className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold text-[#c23b0a] dark:text-[#ff7a45] block sm:inline">
                      {str.label}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 sm:ml-2">
                      — {str.note}
                    </span>
                  </div>
                  <span className="font-extrabold text-slate-900 dark:text-white">{str.freq}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-3">
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <SlidersHorizontal className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              <h2>2. Mastering Alternate Guitar Tunings Without Buzz</h2>
            </div>
            <p>
              Changing tunings alters string tension along the acoustic neck. Whenever you detune from Standard E down to <strong>Drop D (D-A-D-G-B-E)</strong> or <strong>DADGAD</strong>, slackening the lower strings slightly reduces truss-rod pull, which causes the higher strings (G, B, e) to creep sharp by 3–6 cents. Always do a second quick calibration pass across strings 1–3 after dropping your 6th string.
            </p>
            <ul className="list-disc list-inside space-y-2 ml-1">
              <li>
                <strong className="text-slate-900 dark:text-white">DADGAD (Modal Celtic & Sufi Folk):</strong> Sus4 open chord voicing rings effortlessly behind Indian classical and acoustic fingerstyle solos.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Open G (D-G-D-G-B-D):</strong> Removes dissonance on open slide runs and simplifies delta blues rhythmic comping.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Eb Standard (Half-Step Down):</strong> Softens acoustic string stiffness for bent leads and makes higher vocal hooks comfortable to sing.
              </li>
            </ul>
          </section>

          <section className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-3">
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Waves className="w-5 h-5 text-amber-600 dark:text-amber-500" />
              <h2>3. Indian Classical Ragas, Tanpura Overtones & Guitar Integration</h2>
            </div>
            <p>
              Indian classical ragas do not work like fixed Western scales—each raga carries an emotional character (<em>Rasa</em>), strict climbing and descending paths (<em>Aaroh</em> & <em>Avroh</em>), a focal royal note (<em>Vadi</em>), a harmonic partner note (<em>Samvadi</em>), and forbidden notes (<em>Varjit</em>) that give the raga its unmistakable soul.
            </p>
            <p>
              In our <strong>Rasa Studio</strong>, selecting any Root Key (<em>Sa = C, C#, D…</em>) transposes every raga&apos;s scale notes, guitar fretboard map, and Miraj acoustic Tanpura bed in real time. Ragas such as <strong>Yaman</strong> and <strong>Bhupali</strong> pair naturally with a <em>Pa-Sa-Sa-Sa</em> Tanpura drone, whereas <strong>Malkauns</strong> or <strong>Bageshri</strong> switch the first string to <em>Ma</em> so the tonic fifth never clashes with omitted fifth phrases.
            </p>
          </section>

          <section className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-3">
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Mic className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2>4. Songwriting & Ear Training With Hum-to-Notes Transcription</h2>
            </div>
            <p>
              Most songwriters come up with hooks by humming before ever touching an instrument. In the <strong>Hum Notes</strong> mode on the Home screen, you can hum any melody phrase and see live Western pitches alongside Indian Sargam (relative to your chosen Root Key <em>Sa</em>) plus playable guitar fret positions. Comparing your raw voice clip side-by-side against synthesized pure notes builds interval recognition and prevents melodic ideas from slipping away.
            </p>
          </section>
        </article>
      )}

      {/* PAGE 2: ABOUT US */}
      {page === 'about' && (
        <article className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-5 text-sm leading-relaxed">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f15a24]/10 text-[#c23b0a] dark:text-[#ff7a45] text-[11px] font-mono font-bold border border-[#f15a24]/25">
            <Info className="w-3.5 h-3.5" />
            <span>ABOUT AGSOFT ACOUSTICS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Built for Guitarists, Vocalists & Everyday Riyaz
          </h1>
          <p>
            <strong>AGSoft Acoustics</strong> is an independent web and Android audio engineering project created by developer and musician <strong>Aman Goyal</strong>. Our goal is to combine studio-grade pitch calibration, authentic Indian classical practice tools, and songwriting utilities inside a single fast, zero-friction workspace.
          </p>
          <p>
            Unlike traditional tuner apps that stop at six open strings, AGSoft Acoustics connects Western guitar harmony directly with Hindustani Raga grammar—providing chromatic Miraj acoustic Tanpura drones, synchronized Tabla Taals, interactive Swara pads, chord libraries, song chord sheets, and real-time Hum-to-Notes melody transcription.
          </p>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/[0.06] space-y-1.5 text-xs">
            <div className="font-bold text-slate-900 dark:text-white">Core Engineering Principles:</div>
            <p>• Low-latency client-side Web Audio API pitch processing (zero audio sent to external servers).</p>
            <p>• Clean typography and distraction-free chord charts on mobile and desktop browsers.</p>
            <p>• Free educational tools sustained by non-intrusive advertising.</p>
          </div>
        </article>
      )}

      {/* PAGE 3: PRIVACY POLICY */}
      {page === 'privacy-policy' && (
        <article className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-4 text-sm leading-relaxed">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f15a24]/10 text-[#c23b0a] dark:text-[#ff7a45] text-[11px] font-mono font-bold border border-[#f15a24]/25">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>PRIVACY POLICY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Privacy Policy & Data Transparency
          </h1>
          <p className="text-xs font-mono text-slate-500">Last Updated: December 2026</p>
          <p>
            At <strong>AGSoft Acoustics</strong> (accessible at <code>ag-acoustics.vercel.app</code> and on Android), user privacy is foundational to how our audio engine is architected.
          </p>
          <h2 className="text-base font-bold text-slate-900 dark:text-white pt-2">1. Microphone & Audio Data Processing</h2>
          <p>
            Microphone access is requested solely for real-time instrument tuning, vocal pitch tracking, and local voice-to-note melody sketching. All audio frames are processed strictly inside local volatile device memory via your browser&apos;s Web Audio API. We do not record, upload, store, or transmit microphone audio to any external server.
          </p>
          <h2 className="text-base font-bold text-slate-900 dark:text-white pt-2">2. Local Device Storage</h2>
          <p>
            Theme settings, selected instrument tunings, metronome tempos, offline saved chord sheets, and your personal hummed melody sketches are stored strictly in local browser storage (<code>localStorage</code> / IndexedDB) on your own device and can be cleared anytime from browser settings.
          </p>
          <h2 className="text-base font-bold text-slate-900 dark:text-white pt-2">3. Google AdSense, AdMob & Advertising Cookies</h2>
          <p>
            We partner with Google AdSense (on web) and Google AdMob (on Android) to serve advertisements that keep this software free for musicians. Third-party vendors, including Google, use cookies or device identifiers to serve ads based on a user&apos;s prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads based on visits to this site and/or other sites on the Internet.
          </p>
          <p>
            Users may opt out of personalized advertising by visiting{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#c23b0a] dark:text-[#ff7a45] underline font-semibold"
            >
              Google Ads Settings
            </a>{' '}
            or{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#c23b0a] dark:text-[#ff7a45] underline font-semibold"
            >
              www.aboutads.info
            </a>.
          </p>
          <h2 className="text-base font-bold text-slate-900 dark:text-white pt-2">4. Contact Regarding Privacy</h2>
          <p>
            For any questions or privacy requests, please write to{' '}
            <a href="mailto:goyalaman078@gmail.com" className="text-[#c23b0a] dark:text-[#ff7a45] underline font-mono font-bold">
              goyalaman078@gmail.com
            </a>.
          </p>
        </article>
      )}

      {/* PAGE 4: TERMS OF SERVICE */}
      {page === 'terms' && (
        <article className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-4 text-sm leading-relaxed">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f15a24]/10 text-[#c23b0a] dark:text-[#ff7a45] text-[11px] font-mono font-bold border border-[#f15a24]/25">
            <FileText className="w-3.5 h-3.5" />
            <span>TERMS OF SERVICE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Terms of Use
          </h1>
          <p>
            By accessing or using AGSoft Acoustics on the web or Android, you agree to use the tuning utilities, chord charts, raga theory tools, and audio synthesizers strictly for personal practice, music education, and lawful creative work.
          </p>
          <h2 className="text-base font-bold text-slate-900 dark:text-white pt-2">Educational Chord & Theory References</h2>
          <p>
            Chord progressions, scale patterns, and classical raga analyses are provided as educational musician study references. All tools are provided &ldquo;as is&rdquo; without warranty regarding uninterrupted network availability.
          </p>
          <h2 className="text-base font-bold text-slate-900 dark:text-white pt-2">Acceptable Use</h2>
          <p>
            You agree not to scrape, mirror, or abuse automated traffic against backend endpoints or disrupt service availability for fellow musicians.
          </p>
        </article>
      )}

      {/* PAGE 5: CONTACT */}
      {page === 'contact' && (
        <article className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-4 text-sm leading-relaxed">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f15a24]/10 text-[#c23b0a] dark:text-[#ff7a45] text-[11px] font-mono font-bold border border-[#f15a24]/25">
            <Mail className="w-3.5 h-3.5" />
            <span>CONTACT & SUPPORT</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Get in Touch With AGSoft Acoustics
          </h1>
          <p>
            Have feedback on tuning accuracy, a raga or alternate guitar tuning request, Android APK feedback, or partnership inquiries? We love hearing from fellow musicians and educators.
          </p>
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/[0.08] space-y-2">
            <div className="text-xs font-mono uppercase text-slate-500">Direct Developer Email</div>
            <a
              href="mailto:goyalaman078@gmail.com"
              className="text-base sm:text-lg font-mono font-black text-[#c23b0a] dark:text-[#ff7a45] hover:underline"
            >
              goyalaman078@gmail.com
            </a>
            <p className="text-xs text-slate-500 pt-1">Developer: Aman Goyal • AGSoft Acoustics</p>
          </div>
        </article>
      )}
    </div>
  );
};
