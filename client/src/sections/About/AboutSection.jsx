import React from 'react';
import { User, Shield, Terminal, BookOpen, Compass } from 'lucide-react';

export const AboutSection = () => {
  return (
    <section id="about" className="py-24 px-4 md:px-8 max-w-7xl mx-auto border-t border-border/80">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-14 border-b border-border/80 gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
            <User size={13} />
            <span>05 // About & Philosophy</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text">
            Engineer by day, <span className="text-accent-blue">builder</span> by Heart.
          </h2>
        </div>
        <p className="text-sm text-text-secondary max-w-md font-sans leading-relaxed">
          Information Technology undergraduate at PRMCEAM Badnera, full-stack engineer, and enthusiast of systems design and security.
        </p>
      </div>

      {/* Editorial Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left Manifesto Card (7 Cols) */}
          <div className="lg:col-span-7 rounded-3xl bg-bg-secondary/90 dark:bg-bg-secondary/40 border border-border p-8 sm:p-12 flex flex-col justify-between shadow-sm shadow-black/[0.04] dark:shadow-none">
            <div className="space-y-6">
              <h3 className="text-2xl sm:text-3xl font-editorial-headline text-text leading-snug">
                "Practical software is not about overcomplication — it's about solving real human problems with precision, speed, and elegance."
              </h3>

              <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans">
                I am <strong className="text-text font-medium">Sumit Vijay Dhande</strong>, based in Amravati, Maharashtra. Currently in my Final year of Bachelor of Engineering in Information Technology at Prof. Ram Meghe College of Engineering & Management, Badnera (CGPA: 7.75/10), while actively building full-stack applications as an intern at ClickInnovate Pvt. Ltd.
              </p>

              <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans">
                My engineering journey blends the modern web stack (<strong className="text-text font-medium">React, Node.js, Express, MongoDB</strong>) with desktop toolmaking in <strong className="text-text font-medium">Electron</strong> and enterprise Java web fundamentals. I care deeply about performance optimization, achieving 100 Lighthouse benchmark scores, clean RESTful architectures, and respecting user attention through intuitive, editorial design.
              </p>
            </div>

            {/* Core Principles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 mt-8 border-t border-border/60">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-accent-blue mb-1">01 / Rigor</div>
                <div className="text-sm font-semibold text-text">Clean Architecture</div>
                <p className="text-xs text-text-secondary mt-1 font-sans">Modular, maintainable codebases without unnecessary bloat.</p>
              </div>
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-accent-blue mb-1">02 / Speed</div>
                <div className="text-sm font-semibold text-text">Performance First</div>
                <p className="text-xs text-text-secondary mt-1 font-sans">Sub-second loads, 100/100 Core Web Vitals, zero layout shifts.</p>
              </div>
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-accent-blue mb-1">03 / Security</div>
                <div className="text-sm font-semibold text-text">Defensive Mindset</div>
                <p className="text-xs text-text-secondary mt-1 font-sans">Cisco certified cybersecurity fundamentals & safe API contracts.</p>
              </div>
            </div>
          </div>

          {/* Right Info Matrix (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {/* Academic Card */}
                <div className="p-7 rounded-3xl bg-bg-secondary/90 dark:bg-bg-secondary/60 border border-border shadow-sm shadow-black/[0.04] dark:shadow-none">
                  <div className="flex items-center gap-2.5 text-xs font-mono tracking-wider uppercase text-accent-blue mb-3">
                    <BookOpen size={14} />
                    <span>Academic Foundation</span>
                  </div>
                  <h4 className="text-lg font-editorial-headline text-text mb-1">
                    Prof. Ram Meghe College of Engineering & Management
                  </h4>
                  <div className="text-xs font-mono text-text-secondary mb-3">
                    B.E. Information Technology (2023 – 2027) • Badnera
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed font-sans">
                    Studying data structures, computer networks, database management, and operating systems while maintaining an aggregate CGPA of 7.75/10.
                  </p>
                </div>

                {/* Security & Tooling Card */}
                    <div className="p-7 rounded-3xl bg-bg-secondary/90 dark:bg-bg-secondary/60 border border-border shadow-sm shadow-black/[0.04] dark:shadow-none">
                      <div className="flex items-center gap-2.5 text-xs font-mono tracking-wider uppercase text-accent-blue mb-3">
                        <Shield size={14} />
                        <span>Cybersecurity & Local AI</span>
                      </div>
                      <h4 className="text-lg font-editorial-headline text-text mb-1">
                        Defensive & Intelligent Tools
                      </h4>
                      <p className="text-xs text-text-secondary leading-relaxed font-sans mb-3">
                        Certified by Cisco Networking Academy in Cybersecurity & Networking. Passionate about bringing offline AI inference to developer desktop environments (like my BS Code IDE with Ollama).
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-bg-tertiary dark:bg-bg border border-border text-text-secondary">Cisco Certified</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-bg-tertiary dark:bg-bg border border-border text-text-secondary">Ollama Local AI</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-bg-tertiary dark:bg-bg border border-border text-text-secondary">Electron</span>
                      </div>
                    </div>

                    {/* Quote Pill */}
                      <div className="p-5 rounded-2xl bg-bg-secondary/85 dark:bg-bg-secondary/30 border border-border flex items-center gap-3 text-xs font-mono text-text-secondary shadow-sm shadow-black/[0.03] dark:shadow-none">
                        <Compass size={18} className="text-accent-blue shrink-0" />
                        <span>"Crafting digital tools with care, clarity, and uncompromising standards."</span>
                      </div>
                    </div>
                  </div>
                </section>
                );
};
