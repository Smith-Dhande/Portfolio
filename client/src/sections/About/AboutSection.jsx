import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Shield, BookOpen, Compass, ArrowUpRight } from 'lucide-react';

const FOLIO_CHAPTERS = [
  {
    id: 'story',
    index: '01',
    tabLabel: 'Story & Craft',
    tabSub: 'Philosophy & build ethos',
    eyebrow: 'Chapter 01 — Engineering Ethos',
    icon: Compass,
  },
  {
    id: 'academic',
    index: '02',
    tabLabel: 'Academic Path',
    tabSub: 'PRMCEAM · B.E. IT (2023–27)',
    eyebrow: 'Chapter 02 — Academic Foundation',
    icon: BookOpen,
  },
  {
    id: 'security',
    index: '03',
    tabLabel: 'Local AI & Security',
    tabSub: 'Cisco & Ollama Desktop',
    eyebrow: 'Chapter 03 — Defensive & Offline Systems',
    icon: Shield,
  },
];

const DOSSIER_SPECS = [
  { label: 'Current Role', value: 'MERN Intern · ClickInnovate' },
  { label: 'Degree', value: 'B.E. IT · Final Year' },
  { label: 'Aggregate', value: '7.75 / 10 CGPA' },
  { label: 'Base', value: 'Amravati, IN' },
];

export const AboutSection = () => {
  const [activeChapterId, setActiveChapterId] = useState('story');
  const activeChapter =
    FOLIO_CHAPTERS.find((c) => c.id === activeChapterId) || FOLIO_CHAPTERS[0];

  return (
    <section
      id="about"
      className="py-16 md:py-20 px-4 md:px-8 max-w-7xl mx-auto border-t border-border scroll-mt-20"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-12 border-b border-border gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
            <User size={13} />
            <span>05 // About &amp; Philosophy</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text">
            Engineer by day, <span className="text-accent-blue">builder</span> by Heart.
          </h2>
        </div>
        <p className="text-sm text-text-secondary max-w-md font-sans leading-relaxed">
          Information Technology undergraduate at PRMCEAM Badnera, full-stack engineer, and
          enthusiast of systems design and security.
        </p>
      </div>

      {/* Interactive Field Notebook Spread */}
      <div className="rounded-3xl bg-bg-secondary border border-border overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Notebook Margin Spine & Dossier Index (4 Cols) */}
          <aside className="lg:col-span-4 bg-[#E6E1D6] dark:bg-[#0D0D0D] border-b lg:border-b-0 lg:border-r border-border p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div>
              {/* Margin Stamp Header */}
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted pb-4 mb-5 border-b border-border">
                <span>Field Notebook // 05</span>
                <span className="text-accent-blue font-semibold">3 Entries</span>
              </div>

              {/* Bound Margin Bookmark Tabs */}
              <div
                role="tablist"
                aria-label="About section chapters"
                className="flex flex-col gap-2"
              >
                {FOLIO_CHAPTERS.map((chapter) => {
                  const isActive = chapter.id === activeChapterId;
                  const IconComponent = chapter.icon;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveChapterId(chapter.id)}
                      className={`group w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-bg-secondary border-accent-blue border-l-4 text-text'
                          : 'bg-transparent border-transparent hover:bg-bg-tertiary hover:border-border text-text-secondary'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`text-[11px] font-mono tabular-nums font-semibold shrink-0 ${
                            isActive ? 'text-accent-blue' : 'text-text-muted'
                          }`}
                        >
                          {chapter.index}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium truncate ${
                              isActive ? 'text-text font-semibold' : 'text-text-secondary group-hover:text-text'
                            }`}
                          >
                            {chapter.tabLabel}
                          </div>
                          <div className="text-[11px] font-mono text-text-muted truncate">
                            {chapter.tabSub}
                          </div>
                        </div>
                      </div>

                      <IconComponent
                        size={15}
                        className={`shrink-0 transition-transform duration-200 ${
                          isActive
                            ? 'text-accent-blue translate-x-0'
                            : 'text-text-muted group-hover:text-text group-hover:translate-x-0.5'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Studio Dossier Spec Sheet */}
            <div className="pt-5 border-t border-border">
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted mb-3">
                Index Summary
              </div>
              <dl className="divide-y divide-border text-xs">
                {DOSSIER_SPECS.map((spec) => (
                  <div key={spec.label} className="py-2 flex items-center justify-between gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                      {spec.label}
                    </dt>
                    <dd className="font-sans font-medium text-text text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          {/* Right Open Notebook Folio Page (8 Cols) */}
          <div className="lg:col-span-8 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            {/* Pull-Quote Manifesto Header */}
            <div className="pb-7 border-b border-border">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue font-semibold mb-3">
                {activeChapter.eyebrow}
              </div>
              <h3 className="text-2xl sm:text-3xl font-editorial-headline text-text leading-snug">
                &ldquo;Practical software is not about overcomplication &mdash; it&apos;s about
                solving real human problems with precision, speed, and elegance.&rdquo;
              </h3>
            </div>

            {/* Dynamic Chapter Content */}
            <div className="min-h-[245px] flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {activeChapterId === 'story' && (
                  <motion.div
                    key="story"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div className="space-y-4">
                      <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans">
                        I am <strong className="text-text font-semibold">Sumit Vijay Dhande</strong>,
                        based in Amravati, Maharashtra. Currently in my Final year of Bachelor of
                        Engineering in Information Technology at Prof. Ram Meghe College of
                        Engineering &amp; Management, Badnera (CGPA: 7.75/10), while actively
                        building full-stack applications as an intern at ClickInnovate Pvt. Ltd.
                      </p>

                      <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans">
                        My engineering journey blends the modern web stack (
                        <strong className="text-text font-semibold">
                          React, Node.js, Express, MongoDB
                        </strong>
                        ) with desktop toolmaking in{' '}
                        <strong className="text-text font-semibold">Electron</strong> and
                        enterprise Java web fundamentals. I care deeply about performance
                        optimization, achieving 100 Lighthouse benchmark scores, clean RESTful
                        architectures, and respecting user attention through intuitive, editorial
                        design.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-border">
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-wider text-accent-blue font-semibold mb-1">
                          01 / Rigor
                        </div>
                        <div className="text-sm font-semibold text-text">Clean Architecture</div>
                        <p className="text-xs text-text-secondary mt-1 font-sans">
                          Modular, maintainable codebases without unnecessary bloat.
                        </p>
                      </div>
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-wider text-accent-blue font-semibold mb-1">
                          02 / Speed
                        </div>
                        <div className="text-sm font-semibold text-text">Performance First</div>
                        <p className="text-xs text-text-secondary mt-1 font-sans">
                          Sub-second loads, 100/100 Core Web Vitals, zero layout shifts.
                        </p>
                      </div>
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-wider text-accent-blue font-semibold mb-1">
                          03 / Security
                        </div>
                        <div className="text-sm font-semibold text-text">Defensive Mindset</div>
                        <p className="text-xs text-text-secondary mt-1 font-sans">
                          Cisco certified cybersecurity fundamentals &amp; safe API contracts.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeChapterId === 'academic' && (
                  <motion.div
                    key="academic"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div>
                      <h4 className="text-xl font-editorial-headline text-text mb-1">
                        Prof. Ram Meghe College of Engineering &amp; Management
                      </h4>
                      <div className="text-xs font-mono text-accent-blue font-semibold mb-3">
                        B.E. Information Technology (2023 &ndash; 2027) &bull; Badnera, Amravati
                      </div>
                      <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans">
                        Studying data structures, computer networks, database management, and
                        operating systems while maintaining an aggregate CGPA of 7.75/10 and
                        shipping real-world client systems alongside coursework.
                      </p>
                    </div>

                    <div className="divide-y divide-border border-y border-border">
                      <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-text">
                            Intern of the Month &mdash; ClickInnovate Pvt. Ltd.
                          </div>
                          <div className="text-xs text-text-secondary font-sans">
                            Recognized for full-stack MERN delivery speed, clean code, and API
                            reliability.
                          </div>
                        </div>
                        <span className="text-[11px] font-mono uppercase tracking-wider text-accent-blue font-semibold shrink-0">
                          Production
                        </span>
                      </div>

                      <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-text">
                            Rackathon 2K26 &mdash; &lsquo;Yoo Trainee&rsquo;
                          </div>
                          <div className="text-xs text-text-secondary font-sans">
                            Rapid architecture, live prototype implementation, and jury pitch under
                            competitive timeframes.
                          </div>
                        </div>
                        <span className="text-[11px] font-mono uppercase tracking-wider text-accent-blue font-semibold shrink-0">
                          Hackathon
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {[
                        'Data Structures',
                        'Computer Networks',
                        'Database Management',
                        'Operating Systems',
                        'Java MVC',
                      ].map((subj) => (
                        <span
                          key={subj}
                          className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-bg-tertiary dark:bg-bg border border-border text-text-secondary font-medium"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeChapterId === 'security' && (
                  <motion.div
                    key="security"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div>
                      <h4 className="text-xl font-editorial-headline text-text mb-1">
                        Defensive &amp; Intelligent Tools
                      </h4>
                      <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans mt-2">
                        Certified by Cisco Networking Academy in Cybersecurity &amp; Networking.
                        Passionate about bringing offline AI inference to developer desktop
                        environments (like my{' '}
                        <strong className="text-text font-semibold">BS Code IDE</strong> with{' '}
                        <strong className="text-text font-semibold">Ollama</strong>), eliminating
                        unnecessary cloud telemetry.
                      </p>
                    </div>

                    <div className="divide-y divide-border border-y border-border">
                      <div className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-text">
                            Cisco Networking Academy
                          </div>
                          <div className="text-xs text-text-secondary font-sans">
                            Introduction to Cybersecurity &amp; Networking Basics
                          </div>
                        </div>
                        <ArrowUpRight size={15} className="text-accent-blue shrink-0" />
                      </div>

                      <div className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-text">
                            Offline Desktop AI Toolmaking
                          </div>
                          <div className="text-xs text-text-secondary font-sans">
                            Monaco Editor + embedded terminal + Ollama local LLM workflows in
                            Electron
                          </div>
                        </div>
                        <ArrowUpRight size={15} className="text-accent-blue shrink-0" />
                      </div>

                      <div className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-text">
                            EduNet Foundation &amp; Skills4Future (AICTE)
                          </div>
                          <div className="text-xs text-text-secondary font-sans">
                            Foundations of Green Skills and Applied AI
                          </div>
                        </div>
                        <ArrowUpRight size={15} className="text-accent-blue shrink-0" />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {['Cisco Certified', 'Ollama Local AI', 'Electron', 'JWT & REST Security'].map(
                        (badge) => (
                          <span
                            key={badge}
                            className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-bg-tertiary dark:bg-bg border border-border text-text-secondary font-medium"
                          >
                            {badge}
                          </span>
                        )
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Editorial Colophon Line */}
            <div className="pt-5 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-text-secondary">
              <div className="flex items-center gap-2.5">
                <Compass size={16} className="text-accent-blue shrink-0" />
                <span>
                  &ldquo;Crafting digital tools with care, clarity, and uncompromising
                  standards.&rdquo;
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.16em] text-text-muted">
                Amravati &middot; IN
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
