import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Compass } from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';

export const AboutSection = () => {
  const { siteConfig } = usePortfolioData();
  const [mode, setMode] = useState('day'); // 'day' | 'heart'
  const dayData = siteConfig.about?.day || {};
  const heartData = siteConfig.about?.heart || {};
  const active = mode === 'day' ? { id: 'day', ...dayData } : { id: 'heart', ...heartData };
  const modesList = [
    { id: 'day', ...dayData },
    { id: 'heart', ...heartData },
  ];

  return (
    <section
      id="about"
      className="py-16 md:py-24 px-4 md:px-8 max-w-7xl mx-auto border-t border-border scroll-mt-20 relative overflow-hidden"
    >
      {/* Subtle Background Typographic Watermark Whisper */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-0 overflow-hidden"
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={active.watermark}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="block font-editorial-impact uppercase text-[20vw] sm:text-[15vw] md:text-[11.5rem] lg:text-[14rem] leading-none tracking-tight about-watermark"
          >
            {active.watermark}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Header Row with Interactive Switch */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between pb-8 mb-12 border-b border-border gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
            <User size={13} />
            <span>05 // About &amp; Philosophy</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text leading-tight">
            <button
              type="button"
              onClick={() => setMode('day')}
              className={`text-left transition-colors ${mode === 'day'
                ? 'text-text underline decoration-accent-blue decoration-2 underline-offset-8'
                : 'text-text-secondary hover:text-text'
                }`}
            >
              Engineer by day,
            </button>{' '}
            <button
              type="button"
              onClick={() => setMode('heart')}
              className={`text-left transition-colors ${mode === 'heart'
                ? 'text-text underline decoration-accent-blue decoration-2 underline-offset-8'
                : 'text-text-secondary hover:text-text'
                }`}
            >
              <span className="text-accent-blue">builder</span> by Heart.
            </button>
          </h2>
        </div>

        {/* Minimal Toggle Pill */}
        <div
          role="tablist"
          aria-label="Toggle perspective between Engineer by Day and Builder by Heart"
          className="inline-flex items-center p-1 rounded-full bg-bg-secondary border border-border self-start lg:self-auto"
        >
          {modesList.map((item) => {
            const isSelected = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setMode(item.id)}
                className={`relative px-4 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider transition-colors ${isSelected ? 'text-white font-semibold' : 'text-text-secondary hover:text-text'
                  }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="aboutPerspectivePill"
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-full bg-accent-blue"
                  />
                )}
                <span className="relative z-10">{item.pillLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Box-Free Open Editorial Content Stage */}
      <div className="relative z-10 min-h-[250px] flex flex-col justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start py-2"
          >
            {/* Left Large Serif Statement (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-accent-blue font-semibold">
                {active.eyebrow}
              </div>
              <p className="text-2xl sm:text-3xl md:text-[2.15rem] font-editorial-headline text-text leading-[1.2] tracking-tight">
                &ldquo;{active.statement}&rdquo;
              </p>
            </div>

            {/* Right Minimal Summary & 3 Hairline Specs (5 Cols) */}
            <div className="lg:col-span-5 space-y-7">
              <p className="text-sm sm:text-base text-text-secondary font-sans leading-relaxed">
                {active.summary}
              </p>

              <dl className="divide-y divide-border border-y border-border">
                {active.specs.map((spec) => (
                  <div
                    key={spec.key}
                    className="py-3 flex items-center justify-between gap-4 text-xs sm:text-sm"
                  >
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-text-muted shrink-0">
                      {spec.key}
                    </dt>
                    <dd className="font-sans font-medium text-text text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Minimal Single-Line Footer Credential Strip */}
        <div className="mt-14 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-text-secondary">
          <div className="flex items-center gap-2.5">
            <Compass size={15} className="text-accent-blue shrink-0" />
            <span>
              &ldquo;
              {siteConfig.about?.quote ||
                'Crafting digital tools with care, clarity, and uncompromising standards.'}
              &rdquo;
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-text-muted">
            {siteConfig.about?.credentialTag || "PRMCEAM '27 · Amravati, India"}
          </span>
        </div>
      </div>
    </section>
  );
};
